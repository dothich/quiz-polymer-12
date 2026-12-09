#!/usr/bin/env python3
"""
ExamCLI — Bộ công cụ độc lập 100% KHÔNG TỐN TOKEN AI để quản lý, nhập và tự động
thu hoạch kho đề thi tương tác Toán 12 & Vật lí 12 chuẩn ma trận Bộ GD&ĐT.

Tính năng chính (chạy cục bộ hoàn toàn bằng Python + PyMuPDF + MS Word COM):
  1. stats       : Xem thống kê chi tiết số đề, số câu, ma trận, dung lượng ảnh
  2. audit       : Kiểm toán 100% kho đề (0 lỗi, 0 trùng, đồng bộ index + KPI web)
  3. init-inbox  : Tạo sẵn cây thư mục tools/inbox/ để kéo thả file PDF/DOCX
  4. import      : Nhập file PDF/DOCX lẻ, bộ 10-50 đề tổng hợp, thư mục hoặc inbox
  5. url         : Nhập trực tiếp từ 1 link Web (ToanMath/VNDeThi/Thi247/TVHL/LoiGiaiHay/Drive)
  6. crawl       : Tự động quét đa nguồn công khai bổ sung các mục còn thiếu (0 cần AI!)

Cách chạy nhanh (không cần cài virtualenv):
  uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py stats
"""

import argparse
import glob
import hashlib
import io
import json
import os
import re
import shutil
import subprocess
import sys
import time
import zipfile
from collections import Counter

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


