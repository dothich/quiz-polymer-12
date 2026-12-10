#!/usr/bin/env python3
"""
ExamCLI — Bộ công cụ độc lập 100% KHÔNG TỐN TOKEN AI để quản lý, nhập, chuẩn hóa và tự động
thu hoạch kho đề thi tương tác 3 môn: Toán 12 • Vật lí 12 • Hóa học 12 chuẩn ma trận Bộ GD&ĐT.

Ma trận chuẩn Bộ GD&ĐT tự động áp dụng:
  - Toán học 12 : GDPT 2018 (12 TN + 4 Đ/S + 6 TLN = 22 câu, 90p) | CT 2006 (50 TN, 90p)
  - Vật lí 12   : GDPT 2018 (18 TN + 4 Đ/S + 6 TLN = 28 câu, 50p) | CT 2006 (40 TN, 50p)
  - Hóa học 12  : GDPT 2018 (18 TN + 4 Đ/S + 6 TLN = 28 câu, 50p) | CT 2006 (40 TN, 50p)

Cách chạy nhanh (0 tốn token AI, không cần cài virtualenv):
  uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py stats
"""

import argparse
import glob
import hashlib
import io
import json
import os
import re
import sys
import time
import zipfile
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

import pymupdf
import requests
from bs4 import BeautifulSoup

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(TOOLS_DIR)
CACHE_DIR = os.path.join(TOOLS_DIR, '.cache')
PDF_CACHE_DIR = os.path.join(CACHE_DIR, 'pdf_cache')
INBOX_DIR = os.path.join(TOOLS_DIR, 'inbox')
os.makedirs(PDF_CACHE_DIR, exist_ok=True)

sys.path.insert(0, TOOLS_DIR)
import audit_bank as ab
import exam_extractor as ee
import extract_compilations as ec
import harvest_master as hm
import pdf_extractor as pe

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
}
SUBS = ('gk1', 'ck1', 'gk2', 'ck2', 'de-that', 'thi-thu')
ALL_SUBJECTS = ('math', 'physics', 'chemistry', 'english')

SUBJECT_META = {
    'math':      {'prefix': 'm', 'label': 'Toán học 12',  'var': 'MATH_EXAMS_INDEX',      'tl': 90},
    'physics':   {'prefix': 'p', 'label': 'Vật lí 12',    'var': 'PHYSICS_EXAMS_INDEX',   'tl': 50},
    'chemistry': {'prefix': 'c', 'label': 'Hóa học 12',   'var': 'CHEMISTRY_EXAMS_INDEX', 'tl': 50},
    'english':   {'prefix': 'e', 'label': 'Tiếng Anh 12', 'var': 'ENGLISH_EXAMS_INDEX',   'tl': 50},
}


def sub_to_cat(sub: str) -> str:
    if sub == 'empire':
        return 'dac-biet'
    return 'tot-nghiep' if sub in ('de-that', 'thi-thu') else 'lop-12'


def beautify_title(raw_title: str) -> str:
    """Chuẩn hóa tiêu đề đề thi sạch đẹp: bỏ đuôi rác/dấu ba chấm cụt, sửa slug không dấu viết thường."""
    t = hm.clean_display_title(raw_title)
    t = re.sub(r'\.(?:pdf|docx)$', '', t, flags=re.I).strip()
    t = re.sub(r'\s*\.{2,}\s*', ' ', t)
    t = re.sub(r'\s*(?:thuvienhoclieu\.com|toanmath\.com|vndethi\.com|thi247\.com)\s*[-–—|]*\s*', ' ', t, flags=re.I)
    t = re.sub(r'\s*[-–|]*\s*(?:có đáp án(?:\s+và\s+lời\s+giải(?:\s+chi\s+tiết)?)?|kèm\s+đáp\s+án(?:\s+chi\s+tiết)?|giải\s+chi\s+tiết|lời\s+giải\s+chi\s+tiết|file\s+(?:pdf|word)|miễn\s+phí)\s*$', '', t, flags=re.I)
    t = re.sub(r'\s+', ' ', t).strip(' -–—|.,')
    # Nếu là slug không dấu viết thường (VD: "de thi thu tot nghiep thpt...") -> chuẩn hóa chữ có dấu đẹp
    if t and t == t.lower() and not re.search(r'[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]', t):
        reps = [
            (r'\bde thi thu tot nghiep thpt\b', 'Đề thi thử Tốt nghiệp THPT'),
            (r'\bde thi thu thpt quoc gia\b', 'Đề thi thử THPT Quốc gia'),
            (r'\bde thi thu thpt\b', 'Đề thi thử THPT'),
            (r'\bde thi thu tn thpt\b', 'Đề thi thử TN THPT'),
            (r'\bde thi thu\b', 'Đề thi thử'),
            (r'\bde khao sat chat luong\b', 'Đề khảo sát chất lượng'),
            (r'\bde kscl\b', 'Đề KSCL'),
            (r'\bde kiem tra giua ki 1\b', 'Đề kiểm tra Giữa kì 1'),
            (r'\bde kiem tra giua ki 2\b', 'Đề kiểm tra Giữa kì 2'),
            (r'\bde kiem tra cuoi ki 1\b', 'Đề kiểm tra Cuối kì 1'),
            (r'\bde kiem tra cuoi ki 2\b', 'Đề kiểm tra Cuối kì 2'),
            (r'\bde thi giua ki 1\b', 'Đề thi Giữa kì 1'),
            (r'\bde thi giua ki 2\b', 'Đề thi Giữa kì 2'),
            (r'\bde thi hoc ki 1\b', 'Đề thi Học kì 1'),
            (r'\bde thi hoc ki 2\b', 'Đề thi Học kì 2'),
            (r'\bde thi cuoi ki 1\b', 'Đề thi Cuối kì 1'),
            (r'\bde thi cuoi ki 2\b', 'Đề thi Cuối kì 2'),
            (r'\bde kiem tra\b', 'Đề kiểm tra'),
            (r'\bmon toan\b', 'môn Toán'),
            (r'\btoan 12\b', 'Toán 12'),
            (r'\bmon vat l[iy]\b', 'môn Vật lí'),
            (r'\bvat l[iy] 12\b', 'Vật lí 12'),
            (r'\bmon hoa hoc\b', 'môn Hóa học'),
            (r'\bhoa hoc 12\b', 'Hóa học 12'),
            (r'\bhoa 12\b', 'Hóa 12'),
            (r'\bmon tieng anh\b', 'môn Tiếng Anh'),
            (r'\btieng anh 12\b', 'Tiếng Anh 12'),
            (r'\banh 12\b', 'Tiếng Anh 12'),
            (r'\bso gddt\b', 'Sở GD&ĐT'),
            (r'\bso gd dt\b', 'Sở GD&ĐT'),
            (r'\bthpt chuyen\b', 'THPT Chuyên'),
            (r'\btruong thpt\b', 'Trường THPT'),
            (r'\bthpt\b', 'THPT'),
            (r'\bnam hoc\b', 'năm học'),
            (r'\bnam\b', 'năm'),
            (r'\blan (\d+)\b', r'lần \1'),
            (r'\bco dap an\b', ''),
            (r'\bha noi\b', 'Hà Nội'), (r'\bnghe an\b', 'Nghệ An'), (r'\bthanh hoa\b', 'Thanh Hóa'),
            (r'\bha tinh\b', 'Hà Tĩnh'), (r'\bhai phong\b', 'Hải Phòng'), (r'\bbac ninh\b', 'Bắc Ninh'),
            (r'\bnam dinh\b', 'Nam Định'), (r'\bthai binh\b', 'Thái Bình'), (r'\bphu tho\b', 'Phú Thọ'),
            (r'\bvinh phuc\b', 'Vĩnh Phúc'), (r'\bninh binh\b', 'Ninh Bình'), (r'\bquang ninh\b', 'Quảng Ninh'),
            (r'\bbac giang\b', 'Bắc Giang'), (r'\bhung yen\b', 'Hưng Yên'), (r'\bhai duong\b', 'Hải Dương'),
            (r'\bda nang\b', 'Đà Nẵng'), (r'\btp hcm\b', 'TP.HCM'), (r'\bho chi minh\b', 'TP. Hồ Chí Minh'),
            (r'\bcan tho\b', 'Cần Thơ'), (r'\bdong nai\b', 'Đồng Nai'), (r'\bbinh duong\b', 'Bình Dương'),
            (r'\bquang nam\b', 'Quảng Nam'), (r'\bthai nguyen\b', 'Thái Nguyên'), (r'\bha nam\b', 'Hà Nam'),
            (r'\bquang binh\b', 'Quảng Bình'), (r'\bquang tri\b', 'Quảng Trị'), (r'\bhue\b', 'Huế'),
            (r'\blam dong\b', 'Lâm Đồng'), (r'\bdak lak\b', 'Đắk Lắk'), (r'\bkhanh hoa\b', 'Khánh Hòa'),
            (r'\bbinh dinh\b', 'Bình Định'), (r'\blao cai\b', 'Lào Cai'), (r'\bson la\b', 'Sơn La'),
            (r'\bhoa binh\b', 'Hòa Bình'), (r'\byen bai\b', 'Yên Bái'), (r'\btuyen quang\b', 'Tuyên Quang'),
            (r'\blang son\b', 'Lạng Sơn'), (r'\btay ninh\b', 'Tây Ninh'), (r'\blong an\b', 'Long An'),
            (r'\bbinh phuoc\b', 'Bình Phước'), (r'\btien giang\b', 'Tiền Giang'), (r'\ban giang\b', 'An Giang'),
            (r'\bkien giang\b', 'Kiên Giang'), (r'\bca mau\b', 'Cà Mau'), (r'\bbac lieu\b', 'Bạc Liêu'),
            (r'\bsoc trang\b', 'Sóc Trăng'), (r'\btra vinh\b', 'Trà Vinh'), (r'\bvinh long\b', 'Vĩnh Long'),
            (r'\bdong thap\b', 'Đồng Tháp'), (r'\bben tre\b', 'Bến Tre'), (r'\bquang ngai\b', 'Quảng Ngãi'),
            (r'\bgia lai\b', 'Gia Lai'), (r'\bkon tum\b', 'Kon Tum'), (r'\bninh thuan\b', 'Ninh Thuận'),
            (r'\bbinh thuan\b', 'Bình Thuận'), (r'\bphu yen\b', 'Phú Yên'), (r'\bba ria vung tau\b', 'Bà Rịa – Vũng Tàu'),
        ]
        for pat, rep in reps:
            t = re.sub(pat, rep, t, flags=re.I)
        t = re.sub(r'\s+', ' ', t).strip()
        if t:
            t = t[0].upper() + t[1:]
    # Xóa đuôi số ID ngẫu nhiên kiểu " 29184" nếu có từ URL
    t = re.sub(r'\s+\d{5,}$', '', t).strip()
    return t or raw_title.strip()


