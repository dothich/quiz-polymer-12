#!/usr/bin/env python3
"""
HarvestMaster — Bộ máy tổng hợp & trích xuất hàng loạt đề thi Toán 12 & Vật lí 12
từ đa nguồn công khai (LoiGiaiHay KaTeX + ToanMath + VNDeThi + Thi247 + Giaitoan8 + TaiLieuOnThi)
theo đúng ma trận chuẩn Bộ GD&ĐT (GDPT 2018 & CT cũ 2006), chống trùng đề 100% bằng MD5 vân tay.

Chạy độc lập 0 tốn token AI:
  uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/harvest_master.py --subject math
  uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/harvest_master.py --subject physics
"""

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests
from bs4 import BeautifulSoup

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import exam_extractor as ee
import pdf_extractor as pe

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
}

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH_DIR = os.path.join(PROJECT_ROOT, 'tools', '.cache', 'catalogs')
os.makedirs(SCRATCH_DIR, exist_ok=True)

# Hạn mức mục tiêu cho từng mục (đảm bảo >= 50 đề mỗi mục chuẩn ma trận Bộ GD!)
QUOTAS = {
    ('lop-12', 'gk1'): 56,
    ('lop-12', 'ck1'): 56,
    ('lop-12', 'gk2'): 56,
    ('lop-12', 'ck2'): 56,
    ('tot-nghiep', 'de-that'): 60,
    ('tot-nghiep', 'thi-thu'): 85,
}


def is_valid_moet_shape(subject: str, mcq: int, tf: int, sa: int) -> bool:
    if subject == 'math':
        return (mcq, tf, sa) in ((12, 4, 6), (50, 0, 0))
    if subject == 'english':
        return (mcq, tf, sa) in ((40, 0, 0), (50, 0, 0))
    return (mcq, tf, sa) in ((18, 4, 6), (40, 0, 0))


def normalize_title_key(title: str) -> str:
    n = ee.strip_accents(title)
    n = re.sub(r'\b(co dap an|va loi giai chi tiet|loi giai chi tiet|giai chi tiet|file pdf|file word|kem dap an)\b', ' ', n)
    return re.sub(r'[^a-z0-9]+', '', n)


def clean_display_title(title: str) -> str:
    t = re.sub(r'\s+', ' ', title).strip()
    t = re.sub(r'\.pdf$', '', t, flags=re.I).strip()
    t = re.sub(r'^\d+\.\s*', '', t).strip()
    t = re.sub(r'^\s*Bản sao của\s*', '', t, flags=re.I).strip()
    return t


WORD_LOCK = threading.Lock()


def convert_docx_bytes_to_pdf_bytes(docx_bytes: bytes):
    """Chuyển đổi file .docx (chứa công thức MathType/Word) sang PDF vector sạch bằng MS Word cục bộ (0 tốn token)."""
    with WORD_LOCK:
        td = tempfile.mkdtemp(prefix='docx2pdf_')
        try:
            in_p = os.path.join(td, 'in.docx')
            out_p = os.path.join(td, 'out.pdf')
            with open(in_p, 'wb') as f:
                f.write(docx_bytes)
            ps_cmd = (
                "$word = New-Object -ComObject Word.Application; "
                "$word.Visible = $false; $word.DisplayAlerts = 0; "
                f"$doc = $word.Documents.Open('{in_p}', $false, $true); "
                f"$doc.SaveAs([ref]'{out_p}', [ref]17); "
                "$doc.Close($false); $word.Quit()"
            )
            res = subprocess.run(['powershell', '-NoProfile', '-Command', ps_cmd], capture_output=True, text=True, timeout=35)
            if res.returncode == 0 and os.path.exists(out_p):
                with open(out_p, 'rb') as f:
                    data = f.read()
                if data[:4] == b'%PDF':
                    return data
        except Exception:
            pass
        finally:
            shutil.rmtree(td, ignore_errors=True)
    return None


