#!/usr/bin/env python3
"""
ExamExtractor Pro — Công cụ Python tự động trích xuất đề thi Trắc nghiệm
(Toán, Vật lí, Hóa học...) từ Web (HTML + LaTeX + Ảnh + Đáp án + Lời giải)
hoặc PDF -> JSON chuẩn tương tác 100% (0 tốn token AI, 0 lỗi ký tự toán học).

Cách dùng:
  python tools/exam_extractor.py --subject math --out data/exams
  python tools/exam_extractor.py --subject physics --out data/exams
  python tools/exam_extractor.py --audit data/exams
"""

import argparse, hashlib, json, os, re, sys, time, unicodedata
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests
from bs4 import BeautifulSoup, Tag

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
}

# ==================== 63 TỈNH THÀNH & 3 MIỀN ====================
PROVINCES = {
    'Hà Nội': ('bac', ['ha noi', 'hanoi']),
    'Hải Phòng': ('bac', ['hai phong']),
    'Quảng Ninh': ('bac', ['quang ninh']),
    'Bắc Ninh': ('bac', ['bac ninh']),
    'Bắc Giang': ('bac', ['bac giang']),
    'Hải Dương': ('bac', ['hai duong']),
    'Hưng Yên': ('bac', ['hung yen']),
    'Thái Bình': ('bac', ['thai binh']),
    'Nam Định': ('bac', ['nam dinh']),
    'Ninh Bình': ('bac', ['ninh binh']),
    'Hà Nam': ('bac', ['ha nam']),
    'Vĩnh Phúc': ('bac', ['vinh phuc']),
    'Phú Thọ': ('bac', ['phu tho']),
    'Thái Nguyên': ('bac', ['thai nguyen']),
    'Tuyên Quang': ('bac', ['tuyen quang']),
    'Lào Cai': ('bac', ['lao cai']),
    'Yên Bái': ('bac', ['yen bai']),
    'Lạng Sơn': ('bac', ['lang son']),
    'Cao Bằng': ('bac', ['cao bang']),
    'Bắc Kạn': ('bac', ['bac kan', 'bac can']),
    'Hà Giang': ('bac', ['ha giang']),
    'Sơn La': ('bac', ['son la']),
    'Điện Biên': ('bac', ['dien bien']),
    'Lai Châu': ('bac', ['lai chau']),
    'Hòa Bình': ('bac', ['hoa binh']),
    'Thanh Hóa': ('trung', ['thanh hoa']),
    'Nghệ An': ('trung', ['nghe an']),
    'Hà Tĩnh': ('trung', ['ha tinh']),
    'Quảng Bình': ('trung', ['quang binh']),
    'Quảng Trị': ('trung', ['quang tri']),
    'Thừa Thiên Huế': ('trung', ['thua thien hue', 'tp hue', 'hue']),
    'Đà Nẵng': ('trung', ['da nang']),
    'Quảng Nam': ('trung', ['quang nam']),
    'Quảng Ngãi': ('trung', ['quang ngai']),
    'Bình Định': ('trung', ['binh dinh']),
    'Phú Yên': ('trung', ['phu yen']),
    'Khánh Hòa': ('trung', ['khanh hoa']),
    'Ninh Thuận': ('trung', ['ninh thuan']),
    'Bình Thuận': ('trung', ['binh thuan']),
    'Kon Tum': ('trung', ['kon tum']),
    'Gia Lai': ('trung', ['gia lai']),
    'Đắk Lắk': ('trung', ['dak lak', 'dac lac']),
    'Đắk Nông': ('trung', ['dak nong', 'dac nong']),
    'Lâm Đồng': ('trung', ['lam dong']),
    'TP. Hồ Chí Minh': ('nam', ['tp hcm', 'tphcm', 'ho chi minh', 'sai gon']),
    'Bình Dương': ('nam', ['binh duong']),
    'Đồng Nai': ('nam', ['dong nai']),
    'Bà Rịa – Vũng Tàu': ('nam', ['ba ria', 'vung tau']),
    'Bình Phước': ('nam', ['binh phuoc']),
    'Tây Ninh': ('nam', ['tay ninh']),
    'Long An': ('nam', ['long an']),
    'Tiền Giang': ('nam', ['tien giang']),
    'Bến Tre': ('nam', ['ben tre']),
    'Trà Vinh': ('nam', ['tra vinh']),
    'Vĩnh Long': ('nam', ['vinh long']),
    'Đồng Tháp': ('nam', ['dong thap']),
    'An Giang': ('nam', ['an giang']),
    'Kiên Giang': ('nam', ['kien giang']),
    'Cần Thơ': ('nam', ['can tho']),
    'Hậu Giang': ('nam', ['hau giang']),
    'Sóc Trăng': ('nam', ['soc trang']),
    'Bạc Liêu': ('nam', ['bac lieu']),
    'Cà Mau': ('nam', ['ca mau']),
}