def compute_ans_fp(questions) -> str:
    ans_sig = (
        ''.join('ABCD'[q['answer']] for q in questions if q['qType'] == 'mcq')
        + ''.join(''.join('1' if it['answer'] else '0' for it in q['items']) for q in questions if q['qType'] == 'tf')
        + '|'.join(str(q['answer']) for q in questions if q['qType'] == 'short')
    )
    return hashlib.md5(ans_sig.encode('utf-8')).hexdigest()


def make_index_entry(payload: dict) -> dict:
    qs = payload['questions']
    mcq_c = sum(1 for q in qs if q['qType'] == 'mcq')
    tf_c = sum(1 for q in qs if q['qType'] == 'tf')
    sa_c = sum(1 for q in qs if q['qType'] == 'short')
    return {
        'id': payload['id'],
        't': payload['title'],
        'c': payload['category'],
        's': payload['subCategory'],
        'y': payload['year'],
        'cur': payload['curriculum'],
        'p': payload['province'],
        'r': payload['region'],
        'so': 1 if (payload['subCategory'] == 'de-that' or re.search(r'so\s*gd', ee.strip_accents(payload['title']))) else 0,
        'src': payload['source'],
        'fmt': 'atlas' if payload.get('pages') else 'katex',
        'tl': payload['timeLimit'],
        'n': len(qs),
        'mcq': mcq_c,
        'tf': tf_c,
        'sa': sa_c,
    }


def update_index_html_kpis():
    """Tự động cập nhật chỉ số tổng số đề & tổng số câu dự phòng trong index.html khớp 100% kho thực tế."""
    total_exams = 2  # 2 chuyên đề Hóa Polymer (Bài 12 & Bài 13)
    total_qs = 226   # 98 câu Bài 12 + 128 câu Bài 13
    pt_path = os.path.join(PROJECT_ROOT, 'data', 'physics-theory.js')
    if os.path.exists(pt_path):
        try:
            raw_pt = open(pt_path, encoding='utf-8').read()
            m_pt = re.search(r'window\.PHYSICS_THEORY_BANK\s*=\s*(\[.*\]);', raw_pt, re.S)
            if m_pt:
                pt_bank = json.loads(m_pt.group(1))
                total_exams += len(pt_bank)
                total_qs += sum(len(ch.get('mcq', [])) + len(ch.get('tf', [])) for ch in pt_bank)
        except Exception:
            pass
    for subj in ALL_SUBJECTS:
        sub_dir = os.path.join(PROJECT_ROOT, 'data', 'exams', subj)
        if not os.path.isdir(sub_dir):
            continue
        for p in glob.glob(os.path.join(sub_dir, '*.json')):
            try:
                d = json.load(open(p, encoding='utf-8'))
                total_exams += 1
                total_qs += len(d.get('questions', []))
            except Exception:
                pass
    html_path = os.path.join(PROJECT_ROOT, 'index.html')
    if not os.path.exists(html_path):
        return
    txt = open(html_path, encoding='utf-8').read()
    q_fmt = f'{total_qs:,}'.replace(',', '.')
    txt_new = re.sub(r'(<b id="kpiTotalExams">)[^<]+(</b>)', rf'\g<1>{total_exams}\g<2>', txt)
    txt_new = re.sub(r'(<b id="kpiTotalQs">)[^<]+(</b>)', rf'\g<1>{q_fmt}\g<2>', txt_new)
    if txt_new != txt:
        open(html_path, 'w', encoding='utf-8').write(txt_new)
        print(f'  [KPI] Updated index.html -> {total_exams} đề / {q_fmt} câu hỏi.')


