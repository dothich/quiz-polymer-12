#!/usr/bin/env python3
"""
tools/dgnl_scraper.py — Zero-Token Multi-Threaded ĐGNL (V-ACT & HSA) Subject Harvester.

Harvests clean GDPT 2018 MCQ questions from khoahoc.vietjack.com for the 5 ĐGNL subjects
not yet in our 4-subject THPT bank:
  - vietnamese (Ngôn ngữ Tiếng Việt / Ngữ văn 12)
  - biology    (Khoa học — Sinh học 12)
  - history    (Khoa học — Lịch sử 12)
  - geography  (Khoa học — Địa lí 12)
  - civics     (Khoa học — Giáo dục Kinh tế & Pháp luật 12)

Outputs data/dgnl-subjects.js (window.DGNL_SUBJECTS_BANK).
"""
import concurrent.futures
import json
import os
import re
import time
import bs4
import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_FILE = os.path.join(ROOT, "data", "dgnl-subjects.js")

HDR = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept-Language": "vi-VN,vi;q=0.9,en;q=0.8",
}

SOURCES = {
    "vietnamese": {
        "name": "Tiếng Việt & Ngữ văn",
        "urls": ["https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-van?type=test&book=1"],
        "cap": 45,
    },
    "biology": {
        "name": "Sinh học",
        "urls": ["https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Sinh-hoc?type=test&book=1"],
        "cap": 45,
    },
    "history": {
        "name": "Lịch sử",
        "urls": ["https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Lich-su?type=test&book=1"],
        "cap": 45,
    },
    "geography": {
        "name": "Địa lí",
        "urls": ["https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-Dia-ly?type=test&book=1"],
        "cap": 45,
    },
    "civics": {
        "name": "Kinh tế & Pháp luật",
        "urls": ["https://khoahoc.vietjack.com/trac-nghiem/Lop-12/mon-giao-duc-kinh-te-va-phap-luat?type=test&book=1"],
        "cap": 45,
    },
}

NOISE_PREFIX_RE = re.compile(
    r"^(PHẦN\s+[IVX]+\.?\s*Câu trắc nghiệm[^.]*\.\s*Thí sinh[^.]*\.\s*Mỗi câu hỏi[^.]*\.\s*|Câu\s+\d+\s*[:.]\s*)",
    re.IGNORECASE,
)
OPT_PREFIX_RE = re.compile(r"^\s*[A-D]\s*[\.\):]\s*")
IMG_REF_RE = re.compile(r"(hình vẽ|hình bên|hình dưới|bảng sau|biểu đồ sau|atlat|sơ đồ sau|đoạn trích trên)", re.IGNORECASE)


def clean_text(el) -> str:
    if el.find(["img", "audio", "video", "table", "svg"]):
        return ""
    t = re.sub(r"\s+", " ", el.get_text(" ", strip=True)).strip()
    t = NOISE_PREFIX_RE.sub("", t).strip()
    t = NOISE_PREFIX_RE.sub("", t).strip()
    return t


def fetch_links(urls, cap):
    seen = set()
    out = []
    for u in urls:
        try:
            r = requests.get(u, headers=HDR, timeout=14)
            if r.status_code != 200:
                continue
            soup = bs4.BeautifulSoup(r.text, "html.parser")
            for a in soup.find_all("a", href=True):
                h = a["href"].strip()
                if "/thi-online/" not in h:
                    continue
                if not h.startswith("http"):
                    h = "https://khoahoc.vietjack.com" + h
                if h in seen:
                    continue
                title = a.get_text(" ", strip=True)
                if len(title) < 8:
                    continue
                seen.add(h)
                out.append((title, h))
        except Exception:
            continue
    return out[:cap]


def scrape_page(sub_key, title, url):
    qs = []
    try:
        r = requests.get(url, headers=HDR, timeout=14)
        if r.status_code != 200:
            return qs
        soup = bs4.BeautifulSoup(r.text, "html.parser")
        for item in soup.select(".quiz-answer-item"):
            q_el = item.select_one(".title-question")
            if not q_el:
                continue
            qtext = clean_text(q_el)
            if len(qtext) < 16 or len(qtext) > 380 or IMG_REF_RE.search(qtext):
                continue
            opt_els = item.select(".option-choices.js-answer")
            if len(opt_els) != 4:
                continue
            opts = []
            ans = -1
            bad = False
            for i, oel in enumerate(opt_els):
                if oel.get("data-answer") == "Y":
                    ans = i
                ot = OPT_PREFIX_RE.sub("", clean_text(oel.select_one(".option-content") or oel)).strip()
                if not ot or len(ot) > 240:
                    bad = True
                    break
                opts.append(ot)
            if bad or ans not in (0, 1, 2, 3):
                continue
            qs.append({
                "qType": "mcq",
                "level": "nhan-biet",
                "question": qtext,
                "options": opts,
                "answer": ans,
                "explain": f"Nguồn tổng hợp ĐGNL: {title}",
            })
    except Exception:
        pass
    return qs


def main():
    result = {}
    total_all = 0
    for key, cfg in SOURCES.items():
        t0 = time.time()
        links = fetch_links(cfg["urls"], cfg["cap"])
        raw = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
            futs = [ex.submit(scrape_page, key, t, u) for t, u in links]
            for fut in concurrent.futures.as_completed(futs):
                raw.extend(fut.result())
        seen = set()
        dedup = []
        for q in raw:
            norm = re.sub(r"\s+", " ", q["question"]).strip().lower()
            if norm in seen:
                continue
            seen.add(norm)
            q["id"] = f"dg_{key[:3]}_{len(dedup) + 1}"
            dedup.append(q)
        result[key] = dedup
        total_all += len(dedup)
        print(f"  [DGNL {key:10s}] pages={len(links):2d} -> clean_mcq={len(dedup):3d} ({time.time() - t0:.1f}s)")

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by tools/dgnl_scraper.py — 0-token ĐGNL Multi-Subject Bank\n")
        f.write("window.DGNL_SUBJECTS_BANK = ")
        json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"\nDONE! Total new ĐGNL questions: {total_all} -> {OUT_FILE} ({os.path.getsize(OUT_FILE)/1024:.1f} KB)")


if __name__ == "__main__":
    main()
