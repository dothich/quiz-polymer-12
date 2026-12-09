# Bộ công cụ Kho Đề Chuẩn Bộ GD&ĐT — 100% Độc Lập (0 Tốn Token AI)

Công cụ chạy hoàn toàn cục bộ trên máy Windows bằng Python (`uv`), tự động trích xuất đề thi **Toán 12 • Vật lí 12 • Hóa học 12 • Tiếng Anh 12** từ file `.pdf`, `.docx` (kể cả **bộ tổng hợp 10–50 đề**) hoặc trực tiếp từ **link Web / Google Drive**, đảm bảo:

- **100% chuẩn ma trận Bộ GD&ĐT** (Toán `12–4–6` / `50 TN`; Vật lí & Hóa học `18–4–6` / `40 TN`; Tiếng Anh `40 TN` CT 2018 / `50 TN` CT 2006 kèm cắt tự động bài đọc `passageCrops`).
- **0 lỗi ký tự toán/vật lí/hóa học** (kỹ thuật Page-Atlas WebP 4 mức xám siêu nhẹ ~40 KB/trang, giữ nguyên 100% phân số, căn thức, đồ thị, hình vẽ).
- **Tự đọc & kiểm chứng 100% đáp án** (hỗ trợ >14 định dạng bảng đáp án & đáp án gom cuối bộ đề), tự động khử màu đỏ về đen đồng nhất pixel nếu bản Word tô đỏ chữ cái đáp án.
- **Chống trùng đề tuyệt đối** theo mã băm MD5 chuỗi đáp án + tiêu đề chuẩn hóa.
- **Tự đồng bộ chỉ mục (`math/physics/chemistry/english-index.js`), KPI `index.html` và kiểm toán 0 lỗi**.

---

## Cách 1: Bấm đúp chạy menu tiếng Việt (Nhanh nhất)

Mở thư mục `tools/` và bấm đúp vào **[ExamTool.bat](./ExamTool.bat)** — không cần nhớ câu lệnh.

## Cách 2: Chạy trực tiếp 1 dòng lệnh (PowerShell / Terminal)

```powershell
# 1. Xem thống kê kho đề hiện tại
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py stats

# 2. Tạo cây thư mục kéo-thả rồi nhập toàn bộ file PDF/DOCX trong tools/inbox/
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py init-inbox
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py import --inbox

# 3. Nhập 1 file PDF/DOCX bất kỳ (đề lẻ hoặc bộ 30 đề) hoặc cả 1 thư mục
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py import --subject physics --sub gk2 --input "D:\Downloads\Bo_De_GK2.docx"

# 4. Nhập trực tiếp từ 1 đường link Web (ToanMath, VNDeThi, Thi247, ThuVienHocLieu, LoiGiaiHay, Drive...)
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py url --subject physics --sub gk2 --url "https://..."

# 5. Tự động quét web đa nguồn bổ sung các mục chưa đủ chỉ tiêu (0 tốn token AI)
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py crawl --subject physics --sub gk2 --pages 6

# 6. Kiểm toán 100% kho đề, đồng bộ index + KPI web và dọn ảnh thừa
uv run --with requests --with beautifulsoup4 --with pymupdf --with pillow python tools/exam_cli.py audit --fix
```

## Cấu trúc thư mục kéo-thả (`tools/inbox/`)

```text
tools/inbox/
├── math/       (gk1, ck1, gk2, ck2, de-that, thi-thu)
├── physics/    (gk1, ck1, gk2, ck2, de-that, thi-thu)
├── chemistry/  (gk1, ck1, gk2, ck2, de-that, thi-thu)
└── english/    (gk1, ck1, gk2, ck2, de-that, thi-thu)
```

*(Các thư mục `tools/inbox/` và `tools/.cache/` đã được cấu hình trong `.gitignore` để không bao giờ làm nặng kho Git.)*
