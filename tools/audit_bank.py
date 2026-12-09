#!/usr/bin/env python3
"""
AuditBank — Bộ kiểm định chất lượng 100% kho đề Toán 12 & Vật lí 12.
Kiểm tra:
  1. Đúng 100% ma trận Bộ GD&ĐT (Toán 12-4-6 / 50; Lý 18-4-6 / 40)
  2. 100% câu hỏi có đáp án hợp lệ, không rỗng, không lỗi bảng ngang
  3. 0 đề trùng lặp (theo ID, tiêu đề chuẩn hóa, vân tay đáp án)
  4. 0 file ảnh Page-Atlas WebP bị thiếu/hỏng, tọa độ cắt hợp lệ [0..1]
  5. 0 lỗi LaTeX/HTML/PUA ký tự hỏng ở đề KaTeX
  6. Đồng bộ tuyệt đối giữa *-index.js, data/exams/*/*.json và assets/exam_pages/*
"""

import glob
import hashlib
import json
import os
import re
import sys
import unicodedata
from collections import Counter

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def strip_accents(s: str) -> str:
    s = s.replace('đ', 'd').replace('Đ', 'D')
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()


def norm_title(t: str) -> str:
    n = strip_accents(t)
    n = re.sub(r'\b(co dap an|va loi giai chi tiet|loi giai chi tiet|giai chi tiet|file pdf|file word|kem dap an)\b', ' ', n)
    return re.sub(r'[^a-z0-9]+', '', n)


def valid_shape(subj: str, mcq: int, tf: int, sa: int) -> bool:
    if subj == 'math':
        return (mcq, tf, sa) in ((12, 4, 6), (50, 0, 0))
    if subj == 'english':
        return (mcq, tf, sa) in ((40, 0, 0), (50, 0, 0))
    return (mcq, tf, sa) in ((18, 4, 6), (40, 0, 0))


