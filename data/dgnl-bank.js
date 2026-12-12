// ==================== ĐÁNH GIÁ NĂNG LỰC (ĐHQG HÀ NỘI HSA & ĐHQG TP.HCM V-ACT) ====================
window.DGNL_FORMULAS = [
  {
    title: 'Chiến thuật Tư duy Định lượng (Toán & Phân tích số liệu)',
    items: [
      { name: 'Tốc độ tăng trưởng tương đối (%)', latex: '\\Delta\\% = \\frac{\\text{Giá trị sau} - \\text{Giá trị trước}}{\\text{Giá trị trước}} \\times 100\\%' },
      { name: 'Xác suất biến cố có điều kiện (Bayes)', latex: 'P(A|B) = \\frac{P(A \\cap B)}{P(B)}' },
      { name: 'Mẹo đọc bảng biểu nhanh', html: 'Luôn kiểm tra <code>đơn vị trục tung</code> (nghìn, triệu, %) trước khi tính. Dùng ước lượng tròn số để loại nhanh 2–3 đáp án nhiễu.' }
    ]
  },
  {
    title: 'Chiến thuật Tư duy Logic & Suy luận (V-ACT & HSA)',
    items: [
      { name: 'Mệnh đề kéo theo & Phản đảo', latex: '(P \\Rightarrow Q) \\equiv (\\overline{Q} \\Rightarrow \\overline{P})' },
      { name: 'Quy luật De Morgan', latex: '\\overline{P \\land Q} \\equiv \\overline{P} \\lor \\overline{Q}, \\quad \\overline{P \\lor Q} \\equiv \\overline{P} \\land \\overline{Q}' },
      { name: 'Mẹo bài toán xếp chỗ / phân công', html: 'Vẽ nhanh bảng <code>1–2–3–4–5</code>, điền điều kiện cố định (cạnh nhau / đầu hàng) trước, rồi dùng phép loại trừ.' }
    ]
  },
  {
    title: 'Chiến thuật Tư duy Định tính (Ngôn ngữ & Đọc hiểu)',
    items: [
      { name: 'Tìm lỗi sai câu Tiếng Việt', html: 'Kiểm tra 4 bẫy kinh điển: <code>thiếu chủ ngữ</code> (do mở đầu bằng "Qua...", "Với..."), <code>dùng sai từ Hán–Việt</code>, <code>lặp từ/thừa từ</code>, <code>sai logic quy chiếu</code>.' },
      { name: 'Đọc hiểu đoạn văn dài', html: 'Đọc câu hỏi trước để khoanh <code>từ khóa định vị</code>, sau đó quét đúng đoạn chứa từ khóa thay vì đọc toàn bài từ đầu.' }
    ]
  }
];

