// Sổ Tay Công Thức Vật Lí 12 Đầy Đủ & Mở Rộng (GDPT 2018 + Giải Nhanh THPT)
window.PHYSICS_FORMULAS = [
  {
    id: 'vat-li-nhiet',
    title: 'Chương 1: Vật lí nhiệt',
    items: [
      { name: 'Định luật I Nhiệt động lực học', latex: "\\Delta U = A + Q \\quad (Q>0: \\text{nhận nhiệt}; \\; A>0: \\text{nhận công})" },
      { name: 'Chuyển đổi thang nhiệt độ', latex: "T(\\text{K}) = t(^\\circ\\text{C}) + 273{,}15; \\quad t(^\\circ\\text{F}) = 1{,}8\\,t(^\\circ\\text{C}) + 32" },
      { name: 'Nhiệt lượng thu vào / tỏa ra', latex: "Q = m c \\Delta T = m c (t_2 - t_1)" },
      { name: 'Nhiệt nóng chảy riêng', latex: "Q = \\lambda m \\quad (\\lambda \\text{: J/kg})" },
      { name: 'Nhiệt hóa hơi riêng', latex: "Q = L m \\quad (L \\text{: J/kg})" },
      { name: 'Phương trình cân bằng nhiệt', latex: "Q_{\\text{tỏa}} = Q_{\\text{thu}} \\Leftrightarrow \\sum m_i c_i (t_i - t_{cb}) = \\sum m_j c_j (t_{cb} - t_j)" },
      { name: '[Mở rộng] Hiệu suất & Công suất đun nóng', latex: "H = \\frac{Q_{\\text{có ích}}}{Q_{\\text{toàn phần}}} = \\frac{Q_{\\text{có ích}}}{P\\cdot t}, \\quad P = U I = I^2 R" },
      { name: '[Mở rộng] Công cản & Nhiệt do ma sát / rơi tự do', latex: "Q = H\\cdot m g h \\quad \\text{hoặc} \\quad Q = \\frac{1}{2}m(v_1^2 - v_2^2)" }
    ]
  },
  {
    id: 'khi-li-tuong',
    title: 'Chương 2: Khí lí tưởng',
    items: [
      { name: 'Định luật Boyle (Đẳng nhiệt, T = const)', latex: "p_1 V_1 = p_2 V_2 \\Leftrightarrow pV = \\text{const}" },
      { name: 'Định luật Charles (Đẳng áp, p = const)', latex: "\\frac{V_1}{T_1} = \\frac{V_2}{T_2} \\Leftrightarrow \\frac{V}{T} = \\text{const}" },
      { name: '[Mở rộng] Định luật Gay-Lussac (Đẳng tích, V = const)', latex: "\\frac{p_1}{T_1} = \\frac{p_2}{T_2} \\Leftrightarrow \\frac{p}{T} = \\text{const}" },
      { name: 'Phương trình trạng thái khí lí tưởng', latex: "\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}" },
      { name: 'Phương trình Clapeyron', latex: "pV = nRT = \\frac{m}{M}RT \\quad (R = 8{,}31\\text{ J/(mol}\\cdot\\text{K)} = 0{,}082\\text{ atm}\\cdot\\text{L/(mol}\\cdot\\text{K)})" },
      { name: 'Áp suất theo mô hình động học phân tử', latex: "p = \\frac{1}{3}\\mu m \\overline{v^2} = \\frac{2}{3}\\mu \\overline{E_đ} \\quad \\left(\\mu = \\frac{N}{V}\\right)" },
      { name: 'Động năng tịnh tiến trung bình', latex: "\\overline{E_đ} = \\frac{3}{2}kT \\quad (k = 1{,}38\\times 10^{-23}\\text{ J/K})" },
      { name: '[Mở rộng] Tốc độ căn quân phương & Khối lượng riêng', latex: "v_{rms} = \\sqrt{\\overline{v^2}} = \\sqrt{\\frac{3kT}{m}} = \\sqrt{\\frac{3RT}{M}}, \\quad \\rho = \\frac{pM}{RT}" },
      { name: '[Mở rộng] Công trong quá trình đẳng áp & Nội năng khí đơn nguyên tử', latex: "A' = p\\Delta V = nR\\Delta T; \\quad U = \\frac{3}{2}nRT \\Rightarrow \\Delta U = \\frac{3}{2}nR\\Delta T" }
    ]
  },
  {
    id: 'tu-truong',
    title: 'Chương 3: Từ trường & Cảm ứng điện từ',
    items: [
      { name: 'Lực từ tác dụng lên dây dẫn mang dòng điện', latex: "F = B I l \\sin\\alpha \\quad (\\alpha = (\\vec{B}, \\vec{I}))" },
      { name: '[Mở rộng] Cảm ứng từ của các dòng điện đặc biệt', latex: "B_{\\text{thẳng}} = 2\\cdot 10^{-7}\\frac{I}{r}, \\quad B_{\\text{tròn}} = 2\\pi\\cdot 10^{-7}\\frac{NI}{R}, \\quad B_{\\text{ống dây}} = 4\\pi\\cdot 10^{-7}nI" },
      { name: 'Từ thông qua khung dây N vòng', latex: "\\Phi = N B S \\cos\\alpha \\quad (\\text{đơn vị: Wb})" },
      { name: 'Định luật Faraday về cảm ứng điện từ', latex: "e_c = -\\frac{\\Delta\\Phi}{\\Delta t}, \\quad |e_c| = N\\left|\\frac{\\Delta(BS\\cos\\alpha)}{\\Delta t}\\right|, \\quad i_c = \\frac{|e_c|}{R}" },
      { name: '[Mở rộng] Suất điện động cảm ứng thanh dẫn chuyển động', latex: "|e_c| = B l v \\sin\\theta" },
      { name: 'Dòng điện xoay chiều & Giá trị hiệu dụng', latex: "i = I_0\\cos(\\omega t + \\varphi_i), \\quad I = \\frac{I_0}{\\sqrt{2}}, \\quad U = \\frac{U_0}{\\sqrt{2}}, \\quad f = \\frac{\\omega}{2\\pi} = \\frac{1}{T}" },
      { name: 'Công suất & Máy biến áp lí tưởng', latex: "P = UI\\cos\\varphi, \\quad \\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}" },
      { name: '[Mở rộng] Lực Lorentz & Quỹ đạo hạt mang điện trong từ trường', latex: "f = |q| v B \\sin\\alpha; \\quad \\text{Khi } \\vec{v}\\perp\\vec{B}: \\; R = \\frac{mv}{|q|B}, \\; T = \\frac{2\\pi m}{|q|B}" },
      { name: '[Mở rộng] Sóng điện từ', latex: "\\lambda = cT = \\frac{c}{f} \\quad (c = 3\\times 10^8\\text{ m/s})" }
    ]
  },
  {
    id: 'hat-nhan',
    title: 'Chương 4: Vật lí hạt nhân',
    items: [
      { name: 'Cấu tạo & Bán kính hạt nhân', latex: "{}^{A}_{Z}X \\text{ có } Z \\text{ proton, } N = A - Z \\text{ neutron}; \\quad R = R_0 A^{1/3} \\; (R_0 \\approx 1{,}2\\times 10^{-15}\\text{ m})" },
      { name: 'Hệ thức Einstein & Đơn vị khối lượng nguyên tử', latex: "E = mc^2; \\quad 1\\text{ amu } c^2 = 931{,}5\\text{ MeV}" },
      { name: 'Độ hụt khối, Năng lượng liên kết & NLLK riêng', latex: "\\Delta m = Z m_p + (A-Z)m_n - m_X; \\quad E_{lk} = \\Delta m c^2; \\quad E_{lkr} = \\frac{E_{lk}}{A}" },
      { name: 'Năng lượng phản ứng hạt nhân', latex: "\\Delta E = (m_{\\text{trước}} - m_{\\text{sau}})c^2 = \\sum E_{lk\\text{ sau}} - \\sum E_{lk\\text{ trước}} = \\sum K_{\\text{sau}} - \\sum K_{\\text{trước}}" },
      { name: 'Định luật phóng xạ (số hạt & khối lượng)', latex: "N(t) = N_0 2^{-t/T} = N_0 e^{-\\lambda t}, \\quad m(t) = m_0 2^{-t/T}, \\quad \\lambda = \\frac{\\ln 2}{T}" },
      { name: 'Độ phóng xạ', latex: "H(t) = \\lambda N(t) = H_0 2^{-t/T} = H_0 e^{-\\lambda t} \\quad (1\\text{ Ci} = 3{,}7\\times 10^{10}\\text{ Bq})" },
      { name: '[Mở rộng] Số hạt bị phân rã & Tỉ số hạt nhân con / mẹ', latex: "\\Delta N = N_0(1 - 2^{-t/T}); \\quad \\frac{N_{\\text{con}}}{N_{\\text{mẹ}}} = 2^{t/T} - 1; \\quad \\frac{m_{\\text{con}}}{m_{\\text{mẹ}}} = \\frac{A_{\\text{con}}}{A_{\\text{mẹ}}}(2^{t/T}-1)" },
      { name: '[Mở rộng] Định tuổi cổ vật Carbon-14', latex: "t = \\frac{T}{\\ln 2}\\ln\\left(\\frac{H_0}{H}\\right) \\quad (T_{^{14}\\text{C}} \\approx 5730\\text{ năm})" }
    ]
  }
];