class BankManager:
    """Quản lý nạp, chống trùng, trích xuất và xuất chỉ mục cho 1 môn (math / physics / chemistry)."""

    def __init__(self, subject: str):
        self.subject = subject
        meta = SUBJECT_META[subject]
        self.prefix = meta['prefix']
        self.label = meta['label']
        self.var_name = meta['var']
        self.default_tl = meta['tl']
        self.out_root = os.path.join(PROJECT_ROOT, 'data', 'exams')
        self.sub_dir = os.path.join(self.out_root, subject)
        self.atlas_dir = os.path.join(PROJECT_ROOT, 'assets', 'exam_pages', subject)
        os.makedirs(self.sub_dir, exist_ok=True)
        os.makedirs(self.atlas_dir, exist_ok=True)

        self.seen_fp = set()
        self.seen_title = set()
        self.seen_urls = set()
        self.bucket_counts = Counter()
        self.index_items = []
        self.next_id_num = 1
        self.total_atlas_bytes = 0
        self.added_count = 0
        self._load_existing()

    def _load_existing(self):
        for fn in sorted(os.listdir(self.sub_dir)):
            if not fn.endswith('.json'):
                continue
            p_path = os.path.join(self.sub_dir, fn)
            try:
                payload = json.load(open(p_path, encoding='utf-8'))
            except Exception:
                continue
            qs = payload.get('questions', [])
            mcq_c = sum(1 for q in qs if q['qType'] == 'mcq')
            tf_c = sum(1 for q in qs if q['qType'] == 'tf')
            sa_c = sum(1 for q in qs if q['qType'] == 'short')
            if not hm.is_valid_moet_shape(self.subject, mcq_c, tf_c, sa_c):
                continue
            m_id = re.search(r'_(\d+)$', payload['id'])
            if m_id:
                self.next_id_num = max(self.next_id_num, int(m_id.group(1)) + 1)
            self.seen_title.add(hm.normalize_title_key(payload['title']))
            if payload.get('sourceUrl'):
                self.seen_urls.add(payload['sourceUrl'])
            self.seen_fp.add(compute_ans_fp(qs))
            for pg in payload.get('pages', []):
                full_pg = os.path.join(PROJECT_ROOT, pg.replace('/', os.sep))
                if os.path.exists(full_pg):
                    self.total_atlas_bytes += os.path.getsize(full_pg)
            self.bucket_counts[(payload['category'], payload['subCategory'])] += 1
            self.index_items.append(make_index_entry(payload))

    def beautify_existing_titles(self) -> int:
        """Chuẩn hóa lại toàn bộ tiêu đề chưa đẹp trong các file JSON hiện có (đảm bảo không gây trùng tiêu đề)."""
        used = set()
        changed = 0
        for fn in sorted(os.listdir(self.sub_dir)):
            if not fn.endswith('.json'):
                continue
            p_path = os.path.join(self.sub_dir, fn)
            try:
                payload = json.load(open(p_path, encoding='utf-8'))
            except Exception:
                continue
            if payload.get('category') == 'dac-biet':
                used.add(hm.normalize_title_key(payload.get('title', '')))
                continue
            old_t = payload.get('title', '')
            new_t = beautify_title(old_t)
            nt = hm.normalize_title_key(new_t)
            if nt in used:
                new_t = old_t
                nt = hm.normalize_title_key(new_t)
            used.add(nt)
            if new_t != old_t:
                payload['title'] = new_t
                # Cập nhật lại tỉnh/miền nếu tiêu đề mới rõ dấu hơn
                if payload.get('subCategory') != 'de-that':
                    prov, reg = ee.detect_province(new_t)
                    if prov != 'Toàn quốc':
                        payload['province'] = prov
                        payload['region'] = reg
                with open(p_path, 'w', encoding='utf-8') as f:
                    json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
                changed += 1
        if changed:
            self.index_items = []
            self.seen_fp.clear()
            self.seen_title.clear()
            self.seen_urls.clear()
            self.bucket_counts.clear()
            self.total_atlas_bytes = 0
            self._load_existing()
        return changed

    def save_index(self):
        self.index_items.sort(
            key=lambda x: (-x['y'], 0 if x['cur'] == '2018' else 1, -x['so'], 0 if x['fmt'] == 'katex' else 1, x['t'])
        )
        idx_path = os.path.join(self.out_root, f'{self.subject}-index.js')
        with open(idx_path, 'w', encoding='utf-8') as f:
            f.write('// Generated by tools/exam_cli.py — Strict MoET Matrix, 100% Verified Answers, 0 Duplicates\n')
            f.write(f'window.{self.var_name} = ')
            json.dump(self.index_items, f, ensure_ascii=False, separators=(',', ':'))
            f.write(';\n')

    def _next_id(self) -> str:
        eid = f'{self.prefix}e_{self.next_id_num:03d}'
        self.next_id_num += 1
        return eid

    def ingest_pdf_bytes(
        self,
        pdf_bytes: bytes,
        base_title: str,
        sub_hint: str = 'auto',
        source: str = 'LocalImport',
        source_url: str = '',
        year_hint: int = 0,
        quota_limit: int = 9999,
    ) -> dict:
        stats = {'slices': 0, 'added': 0, 'dup': 0, 'rejected': 0}
        try:
            doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
        except Exception:
            return stats

        base_clean = beautify_title(base_title)
        if sub_hint == 'auto' or sub_hint not in SUBS:
            cat, sub_cat = ee.classify_exam(base_clean + ' ' + source_url, 'tot-nghiep', 'thi-thu')
        else:
            sub_cat = sub_hint
            cat = sub_to_cat(sub_cat)
        bkey = (cat, sub_cat)

        yr = year_hint if year_hint in (2023, 2024, 2025, 2026, 2027) else ee.detect_year(base_clean, source_url)
        if yr not in (2023, 2024, 2025, 2026, 2027):
            yr = 2025

        markers = ec.find_exam_boundaries(doc) if len(doc) >= 10 else [(0, 0.0, '')]
        grouped_ans = ec.extract_grouped_end_answers(doc) if len(markers) > 1 else {}
        stats['slices'] = len(markers)

        for mi, (sp, sy, hdr) in enumerate(markers):
            if self.bucket_counts[bkey] >= quota_limit:
                break
            if mi + 1 < len(markers):
                ep, ey = markers[mi + 1][0], markers[mi + 1][1]
            else:
                ep, ey = len(doc) - 1, None
            if ep - sp > 25:
                ep, ey = sp + 20, None

            sub_bytes = pdf_bytes if len(markers) == 1 else ec.slice_sub_pdf_bytes(doc, sp, sy, ep, ey)
            fb_txt = None
            if grouped_ans:
                m_dn = re.search(r'ĐỀ\s+(?:SỐ\s*)?(\d{1,2})\b', hdr or '', re.I)
                if not m_dn:
                    tmp_s = pymupdf.open(stream=sub_bytes, filetype='pdf')
                    m_dn = re.search(r'ĐỀ\s+(?:SỐ\s*)?(\d{1,2})\b', tmp_s[0].get_text('text')[:350], re.I)
                    tmp_s.close()
                if m_dn:
                    fb_txt = grouped_ans.get(int(m_dn.group(1)))

            preview = pe.extract_pdf_exam(sub_bytes, self.subject, atlas_dir=None, exam_id=None, fallback_text=fb_txt)
            if not preview:
                stats['rejected'] += 1
                continue

            afp = compute_ans_fp(preview['questions'])
            if preview['fingerprint'] in self.seen_fp or afp in self.seen_fp:
                stats['dup'] += 1
                continue

            title = base_clean if len(markers) == 1 else f'{base_clean} — Đề số {mi + 1:02d}'
            nt = hm.normalize_title_key(title)
            if nt in self.seen_title:
                if len(markers) == 1:
                    stats['dup'] += 1
                    continue
                title = f'{base_clean} — Đề số {mi + 1:02d} (Mã {self.next_id_num})'
                nt = hm.normalize_title_key(title)

            exam_id = self._next_id()
            full = pe.extract_pdf_exam(sub_bytes, self.subject, atlas_dir=self.atlas_dir, exam_id=exam_id, fallback_text=fb_txt)
            if not full:
                stats['rejected'] += 1
                continue

            self.seen_fp.add(full['fingerprint'])
            self.seen_fp.add(afp)
            self.seen_title.add(nt)
            if source_url:
                self.seen_urls.add(source_url)
            self.bucket_counts[bkey] += 1
            self.total_atlas_bytes += full['atlasBytes']

            prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub_cat == 'de-that' else ee.detect_province(title)
            mcq_c, tf_c, sa_c = full['shape']
            if self.subject == 'english':
                cur = '2018' if mcq_c == 40 else '2006'
                tl = 50 if cur == '2018' else 60
            else:
                cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
                tl = self.default_tl
            payload = {
                'id': exam_id,
                'title': title,
                'subject': self.label,
                'category': cat,
                'subCategory': sub_cat,
                'year': yr,
                'curriculum': cur,
                'province': prov,
                'region': reg,
                'source': source,
                'sourceUrl': source_url,
                'maDe': full['ma_de'] or '',
                'timeLimit': tl,
                'pages': full['pages'],
                'questions': full['questions'],
            }
            with open(os.path.join(self.sub_dir, f'{exam_id}.json'), 'w', encoding='utf-8') as f:
                json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))

            self.index_items.append(make_index_entry(payload))
            stats['added'] += 1
            self.added_count += 1

        doc.close()
        return stats

    def ingest_docx_bytes(
        self,
        docx_bytes: bytes,
        base_title: str,
        sub_hint: str = 'auto',
        source: str = 'LocalImport',
        source_url: str = '',
        year_hint: int = 0,
        quota_limit: int = 9999,
    ) -> dict:
        h = hashlib.md5(docx_bytes).hexdigest()[:14]
        cache_p = os.path.join(PDF_CACHE_DIR, f'{h}.pdf')
        if os.path.exists(cache_p) and os.path.getsize(cache_p) > 2000:
            pdf_bytes = open(cache_p, 'rb').read()
        else:
            t0 = time.time()
            print(f'     -> Đang chuyển .docx ({len(docx_bytes)//1024}KB) sang PDF vector...', flush=True)
            pdf_bytes = ec.fast_docx_to_pdf(docx_bytes, timeout_sec=220)
            if not pdf_bytes:
                print(f'     -> [LỖI] Không thể chuyển đổi .docx ({time.time()-t0:.0f}s).', flush=True)
                return {'slices': 0, 'added': 0, 'dup': 0, 'rejected': 1}
            print(f'     -> Chuyển đổi xong ({len(pdf_bytes)//1024}KB) trong {time.time()-t0:.1f}s', flush=True)
            open(cache_p, 'wb').write(pdf_bytes)
        return self.ingest_pdf_bytes(
            pdf_bytes, base_title, sub_hint=sub_hint, source=source,
            source_url=source_url, year_hint=year_hint, quota_limit=quota_limit
        )

    def ingest_lgh_url(self, url: str, sub_hint: str = 'auto', quota_limit: int = 9999) -> bool:
        if url in self.seen_urls:
            return False
        item = ee.parse_loigiaihay_exam(url)
        if not item:
            return False
        qs = item['questions']
        mcq_c = sum(1 for q in qs if q['qType'] == 'mcq')
        tf_c = sum(1 for q in qs if q['qType'] == 'tf')
        sa_c = sum(1 for q in qs if q['qType'] == 'short')
        if not hm.is_valid_moet_shape(self.subject, mcq_c, tf_c, sa_c):
            return False
        yr = ee.detect_year(item['title'], url)
        if yr not in (2024, 2025, 2026, 2027):
            return False
        if sub_hint == 'auto' or sub_hint not in SUBS:
            cat, sub_cat = ee.classify_exam(item['title'], 'tot-nghiep', 'thi-thu')
        else:
            sub_cat = sub_hint
            cat = sub_to_cat(sub_cat)
        bkey = (cat, sub_cat)
        if self.bucket_counts[bkey] >= quota_limit:
            return False
        afp = compute_ans_fp(qs)
        clean_t = beautify_title(item['title'])
        nt = hm.normalize_title_key(clean_t)
        if afp in self.seen_fp or nt in self.seen_title:
            return False

        exam_id = self._next_id()
        prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub_cat == 'de-that' else ee.detect_province(clean_t)
        cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
        payload = {
            'id': exam_id,
            'title': clean_t,
            'subject': self.label,
            'category': cat,
            'subCategory': sub_cat,
            'year': yr,
            'curriculum': cur,
            'province': prov,
            'region': reg,
            'source': 'LoiGiaiHay',
            'sourceUrl': url,
            'maDe': '',
            'timeLimit': self.default_tl,
            'pages': [],
            'questions': qs,
        }
        with open(os.path.join(self.sub_dir, f'{exam_id}.json'), 'w', encoding='utf-8') as f:
            json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
        self.seen_fp.add(afp)
        self.seen_title.add(nt)
        self.seen_urls.add(url)
        self.bucket_counts[bkey] += 1
        self.index_items.append(make_index_entry(payload))
        self.added_count += 1
        return True