def strip_accents(s: str) -> str:
    s = s.replace('đ', 'd').replace('Đ', 'D')
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()

def detect_province(title: str):
    norm = strip_accents(title)
    for prov, (region, aliases) in PROVINCES.items():
        for a in aliases:
            if re.search(r'(^|[^a-z])' + re.escape(a) + r'($|[^a-z])', norm):
                return prov, region
    return 'Toàn quốc', 'other'

def detect_year(title: str, url: str = '') -> int:
    m_range = re.search(r'20(2[3-7])\s*[-–]\s*20(2[4-7])', title)
    if m_range:
        ey = int('20' + m_range.group(2))
        return 2026 if ey == 2027 else ey
    m_single = re.findall(r'\b(202[4-7])\b', title)
    if m_single:
        y = int(m_single[-1])
        return 2026 if y == 2027 else y
    if any(k in strip_accents(title) for k in ['ket noi tri thuc', 'chan troi sang tao', 'canh dieu']):
        return 2025
    m_u = re.search(r'(202[4-6])', url)
    if m_u:
        return int(m_u.group(1))
    return 2025

# ==================== LATEX & HTML SANITIZER ====================
def sanitize_latex_and_html(node_or_str) -> str:
    """Làm sạch HTML, chuẩn hóa toàn bộ LaTeX cho KaTeX, giữ nguyên ảnh đồ thị/hình vẽ."""
    if node_or_str is None:
        return ''
    if isinstance(node_or_str, Tag):
        clone = BeautifulSoup(str(node_or_str), 'html.parser')
        # Xóa script/style/iframe/input/head
        for bad in clone.select('script, style, iframe, input, button, head, .question-index-number'):
            bad.decompose()
        # Gỡ thẻ wrapper thừa (html, body, a) giữ lại nội dung
        for wrap in clone.find_all(['html', 'body', 'a']):
            wrap.unwrap()
        # Chuẩn hóa ảnh
        for img in clone.find_all('img'):
            src = (img.get('data-src') or img.get('src') or '').strip()
            if not src or src.startswith('data:image/gif'):
                img.decompose()
                continue
            if src.startswith('//'):
                src = 'https:' + src
            elif src.startswith('/'):
                src = 'https://loigiaihay.com' + src
            img.attrs = {'src': src, 'class': 'q-inline-img', 'loading': 'lazy', 'alt': 'Hình minh họa'}
        # Xóa các inline style gây vỡ Dark Mode (giữ lại cấu trúc bảng)
        for tag in clone.find_all(True):
            if tag.name != 'img':
                keep = {}
                if tag.name in ('td', 'th'):
                    if tag.get('colspan'): keep['colspan'] = tag['colspan']
                    if tag.get('rowspan'): keep['rowspan'] = tag['rowspan']
                tag.attrs = keep
        html = str(clone)
    else:
        html = str(node_or_str)

    # Gỡ sạch thẻ html/head/body dạng text nếu có
    html = re.sub(r'</?(?:html|head|body)[^>]*>', '', html, flags=re.I)

    # Chuẩn hóa delimiters LaTeX: \(...\) -> $...$, \[...\] -> $$...$$
    html = re.sub(r'\\\((.*?)\\\)', r'$\1$', html, flags=re.S)
    html = re.sub(r'\\\[(.*?)\\\]', r'$$\1$$', html, flags=re.S)

    # Sửa các macro LaTeX phổ biến từ Word/MathType sang chuẩn KaTeX 100%
    replacements = [
        (r'\\lbrack', '['),
        (r'\\rbrack', ']'),
        (r'\\overset\{\\rightarrow\}\{([^}]+)\}', r'\\overrightarrow{\1}'),
        (r'\\overset\{\\longrightarrow\}\{([^}]+)\}', r'\\overrightarrow{\1}'),
        (r'\{\\rm\{\s*\}\}', r'\\,'),
        (r'\{\\rm\s+([^}]+)\}', r'\\mathrm{\1}'),
        (r'\\rm\{([^}]+)\}', r'\\mathrm{\1}'),
        (r'\\left\.\s*', ''),
        (r'\s*\\right\.', ''),
        (r'\\middle\|', r'\\mid '),
        (r'\\mathop\{\\lim\}\\limits_', r'\\lim_'),
        (r'\\limits_', '_'),
        (r'\\limits\^', '^'),
        (r'\\operatorname\*?\{([^}]+)\}', r'\\mathrm{\1}'),
        (r'\u00a0', ' '),
        (r'\ufeff', ''),
    ]
    for pat, rep in replacements:
        html = re.sub(pat, rep, html)

    # Loại bỏ ký tự Private Use Area hoặc replacement char hỏng nếu có
    html = re.sub(r'[\ue000-\uf8ff\ufffd]', '', html)

    # Dọn khoảng trắng, thẻ <p></p> rỗng và <div> bao ngoài thừa
    html = re.sub(r'<p>\s*</p>', '', html)
    html = re.sub(r'<div>\s*</div>', '', html)
    html = re.sub(r'\n{2,}', '\n', html).strip()
    while re.match(r'^<div>(.*)</div>$', html, flags=re.S):
        inner = re.sub(r'^<div>(.*)</div>$', r'\1', html, flags=re.S).strip()
        if inner.count('<div') == inner.count('</div>'):
            html = inner
        else:
            break

    # Kiểm tra cân bằng dấu $ (nếu lẻ $ thì sửa để không vỡ cả câu)
    unescaped_dollars = re.findall(r'(?<!\\)\$\$?', html)
    single_count = sum(1 for d in unescaped_dollars if d == '$')
    if single_count % 2 != 0:
        html = html + '$'
    return html

