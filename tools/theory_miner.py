#!/usr/bin/env python3
"""
tools/theory_miner.py — Zero-token Pure-Theory & Formula Question Miner.

1. Mines pure conceptual / formula MCQ & True/False questions from all KaTeX exams
   in data/exams/{math,physics,chemistry}/*.json (strictly filtering out heavy numerical
   calculation problems and image-dependent questions).
2. Auto-generates crisp "Hỏi Công Thức" 4-choice questions from data/*-formulas.js
   (with realistic distractors from the same subject).
3. Deduplicates, classifies by GDPT 2018 chapters, and writes data/mined-theory.js.
"""
import glob
import json
import os
import random
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXAMS_DIR = os.path.join(ROOT, "data", "exams")
DATA_DIR = os.path.join(ROOT, "data")
OUT_FILE = os.path.join(DATA_DIR, "mined-theory.js")

# Patterns that strongly indicate a heavy calculation / word problem (EXCLUDE)
CALC_EXCLUDE_RE = re.compile(
    r"(tính giá trị|bằng bao nhiêu|tìm giá trị của|có giá trị bằng|tính thể tích|tính diện tích|"
    r"tính khối lượng|tính nồng độ|tính nhiệt lượng|tính công|tính áp suất|tính vận tốc|tính chu kì|"
    r"tính bước sóng|tính năng lượng|tính cường độ|tính suất điện động|tính độ lớn|"
    r"gam\b|kg\b|mol\b|ml\b|lít\b|cm\^?3|m\^?3|km/h|m/s|triệu đồng|tỉ đồng|tỷ đồng|"
    r"hình vẽ|đồ thị như hình|bảng biến thiên sau|bảng sau|hình bên|hình dưới|"
    r"hỏi sau bao lâu|một vật|một học sinh|một lớp|một xưởng|một chiếc|một người|một bình|một xi lanh|"
    r"đốt cháy hoàn toàn|hòa tan hoàn toàn|cho \d|biết rằng.*\d+)",
    re.IGNORECASE,
)

# Patterns that strongly indicate pure theory / formula / concept / property (KEEP)
THEORY_INCLUDE_RE = re.compile(
    r"(khẳng định nào|mệnh đề nào|phát biểu nào|công thức nào|biểu thức nào|định nghĩa|"
    r"tính chất|đặc trưng|nguyên hàm của|đạo hàm của|tiệm cận|cực trị|đồng biến|nghịch biến|"
    r"vectơ pháp tuyến|vectơ chỉ phương|tâm và bán kính|phương sai|độ lệch chuẩn|khoảng biến thiên|"
    r"tứ phân vị|xác suất có điều kiện|không đổi|đẳng nhiệt|đẳng áp|đẳng tích|"
    r"nội năng|nhiệt dung riêng|nhiệt nóng chảy|nhiệt hóa hơi|thang nhiệt độ|từ thông|cảm ứng từ|"
    r"lực từ|suất điện động cảm ứng|hạt nhân|đồng vị|phóng xạ|phân hạch|nhiệt hạch|độ hụt khối|"
    r"ester|chất béo|triolein|tristearin|glucose|fructose|saccharose|tinh bột|cellulose|"
    r"amine|aniline|amino acid|peptide|protein|biuret|polymer|monomer|trùng hợp|trùng ngưng|"
    r"pin điện|điện phân|anode|cathode|ăn mòn|kim loại|tính khử|tính oxi hóa|"
    r"đơn vị đo|đơn vị của|thuộc loại|là chất|có tên gọi|có công thức|dùng để|phản ứng nào)",
    re.IGNORECASE,
)

