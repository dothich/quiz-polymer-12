#!/usr/bin/env python3
"""
PDFExamExtractor — Zero-Token Smart PDF Question-Atlas & Answer-Table Parser.
Trích xuất đề thi Toán 12 & Vật lí 12 từ PDF chuẩn xác 100% ma trận Bộ GD&ĐT:
  - Toán 12 CT 2018: 12 TN (0.25đ) + 4 Đúng/Sai (1đ) + 6 TLN (0.5đ) = 22 câu (90 phút)
  - Vật lí 12 CT 2018: 18 TN (0.25đ) + 4 Đúng/Sai (1đ) + 6 TLN (0.25đ) = 28 câu (50 phút)
  - CT cũ 2006 (2024): Toán 50 TN (90 phút) | Vật lí 40 TN (50 phút)

Chống lỗi ký tự toán học 100% bằng kỹ thuật Page-Atlas + Tọa độ cắt chính xác từng câu:
  - Mỗi đề chỉ lưu 3-5 ảnh trang WebP siêu nhẹ (~30-45 KB/trang), không lưu 28 file lẻ.
  - Web cắt hiển thị DUY NHẤT từng câu hỏi trên giao diện tương tác y hệt môn Hóa.
  - Đáp án được trích xuất & kiểm chứng chéo 100% từ Bảng đáp án / Lời giải của PDF.
"""

import hashlib
import io
import os
import re
import unicodedata
import pymupdf
from PIL import Image, ImageChops

WATERMARK_PAT = re.compile(
    r'^(?:Trang\s+\d+\s*/\s*\d+|Mã\s*đề(?:\s*thi)?\s*:?\s*\d+|'
    r'Tài\s*liệu\s*chia\s*sẻ|Fanpage\s*:|VnDeThi\.com|ToanMath\.com|'
    r'THI247\.com|TailieuOnthi|Thuvienhoclieu|https?://|\d{1,2}$)',
    re.I,
)

PART_RE = re.compile(r'^\s*PHẦN\s+(IV|III|II|I|[1-4])\b', re.I)
# Chỉ khớp "Câu" hoặc "CÂU" viết hoa chữ C (tránh khớp nhầm "từ câu 1 đến\ncâu 18." bị xuống dòng!)
CAU_RE = re.compile(r'^\s*(?:Câu|CÂU)\s+(\d+)\s*(?:[\(\[][^\)\]]{1,20}[\)\]]\s*)?[\.\:\)\-]')
ENG_CAU_RE = re.compile(r'^\s*(?:Question|QUESTION|Câu|CÂU)\s+(\d+)\s*(?:[\(\[][^\)\]]{1,20}[\)\]]\s*)?[\.\:\)\-]')
ENG_PASSAGE_RE = re.compile(r'^\s*(?:Read\s+the\s+following|Mark\s+the\s+letter)', re.I)
HET_RE = re.compile(r'^\s*(?:[-–—*=\s]{2,}\s*(?:HẾT|THE\s+END)\s*[-–—*=\s]*|(?:HẾT|THE\s+END)\s*[\.\!]?$|Thí\s+sinh\s+không\s+được\s+sử\s+dụng\s+tài\s+liệu.*|Students\s+are\s+not\s+allowed\s+to\s+use.*)$', re.I)


def strip_accents(s: str) -> str:
    s = s.replace('đ', 'd').replace('Đ', 'D')
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()


def norm_part_num(token: str) -> int:
    t = token.upper().strip()
    return {'I': 1, '1': 1, 'II': 2, '2': 2, 'III': 3, '3': 3, 'IV': 4, '4': 4}.get(t, 0)


def detect_ma_de(text: str):
    m = re.search(r'Mã\s*đề(?:\s*thi)?\s*:?\s*([0-9]{3,4})\b', text, re.I)
    if m:
        return m.group(1)
    m2 = re.search(r'Đề\s*số\s*:?\s*([0-9]{2,4})\b', text, re.I)
    return m2.group(1) if m2 else None


def get_page_lines(page):
    """Trả về danh sách các dòng chữ theo tọa độ thực (y0_tight, x0, y1_tight, x1, text, has_red_opt)."""
    d = page.get_text('dict')
    lines_out = []
    for b in d.get('blocks', []):
        if b.get('type') != 0:
            continue
        for l in b.get('lines', []):
            spans = [sp for sp in l.get('spans', []) if sp.get('text', '').strip()]
            if not spans:
                continue
            txt = ''.join(sp.get('text', '') for sp in l.get('spans', [])).strip()
            if not txt:
                continue
            x0, y0, x1, y1 = l['bbox']
            # Sửa lỗi Cambria Math / MathType font ascender ảo: dùng y0/y1 của span văn bản đầu tiên
            # khi dòng bắt đầu bằng "Câu N." hoặc "PHẦN " để không bị kéo ngược lên dòng trên!
            if CAU_RE.match(txt) or PART_RE.match(txt):
                s0 = spans[0]['bbox']
                if (y1 - y0) > 22 and (s0[3] - s0[1]) < 24:
                    y0 = s0[1]
                    y1 = s0[3]
                elif (y1 - y0) > 26:
                    # Fallback dùng origin baseline của span đầu tiên
                    orig_y = spans[0].get('origin', (0, y1))[1]
                    sz = spans[0].get('size', 12)
                    y0 = max(y0, orig_y - sz * 1.05)
                    y1 = min(y1, orig_y + sz * 0.35)
            # Phát hiện chữ màu đỏ/xanh nổi bật trên đáp án A/B/C/D (chỉ coi là lộ không thể xóa nếu bị gạch chân)
            red_opt = False
            for sp in spans:
                c = sp.get('color', 0)
                r_ch = (c >> 16) & 255
                g_ch = (c >> 8) & 255
                b_ch = c & 255
                st = sp.get('text', '').strip()
                if r_ch > 160 and g_ch < 80 and b_ch < 80 and re.match(r'^[A-D][\.\)]', st):
                    red_opt = True
            lines_out.append((y0, x0, y1, x1, txt, red_opt))
    lines_out.sort(key=lambda item: (round(item[0], 1), round(item[1], 1)))
    return lines_out


def can_safely_decolor_red(doc, exam_pages) -> bool:
    """
    Kiểm tra nếu các đáp án A/B/C/D màu đỏ chỉ khác MÀU SẮC (không bị gạch chân, không bị tô nền,
    không khác độ đậm in thường/in đậm so với 3 phương án đen còn lại) -> có thể khử màu đỏ về đen
    tuyệt đối đồng nhất từng pixel mà không lộ bất kỳ dấu hiệu nào!
    """
    red_bold = []
    blk_bold = []
    for pi in exam_pages:
        page = doc[pi]
        drws = page.get_drawings()
        thin_lines = []
        hl_boxes = []
        for d in drws:
            r = d['rect']
            if r.height <= 3.0 and r.width >= 5.0:
                thin_lines.append(r)
            fill = d.get('fill')
            if fill and 7 <= r.height <= 40 and r.width >= 8 and isinstance(fill, (tuple, list)) and len(fill) == 3:
                if not (all(c > 0.92 for c in fill) or all(c < 0.08 for c in fill)):
                    hl_boxes.append(r)
        for b in page.get_text('dict').get('blocks', []):
            if b.get('type') != 0:
                continue
            for l in b.get('lines', []):
                for sp in l.get('spans', []):
                    st = sp.get('text', '').strip()
                    if not re.match(r'^[A-D][\.\)]', st):
                        continue
                    c = sp.get('color', 0)
                    r_ch, g_ch, b_ch = (c >> 16) & 255, (c >> 8) & 255, c & 255
                    is_red = (r_ch > 160 and g_ch < 80 and b_ch < 80)
                    is_bold = bool(sp.get('flags', 0) & 16)
                    if is_red:
                        red_bold.append(is_bold)
                        sb = pymupdf.Rect(sp['bbox'])
                        # Nếu có gạch chân hoặc khung highlight nền ngay tại chữ cái A/B/C/D đỏ -> từ chối!
                        for tl in thin_lines:
                            if tl.x0 <= sb.x1 + 2 and tl.x1 >= sb.x0 - 2 and sb.y0 - 2 <= tl.y0 <= sb.y1 + 4:
                                return False
                        for hb in hl_boxes:
                            if hb.intersects(sb):
                                return False
                    elif r_ch < 80 and g_ch < 80 and b_ch < 80:
                        blk_bold.append(is_bold)
    if not red_bold or not blk_bold:
        return False
    # Đảm bảo chữ A/B/C/D đỏ có cùng kiểu in đậm/thường với các phương án đen (không phải chỉ đáp án đúng mới in đậm!)
    red_bold_ratio = sum(red_bold) / len(red_bold)
    blk_bold_ratio = sum(blk_bold) / len(blk_bold)
    if abs(red_bold_ratio - blk_bold_ratio) > 0.25:
        return False
    return True


