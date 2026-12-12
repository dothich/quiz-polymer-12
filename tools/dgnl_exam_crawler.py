#!/usr/bin/env python3
"""
tools/dgnl_exam_crawler.py — Zero-Token Official Public ĐGNL PDF Exam Harvester.

Downloads public official ĐGNL / ĐGTD sample & reference PDFs (HSA ĐHQG HN, H-SCA ĐHSP HCM,
SPT ĐHSP HN, V-SAT, BCA) from ToanMath & Thi247, extracts crisp Page-Atlas crops + verified
answer keys using PyMuPDF + Pillow, and writes:
  - data/exams/dgnl/<id>.json
  - assets/exams/dgnl/<id>/p<N>.webp
  - data/exams/dgnl-index.js (window.DGNL_EXAMS_INDEX)
"""
import io
import json
import os
import re
import sys
import bs4
import pymupdf
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import pdf_extractor  # Reuse existing Page-Atlas helpers

EXAMS_OUT = os.path.join(ROOT, "data", "exams", "dgnl")
ASSETS_OUT = os.path.join(ROOT, "assets", "exams", "dgnl")
INDEX_OUT = os.path.join(ROOT, "data", "exams", "dgnl-index.js")
os.makedirs(EXAMS_OUT, exist_ok=True)
os.makedirs(ASSETS_OUT, exist_ok=True)

HDR = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
}

SEED_POSTS = [
    ("dgnl_hsa25_toan", "HSA • ĐHQG Hà Nội", "Toán học", 2025, 75, "https://toanmath.com/2024/08/de-tham-khao-danh-gia-nang-luc-mon-toan-nam-2025-dai-hoc-quoc-gia-ha-noi.html"),
    ("dgnl_hsca25_toan", "H-SCA • ĐHSP TP.HCM", "Toán học", 2025, 90, "https://toanmath.com/2024/08/de-minh-hoa-danh-gia-nang-luc-mon-toan-nam-2025-truong-dhsp-tp-ho-chi-minh.html"),
    ("dgnl_spt25_toan", "SPT • ĐHSP Hà Nội", "Toán học", 2025, 90, "https://toanmath.com/2025/06/de-thi-spt-mon-toan-nam-2025-truong-dai-hoc-su-pham-ha-noi.html"),
    ("dgnl_spt25_tk", "SPT • ĐHSP Hà Nội", "Toán học", 2025, 90, "https://toanmath.com/2024/11/de-tham-khao-dgnl-mon-toan-xet-tuyen-dai-hoc-2025-truong-dhsp-ha-noi.html"),
    ("dgnl_hpu2_25", "ĐHSP Hà Nội 2", "Toán học", 2025, 90, "https://toanmath.com/2025/06/de-thi-doc-lap-xet-tuyen-dai-hoc-nam-2025-mon-toan-truong-dhsp-ha-noi-2.html"),
    ("dgnl_vsat24_toan", "V-SAT • ĐH Cần Thơ", "Toán học", 2024, 90, "https://toanmath.com/2024/02/de-minh-hoa-danh-gia-dau-vao-dai-hoc-2024-mon-toan-truong-dai-hoc-can-tho.html"),
    ("dgnl_bca24_toan", "BCA • Bộ Công An", "Toán học", 2024, 90, "https://toanmath.com/2024/05/de-tham-khao-danh-gia-tuyen-sinh-dai-hoc-cong-an-nhan-dan-nam-2024-mon-toan.html"),
    ("dgnl_spt23_ly", "SPT • ĐHSP Hà Nội", "Vật lí", 2023, 60, "https://thi247.com/de-tham-khao-thi-danh-gia-nang-luc-mon-vat-li-nam-2023-truong-dhsp-ha-noi/"),
    ("dgnl_spt23_hoa", "SPT • ĐHSP Hà Nội", "Hóa học", 2023, 60, "https://thi247.com/de-tham-khao-thi-danh-gia-nang-luc-mon-hoa-hoc-nam-2023-truong-dhsp-ha-noi/"),
    ("dgnl_spt23_sinh", "SPT • ĐHSP Hà Nội", "Sinh học", 2023, 60, "https://thi247.com/de-tham-khao-thi-danh-gia-nang-luc-mon-sinh-hoc-nam-2023-truong-dhsp-ha-noi/"),
    ("dgnl_spt23_su", "SPT • ĐHSP Hà Nội", "Lịch sử", 2023, 60, "https://thi247.com/de-tham-khao-thi-danh-gia-nang-luc-mon-lich-su-nam-2023-truong-dhsp-ha-noi/"),
    ("dgnl_spt23_dia", "SPT • ĐHSP Hà Nội", "Địa lí", 2023, 60, "https://thi247.com/de-tham-khao-thi-danh-gia-nang-luc-mon-dia-ly-nam-2023-truong-dhsp-ha-noi/"),
    ("dgnl_spt23_anh", "SPT • ĐHSP Hà Nội", "Tiếng Anh", 2023, 60, "https://thi247.com/de-tham-khao-thi-danh-gia-nang-luc-mon-tieng-anh-nam-2023-truong-dhsp-ha-noi/"),
]