CHAPTER_RULES = {
    "math": [
        ("m_c1", "Chương 1: Đạo Hàm & Khảo Sát Hàm Số", r"đạo hàm|đồng biến|nghịch biến|cực trị|cực đại|cực tiểu|tiệm cận|gtln|gtnn|giá trị lớn nhất|giá trị nhỏ nhất|đồ thị"),
        ("m_c2", "Chương 2: Vectơ & Hệ Tọa Độ Oxyz", r"vectơ|oxyz|pháp tuyến|chỉ phương|mặt phẳng|đường thẳng|mặt cầu|tọa độ|tích vô hướng|tích có hướng"),
        ("m_c3", "Chương 3: Nguyên Hàm & Tích Phân", r"nguyên hàm|tích phân|f\(x\)|\\int"),
        ("m_c4", "Chương 4: Thống Kê & Xác Suất Có Điều Kiện", r"thống kê|tứ phân vị|phương sai|độ lệch chuẩn|khoảng biến thiên|xác suất|bayes|biến cố|mẫu số liệu"),
    ],
    "physics": [
        ("p_c1", "Chương 1: Vật Lí Nhiệt", r"nhiệt|nội năng|nóng chảy|hóa hơi|thang nhiệt|kelvin|celsius|chuyển thể|cấu trúc chất"),
        ("p_c2", "Chương 2: Khí Lí Tưởng", r"khí|boyle|charles|đẳng nhiệt|đẳng áp|đẳng tích|áp suất|boltzmann|động năng phân tử|phương trình trạng thái"),
        ("p_c3", "Chương 3: Từ Trường & Cảm Ứng Điện Từ", r"từ trường|cảm ứng từ|từ thông|lực từ|lorentz|faraday|lenz|xoay chiều|sóng điện từ|máy biến áp"),
        ("p_c4", "Chương 4: Vật Lí Hạt Nhân", r"hạt nhân|proton|neutron|nucleon|đồng vị|độ hụt khối|năng lượng liên kết|phóng xạ|chu kì bán rã|phân hạch|nhiệt hạch"),
    ],
    "chemistry": [
        ("c_c1", "Chương 1: Ester – Lipid & Xà Phòng", r"ester|lipid|chất béo|xà phòng|triolein|tristearin|tripalmitin|acid béo|giặt rửa"),
        ("c_c2", "Chương 2: Carbohydrate", r"carbohydrate|glucose|fructose|saccharose|maltose|tinh bột|cellulose|amylose|tráng bạc"),
        ("c_c3", "Chương 3: Amine – Amino Acid – Protein", r"amine|aniline|amino acid|glycine|alanine|lysine|glutamic|peptide|protein|biuret|enzyme"),
        ("c_c4", "Chương 4: Polymer & Vật Liệu Polymer", r"polymer|monomer|trùng hợp|trùng ngưng|chất dẻo|tơ|cao su|composite|keo dán|nylon|pvc"),
        ("c_c5", "Chương 5 & 6: Pin Điện, Điện Phân & Kim Loại", r"pin|điện cực|điện phân|anode|cathode|kim loại|ăn mòn|hợp kim|nhiệt luyện|thủy luyện|dãy điện hóa"),
    ],
}


def clean_norm(text: str) -> str:
    t = re.sub(r"<[^>]+>", " ", text or "")
    t = re.sub(r"\s+", " ", t).strip().lower()
    return t


def is_pure_theory_mcq(q: dict) -> bool:
    if q.get("qType") != "mcq":
        return False
    if q.get("crops") or q.get("image"):
        return False
    qtext = (q.get("question") or "").strip()
    opts = q.get("options") or []
    if len(qtext) < 18 or len(qtext) > 360 or len(opts) != 4:
        return False
    if q.get("answer") not in (0, 1, 2, 3):
        return False
    if any(not str(o).strip() for o in opts):
        return False
    if "<img" in qtext.lower() or "<table" in qtext.lower():
        return False
    if CALC_EXCLUDE_RE.search(qtext):
        return False
    # Reject if >3 multi-digit numbers appear in prompt (likely numerical problem)
    if len(re.findall(r"\b\d{2,}\b", qtext)) >= 3:
        return False
    # Keep if it matches theory keywords OR all options are conceptual/formulaic (not plain numbers)
    num_opts = sum(1 for o in opts if re.fullmatch(r"\s*\$?-?\d+([.,]\d+)?\$?\s*", str(o)))
    if num_opts >= 3 and not THEORY_INCLUDE_RE.search(qtext):
        return False
    return bool(THEORY_INCLUDE_RE.search(qtext))


def is_pure_theory_tf(q: dict) -> bool:
    if q.get("qType") != "tf":
        return False
    if q.get("crops") or q.get("image"):
        return False
    qtext = (q.get("question") or "").strip()
    items = q.get("items") or []
    if len(qtext) < 15 or len(qtext) > 340 or len(items) != 4:
        return False
    if "<img" in qtext.lower() or "<table" in qtext.lower():
        return False
    if CALC_EXCLUDE_RE.search(qtext):
        return False
    all_text = qtext + " " + " ".join(str(it.get("text", "")) for it in items)
    if len(re.findall(r"\b\d{2,}\b", all_text)) >= 5:
        return False
    return bool(THEORY_INCLUDE_RE.search(all_text))


def classify_chapter(sub: str, text: str) -> str:
    rules = CHAPTER_RULES.get(sub, [])
    low = text.lower()
    for cid, _, pat in rules:
        if re.search(pat, low):
            return cid
    return rules[0][0] if rules else f"{sub}_c1"


def parse_formulas_js(js_path: str):
    if not os.path.exists(js_path):
        return []
    raw = open(js_path, encoding="utf-8").read()
    # Extract { name: '...', latex: '...' } pairs safely
    items = []
    sec_title = "Công thức trọng tâm"
    for line in raw.splitlines():
        m_sec = re.search(r"title:\s*['\"]([^'\"]+)['\"]", line)
        if m_sec:
            sec_title = m_sec.group(1)
        m_item = re.search(r"name:\s*['\"]([^'\"]+)['\"].*?latex:\s*['\"]([^'\"]+)['\"]", line)
        if m_item:
            name = m_item.group(1).strip()
            latex = m_item.group(2).replace("\\\\", "\\").strip()
            if len(name) >= 5 and len(latex) >= 4:
                items.append((sec_title, name, latex))
    return items


