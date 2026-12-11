#!/usr/bin/env python3
"""
tools/theory_scraper.py — Zero-Token Multi-Threaded Pure-Theory & Grammar Harvester.

Harvests GDPT 2018 curriculum-aligned MCQ (and True/False where available) directly from
khoahoc.vietjack.com across:
  - Physics 12 (KNTT + CTST + Canh Dieu) -> Chapters 1..4 (Vật lí nhiệt, Khí lí tưởng, Từ trường, Hạt nhân)
  - English 12 (Global Success Units 1..10: Vocabulary, Grammar, Phonetics, Writing)
  - Chemistry 12 (KNTT + CTST) -> Chapters 1..6
  - Math 12 (KNTT) -> Chapters 1..4

Strictly filters out image-dependent questions, listening/audio questions, and heavy numerical
calculation problems; strips prefixes/Word-XML noise; deduplicates 100%; and merges seamlessly
with local mined questions + auto-generated formula quizzes into data/mined-theory.js.
"""
import concurrent.futures
import json
import os
import re
import sys
import time
import bs4
import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import theory_miner  # Reuse formula generator + local exam miner + chapter rules

DATA_DIR = os.path.join(ROOT, "data")
OUT_FILE = os.path.join(DATA_DIR, "mined-theory.js")

HDR = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
}

INDEX_SOURCES = {
    "physics": [
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Vat-ly?type=test&book=1",
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Vat-ly?type=test&book=2",
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Vat-ly?type=test&book=3",
    ],
    "english": [
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-tieng-anh?type=test&book=6",
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Tieng-Anh",
    ],
    "chemistry": [
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Hoa-hoc?type=test&book=1",
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Hoa-hoc?type=test&book=2",
    ],
    "math": [
        "https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Toan?type=test&book=1",
    ],
}

# Skip links that are listening, reading-only passages, or heavy calculation exercises
SKIP_URL_RE = re.compile(
    r"(listening|reading|de-kiem-tra-giua|de-thi-hoc-ki|cac-dang-bai-tap|van-dung-cao)",
    re.IGNORECASE,
)

# Noise header prefixes often pasted inside VietJack question titles
NOISE_PREFIX_RE = re.compile(
    r"^(PHẦN\s+[IVX]+\.?\s*Câu trắc nghiệm[^.]*\.\s*Thí sinh[^.]*\.\s*Mỗi câu hỏi[^.]*\.\s*|"
    r"Câu\s+\d+\s*[:.]\s*|Question\s+\d+\s*[:.]\s*|"
    r"Choose the correct answer\.?\s*|Mark the letter [A-D][^.]*\.\s*)",
    re.IGNORECASE,
)

OPT_PREFIX_RE = re.compile(r"^\s*[A-D]\s*[\.\):]\s*")

# Heavy calculation / visual-dependent exclusion for STEM theory
STEM_CALC_EXCLUDE_RE = re.compile(
    r"(hình vẽ|hình bên|hình dưới|đồ thị như hình|bảng sau|bảng biến thiên|sơ đồ sau|"
    r"tính giá trị|bằng bao nhiêu|tính khối lượng|tính thể tích|tính diện tích|tính nồng độ|"
    r"tính nhiệt lượng|tính công|tính áp suất|tính cường độ|tính độ lớn|tính suất điện động|"
    r"gam\b|kg\b|mol\b|ml\b|lít\b|cm3|m3|km/h|m/s|triệu đồng|tỉ đồng|"
    r"đốt cháy hoàn toàn|hòa tan hoàn toàn|một xi lanh|một bình kín chứa|một quả bóng|"
    r"một khung dây.*cm|một đoạn dây.*cm|một lượng khí.*lít|một vật khối lượng \d)",
    re.IGNORECASE,
)

ENG_EXCLUDE_RE = re.compile(
    r"(listen|audio|recording|speaker|passage|paragraph|according to the text|the word.*in paragraph|what is the main idea)",
    re.IGNORECASE,
)


def clean_html_text(el) -> str:
    # Reject if contains images, audio, or complex tables
    if el.find(["img", "audio", "video", "table", "svg"]):
        return ""
    txt = el.get_text(" ", strip=True)
    txt = re.sub(r"\s+", " ", txt).strip()
    txt = NOISE_PREFIX_RE.sub("", txt).strip()
    # Second pass in case both "PHẦN I..." and "Câu 1:" appeared
    txt = NOISE_PREFIX_RE.sub("", txt).strip()
    return txt


def classify_english_unit(url: str, title: str, qtext: str) -> str:
    s = f"{url} {title}".lower()
    m = re.search(r"unit[- ]?(\d+)", s)
    if m:
        u = int(m.group(1))
        if 1 <= u <= 3:
            return "en_v1"
        if 4 <= u <= 6:
            return "en_v2"
        if 7 <= u <= 10:
            return "en_v3"
    if re.search(r"phonetic|pronunc|stress|phát âm|trọng âm|underlined|differs", f"{s} {qtext.lower()}"):
        return "en_v4"
    return "en_v4"