def clean_option_html(node) -> str:
    html = sanitize_latex_and_html(node)
    html = re.sub(r'^<p>(.*)</p>$', r'\1', html.strip(), flags=re.S).strip()
    html = re.sub(r'^(?:<strong>|<b>)?\s*[A-D]\s*[\.\:\)]\s*(?:</strong>|</b>)?\s*', '', html, flags=re.I).strip()
    return html

def clean_tf_statement(node) -> str:
    html = sanitize_latex_and_html(node)
    html = re.sub(r'^<p>(.*)</p>$', r'\1', html.strip(), flags=re.S).strip()
    html = re.sub(r'^(?:<strong>|<b>)?\s*[a-d]\s*[\)\.\:]\s*(?:</strong>|</b>)?\s*', '', html, flags=re.I).strip()
    return html

# ==================== LOIGIAIHAY STRUCTURED PARSER ====================
def parse_loigiaihay_exam(url: str):
    """
    Trích xuất 1 đề thi đầy đủ (Câu hỏi + Công thức LaTeX + Hình vẽ + Đáp án + Lời giải)
    từ trang bài viết LoiGiaiHay. Trả về dict hoặc None nếu không đạt chuẩn.
    """
    try:
        r = requests.get(url, headers=HEADERS, timeout=16)
        if r.status_code != 200:
            return None
        r.encoding = 'utf-8'
    except Exception:
        return None

    soup = BeautifulSoup(r.text, 'html.parser')
    h1 = soup.select_one('h1')
    title = h1.get_text(' ', strip=True) if h1 else ''
    if not title:
        return None

    q2 = soup.select_one('#sub-question-2')
    if not q2:
        return None

    q_divs = q2.select('div.question')
    if len(q_divs) < 5:
        return None

    questions = []
    for idx, qd in enumerate(q_divs, 1):
        loigiai = qd.select_one('.loigiai')
        if not loigiai:
            continue

        # Trích lời giải chi tiết sạch
        sol_detail = loigiai.select_one('.solution-detail')
        sol_method = loigiai.select_one('.solution-suggesstion')
        explain_parts = []
        if sol_method:
            m_clone = BeautifulSoup(str(sol_method), 'html.parser')
            for t_el in m_clone.select('.solution-suggesstion-title'):
                t_el.decompose()
            m_html = sanitize_latex_and_html(m_clone)
            if len(BeautifulSoup(m_html, 'html.parser').get_text(strip=True)) > 2:
                explain_parts.append(f'<strong>Phương pháp:</strong> {m_html}')
        if sol_detail:
            s_clone = BeautifulSoup(str(sol_detail), 'html.parser')
            for t_el in s_clone.select('.solution-detail-title'):
                t_el.decompose()
            # Xóa dòng input đáp án trong lời giải trả lời ngắn để không trùng
            for inp_parent in [i.parent for i in s_clone.select('input') if i.parent]:
                inp_parent.decompose()
            s_html = sanitize_latex_and_html(s_clone)
            if len(BeautifulSoup(s_html, 'html.parser').get_text(strip=True)) > 2:
                explain_parts.append(s_html)
        explain_html = '<div style="margin-top:6px;">' + '</div><div style="margin-top:6px;">'.join(explain_parts) + '</div>' if explain_parts else ''

        # ===== CASE 1: PHẦN I - TRẮC NGHIỆM 4 LỰA CHỌN (ul.dapan) =====
        dapan_ul = qd.select_one('ul.dapan')
        if dapan_ul:
            lis = dapan_ul.select('li')
            if len(lis) != 4:
                continue
            opts = []
            for li in lis:
                div_opt = li.find('div') or li
                opts.append(clean_option_html(div_opt))
            if any(not o for o in opts):
                continue

            # Đọc đáp án đúng từ .loigiai
            ans_idx = None
            lg_text = loigiai.get_text(' ', strip=True)
            m_ans = re.search(r'Đáp\s*án\s*:?\s*([A-D])\b', lg_text, flags=re.I)
            if m_ans:
                ans_idx = 'ABCD'.index(m_ans.group(1).upper())
            else:
                m_ans2 = re.search(r'Chọn\s*(?:đáp\s*án\s*)?([A-D])\b', lg_text, flags=re.I)
                if m_ans2:
                    ans_idx = 'ABCD'.index(m_ans2.group(1).upper())
            if ans_idx is None:
                continue

            q_content = qd.select_one('.question-content-inner') or qd.select_one('.question-content') or qd.select_one('.question-title')
            q_html = sanitize_latex_and_html(q_content)
            if not q_html:
                continue

            questions.append({
                'uid': f'q{idx}',
                'qType': 'mcq',
                'question': q_html,
                'options': opts,
                'answer': ans_idx,
                'explain': explain_html
            })
            continue

        # ===== CASE 2: PHẦN II - TRẮC NGHIỆM ĐÚNG / SAI =====
        tf_box = loigiai.select_one('.container-3-5-checkbox') or qd.select_one('.container-3-5-checkbox')
        if tf_box:
            q_title = qd.select_one('.question-title') or qd.select_one('.question-content-inner')
            q_html = sanitize_latex_and_html(q_title)
            ans_container = loigiai.select_one('.question-answer319')
            items = []
            if ans_container:
                # Mỗi dòng phát biểu là 1 div flex chứa 3 div con: [nội dung, Đúng, Sai]
                rows = [d for d in ans_container.find_all('div', recursive=False) if d.select('.container-3-5-checkbox')]
                for row in rows:
                    checks = row.select('.container-3-5-checkbox')
                    if len(checks) < 2:
                        continue
                    # Text phát biểu nằm ở div con đầu tiên (không có class container-3-5-checkbox)
                    stmt_div = next((c for c in row.find_all('div', recursive=False) if 'container-3-5-checkbox' not in (c.get('class') or [])), None)
                    if not stmt_div:
                        continue
                    is_true = bool(checks[0].select_one('.fa-square-check, .fa-check-square'))
                    is_false = bool(checks[1].select_one('.fa-square-check, .fa-check-square'))
                    if not is_true and not is_false:
                        continue
                    items.append({
                        'text': clean_tf_statement(stmt_div),
                        'answer': True if is_true else False,
                        'explain': ''
                    })
            if len(items) == 4 and q_html:
                # Gắn lời giải chung vào ý cuối hoặc giải thích câu
                if explain_html:
                    items[3]['explain'] = explain_html
                questions.append({
                    'uid': f'q{idx}',
                    'qType': 'tf',
                    'question': q_html,
                    'items': items,
                    'explain': explain_html
                })
            continue

        # ===== CASE 3: PHẦN III - TRẢ LỜI NGẮN =====
        sol_inputs = loigiai.select('input[type="text"], .question-answer319 input')
        short_ans = ''.join((inp.get('value') or '').strip() for inp in sol_inputs).strip()
        if not short_ans:
            lg_text = loigiai.get_text(' ', strip=True)
            m_sa = re.search(r'Đáp\s*(?:án|số)(?:\s*đúng)?\s*(?:là)?\s*:?\s*(-?\d+(?:[.,]\d+)?)', lg_text, flags=re.I)
            if m_sa:
                short_ans = m_sa.group(1)
        if short_ans:
            q_title_el = qd.select_one('.question-title')
            q_inner_el = qd.select_one('.question-content-inner')
            q_html = sanitize_latex_and_html(q_title_el) if q_title_el else ''
            if len(BeautifulSoup(q_html, 'html.parser').get_text(strip=True)) < 8 and q_inner_el:
                q_html = sanitize_latex_and_html(q_inner_el)
            if q_html:
                norm_dot = short_ans.replace(',', '.')
                norm_comma = short_ans.replace('.', ',')
                accepts = list(dict.fromkeys([short_ans, norm_dot, norm_comma]))
                questions.append({
                    'uid': f'q{idx}',
                    'qType': 'short',
                    'question': q_html,
                    'answer': short_ans,
                    'accept': accepts,
                    'explain': explain_html
                })

    if len(questions) < 8:
        return None

    return {
        'title': title,
        'sourceUrl': url,
        'source': 'LoiGiaiHay',
        'questions': questions
    }