def find_clean_exam_span(doc, subject: str):
    """
    Tìm bộ trang đề thi sạch (không lộ đáp án/lời giải) khớp đúng ma trận Bộ GD&ĐT:
      - Math 2018: (12, 4, 6) | Math 2006: (50, 0, 0)
      - Physics 2018: (18, 4, 6) | Physics 2006: (40, 0, 0)
    Trả về dict hoặc None.
    """
    is_eng = (subject == 'english')
    exp_mcq_2018 = 40 if is_eng else (12 if subject == 'math' else 18)
    exp_mcq_2006 = 50 if (subject in ('math', 'english')) else 40
    cau_pat = ENG_CAU_RE if is_eng else CAU_RE

    # Chỉ quét tối đa 14 trang đầu để tìm bản đề học sinh đầu tiên
    max_scan = min(len(doc), 14)

    # Thử bắt đầu từ trang đầu tiên có "Câu 1." / "Question 1."
    start_pages = []
    q1_pat = r'(?im)^\s*(?:Question|Câu)\s+1\s*(?:[\(\[][^\)\]]{1,20}[\)\]]\s*)?[\.\:\)]' if is_eng else r'(?m)^\s*Câu\s+1\s*(?:[\(\[][^\)\]]{1,20}[\)\]]\s*)?[\.\:\)]'
    for pi in range(max_scan):
        t = doc[pi].get_text('text')
        if len(t.strip()) < 150:
            continue
        if re.search(q1_pat, t):
            # Bỏ qua trang lời giải chi tiết
            if len(re.findall(r'Lời\s*giải|Hướng\s*dẫn\s*giải|Chọn\s+[A-D]\b', t, re.I)) >= 2:
                continue
            # Với Tiếng Anh, bài đọc đầu tiên có thể nằm ngay trang trước Question 1
            real_sp = pi
            if is_eng and pi > 0 and re.search(r'Read\s+the\s+following', doc[pi - 1].get_text('text'), re.I):
                if not re.search(r'(?im)^\s*(?:Question|Câu)\s+20\b', doc[pi - 1].get_text('text')):
                    real_sp = pi - 1
            if real_sp not in start_pages:
                start_pages.append(real_sp)
            if len(start_pages) >= 2:
                break

    for sp in start_pages:
        ma_de = detect_ma_de(doc[sp].get_text('text'))
        cur_part = 1
        anchors = []  # list of dict: part, q_num, page, y0, y1, text
        part_headers = []  # (page, y0, part_num)
        passage_blocks = []  # list of dict for English reading/cloze passages
        het_pos = None  # (page, y0)
        red_opt_count = 0
        has_part4 = False
        solution_hits = 0
        seen_keys = set()

        for pi in range(sp, min(len(doc), sp + 10)):
            page = doc[pi]
            pw, ph = page.rect.width, page.rect.height
            lines = get_page_lines(page)
            if len(lines) < 3:
                if anchors:
                    break
                continue

            # Nếu sang trang mới mà gặp lại Mã đề khác -> dừng ngay
            page_txt = '\n'.join(l[4] for l in lines)
            if pi > sp:
                md2 = detect_ma_de(page_txt)
                if md2 and ma_de and md2 != ma_de and re.search(r'Trang\s+1\s*/', page_txt, re.I):
                    break

            for li, (y0, x0, y1, x1, txt, red_opt) in enumerate(lines):
                if y0 < 8 or y0 > ph - 8:
                    continue
                # Dừng đúng tại dòng bắt đầu Bảng đáp án / Lời giải
                if len(anchors) >= 12 and (
                    re.search(r'^(?:I+\.?\s*)?(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN\s+(?:PHẦN|CHÍNH|CÁC|ĐỀ|THAM\s*KHẢO|CHI\s*TIẾT|KIỂM\s*TRA|VÀ\s+(?:LỜI\s+GIẢI|HƯỚNG\s+DẪN))|HƯỚNG\s+DẪN\s+(?:GIẢI|CHẤM)|LỜI\s+GIẢI\s+CHI\s+TIẾT|Câu\\Mã\s*đề|Đề\\câu)', txt, re.I)
                    or re.fullmatch(r'ĐÁP\s+ÁN\s*[\.\-\:]*', txt.strip())
                ):
                    het_pos = (pi, y0)
                    break
                if anchors and red_opt:
                    red_opt_count += 1
                if anchors and re.search(r'^(?:Lời\s*giải|Hướng\s*dẫn\s*giải|Chọn\s+[A-D]\.?$)', txt, re.I):
                    solution_hits += 1

                # Kiểm tra HẾT đề
                if HET_RE.search(txt) and len(anchors) >= 18:
                    het_pos = (pi, y0)
                    break

                # Tiếng Anh: nhận diện mốc đoạn văn Read the following ... / Mark the letter ...
                if is_eng and ENG_PASSAGE_RE.match(txt) and x0 < pw * 0.25:
                    part_headers.append((pi, y0, 99))
                    if re.match(r'^\s*Read\s+the\s+following', txt, re.I):
                        hdr_join = ' '.join(l[4] for l in lines[li:li + 4])
                        m_rng = re.search(r'from\s+(\d{1,2})\s+to\s+(\d{1,2})|questions?\s+(\d{1,2})\s*[-–]\s*(\d{1,2})', hdr_join, re.I)
                        qs_s = int(m_rng.group(1) or m_rng.group(3)) if m_rng else 0
                        qs_e = int(m_rng.group(2) or m_rng.group(4)) if m_rng else 0
                        passage_blocks.append({'page': pi, 'y0': y0, 'q_start': qs_s, 'q_end': qs_e})
                    continue

                # Kiểm tra tiêu đề PHẦN I / II / III / IV
                pm = PART_RE.match(txt)
                if not is_eng and pm and x0 < pw * 0.35:
                    pn = norm_part_num(pm.group(1))
                    if pn == 4:
                        has_part4 = True
                        break
                    if pn == 1 and len(anchors) >= 15:
                        het_pos = (pi, y0)
                        break
                    if pn in (1, 2, 3) and pn >= cur_part:
                        cur_part = pn
                        part_headers.append((pi, y0, pn))
                    continue

                # Kiểm tra mốc Câu N. / Question N.
                cm = cau_pat.match(txt)
                if cm and x0 < pw * 0.25:
                    qn = int(cm.group(1))
                    if not is_eng:
                        if cur_part == 1 and qn == 1 and len([a for a in anchors if a['part'] == 1]) == exp_mcq_2018:
                            cur_part = 2
                        elif cur_part == 2 and qn == 1 and len([a for a in anchors if a['part'] == 2]) == 4:
                            cur_part = 3

                    if qn == 1 and cur_part == 1 and len(anchors) >= 18:
                        het_pos = (pi, y0)
                        break

                    eff_part = 1 if is_eng else cur_part
                    eff_num = qn
                    if not is_eng:
                        if eff_part == 2 and qn > 4:
                            eff_num = qn - exp_mcq_2018
                        elif eff_part == 3 and qn > 6:
                            eff_num = qn - (exp_mcq_2018 + 4)

                    key = (eff_part, eff_num)
                    if key in seen_keys:
                        if len(anchors) >= 18:
                            het_pos = (pi, y0)
                            break
                        continue
                    seen_keys.add(key)
                    anchors.append({
                        'part': eff_part,
                        'q_num': eff_num,
                        'raw_num': qn,
                        'page': pi,
                        'y0': y0,
                        'y1': y1,
                        'text': txt
                    })

            if has_part4 or het_pos is not None:
                break

        if has_part4 or solution_hits >= 3:
            continue

        p1 = [a for a in anchors if a['part'] == 1]
        p2 = [a for a in anchors if a['part'] == 2]
        p3 = [a for a in anchors if a['part'] == 3]

        # Kiểm tra khớp 100% ma trận chuẩn Bộ GD&ĐT!
        shape = None
        if is_eng:
            if len(p1) == 40 and [a['q_num'] for a in p1] == list(range(1, 41)):
                shape = (40, 0, 0)
            elif len(p1) == 50 and [a['q_num'] for a in p1] == list(range(1, 51)):
                shape = (50, 0, 0)
        elif len(p1) == exp_mcq_2018 and len(p2) == 4 and len(p3) == 6:
            if ([a['q_num'] for a in p1] == list(range(1, exp_mcq_2018 + 1)) and
                [a['q_num'] for a in p2] == [1, 2, 3, 4] and
                [a['q_num'] for a in p3] == [1, 2, 3, 4, 5, 6]):
                shape = (exp_mcq_2018, 4, 6)
        elif len(p1) == exp_mcq_2006 and len(p2) == 0 and len(p3) == 0:
            if [a['q_num'] for a in p1] == list(range(1, exp_mcq_2006 + 1)):
                shape = (exp_mcq_2006, 0, 0)

        if shape:
            p_set = set(a['page'] for a in anchors)
            for pb in passage_blocks:
                p_set.add(pb['page'])
            exam_pages = sorted(range(min(p_set), max(p_set) + 1))
            # Nếu câu cuối tràn sang trang kế tiếp trước het_pos
            if het_pos and het_pos[0] == exam_pages[-1] + 1 and het_pos[1] > 80:
                exam_pages.append(het_pos[0])
            needs_decolor = False
            if red_opt_count >= 4:
                if not can_safely_decolor_red(doc, exam_pages):
                    continue
                needs_decolor = True
            return {
                'shape': shape,
                'ma_de': ma_de,
                'anchors': anchors,
                'part_headers': part_headers,
                'passage_blocks': passage_blocks,
                'het_pos': het_pos,
                'exam_pages': exam_pages,
                'last_exam_page': exam_pages[-1],
                'needs_decolor': needs_decolor,
            }
    return None


# ==================== ANSWER PARSERS (3 STRATEGIES) ====================

def parse_tf_4str(s: str):
    """Parse chuỗi 4 ký tự Đ/D/S hoặc a-Đ b-S... thành list 4 bool."""
    s_clean = s.strip().upper().replace('Đ', 'D')
    # Dạng ĐĐSS / DSDS
    m = re.fullmatch(r'([DS])\s*([DS])\s*([DS])\s*([DS])', s_clean)
    if m:
        return [m.group(i) == 'D' for i in range(1, 5)]
    # Dạng a-Đ b-S c-Đ d-S hoặc a) Đúng b) Sai hoặc a)D-b)D-c)S-d) S hoặc 1a-Đ, 1b-S...
    res = {}
    for mm in re.finditer(r'(?:^|[\s,;\|/\-])(?:[1-4])?([a-dA-D])\s*[\)\.\:\-\s]\s*(ĐÚNG|DUNG|SAI|Đ|D|S)(?=$|[\s,;\|/\.\-])', s.upper()):
        k = mm.group(1).lower()
        v = mm.group(2)
        res[k] = v in ('Đ', 'D', 'ĐÚNG', 'DUNG')
    if len(res) == 4:
        return [res['a'], res['b'], res['c'], res['d']]
    # Dạng 4 chữ tách bằng gạch ngang/phẩy/khoảng trắng: Đ - S - Đ - S hoặc Đúng - Sai - Đúng - Sai
    toks = [re.sub(r'[^a-z]', '', strip_accents(x)).upper() for x in re.split(r'[\s,\-;/\|]+', s.strip()) if x.strip()]
    toks = [t for t in toks if t in ('D', 'S', 'DUNG', 'SAI')]
    if len(toks) == 4:
        return [t in ('D', 'DUNG') for t in toks]
    return None


def clean_short_val(s: str):
    s = s.strip()
    s = re.sub(r'^[\:\.\=\-]+', '', s).strip()
    # Bóc đơn vị vật lí / toán học ở cuối nếu có (VD: "50,2 phút" -> "50,2", "0,67°C" -> "0,67", "1,33 kg" -> "1,33")
    m_num = re.match(r'^(-?\d+(?:[.,]\d+)?(?:/\d+)?)(?:\s+[^\d\s]{1,12}|\s*[°º%][a-zA-Z]?|\s*[a-zA-ZµμΩ]{1,6}(?:/[a-zA-Z0-9\.\^²³]+)?)?\.?$', s)
    if m_num:
        val = m_num.group(1)
        if len(val) <= 10:
            return val
    return None


def _parse_word_grid_column(page, ma_de, shape):
    """
    Strategy A: Đọc bảng đáp án nhiều mã đề (hoặc 1 mã đề) theo tọa độ x/y từng từ.
    Hoạt động cực chính xác cho cả bảng có viền lẫn không viền!
    """
    exp_m, exp_t, exp_s = shape
    words = page.get_text('words')  # (x0, y0, x1, y1, word, blk, line, wn)
    if not words:
        return None

    # Gom từ thành các dòng theo y_mid (dung sai 4.5pt)
    words.sort(key=lambda w: (w[1], w[0]))
    rows = []
    for w in words:
        ym = (w[1] + w[3]) / 2
        if not rows or abs(ym - rows[-1]['ym']) > 4.5:
            rows.append({'ym': ym, 'items': [(w[0], w[2], w[4])]})
        else:
            rows[-1]['items'].append((w[0], w[2], w[4]))
    for r in rows:
        r['items'].sort(key=lambda it: it[0])

    # Tìm hàng tiêu đề chứa mã đề (3-4 chữ số)
    col_x = None
    header_row_idx = None
    for ri, r in enumerate(rows):
        codes = [( (x0+x1)/2, txt ) for x0, x1, txt in r['items'] if re.fullmatch(r'\d{3,4}', txt)]
        if len(codes) >= 2:
            if ma_de:
                for cx, code in codes:
                    if code == ma_de or code.lstrip('0') == ma_de.lstrip('0'):
                        col_x = cx
                        header_row_idx = ri
                        break
            if col_x is None and not ma_de:
                col_x = codes[0][0]
                header_row_idx = ri
            if col_x is not None:
                break

    if col_x is None:
        return None

    # Chọn độ rộng tolerance cho cột dựa trên khoảng cách tới cột kế bên
    h_xs = sorted((x0+x1)/2 for x0, x1, txt in rows[header_row_idx]['items'] if re.fullmatch(r'\d{3,4}', txt))
    diffs = [h_xs[i+1] - h_xs[i] for i in range(len(h_xs)-1) if h_xs[i+1] - h_xs[i] > 5]
    col_tol = min(diffs) * 0.48 if diffs else 22.0

    mcq = {}
    tf = {}
    tf_sub = {}  # (q_idx, letter) -> bool
    short = {}
    in_short_phase = False

    for r in rows[header_row_idx + 1:]:
        items = r['items']
        if len(items) < 2:
            continue
        row_lbl = items[0][2].strip()
        # Tìm token nằm gần col_x nhất
        best_tok = None
        best_dist = 1e9
        for x0, x1, tok in items[1:]:
            xm = (x0 + x1) / 2
            dist = abs(xm - col_x)
            if dist < best_dist and dist <= max(col_tol, 14.0):
                best_dist = dist
                best_tok = tok
        if best_tok is None:
            continue

        # Case 1: Nhãn 1a..4d (như bảng VNDeThi THPT Thống Nhất A)
        m_sub = re.fullmatch(r'([1-4])([a-dA-D])', row_lbl)
        if m_sub and exp_t > 0:
            qi = int(m_sub.group(1))
            let = m_sub.group(2).lower()
            v = best_tok.upper().replace('Đ', 'D')
            if v in ('D', 'S'):
                tf_sub[(qi, let)] = (v == 'D')
                if len(tf_sub) >= 12:
                    in_short_phase = True
            continue

        # Case 2: Nhãn là số nguyên
        if re.fullmatch(r'\d{1,2}', row_lbl):
            num = int(row_lbl)
            tok_u = best_tok.upper().replace('Đ', 'D')
            # Phần I MCQ
            if not in_short_phase and 1 <= num <= exp_m and re.fullmatch(r'[A-D]', tok_u) and num not in mcq:
                mcq[num] = 'ABCD'.index(tok_u)
                continue
            # Phần II TF dạng 4 chữ (ĐĐSS / DSDS) ở dòng 13..16 hoặc 19..22 hoặc 1..4
            tf_parsed = parse_tf_4str(best_tok)
            if exp_t > 0 and tf_parsed:
                t_idx = num - exp_m if num > exp_m else num
                if 1 <= t_idx <= exp_t:
                    tf[t_idx] = tf_parsed
                    if len(tf) == exp_t:
                        in_short_phase = True
                continue
            # Phần III Short Answer ở dòng 17..22 hoặc 23..28 hoặc 1..6 sau TF
            sv = clean_short_val(best_tok)
            if exp_s > 0 and sv is not None:
                if num > exp_m + exp_t:
                    s_idx = num - (exp_m + exp_t)
                    if 1 <= s_idx <= exp_s:
                        short[s_idx] = sv
                elif in_short_phase and 1 <= num <= exp_s:
                    short[num] = sv

    # Gộp tf_sub nếu có đủ 16 ý
    if exp_t > 0 and len(tf) < exp_t and len(tf_sub) == exp_t * 4:
        for qi in range(1, exp_t + 1):
            if all((qi, l) in tf_sub for l in ('a', 'b', 'c', 'd')):
                tf[qi] = [tf_sub[(qi, l)] for l in ('a', 'b', 'c', 'd')]

    if len(mcq) == exp_m and len(tf) == exp_t and len(short) == exp_s:
        return (
            [mcq[i] for i in range(1, exp_m + 1)],
            [tf[i] for i in range(1, exp_t + 1)],
            [short[i] for i in range(1, exp_s + 1)],
        )
    return None