def resolve_any_url(url: str):
    if 'loigiaihay.com/' in url.lower():
        return 'lgh', '', url, 'LoiGiaiHay'
    m_gd = re.search(r'drive\.google\.com/file/d/([a-zA-Z0-9_-]+)', url)
    if m_gd:
        dl = f'https://drive.usercontent.google.com/download?id={m_gd.group(1)}&export=download&confirm=t'
        return 'file', f'GoogleDrive_{m_gd.group(1)[:8]}', dl, 'GoogleDrive'
    if re.search(r'\.(?:pdf|docx)(?:\?|$)', url, re.I):
        name = os.path.basename(url.split('?')[0])
        return 'file', name, url, 'WebDirect'

    src = 'Web'
    if 'toanmath.com' in url:
        src = 'ToanMath'
    elif 'vndethi.com' in url:
        src = 'VNDeThi'
    elif 'thi247.com' in url:
        src = 'Thi247'
    elif 'thuvienhoclieu.com' in url:
        src = 'ThuVienHocLieu'
    elif 'tailieuonthi' in url:
        src = 'TaiLieuOnThi'

    title, file_url = hm.resolve_post_to_pdf_url(url, src)
    if file_url:
        return 'file', title or url.rstrip('/').split('/')[-1], file_url, src
    return None, None, None, src


# ==================== BUILT-IN LIVE CRAWLER (3 MÔN: TOÁN • VẬT LÍ • HÓA HỌC) ====================

LGH_HUBS = {
    'chemistry': [
        ('gk1', 'https://loigiaihay.com/de-thi-de-kiem-tra-hoa-hoc-12-ket-noi-tri-thuc-c1962.html'),
        ('gk1', 'https://loigiaihay.com/de-thi-de-kiem-tra-hoa-hoc-12-chan-troi-sang-tao-c1963.html'),
        ('gk1', 'https://loigiaihay.com/de-thi-de-kiem-tra-hoa-hoc-12-canh-dieu-c1964.html'),
        ('thi-thu', 'https://loigiaihay.com/de-thi-thu-tot-nghiep-thpt-mon-hoa-hoc-c1046.html'),
    ],
}