def download_pdf_bytes(url: str, timeout: int = 22):
    try:
        # Chuyển đổi link Google Drive sang link tải trực tiếp
        m_gd = re.search(r'drive\.google\.com/file/d/([a-zA-Z0-9_-]+)', url)
        if m_gd:
            url = f'https://drive.usercontent.google.com/download?id={m_gd.group(1)}&export=download&confirm=t'
        r = requests.get(url, headers=HEADERS, timeout=timeout)
        if r.status_code != 200 or len(r.content) > 25 * 1024 * 1024:
            return None
        if r.content[:4] == b'%PDF':
            return r.content
        # Nếu là file Word .docx (ZIP PK header) -> chỉ chuyển file đơn lẻ (< 3 MB), tránh treo Word ở file bộ đề 100+ trang!
        if r.content[:2] == b'PK' and len(r.content) < 3 * 1024 * 1024 and ('.docx' in url.lower() or 'drive.usercontent' in url.lower() or 'thuvienhoclieu' in url.lower()):
            return convert_docx_bytes_to_pdf_bytes(r.content)
    except Exception:
        pass
    return None


def resolve_post_to_pdf_url(post_url: str, source: str):
    """Lấy URL PDF hoặc DOCX trực tiếp từ bài viết VNDeThi / Thi247 / ThuVienHocLieu / TaiLieuOnThi."""
    try:
        r = requests.get(post_url, headers=HEADERS, timeout=14)
        if r.status_code != 200:
            return None, None
        s = BeautifulSoup(r.text, 'html.parser')
        h1 = s.select_one('h1')
        title = h1.get_text(' ', strip=True) if h1 else post_url.rstrip('/').split('/')[-1].replace('-', ' ')
        # 1. Direct PDF/DOCX hosted on site
        if source == 'VNDeThi':
            m = re.findall(r'https://vndethi\.com/wp-content/uploads/[^\s"\'<>]+\.pdf', r.text, re.I)
            if m:
                return title, m[0]
        elif source == 'Thi247':
            m = re.findall(r'https://thi247\.com/thi247-pdf/[^\s"\'<>]+\.pdf', r.text, re.I)
            if m:
                return title, m[0]
            m2 = re.findall(r'https://thi247\.com/wp-content/uploads/[^\s"\'<>]+\.pdf', r.text, re.I)
            if m2:
                return title, m2[0]
        elif source == 'ToanMath':
            m = re.findall(r'https://toanmath\.com/toanmath-pdf/[^\s"\'<>]+\.pdf', r.text, re.I)
            if m:
                return title, m[0]
        elif source == 'ThuVienHocLieu':
            mp = re.findall(r'https://thuvienhoclieu\.com/wp-content/uploads/[^\s"\'<>]+\.pdf', r.text, re.I)
            if mp:
                return title, mp[0]
            md = re.findall(r'https://thuvienhoclieu\.com/wp-content/uploads/[^\s"\'<>]+\.docx', r.text, re.I)
            if md:
                return title, md[0]
        # 2. Google Drive PDF/DOCX iframe/link (TaiLieuOnThi.edu.vn)
        m_gd = re.search(r'drive\.google\.com/file/d/([a-zA-Z0-9_-]+)', r.text)
        if m_gd:
            return title, f'https://drive.usercontent.google.com/download?id={m_gd.group(1)}&export=download&confirm=t'
    except Exception:
        pass
    return None, None