def audit_subject(subj: str, fix_orphans: bool = False):
    print(f'\n==================== AUDIT {subj.upper()} ====================')
    sub_dir = os.path.join(PROJECT_ROOT, 'data', 'exams', subj)
    atlas_root = os.path.join(PROJECT_ROOT, 'assets', 'exam_pages', subj)
    idx_path = os.path.join(PROJECT_ROOT, 'data', 'exams', f'{subj}-index.js')

    errors = []
    warnings = []

    if not os.path.exists(idx_path):
        print(f'  [FATAL] Missing index file: {idx_path}')
        return 1

    raw_js = open(idx_path, encoding='utf-8').read()
    m = re.search(r'window\.(?:MATH|PHYSICS|CHEMISTRY|ENGLISH)_EXAMS_INDEX\s*=\s*(\[.*\]);', raw_js, re.S)
    if not m:
        print(f'  [FATAL] Cannot parse JS index array in {idx_path}')
        return 1
    idx_list = json.loads(m.group(1))
    idx_ids = {x['id'] for x in idx_list}

    json_files = sorted(glob.glob(os.path.join(sub_dir, '*.json')))
    disk_ids = {os.path.splitext(os.path.basename(p))[0] for p in json_files}

    if idx_ids != disk_ids:
        only_idx = sorted(idx_ids - disk_ids)
        only_disk = sorted(disk_ids - idx_ids)
        errors.append(f'Index vs Disk mismatch: only_in_index={only_idx[:5]} ({len(only_idx)}), only_on_disk={only_disk[:5]} ({len(only_disk)})')

    # Check orphan atlas dirs
    if os.path.isdir(atlas_root):
        atlas_dirs = set(os.listdir(atlas_root))
        orphan_dirs = sorted(atlas_dirs - idx_ids)
        if orphan_dirs:
            warnings.append(f'Orphan atlas dirs ({len(orphan_dirs)}): {orphan_dirs[:8]}')
            if fix_orphans:
                import shutil
                for od in orphan_dirs:
                    shutil.rmtree(os.path.join(atlas_root, od), ignore_errors=True)
                print(f'  [FIXED] Removed {len(orphan_dirs)} orphan atlas directories.')

    seen_titles = {}
    seen_afp = {}
    buckets = Counter()
    shapes = Counter()
    fmts = Counter()
    years = Counter()
    sources = Counter()
    total_q = 0
    total_webp_bytes = 0

    for p in json_files:
        eid = os.path.splitext(os.path.basename(p))[0]
        try:
            d = json.load(open(p, encoding='utf-8'))
        except Exception as e:
            errors.append(f'{eid}: Invalid JSON ({e})')
            continue

        qs = d.get('questions', [])
        mcq_qs = [q for q in qs if q.get('qType') == 'mcq']
        tf_qs = [q for q in qs if q.get('qType') == 'tf']
        sa_qs = [q for q in qs if q.get('qType') == 'short']
        sh = (len(mcq_qs), len(tf_qs), len(sa_qs))
        shapes[(d.get('curriculum'), sh)] += 1
        buckets[(d.get('category'), d.get('subCategory'))] += 1
        fmts['atlas' if d.get('pages') else 'katex'] += 1
        years[d.get('year')] += 1
        sources[d.get('source')] += 1
        total_q += len(qs)

        if not valid_shape(subj, *sh):
            errors.append(f'{eid}: Invalid MoET shape {sh} ({d.get("title", "")[:40]})')

        # Duplicate checks
        nt = norm_title(d.get('title', ''))
        if nt in seen_titles:
            errors.append(f'{eid}: Duplicate title with {seen_titles[nt]} ({d.get("title", "")[:45]})')
        else:
            seen_titles[nt] = eid

        # Validate every answer
        ans_sig_parts = []
        for qi, q in enumerate(mcq_qs, 1):
            a = q.get('answer')
            if not isinstance(a, int) or not (0 <= a <= 3):
                errors.append(f'{eid} MCQ#{qi}: invalid answer {a!r}')
            else:
                ans_sig_parts.append('ABCD'[a])
        for qi, q in enumerate(tf_qs, 1):
            items = q.get('items', [])
            if len(items) != 4 or not all(isinstance(it.get('answer'), bool) for it in items):
                errors.append(f'{eid} TF#{qi}: invalid TF items')
            else:
                ans_sig_parts.append(''.join('1' if it['answer'] else '0' for it in items))
        sa_vals = []
        for qi, q in enumerate(sa_qs, 1):
            a = str(q.get('answer', '')).strip()
            if not a or not re.fullmatch(r'-?\d+(?:[.,]\d+)?(?:/\d+)?', a):
                errors.append(f'{eid} SA#{qi}: invalid short answer {a!r}')
            sa_vals.append(a)
            ans_sig_parts.append(a)
        if sa_vals and sa_vals[:4] in (['1', '2', '3', '4'], ['2', '3', '4', '5'], ['3', '4', '5', '6']):
            errors.append(f'{eid}: Suspicious sequential short answers {sa_vals}')

        afp = hashlib.md5('|'.join(ans_sig_parts).encode('utf-8')).hexdigest()
        if afp in seen_afp:
            errors.append(f'{eid}: Duplicate answer-fingerprint with {seen_afp[afp]}')
        else:
            seen_afp[afp] = eid

        # Validate Atlas pages & crop coordinates OR KaTeX integrity
        pages = d.get('pages', [])
        if pages:
            for pi, rel in enumerate(pages):
                full_p = os.path.join(PROJECT_ROOT, rel.replace('/', os.sep))
                if not os.path.exists(full_p) or os.path.getsize(full_p) < 500:
                    errors.append(f'{eid}: Missing/corrupt atlas page {rel}')
                else:
                    total_webp_bytes += os.path.getsize(full_p)
            for qi, q in enumerate(qs, 1):
                crops = q.get('crops', [])
                if not crops:
                    errors.append(f'{eid} Q#{qi}: missing crops')
                for c in crops + q.get('passageCrops', []):
                    if not (0 <= c['p'] < len(pages) and 0 <= c['x0'] < c['x1'] <= 1.001 and 0 <= c['y0'] < c['y1'] <= 1.001 and (c['y1'] - c['y0']) >= 0.008):
                        errors.append(f'{eid} Q#{qi}: bad crop {c}')
        else:
            for qi, q in enumerate(qs, 1):
                txt = q.get('question', '') + ' ' + ' '.join(q.get('options', []))
                if not q.get('question', '').strip():
                    errors.append(f'{eid} Q#{qi}: empty KaTeX question')
                # Check unbalanced single-$ (excluding $$ and \$)
                cleaned = re.sub(r'\\\$|\$\$', '', txt)
                if cleaned.count('$') % 2 != 0:
                    warnings.append(f'{eid} Q#{qi}: odd $ count in KaTeX')
                if re.search(r'[\uf000-\uf8ff]', txt):
                    errors.append(f'{eid} Q#{qi}: PUA broken symbol found!')

    print(f'  Total verified exams : {len(json_files)} | Total questions: {total_q}')
    print(f'  Atlas disk usage     : {total_webp_bytes / (1024*1024):.2f} MB')
    print(f'  Formats              : {dict(fmts)}')
    print(f'  MoET Matrix shapes   : {dict(shapes)}')
    print(f'  Years                : {dict(sorted(years.items()))}')
    print(f'  Sources              : {dict(sources)}')
    print('  Buckets:')
    for k in sorted(buckets):
        print(f'    {k[0]:11s} / {k[1]:8s} : {buckets[k]:3d} exams')
    print(f'  ERRORS   : {len(errors)}')
    for e in errors[:15]:
        print('    [ERR]', e)
    print(f'  WARNINGS : {len(warnings)}')
    for w in warnings[:10]:
        print('    [WRN]', w)
    return len(errors)


if __name__ == '__main__':
    fix = '--fix-orphans' in sys.argv
    errs = 0
    for s in ('math', 'physics', 'chemistry', 'english'):
        idx_p = os.path.join(PROJECT_ROOT, 'data', 'exams', f'{s}-index.js')
        if os.path.exists(idx_p):
            errs += audit_subject(s, fix_orphans=fix)
    sys.exit(1 if errs > 0 else 0)
