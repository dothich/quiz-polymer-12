// Sổ Tay Công Thức Toán 12 Đầy Đủ & Mở Rộng (GDPT 2018 + Giải Nhanh THPT)
window.MATH_FORMULAS = [
  {
    id: 'ham-so',
    title: 'Chương 1: Ứng dụng đạo hàm & Khảo sát hàm số',
    items: [
      { name: 'Điều kiện đơn điệu', latex: "f'(x) \\ge 0 \\; \\forall x \\in K \\text{ (bằng 0 tại hữu hạn điểm)} \\Rightarrow f \\text{ đồng biến trên } K" },
      { name: 'Cực trị hàm số', latex: "f'(x_0) = 0 \\text{ và } f'(x) \\text{ đổi dấu qua } x_0; \\quad f''(x_0) > 0 \\Rightarrow \\text{Cực tiểu}, \\; f''(x_0) < 0 \\Rightarrow \\text{Cực đại}" },
      { name: 'Tiệm cận đứng & ngang', latex: "\\text{TCĐ: } \\lim_{x \\to x_0^{\\pm}} f(x) = \\pm\\infty \\Rightarrow x = x_0; \\quad \\text{TCN: } \\lim_{x \\to \\pm\\infty} f(x) = y_0 \\Rightarrow y = y_0" },
      { name: 'Tiệm cận xiên', latex: "y = ax + b \\text{ với } a = \\lim_{x \\to \\pm\\infty} \\frac{f(x)}{x} \\ne 0, \\quad b = \\lim_{x \\to \\pm\\infty} [f(x) - ax]" },
      { name: 'Hàm phân thức bậc 1/1', latex: "y = \\frac{ax+b}{cx+d} \\Rightarrow y' = \\frac{ad-bc}{(cx+d)^2}, \\; \\text{TCĐ: } x=-\\frac{d}{c}, \\; \\text{TCN: } y=\\frac{a}{c}, \\; \\text{Tâm ĐX: } I\\left(-\\frac{d}{c};\\frac{a}{c}\\right)" },
      { name: '[Mở rộng] Cực trị hàm bậc 3', latex: "y = ax^3+bx^2+cx+d \\text{ có 2 cực trị } \\Leftrightarrow \\Delta_{y'} = b^2 - 3ac > 0; \\quad \\text{Điểm uốn } I\\left(-\\frac{b}{3a}; y_I\\right)" },
      { name: '[Mở rộng] Đường thẳng đi qua 2 cực trị bậc 3', latex: "y = \\left(\\frac{2c}{3} - \\frac{2b^2}{9a}\\right)x + d - \\frac{bc}{9a} \\quad (\\text{phần dư khi chia } y \\text{ cho } y')" },
      { name: '[Mở rộng] Hàm phân thức bậc 2/1', latex: "y = \\frac{ax^2+bx+c}{mx+n} = px + q + \\frac{r}{mx+n} \\Rightarrow \\text{TCX: } y = px+q, \\; \\text{Điểm cực trị thỏa } y_{\\text{CT}} = \\frac{2ax+b}{m}" }
    ]
  },
  {
    id: 'nguyen-ham',
    title: 'Chương 2: Nguyên hàm – Tích phân & Ứng dụng',
    items: [
      { name: 'Nguyên hàm hàm lũy thừa & logarit', latex: "\\int x^{\\alpha}dx = \\frac{x^{\\alpha+1}}{\\alpha+1}+C \\; (\\alpha \\ne -1), \\quad \\int \\frac{1}{x}dx = \\ln|x|+C" },
      { name: 'Nguyên hàm mũ & lượng giác', latex: "\\int e^x dx = e^x+C, \\quad \\int a^x dx = \\frac{a^x}{\\ln a}+C, \\quad \\int \\cos x dx = \\sin x+C, \\quad \\int \\sin x dx = -\\cos x+C" },
      { name: 'Nguyên hàm phân thức đặc biệt', latex: "\\int \\frac{1}{\\cos^2 x}dx = \\tan x+C, \\quad \\int \\frac{1}{\\sin^2 x}dx = -\\cot x+C" },
      { name: '[Mở rộng] Nguyên hàm hàm hợp bậc nhất', latex: "\\int f(ax+b)\\,dx = \\frac{1}{a}F(ax+b) + C \\quad (a \\ne 0)" },
      { name: 'Định lí Newton – Leibniz', latex: "\\int_a^b f(x)dx = F(b) - F(a), \\quad \\int_a^b f(x)dx = \\int_a^c f(x)dx + \\int_c^b f(x)dx" },
      { name: 'Ứng dụng tính diện tích hình phẳng', latex: "S = \\int_a^b |f(x) - g(x)|\\,dx" },
      { name: 'Thể tích vật thể & khối tròn xoay', latex: "V_{\\text{vật thể}} = \\int_a^b S(x)\\,dx, \\quad V_{\\text{tròn xoay } Ox} = \\pi \\int_a^b [f(x)]^2\\,dx" },
      { name: '[Mở rộng] Ứng dụng chuyển động', latex: "v(t) = s'(t), \\; a(t) = v'(t) \\Rightarrow \\text{Quãng đường } S = \\int_{t_1}^{t_2} |v(t)|\\,dt" }
    ]
  },
  {
    id: 'oxyz',
    title: 'Chương 3: Vectơ & Phương pháp tọa độ Oxyz',
    items: [
      { name: 'Tích vô hướng & Tích có hướng', latex: "\\vec{a}\\cdot\\vec{b} = x_1x_2+y_1y_2+z_1z_2; \\quad [\\vec{a},\\vec{b}] = \\left(\\begin{vmatrix}y_1&z_1\\\\y_2&z_2\\end{vmatrix}; \\begin{vmatrix}z_1&x_1\\\\z_2&x_2\\end{vmatrix}; \\begin{vmatrix}x_1&y_1\\\\x_2&y_2\\end{vmatrix}\\right)" },
      { name: 'Phương trình mặt phẳng', latex: "A(x-x_0)+B(y-y_0)+C(z-z_0)=0; \\quad \\text{Đoạn chắn: } \\frac{x}{a}+\\frac{y}{b}+\\frac{z}{c}=1" },
      { name: 'Khoảng cách điểm đến mặt phẳng', latex: "d(M,(P)) = \\frac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}" },
      { name: 'Phương trình đường thẳng', latex: "\\begin{cases} x=x_0+at \\\\ y=y_0+bt \\\\ z=z_0+ct \\end{cases} \\quad \\text{hoặc} \\quad \\frac{x-x_0}{a}=\\frac{y-y_0}{b}=\\frac{z-z_0}{c}" },
      { name: 'Phương trình mặt cầu', latex: "(x-a)^2+(y-b)^2+(z-c)^2 = R^2; \\quad x^2+y^2+z^2-2ax-2by-2cz+d=0 \\Rightarrow R=\\sqrt{a^2+b^2+c^2-d}" },
      { name: '[Mở rộng] Các công thức góc trong Oxyz', latex: "\\cos(d_1,d_2)=\\frac{|\\vec{u}_1\\cdot\\vec{u}_2|}{|\\vec{u}_1||\\vec{u}_2|}, \\; \\cos((P),(Q))=\\frac{|\\vec{n}_1\\cdot\\vec{n}_2|}{|\\vec{n}_1||\\vec{n}_2|}, \\; \\sin(d,(P))=\\frac{|\\vec{u}\\cdot\\vec{n}|}{|\\vec{u}||\\vec{n}|}" },
      { name: '[Mở rộng] Khoảng cách điểm–đường & 2 đường chéo nhau', latex: "d(M,d) = \\frac{|[\\overrightarrow{AM},\\vec{u}]|}{|\\vec{u}|}, \\quad d(d_1,d_2) = \\frac{|[\\vec{u}_1,\\vec{u}_2]\\cdot\\overrightarrow{M_1M_2}|}{|[\\vec{u}_1,\\vec{u}_2]|}" },
      { name: '[Mở rộng] Diện tích tam giác & Thể tích tứ diện', latex: "S_{\\triangle ABC} = \\frac{1}{2}|[\\overrightarrow{AB},\\overrightarrow{AC}]|, \\quad V_{ABCD} = \\frac{1}{6}|[\\overrightarrow{AB},\\overrightarrow{AC}]\\cdot\\overrightarrow{AD}|" }
    ]
  },
  {
    id: 'thong-ke',
    title: 'Chương 4: Thống kê mẫu số liệu ghép nhóm',
    items: [
      { name: 'Số trung bình cộng', latex: "\\bar{x} = \\frac{n_1c_1 + n_2c_2 + \\dots + n_kc_k}{n} \\quad \\left(c_i = \\frac{u_i + u_{i+1}}{2}\\right)" },
      { name: 'Khoảng biến thiên', latex: "R = u_{k+1} - u_1" },
      { name: 'Tứ phân vị & Khoảng tứ phân vị', latex: "Q_r = u_m + \\frac{\\frac{rn}{4} - C}{n_m}(u_{m+1}-u_m) \\; (r=1,2,3), \\quad \\Delta_Q = Q_3 - Q_1" },
      { name: 'Phương sai & Độ lệch chuẩn', latex: "s^2 = \\frac{1}{n}\\sum_{i=1}^k n_i(c_i - \\bar{x})^2 = \\frac{1}{n}\\sum_{i=1}^k n_i c_i^2 - \\bar{x}^2, \\quad s = \\sqrt{s^2}" },
      { name: '[Mở rộng] Mốt & Giá trị ngoại lệ', latex: "M_o = u_m + \\frac{n_m - n_{m-1}}{(n_m-n_{m-1})+(n_m-n_{m+1})}(u_{m+1}-u_m); \\quad x \\text{ ngoại lệ nếu } x > Q_3 + 1{,}5\\Delta_Q \\text{ hoặc } x < Q_1 - 1{,}5\\Delta_Q" }
    ]
  },
  {
    id: 'xac-suat',
    title: 'Chương 5: Xác suất có điều kiện & Công thức Bayes',
    items: [
      { name: 'Xác suất có điều kiện', latex: "P(A|B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{n(A \\cap B)}{n(B)} \\quad (P(B) > 0)" },
      { name: 'Công thức nhân xác suất', latex: "P(A \\cap B) = P(B)\\cdot P(A|B) = P(A)\\cdot P(B|A)" },
      { name: 'Công thức xác suất toàn phần', latex: "P(A) = P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})" },
      { name: 'Công thức Bayes', latex: "P(B|A) = \\frac{P(B)\\cdot P(A|B)}{P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})}" },
      { name: '[Mở rộng] Biến cố độc lập & Công thức cộng', latex: "A, B \\text{ độc lập } \\Leftrightarrow P(A\\cap B) = P(A)P(B); \\quad P(A\\cup B) = P(A)+P(B)-P(A\\cap B)" }
    ]
  },
  {
    id: 'mo-rong-thpt',
    title: 'Chương 6 (Mở rộng ôn THPT): Mũ – Logarit, Cấp số & Hình khối',
    items: [
      { name: 'Công thức Logarit cốt lõi', latex: "\\log_a(bc)=\\log_a b + \\log_a c, \\quad \\log_a b^\\alpha = \\alpha\\log_a b, \\quad \\log_a b = \\frac{\\ln b}{\\ln a}" },
      { name: 'Lãi kép & Tăng trưởng', latex: "T = A(1 + r)^n, \\quad N(t) = N_0 e^{rt}" },
      { name: 'Cấp số cộng & Cấp số nhân', latex: "u_n = u_1+(n-1)d, \\; S_n = \\frac{n(u_1+u_n)}{2}; \\quad u_n = u_1 q^{n-1}, \\; S_n = u_1\\frac{1-q^n}{1-q}" },
      { name: 'Thể tích Khối chóp, Lăng trụ, Nón, Trụ, Cầu', latex: "V_{\\text{chóp}} = \\frac{1}{3}Bh, \\; V_{\\text{trụ}} = \\pi R^2 h, \\; V_{\\text{nón}} = \\frac{1}{3}\\pi R^2 h, \\; V_{\\text{cầu}} = \\frac{4}{3}\\pi R^3" }
    ]
  }
];