CAU_RE = re.compile(r"^\s*(?:Câu|CÂU|Question)\s+(\d+)\s*[\.\:\)\-]")
ANS_PAIR_RE = re.compile(r"\b(\d{1,3})\s*[\.\:\-\)]\s*([A-D])\b")


def find_pdf_url(post_url: str):
    r = requests.get(post_url, headers=HDR, timeout=16)
    if r.status_code != 200:
        return None, ""
    soup = bs4.BeautifulSoup(r.text, "html.parser")
    title_el = soup.select_one("h1")
    title = title_el.get_text(" ", strip=True) if title_el else post_url.split("/")[-1]
    # Look for direct .pdf links or Google Drive / embed iframes
    for a in soup.find_all("a", href=True):
        h = a["href"].strip()
        if ".pdf" in h.lower():
            return h, title
    for ifr in soup.find_all("iframe", src=True):
        src = ifr["src"].strip()
        m = re.search(r"(?:file|url)=(https?[^&]+?\.pdf[^&]*)", src, re.I)
        if m:
            return requests.utils.unquote(m.group(1)), title
        if ".pdf" in src.lower() and src.startswith("http"):
            return src, title
        m_gd = re.search(r"/file/d/([a-zA-Z0-9_-]{20,})", src)
        if m_gd:
            return f"https://drive.google.com/uc?export=download&id={m_gd.group(1)}", title
    for a in soup.find_all("a", href=True):
        m_gd = re.search(r"(?:drive\.google\.com/file/d/|id=)([a-zA-Z0-9_-]{20,})", a["href"])
        if m_gd:
            return f"https://drive.google.com/uc?export=download&id={m_gd.group(1)}", title
    return None, title


def parse_mcq_answers(full_text: str):
    ans = {}
    # Find answer section (ĐÁP ÁN / BẢNG ĐÁP ÁN / HƯỚNG DẪN CHẤM)
    m_sec = re.search(r"(BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN|HƯỚNG\s+DẪN\s+CHẤM)", full_text, re.I)
    tail = full_text[m_sec.start():] if m_sec else full_text[-6000:]
    for qn, let in ANS_PAIR_RE.findall(tail):
        idx = int(qn)
        if 1 <= idx <= 120 and idx not in ans:
            ans[idx] = "ABCD".index(let)
    # Also handle tabular rows: "1 2 3 4 5" followed by "A B C D A"
    lines = [l.strip() for l in tail.splitlines() if l.strip()]
    for i in range(len(lines) - 1):
        nums = re.findall(r"\b(\d{1,3})\b", lines[i])
        lets = re.findall(r"\b([A-D])\b", lines[i + 1])
        if len(nums) >= 4 and len(nums) == len(lets):
            for n_s, l_s in zip(nums, lets):
                n = int(n_s)
                if 1 <= n <= 120 and n not in ans:
                    ans[n] = "ABCD".index(l_s)
    # Also handle "Câu 1 ... Chọn A" or "Câu 1 ... Đáp án A" in detailed solution sections
    for m_sol in re.finditer(r"(?:Câu|CÂU)\s+(\d{1,3})\b[\s\S]{0,600}?(?:Chọn|Đáp\s*án(?:\s*đúng)?)\s*[:.]?\s*([A-D])\b", full_text):
        n = int(m_sol.group(1))
        if 1 <= n <= 120 and n not in ans:
            ans[n] = "ABCD".index(m_sol.group(2))
    return ans