# ==================== DISCOVERY & CLASSIFICATION ====================
MATH_SEEDS = [
    # Lớp 12 (3 bộ sách KNTT, CD, CTST)
    ('https://loigiaihay.com/de-thi-de-kiem-tra-toan-lop-12-ket-noi-tri-thuc-c1964.html', 'lop-12', 'gk1'),
    ('https://loigiaihay.com/de-thi-de-kiem-tra-toan-lop-12-canh-dieu-c1965.html', 'lop-12', 'gk1'),
    ('https://loigiaihay.com/de-thi-de-kiem-tra-toan-lop-12-chan-troi-sang-tao-c1966.html', 'lop-12', 'gk1'),
    # Tốt nghiệp THPT (Đề thật, Thi thử, Tham khảo)
    ('https://loigiaihay.com/de-thi-tot-nghiep-thpt-mon-toan-c2201.html', 'tot-nghiep', 'thi-thu'),
    ('https://loigiaihay.com/de-thi-thpt-mon-toan-chinh-thuc-e38717.html', 'tot-nghiep', 'de-that'),
    ('https://loigiaihay.com/de-thi-thu-thpt-mon-toan-moi-nhat-e38718.html', 'tot-nghiep', 'thi-thu'),
    ('https://loigiaihay.com/de-tham-khao-thi-tot-nghiep-thpt-mon-toan-hay-nhat-e38719.html', 'tot-nghiep', 'thi-thu'),
    ('https://loigiaihay.com/de-thi-thu-thpt-quoc-gia-mon-toan-e10394.html', 'tot-nghiep', 'thi-thu'),
]