def build_math_candidates():
    """Tập hợp toàn bộ danh sách ứng viên PDF Toán 12 (2024-2026) từ đa nguồn."""
    cands = []  # list of dict: title, cat, sub, year, source, sourceUrl, pdfUrl, postUrl

    # 1. ToanMath 1,599 PDFs (đã có sẵn pdfUrl trực tiếp!)
    tm_path = os.path.join(SCRATCH_DIR, 'math_catalog_raw.json')
    if os.path.exists(tm_path):
        tm = json.load(open(tm_path, encoding='utf-8'))
        for x in tm:
            if not x.get('pdfUrl'):
                continue
            y = x.get('year', 2025)
            if y not in (2024, 2025, 2026):
                continue
            cat, sub = ee.classify_exam(x['title'], x['category'], x['subCategory'])
            # Bỏ đề HSG / đánh giá năng lực
            nt = ee.strip_accents(x['title'])
            if any(b in nt for b in ['hoc sinh gioi', 'hsg', 'chon doi tuyen', 'danh gia nang luc', 'danh gia tu duy', 'gdtx']):
                continue
            cands.append({
                'title': clean_display_title(x['title']),
                'cat': cat, 'sub': sub, 'year': y,
                'source': 'ToanMath', 'sourceUrl': x.get('sourceUrl', x['pdfUrl']),
                'pdfUrl': x['pdfUrl'], 'postUrl': ''
            })

    # 2. VNDeThi FULL & Thi247 FULL Math posts (Wave 4/5 + mega_bank)
    seen_u = set()
    for fname, pairs in [
        ('wave5_vndethi.json', [('vndethi_math_full', 'VNDeThi')]),
        ('wave4_discovery.json', [('thi247_math', 'Thi247')]),
        ('mega_bank_urls.json', [('vndethi_math', 'VNDeThi'), ('thi247_math', 'Thi247')]),
    ]:
        fpath = os.path.join(SCRATCH_DIR, fname)
        if not os.path.exists(fpath):
            continue
        data_f = json.load(open(fpath, encoding='utf-8'))
        for key, src in pairs:
            for u in data_f.get(key, []):
                if u in seen_u:
                    continue
                seen_u.add(u)
                slug = u.rstrip('/').split('/')[-1].replace('-', ' ')
                if any(b in slug.lower() for b in ['hoc sinh gioi', 'hsg', 'gdtx', 'chuyen de']):
                    continue
                y = ee.detect_year(slug, u)
                cat, sub = ee.classify_exam(slug, 'tot-nghiep', 'thi-thu')
                cands.append({
                    'title': slug, 'cat': cat, 'sub': sub, 'year': y,
                    'source': src, 'sourceUrl': u, 'pdfUrl': '', 'postUrl': u
                })

    # 3. Official TN THPT Math 2024-2026 từ TailieuOnThi.edu.vn & TailieuOnThi.org Drive!
    tlot_path = os.path.join(SCRATCH_DIR, 'tlot_edu_drive_files.json')
    if os.path.exists(tlot_path):
        tlot = json.load(open(tlot_path, encoding='utf-8'))
        for f in tlot.get('math-tn2025', []):
            if f['name'].lower().endswith('.pdf'):
                cands.append({
                    'title': 'Đề thi chính thức Tốt nghiệp THPT 2025 môn Toán — Mã ' + (re.search(r'\d{4}', f['name']).group(0) if re.search(r'\d{4}', f['name']) else f['name']),
                    'cat': 'tot-nghiep', 'sub': 'de-that', 'year': 2025,
                    'source': 'Bộ GD&ĐT', 'sourceUrl': 'https://tailieuonthi.edu.vn/de-thi-va-dap-an-mon-toan-thi-tot-nghiep-thpt-2025/',
                    'pdfUrl': f'https://drive.usercontent.google.com/download?id={f["id"]}&export=download&confirm=t', 'postUrl': ''
                })

    # 4. Sắp xếp ưu tiên: Năm mới (2026 -> 2025 -> 2024), ưu tiên Sở GD&ĐT và trường THPT nổi bật!
    def sort_key(c):
        nt = ee.strip_accents(c['title'])
        is_so = 0 if ('so gd' in nt or 'bo gd' in nt) else 1
        # Ưu tiên năm 2025/2026 (GDPT 2018) lên trước 2024 (CT cũ 2006)
        yr_prio = {2026: 0, 2025: 1, 2024: 2}.get(c['year'], 3)
        src_prio = {'Bộ GD&ĐT': 0, 'ToanMath': 1, 'VNDeThi': 2, 'Thi247': 3}.get(c['source'], 4)
        return (yr_prio, is_so, src_prio, c['title'])

    cands.sort(key=sort_key)
    return cands