def _parse_single_answer_text(full_text: str, shape, ma_de: str = None, return_partial: bool = False):
    """
    Strategy B: Parse bảng đáp án 1 đề dạng text (CÂU 1..12 / Đ.A A B C...,
    hoặc 1.A 2.B..., PHẦN II 1)ĐĐSS / Câu 1: a-Đ b-S..., PHẦN III 1. 2,5...,
    cũng hỗ trợ đánh số liên tục Câu 1..18, Câu 19..22 a) Đúng/Sai..., Câu 23..28 số).
    """
    exp_m, exp_t, exp_s = shape
    mcq = {}
    tf = {}
    short = {}

    # Tách theo các tiêu đề PHẦN I / II / III nếu có
    t_norm = full_text
    # Tìm đoạn bắt đầu từ BẢNG ĐÁP ÁN hoặc ĐÁP ÁN
    m_start = re.search(r'(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN\s*(?:CHÍNH\s*THỨC|CHI\s*TIẾT|PHẦN|ĐỀ|VÀ\s+(?:HƯỚNG|LỜI)|\n)|HƯỚNG\s+DẪN\s+CHẤM)', t_norm, re.I)
    ans_zone = t_norm[m_start.start():] if m_start else t_norm

    # Tách zone theo Phần I / II / III
    p1_m = re.search(r'PHẦN\s+(?:I|1)\b', ans_zone, re.I)
    p2_m = re.search(r'PHẦN\s+(?:II|2)\b', ans_zone, re.I)
    p3_m = re.search(r'PHẦN\s+(?:III|3)\b', ans_zone, re.I)

    z1 = ans_zone[p1_m.start():p2_m.start()] if (p1_m and p2_m and p2_m.start() > p1_m.start()) else (ans_zone[:p2_m.start()] if p2_m else ans_zone)
    z2 = ans_zone[p2_m.start():p3_m.start()] if (p2_m and p3_m and p3_m.start() > p2_m.start()) else (ans_zone[p2_m.start():] if p2_m else ans_zone)
    z3 = ans_zone[p3_m.start():] if p3_m else ans_zone

    # --- Parse Part I ---
    # Dạng bảng ngang lặp theo Mã đề [201]: 1 2 ... 20 \n C A ... B \n 21 ... 40 \n B D ... A
    if exp_t == 0 and exp_s == 0:
        z_md = z1
        m_md_blocks = list(re.finditer(r'Mã\s*đề\s*\[?(\d{3,4})\]?', z1, re.I))
        if m_md_blocks:
            pick_i = 0
            if ma_de:
                for bi, mb in enumerate(m_md_blocks):
                    if mb.group(1).lstrip('0') == ma_de.lstrip('0'):
                        pick_i = bi
                        break
                else:
                    pick_i = -1
            if pick_i >= 0:
                blk_start = m_md_blocks[pick_i].start()
                blk_end = m_md_blocks[pick_i + 1].start() if pick_i + 1 < len(m_md_blocks) else len(z1)
                z_md = z1[blk_start:blk_end]
            else:
                z_md = ''
        for m_pair in re.finditer(r'((?:\b\d{1,2}\s+){8,25})((?:\b[A-D]\s+){8,25})', z_md + ' '):
            nums = [int(x) for x in re.findall(r'\d+', m_pair.group(1))]
            lets = re.findall(r'[A-D]', m_pair.group(2))
            if len(nums) == len(lets):
                for n, l in zip(nums, lets):
                    if 1 <= n <= exp_m and n not in mcq:
                        mcq[n] = 'ABCD'.index(l)

    # Dạng bảng ngang: CÂU \n 1 \n 2 ... 12 \n Đ.A \n B \n A ...
    m_row = re.search(r'(?:CÂU|Câu)\s+((?:\d+\s+){10,55})(?:Đ\.?A|Đáp\s*án|Chọn)\s+((?:[A-D]\s+){10,55})', z1, re.I)
    if m_row:
        nums = [int(x) for x in re.findall(r'\d+', m_row.group(1))]
        lets = re.findall(r'[A-D]', m_row.group(2))
        if len(nums) == len(lets):
            for n, l in zip(nums, lets):
                if 1 <= n <= exp_m:
                    mcq[n] = 'ABCD'.index(l)

    # Dạng 1.A / 1A / 1-A / 1: A / Câu 1. A / Question 1. A
    if len(mcq) < exp_m:
        for mm in re.finditer(r'(?:(?:Câu|Question)\s+)?(\d{1,2})\s*[\.\:\-\)]\s*([A-D])\b|(?<!\d)(\d{1,2})([A-D])(?![a-zA-Z0-9])', z1, re.I):
            n = int(mm.group(1) or mm.group(3))
            l = (mm.group(2) or mm.group(4)).upper()
            if 1 <= n <= exp_m and n not in mcq:
                mcq[n] = 'ABCD'.index(l)

    # --- Parse Part II (4 câu Đ/S) ---
    if exp_t > 0 and z2:
        # Dạng 1) ĐĐSS hoặc Câu 1: ĐSĐS hoặc Câu 19: ĐĐSS
        for mm in re.finditer(r'(?:Câu\s+)?(\d{1,2})\s*[\)\.\:\-\s]\s*([ĐDSđds]\s*[ĐDSđds]\s*[ĐDSđds]\s*[ĐDSđds])\b', z2):
            raw_qi = int(mm.group(1))
            qi = raw_qi - exp_m if raw_qi > exp_m else raw_qi
            parsed = parse_tf_4str(mm.group(2))
            if parsed and 1 <= qi <= exp_t and qi not in tf:
                tf[qi] = parsed
        # Dạng Câu 1 ... a) Đ b) S c) Đ d) S (hỗ trợ cả Câu 19..22 đánh số liên tục)
        if len(tf) < exp_t:
            blocks = re.split(r'(?=Câu\s+\d{1,2}\s*[\.\:\)]|(?<![a-zA-Z0-9])[1-4]\s*[\.\:\)])', z2)
            for blk in blocks:
                mq = re.match(r'(?:Câu\s+)?(\d{1,2})\s*[\.\:\)]', blk.strip())
                if mq:
                    raw_qi = int(mq.group(1))
                    qi = raw_qi - exp_m if raw_qi > exp_m else raw_qi
                    parsed = parse_tf_4str(blk[:260])
                    if parsed and 1 <= qi <= exp_t and qi not in tf:
                        tf[qi] = parsed

    # --- Parse Part III (6 câu TLN) ---
    if exp_s > 0 and z3:
        # Dạng bảng ngang CÂU 1 2 3 4 5 6 \n Đ.A v1 v2 v3 v4 v5 v6 (chịu được watermark ngắt trang giữa 2 hàng!)
        m_srow = re.search(r'(?:CÂU|Câu)\s+1\s+2\s+3\s+4\s+5\s+6\s+(?:[^\n]{0,120}\s+)?(?:Đ\.?A|Đáp\s*án|Kết\s*quả|Chọn)\s+(.+)', z3, re.I | re.S)
        if m_srow:
            vals = re.findall(r'-?\d+(?:[.,]\d+)?', m_srow.group(1))
            if len(vals) >= exp_s:
                for i in range(exp_s):
                    sv = clean_short_val(vals[i])
                    if sv:
                        short[i + 1] = sv
        if len(short) < exp_s:
            # Nếu có p3_m thì chấp nhận Câu 1..6; nếu không có p3_m thì chỉ chấp nhận đánh số liên tục (exp_m+exp_t+1..+exp_s)
            pat_s = r'(?:Câu\s+)?(\d{1,2})\s*[\.\:\-\)]\s*(-?\d+(?:[.,]\d+)?)' if p3_m else r'Câu\s+(\d{1,2})\s*[\.\:\-\)]\s*(-?\d+(?:[.,]\d+)?)'
            for mm in re.finditer(pat_s, z3):
                raw_si = int(mm.group(1))
                if p3_m and 1 <= raw_si <= exp_s:
                    si = raw_si
                elif raw_si > exp_m + exp_t:
                    si = raw_si - (exp_m + exp_t)
                else:
                    continue
                sv = clean_short_val(mm.group(2))
                if 1 <= si <= exp_s and sv and si not in short:
                    short[si] = sv

    if return_partial:
        return (mcq, tf, short)
    if len(mcq) == exp_m and len(tf) == exp_t and len(short) == exp_s:
        return (
            [mcq[i] for i in range(1, exp_m + 1)],
            [tf[i] for i in range(1, exp_t + 1)],
            [short[i] for i in range(1, exp_s + 1)],
        )
    return None


def _parse_solution_pages(doc, start_page, shape, return_partial: bool = False):
    """
    Strategy C: Đọc đáp án từ các trang LỜI GIẢI CHI TIẾT đi kèm phía sau đề thi!
    """
    exp_m, exp_t, exp_s = shape
    text_all = '\n'.join(doc[pi].get_text('text') for pi in range(start_page, len(doc)))
    if len(text_all) < 300:
        return ({}, {}, {}) if return_partial else None

    # Tìm mốc bắt đầu phần giải chi tiết
    m_sol = re.search(r'(?:HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI\s+CHI\s+TIẾT|PHẦN\s+I\b)', text_all, re.I)
    if not m_sol:
        return ({}, {}, {}) if return_partial else None
    sol_text = text_all[m_sol.start():]

    # Tách theo PHẦN I, PHẦN II, PHẦN III
    p1_m = re.search(r'PHẦN\s+(?:I|1)\b', sol_text, re.I)
    p2_m = re.search(r'PHẦN\s+(?:II|2)\b', sol_text, re.I)
    p3_m = re.search(r'PHẦN\s+(?:III|3)\b', sol_text, re.I)

    z1 = sol_text[p1_m.start():p2_m.start()] if (p1_m and p2_m and p2_m.start() > p1_m.start()) else sol_text
    z2 = sol_text[p2_m.start():p3_m.start()] if (p2_m and p3_m and p3_m.start() > p2_m.start()) else (sol_text[p2_m.start():] if p2_m else '')
    z3 = sol_text[p3_m.start():] if p3_m else ''

    mcq, tf, short = {}, {}, {}

    # Part I: mỗi block Câu N. ... Chọn X / Đáp án: X
    for blk in re.split(r'(?=^\s*Câu\s+\d+\s*[\.\:\)])', z1, flags=re.M):
        mc = re.match(r'\s*Câu\s+(\d+)\s*[\.\:\)]', blk)
        if not mc:
            continue
        qn = int(mc.group(1))
        if not (1 <= qn <= exp_m) or qn in mcq:
            continue
        ma = re.search(r'(?:Chọn(?:\s+đáp\s+án)?|Đáp\s*án(?:\s+đúng)?)\s*:?\s*([A-D])\b', blk, re.I)
        if ma:
            mcq[qn] = 'ABCD'.index(ma.group(1).upper())

    # Part II: mỗi block Câu 1..4 ... a) ... Đúng/Sai
    if exp_t > 0 and z2:
        for blk in re.split(r'(?=^\s*Câu\s+\d+\s*[\.\:\)])', z2, flags=re.M):
            mc = re.match(r'\s*Câu\s+(\d+)\s*[\.\:\)]', blk)
            if not mc:
                continue
            qn = int(mc.group(1))
            if qn > exp_t:
                qn = qn - exp_m
            if not (1 <= qn <= exp_t) or qn in tf:
                continue
            # Tìm kết luận a) Đúng/Sai ...
            res = {}
            for sm in re.finditer(r'^\s*([a-d])\)\s*([^\n]{0,180})', blk, flags=re.M):
                let = sm.group(1).lower()
                line_t = sm.group(2)
                if re.search(r'\bĐúng\b|→\s*Đ\b|⇒\s*Đ\b|\(Đ\)', line_t, re.I):
                    res[let] = True
                elif re.search(r'\bSai\b|→\s*S\b|⇒\s*S\b|\(S\)', line_t, re.I):
                    res[let] = False
            if len(res) == 4:
                tf[qn] = [res['a'], res['b'], res['c'], res['d']]
            else:
                p4 = parse_tf_4str(blk[-200:]) or parse_tf_4str(blk[:160])
                if p4:
                    tf[qn] = p4

    # Part III: mỗi block Câu 1..6 ... Đáp án: 412 / Đáp số: 2,5
    if exp_s > 0 and z3:
        for blk in re.split(r'(?=^\s*Câu\s+\d+\s*[\.\:\)])', z3, flags=re.M):
            mc = re.match(r'\s*Câu\s+(\d+)\s*[\.\:\)]', blk)
            if not mc:
                continue
            qn = int(mc.group(1))
            if qn > exp_s:
                qn = qn - (exp_m + exp_t)
            if not (1 <= qn <= exp_s) or qn in short:
                continue
            ms = re.findall(r'(?:Đáp\s*(?:án|số)|Kết\s*quả|Trả\s*lời)\s*:?\s*(-?\d+(?:[.,]\d+)?)', blk, re.I)
            if ms:
                sv = clean_short_val(ms[-1])
                if sv:
                    short[qn] = sv

    if return_partial:
        return (mcq, tf, short)
    if len(mcq) == exp_m and len(tf) == exp_t and len(short) == exp_s:
        return (
            [mcq[i] for i in range(1, exp_m + 1)],
            [tf[i] for i in range(1, exp_t + 1)],
            [short[i] for i in range(1, exp_s + 1)],
        )
    return None