CRAWL_SEEDS = {
    'math': {
        'gk1': [
            ('ToanMath', 'https://toanmath.com/de-thi-giua-ki-1-toan-12'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-1-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-toan-12/'),
        ],
        'ck1': [
            ('ToanMath', 'https://toanmath.com/de-thi-hk1-toan-12'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-1-toan-12/'),
        ],
        'gk2': [
            ('ToanMath', 'https://toanmath.com/de-thi-giua-ki-2-toan-12'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-2-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-toan-12/'),
        ],
        'ck2': [
            ('ToanMath', 'https://toanmath.com/de-thi-hk2-toan-12'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-2-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-toan-12/'),
        ],
        'thi-thu': [
            ('ToanMath', 'https://toanmath.com/de-thi-thu-thpt-mon-toan'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-khao-sat-chat-luong-toan-12/'),
        ],
    },
    'physics': {
        'gk1': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-1-vat-li-12/'),
            ('Thi247', 'https://thi247.com/de-thi-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-1-vat-li-12/'),
        ],
        'ck1': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-1-vat-li-12/'),
            ('Thi247', 'https://thi247.com/de-thi-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-1-vat-li-12/'),
        ],
        'gk2': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-2-vat-li-12/'),
            ('Thi247', 'https://thi247.com/de-thi-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-2-vat-li-12/'),
        ],
        'ck2': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-2-vat-li-12/'),
            ('Thi247', 'https://thi247.com/de-thi-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-2-vat-li-12/'),
        ],
        'thi-thu': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-khao-sat-chat-luong-vat-li-12/'),
            ('Thi247', 'https://thi247.com/chuyen-muc/de-thi-thu-vat-ly/'),
        ],
    },
    'chemistry': {
        'gk1': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-1-hoa-hoc-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoa-hoc-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-1-hoa-hoc-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/tai-lieu-hoa-hoc-lop-12/'),
        ],
        'ck1': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-1-hoa-hoc-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoa-hoc-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-1-hoa-hoc-12/'),
        ],
        'gk2': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-2-hoa-hoc-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoa-hoc-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-2-hoa-hoc-12/'),
        ],
        'ck2': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-2-hoa-hoc-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoa-hoc-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-2-hoa-hoc-12/'),
        ],
        'de-that': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-tot-nghiep-thpt-mon-hoa-hoc/'),
            ('Thi247', 'https://thi247.com/de-thi-thu-tot-nghiep-thpt-mon-hoa-hoc/'),
        ],
        'thi-thu': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-khao-sat-chat-luong-hoa-hoc-12/'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-thu-tot-nghiep-thpt-mon-hoa-hoc/'),
            ('Thi247', 'https://thi247.com/chuyen-muc/de-thi-thu-hoa-hoc/'),
            ('Thi247', 'https://thi247.com/de-thi-thu-tot-nghiep-thpt-mon-hoa-hoc/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-thu-thpt-quoc-gia-mon-hoa-hoc/'),
        ],
    },
    'english': {
        'gk1': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-1-tieng-anh-12/'),
            ('Thi247', 'https://thi247.com/de-thi-tieng-anh-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/?s=de+thi+giua+ki+1+tieng+anh+12'),
        ],
        'ck1': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-1-tieng-anh-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-1-tieng-anh-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/?s=de+thi+cuoi+ki+1+tieng+anh+12'),
        ],
        'gk2': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-giua-ki-2-tieng-anh-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/?s=de+thi+giua+ki+2+tieng+anh+12'),
        ],
        'ck2': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-cuoi-ki-2-tieng-anh-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/?s=de+thi+cuoi+ki+2+tieng+anh+12'),
        ],
        'de-that': [
            ('Thi247', 'https://thi247.com/chuyen-muc/de-thi-chinh-thuc-tot-nghiep-thpt/'),
        ],
        'thi-thu': [
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-khao-sat-chat-luong-tieng-anh-12/'),
            ('VNDeThi', 'https://vndethi.com/chuyen-muc/de-thi-thpt-mon-tieng-anh/'),
            ('Thi247', 'https://thi247.com/chuyen-muc/de-thi-thu-tieng-anh/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-thu-tot-nghiep-thpt-mon-tieng-anh/'),
        ],
    },
}


def crawl_thi247_sitemap(subject: str, max_sitemaps: int = 8):
    """Quét trực tiếp XML sitemap của Thi247 để lấy TOÀN BỘ bài đề 2024–2026 chuẩn xác 100% không bỏ sót."""
    subj_kw = {
        'math': r'toan-12|mon-toan',
        'physics': r'vat-l[iy]-12|mon-vat-l[iy]',
        'chemistry': r'hoa-hoc-12|hoa-12|mon-hoa',
        'english': r'tieng-anh-12|mon-tieng-anh|anh-12',
    }[subject]
    out = []
    try:
        ri = requests.get('https://thi247.com/sitemap_index.xml', headers=HEADERS, timeout=14)
        if ri.status_code != 200:
            return out
        smaps = [u for u in re.findall(r'<loc>([^<]+)</loc>', ri.text) if 'post-sitemap' in u]
        # Sitemap mới nhất nằm cuối (post-sitemap8..10 chứa 2024-2026)
        for sm in reversed(smaps[-max_sitemaps:]):
            rs = requests.get(sm, headers=HEADERS, timeout=15)
            if rs.status_code != 200:
                continue
            for u in re.findall(r'<loc>([^<]+)</loc>', rs.text):
                ul = u.lower()
                if not re.search(subj_kw, ul):
                    continue
                if any(b in ul for b in ['lop-10', 'lop-11', 'hoa-10', 'hoa-11', 'vat-ly-10', 'vat-ly-11', 'toan-10', 'toan-11', 'anh-10', 'anh-11',
                                         'hoc-sinh-gioi', 'hsg', 'gdtx', 'chuyen-de', 'de-cuong', '2017', '2018', '2019', '2020', '2021']):
                    continue
                if not re.search(r'202[2-7]|giua|cuoi|hoc-ki|hoc-ky|thi-thu|khao-sat|minh-hoa', ul):
                    continue
                slug = u.rstrip('/').split('/')[-1].replace('-', ' ')
                out.append(('Thi247', slug, u))
    except Exception:
        pass
    return out


def crawl_archive_links(src: str, base_url: str, subject: str, max_pages: int = 4):
    """Quét link bài viết mới nhất từ chuyên mục web (chỉ lấy nội dung chính, tránh sidebar rác)."""
    out = []
    seen = set()
    subj_kw = {
        'math': r'toan\s*12|mon\s*toan|toan\b',
        'physics': r'vat\s*l[iy]|(?<!dia\s)\bl[iy]\s*12',
        'chemistry': r'hoa\s*hoc|hoa\s*12|mon\s*hoa',
        'english': r'tieng\s*anh|anh\s*12',
    }[subject]
    for pg in range(1, max_pages + 1):
        if '?s=' in base_url:
            u = base_url if pg == 1 else base_url.replace('/?s=', f'/page/{pg}/?s=')
        else:
            u = base_url if pg == 1 else f'{base_url.rstrip("/")}/page/{pg}/'
        if src == 'ThuVienHocLieu':
            time.sleep(1.2)
        try:
            r = requests.get(u, headers=HEADERS, timeout=15)
            if r.status_code != 200:
                break
            soup = BeautifulSoup(r.text, 'html.parser')
            # Chỉ lấy bài viết trong khung chính (tránh thanh sidebar liên quan!)
            main_area = soup.select_one('main, #main, #primary, .site-main, .content-area') or soup
            links = main_area.select('article h2 a, article h3 a, .entry-title a, .post-title a, h2.title a, h3.title a')
            if not links:
                links = main_area.select('h2 a, h3 a')
            if not links:
                break
            for a in links:
                href = a.get('href', '').split('#')[0]
                title = a.get_text(' ', strip=True)
                if not href.startswith('http') or href in seen or len(title) < 12:
                    continue
                low = ee.strip_accents(title + ' ' + href)
                if not re.search(subj_kw, low):
                    continue
                if any(b in low for b in ['dia li', 'dia ly', 'sinh hoc', 'lich su', 'gdcd', 'ktpl', 'tin hoc', 'cong nghe',
                                          'lop 10', 'lop 11', 'lop 9', 'lop 8', 'hoa 10', 'hoa 11', 'li 10', 'li 11', 'toan 10', 'toan 11', 'anh 10', 'anh 11',
                                          'hoc sinh gioi', 'hsg', 'gdtx', 'chuyen de', 'de cuong', 'giao an', '2017', '2018', '2019', '2020', '2021', '2022']):
                    continue
                seen.add(href)
                out.append((src, title, href))
        except Exception:
            break
    return out