def fetch_quiz_links(sub: str):
    seen_urls = set()
    links = []
    for idx_url in INDEX_SOURCES[sub]:
        try:
            r = requests.get(idx_url, headers=HDR, timeout=14)
            if r.status_code != 200:
                continue
            soup = bs4.BeautifulSoup(r.text, "html.parser")
            for a in soup.find_all("a", href=True):
                h = a["href"].strip()
                if "/thi-online/" not in h:
                    continue
                if not h.startswith("http"):
                    h = "https://khoahoc.vietjack.com" + h
                if h in seen_urls or SKIP_URL_RE.search(h):
                    continue
                title = a.get_text(" ", strip=True)
                if len(title) < 8:
                    continue
                # For physics/chem/math, prefer GDPT 2018 or general theory links
                seen_urls.add(h)
                links.append((title, h))
        except Exception:
            continue
    # Cap per subject to keep scraping fast (~15-25s total) while harvesting hundreds of clean Qs
    cap = {"physics": 110, "english": 90, "chemistry": 80, "math": 55}.get(sub, 60)
    return links[:cap]


def scrape_one_page(sub: str, title: str, url: str):
    out = []
    try:
        r = requests.get(url, headers=HDR, timeout=14)
        if r.status_code != 200:
            return out
        soup = bs4.BeautifulSoup(r.text, "html.parser")
        for item in soup.select(".quiz-answer-item"):
            q_el = item.select_one(".title-question")
            if not q_el:
                continue
            qtext = clean_html_text(q_el)
            if len(qtext) < 16 or len(qtext) > 360:
                continue
            opt_els = item.select(".option-choices.js-answer")
            if len(opt_els) != 4:
                continue
            opts = []
            ans_idx = -1
            bad_opt = False
            for idx, oel in enumerate(opt_els):
                if oel.get("data-answer") == "Y":
                    ans_idx = idx
                oc = oel.select_one(".option-content") or oel
                ot = clean_html_text(oc)
                ot = OPT_PREFIX_RE.sub("", ot).strip()
                if not ot or len(ot) > 220:
                    bad_opt = True
                    break
                opts.append(ot)
            if bad_opt or ans_idx not in (0, 1, 2, 3):
                continue

            if sub == "english":
                if ENG_EXCLUDE_RE.search(qtext):
                    continue
                # Must look like English question (contains ASCII words)
                if len(re.findall(r"[A-Za-z]{2,}", qtext)) < 3:
                    continue
                cid = classify_english_unit(url, title, qtext)
            else:
                if STEM_CALC_EXCLUDE_RE.search(qtext):
                    continue
                if len(re.findall(r"\b\d{2,}\b", qtext)) >= 3:
                    continue
                # Reject pure-number option sets (calculation questions)
                num_opts = sum(1 for o in opts if re.fullmatch(r"\s*-?\d+([.,]\d+)?\s*(°?[CKFJNWVAsmg%]+)?\s*", o))
                if num_opts >= 3:
                    continue
                full_t = f"{title} {qtext} {' '.join(opts)}"
                if not theory_miner.SUBJECT_GUARD_RE[sub].search(full_t):
                    continue
                cid = theory_miner.classify_chapter(sub, full_t)

            out.append({
                "chapter": cid,
                "level": "nhan-biet",
                "qType": "mcq",
                "question": qtext,
                "options": opts,
                "answer": ans_idx,
                "explain": f"Nguồn tổng hợp lý thuyết: {title}",
            })
    except Exception:
        pass
    return out


def scrape_subject(sub: str):
    links = fetch_quiz_links(sub)
    t0 = time.time()
    raw_qs = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        futs = [ex.submit(scrape_one_page, sub, title, url) for title, url in links]
        for fut in concurrent.futures.as_completed(futs):
            raw_qs.extend(fut.result())
    # Deduplicate
    seen = set()
    dedup = []
    for q in raw_qs:
        norm = theory_miner.clean_norm(q["question"])
        if not norm or norm in seen:
            continue
        seen.add(norm)
        q["id"] = f"vj_{sub[0]}_{len(dedup) + 1}"
        dedup.append(q)
    print(f"  [SCRAPE {sub:9s}] pages={len(links):3d} -> clean_theory_mcq={len(dedup):4d} ({time.time() - t0:.1f}s)")
    return dedup


def main():
    formula_map = {
        "math": ("math-formulas.js", "mf"),
        "physics": ("physics-formulas.js", "pf"),
        "chemistry": ("chem-formulas.js", "cf"),
    }
    result = {}

    for sub in ["physics", "english", "chemistry", "math"]:
        scraped = scrape_subject(sub)
        local_mcqs, local_tfs = ([], [])
        f_mcqs = []
        if sub in formula_map:
            local_mcqs, local_tfs = theory_miner.mine_subject(sub)
            f_file, f_pref = formula_map[sub]
            f_mcqs = theory_miner.build_formula_mcqs(sub, f_file, f_pref)

        # Merge Formula + Local Mined + Scraped with 100% deduplication
        seen = set()
        merged_mcq = []
        for q in (f_mcqs + local_mcqs + scraped):
            norm = theory_miner.clean_norm(q["question"])
            if not norm or norm in seen:
                continue
            seen.add(norm)
            merged_mcq.append(q)

        # Chapter distribution summary
        ch_dist = {}
        for q in merged_mcq:
            ch_dist[q["chapter"]] = ch_dist.get(q["chapter"], 0) + 1

        result[sub] = {"mcq": merged_mcq, "tf": local_tfs}
        print(f"  => MERGED {sub:9s}: MCQ={len(merged_mcq):4d} | TF={len(local_tfs):3d} | chapters={ch_dist}")

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by tools/theory_scraper.py + theory_miner.py — 0-token Pure Theory & Formula Bank\n")
        f.write("window.MINED_THEORY_BANK = ")
        json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    size_kb = os.path.getsize(OUT_FILE) / 1024
    print(f"\nDONE! Wrote {OUT_FILE} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