PHYSICS_SEEDS = [
    # Lớp 12 CT mới (3 bộ sách KNTT, CTST, CD)
    ('https://loigiaihay.com/de-thi-de-kiem-tra-vat-li-lop-12-ket-noi-tri-thuc-c1961.html', 'lop-12', 'gk1'),
    ('https://loigiaihay.com/de-thi-de-kiem-tra-vat-li-lop-12-chan-troi-sang-tao-c1962.html', 'lop-12', 'gk1'),
    ('https://loigiaihay.com/de-thi-de-kiem-tra-vat-li-lop-12-canh-dieu-c1963.html', 'lop-12', 'gk1'),
    # Lớp 12 CT 2006 / 2k6 (GK1, CK1, GK2, CK2 — 40 câu TN chuẩn Bộ GD)
    ('https://loigiaihay.com/de-kiem-tra-giua-hoc-ki-1-e20498.html', 'lop-12', 'gk1'),
    ('https://loigiaihay.com/de-kiem-tra-hoc-ki-1-vat-li-12-co-ban-e10013.html', 'lop-12', 'ck1'),
    ('https://loigiaihay.com/de-on-tap-hoc-ki-1-co-dap-an-va-loi-giai-e18632.html', 'lop-12', 'ck1'),
    ('https://loigiaihay.com/de-thi-hoc-ki-1-cua-cac-truong-co-loi-giai-moi-nhat-e18633.html', 'lop-12', 'ck1'),
    ('https://loigiaihay.com/de-kiem-tra-giua-hoc-ki-2-e20971.html', 'lop-12', 'gk2'),
    ('https://loigiaihay.com/de-kiem-tra-hoc-ki-2-vat-li-12-co-ban-e10027.html', 'lop-12', 'ck2'),
    ('https://loigiaihay.com/de-on-tap-hoc-ki-2-co-dap-an-va-loi-giai-e19200.html', 'lop-12', 'ck2'),
    ('https://loigiaihay.com/de-thi-hoc-ki-2-cua-cac-truong-co-loi-giai-moi-nhat-e19213.html', 'lop-12', 'ck2'),
    # Tốt nghiệp THPT (Đề thật, Thi thử, Tham khảo)
    ('https://loigiaihay.com/de-thi-tot-nghiep-thpt-mon-li-c2204.html', 'tot-nghiep', 'thi-thu'),
    ('https://loigiaihay.com/de-thi-thpt-mon-vat-li-chinh-thuc-e38677.html', 'tot-nghiep', 'de-that'),
    ('https://loigiaihay.com/de-thi-thu-thpt-mon-vat-li-moi-nhat-e38676.html', 'tot-nghiep', 'thi-thu'),
    ('https://loigiaihay.com/de-tham-khao-thi-tot-nghiep-thpt-mon-vat-li-hay-nhat-e38678.html', 'tot-nghiep', 'thi-thu'),
    ('https://loigiaihay.com/de-thi-thu-thpt-quoc-gia-mon-vat-li-12-e10275.html', 'tot-nghiep', 'thi-thu'),
]