def xml_prescreen_docx(docx_bytes: bytes, subject: str) -> bool:
    """Kiểm tra nhanh 50ms cấu trúc XML của .docx trước khi mở MS Word để bỏ qua file thiếu đáp án/toàn tự luận."""
    try:
        z = zipfile.ZipFile(io.BytesIO(docx_bytes))
        txt = re.sub(r'<[^>]+>', ' ', z.read('word/document.xml').decode('utf-8', 'ignore'))
        if subject == 'english':
            if not re.search(r'ĐÁP\s+ÁN|HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI|ANSWER\s*KEY|\bKEY\b', txt, re.I):
                return False
            c_ok = len(re.findall(r'(?:Question|Câu)\s+(?:40|50)\s*[\.\:\)]', txt, re.I))
            return c_ok > 0
        if not re.search(r'ĐÁP\s+ÁN|HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI', txt, re.I):
            return False
        if subject == 'math':
            c_ok = len(re.findall(r'Câu\s+12\s*[\.\:\)]', txt)) + len(re.findall(r'Câu\s+50\s*[\.\:\)]', txt))
        else:
            c_ok = len(re.findall(r'Câu\s+18\s*[\.\:\)]', txt)) + len(re.findall(r'Câu\s+40\s*[\.\:\)]', txt))
        if c_ok == 0:
            return False
        p4 = len(re.findall(r'PHẦN\s+(?:IV|4)\b', txt, re.I))
        if p4 > 0 and c_ok <= p4:
            return False
        return True
    except Exception:
        return False


def strict_classify_sub(title: str, default_cat: str, default_sub: str) -> str:
    """Phân loại phân mục cực chuẩn: chỉ xếp vào de-that khi thật sự là đề chính thức / minh họa / tham khảo của Bộ GD."""
    low = ee.strip_accents(title)
    is_mock = bool(re.search(r'thi\s*thu|khao\s*sat|kscl|tap\s*huan|so\s*gd|truong\s*thpt|cum\s*|lien\s*truong|chuyen\s+', low))
    is_real_bo = bool(re.search(r'chinh\s*thuc|minh\s*hoa|tham\s*khao|bo\s*gd', low)) and not is_mock
    if is_real_bo and not re.search(r'giua\s*(?:hoc\s*)?k[iy]|cuoi\s*(?:hoc\s*)?k[iy]|hoc\s*k[iy]', low):
        return 'de-that'
    _, s = ee.classify_exam(title, default_cat, default_sub)
    if s == 'de-that' and is_mock:
        return 'thi-thu'
    return s


def cmd_stats(_args):
    print('\n====================================================================')
    print('  THỐNG KÊ KHO ĐỀ CHUẨN BỘ GD&ĐT — 4 MÔN (0 TỐN TOKEN AI)')
    print('====================================================================')
    grand_exams = 0
    grand_qs = 0
    grand_mb = 0.0
    for subj in ALL_SUBJECTS:
        bm = BankManager(subj)
        q_sum = sum(x['n'] for x in bm.index_items)
        mb = bm.total_atlas_bytes / (1024 * 1024)
        grand_exams += len(bm.index_items)
        grand_qs += q_sum
        grand_mb += mb
        print(f'\n  [{bm.label.upper()}] Tổng: {len(bm.index_items)} đề | {q_sum:,} câu hỏi | Atlas: {mb:.2f} MB')
        for sub in SUBS:
            cat = sub_to_cat(sub)
            cnt = bm.bucket_counts[(cat, sub)]
            mark = 'OK' if cnt >= 50 or sub == 'de-that' else f'thiếu {50 - cnt}'
            print(f'    - {cat:10s} / {sub:7s} : {cnt:3d} đề  ({mark})')
    print(f'\n  TỔNG 4 MÔN (TOÁN + LÍ + HÓA + ANH): {grand_exams} đề | {grand_qs:,} câu hỏi | {grand_mb:.2f} MB WebP')
    print('  (+ 2 chuyên đề Hóa Polymer SGK Bài 12 & 13 = +226 câu lý thuyết)')


def cmd_init_inbox(_args):
    for subj in ALL_SUBJECTS:
        for sub in SUBS:
            os.makedirs(os.path.join(INBOX_DIR, subj, sub), exist_ok=True)
    print(f'\n[OK] Đã sẵn sàng cây thư mục kéo-thả tại: {INBOX_DIR}')
    print('     Cấu trúc: tools/inbox/<math|physics|chemistry>/<gk1|ck1|gk2|ck2|de-that|thi-thu>/')
    print('     Chỉ cần thả file .pdf hoặc .docx (đề lẻ hoặc bộ 10-50 đề) vào đúng mục rồi chạy:')
    print('     python tools/exam_cli.py import --inbox')


def cmd_audit(args):
    if args.fix:
        print('\n[1/4] Chuẩn hóa tiêu đề tiếng Việt gọn đẹp cho toàn bộ kho đề...')
        for subj in ALL_SUBJECTS:
            bm = BankManager(subj)
            if bm.index_items:
                ch = bm.beautify_existing_titles()
                bm.save_index()
                print(f'  -> {subj}-index.js: {len(bm.index_items)} đề (đã làm đẹp {ch} tiêu đề).')
            else:
                bm.save_index()
        print('[2/4] Cập nhật KPI trang chủ index.html...')
        update_index_html_kpis()
        print('[3/4] Chạy kiểm toán toàn diện 4 môn + dọn ảnh thừa...')
    errs = 0
    for subj in ALL_SUBJECTS:
        idx_p = os.path.join(PROJECT_ROOT, 'data', 'exams', f'{subj}-index.js')
        if os.path.exists(idx_p):
            errs += ab.audit_subject(subj, fix_orphans=args.fix)
    if errs == 0:
        print('\n[PASS] 100% KHO ĐỀ 4 MÔN ĐẠT CHUẨN BỘ GD&ĐT — 0 LỖI!')
    else:
        print(f'\n[FAIL] Phát hiện {errs} lỗi cần kiểm tra!')
        sys.exit(1)


def cmd_import(args):
    jobs = []
    if args.inbox:
        if not os.path.isdir(INBOX_DIR):
            cmd_init_inbox(args)
            return
        for subj in ALL_SUBJECTS:
            for sub in SUBS:
                folder = os.path.join(INBOX_DIR, subj, sub)
                if not os.path.isdir(folder):
                    continue
                for fn in sorted(os.listdir(folder)):
                    if fn.lower().endswith(('.pdf', '.docx')) and not fn.startswith('~$'):
                        jobs.append((subj, sub, os.path.join(folder, fn)))
    else:
        if not args.input or not args.subject:
            print('[LỖI] Cần truyền --inbox HOẶC (--subject <math|physics|chemistry> --input <file/thư_mục>).')
            sys.exit(1)
        inp = os.path.abspath(args.input)
        if os.path.isfile(inp):
            jobs.append((args.subject, args.sub, inp))
        elif os.path.isdir(inp):
            for root, _, files in os.walk(inp):
                for fn in sorted(files):
                    if fn.lower().endswith(('.pdf', '.docx')) and not fn.startswith('~$'):
                        jobs.append((args.subject, args.sub, os.path.join(root, fn)))
        else:
            print(f'[LỖI] Không tìm thấy đường dẫn: {inp}')
            sys.exit(1)

    if not jobs:
        print('[THÔNG BÁO] Không tìm thấy file .pdf hoặc .docx nào để nhập.')
        return

    print(f'\n================ NHẬP ĐỀ TỪ MÁY ({len(jobs)} TỆP) ================')
    managers = {}
    for idx, (subj, sub_hint, fpath) in enumerate(jobs, 1):
        if subj not in managers:
            managers[subj] = BankManager(subj)
        bm = managers[subj]
        fname = os.path.basename(fpath)
        print(f'  [{idx}/{len(jobs)}] ({subj}/{sub_hint}) {fname}...', flush=True)
        raw = open(fpath, 'rb').read()
        if fpath.lower().endswith('.pdf') or raw[:4] == b'%PDF':
            st = bm.ingest_pdf_bytes(raw, fname, sub_hint=sub_hint, source='LocalImport', year_hint=args.year)
        elif fpath.lower().endswith('.docx') or raw[:2] == b'PK':
            st = bm.ingest_docx_bytes(raw, fname, sub_hint=sub_hint, source='LocalImport', year_hint=args.year)
        else:
            print('     -> Bỏ qua (không đúng định dạng PDF/DOCX).')
            continue
        print(f'     => Phát hiện {st["slices"]} đề | +{st["added"]} đề mới | {st["dup"]} trùng | {st["rejected"]} không đạt chuẩn/thiếu đáp án', flush=True)

    ec.kill_stray_word()
    for subj, bm in managers.items():
        if bm.added_count > 0:
            bm.save_index()
            print(f'\n[OK] {subj.upper()}: Đã thêm +{bm.added_count} đề mới (tổng {len(bm.index_items)} đề).')
    update_index_html_kpis()
    for subj in managers:
        ab.audit_subject(subj, fix_orphans=True)