def _parse_find_tables_multi(doc, start_page, ma_de, shape, return_partial: bool = False):
    """
    Strategy 1A: Dùng PyMuPDF find_tables() đọc các trang có nhiều bảng riêng cho Phần I, II, III
    (hỗ trợ merged header kiểu ['Mã đề 2101', None, None], cột Lệnh hỏi a/b/c/d, bảng 6 cột bị đệm cột trống,
    bảng vắt qua 2 trang không lặp tiêu đề, bảng ngang 16 cột a/b/c/d × 4, và bảng ngang hỗn hợp 1a..4d + 1..6).
    """
    exp_m, exp_t, exp_s = shape
    mcq, tf, tf_sub, short = {}, {}, {}, {}

    def find_code_col_span(rows):
        for ri, row in enumerate(rows[:4]):
            for ci, cell in enumerate(row):
                if not cell:
                    continue
                codes = re.findall(r'\b(\d{3,4})\b', str(cell))
                if not codes:
                    continue
                matched = False
                if ma_de:
                    matched = any(c == ma_de or c.lstrip('0') == ma_de.lstrip('0') for c in codes)
                else:
                    if re.search(r'mã\s*đề|đáp\s*án|đ\.a', ' '.join(str(x or '') for x in row), re.I):
                        matched = True
                if matched:
                    end_ci = ci
                    while end_ci + 1 < len(row) and row[end_ci + 1] is None:
                        end_ci += 1
                    return ri, ci, end_ci
        return None

    last_col_ctx = None  # (c0, c1, ncols) để đọc tiếp bảng vắt sang trang kế
    pairs_active = False # Đang đọc bảng nhiều cặp cột ['Câu', 'Đáp án', 'Câu', 'Đáp án'] vắt qua trang
    seen_ans_hdr = False # Đã gặp dòng tiêu đề ĐÁP ÁN ở trang trước (phòng bảng bị đẩy sang đầu trang sau!)
    tf2_q, tf2_seen = 1, set()
    tf6_active = False   # Đang đọc bảng 6 cột ['Câu','Lệnh hỏi','Đáp án','Câu','Lệnh hỏi','Đáp án'] vắt qua trang
    tf6_q_left, tf6_q_right = 1, 3
    tf6_seen_left, tf6_seen_right = set(), set()

    for pi in range(start_page, min(len(doc), start_page + 35)):
        page = doc[pi]
        ptxt = page.get_text('text')
        has_partial = (len(mcq) > 0 or len(tf) > 0 or len(tf_sub) > 0)
        if len(ptxt) < 20 or len(ptxt) > 4800:
            continue
        m_pg_code = re.search(r'ĐÁP\s*ÁN\s*(?:MÃ\s*)?ĐỀ\s*:?\s*(\d{3,4})\b', ptxt, re.I)
        if m_pg_code and ma_de and m_pg_code.group(1).lstrip('0') != ma_de.lstrip('0'):
            continue
        has_ans_kw = bool(re.search(r'ĐÁP\s*ÁN|Mã\s*đề|Ma\s*de|Câu\\|Đề\\|Lệnh\s*hỏi|Đ\.A|HƯỚNG\s*DẪN\s*CHẤM', ptxt, re.I))
        if has_ans_kw:
            seen_ans_hdr = True
        if not has_partial and not seen_ans_hdr:
            continue
        drws = page.get_drawings()
        if len(drws) < 4 or len(drws) > 650:
            continue
        try:
            tabs = page.find_tables()
        except Exception:
            continue
        if not tabs or not tabs.tables:
            continue

        for tab in tabs.tables:
            rows = tab.extract()
            if not rows or len(rows) < 2:
                continue

            # Lọc bỏ các cột hoàn toàn rỗng (Word hay tạo viền/lề thành cột '' ở hai bên)
            ncols_raw = len(rows[0])
            keep_cols = [c for c in range(ncols_raw) if any(c < len(r) and r[c] is not None and str(r[c]).strip() for r in rows)]
            rows_trim = [[r[c] if c < len(r) else None for c in keep_cols] for r in rows]
            rows_trim = [r for r in rows_trim if any(x is not None and str(x).strip() for x in r)]
            if len(rows_trim) < 2:
                continue

            # Chuẩn hóa hàng gọn (loại bỏ các cột rỗng spacer từ bảng Word xuất PDF)
            compact_rows = [[str(c).strip() for c in rr if c is not None and str(c).strip()] for rr in rows]
            compact_rows = [rr for rr in compact_rows if rr]
            if len(compact_rows) < 2:
                continue

            # Hỗ trợ bảng dọc 3 hoặc 4 cột Azota/TNMaker/McMix: ['Ma de', 'Cau', 'Dap an'] hoặc ['mamon', 'made', 'cautron', 'dapan']
            if 3 <= len(compact_rows[0]) <= 4:
                h3 = [re.sub(r'\s+', '', strip_accents(x)) for x in compact_rows[0]]
                idx_md = next((i for i, h in enumerate(h3) if 'made' in h), None)
                idx_q = next((i for i, h in enumerate(h3) if 'cau' in h), None)
                idx_a = next((i for i, h in enumerate(h3) if 'dapan' in h or h == 'da'), None)
                if idx_md is not None and idx_q is not None and idx_a is not None:
                    picked_code = ma_de
                    for rr in compact_rows[1:]:
                        if len(rr) <= max(idx_md, idx_q, idx_a):
                            continue
                        code_c, q_c, v_c = rr[idx_md].strip(), rr[idx_q].strip(), rr[idx_a].strip()
                        if not picked_code and re.fullmatch(r'\d{3,4}', code_c):
                            picked_code = code_c
                        if picked_code and code_c.lstrip('0') != picked_code.lstrip('0'):
                            continue
                        m_sub3 = re.fullmatch(r'([1-4])[\.\-\s]?([a-dA-D])', q_c)
                        if m_sub3 and exp_t > 0:
                            vu = v_c.upper().replace('Đ', 'D')
                            if vu in ('D', 'S', 'DUNG', 'SAI'):
                                tf_sub[(int(m_sub3.group(1)), m_sub3.group(2).lower())] = vu in ('D', 'DUNG')
                            continue
                        if re.fullmatch(r'\d{1,2}', q_c):
                            num = int(q_c)
                            vu = v_c.upper().replace('Đ', 'D')
                            tf_p = parse_tf_4str(v_c)
                            if exp_t > 0 and tf_p:
                                ti = num - exp_m if num > exp_m else num
                                if 1 <= ti <= exp_t:
                                    tf[ti] = tf_p
                            elif 1 <= num <= exp_m and re.fullmatch(r'[A-D]', vu) and num not in mcq:
                                mcq[num] = 'ABCD'.index(vu)
                            elif exp_s > 0 and clean_short_val(v_c) is not None:
                                si = num - (exp_m + exp_t) if num > exp_m + exp_t else num
                                if 1 <= si <= exp_s and (len(mcq) >= exp_m or num > exp_m + exp_t):
                                    short[si] = clean_short_val(v_c)
                    continue

            # Hỗ trợ bảng 4 cột a/b/c/d cho Phần II: ['Câu', 'a', 'b', 'c', 'd'] / ['1', 'Đúng', 'Sai', 'Đúng', 'Đúng*']
            ch0_low = [re.sub(r'[\)\.\s]+', '', x.lower()) for x in compact_rows[0]]
            if exp_t > 0 and len(ch0_low) <= 6 and all(l in ch0_low for l in ('a', 'b', 'c', 'd')):
                idx_map = {l: ch0_low.index(l) for l in ('a', 'b', 'c', 'd')}
                seq_qi = 1
                for rr in compact_rows[1:]:
                    if len(rr) >= 5:
                        c0 = re.sub(r'[^0-9]', '', rr[0])
                        if not c0:
                            continue
                        qi = int(c0)
                        if qi > exp_t:
                            qi = qi - exp_m
                        cells_4 = [rr[idx_map[l]] if idx_map[l] < len(rr) else '' for l in ('a', 'b', 'c', 'd')]
                    elif len(rr) == 4:
                        qi = seq_qi
                        cells_4 = rr
                    else:
                        continue
                    if 1 <= qi <= exp_t and qi not in tf:
                        vals = []
                        for raw_c in cells_4:
                            cell = re.sub(r'[^a-z]', '', strip_accents(raw_c)).upper()
                            if cell in ('D', 'DUNG'):
                                vals.append(True)
                            elif cell in ('S', 'SAI'):
                                vals.append(False)
                        if len(vals) == 4:
                            tf[qi] = vals
                            seq_qi = qi + 1

            # Hỗ trợ bảng ghép 1, 2 hoặc 3 cặp cột ['Câu', 'Đáp án', ...] + bảng không tiêu đề [[num, val, ...]] (2/4/6 cột)!
            ch0_acc = [re.sub(r'[^a-z]', '', strip_accents(x)) for x in compact_rows[0]]
            is_pairs_hdr = (
                len(compact_rows[0]) in (2, 4, 6)
                and sum(1 for x in ch0_acc if x.startswith('cau')) >= len(compact_rows[0]) // 2
                and sum(1 for x in ch0_acc if 'dapan' in x or x in ('da', 'ketqua', 'kq', 'chon')) >= len(compact_rows[0]) // 2
            )
            is_pairs_headless = (
                not is_pairs_hdr and len(compact_rows[0]) in (2, 4, 6)
                and all(re.fullmatch(r'(?:Câu\s*)?\d{1,2}', compact_rows[0][ci], re.I) for ci in range(0, len(compact_rows[0]), 2))
                and any(
                    re.fullmatch(r'[A-D]', compact_rows[0][ci + 1].upper()) or parse_tf_4str(compact_rows[0][ci + 1]) is not None
                    for ci in range(0, len(compact_rows[0]), 2)
                )
            )
            is_pairs_cont = (
                pairs_active and not is_pairs_hdr and len(compact_rows[0]) in (2, 4, 6)
                and all(re.fullmatch(r'(?:Câu\s*)?\d{1,2}', compact_rows[0][ci], re.I) for ci in range(0, len(compact_rows[0]), 2))
            )
            if is_pairs_hdr or is_pairs_headless or is_pairs_cont:
                pairs_active = True
                start_rp = 1 if is_pairs_hdr else 0
                seen_short_marker = False
                for rr in compact_rows[start_rp:]:
                    if any(re.search(r'phần\s*(?:iii|3)|trả\s*lời\s*ngắn', x, re.I) for x in rr):
                        seen_short_marker = True
                    # Nếu hàng 2 cột có nhãn TF dạng a) Sai \n b) Đúng ... gộp nhiều dòng (Slice 14)
                    if len(rr) == 2 and exp_t > 0 and re.search(r'[a-d]\)\s*(?:Đúng|Sai|Đ|S)', rr[1], re.I):
                        pass
                    for ci in range(0, len(rr) - 1, 2):
                        k_str = re.sub(r'(?i)^câu\s*', '', rr[ci]).strip().rstrip('.:)')
                        v_str = rr[ci + 1].strip()
                        if re.fullmatch(r'\d{1,2}', k_str) and v_str:
                            num = int(k_str)
                            vu = v_str.upper().replace('Đ', 'D')
                            tf_p = parse_tf_4str(v_str)
                            if exp_t > 0 and tf_p:
                                ti = num - exp_m if num > exp_m else num
                                if 1 <= ti <= exp_t and ti not in tf:
                                    tf[ti] = tf_p
                            elif 1 <= num <= exp_m and re.fullmatch(r'[A-D]', vu) and num not in mcq:
                                mcq[num] = 'ABCD'.index(vu)
                            elif exp_s > 0 and clean_short_val(v_str) is not None and (seen_short_marker or ci >= 2 or len(mcq) >= exp_m or num > exp_m + exp_t):
                                si = num - (exp_m + exp_t) if num > exp_m + exp_t else num
                                if 1 <= si <= exp_s and si not in short:
                                    short[si] = clean_short_val(v_str)

            # Hỗ trợ bảng 2 cột Phần II Đ/S kiểu [['Câu', 'ĐA'], ['', 'a) Sai'], ['1', 'b) Đúng\nc) Đúng'], ...] vắt qua trang (Slice 14)
            if exp_t > 0 and len(rows_trim[0]) == 2:
                joined_col1 = '\n'.join(str(r[1] or '') for r in rows_trim)
                if len(re.findall(r'[a-d]\s*[\)\.]\s*(?:Đúng|Sai)', joined_col1, re.I)) >= 4:
                    for r in rows_trim:
                        for sm in re.finditer(r'([a-d])\s*[\)\.]\s*(Đúng|Sai|Đ|S)\b', str(r[1] or ''), re.I):
                            let = sm.group(1).lower()
                            bval = strip_accents(sm.group(2)).startswith('d')
                            if let in tf2_seen:
                                tf2_q += 1
                                tf2_seen = set()
                            if 1 <= tf2_q <= exp_t and (tf2_q, let) not in tf_sub:
                                tf_sub[(tf2_q, let)] = bval
                                tf2_seen.add(let)

            # Hỗ trợ bảng 4 cột / 8-9 cột side-by-side Phần II: ['Câu 1', 'Câu 2', 'Câu 3', 'Câu 4'] trên cột, hàng dưới là a) Đ / a) Đúng... (Slice 20 & 22)
            if exp_t == 4 and len(compact_rows) >= 5:
                r0_c = [x.strip() for x in compact_rows[0] if x.strip() not in ('.', ':', '-')]
                # Case S1: 4 cột ['Câu 1.', 'Câu 2.', 'Câu 3.', 'Câu 4.'] -> hàng dưới ['a) Đ', 'a) Đ', 'a) Đ', 'a) Đ']
                if len(r0_c) == 4 and all(re.fullmatch(r'Câu\s*[1-4]\.?', x, re.I) for x in r0_c):
                    for rr in compact_rows[1:]:
                        rr_clean = [x.strip() for x in rr if x.strip() not in ('.', ':', '-')]
                        if len(rr_clean) == 4:
                            for qi_idx, cell in enumerate(rr_clean):
                                sm = re.match(r'^([a-dA-D])\s*[\)\.\:\-]\s*(Đúng|Sai|Đ|D|S)\b', cell, re.I)
                                if sm:
                                    tf_sub[(qi_idx + 1, sm.group(1).lower())] = strip_accents(sm.group(2)).startswith('d')
                # Case S2: 8-9 cột ['Câu', 'Câu 1', 'Câu 2', 'Câu 3', 'Câu 4'] -> hàng dưới ['Đáp án', 'a)', 'Đúng', 'a)', 'Sai', ...]
                elif sum(1 for x in r0_c if re.fullmatch(r'Câu\s*[1-4]\.?', x, re.I)) == 4:
                    for rr in compact_rows[1:]:
                        # Tìm tất cả các cặp (a..d), (Đúng/Sai/Đ/S) trên hàng
                        pairs_abcd = []
                        ci = 0
                        while ci < len(rr) - 1:
                            ml = re.fullmatch(r'([a-dA-D])\s*[\)\.]?', rr[ci].strip())
                            if ml:
                                vu = re.sub(r'[^a-z]', '', strip_accents(rr[ci + 1])).upper()
                                if vu in ('D', 'S', 'DUNG', 'SAI'):
                                    pairs_abcd.append((ml.group(1).lower(), vu in ('D', 'DUNG')))
                                    ci += 2
                                    continue
                            ci += 1
                        if len(pairs_abcd) == 4:
                            for qi_idx, (let, bval) in enumerate(pairs_abcd):
                                tf_sub[(qi_idx + 1, let)] = bval

            # Hỗ trợ bảng 6 cột chuẩn Bộ GD Phần II Đúng/Sai trên rows_trim (đã lọc cột trống ở viền Word!)
            if exp_t > 0 and len(rows_trim[0]) == 6:
                r0_acc = [re.sub(r'[^a-z]', '', strip_accents(str(x or ''))) for x in rows_trim[0]]
                is_tf6_hdr = (r0_acc.count('lenhhoi') >= 2 or (sum(1 for x in r0_acc if 'cau' in x) >= 2 and sum(1 for x in r0_acc if 'dapan' in x or x == 'da') >= 2 and any('lenh' in x or 'y' == x for x in r0_acc)))
                is_tf6_cont = (tf6_active and re.fullmatch(r'[a-dA-D]\s*[\)\.]?', str(rows_trim[0][1] or '').strip()) and re.fullmatch(r'[a-dA-D]\s*[\)\.]?', str(rows_trim[0][4] or '').strip()))
                if is_tf6_hdr or is_tf6_cont:
                    tf6_active = True
                    start_r6 = 1 if is_tf6_hdr else 0
                    for rr in rows_trim[start_r6:]:
                        if len(rr) < 6:
                            continue
                        for side, (c_q, c_l, c_v) in enumerate([(0, 1, 2), (3, 4, 5)]):
                            l_str = str(rr[c_l] or '').strip()
                            v_str = str(rr[c_v] or '').strip()
                            ml = re.fullmatch(r'([a-dA-D])\s*[\)\.]?', l_str)
                            if not ml or not v_str:
                                continue
                            let = ml.group(1).lower()
                            vu = re.sub(r'[^a-z]', '', strip_accents(v_str)).upper()
                            if vu not in ('D', 'S', 'DUNG', 'SAI'):
                                continue
                            bval = vu in ('D', 'DUNG')
                            if side == 0:
                                if let in tf6_seen_left:
                                    tf6_q_left += 1
                                    tf6_seen_left = set()
                                if 1 <= tf6_q_left <= exp_t:
                                    tf_sub[(tf6_q_left, let)] = bval
                                    tf6_seen_left.add(let)
                            else:
                                if let in tf6_seen_right:
                                    tf6_q_right += 1
                                    tf6_seen_right = set()
                                if 1 <= tf6_q_right <= exp_t:
                                    tf_sub[(tf6_q_right, let)] = bval
                                    tf6_seen_right.add(let)
                    continue

            # Hỗ trợ bảng giải vắn tắt 4 cột Phần II: ['Câu', 'Lệnh hỏi', 'Nội dung giải...', 'Đáp án']
            if exp_t > 0 and len(compact_rows[0]) >= 4:
                h_sol = [re.sub(r'[^a-z]', '', strip_accents(x)) for x in compact_rows[0]]
                if 'cau' in h_sol[0] and 'lenhhoi' in h_sol[1] and ('dapan' in h_sol[-1] or h_sol[-1] == 'da'):
                    cur_sq = 1
                    seen_sl = set()
                    for rr in compact_rows[1:]:
                        if len(rr) < 3:
                            continue
                        l_idx = 1 if re.fullmatch(r'[a-dA-D]\s*[\)\.]?', rr[1]) else (0 if re.fullmatch(r'[a-dA-D]\s*[\)\.]?', rr[0]) else -1)
                        if l_idx == -1:
                            continue
                        let = rr[l_idx][0].lower()
                        vu = re.sub(r'[^a-z]', '', strip_accents(rr[-1])).upper()
                        if vu in ('D', 'S', 'DUNG', 'SAI'):
                            if let in seen_sl:
                                cur_sq += 1
                                seen_sl = set()
                            if 1 <= cur_sq <= exp_t and (cur_sq, let) not in tf_sub:
                                tf_sub[(cur_sq, let)] = vu in ('D', 'DUNG')
                                seen_sl.add(let)
                    continue

            # Hỗ trợ bảng ngang dạng 2 hàng liền kề trên compact_rows:
            # 1) ['Câu', '1'..'18'] / ['Đáp án', 'A'..'B'] (hoặc không có nhãn 'Đáp án')
            # 2) ['1'..'18'] / ['B'..'A'] (hàng thuần số + hàng chữ cái)
            # 3) ['Câu 1'..'Câu 4'] / ['a)D-b)D-c)S-d)S', ...] (bảng ngang Phần II Đ/S)
            # 4) ['Câu 1'..'Câu 6'] hoặc ['1'..'6'] / [6 số TLN] (bảng ngang Phần III)
            # 5) 16 cột ngang ['a','b','c','d']*4 / ['Đ','S',...×16] (bảng Phần II 16 cột)
            # 6) Bảng ngang hỗn hợp ['1a'..'4d'] hoặc ['1a'..'4d', '1'..'6'] / ['S'..'D', vals...]
            for ri in range(len(compact_rows) - 1):
                r_top = compact_rows[ri]
                r_bot = compact_rows[ri + 1]
                # Case 5: 16 cột ngang ['a','b','c','d']*4 -> 16 ô Đ/S
                if exp_t == 4 and len(r_top) == 16 and len(r_bot) == 16:
                    t16 = [re.sub(r'[\)\.\s]+', '', x.lower()) for x in r_top]
                    if t16 == ['a', 'b', 'c', 'd'] * 4:
                        b16 = [re.sub(r'[^a-z]', '', strip_accents(x)).upper() for x in r_bot]
                        if all(v in ('D', 'S', 'DUNG', 'SAI') for v in b16):
                            for qi in range(4):
                                if (qi + 1) not in tf:
                                    tf[qi + 1] = [b16[qi * 4 + j] in ('D', 'DUNG') for j in range(4)]
                            continue
                # Case 6: hàng có nhãn 1a..4d (kèm hoặc không kèm 1..6 TLN)
                if exp_t > 0 and len(r_top) == len(r_bot) and len(r_top) >= 8:
                    sub_cnt = sum(1 for x in r_top if re.fullmatch(r'[1-4][\.\-\s]?[a-dA-D]', x.strip()))
                    if sub_cnt >= 8:
                        for lbl_x, val_x in zip(r_top, r_bot):
                            ms = re.fullmatch(r'([1-4])[\.\-\s]?([a-dA-D])', lbl_x.strip())
                            if ms:
                                vu = re.sub(r'[^a-z]', '', strip_accents(val_x)).upper()
                                if vu in ('D', 'S', 'DUNG', 'SAI'):
                                    tf_sub[(int(ms.group(1)), ms.group(2).lower())] = vu in ('D', 'DUNG')
                            elif exp_s > 0 and re.fullmatch(r'\d{1,2}', lbl_x.strip()) and clean_short_val(val_x) is not None:
                                num = int(lbl_x.strip())
                                si = num - (exp_m + exp_t) if num > exp_m + exp_t else num
                                if 1 <= si <= exp_s and si not in short:
                                    short[si] = clean_short_val(val_x)
                        continue

                h0 = strip_accents(r_top[0]) if r_top else ''
                b0 = strip_accents(r_bot[0]) if r_bot else ''
                top_vals, bot_vals = None, None
                if len(r_top) == len(r_bot) and len(r_top) >= 5 and h0.startswith('cau') and not re.fullmatch(r'cau\s*\d+', h0) and any(b0.startswith(k) for k in ('dap', 'd.a', 'da', 'ket qua', 'kq', 'tra loi', 'chon')):
                    top_vals, bot_vals = r_top[1:], r_bot[1:]
                elif len(r_top) == len(r_bot) + 1 and len(r_bot) >= 4 and ('cau' in h0 or h0.startswith('de')) and not re.fullmatch(r'cau\s*\d+', h0):
                    if all(re.fullmatch(r'[A-Da-d]', x.strip()) for x in r_bot) or all(clean_short_val(x) is not None for x in r_bot):
                        top_vals, bot_vals = r_top[1:], r_bot
                elif len(r_top) == len(r_bot) and len(r_top) >= 4:
                    # Dạng thuần số ['1'..'12'] + thuần chữ cái ['A'..'D']
                    if all(re.fullmatch(r'(?:Câu\s*)?\d{1,2}', x.strip(), re.I) for x in r_top) and all(re.fullmatch(r'[A-Da-d]', x.strip()) for x in r_bot):
                        top_vals, bot_vals = r_top, r_bot
                    # Dạng ['Câu 1'..'Câu 4'] + [4 chuỗi Đ/S dạng a)D-b)D-c)S-d)S hoặc ĐĐSS]
                    elif exp_t > 0 and len(r_top) == exp_t and all(re.fullmatch(r'(?:Câu\s*)?\d{1,2}', x.strip(), re.I) for x in r_top) and all(parse_tf_4str(x) is not None for x in r_bot):
                        top_vals, bot_vals = r_top, r_bot
                    # Dạng ['Câu 1'..'Câu 6'] + [6 số TLN]
                    elif all(re.fullmatch(r'Câu\s*\d{1,2}', x.strip(), re.I) for x in r_top) and len(r_top) <= 8 and all(clean_short_val(x) is not None for x in r_bot):
                        top_vals, bot_vals = r_top, r_bot
                    # Dạng thuần số ['1','2','3','4','5','6'] + [6 số TLN] khi đã có MCQ hoặc TF trên cùng trang
                    elif exp_s > 0 and r_top == [str(i) for i in range(1, exp_s + 1)] and (len(mcq) >= exp_m or len(tf) > 0 or len(tf_sub) > 0) and all(clean_short_val(x) is not None for x in r_bot):
                        top_vals, bot_vals = r_top, r_bot
                if top_vals and bot_vals:
                    num_pairs = []
                    for a, b in zip(top_vals, bot_vals):
                        ma_n = re.fullmatch(r'(?:Câu\s*)?(\d{1,2})', a, re.I)
                        if ma_n and b:
                            num_pairs.append((int(ma_n.group(1)), b))
                    if len(num_pairs) >= 4:
                        for num, val in num_pairs:
                            vu = val.upper().replace('Đ', 'D')
                            if 1 <= num <= exp_m and re.fullmatch(r'[A-D]', vu) and num not in mcq:
                                mcq[num] = 'ABCD'.index(vu)
                            elif exp_t > 0 and parse_tf_4str(val):
                                ti = num - exp_m if num > exp_m else num
                                if 1 <= ti <= exp_t and ti not in tf:
                                    tf[ti] = parse_tf_4str(val)
                            elif exp_s > 0 and clean_short_val(val) is not None and len(num_pairs) <= 8:
                                si = num - (exp_m + exp_t) if num > exp_m + exp_t else num
                                if 1 <= si <= exp_s and si not in short:
                                    short[si] = clean_short_val(val)

            # Hỗ trợ bảng CHUYỂN VỊ (SmartTest/McMix/Azota): hàng 0 = ['Đề\câu', '1', '2', ..., '1a', ..., '1', ...], mỗi hàng sau là 1 Mã đề!
            hdr0 = [str(x or '').strip() for x in rows[0]]
            hdr_nums = [h for h in hdr0[1:] if re.fullmatch(r'\d{1,2}|[1-4][a-dA-D]', h)]
            if len(hdr_nums) >= 6:
                target_row = None
                for rr in rows[1:]:
                    c0 = str(rr[0] or '').strip()
                    m_c0 = re.search(r'\b(\d{3,4})\b', c0)
                    if m_c0:
                        if not ma_de or m_c0.group(1).lstrip('0') == ma_de.lstrip('0'):
                            target_row = [str(x or '').strip() for x in rr]
                            break
                if target_row:
                    seen_tf_in_hdr = False
                    for h_lbl, val in zip(hdr0[1:], target_row[1:]):
                        if not h_lbl or not val:
                            continue
                        m_sub = re.fullmatch(r'([1-4])([a-dA-D])', h_lbl)
                        if m_sub and exp_t > 0:
                            seen_tf_in_hdr = True
                            vu = val.upper().replace('Đ', 'D')
                            if vu in ('D', 'S'):
                                tf_sub[(int(m_sub.group(1)), m_sub.group(2).lower())] = (vu == 'D')
                            continue
                        if re.fullmatch(r'\d{1,2}', h_lbl):
                            num = int(h_lbl)
                            vu = val.upper().replace('Đ', 'D')
                            tf_p = parse_tf_4str(val)
                            if exp_t > 0 and tf_p:
                                seen_tf_in_hdr = True
                                ti = num - exp_m if num > exp_m else num
                                if 1 <= ti <= exp_t:
                                    tf[ti] = tf_p
                            elif not seen_tf_in_hdr and 1 <= num <= exp_m and re.fullmatch(r'[A-D]', vu) and num not in mcq:
                                mcq[num] = 'ABCD'.index(vu)
                            elif exp_s > 0 and clean_short_val(val) is not None:
                                si = num - (exp_m + exp_t) if num > exp_m + exp_t else num
                                if 1 <= si <= exp_s:
                                    short[si] = clean_short_val(val)

            span_col = find_code_col_span(rows)
            if span_col:
                h_ri, c0, c1 = span_col
                last_col_ctx = (c0, c1, len(rows[h_ri]))
                data_rows = rows[h_ri + 1:]
                has_lenh_hoi = any('lệnh' in str(x or '').lower() or str(x or '').strip() in ('a)', 'a', '1a', '1.a') for r in rows[:h_ri+3] for x in r[:3])
            elif last_col_ctx and has_partial and len(rows[0]) == last_col_ctx[2]:
                # Bảng tiếp nối ở đầu trang sau không lặp lại hàng tiêu đề (VD: Câu 5, 6 phần III)
                c0, c1, _ = last_col_ctx
                data_rows = rows
                has_lenh_hoi = False
            else:
                continue

            cur_q = None
            for row in data_rows:
                if len(row) <= c0:
                    continue
                vals = [str(row[j]).strip() for j in range(c0, min(c1 + 1, len(row))) if row[j] and str(row[j]).strip()]
                if not vals:
                    continue
                val = vals[0]
                lbl0 = str(row[0] or '').strip()
                lbl1 = str(row[1] or '').strip() if len(row) > 1 else ''
                # Hỗ trợ bảng Sở GD&ĐT (Nam Định...) đặt nhãn Câu/ý ở cột 1 khi cột 0 là ô gộp "Phần I / II / III"
                q_lbl = lbl0
                sub_lbl = lbl1
                if c0 >= 2 and not re.fullmatch(r'\d{1,2}|[1-4][\.\-\s]?[a-dA-D]', lbl0):
                    if re.fullmatch(r'\d{1,2}|[1-4][\.\-\s]?[a-dA-D]', lbl1):
                        q_lbl = lbl1
                        sub_lbl = str(row[2] or '').strip() if len(row) > 2 and c0 >= 3 else ''

                if re.fullmatch(r'\d{1,2}', q_lbl):
                    cur_q = int(q_lbl)

                # Case A: Cột riêng cho ý a), b), c), d)
                m_l1 = re.fullmatch(r'([a-dA-D])[\)\.]?', sub_lbl)
                if has_lenh_hoi and m_l1 and cur_q and 1 <= cur_q <= exp_t:
                    v = val.upper().replace('Đ', 'D')
                    if v in ('D', 'S', 'ĐÚNG', 'DUNG', 'SAI'):
                        tf_sub[(cur_q, m_l1.group(1).lower())] = v in ('D', 'ĐÚNG', 'DUNG')
                    continue

                # Case B: Nhãn 1a..4d hoặc 1.a..4.d (Sở Nam Định / VNDeThi)
                m_sub = re.fullmatch(r'([1-4])[\.\-\s]?([a-dA-D])', q_lbl)
                if m_sub and exp_t > 0:
                    v = val.upper().replace('Đ', 'D')
                    if v in ('D', 'S', 'ĐÚNG', 'DUNG', 'SAI'):
                        tf_sub[(int(m_sub.group(1)), m_sub.group(2).lower())] = v in ('D', 'ĐÚNG', 'DUNG')
                    continue

                # Case C: Dòng số nguyên
                if re.fullmatch(r'\d{1,2}', q_lbl):
                    num = int(q_lbl)
                    vu = val.upper().replace('Đ', 'D')
                    # TF 4 ký tự
                    tf_p = parse_tf_4str(val)
                    if exp_t > 0 and tf_p:
                        ti = num - exp_m if num > exp_m else num
                        if 1 <= ti <= exp_t:
                            tf[ti] = tf_p
                        continue
                    # MCQ
                    if 1 <= num <= exp_m and re.fullmatch(r'[A-D]', vu) and num not in mcq:
                        mcq[num] = 'ABCD'.index(vu)
                        continue
                    # Short Answer
                    sv = clean_short_val(val)
                    if exp_s > 0 and sv is not None:
                        if num > exp_m + exp_t:
                            si = num - (exp_m + exp_t)
                            if 1 <= si <= exp_s:
                                short[si] = sv
                        elif 1 <= num <= exp_s and (len(mcq) >= exp_m or len(rows) <= exp_s + 3):
                            short[num] = sv

        if exp_t > 0 and len(tf) < exp_t and len(tf_sub) >= exp_t * 4:
            for qi in range(1, exp_t + 1):
                if all((qi, l) in tf_sub for l in ('a', 'b', 'c', 'd')):
                    tf[qi] = [tf_sub[(qi, l)] for l in ('a', 'b', 'c', 'd')]

        if not return_partial and len(mcq) == exp_m and len(tf) == exp_t and len(short) == exp_s:
            return (
                [mcq[i] for i in range(1, exp_m + 1)],
                [tf[i] for i in range(1, exp_t + 1)],
                [short[i] for i in range(1, exp_s + 1)],
            )
    if exp_t > 0 and len(tf) < exp_t and len(tf_sub) >= 4:
        for qi in range(1, exp_t + 1):
            if qi not in tf and all((qi, l) in tf_sub for l in ('a', 'b', 'c', 'd')):
                tf[qi] = [tf_sub[(qi, l)] for l in ('a', 'b', 'c', 'd')]
    if return_partial:
        return (mcq, tf, short)
    if len(mcq) == exp_m and len(tf) == exp_t and len(short) == exp_s:
        return (
            [mcq[i] for i in range(1, exp_m + 1)],
            [tf[i] for i in range(1, exp_t + 1)],
            [short[i] for i in range(1, exp_s + 1)],
        )
    return None