def matches_subject(title: str, subject: str) -> bool:
    n = strip_accents(title)
    if any(b in n for b in ['lop 10', 'lop 11', 'toan 10', 'toan 11', 'li 10', 'li 11', 'ly 10', 'ly 11', 'lop 9', 'lop 8', 'lop 7', 'lop 6']):
        return False
    if subject == 'math':
        if any(o in n for o in ['vat li', 'vat ly', 'hoa hoc', 'tieng anh', 'ngu van', 'sinh hoc', 'dia li', 'lich su']):
            return False
        return 'toan' in n
    else:
        if any(o in n for o in ['mon toan', 'toan 12', 'hoa hoc', 'tieng anh', 'ngu van', 'sinh hoc', 'dia li', 'lich su']):
            return False
        return any(k in n for k in ['vat li', 'vat ly', 'mon li', 'mon ly', 'li 12', 'ly 12'])

def classify_exam(title: str, default_cat: str, default_sub: str):
    n = strip_accents(title)
    if any(k in n for k in ['giua ki 1', 'giua ky 1', 'giua hoc ki 1', 'giua hoc ky 1', 'giua hk1']):
        return 'lop-12', 'gk1'
    if any(k in n for k in ['giua ki 2', 'giua ky 2', 'giua hoc ki 2', 'giua hoc ky 2', 'giua hk2']):
        return 'lop-12', 'gk2'
    if any(k in n for k in ['cuoi ki 1', 'cuoi ky 1', 'cuoi hoc ki 1', 'hoc ki 1', 'hoc ky 1', 'hk1']):
        return 'lop-12', 'ck1'
    if any(k in n for k in ['cuoi ki 2', 'cuoi ky 2', 'cuoi hoc ki 2', 'hoc ki 2', 'hoc ky 2', 'hk2']):
        return 'lop-12', 'ck2'
    is_off = any(k in n for k in ['chinh thuc', 'minh hoa', 'ma 101', 'ma 102', 'ma 103', 'ma 104', 'ma 123']) and not any(k in n for k in ['thi thu', 'truong thpt', 'so gd', 'cum ', 'lien truong'])
    if is_off:
        return 'tot-nghiep', 'de-that'
    return default_cat, default_sub

def discover_lgh_article_urls(seeds, subject: str):
    """Mở rộng từ các trang danh mục (-c, -e) sang toàn bộ danh sách bài thi (-aXXXX.html)."""
    visited_lists = set()
    queue = list(seeds)
    article_map = {}  # url -> (title, dcat, dsub)

    while queue:
        u, dcat, dsub = queue.pop(0)
        if u in visited_lists:
            continue
        visited_lists.add(u)
        # Quét tối đa 4 trang phân trang cho mỗi danh mục -e
        max_pages = 4 if re.search(r'-e\d+\.html$', u) else 1
        for page in range(1, max_pages + 1):
            pu = u if page == 1 else f'{u}?page={page}'
            try:
                r = requests.get(pu, headers=HEADERS, timeout=14)
                if r.status_code != 200:
                    break
                s = BeautifulSoup(r.text, 'html.parser')
                new_on_page = 0
                for a in s.find_all('a', href=True):
                    h = a.get('href', '').strip()
                    t = re.sub(r'^\d+\.\s*', '', a.get_text(' ', strip=True))
                    if not h.endswith('.html') or len(t) < 12:
                        continue
                    if h.startswith('/'):
                        h = 'https://loigiaihay.com' + h
                    if 'loigiaihay.com/' not in h:
                        continue
                    # Theo tiếp các sub-list -eXXXX.html cùng môn (GK1, CK1, GK2, CK2...)
                    if re.search(r'-e\d+\.html$', h) and h not in visited_lists:
                        nh = strip_accents(h + ' ' + t)
                        if any(k in nh for k in ['de-thi', 'de-kiem-tra', 'de-tham-khao', 'de-minh-hoa']):
                            if (subject == 'math' and 'toan' in nh and '12' in nh or 'thpt' in nh and 'toan' in nh) or \
                               (subject == 'physics' and ('vat-li' in nh or 'mon-li' in nh) and ('12' in nh or 'thpt' in nh)):
                                if not any(bad in nh for bad in ['15-phut', 'lop-10', 'lop-11', '-10-', '-11-', 'sbt-', 'sgk-']):
                                    cat2, sub2 = classify_exam(t, dcat, dsub)
                                    queue.append((h, cat2, sub2))
                    # Thu thập bài đề thi -aXXXX.html
                    elif re.search(r'-a\d+\.html$', h):
                        if matches_subject(t, subject) and h not in article_map:
                            article_map[h] = (t, dcat, dsub)
                            new_on_page += 1
                if new_on_page == 0 and page > 1:
                    break
            except Exception:
                break
    return article_map