window.DGNL_BANK = [
  {
    id: 'dgnl_u1',
    kicker: 'Phần 1 • ĐGNL',
    title: 'Tư duy Định lượng & Phân tích số liệu',
    desc: 'Suy luận Toán học, xác suất thực tế, tốc độ tăng trưởng, lãi suất kép và đọc hiểu bảng biểu chuẩn HSA / V-ACT.',
    mcq: [
      { id: 'dg1_1', level: 'thong-hieu', question: 'Một cửa hàng tăng giá một chiếc laptop thêm 20%, sau đó lại giảm 20% trên giá mới. So với giá ban đầu, giá cuối cùng thay đổi như thế nào?', options: ['Không đổi', 'Giảm 4%', 'Tăng 4%', 'Giảm 2%'], answer: 1, explain: 'Giá mới = $1 \\times 1{,}2 \\times 0{,}8 = 0{,}96$ giá ban đầu → giảm 4%.' },
      { id: 'dg1_2', level: 'thong-hieu', question: 'Một lớp có 40 học sinh, trong đó 25 bạn thích Toán, 22 bạn thích Lý và 5 bạn không thích cả hai môn. Hỏi có bao nhiêu bạn thích cả hai môn Toán và Lý?', options: ['10', '12', '15', '17'], answer: 1, explain: 'Số bạn thích ít nhất 1 môn là $40 - 5 = 35$. Theo nguyên lý bù trừ: $25 + 22 - 35 = 12$ bạn.' },
      { id: 'dg1_3', level: 'nhan-biet', question: 'Tìm số tiếp theo của dãy quy luật: $2,\\ 6,\\ 12,\\ 20,\\ 30,\\ ?$', options: ['38', '40', '42', '44'], answer: 2, explain: 'Hiệu liên tiếp là $4, 6, 8, 10, 12$ (hoặc $n(n+1)$: $1\\cdot2, 2\\cdot3, \\dots, 6\\cdot7 = 42$).' },
      { id: 'dg1_4', level: 'van-dung', question: 'Gieo đồng thời hai con xúc xắc cân đối. Xác suất để tổng số chấm xuất hiện trên hai mặt bằng 8 là', options: ['$\\dfrac{1}{6}$', '$\\dfrac{5}{36}$', '$\\dfrac{1}{9}$', '$\\dfrac{7}{36}$'], answer: 1, explain: 'Không gian mẫu có $36$ kết quả. Các cặp có tổng 8: $(2,6),(3,5),(4,4),(5,3),(6,2)$ gồm 5 cặp → $P = 5/36$.' },
      { id: 'dg1_5', level: 'thong-hieu', question: 'Doanh thu quý I của một công ty là 200 tỷ đồng, quý II đạt 250 tỷ đồng. Tốc độ tăng trưởng doanh thu quý II so với quý I là', options: ['20%', '25%', '50%', '80%'], answer: 1, explain: '$\\Delta\\% = \\frac{250 - 200}{200} \\times 100\\% = 25\\%$.' },
      { id: 'dg1_6', level: 'van-dung', question: 'Một bể nước có 2 vòi: vòi A chảy riêng đầy bể trong 4 giờ, vòi B chảy riêng đầy bể trong 6 giờ. Nếu mở đồng thời cả 2 vòi thì sau bao lâu bể đầy?', options: ['2 giờ 24 phút', '2 giờ 30 phút', '2 giờ 40 phút', '3 giờ'], answer: 0, explain: 'Trong 1 giờ cả 2 vòi chảy được $\\frac{1}{4} + \\frac{1}{6} = \\frac{5}{12}$ bể → thời gian đầy là $\\frac{12}{5} = 2{,}4$ giờ = 2 giờ 24 phút.' },
      { id: 'dg1_7', level: 'thong-hieu', question: 'Nếu $3^{x} = 5$ và $3^{y} = 2$ thì giá trị của $3^{2x - y}$ bằng', options: ['$\\dfrac{25}{2}$', '$\\dfrac{10}{2}$', '$23$', '$\\dfrac{5}{4}$'], answer: 0, explain: '$3^{2x - y} = \\frac{(3^x)^2}{3^y} = \\frac{5^2}{2} = \\frac{25}{2}$.' },
      { id: 'dg1_8', level: 'van-dung', question: 'Một người gửi tiết kiệm 100 triệu đồng với lãi suất kép 6%/năm. Sau 2 năm, tổng số tiền cả gốc lẫn lãi người đó nhận được là', options: ['112,00 triệu', '112,36 triệu', '112,60 triệu', '113,00 triệu'], answer: 1, explain: '$T = 100 \\times (1 + 0{,}06)^2 = 100 \\times 1{,}1236 = 112{,}36$ triệu đồng.' }
    ]
  },
  {
    id: 'dgnl_u2',
    kicker: 'Phần 2 • ĐGNL',
    title: 'Tư duy Logic & Suy luận Giải quyết vấn đề',
    desc: 'Mệnh đề logic, suy luận loại trừ, bài toán sắp xếp thứ tự và tư duy phản biện chuẩn ĐHQG TP.HCM (V-ACT).',
    mcq: [
      { id: 'dg2_1', level: 'thong-hieu', question: 'Cho mệnh đề đúng: "Nếu trời mưa thì đường ướt". Khẳng định nào sau đây CHẮC CHẮN ĐÚNG?', options: ['Nếu đường ướt thì trời mưa', 'Nếu trời không mưa thì đường không ướt', 'Nếu đường không ướt thì trời không mưa', 'Trời mưa hoặc đường không ướt'], answer: 2, explain: 'Mệnh đề phản đảo $\\overline{Q} \\Rightarrow \\overline{P}$ luôn tương đương logic với $P \\Rightarrow Q$.' },
      { id: 'dg2_2', level: 'thong-hieu', question: 'Năm bạn An, Bình, Chi, Dũng, Em xếp thành một hàng dọc. Biết An đứng trước Bình; Chi đứng ngay sau Dũng; Em đứng cuối hàng; Dũng đứng đầu hàng. Hỏi ai đứng ở vị trí thứ 3?', options: ['An', 'Bình', 'Chi', 'Dũng'], answer: 0, explain: 'Thứ tự: 1-Dũng, 2-Chi, 5-Em. Còn vị trí 3 và 4 cho An và Bình, vì An đứng trước Bình nên 3-An, 4-Bình.' },
      { id: 'dg2_3', level: 'van-dung', question: 'Trong 3 hộp kín có nhãn "Táo", "Cam", "Hỗn hợp" nhưng TẤT CẢ các nhãn đều dán SAI. Bạn chỉ được lấy 1 quả từ 1 hộp duy nhất để biết chính xác nhãn của cả 3 hộp. Bạn phải lấy từ hộp nào?', options: ['Hộp dán nhãn "Táo"', 'Hộp dán nhãn "Cam"', 'Hộp dán nhãn "Hỗn hợp"', 'Không thể xác định chỉ với 1 lần lấy'], answer: 2, explain: 'Vì hộp "Hỗn hợp" dán sai nên nó chỉ chứa toàn Táo hoặc toàn Cam. Lấy 1 quả từ đó biết ngay hộp này là gì, từ đó suy duy nhất 2 hộp còn lại.' },
      { id: 'dg2_4', level: 'thong-hieu', question: 'Phủ định của mệnh đề "Mọi học sinh lớp 12A đều thích học Toán" là', options: ['Mọi học sinh lớp 12A đều không thích học Toán', 'Có ít nhất một học sinh lớp 12A không thích học Toán', 'Không có học sinh lớp 12A nào thích học Toán', 'Chỉ có một học sinh lớp 12A thích học Toán'], answer: 1, explain: 'Phủ định của lượng từ "Mọi ($\\forall$)" là "Tồn tại ít nhất một ($\\exists$) ... không ...".' },
      { id: 'dg2_5', level: 'thong-hieu', question: 'Một gia đình có 4 anh chị em: Minh lớn hơn Nam, Lan nhỏ hơn Quân, Nam lớn hơn Quân. Ai là người nhỏ tuổi nhất?', options: ['Minh', 'Nam', 'Quân', 'Lan'], answer: 3, explain: 'Thứ tự tuổi giảm dần: Minh > Nam > Quân > Lan → Lan nhỏ tuổi nhất.' },
      { id: 'dg2_6', level: 'van-dung', question: 'Nếu tất cả A đều là B, và một số B là C, thì kết luận nào sau đây CHẮC CHẮN ĐÚNG?', options: ['Một số A là C', 'Tất cả C đều là B', 'Một số B là A', 'Không có A nào là C'], answer: 2, explain: 'Vì tất cả A nằm trong B (giả sử A khác rỗng), chắc chắn một số B là A. Không đủ dữ kiện kết luận quan hệ giữa A và C.' },
      { id: 'dg2_7', level: 'thong-hieu', question: 'Trong một phòng họp có 6 người ngồi quanh một bàn tròn. An ngồi đối diện Bình; Chi ngồi ngay bên phải An; Dũng ngồi đối diện Chi. Hỏi Dũng ngồi ở vị trí nào so với Bình?', options: ['Ngay bên trái Bình', 'Ngay bên phải Bình', 'Đối diện Bình', 'Cách Bình 2 ghế'], answer: 1, explain: 'Trên bàn tròn 6 ghế, đối diện của người ngay bên phải An (Chi) chính là người ngay bên phải của người đối diện An (Bình) → Dũng ngồi ngay bên phải Bình.' },
      { id: 'dg2_8', level: 'thong-hieu', question: 'Nếu câu "Không phải tất cả sinh viên đều biết bơi" là ĐÚNG, thì câu nào sau đây CHẮC CHẮN ĐÚNG?', options: ['Không có sinh viên nào biết bơi', 'Có ít nhất một sinh viên không biết bơi', 'Hầu hết sinh viên không biết bơi', 'Có ít nhất một sinh viên biết bơi'], answer: 1, explain: 'Phủ định của "Tất cả S là P" là "Có ít nhất một S không phải P".' },
      { id: 'dg2_9', level: 'van-dung', question: 'Một công ty có 4 nhân viên P, Q, R, S trực 4 ngày liên tiếp từ Thứ 2 đến Thứ 5 (mỗi người 1 ngày). Biết P không trực Thứ 2; Q trực ngay trước R; S trực Thứ 5. Hỏi ai trực Thứ 2?', options: ['P', 'Q', 'R', 'S'], answer: 1, explain: 'Thứ 5 là S. Còn Thứ 2, 3, 4 cho P, Q, R. Vì Q trực ngay trước R nên (Q, R) là (T2, T3) hoặc (T3, T4). Nếu (Q, R) = (T3, T4) thì P phải trực T2 (mâu thuẫn). Vậy Q trực Thứ 2, R trực Thứ 3, P trực Thứ 4.' },
      { id: 'dg2_10', level: 'thong-hieu', question: 'Cho bảng doanh số: Năm 2023 bán 400 sản phẩm, năm 2024 bán 500 sản phẩm, năm 2025 bán 600 sản phẩm. Nhận xét nào sau đây ĐÚNG về tốc độ tăng trưởng hằng năm?', options: ['Tốc độ tăng trưởng năm 2024 là 25%, năm 2025 là 20%', 'Tốc độ tăng trưởng cả hai năm đều là 25%', 'Tốc độ tăng trưởng năm 2025 cao hơn năm 2024', 'Tổng tăng trưởng từ 2023 đến 2025 là 45%'], answer: 0, explain: 'Năm 2024 tăng $(500-400)/400 = 25\\%$; năm 2025 tăng $(600-500)/500 = 20\\%$.' },
      { id: 'dg2_11', level: 'van-dung', question: 'Một cuộc khảo sát 200 học sinh cho thấy: 60% thích bóng đá, 50% thích cầu lông, và 20% thích cả hai môn. Hỏi có bao nhiêu học sinh KHÔNG thích môn nào trong hai môn trên?', options: ['10', '20', '30', '40'], answer: 1, explain: 'Tỉ lệ thích ít nhất 1 môn = $60\\% + 50\\% - 20\\% = 90\\%$. Vậy $10\\%$ không thích môn nào → $10\\% \\times 200 = 20$ học sinh.' },
      { id: 'dg2_12', level: 'thong-hieu', question: 'Tìm số còn thiếu trong dãy: $3,\\ 7,\\ 15,\\ 31,\\ 63,\\ ?$', options: ['125', '126', '127', '128'], answer: 2, explain: 'Quy luật: $u_{n+1} = 2u_n + 1$ (hoặc $2^n - 1$): $63 \\times 2 + 1 = 127$.' },
      { id: 'dg2_13', level: 'van-dung', question: 'Nếu hôm nay là Thứ Tư thì 100 ngày sau sẽ là thứ mấy trong tuần?', options: ['Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Chủ Nhật'], answer: 2, explain: '$100 = 14 \\times 7 + 2$ (dư 2 ngày). Thứ Tư cộng thêm 2 ngày là Thứ Sáu.' },
      { id: 'dg2_14', level: 'thong-hieu', question: 'Trong một giải đấu vòng tròn 1 lượt có 6 đội bóng (mỗi cặp đội gặp nhau đúng 1 lần). Tổng số trận đấu của cả giải là', options: ['12', '15', '18', '30'], answer: 1, explain: 'Số trận đấu = $C_6^2 = \\frac{6 \\times 5}{2} = 15$ trận.' },
      { id: 'dg2_15', level: 'van-dung', question: 'Biết mệnh đề "Nếu chăm chỉ và có phương pháp đúng thì sẽ đỗ đại học" là đúng. Bạn Nam KHÔNG đỗ đại học. Kết luận nào CHẮC CHẮN ĐÚNG?', options: ['Nam không chăm chỉ và không có phương pháp đúng', 'Nam không chăm chỉ hoặc không có phương pháp đúng', 'Nam chăm chỉ nhưng sai phương pháp', 'Nam không chăm chỉ'], answer: 1, explain: 'Theo phản đảo và De Morgan: $\\overline{Q} \\Rightarrow \\overline{P_1 \\land P_2} \\equiv \\overline{P_1} \\lor \\overline{P_2}$ (không chăm chỉ HOẶC sai phương pháp).' },
      { id: 'dg2_16', level: 'thong-hieu', question: 'Tỉ lệ xuất khẩu 3 mặt hàng A, B, C lần lượt là 45%, 35% và 20%. Nếu tổng kim ngạch là 800 triệu USD thì mặt hàng A nhiều hơn mặt hàng C bao nhiêu triệu USD?', options: ['160', '200', '240', '280'], answer: 1, explain: 'Chênh lệch tỉ trọng = $45\\% - 20\\% = 25\\%$. Giá trị chênh lệch = $25\\% \\times 800 = 200$ triệu USD.' }
    ],
    tf: [
      {
        id: 'dgtf_2', level: 'thong-hieu',
        question: 'Xác định Đúng / Sai cho các quy luật Tư duy Logic (Mệnh đề & Suy luận):',
        items: [
          { text: 'Mệnh đề phản đảo $(\\overline{Q} \\Rightarrow \\overline{P})$ luôn có cùng tính đúng/sai với mệnh đề gốc $(P \\Rightarrow Q)$.', answer: true, explain: 'Đúng.' },
          { text: 'Nếu $P \\Rightarrow Q$ đúng thì mệnh đề đảo $Q \\Rightarrow P$ cũng chắc chắn đúng.', answer: false, explain: 'Sai! VD: "Chia hết cho 4 → chia hết cho 2" đúng, nhưng chiều đảo sai.' },
          { text: 'Theo luật De Morgan, phủ định của "$P$ và $Q$" là "không $P$ hoặc không $Q$".', answer: true, explain: 'Đúng: $\\overline{P \\land Q} \\equiv \\overline{P} \\lor \\overline{Q}$.' },
          { text: 'Phủ định của "Mọi số tự nhiên đều lớn hơn 0" là "Mọi số tự nhiên đều nhỏ hơn hoặc bằng 0".', answer: false, explain: 'Sai! Phải là "Tồn tại ít nhất một số tự nhiên nhỏ hơn hoặc bằng 0".' }
        ],
        explain: '4 quy luật vàng của Tư duy Logic ĐHQG TP.HCM (V-ACT) & ĐHQG Hà Nội (HSA).'
      }
    ]
  },
  {
    id: 'dgnl_u3',
    kicker: 'Phần 3 • ĐGNL',
    title: 'Tư duy Định tính (Ngôn ngữ Tiếng Việt) & Khoa học',
    desc: 'Phát hiện lỗi sai ngữ pháp/từ vựng Tiếng Việt, đọc hiểu suy luận và câu hỏi liên môn Khoa học Tự nhiên.',
    mcq: [
      { id: 'dg3_1', level: 'nhan-biet', question: 'Câu nào sau đây mắc lỗi THIẾU CHỦ NGỮ?', options: ['Qua tác phẩm này, nhà văn đã thể hiện lòng yêu nước sâu sắc.', 'Qua tác phẩm này đã thể hiện lòng yêu nước sâu sắc của nhà văn.', 'Tác phẩm này thể hiện lòng yêu nước sâu sắc của nhà văn.', 'Nhà văn đã thể hiện lòng yêu nước sâu sắc qua tác phẩm này.'], answer: 1, explain: '"Qua tác phẩm này" là trạng ngữ, nên câu B thiếu hẳn chủ ngữ trước vị ngữ "đã thể hiện...".' },
      { id: 'dg3_2', level: 'thong-hieu', question: 'Từ nào sau đây bị dùng SAI nghĩa trong câu: "Anh ấy là một người rất yếu điểm trong giao tiếp"?', options: ['rất', 'yếu điểm', 'giao tiếp', 'người'], answer: 1, explain: '"Yếu điểm" nghĩa là điểm quan trọng cốt yếu (không phải "điểm yếu"). Đúng phải dùng "điểm yếu" hoặc "nhược điểm".' },
      { id: 'dg3_3', level: 'nhan-biet', question: 'Chọn từ viết ĐÚNG chính tả Tiếng Việt:', options: ['sáp nhập', 'sát nhập', 'suất sắc', 'bàng quang (thờ ơ)'], answer: 0, explain: 'Chính tả chuẩn là "sáp nhập" (không phải sát nhập), "xuất sắc", "bàng quan" (thờ ơ).' },
      { id: 'dg3_4', level: 'thong-hieu', question: '(Khoa học liên môn) Vì sao khi leo lên đỉnh núi cao, nước sôi ở nhiệt độ THẤP HƠN $100^\\circ\\text{C}$?', options: ['Vì không khí trên núi lạnh hơn', 'Vì áp suất khí quyển trên núi cao giảm xuống', 'Vì độ ẩm trên núi cao hơn', 'Vì gia tốc trọng trường giảm'], answer: 1, explain: 'Nhiệt độ sôi của chất lỏng phụ thuộc vào áp suất khí trên mặt thoáng; áp suất giảm thì nhiệt độ sôi giảm.' },
      { id: 'dg3_5', level: 'thong-hieu', question: '(Khoa học liên môn) Hiện tượng hiệu ứng nhà kính tăng mạnh chủ yếu do sự gia tăng nồng độ khí nào trong khí quyển?', options: ['$\\text{N}_2$ và $\\text{O}_2$', '$\\text{CO}_2$ và $\\text{CH}_4$', '$\\text{Ar}$ và $\\text{He}$', '$\\text{H}_2$ và $\\text{Ne}$'], answer: 1, explain: '$\\text{CO}_2$ và $\\text{CH}_4$ hấp thụ mạnh bức xạ hồng ngoại phát ra từ mặt đất, giữ nhiệt làm Trái Đất nóng lên.' },
      { id: 'dg3_6', level: 'nhan-biet', question: 'Từ nào KHÔNG cùng nhóm nghĩa với các từ còn lại?', options: ['kiên trì', 'bền bỉ', 'nhẫn nại', 'bảo thủ'], answer: 3, explain: 'Kiên trì, bền bỉ, nhẫn nại đều mang sắc thái tích cực; "bảo thủ" mang nghĩa tiêu cực (khư khư giữ cái cũ).' }
    ]
  }
];