def sub_to_cat(sub: str) -> str:
    return 'tot-nghiep' if sub in ('de-that', 'thi-thu') else 'lop-12'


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
    total_exams = 2  # 2 bài Hóa Polymer (Bài 12 & Bài 13)
    total_qs = 158   # 80 câu Bài 12 + 78 câu Bài 13
    for subj in ('math', 'physics'):
        sub_dir = os.path.join(PROJECT_ROOT, 'data', 'exams', subj)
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
    """Quản lý nạp, chống trùng, trích xuất và xuất chỉ mục cho 1 môn (math hoặc physics)."""

    def __init__(self, subject: str):
        self.subject = subject
        self.prefix = 'm' if subject == 'math' else 'p'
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

    def save_index(self):
        self.index_items.sort(
            key=lambda x: (-x['y'], 0 if x['cur'] == '2018' else 1, -x['so'], 0 if x['fmt'] == 'katex' else 1, x['t'])
        )
        var_name = 'MATH_EXAMS_INDEX' if self.subject == 'math' else 'PHYSICS_EXAMS_INDEX'
        idx_path = os.path.join(self.out_root, f'{self.subject}-index.js')
        with open(idx_path, 'w', encoding='utf-8') as f:
            f.write('// Generated by tools/exam_cli.py — Strict MoET Matrix, 100% Verified Answers, 0 Duplicates\n')
            f.write(f'window.{var_name} = ')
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
        """
        Tự động nhận diện file PDF là 1 đề lẻ hay bộ đề tổng hợp nhiều đề,
        tách từng đề con chuẩn ma trận Bộ GD&ĐT, chống trùng và lưu Page-Atlas WebP + JSON.
        """
        stats = {'slices': 0, 'added': 0, 'dup': 0, 'rejected': 0}
        try:
            doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
        except Exception:
            return stats

        base_clean = hm.clean_display_title(base_title)
        base_clean = re.sub(r'\.(?:pdf|docx)$', '', base_clean, flags=re.I).strip()
        if sub_hint == 'auto' or sub_hint not in SUBS:
            cat, sub_cat = ee.classify_exam(base_clean + ' ' + source_url, 'tot-nghiep', 'thi-thu')
        else:
            sub_cat = sub_hint
            cat = sub_to_cat(sub_cat)
        bkey = (cat, sub_cat)

        yr = year_hint if year_hint in (2024, 2025, 2026, 2027) else ee.detect_year(base_clean, source_url)
        if yr not in (2024, 2025, 2026, 2027):
            yr = 2026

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

            title = base_clean if len(markers) == 1 else f'{base_clean} — Đề số {mi + 1}'
            nt = hm.normalize_title_key(title)
            if nt in self.seen_title:
                if len(markers) == 1:
                    stats['dup'] += 1
                    continue
                title = f'{base_clean} — Đề số {mi + 1} (Mã {self.next_id_num})'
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
            cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
            tl = 90 if self.subject == 'math' else 50
            payload = {
                'id': exam_id,
                'title': title,
                'subject': 'Toán học 12' if self.subject == 'math' else 'Vật lí 12',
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
        """Chuyển .docx -> PDF vector sạch (có đệm đĩa chống chuyển lại) rồi trích xuất."""
        h = hashlib.md5(docx_bytes).hexdigest()[:14]
        cache_p = os.path.join(PDF_CACHE_DIR, f'{h}.pdf')
        if os.path.exists(cache_p) and os.path.getsize(cache_p) > 2000:
            pdf_bytes = open(cache_p, 'rb').read()
        else:
            t0 = time.time()
            print(f'     -> Đang chuyển .docx sang PDF vector bằng MS Word cục bộ...', flush=True)
            pdf_bytes = ec.fast_docx_to_pdf(docx_bytes, timeout_sec=220)
            if not pdf_bytes:
                print(f'     -> [LỖI] Không thể chuyển đổi .docx ({time.time()-t0:.0f}s).', flush=True)
                return {'slices': 0, 'added': 0, 'dup': 0, 'rejected': 1}
            print(f'     -> Chuyển đổi xong ({len(pdf_bytes)//1024} KB) trong {time.time()-t0:.1f}s', flush=True)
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
        if sub_hint == 'auto' or sub_hint not in SUBS:
            cat, sub_cat = ee.classify_exam(item['title'], 'tot-nghiep', 'thi-thu')
        else:
            sub_cat = sub_hint
            cat = sub_to_cat(sub_cat)
        bkey = (cat, sub_cat)
        if self.bucket_counts[bkey] >= quota_limit:
            return False
        afp = compute_ans_fp(qs)
        nt = hm.normalize_title_key(item['title'])
        if afp in self.seen_fp or nt in self.seen_title:
            return False

        exam_id = self._next_id()
        yr = ee.detect_year(item['title'], url)
        prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub_cat == 'de-that' else ee.detect_province(item['title'])
        cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
        tl = 90 if self.subject == 'math' else 50
        payload = {
            'id': exam_id,
            'title': hm.clean_display_title(item['title']),
            'subject': 'Toán học 12' if self.subject == 'math' else 'Vật lí 12',
            'category': cat,
            'subCategory': sub_cat,
            'year': yr,
            'curriculum': cur,
            'province': prov,
            'region': reg,
            'source': 'LoiGiaiHay',
            'sourceUrl': url,
            'maDe': '',
            'timeLimit': tl,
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
    """Nhận diện tự động mọi loại link (LoiGiaiHay / PDF trực tiếp / DOCX / Google Drive / bài viết web)."""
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


def cmd_stats(_args):
    print('\n====================================================================')
    print('  THỐNG KÊ KHO ĐỀ CHUẨN BỘ GD&ĐT (0 TỐN TOKEN AI)')
    print('====================================================================')
    grand_exams = 0
    grand_qs = 0
    grand_mb = 0.0
    for subj, label in [('math', 'TOÁN HỌC 12'), ('physics', 'VẬT LÍ 12')]:
        bm = BankManager(subj)
        q_sum = sum(x['n'] for x in bm.index_items)
        mb = bm.total_atlas_bytes / (1024 * 1024)
        grand_exams += len(bm.index_items)
        grand_qs += q_sum
        grand_mb += mb
        print(f'\n  [{label}] Tổng: {len(bm.index_items)} đề | {q_sum:,} câu hỏi | Atlas: {mb:.2f} MB')
        for sub in SUBS:
            cat = sub_to_cat(sub)
            cnt = bm.bucket_counts[(cat, sub)]
            mark = 'OK' if cnt >= 50 or sub == 'de-that' else f'thiếu {50 - cnt}'
            print(f'    - {cat:10s} / {sub:7s} : {cnt:3d} đề  ({mark})')
    print(f'\n  TỔNG TOÁN + VẬT LÍ: {grand_exams} đề | {grand_qs:,} câu hỏi | {grand_mb:.2f} MB WebP')
    print('  (+ 2 bài Hóa Polymer = +158 câu hỏi)')


def cmd_init_inbox(_args):
    created = 0
    for subj in ('math', 'physics'):
        for sub in SUBS:
            p = os.path.join(INBOX_DIR, subj, sub)
            if not os.path.exists(p):
                os.makedirs(p, exist_ok=True)
                created += 1
    print(f'\n[OK] Đã sẵn sàng cây thư mục kéo-thả tại: {INBOX_DIR}')
    print('     Cấu trúc: tools/inbox/<math|physics>/<gk1|ck1|gk2|ck2|de-that|thi-thu>/')
    print('     Chỉ cần thả file .pdf hoặc .docx (đề lẻ hoặc bộ 10-50 đề) vào đúng mục rồi chạy:')
    print('     python tools/exam_cli.py import --inbox')


def cmd_audit(args):
    if args.fix:
        print('\n[1/3] Đồng bộ lại math-index.js & physics-index.js từ đĩa...')
        for subj in ('math', 'physics'):
            bm = BankManager(subj)
            bm.save_index()
            print(f'  -> {subj}-index.js: {len(bm.index_items)} đề chuẩn Bộ GD.')
        print('[2/3] Cập nhật KPI trang chủ index.html...')
        update_index_html_kpis()
        print('[3/3] Chạy kiểm toán toàn diện + dọn ảnh thừa...')
    e1 = ab.audit_subject('math', fix_orphans=args.fix)
    e2 = ab.audit_subject('physics', fix_orphans=args.fix)
    if e1 + e2 == 0:
        print('\n[PASS] 100% KHO ĐỀ ĐẠT CHUẨN BỘ GD&ĐT — 0 LỖI!')
    else:
        print(f'\n[FAIL] Phát hiện {e1 + e2} lỗi cần kiểm tra!')
        sys.exit(1)


def cmd_import(args):
    jobs = []  # (subject, sub_hint, file_path)
    if args.inbox:
        if not os.path.isdir(INBOX_DIR):
            cmd_init_inbox(args)
            return
        for subj in ('math', 'physics'):
            for sub in SUBS:
                folder = os.path.join(INBOX_DIR, subj, sub)
                if not os.path.isdir(folder):
                    continue
                for fn in sorted(os.listdir(folder)):
                    if fn.lower().endswith(('.pdf', '.docx')) and not fn.startswith('~$'):
                        jobs.append((subj, sub, os.path.join(folder, fn)))
    else:
        if not args.input or not args.subject:
            print('[LỖI] Cần truyền --inbox HOẶC (--subject <math|physics> --input <file/thư_mục>).')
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


# ==================== BUILT-IN LIVE CRAWLER (ZERO SCRATCH DEPENDENCY) ====================

CRAWL_SEEDS = {
    'math': {
        'gk1': [
            ('ToanMath', 'https://toanmath.com/de-thi-giua-ki-1-toan-12'),
            ('VNDeThi', 'https://vndethi.com/de-thi-giua-ki-1-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-giua-hoc-ki-1-toan-12/'),
        ],
        'ck1': [
            ('ToanMath', 'https://toanmath.com/de-thi-hk1-toan-12'),
            ('VNDeThi', 'https://vndethi.com/de-thi-hoc-ki-1-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoc-ki-1-toan-12/'),
        ],
        'gk2': [
            ('ToanMath', 'https://toanmath.com/de-thi-giua-ki-2-toan-12'),
            ('VNDeThi', 'https://vndethi.com/de-thi-giua-ki-2-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-giua-hoc-ki-2-toan-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-2-toan-12/'),
        ],
        'ck2': [
            ('ToanMath', 'https://toanmath.com/de-thi-hk2-toan-12'),
            ('VNDeThi', 'https://vndethi.com/de-thi-hoc-ki-2-toan-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoc-ki-2-toan-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-2-toan-12/'),
        ],
        'thi-thu': [
            ('ToanMath', 'https://toanmath.com/de-thi-thu-thpt-mon-toan'),
            ('VNDeThi', 'https://vndethi.com/de-thi-thu-thpt-quoc-gia-mon-toan/'),
            ('Thi247', 'https://thi247.com/de-thi-thu-thpt-quoc-gia-mon-toan/'),
        ],
    },
    'physics': {
        'gk1': [
            ('VNDeThi', 'https://vndethi.com/de-thi-giua-ki-1-vat-ly-12/'),
            ('Thi247', 'https://thi247.com/de-thi-giua-hoc-ki-1-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-1-vat-li-12/'),
        ],
        'ck1': [
            ('VNDeThi', 'https://vndethi.com/de-thi-hoc-ki-1-vat-ly-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoc-ki-1-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-1-vat-li-12/'),
        ],
        'gk2': [
            ('VNDeThi', 'https://vndethi.com/de-thi-giua-ki-2-vat-ly-12/'),
            ('Thi247', 'https://thi247.com/de-thi-giua-hoc-ki-2-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-giua-ki-2-vat-li-12/'),
        ],
        'ck2': [
            ('VNDeThi', 'https://vndethi.com/de-thi-hoc-ki-2-vat-ly-12/'),
            ('Thi247', 'https://thi247.com/de-thi-hoc-ki-2-vat-ly-12/'),
            ('ThuVienHocLieu', 'https://thuvienhoclieu.com/de-thi-hoc-ki-2-vat-li-12/'),
        ],
        'thi-thu': [
            ('VNDeThi', 'https://vndethi.com/de-thi-thu-thpt-quoc-gia-mon-vat-ly/'),
            ('Thi247', 'https://thi247.com/de-thi-thu-thpt-quoc-gia-mon-vat-ly/'),
        ],
    },
}


def crawl_archive_links(src: str, base_url: str, max_pages: int = 4):
    """Quét link bài viết mới nhất từ chuyên mục web (lịch sự, tự dừng khi gặp 404/429)."""
    out = []
    seen = set()
    for pg in range(1, max_pages + 1):
        u = base_url if pg == 1 else f'{base_url.rstrip("/")}/page/{pg}/'
        if src == 'ThuVienHocLieu':
            time.sleep(1.2)
        try:
            r = requests.get(u, headers=HEADERS, timeout=15)
            if r.status_code != 200:
                break
            soup = BeautifulSoup(r.text, 'html.parser')
            links = soup.select('h2 a, h3 a, .entry-title a')
            if not links:
                break
            for a in links:
                href = a.get('href', '')
                title = a.get_text(' ', strip=True)
                if not href.startswith('http') or href in seen or len(title) < 12:
                    continue
                low = ee.strip_accents(title + ' ' + href)
                if any(b in low for b in ['hoc sinh gioi', 'hsg', 'gdtx', 'chuyen de', 'de cuong', 'giao an', '2018', '2019', '2020', '2021', '2022']):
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
        if not re.search(r'ĐÁP\s+ÁN|HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI', txt, re.I):
            return False
        if subject == 'physics':
            return bool(re.search(r'Câu\s+(?:18|40)\s*[\.\:\)]', txt))
        return bool(re.search(r'Câu\s+(?:12|50)\s*[\.\:\)]', txt))
    except Exception:
        return False


def cmd_crawl(args):
    subjects = ['math', 'physics'] if args.subject == 'all' else [args.subject]
    target_subs = [s for s in SUBS if s != 'de-that'] if args.sub == 'all' else [args.sub]

    for subj in subjects:
        bm = BankManager(subj)
        print(f'\n============================================================')
        print(f'  AUTO-CRAWL 0-TOKEN: {subj.upper()} (Mục tiêu >= {args.target} đề/mục)')
        print(f'============================================================')

        for sub in target_subs:
            cat = sub_to_cat(sub)
            bkey = (cat, sub)
            q_lim = max(args.target, 85 if sub == 'thi-thu' else args.target)
            if bm.bucket_counts[bkey] >= q_lim:
                print(f'  [{sub:7s}] Đã đủ chỉ tiêu ({bm.bucket_counts[bkey]}/{q_lim}) -> Bỏ qua.')
                continue

            seeds = CRAWL_SEEDS.get(subj, {}).get(sub, [])
            print(f'  [{sub:7s}] Hiện có {bm.bucket_counts[bkey]}/{q_lim} -> Đang quét {len(seeds)} nguồn ({args.pages} trang/nguồn)...', flush=True)
            posts = []
            for src, base_u in seeds:
                posts.extend(crawl_archive_links(src, base_u, max_pages=args.pages))
            print(f'     -> Tìm thấy {len(posts)} bài viết ứng viên.', flush=True)

            for pi, (src, ptitle, purl) in enumerate(posts, 1):
                if bm.bucket_counts[bkey] >= q_lim:
                    break
                if purl in bm.seen_urls:
                    continue
                if src == 'ThuVienHocLieu':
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
                if raw[:4] == b'%PDF':
                    st = bm.ingest_pdf_bytes(raw, disp_t, sub_hint=sub, source=src, source_url=purl, quota_limit=q_lim)
                elif raw[:2] == b'PK' and xml_prescreen_docx(raw, subj):
                    st = bm.ingest_docx_bytes(raw, disp_t, sub_hint=sub, source=src, source_url=purl, quota_limit=q_lim)
                else:
                    continue
                if st['added'] > 0:
                    print(f'     +[{bm.bucket_counts[bkey]:2d}/{q_lim}] +{st["added"]} đề từ [{src}] {disp_t[:55]}', flush=True)

        ec.kill_stray_word()
        if bm.added_count > 0:
            bm.save_index()
            print(f'\n[OK] {subj.upper()}: Đã bổ sung +{bm.added_count} đề mới (tổng {len(bm.index_items)} đề).')
        else:
            print(f'\n[INFO] {subj.upper()}: Không có đề mới nào thêm vào (các mục đã đầy hoặc đã có sẵn).')

    update_index_html_kpis()
    for subj in subjects:
        ab.audit_subject(subj, fix_orphans=True)


def main():
    ap = argparse.ArgumentParser(
        prog='exam_cli.py',
        description='Bộ công cụ 0-token tự động trích xuất, kiểm toán & cập nhật kho đề Toán/Lý 12 chuẩn Bộ GD&ĐT',
    )
    sp = ap.add_subparsers(dest='cmd', required=True)

    sp.add_parser('stats', help='Xem thống kê chi tiết kho đề hiện tại')
    sp.add_parser('init-inbox', help='Tạo cây thư mục tools/inbox/ để kéo thả file PDF/DOCX')

    p_aud = sp.add_parser('audit', help='Kiểm toán 100% kho đề (0 lỗi, 0 trùng)')
    p_aud.add_argument('--fix', action='store_true', help='Tự động đồng bộ lại *-index.js, KPI index.html và xóa ảnh thừa')

    p_imp = sp.add_parser('import', help='Nhập file PDF/DOCX lẻ, bộ đề tổng hợp, thư mục hoặc inbox')
    p_imp.add_argument('--inbox', action='store_true', help='Quét toàn bộ thư mục tools/inbox/')
    p_imp.add_argument('--subject', choices=['math', 'physics'], help='Môn học (math hoặc physics)')
    p_imp.add_argument('--sub', choices=list(SUBS) + ['auto'], default='auto', help='Phân mục (mặc định auto)')
    p_imp.add_argument('--input', help='Đường dẫn file .pdf/.docx hoặc thư mục chứa nhiều đề')
    p_imp.add_argument('--year', type=int, default=0, help='Ghi đè năm học (VD: 2026), mặc định tự nhận diện')

    p_url = sp.add_parser('url', help='Nhập đề trực tiếp từ 1 đường link Web / PDF / DOCX / Drive')
    p_url.add_argument('--subject', choices=['math', 'physics'], required=True)
    p_url.add_argument('--sub', choices=list(SUBS) + ['auto'], default='auto')
    p_url.add_argument('--url', required=True, help='Đường dẫn bài viết hoặc link tải PDF/DOCX/Google Drive')
    p_url.add_argument('--year', type=int, default=0)

    p_cr = sp.add_parser('crawl', help='Tự động quét web đa nguồn bổ sung các mục còn thiếu (0 tốn token)')
    p_cr.add_argument('--subject', choices=['math', 'physics', 'all'], default='all')
    p_cr.add_argument('--sub', choices=list(SUBS) + ['all'], default='all')
    p_cr.add_argument('--target', type=int, default=56, help='Số đề mục tiêu mỗi mục (mặc định 56)')
    p_cr.add_argument('--pages', type=int, default=4, help='Số trang quét mỗi nguồn (mặc định 4)')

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