def build_formula_mcqs(sub: str, js_filename: str, prefix: str):
    items = parse_formulas_js(os.path.join(DATA_DIR, js_filename))
    if len(items) < 4:
        return []
    rng = random.Random(42)
    out = []
    all_latex = [it[2] for it in items]
    for idx, (sec, name, latex) in enumerate(items):
        distractors = [x for x in all_latex if x != latex]
        if len(distractors) < 3:
            continue
        picked = rng.sample(distractors, 3)
        opts_raw = [latex] + picked
        rng.shuffle(opts_raw)
        ans = opts_raw.index(latex)
        opts = [f"${o}$" for o in opts_raw]
        cid = classify_chapter(sub, f"{sec} {name}")
        out.append({
            "id": f"{prefix}_f{idx + 1}",
            "chapter": cid,
            "level": "nhan-biet",
            "qType": "mcq",
            "question": f"<b>[Hỏi Công thức]</b> Công thức đúng cho <b>{name}</b> ({sec}) là:",
            "options": opts,
            "answer": ans,
            "explain": f"Công thức chuẩn cần ghi nhớ: $${latex}$$",
        })
    return out


SUBJECT_GUARD_RE = {
    "math": re.compile(r"hàm số|đạo hàm|nguyên hàm|tích phân|vectơ|oxyz|mặt phẳng|đường thẳng|mặt cầu|tiệm cận|cực trị|xác suất|thống kê|phương sai|tứ phân vị|đồng biến|nghịch biến|logarit|mũ", re.IGNORECASE),
    "physics": re.compile(r"nhiệt|nội năng|khí|áp suất|từ trường|cảm ứng từ|từ thông|lực từ|hạt nhân|phóng xạ|đồng vị|phân hạch|nhiệt hạch|điện từ|xoay chiều|kelvin|boyle|charles|lorentz|faraday|lenz", re.IGNORECASE),
    "chemistry": re.compile(r"ester|lipid|chất béo|xà phòng|giặt rửa|glucose|fructose|saccharose|maltose|tinh bột|cellulose|amine|aniline|amino acid|peptide|protein|biuret|polymer|monomer|trùng hợp|trùng ngưng|pin điện|điện phân|anode|cathode|kim loại|ăn mòn|dãy điện hóa|hợp kim|carbo", re.IGNORECASE),
}

def mine_subject(sub: str):
    seen = set()
    mcqs = []
    tfs = []
    guard = SUBJECT_GUARD_RE[sub]
    for fp in sorted(glob.glob(os.path.join(EXAMS_DIR, sub, "*.json"))):
        try:
            data = json.load(open(fp, encoding="utf-8"))
        except Exception:
            continue
        src_title = data.get("title", "")
        for q in data.get("questions", []):
            norm = clean_norm(q.get("question", ""))
            if not norm or norm in seen:
                continue
            if is_pure_theory_mcq(q):
                full_t = q["question"] + " " + " ".join(q["options"])
                if not guard.search(full_t):
                    continue
                seen.add(norm)
                cid = classify_chapter(sub, full_t)
                mcqs.append({
                    "id": f"m_{sub[0]}_{len(mcqs) + 1}",
                    "chapter": cid,
                    "level": q.get("level") or "nhan-biet",
                    "qType": "mcq",
                    "question": q["question"],
                    "options": q["options"],
                    "answer": q["answer"],
                    "explain": q.get("explain") or f"Trích từ: {src_title}",
                })
            elif is_pure_theory_tf(q):
                all_t = q["question"] + " " + " ".join(it.get("text", "") for it in q["items"])
                if not guard.search(all_t):
                    continue
                seen.add(norm)
                cid = classify_chapter(sub, all_t)
                tfs.append({
                    "id": f"t_{sub[0]}_{len(tfs) + 1}",
                    "chapter": cid,
                    "level": q.get("level") or "thong-hieu",
                    "qType": "tf",
                    "question": q["question"],
                    "items": q["items"],
                    "explain": q.get("explain") or f"Trích từ: {src_title}",
                })
    return mcqs, tfs


def main():
    result = {}
    formula_map = {
        "math": ("math-formulas.js", "mf"),
        "physics": ("physics-formulas.js", "pf"),
        "chemistry": ("chem-formulas.js", "cf"),
    }
    for sub in ["math", "physics", "chemistry"]:
        mcqs, tfs = mine_subject(sub)
        f_file, f_pref = formula_map[sub]
        f_mcqs = build_formula_mcqs(sub, f_file, f_pref)
        all_mcqs = f_mcqs + mcqs
        result[sub] = {"mcq": all_mcqs, "tf": tfs}
        print(f"{sub:10s}: formula_mcq={len(f_mcqs):3d} | mined_mcq={len(mcqs):3d} | mined_tf={len(tfs):3d} | TOTAL={len(all_mcqs) + len(tfs):3d}")

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by tools/theory_miner.py — 0-token Pure Theory & Formula Bank\n")
        f.write("window.MINED_THEORY_BANK = ")
        json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"Wrote {OUT_FILE}")


if __name__ == "__main__":
    main()