def _parse_solution_highlights(doc, start_page, shape, return_partial: bool = False):
    """
    Strategy 3B: Đọc đáp án từ các trang HƯỚNG DẪN GIẢI có highlight màu (cyan/vàng/xanh)
    hoặc chữ đỏ trên chữ cái A./B./C./D., kèm phân tích Đúng/Sai và Đáp án Phần III.
    """
    exp_m, exp_t, exp_s = shape
    # Tìm trang bắt đầu phần HƯỚNG DẪN GIẢI / LỜI GIẢI
    sol_start = None
    for pi in range(start_page, len(doc)):
        t = doc[pi].get_text('text')
        if re.search(r'HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI\s+CHI\s+TIẾT|PHẦN\s+I\b', t, re.I) and re.search(r'Câu\s+1\s*[\.\:]', t):
            sol_start = pi
            break
    if sol_start is None:
        return ({}, {}, {}) if return_partial else None

    mcq, tf, short = {}, {}, {}
    cur_part = 1
    cur_q = None
    tf_blocks = {}  # q_num -> accumulated text
    sa_blocks = {}  # q_num -> accumulated text

    for pi in range(sol_start, len(doc)):
        page = doc[pi]
        # Lấy các hình chữ nhật tô màu highlight (không phải đen/trắng)
        hl_rects = []
        for d in page.get_drawings():
            fill = d.get('fill')
            r = d['rect']
            if fill and r.height >= 7 and r.height <= 45 and r.width >= 8:
                # Loại trừ trắng (1,1,1) và đen (0,0,0) và xám nhạt gần trắng
                if isinstance(fill, (tuple, list)) and len(fill) == 3:
                    if not (all(c > 0.92 for c in fill) or all(c < 0.08 for c in fill)):
                        hl_rects.append(r)

        # Duyệt từng dòng theo y để theo dõi cur_part, cur_q và bắt đáp án được tô sáng/đỏ
        dict_data = page.get_text('dict')
        lines_rich = []
        for b in dict_data.get('blocks', []):
            if b.get('type') != 0:
                continue
            for l in b.get('lines', []):
                spans = [sp for sp in l.get('spans', []) if sp.get('text', '').strip()]
                if not spans:
                    continue
                txt = ''.join(sp.get('text', '') for sp in l.get('spans', [])).strip()
                lines_rich.append((l['bbox'][1], l['bbox'][0], txt, spans))
        lines_rich.sort(key=lambda x: (round(x[0], 1), round(x[1], 1)))

        for y0, x0, txt, spans in lines_rich:
            pm = PART_RE.match(txt)
            if pm:
                pn = norm_part_num(pm.group(1))
                if pn in (1, 2, 3):
                    cur_part = pn
                    cur_q = None
                continue
            cm = CAU_RE.match(txt)
            if cm and x0 < page.rect.width * 0.28:
                qn = int(cm.group(1))
                if cur_part == 1 and qn == 1 and len(mcq) == exp_m:
                    cur_part = 2
                elif cur_part == 2 and qn == 1 and len(tf_blocks) == exp_t:
                    cur_part = 3
                if cur_part == 2 and qn > exp_t:
                    qn = qn - exp_m
                elif cur_part == 3 and qn > exp_s:
                    qn = qn - (exp_m + exp_t)
                cur_q = qn
                if cur_part == 2 and 1 <= cur_q <= exp_t:
                    tf_blocks.setdefault(cur_q, '')
                elif cur_part == 3 and 1 <= cur_q <= exp_s:
                    sa_blocks.setdefault(cur_q, '')

            if cur_part == 1 and cur_q and 1 <= cur_q <= exp_m and cur_q not in mcq:
                # 1. Kiểm tra chữ Chọn X / Đáp án X
                ma = re.search(r'(?:Chọn(?:\s+đáp\s+án)?|Đáp\s*án(?:\s+đúng)?)\s*:?\s*([A-D])\b', txt, re.I)
                if ma:
                    mcq[cur_q] = 'ABCD'.index(ma.group(1).upper())
                    continue
                # 2. Kiểm tra span A. / B. / C. / D. bị highlight màu hoặc tô màu đỏ/xanh nổi bật
                for sp in spans:
                    st = sp['text'].strip()
                    m_opt = re.match(r'^([A-D])\s*[\.\)]', st)
                    if not m_opt:
                        continue
                    sp_rect = pymupdf.Rect(sp['bbox'])
                    # Đỏ hoặc xanh đậm khác đen
                    c = sp.get('color', 0)
                    r_ch, g_ch, b_ch = (c >> 16) & 255, (c >> 8) & 255, c & 255
                    is_colored = (r_ch > 150 and g_ch < 90 and b_ch < 90)
                    is_hl = any(hr.intersects(sp_rect) for hr in hl_rects)
                    # Chỉ lấy trong phần đề của câu (trước Hướng dẫn) nếu không bị trùng nhiều đáp án đỏ
                    if is_hl or is_colored:
                        # Đảm bảo dòng không phải dòng giải thích liệt kê A. B. C. cùng lúc
                        if not is_hl and sum(1 for s2 in spans if re.match(r'^[A-D][\.\)]', s2['text'].strip()) and ((s2.get('color', 0) >> 16) & 255) > 150) > 1:
                            continue
                        mcq[cur_q] = 'ABCD'.index(m_opt.group(1))
                        break
            elif cur_part == 2 and cur_q and 1 <= cur_q <= exp_t:
                tf_blocks[cur_q] = tf_blocks.get(cur_q, '') + '\n' + txt
            elif cur_part == 3 and cur_q and 1 <= cur_q <= exp_s:
                sa_blocks[cur_q] = sa_blocks.get(cur_q, '') + '\n' + txt

    # Giải mã Part II từ tf_blocks
    for qi, blk in tf_blocks.items():
        # Tìm chuỗi ĐĐSS / DSDS (ở đầu kiểu "HD: S S Đ Đ" hoặc cuối block) hoặc từng ý a) ... đúng / sai
        p4 = parse_tf_4str(blk[:160]) or parse_tf_4str(blk[-260:])
        if p4:
            tf[qi] = p4
            continue
        res = {}
        # Tách phần sau "Hướng dẫn" hoặc "Lời giải" nếu có
        m_hd = re.search(r'(?:Hướng\s*dẫn|Lời\s*giải|Đáp\s*án)', blk, re.I)
        zone = blk[m_hd.start():] if m_hd else blk
        for sm in re.finditer(r'(?:^|\n|\s)([a-d])\)\s*([^\n]{0,220})', zone, re.I):
            let = sm.group(1).lower()
            lt = sm.group(2)
            # Ưu tiên kết luận ở cuối dòng hoặc đầu dòng
            if re.search(r'(?:^|⇒|→|\.|,|là)\s*Đúng\b|\bĐúng\s*[\.\)]?$|\(Đ\)', lt, re.I):
                res[let] = True
            elif re.search(r'(?:^|⇒|→|\.|,|là)\s*Sai\b|\bSai\s*[\.\)]?$|\(S\)', lt, re.I):
                res[let] = False
        if len(res) == 4:
            tf[qi] = [res['a'], res['b'], res['c'], res['d']]

    # Giải mã Part III từ sa_blocks
    for qi, blk in sa_blocks.items():
        ms = re.findall(r'(?:Đáp\s*(?:án|số)|Trả\s*lời|Kết\s*quả)\s*:?\s*(-?\d+(?:[.,]\d+)?)', blk, re.I)
        if ms:
            sv = clean_short_val(ms[-1])
            if sv:
                short[qi] = sv

    if return_partial:
        return (mcq, tf, short)
    if len(mcq) == exp_m and len(tf) == exp_t and len(short) == exp_s:
        return (
            [mcq[i] for i in range(1, exp_m + 1)],
            [tf[i] for i in range(1, exp_t + 1)],
            [short[i] for i in range(1, exp_s + 1)],
        )
    return None