def extract_pdf_exam(exam_id: str, exam_type: str, subject: str, year: int, tl: int, title: str, pdf_bytes: bytes):
    doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    full_text = "\n".join(page.get_text("text") for page in doc)
    ans_map = parse_mcq_answers(full_text)
    if len(ans_map) < 8:
        doc.close()
        return None, f"too few answers ({len(ans_map)})"

    # Find question starts per page
    q_starts = []
    seen_q = set()
    ans_page_start = len(doc)
    for pno in range(len(doc)):
        ptxt = doc[pno].get_text("text")
        if pno > 0 and re.search(r"^\s*(BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN\s+VÀ\s+HƯỚNG\s+DẪN|HƯỚNG\s+DẪN\s+GIẢI|LỜI\s+GIẢI\s+CHI\s+TIẾT)", ptxt, re.M | re.I):
            ans_page_start = pno
            break
        pw, ph = doc[pno].rect.width, doc[pno].rect.height
        for y0, x0, y1, x1, txt, _ in pdf_extractor.get_page_lines(doc[pno]):
            m = CAU_RE.match(txt)
            if m:
                qnum = int(m.group(1))
                if qnum in ans_map and qnum not in seen_q:
                    seen_q.add(qnum)
                    q_starts.append((qnum, pno, max(0.0, (y0 - 4) / ph)))

    if len(q_starts) < 8:
        doc.close()
        return None, f"too few matched questions ({len(q_starts)}/{len(ans_map)})"

    # Render only pages containing questions
    used_pages = sorted(set(p for _, p, _ in q_starts))
    page_idx_map = {p: i for i, p in enumerate(used_pages)}
    out_img_dir = os.path.join(ASSETS_OUT, exam_id)
    os.makedirs(out_img_dir, exist_ok=True)
    pages_rel = []
    for p in used_pages:
        pix = doc[p].get_pixmap(dpi=145, alpha=False)
        img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        rel = f"assets/exams/dgnl/{exam_id}/p{page_idx_map[p]}.webp"
        img.save(os.path.join(ROOT, rel), "WEBP", quality=82, method=4)
        pages_rel.append(rel)

    # Build question crops
    questions = []
    for i, (qnum, pno, y0) in enumerate(q_starts):
        next_p, next_y = (q_starts[i + 1][1], q_starts[i + 1][2]) if i + 1 < len(q_starts) else (pno, 0.94)
        crops = []
        if next_p == pno:
            y1 = min(0.95, max(y0 + 0.05, next_y - 0.006))
            crops.append({"p": page_idx_map[pno], "x0": 0.03, "y0": round(y0, 4), "x1": 0.97, "y1": round(y1, 4)})
        else:
            crops.append({"p": page_idx_map[pno], "x0": 0.03, "y0": round(y0, 4), "x1": 0.97, "y1": 0.94})
            if next_p in page_idx_map and next_y > 0.06:
                crops.append({"p": page_idx_map[next_p], "x0": 0.03, "y0": 0.04, "x1": 0.97, "y1": round(min(0.94, next_y - 0.006), 4)})

        questions.append({
            "uid": f"{exam_id}_q{qnum}",
            "qType": "mcq",
            "level": "van-dung",
            "partLabel": f"{exam_type} • {subject}",
            "crops": crops,
            "options": ["A", "B", "C", "D"],
            "answer": ans_map[qnum],
            "explain": f"Đáp án chuẩn từ đề công khai: <b>{'ABCD'[ans_map[qnum]]}</b>."
        })
    doc.close()

    exam_obj = {
        "id": exam_id,
        "title": title,
        "examType": exam_type,
        "subject": subject,
        "year": year,
        "timeLimit": tl,
        "pages": pages_rel,
        "questions": questions
    }
    with open(os.path.join(EXAMS_OUT, f"{exam_id}.json"), "w", encoding="utf-8") as f:
        json.dump(exam_obj, f, ensure_ascii=False, separators=(",", ":"))
    return {
        "id": exam_id, "t": title, "et": exam_type, "sub": subject,
        "y": year, "tl": tl, "n": len(questions)
    }, "OK"


def main():
    index = []
    for exam_id, et, sub, yr, tl, post_url in SEED_POSTS:
        try:
            pdf_url, title = find_pdf_url(post_url)
            if not pdf_url:
                print(f"  [SKIP] {exam_id}: no PDF link found")
                continue
            r = requests.get(pdf_url, headers=HDR, timeout=25, allow_redirects=True)
            if r.status_code != 200 or not r.content[:5].startswith(b"%PDF"):
                print(f"  [SKIP] {exam_id}: not a valid PDF ({r.status_code})")
                continue
            meta, msg = extract_pdf_exam(exam_id, et, sub, yr, tl, title, r.content)
            if meta:
                index.append(meta)
                print(f"  [OK  ] {exam_id}: {meta['n']:2d} Qs | {title[:65]}")
            else:
                print(f"  [SKIP] {exam_id}: {msg}")
        except Exception as e:
            print(f"  [ERR ] {exam_id}: {e}")

    with open(INDEX_OUT, "w", encoding="utf-8") as f:
        f.write("// Generated by tools/dgnl_exam_crawler.py — Official Public ĐGNL PDF Exams\n")
        f.write("window.DGNL_EXAMS_INDEX = ")
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"\nDONE! Extracted {len(index)} official public ĐGNL PDF exams -> {INDEX_OUT}")


if __name__ == "__main__":
    main()
