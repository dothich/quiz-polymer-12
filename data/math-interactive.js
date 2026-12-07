// Ngân hàng Đề Toán 12 & Tốt nghiệp THPT tương tác trực tiếp (KaTeX + 3 phần chuẩn CT mới 2018)
window.MATH_INTERACTIVE_EXAMS = [
  {
    id: 'math-tn-2025-standard',
    category: 'tot-nghiep',
    subCategory: 'de-that',
    year: 2025,
    curriculum: '2018',
    title: 'Đề Chuẩn Tốt Nghiệp THPT 2025–2026 (Làm trực tiếp 3 phần — 22 câu)',
    desc: 'Chuẩn cấu trúc Bộ GD&ĐT 2025–2026: 12 câu 4 lựa chọn + 4 câu Đúng/Sai + 6 câu Trả lời ngắn, chấm điểm tự động thang 10 & có lời giải chi tiết.',
    timeLimit: 90,
    questions: [
      // PHẦN I: 12 câu nhiều lựa chọn
      {
        uid: 'tn25_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Nguyên hàm của hàm số $f(x) = 3x^2 + 2x$ là',
        options: ['$x^3 + x^2 + C$', '$6x + 2 + C$', '$x^3 + 2x^2 + C$', '$3x^3 + x^2 + C$'],
        answer: 0,
        explain: '$\\int (3x^2 + 2x)\\,dx = x^3 + x^2 + C$.'
      },
      {
        uid: 'tn25_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Tiệm cận đứng của đồ thị hàm số $y = \\dfrac{2x - 1}{x + 3}$ là đường thẳng có phương trình',
        options: ['$x = 2$', '$x = -3$', '$y = 2$', '$x = 3$'],
        answer: 1,
        explain: 'Nghiệm của mẫu $x + 3 = 0 \\Leftrightarrow x = -3$ (không là nghiệm tử) nên TCĐ là $x = -3$.'
      },
      {
        uid: 'tn25_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong không gian $Oxyz$, mặt phẳng $(P): 2x - y + 3z - 5 = 0$ có một vectơ pháp tuyến là',
        options: ['$\\vec{n} = (2; 1; 3)$', '$\\vec{n} = (2; -1; -3)$', '$\\vec{n} = (2; -1; 3)$', '$\\vec{n} = (-1; 3; -5)$'],
        answer: 2,
        explain: 'Hệ số của $x, y, z$ lần lượt là $(2; -1; 3)$.'
      },
      {
        uid: 'tn25_4', qType: 'mcq', level: 'nhan-biet',
        question: 'Tập nghiệm của bất phương trình $\\log_2(x - 1) > 3$ là',
        options: ['$(9; +\\infty)$', '$(7; +\\infty)$', '$(1; 9)$', '$(10; +\\infty)$'],
        answer: 0,
        explain: '$\\log_2(x-1) > 3 \\Leftrightarrow x - 1 > 2^3 = 8 \\Leftrightarrow x > 9$.'
      },
      {
        uid: 'tn25_5', qType: 'mcq', level: 'nhan-biet',
        question: 'Cho hàm số $y = x^3 - 3x + 2$. Điểm cực tiểu của hàm số là',
        options: ['$x = -1$', '$x = 1$', '$x = 0$', '$x = 2$'],
        answer: 1,
        explain: "$y' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$; $y''(1) = 6 > 0$ nên $x = 1$ là điểm cực tiểu."
      },
      {
        uid: 'tn25_6', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong không gian $Oxyz$, cho mặt cầu $(S): (x - 1)^2 + (y + 2)^2 + z^2 = 9$. Tâm $I$ và bán kính $R$ của $(S)$ là',
        options: ['$I(1; -2; 0), R = 3$', '$I(-1; 2; 0), R = 3$', '$I(1; -2; 0), R = 9$', '$I(-1; 2; 0), R = 9$'],
        answer: 0,
        explain: 'Tâm $I(1; -2; 0)$ và $R = \\sqrt{9} = 3$.'
      },
      {
        uid: 'tn25_7', qType: 'mcq', level: 'thong-hieu',
        question: 'Nếu $\\displaystyle\\int_1^4 f(x)\\,dx = 6$ thì $\\displaystyle\\int_1^4 [2f(x) - 1]\\,dx$ bằng',
        options: ['$11$', '$9$', '$12$', '$5$'],
        answer: 1,
        explain: '$\\int_1^4 2f(x)\\,dx - \\int_1^4 1\\,dx = 2\\cdot 6 - (4-1) = 12 - 3 = 9$.'
      },
      {
        uid: 'tn25_8', qType: 'mcq', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, đường thẳng $d: \\dfrac{x-1}{2} = \\dfrac{y+2}{-1} = \\dfrac{z}{3}$ đi qua điểm nào sau đây?',
        options: ['$M(1; -2; 0)$', '$N(-1; 2; 0)$', '$P(2; -1; 3)$', '$Q(1; 2; 0)$'],
        answer: 0,
        explain: 'Thay $x=1, y=-2, z=0$ vào phương trình chính tắc được $0=0=0$.'
      },
      {
        uid: 'tn25_9', qType: 'mcq', level: 'thong-hieu',
        question: 'Cho mẫu số liệu ghép nhóm có phương sai $s^2 = 6{,}25$. Độ lệch chuẩn $s$ của mẫu số liệu đó bằng',
        options: ['$2{,}5$', '$3{,}125$', '$6{,}25$', '$39{,}06$'],
        answer: 0,
        explain: 'Độ lệch chuẩn $s = \\sqrt{s^2} = \\sqrt{6{,}25} = 2{,}5$.'
      },
      {
        uid: 'tn25_10', qType: 'mcq', level: 'thong-hieu',
        question: 'Cho hai biến cố $A, B$ có $P(B) = 0{,}6$ và $P(A \\cap B) = 0{,}24$. Xác suất có điều kiện $P(A|B)$ bằng',
        options: ['$0{,}4$', '$0{,}144$', '$0{,}36$', '$0{,}84$'],
        answer: 0,
        explain: '$P(A|B) = \\dfrac{P(A \\cap B)}{P(B)} = \\dfrac{0{,}24}{0{,}6} = 0{,}4$.'
      },
      {
        uid: 'tn25_11', qType: 'mcq', level: 'thong-hieu',
        question: 'Giá trị lớn nhất của hàm số $y = x^3 - 3x^2 + 2$ trên đoạn $[-1; 3]$ bằng',
        options: ['$2$', '$0$', '$-2$', '$4$'],
        answer: 0,
        explain: "$y' = 3x^2 - 6x = 0 \\Leftrightarrow x=0, x=2$. Tính $y(-1)=-2, y(0)=2, y(2)=-2, y(3)=2 \\Rightarrow \\max = 2$."
      },
      {
        uid: 'tn25_12', qType: 'mcq', level: 'thong-hieu',
        question: 'Thể tích khối tròn xoay tạo thành khi quay hình phẳng giới hạn bởi $y = \\sqrt{x}$, trục hoành và hai đường thẳng $x = 0, x = 2$ quanh trục $Ox$ là',
        options: ['$2\\pi$', '$4\\pi$', '$\\pi$', '$\\dfrac{2\\pi}{3}$'],
        answer: 0,
        explain: '$V = \\pi \\int_0^2 (\\sqrt{x})^2\\,dx = \\pi \\left.\\dfrac{x^2}{2}\\right|_0^2 = 2\\pi$.'
      },
      // PHẦN II: 4 câu Đúng/Sai
      {
        uid: 'tn25_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Cho hàm số $f(x) = \\dfrac{x^2 - 2x + 2}{x - 1}$. Xét tính đúng sai của các mệnh đề sau:',
        items: [
          { text: 'Tập xác định của hàm số là $\\mathbb{R} \\setminus \\{1\\}$.', answer: true, explain: 'Mẫu $x - 1 \\ne 0 \\Leftrightarrow x \\ne 1$.' },
          { text: 'Đồ thị hàm số có đường tiệm cận xiên là $y = x - 1$.', answer: true, explain: 'Viết lại $f(x) = x - 1 + \\dfrac{1}{x-1}$ nên TCX là $y = x - 1$.' },
          { text: 'Hàm số nghịch biến trên khoảng $(0; 2)$.', answer: false, explain: 'Hàm số không xác định tại $x = 1$ nên chỉ nghịch biến trên $(0;1)$ và $(1;2)$, không viết gộp $(0;2)$.' },
          { text: 'Giá trị cực đại của hàm số bằng $-2$.', answer: true, explain: "$f'(x) = 1 - \\dfrac{1}{(x-1)^2} = 0 \\Leftrightarrow x=0$ (CĐ) hoặc $x=2$ (CT). Ta có $f(0) = -2$." }
        ]
      },
      {
        uid: 'tn25_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Một ô tô đang chạy với vận tốc $20\\text{ m/s}$ thì người lái đạp phanh, từ thời điểm đó ô tô chuyển động chậm dần đều với vận tốc $v(t) = -4t + 20\\text{ (m/s)}$ ($t$ tính bằng giây).',
        items: [
          { text: 'Thời gian kể từ lúc đạp phanh đến khi ô tô dừng hẳn là $5$ giây.', answer: true, explain: '$v(t) = 0 \\Leftrightarrow -4t + 20 = 0 \\Leftrightarrow t = 5\\text{ (s)}$.' },
          { text: 'Gia tốc của ô tô trong quá trình hãm phanh là $4\\text{ m/s}^2$.', answer: false, explain: 'Gia tốc $a(t) = v\'(t) = -4\\text{ m/s}^2$.' },
          { text: 'Quãng đường ô tô đi được trong $2$ giây đầu tiên sau khi đạp phanh là $32\\text{ m}$.', answer: true, explain: '$S_2 = \\int_0^2 (-4t+20)\\,dt = (-2t^2+20t)\\big|_0^2 = -8+40 = 32\\text{ m}$.' },
          { text: 'Tổng quãng đường ô tô đi được từ lúc đạp phanh đến khi dừng hẳn là $50\\text{ m}$.', answer: true, explain: '$S = \\int_0^5 (-4t+20)\\,dt = (-2t^2+20t)\\big|_0^5 = -50+100 = 50\\text{ m}$.' }
        ]
      },
      {
        uid: 'tn25_tf3', qType: 'tf', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, cho hai điểm $A(1; 0; 2)$, $B(3; 2; 0)$ và mặt phẳng $(P): x + y - z + 1 = 0$.',
        items: [
          { text: 'Tọa độ vectơ $\\overrightarrow{AB} = (2; 2; -2)$.', answer: true, explain: '$\\overrightarrow{AB} = (3-1; 2-0; 0-2) = (2; 2; -2)$.' },
          { text: 'Trung điểm $M$ của đoạn thẳng $AB$ có tọa độ $(2; 1; 1)$.', answer: true, explain: '$M\\left(\\frac{1+3}{2};\\frac{0+2}{2};\\frac{2+0}{2}\\right) = (2; 1; 1)$.' },
          { text: 'Đường thẳng $AB$ song song với mặt phẳng $(P)$.', answer: false, explain: '$\\overrightarrow{AB}\\cdot\\vec{n}_P = 2(1)+2(1)+(-2)(-1) = 6 \\ne 0$, thực tế $\\overrightarrow{AB} = 2\\vec{n}_P$ nên $AB \\perp (P)$.' },
          { text: 'Khoảng cách từ điểm $A$ đến mặt phẳng $(P)$ bằng $0$.', answer: true, explain: 'Thay $A(1;0;2)$ vào $(P)$: $1 + 0 - 2 + 1 = 0 \\Rightarrow A \\in (P) \\Rightarrow d(A,(P)) = 0$.' }
        ]
      },
      {
        uid: 'tn25_tf4', qType: 'tf', level: 'van-dung',
        question: 'Một hộp có $6$ bi đỏ và $4$ bi xanh. Lấy ngẫu nhiên lần lượt $2$ bi không hoàn lại.',
        items: [
          { text: 'Xác suất để viên bi thứ nhất màu đỏ là $0{,}6$.', answer: true, explain: '$P(A) = \\dfrac{6}{10} = 0{,}6$.' },
          { text: 'Biết viên bi thứ nhất màu đỏ, xác suất để viên bi thứ hai cũng màu đỏ là $\\dfrac{5}{9}$.', answer: true, explain: 'Còn $5$ bi đỏ trong tổng số $9$ bi còn lại.' },
          { text: 'Xác suất để cả hai viên bi đều màu đỏ là $\\dfrac{1}{3}$.', answer: true, explain: '$P(A\\cap B) = \\dfrac{6}{10}\\cdot\\dfrac{5}{9} = \\dfrac{30}{90} = \\dfrac{1}{3}$.' },
          { text: 'Xác suất để hai viên bi lấy ra cùng màu là $\\dfrac{1}{2}$.', answer: false, explain: 'Cùng đỏ: $\\dfrac{30}{90}$, cùng xanh: $\\dfrac{4}{10}\\cdot\\dfrac{3}{9}=\\dfrac{12}{90} \\Rightarrow$ Tổng $= \\dfrac{42}{90} = \\dfrac{7}{15} \\ne \\dfrac{1}{2}$.' }
        ]
      },
      // PHẦN III: 6 câu Trả lời ngắn
      {
        uid: 'tn25_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Tính tích phân $I = \\displaystyle\\int_0^2 (3x^2 - 2x + 1)\\,dx$. (Nhập kết quả dạng số nguyên)',
        answer: '6',
        explain: '$I = (x^3 - x^2 + x)\\big|_0^2 = 8 - 4 + 2 = 6$.'
      },
      {
        uid: 'tn25_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, khoảng cách từ điểm $M(2; -1; 3)$ đến mặt phẳng $(P): 2x - 2y + z - 3 = 0$ bằng bao nhiêu? (Làm tròn đến hàng phần mười)',
        answer: '2',
        explain: '$d = \\dfrac{|2(2) - 2(-1) + 3 - 3|}{\\sqrt{2^2 + (-2)^2 + 1^2}} = \\dfrac{|4+2+3-3|}{3} = \\dfrac{6}{3} = 2$.'
      },
      {
        uid: 'tn25_sa3', qType: 'short', level: 'thong-hieu',
        question: 'Tìm giá trị nhỏ nhất của hàm số $y = x + \\dfrac{4}{x}$ trên khoảng $(0; +\\infty)$.',
        answer: '4',
        explain: 'Theo bất đẳng thức Cauchy: $x + \\dfrac{4}{x} \\ge 2\\sqrt{x\\cdot\\dfrac{4}{x}} = 4$, dấu bằng tại $x = 2$.'
      },
      {
        uid: 'tn25_sa4', qType: 'short', level: 'van-dung',
        question: 'Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = x^2 - 2x$ và trục hoành $Ox$ bằng bao nhiêu? (Làm tròn đến hàng phần trăm)',
        answer: '1.33',
        accept: ['1.33', '1,33', '4/3'],
        explain: 'Giao điểm $x=0, x=2$. $S = \\int_0^2 |x^2 - 2x|\\,dx = \\int_0^2 (2x - x^2)\\,dx = \\left(x^2 - \\frac{x^3}{3}\\right)\\big|_0^2 = 4 - \\frac{8}{3} = \\frac{4}{3} \\approx 1{,}33$.'
      },
      {
        uid: 'tn25_sa5', qType: 'short', level: 'van-dung',
        question: 'Một nhà máy có 2 phân xưởng I và II lần lượt sản xuất $60\\%$ và $40\\%$ tổng sản lượng. Tỉ lệ phế phẩm của phân xưởng I là $2\\%$, của phân xưởng II là $5\\%$. Chọn ngẫu nhiên 1 sản phẩm, tính xác suất để sản phẩm đó là phế phẩm (nhập số thập phân).',
        answer: '0.032',
        accept: ['0.032', '0,032'],
        explain: 'Công thức xác suất toàn phần: $P(A) = 0{,}6\\cdot 0{,}02 + 0{,}4\\cdot 0{,}05 = 0{,}012 + 0{,}02 = 0{,}032$.'
      },
      {
        uid: 'tn25_sa6', qType: 'short', level: 'van-dung',
        question: 'Một hình hộp chữ nhật không nắp có đáy là hình vuông cạnh $x$, thể tích bằng $32\\text{ dm}^3$. Tìm $x$ (đơn vị dm) để diện tích toàn phần của hình hộp nhỏ nhất.',
        answer: '4',
        explain: '$h = \\dfrac{32}{x^2}$, diện tích toàn phần $S(x) = x^2 + 4xh = x^2 + \\dfrac{128}{x}$. $S\'(x) = 2x - \\dfrac{128}{x^2} = 0 \\Leftrightarrow x^3 = 64 \\Leftrightarrow x = 4$.'
      }
    ]
  },
  {
    id: 'math-12-gk1-interactive',
    category: 'lop-12',
    subCategory: 'gk1',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Giữa Kì 1 Toán 12 (Hàm số & Đạo hàm — 16 câu)',
    desc: 'Luyện trực tiếp trọng tâm Giữa kì 1: 10 câu 4 lựa chọn + 2 câu Đúng/Sai + 4 câu Trả lời ngắn về Đơn điệu, Cực trị, GTLN–GTNN và Tiệm cận.',
    timeLimit: 60,
    questions: [
      {
        uid: 'gk1_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Hàm số $y = -x^3 + 3x^2 - 1$ đồng biến trên khoảng nào sau đây?',
        options: ['$(0; 2)$', '$(-\\infty; 0)$', '$(2; +\\infty)$', '$(-2; 0)$'],
        answer: 0,
        explain: "$y' = -3x^2 + 6x > 0 \\Leftrightarrow 0 < x < 2$."
      },
      {
        uid: 'gk1_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Số điểm cực trị của hàm số $y = x^4 - 2x^2 + 3$ là',
        options: ['$1$', '$2$', '$3$', '$0$'],
        answer: 2,
        explain: "$y' = 4x^3 - 4x = 0$ có 3 nghiệm phân biệt $x = 0, \\pm 1$ nên có 3 cực trị."
      },
      {
        uid: 'gk1_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Đường tiệm cận ngang của đồ thị hàm số $y = \\dfrac{3x - 2}{x + 1}$ là',
        options: ['$y = 3$', '$y = -1$', '$x = -1$', '$y = -2$'],
        answer: 0,
        explain: '$\\lim_{x\\to\\pm\\infty} \\dfrac{3x-2}{x+1} = 3 \\Rightarrow$ TCN là $y = 3$.'
      },
      {
        uid: 'gk1_4', qType: 'mcq', level: 'nhan-biet',
        question: 'Giá trị nhỏ nhất của hàm số $y = x^2 - 4x + 5$ trên đoạn $[0; 3]$ bằng',
        options: ['$1$', '$2$', '$5$', '$0$'],
        answer: 0,
        explain: '$y = (x-2)^2 + 1 \\ge 1$, đạt tại $x = 2 \\in [0;3]$.'
      },
      {
        uid: 'gk1_5', qType: 'mcq', level: 'thong-hieu',
        question: 'Đồ thị hàm số $y = \\dfrac{x^2 + 2x - 1}{x - 1}$ có đường tiệm cận xiên là',
        options: ['$y = x + 3$', '$y = x + 1$', '$y = x - 1$', '$y = x + 2$'],
        answer: 0,
        explain: 'Chia đa thức: $\\dfrac{x^2+2x-1}{x-1} = x + 3 + \\dfrac{2}{x-1} \\Rightarrow$ TCX là $y = x + 3$.'
      },
      {
        uid: 'gk1_6', qType: 'mcq', level: 'thong-hieu',
        question: 'Hàm số $y = \\dfrac{x - m}{x + 1}$ đồng biến trên từng khoảng xác định khi và chỉ khi',
        options: ['$m > -1$', '$m < -1$', '$m \\ge -1$', '$m \\le -1$'],
        answer: 0,
        explain: "$y' = \\dfrac{1 + m}{(x+1)^2} > 0 \\Leftrightarrow 1 + m > 0 \\Leftrightarrow m > -1$."
      },
      {
        uid: 'gk1_7', qType: 'mcq', level: 'thong-hieu',
        question: 'Tổng số đường tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y = \\dfrac{x + 1}{x^2 - 4}$ là',
        options: ['$3$', '$2$', '$1$', '$4$'],
        answer: 0,
        explain: 'TCN: $y = 0$ (1 đường); TCĐ: $x = 2$ và $x = -2$ (2 đường). Tổng cộng 3 đường.'
      },
      {
        uid: 'gk1_8', qType: 'mcq', level: 'thong-hieu',
        question: 'Hàm số $y = x^3 - 3mx^2 + 3x + 1$ đồng biến trên $\\mathbb{R}$ khi và chỉ khi',
        options: ['$-1 \\le m \\le 1$', '$m \\ge 1$', '$m \\le -1$', '$-1 < m < 1$'],
        answer: 0,
        explain: "$y' = 3x^2 - 6mx + 3 \\ge 0 \\; \\forall x \\Leftrightarrow \\Delta' = 9m^2 - 9 \\le 0 \\Leftrightarrow -1 \\le m \\le 1$."
      },
      {
        uid: 'gk1_9', qType: 'mcq', level: 'thong-hieu',
        question: 'Giá trị cực đại của hàm số $y = x^3 - 3x + 4$ bằng',
        options: ['$6$', '$2$', '$-1$', '$4$'],
        answer: 0,
        explain: "$y' = 3x^2 - 3 = 0 \\Leftrightarrow x = -1$ (CĐ), $y(-1) = -1 + 3 + 4 = 6$."
      },
      {
        uid: 'gk1_10', qType: 'mcq', level: 'thong-hieu',
        question: 'Tâm đối xứng của đồ thị hàm số $y = \\dfrac{2x + 1}{x - 2}$ có tọa độ là',
        options: ['$(2; 2)$', '$(-2; 2)$', '$(2; -2)$', '$(1; 2)$'],
        answer: 0,
        explain: 'Giao điểm của TCĐ $x = 2$ và TCN $y = 2$ là tâm đối xứng $I(2; 2)$.'
      },
      {
        uid: 'gk1_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Cho hàm số $y = x^3 - 3x^2 + 1$. Xét tính đúng sai của các khẳng định sau:',
        items: [
          { text: "Đạo hàm của hàm số là $y' = 3x^2 - 6x$.", answer: true, explain: 'Đúng.' },
          { text: 'Hàm số nghịch biến trên khoảng $(0; 2)$.', answer: true, explain: "$y' < 0 \\Leftrightarrow 0 < x < 2$." },
          { text: 'Đồ thị hàm số có điểm cực tiểu là $(2; -3)$.', answer: true, explain: '$y(2) = 8 - 12 + 1 = -3$.' },
          { text: 'Đồ thị hàm số cắt trục tung tại điểm có tung độ bằng $0$.', answer: false, explain: '$y(0) = 1$ nên cắt trục tung tại $(0; 1)$.' }
        ]
      },
      {
        uid: 'gk1_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Cho hàm số $y = \\dfrac{x^2 + x + 1}{x + 1}$. Xét tính đúng sai của các mệnh đề sau:',
        items: [
          { text: 'Đồ thị hàm số có tiệm cận đứng là $x = -1$.', answer: true, explain: 'Mẫu $x+1=0$ và tử tại $-1$ bằng $1 \\ne 0$.' },
          { text: 'Đồ thị hàm số có tiệm cận ngang là $y = 1$.', answer: false, explain: 'Bậc tử > bậc mẫu nên không có TCN, mà có tiệm cận xiên $y = x$.' },
          { text: 'Hàm số có hai điểm cực trị là $x = -2$ và $x = 0$.', answer: true, explain: "$y = x + \\dfrac{1}{x+1} \\Rightarrow y' = 1 - \\dfrac{1}{(x+1)^2} = 0 \\Leftrightarrow x=0$ hoặc $x=-2$." },
          { text: 'Giá trị nhỏ nhất của hàm số trên khoảng $(-1; +\\infty)$ bằng $1$.', answer: true, explain: 'Trên $(-1;+\\infty)$, điểm cực tiểu là $x=0$ và $y(0)=1$.' }
        ]
      },
      {
        uid: 'gk1_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Tìm giá trị lớn nhất của hàm số $y = -x^2 + 6x - 5$ trên đoạn $[0; 5]$.',
        answer: '4',
        explain: '$y = -(x-3)^2 + 4 \\le 4$, đạt tại $x = 3 \\in [0; 5]$.'
      },
      {
        uid: 'gk1_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Có bao nhiêu giá trị nguyên của tham số $m$ để hàm số $y = \\dfrac{1}{3}x^3 - mx^2 + 4x + 2$ đồng biến trên $\\mathbb{R}$?',
        answer: '5',
        explain: "$y' = x^2 - 2mx + 4 \\ge 0 \\; \\forall x \\Leftrightarrow \\Delta' = m^2 - 4 \\le 0 \\Leftrightarrow -2 \\le m \\le 2 \\Rightarrow m \\in \\{-2,-1,0,1,2\\}$ (5 giá trị)."
      },
      {
        uid: 'gk1_sa3', qType: 'short', level: 'van-dung',
        question: 'Một doanh nghiệp bán được $x$ sản phẩm với lợi nhuận $P(x) = -x^2 + 80x - 600$ (triệu đồng). Cần sản xuất bao nhiêu sản phẩm để lợi nhuận đạt lớn nhất?',
        answer: '40',
        explain: "$P'(x) = -2x + 80 = 0 \\Leftrightarrow x = 40$."
      },
      {
        uid: 'gk1_sa4', qType: 'short', level: 'van-dung',
        question: 'Tổng hoành độ các điểm cực trị của hàm số $y = x^3 - 6x^2 + 9x - 2$ bằng bao nhiêu?',
        answer: '4',
        explain: "$y' = 3x^2 - 12x + 9 = 0 \\Leftrightarrow x=1, x=3 \\Rightarrow 1 + 3 = 4$."
      }
    ]
  },
  {
    id: 'math-12-ck1-interactive',
    category: 'lop-12',
    subCategory: 'ck1',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Cuối Kì 1 Toán 12 (Hàm số + Oxyz + Thống kê — 14 câu)',
    desc: 'Ôn trọn kiến thức Học kì 1 Toán 12 (CT mới 2018): 8 câu 4 lựa chọn + 2 câu Đúng/Sai + 4 câu Trả lời ngắn.',
    timeLimit: 60,
    questions: [
      {
        uid: 'ck1_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong không gian $Oxyz$, cho $\\vec{a} = (1; -2; 3)$ và $\\vec{b} = (2; 1; -1)$. Tọa độ của $\\vec{a} + \\vec{b}$ là',
        options: ['$(3; -1; 2)$', '$(-1; -3; 4)$', '$(3; 1; 2)$', '$(2; -2; -3)$'],
        answer: 0,
        explain: '$(1+2; -2+1; 3-1) = (3; -1; 2)$.'
      },
      {
        uid: 'ck1_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong không gian $Oxyz$, tích vô hướng $\\vec{u}\\cdot\\vec{v}$ với $\\vec{u} = (2; -1; 3), \\vec{v} = (1; 4; -2)$ bằng',
        options: ['$-8$', '$8$', '$0$', '$-4$'],
        answer: 0,
        explain: '$2(1) + (-1)(4) + 3(-2) = 2 - 4 - 6 = -8$.'
      },
      {
        uid: 'ck1_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Khoảng biến thiên $R$ của mẫu số liệu ghép nhóm có nhóm đầu $[10; 20)$ và nhóm cuối $[60; 70)$ bằng',
        options: ['$60$', '$50$', '$70$', '$10$'],
        answer: 0,
        explain: '$R = 70 - 10 = 60$.'
      },
      {
        uid: 'ck1_4', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong không gian $Oxyz$, độ dài vectơ $\\vec{a} = (3; -4; 0)$ bằng',
        options: ['$5$', '$7$', '$25$', '$1$'],
        answer: 0,
        explain: '$|\\vec{a}| = \\sqrt{3^2 + (-4)^2 + 0^2} = 5$.'
      },
      {
        uid: 'ck1_5', qType: 'mcq', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, cho $A(1; 2; 3), B(3; 0; 1), C(2; 4; 2)$. Trọng tâm $G$ của tam giác $ABC$ có tọa độ là',
        options: ['$(2; 2; 2)$', '$(6; 6; 6)$', '$(3; 3; 3)$', '$(2; 3; 2)$'],
        answer: 0,
        explain: '$G\\left(\\frac{1+3+2}{3}; \\frac{2+0+4}{3}; \\frac{3+1+2}{3}\\right) = (2; 2; 2)$.'
      },
      {
        uid: 'ck1_6', qType: 'mcq', level: 'thong-hieu',
        question: 'Cho hình lập phương $ABCD.A\'B\'C\'D\'$. Góc giữa hai vectơ $\\overrightarrow{AB}$ và $\\overrightarrow{A\'C\'}$ bằng',
        options: ['$45^\\circ$', '$90^\\circ$', '$60^\\circ$', '$30^\\circ$'],
        answer: 0,
        explain: '$\\overrightarrow{A\'C\'} = \\overrightarrow{AC}$ nên góc bằng $\\widehat{BAC} = 45^\\circ$.'
      },
      {
        uid: 'ck1_7', qType: 'mcq', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, hình chiếu vuông góc của điểm $M(2; -3; 5)$ lên mặt phẳng $(Oxy)$ có tọa độ là',
        options: ['$(2; -3; 0)$', '$(0; 0; 5)$', '$(2; 0; 5)$', '$(0; -3; 5)$'],
        answer: 0,
        explain: 'Chiếu lên $(Oxy)$ thì giữ nguyên $x, y$ và cho $z = 0$.'
      },
      {
        uid: 'ck1_8', qType: 'mcq', level: 'thong-hieu',
        question: 'Một mẫu số liệu ghép nhóm có $Q_1 = 12{,}5$ và $Q_3 = 24{,}8$. Khoảng tứ phân vị $\\Delta_Q$ bằng',
        options: ['$12{,}3$', '$37{,}3$', '$18{,}65$', '$11{,}3$'],
        answer: 0,
        explain: '$\\Delta_Q = Q_3 - Q_1 = 24{,}8 - 12{,}5 = 12{,}3$.'
      },
      {
        uid: 'ck1_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, cho tam giác $ABC$ có $A(1; 1; 0)$, $B(1; 5; 0)$, $C(4; 1; 0)$.',
        items: [
          { text: '$\\overrightarrow{AB} = (0; 4; 0)$ và $\\overrightarrow{AC} = (3; 0; 0)$.', answer: true, explain: 'Đúng.' },
          { text: 'Tam giác $ABC$ vuông tại $A$.', answer: true, explain: '$\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = 0$.' },
          { text: 'Độ dài cạnh $BC$ bằng $5$.', answer: true, explain: '$BC = \\sqrt{3^2 + 4^2} = 5$.' },
          { text: 'Diện tích tam giác $ABC$ bằng $12$.', answer: false, explain: '$S = \\dfrac{1}{2}AB\\cdot AC = \\dfrac{1}{2}\\cdot 4\\cdot 3 = 6$.' }
        ]
      },
      {
        uid: 'ck1_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Xét các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm:',
        items: [
          { text: 'Khoảng biến thiên phụ thuộc vào tất cả các giá trị trong mẫu số liệu.', answer: false, explain: 'Sai. Khoảng biến thiên chỉ phụ thuộc vào đầu mút nhóm đầu và nhóm cuối.' },
          { text: 'Khoảng tứ phân vị không bị ảnh hưởng bởi các giá trị ngoại lệ.', answer: true, explain: 'Đúng.' },
          { text: 'Phương sai luôn không âm ($s^2 \\ge 0$).', answer: true, explain: 'Đúng.' },
          { text: 'Độ lệch chuẩn có cùng đơn vị đo với đơn vị của mẫu số liệu.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        uid: 'ck1_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, cho $A(1; 2; -1)$ và $B(5; -1; -1)$. Độ dài đoạn thẳng $AB$ bằng bao nhiêu?',
        answer: '5',
        explain: '$AB = \\sqrt{(5-1)^2 + (-1-2)^2 + 0^2} = \\sqrt{16 + 9} = 5$.'
      },
      {
        uid: 'ck1_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Cho $\\vec{a} = (1; 2; m)$ và $\\vec{b} = (2; -3; 1)$. Tìm $m$ để $\\vec{a} \\perp \\vec{b}$.',
        answer: '4',
        explain: '$\\vec{a}\\cdot\\vec{b} = 2 - 6 + m = 0 \\Leftrightarrow m = 4$.'
      },
      {
        uid: 'ck1_sa3', qType: 'short', level: 'van-dung',
        question: 'Trong không gian $Oxyz$, cho hình bình hành $ABCD$ có $A(1;0;1)$, $B(2;1;2)$, $C(4;2;1)$. Tìm hoành độ điểm $D$.',
        answer: '3',
        explain: '$\\overrightarrow{AD} = \\overrightarrow{BC} \\Rightarrow x_D = x_A + x_C - x_B = 1 + 4 - 2 = 3$.'
      },
      {
        uid: 'ck1_sa4', qType: 'short', level: 'van-dung',
        question: 'Một máy bay không người lái bay từ điểm $A(0; 0; 10)$ đến điểm $B(60; 80; 10)$ (đơn vị mét) trong $10$ giây. Tốc độ trung bình của máy bay là bao nhiêu m/s?',
        answer: '10',
        explain: '$AB = \\sqrt{60^2 + 80^2 + 0^2} = 100\\text{ m} \\Rightarrow v = \\dfrac{100}{10} = 10\\text{ m/s}$.'
      }
    ]
  },
  {
    id: 'math-12-gk2-interactive',
    category: 'lop-12',
    subCategory: 'gk2',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Giữa Kì 2 Toán 12 (Nguyên hàm – Tích phân & Mặt phẳng Oxyz — 12 câu)',
    desc: 'Ôn trọng tâm Giữa kì 2: 6 câu 4 lựa chọn + 2 câu Đúng/Sai + 4 câu Trả lời ngắn.',
    timeLimit: 45,
    questions: [
      {
        uid: 'gk2_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Họ nguyên hàm của hàm số $f(x) = e^x + \\cos x$ là',
        options: ['$e^x + \\sin x + C$', '$e^x - \\sin x + C$', '$e^x + \\cos x + C$', '$xe^{x-1} + \\sin x + C$'],
        answer: 0,
        explain: '$\\int e^x\\,dx = e^x$ và $\\int \\cos x\\,dx = \\sin x$.'
      },
      {
        uid: 'gk2_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Tích phân $\\displaystyle\\int_0^1 e^x\\,dx$ bằng',
        options: ['$e - 1$', '$e$', '$e + 1$', '$1$'],
        answer: 0,
        explain: '$e^x\\big|_0^1 = e^1 - e^0 = e - 1$.'
      },
      {
        uid: 'gk2_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Mặt phẳng đi qua $M(1; 2; -1)$ và có vectơ pháp tuyến $\\vec{n} = (1; -1; 2)$ có phương trình là',
        options: ['$x - y + 2z + 3 = 0$', '$x - y + 2z - 3 = 0$', '$x + y + 2z - 1 = 0$', '$x - y + 2z + 1 = 0$'],
        answer: 0,
        explain: '$1(x-1) - 1(y-2) + 2(z+1) = 0 \\Leftrightarrow x - y + 2z + 3 = 0$.'
      },
      {
        uid: 'gk2_4', qType: 'mcq', level: 'thong-hieu',
        question: 'Mặt phẳng cắt ba trục tọa độ tại $A(2;0;0), B(0;3;0), C(0;0;6)$ có phương trình là',
        options: ['$\\dfrac{x}{2} + \\dfrac{y}{3} + \\dfrac{z}{6} = 1$', '$\\dfrac{x}{2} + \\dfrac{y}{3} + \\dfrac{z}{6} = 0$', '$2x + 3y + 6z = 1$', '$3x + 2y + z = 1$'],
        answer: 0,
        explain: 'Phương trình mặt phẳng theo đoạn chắn.'
      },
      {
        uid: 'gk2_5', qType: 'mcq', level: 'thong-hieu',
        question: 'Diện tích hình phẳng giới hạn bởi $y = e^x$, trục $Ox$, $x = 0$ và $x = \\ln 3$ bằng',
        options: ['$2$', '$3$', '$\\ln 3$', '$e^3 - 1$'],
        answer: 0,
        explain: '$S = \\int_0^{\\ln 3} e^x\\,dx = e^{\\ln 3} - e^0 = 3 - 1 = 2$.'
      },
      {
        uid: 'gk2_6', qType: 'mcq', level: 'thong-hieu',
        question: 'Hai mặt phẳng $(P): x - 2y + z - 1 = 0$ và $(Q): 2x + my + 2z + 5 = 0$ song song nhau khi $m$ bằng',
        options: ['$-4$', '$4$', '$-2$', '$2$'],
        answer: 0,
        explain: '$\\dfrac{2}{1} = \\dfrac{m}{-2} = \\dfrac{2}{1} \\ne \\dfrac{5}{-1} \\Rightarrow m = -4$.'
      },
      {
        uid: 'gk2_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Cho hàm số $f(x) = 2x + 3$ và $F(x)$ là một nguyên hàm của $f(x)$ thỏa mãn $F(1) = 5$.',
        items: [
          { text: '$F(x) = x^2 + 3x + 1$.', answer: true, explain: '$F(x) = x^2 + 3x + C$, $F(1)=4+C=5 \\Rightarrow C=1$.' },
          { text: '$F(0) = 1$.', answer: true, explain: 'Đúng.' },
          { text: '$\\displaystyle\\int_0^2 f(x)\\,dx = 10$.', answer: true, explain: '$F(2) - F(0) = 11 - 1 = 10$.' },
          { text: '$F(3) = 18$.', answer: false, explain: '$F(3) = 9 + 9 + 1 = 19$.' }
        ]
      },
      {
        uid: 'gk2_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, cho hai mặt phẳng $(P): 2x - y + 2z - 4 = 0$ và $(Q): 2x - y + 2z + 5 = 0$.',
        items: [
          { text: 'Hai mặt phẳng $(P)$ và $(Q)$ song song với nhau.', answer: true, explain: 'Cùng vectơ pháp tuyến $(2;-1;2)$ và $-4 \\ne 5$.' },
          { text: 'Điểm $O(0;0;0)$ nằm trên mặt phẳng $(P)$.', answer: false, explain: 'Thay $O$ vào $(P)$ được $-4 \\ne 0$.' },
          { text: 'Khoảng cách giữa hai mặt phẳng $(P)$ và $(Q)$ bằng $3$.', answer: true, explain: '$d = \\dfrac{|5 - (-4)|}{\\sqrt{4+1+4}} = \\dfrac{9}{3} = 3$.' },
          { text: 'Mặt phẳng $(R): x + 2y = 0$ vuông góc với $(P)$.', answer: true, explain: '$\\vec{n}_R\\cdot\\vec{n}_P = 1(2) + 2(-1) + 0(2) = 0$.' }
        ]
      },
      {
        uid: 'gk2_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Tính tích phân $\\displaystyle\\int_1^3 (2x - 1)\\,dx$.',
        answer: '6',
        explain: '$(x^2 - x)\\big|_1^3 = (9-3) - (1-1) = 6$.'
      },
      {
        uid: 'gk2_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Khoảng cách từ gốc tọa độ $O(0;0;0)$ đến mặt phẳng $(P): x + 2y - 2z + 9 = 0$ bằng bao nhiêu?',
        answer: '3',
        explain: '$d = \\dfrac{|9|}{\\sqrt{1+4+4}} = \\dfrac{9}{3} = 3$.'
      },
      {
        uid: 'gk2_sa3', qType: 'short', level: 'van-dung',
        question: 'Cho $\\displaystyle\\int_0^2 f(x)\\,dx = 5$ và $\\displaystyle\\int_2^5 f(x)\\,dx = 7$. Tính $\\displaystyle\\int_0^5 f(x)\\,dx$.',
        answer: '12',
        explain: 'Tính chất cộng tích phân: $5 + 7 = 12$.'
      },
      {
        uid: 'gk2_sa4', qType: 'short', level: 'van-dung',
        question: 'Tính diện tích hình phẳng giới hạn bởi $y = 3x^2$, trục $Ox$, $x = 0$ và $x = 2$.',
        answer: '8',
        explain: '$S = \\int_0^2 3x^2\\,dx = x^3\\big|_0^2 = 8$.'
      }
    ]
  },
  {
    id: 'math-12-ck2-interactive',
    category: 'lop-12',
    subCategory: 'ck2',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Cuối Kì 2 Toán 12 (Oxyz đầy đủ + Xác suất Bayes — 12 câu)',
    desc: 'Tổng ôn Cuối kì 2 Toán 12: Đường thẳng, Mặt cầu Oxyz & Xác suất có điều kiện / Công thức Bayes.',
    timeLimit: 45,
    questions: [
      {
        uid: 'ck2_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Đường thẳng $d: \\begin{cases} x = 1 + 2t \\\\ y = -3 + t \\\\ z = 4 - 5t \\end{cases}$ có một vectơ chỉ phương là',
        options: ['$(2; 1; -5)$', '$(1; -3; 4)$', '$(2; -1; 5)$', '$(1; 2; -5)$'],
        answer: 0,
        explain: 'Hệ số của $t$ là $(2; 1; -5)$.'
      },
      {
        uid: 'ck2_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Mặt cầu tâm $I(1; -2; 3)$ bán kính $R = 4$ có phương trình là',
        options: ['$(x-1)^2 + (y+2)^2 + (z-3)^2 = 16$', '$(x+1)^2 + (y-2)^2 + (z+3)^2 = 16$', '$(x-1)^2 + (y+2)^2 + (z-3)^2 = 4$', '$(x+1)^2 + (y-2)^2 + (z+3)^2 = 4$'],
        answer: 0,
        explain: '$R^2 = 4^2 = 16$.'
      },
      {
        uid: 'ck2_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Với hai biến cố $A, B$ độc lập và $P(B) > 0$, khẳng định nào sau đây đúng?',
        options: ['$P(A|B) = P(A)$', '$P(A|B) = P(B)$', '$P(A|B) = 0$', '$P(A|B) = 1$'],
        answer: 0,
        explain: 'Vì $A, B$ độc lập nên $P(A\\cap B) = P(A)P(B) \\Rightarrow P(A|B) = P(A)$.'
      },
      {
        uid: 'ck2_4', qType: 'mcq', level: 'thong-hieu',
        question: 'Góc giữa hai đường thẳng có vectơ chỉ phương $\\vec{u}_1 = (1; 0; 1)$ và $\\vec{u}_2 = (0; 1; 1)$ bằng',
        options: ['$60^\\circ$', '$45^\\circ$', '$30^\\circ$', '$90^\\circ$'],
        answer: 0,
        explain: '$\\cos\\varphi = \\dfrac{|0+0+1|}{\\sqrt{2}\\cdot\\sqrt{2}} = \\dfrac{1}{2} \\Rightarrow \\varphi = 60^\\circ$.'
      },
      {
        uid: 'ck2_5', qType: 'mcq', level: 'thong-hieu',
        question: 'Cho $P(A) = 0{,}5$, $P(B|A) = 0{,}4$. Khi đó $P(A \\cap B)$ bằng',
        options: ['$0{,}2$', '$0{,}9$', '$0{,}8$', '$0{,}1$'],
        answer: 0,
        explain: '$P(A\\cap B) = P(A)\\cdot P(B|A) = 0{,}5 \\cdot 0{,}4 = 0{,}2$.'
      },
      {
        uid: 'ck2_6', qType: 'mcq', level: 'thong-hieu',
        question: 'Mặt cầu $(S): x^2 + y^2 + z^2 - 2x + 4y - 6z - 2 = 0$ có bán kính $R$ bằng',
        options: ['$4$', '$16$', '$2\\sqrt{3}$', '$3$'],
        answer: 0,
        explain: 'Tâm $I(1;-2;3)$, $d = -2 \\Rightarrow R = \\sqrt{1^2+(-2)^2+3^2 - (-2)} = \\sqrt{16} = 4$.'
      },
      {
        uid: 'ck2_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Trong không gian $Oxyz$, cho mặt cầu $(S): (x-1)^2 + y^2 + (z+2)^2 = 25$ và mặt phẳng $(P): 3x + 4y - 18 = 0$.',
        items: [
          { text: 'Mặt cầu $(S)$ có tâm $I(1; 0; -2)$ và bán kính $R = 5$.', answer: true, explain: 'Đúng.' },
          { text: 'Khoảng cách từ tâm $I$ đến mặt phẳng $(P)$ bằng $3$.', answer: true, explain: '$d(I,(P)) = \\dfrac{|3(1)+4(0)-18|}{\\sqrt{3^2+4^2}} = \\dfrac{15}{5} = 3$.' },
          { text: 'Mặt phẳng $(P)$ cắt mặt cầu $(S)$ theo một đường tròn.', answer: true, explain: 'Vì $d = 3 < R = 5$.' },
          { text: 'Bán kính đường tròn giao tuyến bằng $4$.', answer: true, explain: '$r = \\sqrt{R^2 - d^2} = \\sqrt{25 - 9} = 4$.' }
        ]
      },
      {
        uid: 'ck2_tf2', qType: 'tf', level: 'van-dung',
        question: 'Một lớp học có $40\\%$ học sinh nam và $60\\%$ học sinh nữ. Tỉ lệ học sinh giỏi Toán ở nam là $30\\%$, ở nữ là $20\\%$. Chọn ngẫu nhiên 1 học sinh.',
        items: [
          { text: 'Xác suất chọn được học sinh nam và giỏi Toán là $0{,}12$.', answer: true, explain: '$0{,}4 \\cdot 0{,}3 = 0{,}12$.' },
          { text: 'Xác suất chọn được học sinh nữ và giỏi Toán là $0{,}12$.', answer: true, explain: '$0{,}6 \\cdot 0{,}2 = 0{,}12$.' },
          { text: 'Xác suất chọn được học sinh giỏi Toán là $0{,}24$.', answer: true, explain: '$P(G) = 0{,}12 + 0{,}12 = 0{,}24$.' },
          { text: 'Biết học sinh được chọn giỏi Toán, xác suất đó là học sinh nam bằng $0{,}5$.', answer: true, explain: 'Theo Bayes: $P(\\text{Nam}|G) = \\dfrac{0{,}12}{0{,}24} = 0{,}5$.' }
        ]
      },
      {
        uid: 'ck2_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Mặt cầu đường kính $AB$ với $A(1; 0; 2)$ và $B(5; 0; 2)$ có bán kính bằng bao nhiêu?',
        answer: '2',
        explain: '$AB = 4 \\Rightarrow R = AB/2 = 2$.'
      },
      {
        uid: 'ck2_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Cho $P(A) = 0{,}5$, $P(B) = 0{,}6$, $P(A \\cap B) = 0{,}3$. Tính $P(B|A)$.',
        answer: '0.6',
        accept: ['0.6', '0,6'],
        explain: '$P(B|A) = \\dfrac{0{,}3}{0{,}5} = 0{,}6$.'
      },
      {
        uid: 'ck2_sa3', qType: 'short', level: 'van-dung',
        question: 'Trong không gian $Oxyz$, góc giữa đường thẳng $d$ có $\\vec{u} = (1; 0; 0)$ và mặt phẳng $(P): x + y\\sqrt{3} = 0$ bằng bao nhiêu độ?',
        answer: '30',
        explain: '$\\sin\\alpha = \\dfrac{|1|}{1\\cdot 2} = \\dfrac{1}{2} \\Rightarrow \\alpha = 30^\\circ$.'
      },
      {
        uid: 'ck2_sa4', qType: 'short', level: 'van-dung',
        question: 'Gieo một con xúc xắc cân đối. Biết số chấm xuất hiện là số chẵn, xác suất để số chấm đó lớn hơn $3$ bằng bao nhiêu? (Làm tròn đến hàng phần trăm)',
        answer: '0.67',
        accept: ['0.67', '0,67', '2/3'],
        explain: 'Không gian điều kiện $\\{2, 4, 6\\}$ (3 phần tử), lớn hơn 3 có $\\{4, 6\\}$ (2 phần tử) $\\Rightarrow 2/3 \\approx 0{,}67$.'
      }
    ]
  }
];