def build_physics_candidates():
    """Tập hợp toàn bộ danh sách ứng viên PDF Vật lí 12 (2024-2026) từ đa nguồn."""
    cands = []

    # 1. VNDeThi FULL (121) & Thi247 FULL (145) Physics posts (2024-2026)
    seen_pu = set()
    for fname, pairs in [
        ('wave5_vndethi.json', [('vndethi_phys_full', 'VNDeThi')]),
        ('wave4_discovery.json', [('thi247_phys', 'Thi247')]),
        ('mega_bank_urls.json', [('vndethi_phys', 'VNDeThi'), ('thi247_phys', 'Thi247')]),
    ]:
        fpath = os.path.join(SCRATCH_DIR, fname)
        if not os.path.exists(fpath):
            continue
        data_f = json.load(open(fpath, encoding='utf-8'))
        for key, src in pairs:
            for u in data_f.get(key, []):
                if u in seen_pu:
                    continue
                seen_pu.add(u)
                slug = u.rstrip('/').split('/')[-1].replace('-', ' ')
                if any(b in slug.lower() for b in ['hoc sinh gioi', 'hsg', 'gdtx', 'chuyen de', 'hoc vien gioi']):
                    continue
                y = ee.detect_year(slug, u)
                cat, sub = ee.classify_exam(slug, 'tot-nghiep', 'thi-thu')
                cands.append({
                    'title': slug, 'cat': cat, 'sub': sub, 'year': y,
                    'source': src, 'sourceUrl': u, 'pdfUrl': '', 'postUrl': u
                })

    # 1B. TailieuOnThi.edu.vn cat 8 Physics 12 individual school posts (gồm 7 đề GK1 2026-2027 mới nhất!)
    tl8_path = os.path.join(SCRATCH_DIR, 'tlot_edu_phys_cat8.json')
    if os.path.exists(tl8_path):
        for x in json.load(open(tl8_path, encoding='utf-8')):
            t = x.get('title', '')
            nt = ee.strip_accents(t)
            if any(b in nt for b in ['so do', 'tong on', 'hsg', 'chuyen de', 'danh gia nang luc', 'bo de thi giua', 'bo de thi cuoi', '50 de', '60 de', '30 de', '15 bo de']):
                continue
            for did in x.get('files', []):
                y = ee.detect_year(t, x.get('url', ''))
                cat, sub = ee.classify_exam(t, 'tot-nghiep', 'thi-thu')
                cands.append({
                    'title': clean_display_title(t), 'cat': cat, 'sub': sub, 'year': y,
                    'source': 'TaiLieuOnThi', 'sourceUrl': x.get('url', ''),
                    'pdfUrl': f'https://drive.usercontent.google.com/download?id={did}&export=download&confirm=t',
                    'postUrl': ''
                })

    mb_path = os.path.join(SCRATCH_DIR, 'mega_bank_urls.json')

    # 2. Bỏ qua tvhl_phys_all.json (đã tách bằng extract_compilations.py + tránh 429 trên HTML TVHL)
    # 2B. Bổ sung các file PDF vector sạch từ tlot_org_phys_terms.json (GK1/CK1/TN 2025-2026)
    tlot_terms_path = os.path.join(SCRATCH_DIR, 'tlot_org_phys_terms.json')
    if os.path.exists(tlot_terms_path):
        seen_tid = set()
        for f in json.load(open(tlot_terms_path, encoding='utf-8')):
            fid = f.get('id', '')
            name = f.get('name', '')
            if not fid or fid in seen_tid or not name.lower().endswith('.pdf'):
                continue
            full_s = ee.strip_accents(name + ' ' + f.get('postTitle', ''))
            if not re.search(r'vat\s*l[iy]|ly\s*12|li\s*12', full_s):
                continue
            if any(b in full_s for b in ['dap an chinh thuc', 'hs.pdf', '60 de minh hoa']):
                continue
            seen_tid.add(fid)
            title = clean_display_title(name) + f' ({fid[:5]})'
            y = ee.detect_year(name + ' ' + f.get('postTitle', ''), f.get('postUrl', ''))
            if y not in (2024, 2025, 2026):
                y = 2025
            cat, sub = ee.classify_exam(name + ' ' + f.get('postTitle', ''), 'lop-12', 'gk1')
            cands.append({
                'title': title, 'cat': cat, 'sub': sub, 'year': y,
                'source': 'TaiLieuOnThi', 'sourceUrl': f.get('postUrl', f'https://drive.google.com/file/d/{fid}/view'),
                'pdfUrl': f'https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t',
                'postUrl': ''
            })

    # 3. TailieuOnThi.org Google Drive Physics PDFs (530+ PDFs!)
    extra_path = os.path.join(SCRATCH_DIR, 'phys_extra_sources.json')
    if os.path.exists(extra_path):
        extra = json.load(open(extra_path, encoding='utf-8'))
        for f in extra.get('drive_phys', []):
            name = f.get('name', '')
            if not name.lower().endswith('.pdf'):
                continue
            nl = ee.strip_accents(name)
            if any(b in nl for b in ['chuyen de', 'chu de', 'ly thuyet', 'cong thuc', 'so do', 'bo de tn thpt 2025 mon vat ly', 'hs.pdf']):
                continue
            title = clean_display_title(name)
            post_t = f.get('postTitle', '')
            y = ee.detect_year(title + ' ' + post_t, '')
            if y not in (2024, 2025, 2026):
                y = 2025
            cat, sub = ee.classify_exam(title + ' ' + post_t, 'tot-nghiep', 'thi-thu')
            cands.append({
                'title': title, 'cat': cat, 'sub': sub, 'year': y,
                'source': 'TaiLieuOnThi', 'sourceUrl': f'https://drive.google.com/file/d/{f["id"]}/view',
                'pdfUrl': f'https://drive.usercontent.google.com/download?id={f["id"]}&export=download&confirm=t',
                'postUrl': ''
            })

    # 4. TailieuOnThi.edu.vn single Physics posts (2026-2027)
    if os.path.exists(mb_path):
        mb = json.load(open(mb_path, encoding='utf-8'))
        for u in mb.get('tlot_edu_phys', []):
            slug = u.rstrip('/').split('/')[-1].replace('-', ' ')
            if any(b in slug.lower() for b in ['so do', 'tong on', 'hsg', 'chuyen de', 'danh gia nang luc', 'bo de thi giua', 'bo de thi cuoi', '50 de', '60 de', '30 de', '15 bo de']):
                continue
            y = ee.detect_year(slug, u)
            cat, sub = ee.classify_exam(slug, 'tot-nghiep', 'thi-thu')
            cands.append({
                'title': slug, 'cat': cat, 'sub': sub, 'year': y,
                'source': 'TaiLieuOnThi', 'sourceUrl': u, 'pdfUrl': '', 'postUrl': u
            })

    def sort_key(c):
        nt = ee.strip_accents(c['title'])
        is_so = 0 if ('so gd' in nt or 'bo gd' in nt) else 1
        yr_prio = {2026: 0, 2025: 1, 2024: 2}.get(c['year'], 3)
        src_prio = {'VNDeThi': 0, 'Thi247': 1, 'TaiLieuOnThi': 2, 'ThuVienHocLieu': 3}.get(c['source'], 4)
        return (yr_prio, is_so, src_prio, c['title'])

    cands.sort(key=sort_key)
    return cands