def cmd_url(args):
    bm = BankManager(args.subject)
    kind, title, target_url, src = resolve_any_url(args.url)
    if not kind:
        print(f'[LỖI] Không tìm thấy tệp PDF/DOCX công khai trong đường dẫn: {args.url}')
        sys.exit(1)
    print(f'\n[URL] Nguồn: {src} | Loại: {kind} | Tiêu đề: {title[:65]}')
    if kind == 'lgh':
        ok = bm.ingest_lgh_url(target_url, sub_hint=args.sub)
        print(f'  => Kết quả LoiGiaiHay KaTeX: {"ĐÃ THÊM +1 ĐỀ!" if ok else "Bỏ qua (trùng hoặc không đúng ma trận Bộ GD)"}')
    else:
        r = requests.get(target_url, headers=HEADERS, timeout=40)
        if r.status_code != 200:
            print(f'[LỖI] Tải tệp thất bại (HTTP {r.status_code}).')
            sys.exit(1)
        raw = r.content
        if raw[:4] == b'%PDF':
            st = bm.ingest_pdf_bytes(raw, title, sub_hint=args.sub, source=src, source_url=args.url, year_hint=args.year)
        elif raw[:2] == b'PK':
            st = bm.ingest_docx_bytes(raw, title, sub_hint=args.sub, source=src, source_url=args.url, year_hint=args.year)
            ec.kill_stray_word()
        else:
            print('[LỖI] Dữ liệu tải về không phải PDF hoặc DOCX hợp lệ.')
            sys.exit(1)
        print(f'  => Phát hiện {st["slices"]} đề | +{st["added"]} đề mới | {st["dup"]} trùng | {st["rejected"]} không đạt chuẩn')

    if bm.added_count > 0:
        bm.save_index()
        update_index_html_kpis()
        ab.audit_subject(args.subject, fix_orphans=True)


def _crawl_lgh_for_subject(bm: BankManager, target_subs: list, target_quota: int):
    hubs = LGH_HUBS.get(bm.subject, [])
    if not hubs:
        return
    print(f'  [LoiGiaiHay KaTeX] Đang quét {len(hubs)} mục cho {bm.label}...', flush=True)
    art_urls = []
    seen_a = set()
    for _sub, hu in hubs:
        try:
            r = requests.get(hu, headers=HEADERS, timeout=14)
            if r.status_code != 200:
                continue
            soup = BeautifulSoup(r.text, 'html.parser')
            for a in soup.select('a[href]'):
                h = a.get('href', '')
                if re.search(r'-a\d+\.html$', h):
                    full = 'https://loigiaihay.com' + h if h.startswith('/') else h
                    if full not in seen_a and full not in bm.seen_urls:
                        seen_a.add(full)
                        art_urls.append(full)
                elif re.search(r'-e\d+\.html$', h) and any(k in h.lower() for k in ['hoa-hoc-12', 'hoa-12']):
                    full_e = 'https://loigiaihay.com' + h if h.startswith('/') else h
                    try:
                        re2 = requests.get(full_e, headers=HEADERS, timeout=12)
                        if re2.status_code == 200:
                            s2 = BeautifulSoup(re2.text, 'html.parser')
                            for a2 in s2.select('a[href]'):
                                h2 = a2.get('href', '')
                                if re.search(r'-a\d+\.html$', h2):
                                    f2 = 'https://loigiaihay.com' + h2 if h2.startswith('/') else h2
                                    if f2 not in seen_a and f2 not in bm.seen_urls:
                                        seen_a.add(f2)
                                        art_urls.append(f2)
                    except Exception:
                        pass
        except Exception:
            pass
    print(f'     -> Tìm thấy {len(art_urls)} bài viết LoiGiaiHay mới.', flush=True)
    added_lgh = 0
    for u in art_urls[:140]:
        if bm.ingest_lgh_url(u, sub_hint='auto', quota_limit=target_quota):
            added_lgh += 1
    if added_lgh:
        print(f'     -> Đã trích xuất +{added_lgh} đề thuần KaTeX từ LoiGiaiHay!', flush=True)