def _parse_horizontal_matrix_pages(doc, start_page, ma_de, shape):
    """
    Strategy 1C: Đọc bảng đáp án Excel dạng ngang 'Đề\\câu | 1 | 2 | ... | 19' vắt qua 2-3 trang
    (Trang sau tiếp tục '20 | 21 | ... | 40' không lặp lại cột Mã đề, giữ nguyên thứ tự dòng!).
    Rất phổ biến ở đề Sở GD&ĐT Tiếng Anh / Toán / Lý / Hóa 2025-2026.
    """
    exp_m, exp_t, exp_s = shape
    if exp_t > 0 or exp_s > 0:
        return None  # Chỉ áp dụng cho bảng thuần MCQ (40 hoặc 50 câu)

    def page_word_rows(page):
        words = page.get_text('words')
        if not words:
            return []
        words.sort(key=lambda w: (w[1], w[0]))
        rows = []
        for w in words:
            ym = (w[1] + w[3]) / 2
            if not rows or abs(ym - rows[-1]['ym']) > 4.5:
                rows.append({'ym': ym, 'items': [((w[0] + w[2]) / 2, w[4])]})
            else:
                rows[-1]['items'].append(((w[0] + w[2]) / 2, w[4]))
        for r in rows:
            r['items'].sort(key=lambda it: it[0])
        return rows

    def find_qnum_header(rows, expect_start: int):
        for ri, r in enumerate(rows):
            nums = [(cx, int(t)) for cx, t in r['items'] if re.fullmatch(r'\d{1,2}', t)]
            if len(nums) < 6:
                continue
            # Kiểm tra dãy số liên tiếp bắt đầu từ expect_start
            seq = []
            want = expect_start
            for cx, val in nums:
                if val == want:
                    seq.append((cx, val))
                    want += 1
            if len(seq) >= 6:
                return ri, seq
        return None, None

    for pi in range(start_page, len(doc)):
        rows = page_word_rows(doc[pi])
        h_ri, cols = find_qnum_header(rows, 1)
        if h_ri is None:
            continue

        # Tìm dòng ứng với ma_de (hoặc dòng đầu tiên hợp lệ nếu không có ma_de)
        target_offset = None
        for off, rr in enumerate(rows[h_ri + 1:], 1):
            if not rr['items']:
                continue
            first_tok = rr['items'][0][1].strip()
            if ma_de and (first_tok == ma_de or first_tok.lstrip('0') == ma_de.lstrip('0')):
                target_offset = off
                break
            if not ma_de and re.fullmatch(r'\d{3,4}', first_tok) and first_tok != '0000':
                target_offset = off
                break
        if target_offset is None:
            # Thử dòng offset 1 nếu là mã 0000 duy nhất
            if len(rows) > h_ri + 1 and re.fullmatch(r'\d{3,4}', rows[h_ri + 1]['items'][0][1].strip()):
                target_offset = 1
            else:
                continue

        def extract_row_mcq(row_items, col_spec):
            out = {}
            xs = [cx for cx, _ in col_spec]
            diffs = [xs[i + 1] - xs[i] for i in range(len(xs) - 1) if xs[i + 1] - xs[i] > 4]
            tol = min(diffs) * 0.48 if diffs else 16.0
            for cx, qn in col_spec:
                best = None
                best_d = 1e9
                for ix, tok in row_items:
                    d = abs(ix - cx)
                    if d < best_d and d <= max(tol, 11.0):
                        best_d = d
                        best = tok.strip().upper()
                if best and best in ('A', 'B', 'C', 'D'):
                    out[qn] = 'ABCD'.index(best)
            return out

        mcq = extract_row_mcq(rows[h_ri + target_offset]['items'], cols)
        next_q = max(cols, key=lambda x: x[1])[1] + 1

        # Quét nối tiếp các trang sau (nếu bảng ngang bị ngắt sang trang pi+1, pi+2)
        for pj in range(pi + 1, min(len(doc), pi + 4)):
            if len(mcq) >= exp_m:
                break
            rows2 = page_word_rows(doc[pj])
            h2_ri, cols2 = find_qnum_header(rows2, next_q)
            if h2_ri is None:
                continue
            # Ưu tiên khớp lại ma_de nếu trang sau có lặp cột mã đề; nếu không thì dùng đúng target_offset!
            pick_row = None
            if ma_de:
                for rr in rows2[h2_ri + 1:]:
                    if rr['items'] and (rr['items'][0][1].strip() == ma_de or rr['items'][0][1].strip().lstrip('0') == ma_de.lstrip('0')):
                        pick_row = rr
                        break
            if pick_row is None and h2_ri + target_offset < len(rows2):
                pick_row = rows2[h2_ri + target_offset]
            if pick_row:
                mcq.update(extract_row_mcq(pick_row['items'], cols2))
                next_q = max(cols2, key=lambda x: x[1])[1] + 1

        if len(mcq) == exp_m and all(i in mcq for i in range(1, exp_m + 1)):
            return ([mcq[i] for i in range(1, exp_m + 1)], [], [])
    return None


