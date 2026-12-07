// Sổ Tay Công Thức Toán 12 (Chương trình GDPT 2018) — Render bằng KaTeX
window.MATH_FORMULAS = [
  {
    id: 'ham-so',
    title: '1. Ứng dụng đạo hàm & Khảo sát hàm số',
    items: [
      { name: 'Tính đơn điệu', latex: "f'(x) \\ge 0 \\; \\forall x \\in K \\text{ (bằng 0 tại hữu hạn điểm)} \\Rightarrow f \\text{ đồng biến trên } K" },
      { name: 'Tiệm cận đứng', latex: "\\lim_{x \\to x_0^+} f(x) = \\pm\\infty \\text{ hoặc } \\lim_{x \\to x_0^-} f(x) = \\pm\\infty \\Rightarrow x = x_0" },
      { name: 'Tiệm cận ngang', latex: "\\lim_{x \\to +\\infty} f(x) = y_0 \\text{ hoặc } \\lim_{x \\to -\\infty} f(x) = y_0 \\Rightarrow y = y_0" },
      { name: 'Tiệm cận xiên', latex: "y = ax + b \\text{ với } a = \\lim_{x \\to \\pm\\infty} \\frac{f(x)}{x}, \\; b = \\lim_{x \\to \\pm\\infty} [f(x) - ax]" },
      { name: 'Hàm phân thức bậc 1/1', latex: "y = \\frac{ax+b}{cx+d} \\Rightarrow y' = \\frac{ad-bc}{(cx+d)^2}, \\; \\text{TCĐ: } x=-\\frac{d}{c}, \\; \\text{TCN: } y=\\frac{a}{c}" }
    ]
  },
  {
    id: 'nguyen-ham',
    title: '2. Nguyên hàm & Tích phân',
    items: [
      { name: 'Nguyên hàm cơ bản', latex: "\\int x^{\\alpha}dx = \\frac{x^{\\alpha+1}}{\\alpha+1}+C \\; (\\alpha \\ne -1), \\quad \\int \\frac{1}{x}dx = \\ln|x|+C" },
      { name: 'Hàm mũ & lượng giác', latex: "\\int e^x dx = e^x + C, \\quad \\int a^x dx = \\frac{a^x}{\\ln a}+C, \\quad \\int \\cos x dx = \\sin x + C" },
      { name: 'Công thức Newton – Leibniz', latex: "\\int_a^b f(x)dx = F(b) - F(a)" },
      { name: 'Diện tích hình phẳng', latex: "S = \\int_a^b |f(x) - g(x)|\\,dx" },
      { name: 'Thể tích khối tròn xoay (Ox)', latex: "V = \\pi \\int_a^b [f(x)]^2\\,dx" }
    ]
  },
  {
    id: 'oxyz',
    title: '3. Vectơ & Phương pháp tọa độ Oxyz',
    items: [
      { name: 'Tích vô hướng & góc', latex: "\\vec{a}\\cdot\\vec{b} = x_1x_2 + y_1y_2 + z_1z_2, \\quad \\cos(\\vec{a},\\vec{b}) = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}" },
      { name: 'Phương trình mặt phẳng', latex: "A(x-x_0) + B(y-y_0) + C(z-z_0) = 0, \\quad \\vec{n}=(A;B;C)" },
      { name: 'Khoảng cách từ điểm đến mặt phẳng', latex: "d(M,(P)) = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2+B^2+C^2}}" },
      { name: 'Phương trình đường thẳng', latex: "\\frac{x-x_0}{a} = \\frac{y-y_0}{b} = \\frac{z-z_0}{c}, \\quad \\vec{u}=(a;b;c)" },
      { name: 'Phương trình mặt cầu', latex: "(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2 \\; (\\text{tâm } I(a;b;c), \\text{ bán kính } R)" }
    ]
  },
  {
    id: 'thong-ke',
    title: '4. Thống kê mẫu số liệu ghép nhóm',
    items: [
      { name: 'Khoảng biến thiên', latex: "R = u_{k+1} - u_1 \\quad (\\text{đầu mút phải cuối} - \\text{đầu mút trái đầu})" },
      { name: 'Khoảng tứ phân vị', latex: "\\Delta_Q = Q_3 - Q_1, \\quad Q_r = u_m + \\frac{\\frac{rn}{4} - C}{n_m}(u_{m+1}-u_m)" },
      { name: 'Phương sai mẫu ghép nhóm', latex: "s^2 = \\frac{1}{n}\\sum_{i=1}^k n_i(c_i - \\bar{x})^2 = \\frac{1}{n}\\sum_{i=1}^k n_i c_i^2 - \\bar{x}^2" },
      { name: 'Độ lệch chuẩn', latex: "s = \\sqrt{s^2}" }
    ]
  },
  {
    id: 'xac-suat',
    title: '5. Xác suất có điều kiện & Công thức Bayes',
    items: [
      { name: 'Xác suất có điều kiện', latex: "P(A|B) = \\frac{P(A \\cap B)}{P(B)} \\quad (P(B) > 0)" },
      { name: 'Công thức nhân xác suất', latex: "P(A \\cap B) = P(B)\\cdot P(A|B) = P(A)\\cdot P(B|A)" },
      { name: 'Công thức xác suất toàn phần', latex: "P(A) = P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})" },
      { name: 'Công thức Bayes', latex: "P(B|A) = \\frac{P(B)\\cdot P(A|B)}{P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})}" }
    ]
  }
];