def cmd_crawl(args):
    subjects = list(ALL_SUBJECTS) if args.subject == 'all' else [args.subject]
    target_subs = list(SUBS) if args.sub == 'all' else [args.sub]

    for subj in subjects:
        bm = BankManager(subj)
        print(f'\n============================================================')
        print(f'  AUTO-CRAWL 0-TOKEN: {bm.label.upper()} (Mục tiêu >= {args.target} đề/mục)')
        print(f'============================================================')

        if not args.skip_lgh:
            _crawl_lgh_for_subject(bm, target_subs, args.target)

        # Lấy thêm toàn bộ pool từ XML Sitemap của Thi247 (nhanh, đủ mọi phân mục!)
        smap_items = crawl_thi247_sitemap(subj, max_sitemaps=8)
        smap_by_sub = {s: [] for s in SUBS}
        for src, slug, u in smap_items:
            _, s_cls = ee.classify_exam(slug + ' ' + u, 'tot-nghiep', 'thi-thu')
            if s_cls in smap_by_sub:
                smap_by_sub[s_cls].append((src, slug, u))
        if smap_items:
            print(f'  [Thi247 Sitemap] Tìm thấy {len(smap_items)} đề ứng viên ({ {k: len(v) for k, v in smap_by_sub.items() if v} })', flush=True)

        for sub in target_subs:
            cat = sub_to_cat(sub)
            bkey = (cat, sub)
            q_lim = 60 if sub == 'de-that' else max(args.target, 140 if sub == 'thi-thu' else args.target)
            if bm.bucket_counts[bkey] >= q_lim:
                print(f'  [{sub:7s}] Đã đủ chỉ tiêu ({bm.bucket_counts[bkey]}/{q_lim}) -> Bỏ qua.')
                continue

            seeds = CRAWL_SEEDS.get(subj, {}).get(sub, [])
            print(f'  [{sub:7s}] Hiện có {bm.bucket_counts[bkey]}/{q_lim} -> Đang quét {len(seeds)} chuyên mục ({args.pages} trang) + Sitemap...', flush=True)
            posts = []
            seen_p = set()
            for item in smap_by_sub.get(sub, []):
                if item[2] not in seen_p:
                    seen_p.add(item[2])
                    posts.append(item)
            for src, base_u in seeds:
                for item in crawl_archive_links(src, base_u, subj, max_pages=args.pages):
                    if item[2] not in seen_p:
                        seen_p.add(item[2])
                        posts.append(item)
            # Ưu tiên PDF trực tiếp (VNDeThi/Thi247/ToanMath) + bộ đề nhiều đề của TVHL lên đầu
            posts.sort(key=lambda x: (0 if x[0] != 'ThuVienHocLieu' else 1, 0 if re.search(r'bo-\d+|\d+-de', x[2], re.I) else 1))
            print(f'     -> Tổng {len(posts)} bài viết ứng viên.', flush=True)

            # Tải và phân loại song song các bài PDF (VNDeThi/Thi247/ToanMath), xử lý tuần tự cho TVHL (.docx)
            pdf_posts = [p for p in posts if p[0] != 'ThuVienHocLieu' and p[2] not in bm.seen_urls]
            tvhl_posts = [p for p in posts if p[0] == 'ThuVienHocLieu' and p[2] not in bm.seen_urls]

            def fetch_pdf_post(item):
                src, ptitle, purl = item
                rt, furl = hm.resolve_post_to_pdf_url(purl, src)
                if not furl:
                    return None
                try:
                    rf = requests.get(furl, headers=HEADERS, timeout=22)
                    if rf.status_code == 200 and rf.content[:4] == b'%PDF' and len(rf.content) >= 15000:
                        return (src, rt or ptitle, purl, rf.content)
                except Exception:
                    pass
                return None

            # Quét nhanh theo lô 16 bài PDF song song
            for bs in range(0, len(pdf_posts), 16):
                if bm.bucket_counts[bkey] >= q_lim:
                    break
                batch = pdf_posts[bs:bs + 16]
                with ThreadPoolExecutor(max_workers=6) as ex:
                    for res in ex.map(fetch_pdf_post, batch):
                        if not res or bm.bucket_counts[bkey] >= q_lim:
                            continue
                        src, disp_t, purl, raw = res
                        # Tự phân loại chuẩn xác theo tiêu đề thật (tránh đề HK1 hoặc thi thử rơi nhầm mục!)
                        real_sub = strict_classify_sub(disp_t, cat, sub)
                        if bm.bucket_counts[(sub_to_cat(real_sub), real_sub)] >= q_lim:
                            continue
                        st = bm.ingest_pdf_bytes(raw, disp_t, sub_hint=real_sub, source=src, source_url=purl, quota_limit=q_lim)
                        if st['added'] > 0:
                            print(f'     +[{real_sub:7s} {bm.bucket_counts[(sub_to_cat(real_sub), real_sub)]:2d}/{q_lim}] +{st["added"]} đề [{src}] {beautify_title(disp_t)[:56]}', flush=True)
                            bm.save_index()

            # Quét bổ sung các bài .docx ThuVienHocLieu (lịch sự 1 luồng) nếu mục vẫn chưa đủ và không bật --pdf-only
            if not getattr(args, 'pdf_only', False):
                for src, ptitle, purl in tvhl_posts[:35]:
                    if bm.bucket_counts[bkey] >= q_lim:
                        break
                    if purl in bm.seen_urls:
                        continue
                    time.sleep(1.2)
                    resolved_t, furl = hm.resolve_post_to_pdf_url(purl, src)
                    if not furl:
                        continue
                    try:
                        rf = requests.get(furl, headers=HEADERS, timeout=30)
                        if rf.status_code != 200 or len(rf.content) < 15000:
                            continue
                    except Exception:
                        continue
                    raw = rf.content
                    disp_t = resolved_t or ptitle
                    real_sub = strict_classify_sub(disp_t, cat, sub)
                    if raw[:4] == b'%PDF':
                        st = bm.ingest_pdf_bytes(raw, disp_t, sub_hint=real_sub, source=src, source_url=purl, quota_limit=q_lim)
                    elif raw[:2] == b'PK' and xml_prescreen_docx(raw, subj):
                        st = bm.ingest_docx_bytes(raw, disp_t, sub_hint=real_sub, source=src, source_url=purl, quota_limit=q_lim)
                    else:
                        continue
                    if st['added'] > 0:
                        print(f'     +[{real_sub:7s} {bm.bucket_counts[(sub_to_cat(real_sub), real_sub)]:2d}/{q_lim}] +{st["added"]} đề [{src}] {beautify_title(disp_t)[:56]}', flush=True)
                        bm.save_index()

        ec.kill_stray_word()
        bm.save_index()
        print(f'\n[OK] {bm.label.upper()}: Đã bổ sung +{bm.added_count} đề mới (tổng {len(bm.index_items)} đề).')

    update_index_html_kpis()
    for subj in subjects:
        ab.audit_subject(subj, fix_orphans=True)


def main():
    ap = argparse.ArgumentParser(
        prog='exam_cli.py',
        description='Bộ công cụ 0-token tự động trích xuất, kiểm toán & cập nhật kho đề Toán/Lý/Hóa 12 chuẩn Bộ GD&ĐT',
    )
    sp = ap.add_subparsers(dest='cmd', required=True)

    sp.add_parser('stats', help='Xem thống kê chi tiết kho đề 3 môn hiện tại')
    sp.add_parser('init-inbox', help='Tạo cây thư mục tools/inbox/ để kéo thả file PDF/DOCX')

    p_aud = sp.add_parser('audit', help='Kiểm toán 100% kho đề 3 môn (0 lỗi, 0 trùng)')
    p_aud.add_argument('--fix', action='store_true', help='Chuẩn hóa tiêu đề đẹp, đồng bộ *-index.js, KPI index.html và xóa ảnh thừa')

    p_imp = sp.add_parser('import', help='Nhập file PDF/DOCX lẻ, bộ đề tổng hợp, thư mục hoặc inbox')
    p_imp.add_argument('--inbox', action='store_true', help='Quét toàn bộ thư mục tools/inbox/')
    p_imp.add_argument('--subject', choices=list(ALL_SUBJECTS), help='Môn học (math / physics / chemistry)')
    p_imp.add_argument('--sub', choices=list(SUBS) + ['auto'], default='auto', help='Phân mục (mặc định auto)')
    p_imp.add_argument('--input', help='Đường dẫn file .pdf/.docx hoặc thư mục chứa nhiều đề')
    p_imp.add_argument('--year', type=int, default=0, help='Ghi đè năm học (VD: 2026), mặc định tự nhận diện')

    p_url = sp.add_parser('url', help='Nhập đề trực tiếp từ 1 đường link Web / PDF / DOCX / Drive')
    p_url.add_argument('--subject', choices=list(ALL_SUBJECTS), required=True)
    p_url.add_argument('--sub', choices=list(SUBS) + ['auto'], default='auto')
    p_url.add_argument('--url', required=True, help='Đường dẫn bài viết hoặc link tải PDF/DOCX/Google Drive')
    p_url.add_argument('--year', type=int, default=0)

    p_cr = sp.add_parser('crawl', help='Tự động quét web đa nguồn bổ sung các mục còn thiếu (0 tốn token)')
    p_cr.add_argument('--subject', choices=list(ALL_SUBJECTS) + ['all'], default='all')
    p_cr.add_argument('--sub', choices=list(SUBS) + ['all'], default='all')
    p_cr.add_argument('--target', type=int, default=56, help='Số đề mục tiêu mỗi mục (mặc định 56)')
    p_cr.add_argument('--pages', type=int, default=5, help='Số trang quét mỗi nguồn (mặc định 5)')
    p_cr.add_argument('--skip-lgh', action='store_true', help='Bỏ qua nguồn LoiGiaiHay KaTeX')
    p_cr.add_argument('--pdf-only', action='store_true', help='Chỉ quét nhanh nguồn PDF trực tiếp (bỏ qua chuyển đổi .docx Word)')

    args = ap.parse_args()
    dispatch = {
        'stats': cmd_stats,
        'init-inbox': cmd_init_inbox,
        'audit': cmd_audit,
        'import': cmd_import,
        'url': cmd_url,
        'crawl': cmd_crawl,
    }
    dispatch[args.cmd](args)


if __name__ == '__main__':
    main()