def parse_pdf_answers(doc, span_info, fallback_text: str = None):
    shape = span_info['shape']
    exp_m, exp_t, exp_s = shape
    ma_de = span_info['ma_de']
    # Bắt đầu tìm từ ngay last_exam_page (đề phòng Bảng đáp án bắt đầu ở nửa dưới trang cuối đề!)
    start_after = span_info['last_exam_page']
    if start_after >= len(doc):
        start_after = len(doc) - 1

    # 1A. Multi-table find_tables() (lấy cả partial để ghép nếu cần)
    t_mcq, t_tf, t_short = _parse_find_tables_multi(doc, start_after, ma_de, shape, return_partial=True)
    if len(t_mcq) == exp_m and len(t_tf) == exp_t and len(t_short) == exp_s:
        return (
            [t_mcq[i] for i in range(1, exp_m + 1)],
            [t_tf[i] for i in range(1, exp_t + 1)],
            [t_short[i] for i in range(1, exp_s + 1)],
        )

    # 1B. Word-grid coordinate column parser (bảng đáp án không viền nhiều mã đề)
    for pi in range(start_after, len(doc)):
        ans = _parse_word_grid_column(doc[pi], ma_de, shape)
        if ans:
            return ans

    # 1C. Horizontal split matrix parser (bảng Đề\câu 1..19 / 20..40 vắt qua 2 trang Excel)
    ans_h = _parse_horizontal_matrix_pages(doc, start_after, ma_de, shape)
    if ans_h:
        return ans_h

    # 2. Single-exam text parser (BẢNG ĐÁP ÁN 1 mã đề hoặc khối Mã đề [201])
    tail_text = '\n'.join(doc[pi].get_text('text') for pi in range(start_after, len(doc)))
    s_mcq, s_tf, s_short = _parse_single_answer_text(tail_text, shape, ma_de=ma_de, return_partial=True)
    if len(s_mcq) == exp_m and len(s_tf) == exp_t and len(s_short) == exp_s:
        return (
            [s_mcq[i] for i in range(1, exp_m + 1)],
            [s_tf[i] for i in range(1, exp_t + 1)],
            [s_short[i] for i in range(1, exp_s + 1)],
        )

    # 3A. Solution pages highlight/color + conclusion parser
    h_mcq, h_tf, h_short = _parse_solution_highlights(doc, start_after, shape, return_partial=True)
    if len(h_mcq) == exp_m and len(h_tf) == exp_t and len(h_short) == exp_s:
        return (
            [h_mcq[i] for i in range(1, exp_m + 1)],
            [h_tf[i] for i in range(1, exp_t + 1)],
            [h_short[i] for i in range(1, exp_s + 1)],
        )

    # 3B. Solution pages text regex fallback
    p_mcq, p_tf, p_short = _parse_solution_pages(doc, start_after, shape, return_partial=True)
    if len(p_mcq) == exp_m and len(p_tf) == exp_t and len(p_short) == exp_s:
        return (
            [p_mcq[i] for i in range(1, exp_m + 1)],
            [p_tf[i] for i in range(1, exp_t + 1)],
            [p_short[i] for i in range(1, exp_s + 1)],
        )

    # 4. Hybrid merge theo độ tin cậy (Tables > SingleText > Highlights > SolPages) — chỉ chấp nhận khi ĐỦ 100% cả 3 phần!
    m_mcq, m_tf, m_short = dict(t_mcq), dict(t_tf), dict(t_short)
    for d_m, d_t, d_s in [(s_mcq, s_tf, s_short), (h_mcq, h_tf, h_short), (p_mcq, p_tf, p_short)]:
        for k, v in d_m.items():
            m_mcq.setdefault(k, v)
        for k, v in d_t.items():
            m_tf.setdefault(k, v)
        for k, v in d_s.items():
            m_short.setdefault(k, v)
    if len(m_mcq) == exp_m and len(m_tf) == exp_t and len(m_short) == exp_s:
        return (
            [m_mcq[i] for i in range(1, exp_m + 1)],
            [m_tf[i] for i in range(1, exp_t + 1)],
            [m_short[i] for i in range(1, exp_s + 1)],
        )

    # 5. Nếu đề thuộc bộ tổng hợp có bảng đáp án gom cuối file -> đọc từ fallback_text
    if fallback_text:
        ans = _parse_single_answer_text(fallback_text, shape, ma_de=ma_de)
        if ans:
            return ans

    return None


# ==================== QUESTION CROP COMPUTATION & PAGE ATLAS ====================

