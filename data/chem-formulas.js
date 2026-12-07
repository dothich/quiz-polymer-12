// Sổ Tay Công Thức Hóa Học 12 Đầy Đủ & Mở Rộng (GDPT 2018)
window.CHEM_FORMULAS = [
  {
    id: 'ester-lipid',
    title: 'Chương 1: Ester – Lipid',
    items: [
      { name: 'Ester no, đơn chức, mạch hở', latex: "\\text{C}_n\\text{H}_{2n}\\text{O}_2 \\; (n \\ge 2) \\quad \\text{hoặc} \\quad \\text{RCOOR}'" },
      { name: 'Phản ứng xà phòng hóa', latex: "\\text{RCOOR}' + \\text{NaOH} \\xrightarrow{t^\\circ} \\text{RCOONa} + \\text{R}'\\text{OH}" },
      { name: 'Chất béo (Triglyceride)', latex: "(\\text{RCOO})_3\\text{C}_3\\text{H}_5 + 3\\text{NaOH} \\xrightarrow{t^\\circ} 3\\text{RCOONa} + \\text{C}_3\\text{H}_5(\\text{OH})_3" },
      { name: '[Mở rộng] Bảo toàn khối lượng xà phòng hóa', latex: "m_{\\text{chất béo}} + m_{\\text{NaOH}} = m_{\\text{muối}} + m_{\\text{glycerol}}; \\quad n_{\\text{NaOH}} = 3n_{\\text{chất béo}} = 3n_{\\text{glycerol}}" }
    ]
  },
  {
    id: 'carbohydrate',
    title: 'Chương 2: Carbohydrate',
    items: [
      { name: 'Công thức các đại diện chính', latex: "\\text{Glucose/Fructose: } \\text{C}_6\\text{H}_{12}\\text{O}_6; \\; \\text{Saccharose/Maltose: } \\text{C}_{12}\\text{H}_{22}\\text{O}_{11}; \\; \\text{Tinh bột/Cellulose: } (\\text{C}_6\\text{H}_{10}\\text{O}_5)_n" },
      { name: 'Phản ứng tráng bạc & Lên men', latex: "1\\text{ Glucose} \\to 2\\text{Ag}; \\quad \\text{C}_6\\text{H}_{12}\\text{O}_6 \\xrightarrow{\\text{enzyme}} 2\\text{C}_2\\text{H}_5\\text{OH} + 2\\text{CO}_2" },
      { name: '[Mở rộng] Điều chế Cellulose trinitrate', latex: "[\\text{C}_6\\text{H}_7\\text{O}_2(\\text{OH})_3]_n + 3n\\text{HNO}_3 \\xrightarrow{\\text{H}_2\\text{SO}_4\\text{ đặc}, t^\\circ} [\\text{C}_6\\text{H}_7\\text{O}_2(\\text{ONO}_2)_3]_n + 3n\\text{H}_2\\text{O} \\; (M_{\\text{mắt xích}} = 297)" }
    ]
  },
  {
    id: 'nitrogen',
    title: 'Chương 3: Hợp chất chứa Nitrogen (Amine – Amino acid – Peptide)',
    items: [
      { name: 'Amine no, đơn chức, mạch hở', latex: "\\text{C}_n\\text{H}_{2n+3}\\text{N} \\quad (M = 14n + 17)" },
      { name: 'Các α-amino acid hay gặp', latex: "\\text{Gly (75)}, \\; \\text{Ala (89)}, \\; \\text{Val (117)}, \\; \\text{Lys (146)}, \\; \\text{Glu (147)}" },
      { name: '[Mở rộng] Thủy phân k-peptide mạch hở', latex: "\\text{Peptide} + (k-1)\\text{H}_2\\text{O} \\to k\\text{ amino acid}; \\quad \\text{Phản ứng màu Biuret: } k \\ge 3 \\text{ (tripeptide trở lên)}" }
    ]
  },
  {
    id: 'polymer',
    title: 'Chương 4: Đại cương & Vật liệu Polymer',
    items: [
      { name: 'Hệ số polymer hóa (số mắt xích)', latex: "n = \\frac{M_{\\text{polymer}}}{M_{\\text{mắt xích}}} \\quad (\\text{PE: } 28, \\; \\text{PP: } 42, \\; \\text{PVC: } 62{,}5, \\; \\text{PS: } 104, \\; \\text{PMMA: } 100)" },
      { name: 'Phân loại theo nguồn gốc', latex: "\\text{Thiên nhiên (tinh bột, cellulose, tơ tằm, len, bông, cao su TN)} \\; | \\; \\text{Bán TH (visco, acetate)} \\; | \\; \\text{Tổng hợp}" },
      { name: 'Điều kiện Trùng hợp vs Trùng ngưng', latex: "\\text{Trùng hợp: có liên kết bội hoặc vòng kém bền} \\quad | \\quad \\text{Trùng ngưng: có ít nhất 2 nhóm chức phản ứng (tách } \\text{H}_2\\text{O}\\text{)}" },
      { name: '[Mở rộng] 3 loại phản ứng của Polymer', latex: "\\text{Cắt mạch (thủy phân tinh bột/polyamide, nhiệt phân PS)} \\; | \\; \\text{Tăng mạch (lưu hóa cao su tạo cầu } -\\text{S}-\\text{S}-\\text{)} \\; | \\; \\text{Giữ nguyên mạch (thủy phân PVAc)}" },
      { name: '[Mở rộng] Bảng kí hiệu tái chế 6 loại nhựa', latex: "1:\\text{PET} \\; | \\; 2:\\text{HDPE} \\; | \\; 3:\\text{PVC} \\; | \\; 4:\\text{LDPE} \\; | \\; 5:\\text{PP} \\; | \\; 6:\\text{PS}" }
    ]
  },
  {
    id: 'dien-hoa',
    title: 'Chương 5 (Mở rộng): Pin điện & Điện phân',
    items: [
      { name: 'Sức điện động chuẩn của pin Galvani', latex: "E^\\circ_{\\text{pin}} = E^\\circ_{\\text{cathode (+)}} - E^\\circ_{\\text{anode (-)}}" },
      { name: 'Định luật Faraday về điện phân', latex: "m = \\frac{A I t}{n F}, \\quad n_e = \\frac{I t}{F} \\quad (F = 96500\\text{ C/mol})" }
    ]
  }
];
