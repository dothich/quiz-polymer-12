#!/usr/bin/env python3
"""
ExtractCompilations — Bộ trích xuất tự động các tệp Bộ đề tổng hợp (.docx / .pdf)
(VD: Bộ 30 đề GK1, Bộ 20 đề CK1, Bộ 15 đề CK2, Bộ 5 đề GK2...)
sang từng đề thi tương tác riêng lẻ chuẩn 100% ma trận Bộ GD&ĐT (0 tốn token AI).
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
import time
from collections import Counter

import pymupdf
import requests

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import exam_extractor as ee
import harvest_master as hm
import pdf_extractor as pe

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
}
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH_DIR = os.path.join(PROJECT_ROOT, 'tools', '.cache', 'catalogs')
PDF_CACHE_DIR = os.path.join(PROJECT_ROOT, 'tools', '.cache', 'pdf_cache')
os.makedirs(SCRATCH_DIR, exist_ok=True)
os.makedirs(PDF_CACHE_DIR, exist_ok=True)


def kill_stray_word():
    subprocess.run(['powershell', '-NoProfile', '-Command',
                    'Get-Process WINWORD -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue'],
                   capture_output=True)


def extract_grouped_end_answers(doc):
    """
    Phát hiện trường hợp toàn bộ đáp án của 10/15/20 đề bị gom chung ở cuối file
    (VD: 'ĐÁP ÁN VÀ HƯỚNG DẪN GIẢI ĐỀ' -> 'ĐỀ 1 ... ĐỀ 2 ... ĐỀ 10 ...').
    Trả về dict {exam_num: text_block}.
    """
    n_pages = len(doc)
    if n_pages < 8:
        return {}
    # Quét 35% trang cuối tìm tiêu đề gom đáp án nhiều đề
    start_scan = max(1, int(n_pages * 0.60))
    tail_txt = '\n'.join(doc[pi].get_text('text') for pi in range(start_scan, n_pages))
    m_hdr = re.search(r'(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN\s+VÀ\s+(?:HƯỚNG\s+DẪN|LỜI\s+GIẢI)|HƯỚNG\s+DẪN\s+CHẤM)\b', tail_txt, re.I)
    if not m_hdr:
        return {}
    ans_blob = tail_txt[m_hdr.start():]
    de_iter = list(re.finditer(r'(?m)^\s*ĐỀ\s+(?:SỐ\s*)?(\d{1,2})\b', ans_blob, re.I))
    if len(de_iter) < 2:
        # Thử tìm kể cả giữa dòng sau dấu chấm/khoảng trắng (khi Word gộp bảng)
        de_iter = list(re.finditer(r'\bĐỀ\s+(?:SỐ\s*)?(\d{1,2})\s*(?:\n|Câu\s+1\b|PHẦN\s+I\b)', ans_blob, re.I))
    if len(de_iter) < 2:
        return {}
    out = {}
    for i, m in enumerate(de_iter):
        num = int(m.group(1))
        s_pos = m.start()
        e_pos = de_iter[i + 1].start() if i + 1 < len(de_iter) else len(ans_blob)
        if num not in out:
            out[num] = ans_blob[s_pos:e_pos]
    return out


def fast_docx_to_pdf(docx_bytes: bytes, timeout_sec: int = 150):
    """Chuyển đổi .docx -> PDF vector tốc độ cao bằng Word ExportAsFixedFormat (tắt spellcheck)."""
    td = tempfile.mkdtemp(prefix='comp2pdf_')
    try:
        in_p = os.path.join(td, 'in.docx')
        out_p = os.path.join(td, 'out.pdf')
        with open(in_p, 'wb') as f:
            f.write(docx_bytes)
        ps_cmd = (
            "$ErrorActionPreference = 'Stop'; "
            "$word = New-Object -ComObject Word.Application; "
            "$word.Visible = $false; $word.DisplayAlerts = 0; "
            "try { $word.Options.CheckSpellingAsYouType = $false; $word.Options.CheckGrammarAsYouType = $false } catch {}; "
            f"$doc = $word.Documents.Open('{in_p}', $false, $true, $false); "
            f"$doc.ExportAsFixedFormat('{out_p}', 17, $false, 0); "
            "$doc.Close($false); $word.Quit()"
        )
        res = subprocess.run(['powershell', '-NoProfile', '-Command', ps_cmd], capture_output=True, text=True, timeout=timeout_sec)
        if res.returncode == 0 and os.path.exists(out_p):
            data = open(out_p, 'rb').read()
            if data[:4] == b'%PDF':
                return data
    except subprocess.TimeoutExpired:
        kill_stray_word()
    except Exception:
        kill_stray_word()
    finally:
        shutil.rmtree(td, ignore_errors=True)
    return None


def find_exam_boundaries(doc):
    """
    Tìm toàn bộ vị trí (page_idx, y0) bắt đầu của từng đề thi độc lập trong 1 file PDF bộ đề.
    Trả về danh sách [(page_idx, y0, header_text), ...].
    """
    # Tìm các dòng đánh dấu đầu đề thi mới (không nằm trong phần ĐÁP ÁN / HƯỚNG DẪN GIẢI)
    markers = []
    # Quét từng trang theo thứ tự y0
    in_answer_zone = True  # Bắt đầu ở trạng thái sẵn sàng nhận đề #1
    for pi in range(len(doc)):
        lines = pe.get_page_lines(doc[pi])
        pw = doc[pi].rect.width
        for y0, x0, y1, x1, txt, _ in lines:
            t_strip = txt.strip()
            # Phát hiện vào vùng đáp án / lời giải của đề trước
            if re.match(r'^(?:I+\.?\s*)?(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN\s+(?:VÀ\s+)?(?:LỜI\s+GIẢI|HƯỚNG\s+DẪN|CHÍNH|CHI\s+TIẾT)|HƯỚNG\s+DẪN\s+(?:GIẢI|CHẤM)|LỜI\s+GIẢI\s+CHI\s+TIẾT)\b', t_strip, re.I):
                in_answer_zone = True
                continue
            # Phát hiện tiêu đề đầu đề mới: "ĐỀ SỐ 01", "ĐỀ 1", "ĐỀ KIỂM TRA...", "ĐỀ ÔN TẬP...", "ĐỀ THI..."
            is_de_num = bool(re.match(r'^ĐỀ\s+(?:SỐ\s*)?\d{1,2}\b', t_strip, re.I))
            is_exam_hdr = bool(re.match(
                r'^(?:ĐỀ\s+(?:SỐ|KIỂM\s+TRA|ÔN\s+TẬP|THI|LUYỆN\s+TẬP|MINH\s+HỌA)\b|BÀI\s+KIỂM\s+TRA\b|KIỂM\s+TRA\s+(?:GIỮA|CUỐI|HỌC)\b)',
                t_strip, re.I
            ))
            is_p1 = bool(re.match(r'^PHẦN\s+(?:I|1)\s*[\.\:]?\s*(?:Câu\s+trắc\s+nghiệm|TRẮC\s+NGHIỆM|Thí\s+sinh|Từ\s+câu\s+1)', t_strip, re.I))
            if (is_de_num or (is_exam_hdr and in_answer_zone)):
                # Tránh trùng 2 dòng tiêu đề liền kề trong cùng 1 đề (VD: "ĐỀ KIỂM TRA..." rồi ngay dưới "ĐỀ SỐ 1")
                if markers and markers[-1][0] == pi and (y0 - markers[-1][1]) < 95:
                    continue
                if markers and (pi - markers[-1][0]) == 1 and markers[-1][1] > doc[markers[-1][0]].rect.height * 0.8 and y0 < 90:
                    continue
                markers.append((pi, y0, t_strip))
                in_answer_zone = False
            elif is_p1 and in_answer_zone:
                # Nếu đề không có dòng "ĐỀ SỐ..." mà nhảy thẳng vào "PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn"
                # Kiểm tra tránh nhầm với "PHẦN I." ngay dưới "ĐÁP ÁN VÀ LỜI GIẢI" (trong đáp án thường có "Mỗi câu đúng" hoặc không có "Thí sinh trả lời từ câu 1 đến")
                if re.search(r'từ\s+câu\s+1\s+đến\s+câu\s+(?:12|18)', t_strip, re.I):
                    if markers and markers[-1][0] == pi and (y0 - markers[-1][1]) < 150:
                        continue
                    markers.append((pi, max(10.0, y0 - 25.0), t_strip))
                    in_answer_zone = False

    # Nếu chỉ tìm thấy 0 hoặc 1 marker -> trả về cả file như 1 đề đơn
    if len(markers) <= 1:
        return [(0, 0.0, '')]
    return markers


def slice_sub_pdf_bytes(doc, start_p, start_y, end_p, end_y):
    """Cắt 1 đề con từ (start_p, start_y) tới (end_p, end_y), xóa sạch phần thừa đầu/cuối trang bằng redact trắng."""
    sub = pymupdf.open()
    sub.insert_pdf(doc, from_page=start_p, to_page=end_p)
    # Xóa sạch phần trên start_y của trang đầu (nếu đề bắt đầu giữa trang sau lời giải đề trước)
    if start_y > 35:
        p0 = sub[0]
        p0.add_redact_annot(pymupdf.Rect(0, 0, p0.rect.width, start_y - 3.0), fill=(1, 1, 1))
        p0.apply_redactions()
    # Xóa sạch phần dưới end_y của trang cuối (nếu đề sau bắt đầu giữa trang cuối)
    if end_y is not None and end_y > 30:
        plast = sub[-1]
        if end_y < plast.rect.height - 20:
            plast.add_redact_annot(pymupdf.Rect(0, end_y - 3.0, plast.rect.width, plast.rect.height), fill=(1, 1, 1))
            plast.apply_redactions()
    b = sub.tobytes()
    sub.close()
    return b


def extract_compilations_for_subject(subject: str, start_idx: int = 1):
    print(f'\n============================================================', flush=True)
    print(f'  COMPILATION EXTRACTOR: {subject.upper()} (STRICT MOET + ZERO DUPS)', flush=True)
    print(f'============================================================', flush=True)

    out_root = os.path.join(PROJECT_ROOT, 'data', 'exams')
    sub_dir = os.path.join(out_root, subject)
    atlas_dir = os.path.join(PROJECT_ROOT, 'assets', 'exam_pages', subject)
    os.makedirs(sub_dir, exist_ok=True)
    os.makedirs(atlas_dir, exist_ok=True)
    prefix = 'm' if subject == 'math' else 'p'

    # 1. Nạp toàn bộ đề đã có để chống trùng tuyệt đối và cập nhật index đồng bộ
    seen_fp = set()
    seen_title = set()
    bucket_counts = Counter()
    index_items = []
    next_id_num = 1
    total_atlas_bytes = 0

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
        if not hm.is_valid_moet_shape(subject, mcq_c, tf_c, sa_c):
            continue
        m_id = re.search(r'_(\d+)$', payload['id'])
        if m_id:
            next_id_num = max(next_id_num, int(m_id.group(1)) + 1)
        seen_title.add(hm.normalize_title_key(payload['title']))
        ans_sig = ''.join('ABCD'[q['answer']] for q in qs if q['qType'] == 'mcq') + \
                  ''.join(''.join('1' if it['answer'] else '0' for it in q['items']) for q in qs if q['qType'] == 'tf') + \
                  '|'.join(str(q['answer']) for q in qs if q['qType'] == 'short')
        seen_fp.add(hashlib.md5(ans_sig.encode('utf-8')).hexdigest())
        for pg in payload.get('pages', []):
            full_pg = os.path.join(PROJECT_ROOT, pg.replace('/', os.sep))
            if os.path.exists(full_pg):
                total_atlas_bytes += os.path.getsize(full_pg)
        bucket_counts[(payload['category'], payload['subCategory'])] += 1
        index_items.append({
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
            'mcq': mcq_c, 'tf': tf_c, 'sa': sa_c,
        })

    print(f'  Loaded {len(index_items)} existing exams (next_id={next_id_num})', flush=True)
    print(f'  Existing buckets: {dict(bucket_counts)}', flush=True)

    gold_path = os.path.join(SCRATCH_DIR, 'tvhl_gold_compilations.json')
    packs = json.load(open(gold_path, encoding='utf-8')).get(subject, [])
    wave2_path = os.path.join(SCRATCH_DIR, 'tvhl_wave2_phys_extra.json')
    if os.path.exists(wave2_path):
        seen_pu = {p['postUrl'] for p in packs}
        for p2 in json.load(open(wave2_path, encoding='utf-8')).get(subject, []):
            if p2['postUrl'] not in seen_pu:
                packs.append(p2)
                seen_pu.add(p2['postUrl'])

    # Ưu tiên các gói bộ đề có nhiều đề nhất trước, đặc biệt các mục đang thiếu nhiều (gk2, ck2, ck1, gk1)
    prio_sub = {'gk2': 0, 'ck2': 1, 'ck1': 2, 'gk1': 3, 'de-that': 4}
    packs.sort(key=lambda x: (prio_sub.get(x['sub'], 9), -(x.get('c18', 0) + x.get('c12', 0) + x.get('c40', 0))))

    added_total = 0
    for pi_idx, pk in enumerate(packs, 1):
        if pi_idx < start_idx:
            continue
        sub_cat = pk['sub']
        cat = 'tot-nghiep' if sub_cat in ('de-that', 'thi-thu') else 'lop-12'
        bkey = (cat, sub_cat)
        if bucket_counts[bkey] >= hm.QUOTAS[bkey]:
            print(f'  [{pi_idx:2d}/{len(packs)}] SKIP (bucket {sub_cat} full {bucket_counts[bkey]}/{hm.QUOTAS[bkey]}): {pk["title"][:50]}', flush=True)
            continue

        print(f'  [{pi_idx:2d}/{len(packs)}] Processing [{sub_cat}] {pk["title"][:58]} ({pk.get("sizeKB",0)}KB)...', flush=True)
        url_hash = hashlib.md5(pk['fileUrl'].encode('utf-8')).hexdigest()[:12]
        cache_pdf = os.path.join(PDF_CACHE_DIR, f'{url_hash}.pdf')
        pdf_bytes = None
        if os.path.exists(cache_pdf) and os.path.getsize(cache_pdf) > 2000:
            pdf_bytes = open(cache_pdf, 'rb').read()
            print(f'     -> Loaded cached PDF ({len(pdf_bytes)//1024}KB)', flush=True)
        else:
            try:
                r = requests.get(pk['fileUrl'], headers=HEADERS, timeout=35)
                if r.status_code != 200:
                    print('     -> download failed', flush=True)
                    continue
                raw = r.content
            except Exception as e:
                print(f'     -> download err: {type(e).__name__}', flush=True)
                continue

            if pk['type'] == 'pdf' or raw[:4] == b'%PDF':
                pdf_bytes = raw
            elif raw[:2] == b'PK':
                t0 = time.time()
                pdf_bytes = fast_docx_to_pdf(raw, timeout_sec=220)
                if not pdf_bytes:
                    print(f'     -> Word convert FAILED/TIMEOUT ({time.time()-t0:.0f}s)', flush=True)
                    continue
                print(f'     -> Converted to PDF ({len(pdf_bytes)//1024}KB) in {time.time()-t0:.1f}s', flush=True)
            else:
                continue
            try:
                with open(cache_pdf, 'wb') as cf:
                    cf.write(pdf_bytes)
            except Exception:
                pass

        doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
        markers = find_exam_boundaries(doc)
        grouped_ans = extract_grouped_end_answers(doc)
        if grouped_ans:
            print(f'     -> PDF pages={len(doc)}, detected {len(markers)} exam slices + {len(grouped_ans)} grouped end-of-pack answers!', flush=True)
        else:
            print(f'     -> PDF pages={len(doc)}, detected {len(markers)} exam slices', flush=True)

        base_title = hm.clean_display_title(pk['title'])
        base_title = re.sub(r'\.{2,}$', '', base_title).strip()
        yr = ee.detect_year(base_title, pk['postUrl'])
        if yr not in (2024, 2025, 2026):
            yr = 2025

        pack_added = 0
        for mi, (sp, sy, hdr) in enumerate(markers):
            if bucket_counts[bkey] >= hm.QUOTAS[bkey]:
                break
            if mi + 1 < len(markers):
                ep, ey = markers[mi + 1][0], markers[mi + 1][1]
            else:
                ep, ey = len(doc) - 1, None
            # Không cắt đề quá dài (> 25 trang)
            if ep - sp > 25:
                ep = sp + 20
                ey = None

            sub_bytes = slice_sub_pdf_bytes(doc, sp, sy, ep, ey)
            fb_txt = None
            if grouped_ans:
                m_dn = re.search(r'ĐỀ\s+(?:SỐ\s*)?(\d{1,2})\b', hdr or '', re.I)
                if not m_dn:
                    # Kiểm tra 300 ký tự đầu của lát cắt xem có ghi rõ "ĐỀ SỐ X" không
                    tmp_s = pymupdf.open(stream=sub_bytes, filetype='pdf')
                    m_dn = re.search(r'ĐỀ\s+(?:SỐ\s*)?(\d{1,2})\b', tmp_s[0].get_text('text')[:350], re.I)
                    tmp_s.close()
                if m_dn:
                    fb_txt = grouped_ans.get(int(m_dn.group(1)))
            preview = pe.extract_pdf_exam(sub_bytes, subject, atlas_dir=None, exam_id=None, fallback_text=fb_txt)
            if not preview:
                continue

            qs_prev = preview['questions']
            ans_sig = ''.join('ABCD'[q['answer']] for q in qs_prev if q['qType'] == 'mcq') + \
                      ''.join(''.join('1' if it['answer'] else '0' for it in q['items']) for q in qs_prev if q['qType'] == 'tf') + \
                      '|'.join(str(q['answer']) for q in qs_prev if q['qType'] == 'short')
            afp = hashlib.md5(ans_sig.encode('utf-8')).hexdigest()
            if preview['fingerprint'] in seen_fp or afp in seen_fp:
                continue

            title = base_title if len(markers) == 1 else f'{base_title} — Đề số {mi + 1}'
            nt = hm.normalize_title_key(title)
            if nt in seen_title:
                title = f'{base_title} — Đề số {mi + 1} (Mã {next_id_num})'
                nt = hm.normalize_title_key(title)

            exam_id = f'{prefix}e_{next_id_num:03d}'
            next_id_num += 1
            full = pe.extract_pdf_exam(sub_bytes, subject, atlas_dir=atlas_dir, exam_id=exam_id, fallback_text=fb_txt)
            if not full:
                continue

            seen_fp.add(full['fingerprint'])
            seen_fp.add(afp)
            seen_title.add(nt)
            bucket_counts[bkey] += 1
            total_atlas_bytes += full['atlasBytes']

            prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub_cat == 'de-that' else ee.detect_province(title)
            mcq_c, tf_c, sa_c = full['shape']
            cur = '2018' if (tf_c > 0 or sa_c > 0) else '2006'
            tl = 90 if subject == 'math' else 50
            payload = {
                'id': exam_id,
                'title': title,
                'subject': 'Toán học 12' if subject == 'math' else 'Vật lí 12',
                'category': cat, 'subCategory': sub_cat,
                'year': yr, 'curriculum': cur, 'province': prov, 'region': reg,
                'source': 'ThuVienHocLieu', 'sourceUrl': pk['postUrl'],
                'maDe': full['ma_de'] or '',
                'timeLimit': tl,
                'pages': full['pages'],
                'questions': full['questions'],
            }
            with open(os.path.join(sub_dir, f'{exam_id}.json'), 'w', encoding='utf-8') as f:
                json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))

            index_items.append({
                'id': exam_id, 't': title, 'c': cat, 's': sub_cat, 'y': yr, 'cur': cur,
                'p': prov, 'r': reg,
                'so': 1 if (sub_cat == 'de-that' or re.search(r'so\s*gd', ee.strip_accents(title))) else 0,
                'src': 'ThuVienHocLieu', 'fmt': 'atlas', 'tl': tl,
                'n': len(full['questions']), 'mcq': mcq_c, 'tf': tf_c, 'sa': sa_c,
            })
            pack_added += 1
            added_total += 1
        doc.close()
        print(f'     => Extracted +{pack_added} strict-MoET exams! [{sub_cat}] now = {bucket_counts[bkey]}/{hm.QUOTAS[bkey]} | atlas={total_atlas_bytes//(1024*1024)}MB', flush=True)

    # Ghi lại index đồng bộ
    index_items.sort(key=lambda x: (-x['y'], 0 if x['cur'] == '2018' else 1, -x['so'], 0 if x['fmt'] == 'katex' else 1, x['t']))
    var_name = 'MATH_EXAMS_INDEX' if subject == 'math' else 'PHYSICS_EXAMS_INDEX'
    idx_path = os.path.join(out_root, f'{subject}-index.js')
    with open(idx_path, 'w', encoding='utf-8') as f:
        f.write('// Generated by tools/harvest_master.py + tools/extract_compilations.py — Strict MoET Matrix, 100% Verified Answers, 0 Duplicates\n')
        f.write(f'window.{var_name} = ')
        json.dump(index_items, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')

    kill_stray_word()
    print(f'\n========== DONE COMPILATIONS {subject.upper()} (+{added_total} new) ==========', flush=True)
    print(f'Total exams: {len(index_items)} | Atlas: {total_atlas_bytes/(1024*1024):.1f}MB', flush=True)
    for k in sorted(bucket_counts):
        print(f'  {k}: {bucket_counts[k]} exams', flush=True)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--subject', choices=['math', 'physics', 'all'], required=True)
    ap.add_argument('--start-idx', type=int, default=1)
    args = ap.parse_args()
    if args.subject in ('physics', 'all'):
        extract_compilations_for_subject('physics', start_idx=args.start_idx)
    if args.subject in ('math', 'all'):
        extract_compilations_for_subject('math', start_idx=args.start_idx)