def harvest_subject(subject: str, resume: bool = False, skip_lgh: bool = False):
    print(f'\n============================================================', flush=True)
    print(f'  HARVESTING {subject.upper()} (STRICT MOET MATRIX + ZERO DUPLICATES | resume={resume})', flush=True)
    print(f'============================================================', flush=True)

    out_root = os.path.join(PROJECT_ROOT, 'data', 'exams')
    sub_dir = os.path.join(out_root, subject)
    atlas_dir = os.path.join(PROJECT_ROOT, 'assets', 'exam_pages', subject)

    if not resume:
        # Dọn sạch thư mục cũ của môn để xuất lại 100% chuẩn ma trận Bộ GD
        if os.path.isdir(sub_dir):
            shutil.rmtree(sub_dir)
        if os.path.isdir(atlas_dir):
            shutil.rmtree(atlas_dir)
    os.makedirs(sub_dir, exist_ok=True)
    os.makedirs(atlas_dir, exist_ok=True)

    seen_fp = set()
    seen_title = set()
    seen_urls = set()
    bucket_counts = Counter()
    index_items = []
    prefix = 'm' if subject == 'math' else 'p'
    next_id_num = 1
    total_atlas_bytes = 0

    def next_exam_id():
        nonlocal next_id_num
        eid = f'{prefix}e_{next_id_num:03d}'
        next_id_num += 1
        return eid

    def make_index_entry(payload):
        mcq_c = sum(1 for q in payload['questions'] if q['qType'] == 'mcq')
        tf_c = sum(1 for q in payload['questions'] if q['qType'] == 'tf')
        sa_c = sum(1 for q in payload['questions'] if q['qType'] == 'short')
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
            'n': len(payload['questions']),
            'mcq': mcq_c,
            'tf': tf_c,
            'sa': sa_c,
        }

    if resume:
        for fn in sorted(os.listdir(sub_dir)):
            if not fn.endswith('.json'):
                continue
            p_path = os.path.join(sub_dir, fn)
            try:
                payload = json.load(open(p_path, encoding='utf-8'))
            except Exception:
                continue
            qs = payload.get('questions', [])
            mcq_c = sum(1 for q in qs if q['qType'] == 'mcq')
            tf_c = sum(1 for q in qs if q['qType'] == 'tf')
            sa_c = sum(1 for q in qs if q['qType'] == 'short')
            if not is_valid_moet_shape(subject, mcq_c, tf_c, sa_c):
                os.remove(p_path)
                continue
            # Kiểm tra ảnh atlas tồn tại đầy đủ nếu là đề atlas
            pages = payload.get('pages', [])
            if pages and not all(os.path.exists(os.path.join(PROJECT_ROOT, pg.replace('/', os.sep))) for pg in pages):
                os.remove(p_path)
                continue
            for pg in pages:
                total_atlas_bytes += os.path.getsize(os.path.join(PROJECT_ROOT, pg.replace('/', os.sep)))
            m_id = re.search(r'_(\d+)$', payload['id'])
            if m_id:
                next_id_num = max(next_id_num, int(m_id.group(1)) + 1)
            nt = normalize_title_key(payload['title'])
            seen_title.add(nt)
            if payload.get('sourceUrl'):
                seen_urls.add(payload['sourceUrl'])
            # Lưu vân tay đáp án để chống trùng tuyệt đối giữa resume và đề mới
            ans_sig = ''.join('ABCD'[q['answer']] for q in qs if q['qType'] == 'mcq') + \
                      ''.join(''.join('1' if it['answer'] else '0' for it in q['items']) for q in qs if q['qType'] == 'tf') + \
                      '|'.join(str(q['answer']) for q in qs if q['qType'] == 'short')
            seen_fp.add(hashlib.md5(ans_sig.encode('utf-8')).hexdigest())
            bucket_counts[(payload['category'], payload['subCategory'])] += 1
            index_items.append(make_index_entry(payload))
        print(f'  [Resume] Loaded {len(index_items)} verified existing exams (next_id={next_id_num}, atlas={total_atlas_bytes//(1024*1024)}MB)', flush=True)
        print(f'  [Resume] Existing buckets: {dict(bucket_counts)}', flush=True)

    def register_exam(payload, fp):
        cat, sub = payload['category'], payload['subCategory']
        bkey = (cat, sub)
        if bucket_counts[bkey] >= QUOTAS[bkey]:
            return False
        nt = normalize_title_key(payload['title'])
        qs = payload['questions']
        ans_sig = ''.join('ABCD'[q['answer']] for q in qs if q['qType'] == 'mcq') + \
                  ''.join(''.join('1' if it['answer'] else '0' for it in q['items']) for q in qs if q['qType'] == 'tf') + \
                  '|'.join(str(q['answer']) for q in qs if q['qType'] == 'short')
        afp = hashlib.md5(ans_sig.encode('utf-8')).hexdigest()
        if fp in seen_fp or afp in seen_fp or nt in seen_title:
            return False
        seen_fp.add(fp)
        seen_fp.add(afp)
        seen_title.add(nt)
        if payload.get('sourceUrl'):
            seen_urls.add(payload['sourceUrl'])
        bucket_counts[bkey] += 1

        exam_id = payload['id']
        with open(os.path.join(sub_dir, f'{exam_id}.json'), 'w', encoding='utf-8') as f:
            json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))

        index_items.append(make_index_entry(payload))
        return True

    # ==================== PHASE 1: LOIGIAIHAY PURE KATEX HTML ====================
    if not skip_lgh:
        print('\n[Phase 1] Extracting pure KaTeX HTML exams from LoiGiaiHay...', flush=True)
        seeds = ee.MATH_SEEDS if subject == 'math' else ee.PHYSICS_SEEDS
        art_map = ee.discover_lgh_article_urls(seeds, subject)
        lgh_file = os.path.join(SCRATCH_DIR, 'lgh_2023_2026_urls.json')
        if os.path.exists(lgh_file):
            lgh_extra = json.load(open(lgh_file, encoding='utf-8')).get(subject, [])
            for u in lgh_extra:
                if u not in art_map:
                    art_map[u] = (u, 'tot-nghiep', 'thi-thu')
        art_map = {u: v for u, v in art_map.items() if u not in seen_urls}
        print(f'  Total NEW LoiGiaiHay candidate URLs: {len(art_map)}', flush=True)

        lgh_parsed = []
        def lgh_worker(item):
            u, (t, dcat, dsub) = item
            res = ee.parse_loigiaihay_exam(u)
            if not res:
                return None
            res['dcat'] = dcat
            res['dsub'] = dsub
            return res

        with ThreadPoolExecutor(max_workers=8) as ex:
            for r in ex.map(lgh_worker, art_map.items()):
                if r:
                    lgh_parsed.append(r)

        lgh_parsed.sort(key=lambda x: (-ee.detect_year(x['title'], x['sourceUrl']), -len(x['questions']), x['title']))
        lgh_kept = 0
        for item in lgh_parsed:
            y = ee.detect_year(item['title'], item['sourceUrl'])
            if y not in (2024, 2025, 2026):
                continue
            mcq_c = sum(1 for q in item['questions'] if q['qType'] == 'mcq')
            tf_c = sum(1 for q in item['questions'] if q['qType'] == 'tf')
            sa_c = sum(1 for q in item['questions'] if q['qType'] == 'short')
            if not is_valid_moet_shape(subject, mcq_c, tf_c, sa_c):
                continue
            cat, sub = ee.classify_exam(item['title'], item['dcat'], item['dsub'])
            if bucket_counts[(cat, sub)] >= QUOTAS[(cat, sub)]:
                continue
            fp = ee.content_fingerprint(item['questions'])
            exam_id = next_exam_id()
            prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub == 'de-that' else ee.detect_province(item['title'])
            cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
            tl = 90 if subject == 'math' else 50
            payload = {
                'id': exam_id,
                'title': clean_display_title(item['title']),
                'subject': 'Toán học 12' if subject == 'math' else 'Vật lí 12',
                'category': cat, 'subCategory': sub, 'year': y, 'curriculum': cur,
                'province': prov, 'region': reg, 'source': 'LoiGiaiHay',
                'sourceUrl': item['sourceUrl'], 'timeLimit': tl,
                'questions': item['questions'],
            }
            if register_exam(payload, fp):
                lgh_kept += 1

        print(f'  LoiGiaiHay strict-MoET new kept: {lgh_kept} | Buckets so far: {dict(bucket_counts)}', flush=True)

    # ==================== PHASE 2: MULTI-SOURCE VERIFIED PDF PAGE-ATLAS ====================
    print('\n[Phase 2] Harvesting verified PDF Page-Atlas exams...', flush=True)
    cands = build_math_candidates() if subject == 'math' else build_physics_candidates()
    cands = [c for c in cands if c['sourceUrl'] not in seen_urls and normalize_title_key(c['title']) not in seen_title]
    by_b = defaultdict(list)
    for c in cands:
        by_b[(c['cat'], c['sub'])].append(c)

    print('  PDF candidate pools by bucket:', {k: len(v) for k, v in by_b.items()}, flush=True)

    for bkey in [('lop-12', 'gk1'), ('lop-12', 'ck1'), ('lop-12', 'gk2'), ('lop-12', 'ck2'), ('tot-nghiep', 'de-that'), ('tot-nghiep', 'thi-thu')]:
        need = QUOTAS[bkey] - bucket_counts[bkey]
        pool = by_b.get(bkey, [])
        if need <= 0 or not pool:
            print(f'  Bucket {bkey}: already {bucket_counts[bkey]}/{QUOTAS[bkey]} (pool={len(pool)})')
            continue

        print(f'  >> Processing bucket {bkey}: need +{need} (from {len(pool)} candidates)...')
        # Xử lý theo lô song song 8 luồng (tải PDF & parse trước, lưu WebP tuần tự nếu trúng!)
        batch_size = 24
        idx_ptr = 0
        tried = 0
        accepted_in_bucket = 0

        def fetch_and_parse(cand):
            title = cand['title']
            pdf_url = cand['pdfUrl']
            if not pdf_url and cand['postUrl']:
                t_res, u_res = resolve_post_to_pdf_url(cand['postUrl'], cand['source'])
                if not u_res:
                    return None
                if t_res:
                    title = clean_display_title(t_res)
                pdf_url = u_res
            pdf_bytes = download_pdf_bytes(pdf_url)
            if not pdf_bytes:
                return None
            # Kiểm tra nhanh cấu trúc & đáp án trong RAM (chưa xuất WebP)
            res = pe.extract_pdf_exam(pdf_bytes, subject, atlas_dir=None, exam_id=None)
            if not res:
                return None
            return (cand, title, pdf_url, pdf_bytes, res)

        while bucket_counts[bkey] < QUOTAS[bkey] and idx_ptr < len(pool):
            batch = pool[idx_ptr : idx_ptr + batch_size]
            idx_ptr += batch_size
            tried += len(batch)
            with ThreadPoolExecutor(max_workers=8) as ex:
                futs = [ex.submit(fetch_and_parse, c) for c in batch]
                for fut in as_completed(futs):
                    if bucket_counts[bkey] >= QUOTAS[bkey]:
                        continue
                    out = fut.result()
                    if not out:
                        continue
                    cand, title, pdf_url, pdf_bytes, preview = out
                    fp = preview['fingerprint']
                    nt = normalize_title_key(title)
                    if fp in seen_fp or nt in seen_title:
                        continue
                    # Re-classify chính xác theo tiêu đề thật (tránh nhầm kỳ!)
                    cat_real, sub_real = ee.classify_exam(title, cand['cat'], cand['sub'])
                    if (cat_real, sub_real) != bkey:
                        if bucket_counts[(cat_real, sub_real)] >= QUOTAS[(cat_real, sub_real)]:
                            continue
                    # Trích xuất & ghi Page-Atlas WebP chính thức!
                    exam_id = next_exam_id()
                    full = pe.extract_pdf_exam(pdf_bytes, subject, atlas_dir=atlas_dir, exam_id=exam_id)
                    if not full:
                        continue
                    total_atlas_bytes += full['atlasBytes']
                    prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub_real == 'de-that' else ee.detect_province(title)
                    mcq_c, tf_c, sa_c = full['shape']
                    cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
                    tl = 90 if subject == 'math' else 50
                    payload = {
                        'id': exam_id,
                        'title': title,
                        'subject': 'Toán học 12' if subject == 'math' else 'Vật lí 12',
                        'category': cat_real, 'subCategory': sub_real,
                        'year': ee.detect_year(title, cand['sourceUrl']) or cand['year'],
                        'curriculum': cur, 'province': prov, 'region': reg,
                        'source': cand['source'], 'sourceUrl': cand['sourceUrl'],
                        'maDe': full['ma_de'] or '',
                        'timeLimit': tl,
                        'pages': full['pages'],
                        'questions': full['questions'],
                    }
                    if register_exam(payload, fp):
                        accepted_in_bucket += 1
            print(f'     [{bkey[1]:7s}] tried={tried:3d}/{len(pool):3d} | total_in_bucket={bucket_counts[bkey]:2d}/{QUOTAS[bkey]} | atlas={total_atlas_bytes//(1024*1024)}MB', flush=True)

    # Sắp xếp index ưu tiên năm mới nhất -> CT 2018 -> Sở GD&ĐT -> KaTeX
    index_items.sort(key=lambda x: (-x['y'], 0 if x['cur'] == '2018' else 1, -x['so'], 0 if x['fmt'] == 'katex' else 1, x['t']))

    var_name = 'MATH_EXAMS_INDEX' if subject == 'math' else 'PHYSICS_EXAMS_INDEX'
    idx_path = os.path.join(out_root, f'{subject}-index.js')
    with open(idx_path, 'w', encoding='utf-8') as f:
        f.write('// Generated by tools/harvest_master.py — Strict MoET Matrix, 100% Verified Answers, 0 Duplicates\n')
        f.write(f'window.{var_name} = ')
        json.dump(index_items, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')

    print(f'\n========== DONE {subject.upper()} ==========')
    print(f'Total unique strict-MoET exams: {len(index_items)} | Total questions: {sum(x["n"] for x in index_items)}')
    print(f'Atlas disk usage: {total_atlas_bytes / (1024*1024):.1f} MB')
    for k in sorted(bucket_counts):
        print(f'  {k}: {bucket_counts[k]} exams')
    fmt_c = Counter(x['fmt'] for x in index_items)
    cur_c = Counter((x['cur'], x['mcq'], x['tf'], x['sa']) for x in index_items)
    print('  By format:', dict(fmt_c))
    print('  By MoET matrix (cur, mcq, tf, sa):', dict(cur_c))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--subject', choices=['math', 'physics', 'all'], required=True)
    ap.add_argument('--resume', action='store_true', help='Giữ lại các đề đã trích xuất đạt chuẩn và chỉ bổ sung tiếp các mục còn thiếu')
    ap.add_argument('--skip-lgh', action='store_true', help='Bỏ qua quét lại LoiGiaiHay khi resume')
    args = ap.parse_args()
    if args.subject in ('math', 'all'):
        harvest_subject('math', resume=args.resume, skip_lgh=args.skip_lgh)
    if args.subject in ('physics', 'all'):
        harvest_subject('physics', resume=args.resume, skip_lgh=args.skip_lgh)