def content_fingerprint(questions) -> str:
    """Tạo vân tay nội dung từ 3 câu hỏi đầu tiên để chống trùng đề 100% dù khác tiêu đề."""
    parts = []
    for q in questions[:3]:
        txt = BeautifulSoup(q['question'], 'html.parser').get_text(' ', strip=True)
        txt = re.sub(r'\s+', '', strip_accents(txt))[:120]
        parts.append(txt)
    return hashlib.md5('|'.join(parts).encode('utf-8')).hexdigest()

def extract_subject(subject: str, out_root: str):
    seeds = MATH_SEEDS if subject == 'math' else PHYSICS_SEEDS
    print(f'\n========== EXTRACTING {subject.upper()} ==========')
    art_map = discover_lgh_article_urls(seeds, subject)
    print(f'Discovered {len(art_map)} candidate exam articles on LoiGiaiHay')

    sub_dir = os.path.join(out_root, subject)
    os.makedirs(sub_dir, exist_ok=True)

    # Trích xuất song song (tốc độ cao, lịch sự 6 luồng)
    parsed_list = []
    def worker(item):
        u, (t, dcat, dsub) = item
        res = parse_loigiaihay_exam(u)
        if not res:
            return None
        res['dcat'] = dcat
        res['dsub'] = dsub
        return res

    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(worker, it) for it in art_map.items()]
        for f in as_completed(futs):
            r = f.result()
            if r:
                parsed_list.append(r)

    print(f'Successfully parsed with full questions & answers: {len(parsed_list)} exams')

    # Sắp xếp ưu tiên năm mới nhất + số câu nhiều nhất + chống trùng 2 lớp (Title + Content MD5)
    parsed_list.sort(key=lambda x: (-detect_year(x['title'], x['sourceUrl']), -len(x['questions']), x['title']))

    seen_fp = set()
    seen_title = set()
    index_items = []
    dup_count = 0

    for item in parsed_list:
        y = detect_year(item['title'], item['sourceUrl'])
        if y not in (2024, 2025, 2026):
            continue
        cat, sub = classify_exam(item['title'], item['dcat'], item['dsub'])
        fp = content_fingerprint(item['questions'])
        nt = re.sub(r'[^a-z0-9]+', '', strip_accents(item['title']))
        if fp in seen_fp or nt in seen_title:
            dup_count += 1
            continue
        seen_fp.add(fp)
        seen_title.add(nt)

        exam_id = f'{subject[:1]}e_{len(index_items) + 1:03d}'
        prov, reg = ('Bộ GD&ĐT', 'bo-gd') if sub == 'de-that' else detect_province(item['title'])
        mcq_c = sum(1 for q in item['questions'] if q['qType'] == 'mcq')
        tf_c = sum(1 for q in item['questions'] if q['qType'] == 'tf')
        sa_c = sum(1 for q in item['questions'] if q['qType'] == 'short')
        cur = '2018' if (tf_c > 0 or sa_c > 0 or y >= 2025) else '2006'
        time_limit = 90 if (subject == 'math' and (cat == 'tot-nghiep' or len(item['questions']) >= 20)) else (50 if subject == 'physics' else 60)

        exam_payload = {
            'id': exam_id,
            'title': item['title'],
            'subject': 'Toán học 12' if subject == 'math' else 'Vật lí 12',
            'category': cat,
            'subCategory': sub,
            'year': y,
            'curriculum': cur,
            'province': prov,
            'region': reg,
            'source': item['source'],
            'sourceUrl': item['sourceUrl'],
            'timeLimit': time_limit,
            'questions': item['questions']
        }
        with open(os.path.join(sub_dir, f'{exam_id}.json'), 'w', encoding='utf-8') as f:
            json.dump(exam_payload, f, ensure_ascii=False, separators=(',', ':'))

        index_items.append({
            'id': exam_id,
            't': item['title'],
            'c': cat,
            's': sub,
            'y': y,
            'cur': cur,
            'p': prov,
            'r': reg,
            'so': 1 if (sub == 'de-that' or re.search(r'so\s*gd', strip_accents(item['title']))) else 0,
            'src': item['source'],
            'tl': time_limit,
            'n': len(item['questions']),
            'mcq': mcq_c,
            'tf': tf_c,
            'sa': sa_c
        })

    # Ghi file index JS siêu nhẹ cho web
    var_name = 'MATH_EXAMS_INDEX' if subject == 'math' else 'PHYSICS_EXAMS_INDEX'
    idx_path = os.path.join(out_root, f'{subject}-index.js')
    with open(idx_path, 'w', encoding='utf-8') as f:
        f.write(f'// Extracted by tools/exam_extractor.py — 100% interactive questions + answers + LaTeX\n')
        f.write(f'window.{var_name} = ')
        json.dump(index_items, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')

    print(f'SAVED {len(index_items)} unique interactive {subject} exams (removed {dup_count} duplicates)')
    by_sub = Counter((x['c'], x['s']) for x in index_items)
    for k in sorted(by_sub):
        print(f'  {k}: {by_sub[k]} exams')
    total_q = sum(x['n'] for x in index_items)
    print(f'Total extracted questions with verified answers: {total_q}')

def audit_output(out_root: str):
    """Kiểm kê & dò lỗi tự động toàn bộ đề đã trích xuất (ký tự lỗi, cân bằng LaTeX, đủ đáp án)."""
    print('\n========== QUALITY AUDIT REPORT ==========')
    bad_chars = re.compile(r'[\ue000-\uf8ff\ufffd]')
    # Kiểm tra sâu cả thẻ rác <html>/<body> và lặp tiền tố a) a)
    bad_html = re.compile(r'<(?:html|head|body)\b', re.I)
    for subject in ['math', 'physics']:
        sub_dir = os.path.join(out_root, subject)
        if not os.path.isdir(sub_dir):
            continue
        files = sorted(f for f in os.listdir(sub_dir) if f.endswith('.json'))
        total_q, broken_latex, missing_ans, bad_sym, bad_tag_cnt, has_explain = 0, 0, 0, 0, 0, 0
        for fn in files:
            with open(os.path.join(sub_dir, fn), 'r', encoding='utf-8') as f:
                data = json.load(f)
            for q in data['questions']:
                total_q += 1
                if q.get('explain'):
                    has_explain += 1
                texts = [q['question']]
                if q['qType'] == 'mcq':
                    texts.extend(q['options'])
                    if q.get('answer') not in (0, 1, 2, 3):
                        missing_ans += 1
                elif q['qType'] == 'tf':
                    for it in q.get('items', []):
                        texts.append(it['text'])
                        if not isinstance(it.get('answer'), bool):
                            missing_ans += 1
                elif q['qType'] == 'short':
                    if not str(q.get('answer', '')).strip():
                        missing_ans += 1
                joined = ' '.join(texts)
                if bad_chars.search(joined):
                    bad_sym += 1
                if bad_html.search(joined):
                    bad_tag_cnt += 1
                dollars = re.findall(r'(?<!\\)\$\$?', joined)
                if sum(1 for d in dollars if d == '$') % 2 != 0:
                    broken_latex += 1
        print(f'[{subject.upper()}] Exams: {len(files)} | Questions: {total_q} | With Explain: {has_explain} ({has_explain*100/(total_q or 1):.1f}%) | Missing Ans: {missing_ans} | Bad Symbols: {bad_sym} | Bad HTML: {bad_tag_cnt} | Unbalanced LaTeX: {broken_latex}')

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--subject', choices=['math', 'physics', 'all'], default='all')
    ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'exams'))
    ap.add_argument('--audit', action='store_true')
    args = ap.parse_args()
    if args.audit:
        audit_output(args.out)
    else:
        if args.subject in ('math', 'all'):
            extract_subject('math', args.out)
        if args.subject in ('physics', 'all'):
            extract_subject('physics', args.out)
        audit_output(args.out)