def get_page_content_bounds(page):
    """Tìm vùng nội dung thực (loại bỏ header Trang X/Y và footer watermark)."""
    pw, ph = page.rect.width, page.rect.height
    y_top = 12.0
    y_bot = ph - 16.0
    x_min = pw * 0.04
    x_max = pw * 0.96

    lines = get_page_lines(page)
    for y0, x0, y1, x1, txt, _ in lines:
        if y0 < 52 and WATERMARK_PAT.match(txt):
            y_top = max(y_top, y1 + 3.0)
        if y1 > ph - 52 and WATERMARK_PAT.match(txt):
            y_bot = min(y_bot, y0 - 3.0)
    return x_min, y_top, x_max, y_bot


def slice_has_real_content(page, y0, y1):
    """Kiểm tra lát cắt [y0, y1] có chữ/ảnh/đồ thị thực hay chỉ là khoảng trắng."""
    if y1 - y0 < 10:
        return False
    clip = pymupdf.Rect(0, y0, page.rect.width, y1)
    txt = page.get_text('text', clip=clip).strip()
    if len(txt) >= 3 and not WATERMARK_PAT.match(txt):
        return True
    for img in page.get_images(full=True):
        for r in page.get_image_rects(img[0]):
            if r.intersects(clip) and r.height > 12:
                return True
    return False


def compute_question_crops(doc, span_info):
    """
    Tính tọa độ cắt chuẩn hóa (0..1) cho từng câu hỏi.
    Hỗ trợ mượt câu vắt qua 2 trang liền kề.
    """
    anchors = span_info['anchors']
    exam_pages = span_info['exam_pages']
    page_to_atlas_idx = {p: idx for idx, p in enumerate(exam_pages)}
    part_headers = span_info['part_headers']
    het_pos = span_info['het_pos']

    bounds_cache = {p: get_page_content_bounds(doc[p]) for p in exam_pages}
    crops_per_q = []

    for i, a in enumerate(anchors):
        p0 = a['page']
        pw, ph = doc[p0].rect.width, doc[p0].rect.height
        x_min, y_top_p0, x_max, y_bot_p0 = bounds_cache[p0]
        start_y = max(y_top_p0, a['y0'] - 1.5)

        # Xác định điểm kết thúc (câu tiếp theo, tiêu đề phần tiếp theo, hoặc HẾT)
        if i + 1 < len(anchors):
            nxt = anchors[i + 1]
            end_p, end_y = nxt['page'], nxt['y0'] - 1.5
            # Nếu giữa câu i và câu i+1 có tiêu đề PHẦN mới -> dừng trước tiêu đề PHẦN
            for hp, hy, _ in part_headers:
                if (hp > p0 or (hp == p0 and hy > a['y0'])) and (hp < end_p or (hp == end_p and hy < end_y)):
                    end_p, end_y = hp, hy - 2.0
                    break
        else:
            if het_pos:
                end_p, end_y = het_pos[0], het_pos[1] - 2.0
            else:
                end_p = exam_pages[-1]
                end_y = bounds_cache[end_p][3]

        slices = []
        if end_p == p0:
            y_hi = min(y_bot_p0, end_y)
            if y_hi > start_y + 10:
                slices.append({
                    'p': page_to_atlas_idx[p0],
                    'x0': round(x_min / pw, 4),
                    'y0': round(start_y / ph, 4),
                    'x1': round(x_max / pw, 4),
                    'y1': round(y_hi / ph, 4),
                })
        else:
            # Phần đầu trên trang p0
            if slice_has_real_content(doc[p0], start_y, y_bot_p0):
                slices.append({
                    'p': page_to_atlas_idx[p0],
                    'x0': round(x_min / pw, 4),
                    'y0': round(start_y / ph, 4),
                    'x1': round(x_max / pw, 4),
                    'y1': round(y_bot_p0 / ph, 4),
                })
            # Phần nối tiếp trên trang p0 + 1 (nếu có nội dung thực)
            if end_p in page_to_atlas_idx:
                pw2, ph2 = doc[end_p].rect.width, doc[end_p].rect.height
                x2_min, y2_top, x2_max, y2_bot = bounds_cache[end_p]
                y2_hi = min(y2_bot, end_y)
                if slice_has_real_content(doc[end_p], y2_top, y2_hi):
                    slices.append({
                        'p': page_to_atlas_idx[end_p],
                        'x0': round(x2_min / pw2, 4),
                        'y0': round(y2_top / ph2, 4),
                        'x1': round(x2_max / pw2, 4),
                        'y1': round(y2_hi / ph2, 4),
                    })

        if not slices:
            return None
        crops_per_q.append(slices)
    return crops_per_q


def compute_english_passage_crops(doc, span_info):
    """Với đề Tiếng Anh PDF, cắt vùng đoạn văn Reading/Cloze và gắn tự động vào đúng nhóm câu [q_start..q_end]."""
    pblocks = span_info.get('passage_blocks') or []
    if not pblocks:
        return {}
    anchors = span_info['anchors']
    exam_pages = span_info['exam_pages']
    page_to_atlas_idx = {p: idx for idx, p in enumerate(exam_pages)}
    bounds_cache = {p: get_page_content_bounds(doc[p]) for p in exam_pages}
    part_headers = span_info['part_headers']
    q_by_num = {a['q_num']: a for a in anchors}
    out = {}

    for bi, pb in enumerate(pblocks):
        p0, y0 = pb['page'], pb['y0']
        q_start, q_end = pb['q_start'], pb['q_end']
        # Tìm câu đầu tiên xuất hiện sau vị trí header này nếu regex không bắt được range
        if not q_start or q_start not in q_by_num:
            after = [a for a in anchors if (a['page'] > p0 or (a['page'] == p0 and a['y0'] > y0))]
            if not after:
                continue
            q_start = after[0]['q_num']
        if not q_end or q_end < q_start:
            # Kết thúc ngay trước header tiếp theo
            nxt_hdrs = [h for h in part_headers if (h[0] > p0 or (h[0] == p0 and h[1] > y0 + 2))]
            if nxt_hdrs:
                nhp, nhy, _ = nxt_hdrs[0]
                in_rng = [a['q_num'] for a in anchors if a['q_num'] >= q_start and (a['page'] < nhp or (a['page'] == nhp and a['y0'] < nhy))]
                q_end = max(in_rng) if in_rng else q_start
            else:
                q_end = max(a['q_num'] for a in anchors)

        a_start = q_by_num.get(q_start)
        if not a_start:
            continue
        end_p, end_y = a_start['page'], a_start['y0'] - 2.0
        if end_p < p0 or (end_p == p0 and end_y <= y0 + 18):
            continue

        slices = []
        for pp in range(p0, end_p + 1):
            if pp not in page_to_atlas_idx:
                continue
            pw, ph = doc[pp].rect.width, doc[pp].rect.height
            xm, yt, xM, yb = bounds_cache[pp]
            sy = max(yt, y0 - 1.5) if pp == p0 else yt
            ey = min(yb, end_y) if pp == end_p else yb
            if ey > sy + 14 and slice_has_real_content(doc[pp], sy, ey):
                slices.append({
                    'p': page_to_atlas_idx[pp],
                    'x0': round(xm / pw, 4),
                    'y0': round(sy / ph, 4),
                    'x1': round(xM / pw, 4),
                    'y1': round(ey / ph, 4),
                })
        if slices:
            label = f'Reading / Cloze Passage (Questions {q_start}–{q_end})'
            grp = f'ep_{q_start}_{q_end}'
            for qn in range(q_start, q_end + 1):
                out[qn] = (slices, label, grp)
    return out


def extract_pdf_exam(pdf_bytes: bytes, subject: str, atlas_dir: str = None, exam_id: str = None, dpi: int = 120, fallback_text: str = None):
    """
    Trích xuất trọn vẹn 1 file PDF -> cấu trúc câu hỏi tương tác + ảnh Page-Atlas WebP siêu nhẹ (~42 KB/trang).
    Nếu không khớp 100% ma trận Bộ GD&ĐT hoặc thiếu bất kỳ đáp án nào -> trả về None.
    """
    try:
        doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
    except Exception:
        return None
    if len(doc) < 2 or len(doc) > 55:
        return None

    span = find_clean_exam_span(doc, subject)
    if not span:
        return None

    ans_tuple = parse_pdf_answers(doc, span, fallback_text=fallback_text)
    if not ans_tuple:
        return None

    crops = compute_question_crops(doc, span)
    if not crops or len(crops) != len(span['anchors']):
        return None

    mcq_ans, tf_ans, short_ans = ans_tuple
    exp_m, exp_t, exp_s = span['shape']

    # Tính vân tay nội dung từ 3 câu đầu + chuỗi đáp án để chống trùng đề tuyệt đối
    fp_parts = []
    for a in span['anchors'][:3]:
        fp_parts.append(re.sub(r'[^a-z0-9]+', '', strip_accents(a['text']))[:70])
    ans_sig = ''.join('ABCD'[i] for i in mcq_ans) + ''.join(''.join('1' if b else '0' for b in t) for t in tf_ans) + '|'.join(short_ans)
    fp = hashlib.md5(('|'.join(fp_parts) + '#' + ans_sig).encode('utf-8')).hexdigest()

    # Bảng lượng tử hóa 4 mức xám sắc nét (giữ anti-aliasing mượt, nền trắng tuyệt đối -> ~42 KB/trang lossless WebP)
    lut4 = [255 if i >= 225 else (0 if i <= 55 else (110 if i <= 145 else 185)) for i in range(256)]

    # Render Page-Atlas WebP (nếu truyền atlas_dir & exam_id)
    page_files = []
    total_bytes = 0
    if atlas_dir and exam_id:
        exam_atlas_dir = os.path.join(atlas_dir, exam_id)
        os.makedirs(exam_atlas_dir, exist_ok=True)
        for idx, p_num in enumerate(span['exam_pages']):
            if span.get('needs_decolor'):
                # Khử màu đỏ về đen đồng nhất bit-for-bit với chữ đen (xóa tuyệt đối dấu hiệu tô đỏ đáp án!)
                pix = doc[p_num].get_pixmap(dpi=dpi, colorspace=pymupdf.csRGB)
                im_rgb = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
                r_c, g_c, b_c = im_rgb.split()
                red_mask = ImageChops.darker(
                    ImageChops.subtract(r_c, g_c),
                    ImageChops.subtract(r_c, b_c)
                ).point(lambda d: 255 if d > 30 else 0)
                im_clean = Image.composite(ImageChops.darker(g_c, b_c), im_rgb.convert('L'), red_mask)
                im = im_clean.point(lut4)
            else:
                pix = doc[p_num].get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY)
                im = Image.frombytes('L', (pix.width, pix.height), pix.samples).point(lut4)
            fn = f'p{idx}.webp'
            out_path = os.path.join(exam_atlas_dir, fn)
            im.save(out_path, 'WEBP', lossless=True, method=4)
            total_bytes += os.path.getsize(out_path)
            page_files.append(f'assets/exam_pages/{subject}/{exam_id}/{fn}')

    # Xây danh sách câu hỏi tương tác
    passage_map = compute_english_passage_crops(doc, span) if subject == 'english' else {}
    questions = []
    q_idx = 0
    for i in range(exp_m):
        q_item = {
            'uid': f'q{q_idx + 1}',
            'qType': 'mcq',
            'question': '',
            'crops': crops[q_idx],
            'options': ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'],
            'answer': mcq_ans[i],
            'explain': f'Đáp án chính xác theo bảng đáp án đề thi gốc: <strong>{"ABCD"[mcq_ans[i]]}</strong>.'
        }
        p_info = passage_map.get(i + 1)
        if p_info:
            q_item['passageCrops'] = p_info[0]
            q_item['partLabel'] = p_info[1]
            q_item['passageGroup'] = p_info[2]
        questions.append(q_item)
        q_idx += 1

    for i in range(exp_t):
        tf_bools = tf_ans[i]
        summary = ', '.join(f'{l}) <strong>{"Đúng" if b else "Sai"}</strong>' for l, b in zip('abcd', tf_bools))
        questions.append({
            'uid': f'q{q_idx + 1}',
            'qType': 'tf',
            'question': '',
            'crops': crops[q_idx],
            'items': [
                {'text': f'Phát biểu ý {l}) trong đề bài trên', 'answer': tf_bools[j], 'explain': ''}
                for j, l in enumerate('abcd')
            ],
            'explain': f'Đáp án chuẩn 4 ý: {summary}.'
        })
        q_idx += 1

    for i in range(exp_s):
        sa = short_ans[i]
        norm_dot = sa.replace(',', '.')
        norm_comma = sa.replace('.', ',')
        accepts = list(dict.fromkeys([sa, norm_dot, norm_comma]))
        questions.append({
            'uid': f'q{q_idx + 1}',
            'qType': 'short',
            'question': '',
            'crops': crops[q_idx],
            'answer': sa,
            'accept': accepts,
            'explain': f'Kết quả đúng theo bảng đáp án: <strong>{sa}</strong>.'
        })
        q_idx += 1

    return {
        'shape': span['shape'],
        'ma_de': span['ma_de'],
        'fingerprint': fp,
        'pages': page_files,
        'atlasBytes': total_bytes,
        'questions': questions,
    }
