// Ngân hàng 5 Đề Vật Lí 12 & Tốt nghiệp THPT tương tác trực tiếp (KaTeX + 3 phần + lời giải chi tiết từng câu)
window.PHYSICS_INTERACTIVE_EXAMS = [
  {
    id: 'phys-tn-2025-standard',
    category: 'tot-nghiep',
    subCategory: 'de-that',
    year: 2025,
    curriculum: '2018',
    title: 'Đề Chuẩn Tốt Nghiệp THPT 2025–2026 môn Vật lí (Làm trực tiếp 3 phần — 20 câu)',
    desc: 'Phủ trọn 4 chương Vật lí 12 (CT mới 2018): 12 câu 4 lựa chọn + 4 câu Đúng/Sai + 4 câu Trả lời ngắn, có lời giải chi tiết để dò ngay khi sai.',
    timeLimit: 50,
    questions: [
      {
        uid: 'ptn_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Theo định luật I của nhiệt động lực học $\\Delta U = A + Q$, quy ước dấu nào sau đây đúng khi vật <strong>nhận nhiệt lượng</strong> và <strong>thực hiện công</strong>?',
        options: ['$Q > 0$ và $A < 0$', '$Q > 0$ và $A > 0$', '$Q < 0$ và $A < 0$', '$Q < 0$ và $A > 0$'],
        answer: 0,
        explain: 'Vật nhận nhiệt $\\Rightarrow Q > 0$; vật thực hiện công (truyền công ra ngoài) $\\Rightarrow A < 0$.'
      },
      {
        uid: 'ptn_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Nhiệt độ $27^\\circ\\text{C}$ tương ứng với bao nhiêu Kelvin (K) trong thang nhiệt độ tuyệt đối?',
        options: ['$300\\text{ K}$', '$246\\text{ K}$', '$273\\text{ K}$', '$327\\text{ K}$'],
        answer: 0,
        explain: '$T(\\text{K}) = t(^\\circ\\text{C}) + 273 = 27 + 273 = 300\\text{ K}$.'
      },
      {
        uid: 'ptn_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong quá trình đẳng nhiệt của một lượng khí lí tưởng xác định, áp suất $p$ và thể tích $V$ liên hệ theo hệ thức nào?',
        options: ['$pV = \\text{hằng số}$', '$\\dfrac{p}{V} = \\text{hằng số}$', '$p + V = \\text{hằng số}$', '$pV^2 = \\text{hằng số}$'],
        answer: 0,
        explain: 'Định luật Boyle: ở nhiệt độ không đổi, áp suất tỉ lệ nghịch với thể tích ($p_1V_1 = p_2V_2$).'
      },
      {
        uid: 'ptn_4', qType: 'mcq', level: 'nhan-biet',
        question: 'Động năng tịnh tiến trung bình của phân tử khí lí tưởng ở nhiệt độ tuyệt đối $T$ được tính bằng công thức',
        options: ['$\\overline{E_đ} = \\dfrac{3}{2}kT$', '$\\overline{E_đ} = \\dfrac{1}{2}kT$', '$\\overline{E_đ} = 3kT$', '$\\overline{E_đ} = \\dfrac{3}{2}RT$'],
        answer: 0,
        explain: 'Công thức động học phân tử: $\\overline{E_đ} = \\dfrac{3}{2}kT$ với $k = 1{,}38\\times 10^{-23}\\text{ J/K}$.'
      },
      {
        uid: 'ptn_5', qType: 'mcq', level: 'nhan-biet',
        question: 'Độ lớn lực từ tác dụng lên một đoạn dây dẫn thẳng dài $l$ mang dòng điện $I$ đặt trong từ trường đều $\\vec{B}$ hợp với $\\vec{B}$ góc $\\alpha$ là',
        options: ['$F = BIl\\sin\\alpha$', '$F = BIl\\cos\\alpha$', '$F = BI\\sin\\alpha$', '$F = BIl\\tan\\alpha$'],
        answer: 0,
        explain: 'Công thức lực từ: $F = BIl\\sin\\alpha$.'
      },
      {
        uid: 'ptn_6', qType: 'mcq', level: 'nhan-biet',
        question: 'Đơn vị đo từ thông $\\Phi$ trong hệ SI là',
        options: ['Vêbe (Wb)', 'Tesla (T)', 'Vôn (V)', 'Ampe (A)'],
        answer: 0,
        explain: 'Từ thông $\\Phi = BS\\cos\\alpha$ có đơn vị là Vêbe ($1\\text{ Wb} = 1\\text{ T}\\cdot\\text{m}^2$).'
      },
      {
        uid: 'ptn_7', qType: 'mcq', level: 'nhan-biet',
        question: 'Dòng điện xoay chiều $i = 4\\sqrt{2}\\cos(100\\pi t)\\text{ (A)}$ có cường độ hiệu dụng bằng',
        options: ['$4\\text{ A}$', '$4\\sqrt{2}\\text{ A}$', '$2\\sqrt{2}\\text{ A}$', '$8\\text{ A}$'],
        answer: 0,
        explain: '$I = \\dfrac{I_0}{\\sqrt{2}} = \\dfrac{4\\sqrt{2}}{\\sqrt{2}} = 4\\text{ A}$.'
      },
      {
        uid: 'ptn_8', qType: 'mcq', level: 'nhan-biet',
        question: 'Hạt nhân $^{235}_{92}\\text{U}$ có số neutron bằng',
        options: ['$143$', '$92$', '$235$', '$327$'],
        answer: 0,
        explain: 'Số neutron $N = A - Z = 235 - 92 = 143$.'
      },
      {
        uid: 'ptn_9', qType: 'mcq', level: 'thong-hieu',
        question: 'Tia phóng xạ nào sau đây <strong>không</strong> bị lệch trong điện trường và từ trường?',
        options: ['Tia $\\gamma$', 'Tia $\\alpha$', 'Tia $\\beta^-$', 'Tia $\\beta^+$'],
        answer: 0,
        explain: 'Tia $\\gamma$ là sóng điện từ không mang điện tích nên không bị lệch trong điện trường và từ trường.'
      },
      {
        uid: 'ptn_10', qType: 'mcq', level: 'thong-hieu',
        question: 'Đại lượng đặc trưng cho mức độ bền vững của hạt nhân là',
        options: ['Năng lượng liên kết riêng', 'Độ hụt khối', 'Năng lượng liên kết', 'Số khối $A$'],
        answer: 0,
        explain: 'Hạt nhân có năng lượng liên kết riêng $E_{lkr} = E_{lk}/A$ càng lớn thì càng bền vững.'
      },
      {
        uid: 'ptn_11', qType: 'mcq', level: 'thong-hieu',
        question: 'Một máy biến áp lí tưởng có số vòng dây cuộn sơ cấp $N_1 = 1000$ vòng, cuộn thứ cấp $N_2 = 200$ vòng. Đặt điện áp hiệu dụng $U_1 = 220\\text{ V}$ vào cuộn sơ cấp thì điện áp hiệu dụng ở cuộn thứ cấp để hở là',
        options: ['$44\\text{ V}$', '$1100\\text{ V}$', '$110\\text{ V}$', '$22\\text{ V}$'],
        answer: 0,
        explain: '$\\dfrac{U_2}{U_1} = \\dfrac{N_2}{N_1} \\Rightarrow U_2 = 220\\cdot\\dfrac{200}{1000} = 44\\text{ V}$.'
      },
      {
        uid: 'ptn_12', qType: 'mcq', level: 'thong-hieu',
        question: 'Một khối khí lí tưởng ở nhiệt độ $27^\\circ\\text{C}$ có thể tích $4\\text{ lít}$. Đun nóng đẳng áp khối khí đến nhiệt độ $127^\\circ\\text{C}$ thì thể tích khí là',
        options: ['$5{,}33\\text{ lít}$', '$18{,}8\\text{ lít}$', '$3\\text{ lít}$', '$6\\text{ lít}$'],
        answer: 0,
        explain: 'Định luật Charles: $T_1 = 300\\text{ K}, T_2 = 400\\text{ K} \\Rightarrow V_2 = V_1\\dfrac{T_2}{T_1} = 4\\cdot\\dfrac{400}{300} \\approx 5{,}33\\text{ lít}$.'
      },
      // PHẦN II: 4 câu Đúng/Sai
      {
        uid: 'ptn_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Dùng ấm điện công suất $1000\\text{ W}$ (hiệu suất $84\\%$) để đun $2\\text{ kg}$ nước từ $20^\\circ\\text{C}$ đến $100^\\circ\\text{C}$. Biết nhiệt dung riêng của nước là $c = 4200\\text{ J/(kg}\\cdot\\text{K)}$.',
        items: [
          { text: 'Nhiệt lượng có ích cần để đun sôi nước là $672\\text{ kJ}$.', answer: true, explain: '$Q = mc\\Delta T = 2\\cdot 4200\\cdot (100-20) = 672000\\text{ J} = 672\\text{ kJ}$.' },
          { text: 'Điện năng tiêu thụ toàn phần của ấm là $800\\text{ kJ}$.', answer: true, explain: '$Q_{tp} = Q / H = 672 / 0{,}84 = 800\\text{ kJ}$.' },
          { text: 'Thời gian đun sôi nước là $800$ giây.', answer: true, explain: '$t = Q_{tp} / P = 800000 / 1000 = 800\\text{ s}$.' },
          { text: 'Trong quá trình nước đang sôi, nhiệt độ của nước tiếp tục tăng dần.', answer: false, explain: 'Sai. Trong suốt quá trình sôi ở áp suất không đổi, nhiệt độ của nước giữ không đổi ở $100^\\circ\\text{C}$.' }
        ]
      },
      {
        uid: 'ptn_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Một lượng khí lí tưởng có thể tích $V_1 = 6\\text{ lít}$ ở áp suất $p_1 = 2\\text{ atm}$ và nhiệt độ $T_1 = 300\\text{ K}$.',
        items: [
          { text: 'Nếu nén đẳng nhiệt khí xuống thể tích $3\\text{ lít}$ thì áp suất tăng lên $4\\text{ atm}$.', answer: true, explain: '$p_2 = p_1V_1/V_2 = 2\\cdot 6 / 3 = 4\\text{ atm}$.' },
          { text: 'Nếu đun nóng đẳng tích đến $600\\text{ K}$ thì áp suất tăng gấp đôi.', answer: true, explain: 'Đẳng tích: $p \\sim T$, $T$ tăng 2 lần nên $p$ tăng 2 lần.' },
          { text: 'Trong quá trình đẳng nhiệt, nội năng của khí lí tưởng tăng lên.', answer: false, explain: 'Sai. Nội năng khí lí tưởng chỉ phụ thuộc vào nhiệt độ $T$, nên đẳng nhiệt thì $\\Delta U = 0$.' },
          { text: 'Động năng tịnh tiến trung bình của phân tử khí tỉ lệ thuận với nhiệt độ tuyệt đối $T$.', answer: true, explain: '$\\overline{E_đ} = \\dfrac{3}{2}kT \\sim T$.' }
        ]
      },
      {
        uid: 'ptn_tf3', qType: 'tf', level: 'thong-hieu',
        question: 'Một khung dây phẳng diện tích $S = 200\\text{ cm}^2$ gồm $100$ vòng đặt vuông góc với đường sức từ của một từ trường đều có cảm ứng từ $B$ giảm đều từ $0{,}5\\text{ T}$ về $0$ trong thời gian $0{,}1\\text{ s}$.',
        items: [
          { text: 'Diện tích khung dây đổi sang $\\text{m}^2$ là $0{,}02\\text{ m}^2$.', answer: true, explain: '$200\\text{ cm}^2 = 200\\times 10^{-4}\\text{ m}^2 = 0{,}02\\text{ m}^2$.' },
          { text: 'Từ thông ban đầu qua khung dây là $1\\text{ Wb}$.', answer: true, explain: '$\\Phi_1 = NBS\\cos 0^\\circ = 100\\cdot 0{,}5\\cdot 0{,}02 = 1\\text{ Wb}$.' },
          { text: 'Độ lớn suất điện động cảm ứng xuất hiện trong khung là $10\\text{ V}$.', answer: true, explain: '$|e_c| = |\\Delta\\Phi/\\Delta t| = 1 / 0{,}1 = 10\\text{ V}$.' },
          { text: 'Nếu điện trở khung dây là $5\\,\\Omega$ thì cường độ dòng điện cảm ứng là $5\\text{ A}$.', answer: false, explain: 'Sai. $i_c = |e_c|/R = 10 / 5 = 2\\text{ A}$.' }
        ]
      },
      {
        uid: 'ptn_tf4', qType: 'tf', level: 'van-dung',
        question: 'Một mẫu chất phóng xạ ban đầu có $N_0$ hạt nhân với chu kì bán rã $T = 10\\text{ ngày}$.',
        items: [
          { text: 'Sau $10$ ngày, số hạt nhân còn lại bằng $50\\% N_0$.', answer: true, explain: '$N = N_0 2^{-10/10} = 0{,}5N_0$.' },
          { text: 'Sau $20$ ngày, số hạt nhân đã bị phân rã bằng $75\\% N_0$.', answer: true, explain: 'Còn lại $25\\% N_0 \\Rightarrow$ đã phân rã $75\\% N_0$.' },
          { text: 'Độ phóng xạ của mẫu giảm đi một nửa sau mỗi chu kì bán rã.', answer: true, explain: '$H(t) = H_0 2^{-t/T}$.' },
          { text: 'Chu kì bán rã $T$ thay đổi khi ta nung nóng mẫu chất phóng xạ lên nhiệt độ cao.', answer: false, explain: 'Sai. Phóng xạ là quá trình tự phát, không phụ thuộc các tác nhân bên ngoài như nhiệt độ, áp suất.' }
        ]
      },
      // PHẦN III: 4 câu Trả lời ngắn
      {
        uid: 'ptn_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Truyền cho khối khí trong xi-lanh nhiệt lượng $120\\text{ J}$, khí nở ra thực hiện công $50\\text{ J}$ đẩy pit-tông lên. Độ biến thiên nội năng $\\Delta U$ của khí bằng bao nhiêu Jun (J)?',
        answer: '70',
        explain: '$\\Delta U = Q + A = 120 + (-50) = 70\\text{ J}$.'
      },
      {
        uid: 'ptn_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Một đoạn dây dẫn thẳng dài $0{,}5\\text{ m}$ mang dòng điện $4\\text{ A}$ đặt vuông góc với cảm ứng từ đều $B = 0{,}2\\text{ T}$. Độ lớn lực từ tác dụng lên đoạn dây bằng bao nhiêu Newton (N)?',
        answer: '0.4',
        accept: ['0.4', '0,4'],
        explain: '$F = BIl\\sin 90^\\circ = 0{,}2\\cdot 4\\cdot 0{,}5 = 0{,}4\\text{ N}$.'
      },
      {
        uid: 'ptn_sa3', qType: 'short', level: 'thong-hieu',
        question: 'Hạt nhân $^4_2\\text{He}$ có độ hụt khối $\\Delta m = 0{,}0304\\text{ amu}$. Lấy $1\\text{ amu } c^2 = 931{,}5\\text{ MeV}$. Năng lượng liên kết của hạt nhân $^4_2\\text{He}$ bằng bao nhiêu MeV? (Làm tròn đến hàng phần mười)',
        answer: '28.3',
        accept: ['28.3', '28,3'],
        explain: '$E_{lk} = 0{,}0304 \\times 931{,}5 \\approx 28{,}3\\text{ MeV}$.'
      },
      {
        uid: 'ptn_sa4', qType: 'short', level: 'van-dung',
        question: 'Sau $3$ chu kì bán rã, tỉ số giữa số hạt nhân con được tạo thành và số hạt nhân mẹ còn lại bằng bao nhiêu?',
        answer: '7',
        explain: '$\\dfrac{N_{\\text{con}}}{N_{\\text{mẹ}}} = 2^{t/T} - 1 = 2^3 - 1 = 7$.'
      }
    ]
  },
  {
    id: 'phys-12-gk1-interactive',
    category: 'lop-12',
    subCategory: 'gk1',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Giữa Kì 1 Vật lí 12 (Vật lí nhiệt — 12 câu)',
    desc: 'Trọng tâm Chương 1 Vật lí nhiệt: Nội năng, Nhiệt dung riêng, Nóng chảy, Hóa hơi — có lời giải chi tiết từng câu.',
    timeLimit: 45,
    questions: [
      {
        uid: 'pgk1_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Nội năng của một vật là',
        options: ['Tổng động năng và thế năng của các phân tử cấu tạo nên vật', 'Tổng động năng của các phân tử', 'Nhiệt lượng vật nhận được', 'Công vật thực hiện được'],
        answer: 0,
        explain: 'Định nghĩa SGK Vật lí 12: Nội năng $U$ là tổng động năng và thế năng tương tác của các phân tử cấu tạo nên vật.'
      },
      {
        uid: 'pgk1_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Quá trình chuyển từ thể lỏng sang thể khí xảy ra ở cả bên trong và trên bề mặt chất lỏng gọi là',
        options: ['Sự sôi', 'Sự bay hơi', 'Sự ngưng tụ', 'Sự nóng chảy'],
        answer: 0,
        explain: 'Sự sôi xảy ra ở nhiệt độ xác định trên cả bề mặt và trong lòng chất lỏng.'
      },
      {
        uid: 'pgk1_3', qType: 'mcq', level: 'nhan-biet',
        question: 'Nhiệt nóng chảy riêng $\\lambda$ của một chất có đơn vị trong hệ SI là',
        options: ['$\\text{J/kg}$', '$\\text{J/(kg}\\cdot\\text{K)}$', '$\\text{J/K}$', '$\\text{J}$'],
        answer: 0,
        explain: '$Q = \\lambda m \\Rightarrow \\lambda = Q/m$ có đơn vị $\\text{J/kg}$.'
      },
      {
        uid: 'pgk1_4', qType: 'mcq', level: 'thong-hieu',
        question: 'Thả $0{,}5\\text{ kg}$ nước đá ở $0^\\circ\\text{C}$ cho tan chảy hoàn toàn thành nước ở $0^\\circ\\text{C}$. Biết $\\lambda = 3{,}34\\times 10^5\\text{ J/kg}$. Nhiệt lượng nước đá thu vào là',
        options: ['$167\\text{ kJ}$', '$334\\text{ kJ}$', '$668\\text{ kJ}$', '$16{,}7\\text{ kJ}$'],
        answer: 0,
        explain: '$Q = \\lambda m = 3{,}34\\times 10^5 \\cdot 0{,}5 = 1{,}67\\times 10^5\\text{ J} = 167\\text{ kJ}$.'
      },
      {
        uid: 'pgk1_5', qType: 'mcq', level: 'thong-hieu',
        question: 'Trong thang nhiệt độ Fahrenheit, nhiệt độ $100^\\circ\\text{C}$ tương ứng với',
        options: ['$212^\\circ\\text{F}$', '$180^\\circ\\text{F}$', '$373^\\circ\\text{F}$', '$132^\\circ\\text{F}$'],
        answer: 0,
        explain: '$t(^\\circ\\text{F}) = 1{,}8\\cdot 100 + 32 = 212^\\circ\\text{F}$.'
      },
      {
        uid: 'pgk1_6', qType: 'mcq', level: 'thong-hieu',
        question: 'Có hai cách làm thay đổi nội năng của một vật là',
        options: ['Thực hiện công và truyền nhiệt', 'Đun nóng và làm lạnh', 'Nén và dãn khí', 'Bức xạ và đối lưu'],
        answer: 0,
        explain: 'Hai cách cơ bản là thực hiện công ($A$) và truyền nhiệt ($Q$).'
      },
      {
        uid: 'pgk1_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Xét cấu trúc phân tử của chất rắn, chất lỏng và chất khí:',
        items: [
          { text: 'Ở thể rắn, các phân tử dao động quanh vị trí cân bằng cố định.', answer: true, explain: 'Đúng.' },
          { text: 'Ở thể khí, lực tương tác giữa các phân tử rất lớn.', answer: false, explain: 'Sai. Ở thể khí khoảng cách phân tử rất lớn nên lực tương tác rất yếu.' },
          { text: 'Chất rắn kết tinh có nhiệt độ nóng chảy xác định.', answer: true, explain: 'Đúng.' },
          { text: 'Chất lỏng có thể tích xác định nhưng không có hình dạng riêng.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        uid: 'pgk1_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Cung cấp nhiệt lượng để làm hóa hơi hoàn toàn $0{,}2\\text{ kg}$ nước đang sôi ở $100^\\circ\\text{C}$, biết $L = 2{,}3\\times 10^6\\text{ J/kg}$.',
        items: [
          { text: 'Nhiệt lượng cần cung cấp là $460\\text{ kJ}$.', answer: true, explain: '$Q = Lm = 2{,}3\\times 10^6\\cdot 0{,}2 = 460000\\text{ J} = 460\\text{ kJ}$.' },
          { text: 'Nhiệt độ của hơi nước tạo thành ngay lúc hóa hơi là $100^\\circ\\text{C}$.', answer: true, explain: 'Đúng.' },
          { text: 'Trong quá trình hóa hơi, nội năng của nước không thay đổi.', answer: false, explain: 'Sai. Nội năng tăng vì thế năng tương tác phân tử tăng.' },
          { text: 'Nhiệt hóa hơi riêng của nước phụ thuộc vào khối lượng nước.', answer: false, explain: 'Sai. $L$ phụ thuộc bản chất chất lỏng và nhiệt độ/áp suất, không phụ thuộc khối lượng.' }
        ]
      },
      {
        uid: 'pgk1_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Cần truyền bao nhiêu kJ nhiệt lượng để làm nóng $1\\text{ kg}$ đồng ($c = 380\\text{ J/(kg}\\cdot\\text{K)}$) từ $20^\\circ\\text{C}$ lên $120^\\circ\\text{C}$?',
        answer: '38',
        explain: '$Q = 1\\cdot 380\\cdot (120-20) = 38000\\text{ J} = 38\\text{ kJ}$.'
      },
      {
        uid: 'pgk1_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Trộn $1\\text{ kg}$ nước ở $20^\\circ\\text{C}$ với $1\\text{ kg}$ nước ở $80^\\circ\\text{C}$ (bỏ qua trao đổi nhiệt với môi trường). Nhiệt độ cân bằng là bao nhiêu $^\\circ\\text{C}$?',
        answer: '50',
        explain: 'Cùng khối lượng và nhiệt dung riêng: $t_{cb} = (20 + 80)/2 = 50^\\circ\\text{C}$.'
      },
      {
        uid: 'pgk1_sa3', qType: 'short', level: 'van-dung',
        question: 'Người ta thực hiện công $100\\text{ J}$ để nén khí trong một xi-lanh. Khí truyền ra môi trường nhiệt lượng $30\\text{ J}$. Độ biến thiên nội năng của khí bằng bao nhiêu Jun?',
        answer: '70',
        explain: 'Nhận công $A = +100\\text{ J}$, tỏa nhiệt $Q = -30\\text{ J} \\Rightarrow \\Delta U = 100 - 30 = 70\\text{ J}$.'
      },
      {
        uid: 'pgk1_sa4', qType: 'short', level: 'van-dung',
        question: 'Độ tăng nhiệt độ $\\Delta t = 25^\\circ\\text{C}$ tương ứng với độ tăng bao nhiêu Kelvin (K)?',
        answer: '25',
        explain: 'Mỗi độ chia trên thang Celsius bằng đúng 1 Kelvin nên $\\Delta T = \\Delta t = 25\\text{ K}$.'
      }
    ]
  },
  {
    id: 'phys-12-ck1-interactive',
    category: 'lop-12',
    subCategory: 'ck1',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Cuối Kì 1 Vật lí 12 (Khí lí tưởng — 10 câu)',
    desc: 'Ôn trọn Chương 2 Khí lí tưởng: Định luật Boyle, Charles, Phương trình Clapeyron & Mô hình động học phân tử.',
    timeLimit: 40,
    questions: [
      {
        uid: 'pck1_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Đường đẳng nhiệt trong hệ tọa độ $(p, V)$ có dạng là',
        options: ['Đường hypebol', 'Đường thẳng đi qua gốc tọa độ', 'Đường thẳng song song trục $Op$', 'Đường parabol'],
        answer: 0,
        explain: 'Vì $p = \\text{const}/V$ nên đồ thị là một nhánh hypebol.'
      },
      {
        uid: 'pck1_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Trong phương trình Clapeyron $pV = nRT$, hằng số khí lí tưởng $R$ có giá trị xấp xỉ',
        options: ['$8{,}31\\text{ J/(mol}\\cdot\\text{K)}$', '$1{,}38\\times 10^{-23}\\text{ J/K}$', '$6{,}02\\times 10^{23}\\text{ mol}^{-1}$', '$9{,}8\\text{ m/s}^2$'],
        answer: 0,
        explain: '$R \\approx 8{,}31\\text{ J/(mol}\\cdot\\text{K)}$.'
      },
      {
        uid: 'pck1_3', qType: 'mcq', level: 'thong-hieu',
        question: 'Áp suất khí tác dụng lên thành bình tăng lên khi',
        options: ['Tăng nhiệt độ tuyệt đối ở thể tích không đổi', 'Tăng thể tích ở nhiệt độ không đổi', 'Giảm mật độ phân tử khí', 'Giảm tốc độ trung bình của phân tử'],
        answer: 0,
        explain: '$p = \\mu kT$, giữ $V$ không đổi mà tăng $T$ thì $p$ tăng tỉ lệ thuận.'
      },
      {
        uid: 'pck1_4', qType: 'mcq', level: 'thong-hieu',
        question: 'Một bình kín chứa khí ở $27^\\circ\\text{C}$ có áp suất $1{,}5\\text{ atm}$. Nung nóng bình đến $327^\\circ\\text{C}$ thì áp suất khí trong bình là',
        options: ['$3\\text{ atm}$', '$18\\text{ atm}$', '$0{,}75\\text{ atm}$', '$4{,}5\\text{ atm}$'],
        answer: 0,
        explain: '$T_1 = 300\\text{ K}, T_2 = 600\\text{ K} \\Rightarrow p_2 = 1{,}5\\cdot(600/300) = 3\\text{ atm}$.'
      },
      {
        uid: 'pck1_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Xét $2\\text{ mol}$ khí lí tưởng ở nhiệt độ $T = 300\\text{ K}$ chiếm thể tích $V = 0{,}01\\text{ m}^3$ (lấy $R = 8{,}31\\text{ J/(mol}\\cdot\\text{K)}$).',
        items: [
          { text: 'Áp suất của khối khí là $4{,}986\\times 10^5\\text{ Pa}$.', answer: true, explain: '$p = nRT/V = 2\\cdot 8{,}31\\cdot 300 / 0{,}01 = 498600\\text{ Pa}$.' },
          { text: 'Nếu tăng thể tích lên gấp đôi và giữ nguyên nhiệt độ thì áp suất giảm một nửa.', answer: true, explain: 'Theo định luật Boyle.' },
          { text: 'Số phân tử khí có trong bình là $1{,}204\\times 10^{24}$.', answer: true, explain: '$N = n N_A = 2\\cdot 6{,}02\\times 10^{23} = 1{,}204\\times 10^{24}$.' },
          { text: 'Khi nhiệt độ tăng gấp đôi, tốc độ căn quân phương của phân tử khí tăng gấp đôi.', answer: false, explain: 'Sai. $v_{rms} = \\sqrt{3RT/M} \\sim \\sqrt{T}$ nên chỉ tăng $\\sqrt{2}$ lần.' }
        ]
      },
      {
        uid: 'pck1_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Về mô hình động học phân tử chất khí lí tưởng:',
        items: [
          { text: 'Các phân tử khí được coi là chất điểm và không tương tác nhau trừ lúc va chạm.', answer: true, explain: 'Đúng.' },
          { text: 'Va chạm giữa các phân tử khí với thành bình là va chạm hoàn toàn đàn hồi.', answer: true, explain: 'Đúng.' },
          { text: 'Áp suất khí tỉ lệ thuận với động năng tịnh tiến trung bình của phân tử.', answer: true, explain: '$p = \\dfrac{2}{3}\\mu \\overline{E_đ}$.' },
          { text: 'Các phân tử khí chuyển động hỗn loạn và ngừng chuyển động ở $0^\\circ\\text{C}$.', answer: false, explain: 'Sai. Chỉ ở $0\\text{ K}$ ($-273{,}15^\\circ\\text{C}$) động năng mới tiến về 0.' }
        ]
      },
      {
        uid: 'pck1_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Nén đẳng nhiệt $10\\text{ lít}$ khí ở áp suất $1\\text{ atm}$ xuống thể tích $2\\text{ lít}$. Áp suất khí sau khi nén là bao nhiêu atm?',
        answer: '5',
        explain: '$p_2 = p_1V_1/V_2 = 1\\cdot 10 / 2 = 5\\text{ atm}$.'
      },
      {
        uid: 'pck1_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Một khối khí dãn đẳng áp ở áp suất $2\\times 10^5\\text{ Pa}$ làm thể tích tăng thêm $0{,}005\\text{ m}^3$. Công mà khối khí thực hiện có độ lớn bằng bao nhiêu Jun?',
        answer: '1000',
        explain: '$A\' = p\\Delta V = 2\\times 10^5 \\cdot 0{,}005 = 1000\\text{ J}$.'
      },
      {
        uid: 'pck1_sa3', qType: 'short', level: 'van-dung',
        question: 'Một lượng khí có $p_1 = 2\\text{ atm}, V_1 = 6\\text{ lít}, T_1 = 300\\text{ K}$ biến đổi đến $V_2 = 4\\text{ lít}, T_2 = 400\\text{ K}$. Tính áp suất $p_2$ (atm).',
        answer: '4',
        explain: '$\\dfrac{p_1V_1}{T_1} = \\dfrac{p_2V_2}{T_2} \\Rightarrow p_2 = \\dfrac{2\\cdot 6\\cdot 400}{300\\cdot 4} = 4\\text{ atm}$.'
      },
      {
        uid: 'pck1_sa4', qType: 'short', level: 'van-dung',
        question: 'Động năng tịnh tiến trung bình của phân tử khí tăng gấp $4$ lần thì tốc độ căn quân phương tăng gấp mấy lần?',
        answer: '2',
        explain: '$E_đ = \\frac{1}{2}m\\overline{v^2} \\Rightarrow v_{rms} \\sim \\sqrt{E_đ}$, tăng $\\sqrt{4} = 2$ lần.'
      }
    ]
  },
  {
    id: 'phys-12-gk2-interactive',
    category: 'lop-12',
    subCategory: 'gk2',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Giữa Kì 2 Vật lí 12 (Từ trường & Cảm ứng điện từ — 10 câu)',
    desc: 'Luyện chắc Chương 3 Từ trường: Lực từ, Từ thông, Suất điện động cảm ứng & Dòng điện xoay chiều.',
    timeLimit: 40,
    questions: [
      {
        uid: 'pgk2_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Chiều của lực từ tác dụng lên đoạn dây dẫn mang dòng điện được xác định bằng',
        options: ['Quy tắc bàn tay trái', 'Quy tắc nắm tay phải', 'Định luật Ohm', 'Định luật Joule – Lenz'],
        answer: 0,
        explain: 'Quy tắc bàn tay trái xác định chiều lực từ (cũng dùng cho lực Lorentz).'
      },
      {
        uid: 'pgk2_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Tần số của dòng điện xoay chiều $u = 220\\sqrt{2}\\cos(100\\pi t)\\text{ (V)}$ là',
        options: ['$50\\text{ Hz}$', '$100\\text{ Hz}$', '$100\\pi\\text{ Hz}$', '$60\\text{ Hz}$'],
        answer: 0,
        explain: '$f = \\omega/(2\\pi) = 100\\pi/(2\\pi) = 50\\text{ Hz}$.'
      },
      {
        uid: 'pgk2_3', qType: 'mcq', level: 'thong-hieu',
        question: 'Nguyên tắc hoạt động của máy phát điện xoay chiều dựa trên hiện tượng',
        options: ['Cảm ứng điện từ', 'Cộng hưởng cơ', 'Phản xạ toàn phần', 'Phóng xạ hạt nhân'],
        answer: 0,
        explain: 'Khung dây quay trong từ trường làm từ thông biến thiên điều hòa, sinh ra suất điện động xoay chiều.'
      },
      {
        uid: 'pgk2_4', qType: 'mcq', level: 'thong-hieu',
        question: 'Trong truyền tải điện năng đi xa, để giảm công suất hao phí trên đường dây, biện pháp hiệu quả nhất là',
        options: ['Tăng điện áp truyền tải', 'Giảm điện áp truyền tải', 'Giảm tiết diện dây dẫn', 'Tăng chiều dài đường dây'],
        answer: 0,
        explain: '$\\Delta P = \\dfrac{P^2 R}{U^2}$ nên tăng $U$ lên $k$ lần sẽ giảm hao phí $k^2$ lần.'
      },
      {
        uid: 'pgk2_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Một điện tích $q = 2\\times 10^{-6}\\text{ C}$ bay với vận tốc $v = 10^5\\text{ m/s}$ vuông góc vào từ trường đều $B = 0{,}5\\text{ T}$.',
        items: [
          { text: 'Độ lớn lực Lorentz tác dụng lên điện tích là $0{,}1\\text{ N}$.', answer: true, explain: '$f = |q|vB\\sin 90^\\circ = 2\\times 10^{-6}\\cdot 10^5\\cdot 0{,}5 = 0{,}1\\text{ N}$.' },
          { text: 'Lực Lorentz luôn vuông góc với vectơ vận tốc $\\vec{v}$.', answer: true, explain: 'Đúng.' },
          { text: 'Lực Lorentz làm thay đổi độ lớn vận tốc của hạt mang điện.', answer: false, explain: 'Sai. Vì $\\vec{f} \\perp \\vec{v}$ nên lực Lorentz không sinh công, chỉ đổi hướng vận tốc.' },
          { text: 'Quỹ đạo của điện tích trong từ trường đều là đường tròn.', answer: true, explain: 'Đúng (khi $\\vec{v} \\perp \\vec{B}$).' }
        ]
      },
      {
        uid: 'pgk2_tf2', qType: 'tf', level: 'thong-hieu',
        question: 'Về sóng điện từ trong chân không:',
        items: [
          { text: 'Sóng điện từ là sóng ngang.', answer: true, explain: '$\\vec{E}, \\vec{B}$ vuông góc với nhau và vuông góc phương truyền sóng.' },
          { text: 'Sóng điện từ lan truyền được trong chân không với tốc độ $c = 3\\times 10^8\\text{ m/s}$.', answer: true, explain: 'Đúng.' },
          { text: 'Tại một điểm, $\\vec{E}$ và $\\vec{B}$ luôn dao động ngược pha nhau.', answer: false, explain: 'Sai. $\\vec{E}$ và $\\vec{B}$ luôn dao động cùng pha.' },
          { text: 'Sóng điện từ có tần số $100\\text{ MHz}$ có bước sóng là $3\\text{ m}$.', answer: true, explain: '$\\lambda = c/f = 3\\times 10^8 / 10^8 = 3\\text{ m}$.' }
        ]
      },
      {
        uid: 'pgk2_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Thanh dẫn dài $0{,}4\\text{ m}$ chuyển động vuông góc với từ trường đều $B = 0{,}5\\text{ T}$ với tốc độ $10\\text{ m/s}$. Suất điện động cảm ứng xuất hiện trong thanh bằng bao nhiêu Vôn (V)?',
        answer: '2',
        explain: '$|e_c| = Blv = 0{,}5\\cdot 0{,}4\\cdot 10 = 2\\text{ V}$.'
      },
      {
        uid: 'pgk2_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Dòng điện xoay chiều $i = 2\\sqrt{2}\\cos(100\\pi t)\\text{ (A)}$ chạy qua điện trở $R = 50\\,\\Omega$. Công suất tỏa nhiệt trên $R$ bằng bao nhiêu Oát (W)?',
        answer: '200',
        explain: '$I = 2\\text{ A} \\Rightarrow P = I^2 R = 2^2 \\cdot 50 = 200\\text{ W}$.'
      },
      {
        uid: 'pgk2_sa3', qType: 'short', level: 'van-dung',
        question: 'Từ thông qua khung dây biến thiên từ $0{,}8\\text{ Wb}$ xuống $0{,}2\\text{ Wb}$ trong $0{,}05\\text{ s}$. Độ lớn suất điện động cảm ứng bằng bao nhiêu Vôn?',
        answer: '12',
        explain: '$|e_c| = \\dfrac{|0{,}2 - 0{,}8|}{0{,}05} = 12\\text{ V}$.'
      },
      {
        uid: 'pgk2_sa4', qType: 'short', level: 'van-dung',
        question: 'Tăng điện áp truyền tải lên $5$ lần thì công suất hao phí trên đường dây giảm đi bao nhiêu lần?',
        answer: '25',
        explain: 'Hao phí tỉ lệ nghịch với $U^2$ nên giảm $5^2 = 25$ lần.'
      }
    ]
  },
  {
    id: 'phys-12-ck2-interactive',
    category: 'lop-12',
    subCategory: 'ck2',
    year: 2026,
    curriculum: '2018',
    title: 'Đề Luyện Tương Tác Cuối Kì 2 Vật lí 12 (Vật lí hạt nhân — 10 câu)',
    desc: 'Tổng ôn Chương 4 Vật lí hạt nhân: Cấu tạo hạt nhân, Năng lượng liên kết, Phản ứng hạt nhân & Định luật phóng xạ.',
    timeLimit: 40,
    questions: [
      {
        uid: 'pck2_1', qType: 'mcq', level: 'nhan-biet',
        question: 'Hạt nhân nguyên tử được cấu tạo từ các nucleon gồm',
        options: ['Proton và neutron', 'Proton và electron', 'Neutron và electron', 'Proton, neutron và electron'],
        answer: 0,
        explain: 'Nucleon gồm proton mang điện dương và neutron không mang điện.'
      },
      {
        uid: 'pck2_2', qType: 'mcq', level: 'nhan-biet',
        question: 'Tia $\\alpha$ là dòng các hạt nhân',
        options: ['$^4_2\\text{He}$', '$^1_1\\text{H}$', '$^0_{-1}e$', '$^1_0n$'],
        answer: 0,
        explain: 'Hạt $\\alpha$ chính là hạt nhân Helium $^4_2\\text{He}$.'
      },
      {
        uid: 'pck2_3', qType: 'mcq', level: 'thong-hieu',
        question: 'Trong phản ứng hạt nhân $^1_0n + {}^{235}_{92}\\text{U} \\to {}^{141}_{56}\\text{Ba} + {}^A_Z\\text{Kr} + 3{}^1_0n$, số khối $A$ và điện tích $Z$ của $\\text{Kr}$ là',
        options: ['$A = 92, Z = 36$', '$A = 94, Z = 36$', '$A = 92, Z = 38$', '$A = 95, Z = 36$'],
        answer: 0,
        explain: 'Bảo toàn $A$: $1+235 = 141+A+3 \\Rightarrow A = 92$. Bảo toàn $Z$: $92 = 56+Z \\Rightarrow Z = 36$.'
      },
      {
        uid: 'pck2_4', qType: 'mcq', level: 'thong-hieu',
        question: 'Phản ứng nhiệt hạch là quá trình',
        options: ['Kết hợp hai hạt nhân rất nhẹ thành hạt nhân nặng hơn', 'Phân chia hạt nhân nặng thành hai hạt nhân trung bình', 'Phóng xạ tự phát tia $\\alpha$', 'Bắt electron lớp K'],
        answer: 0,
        explain: 'Phản ứng nhiệt hạch (tổng hợp hạt nhân) diễn ra ở nhiệt độ rất cao như trong lòng Mặt Trời.'
      },
      {
        uid: 'pck2_tf1', qType: 'tf', level: 'thong-hieu',
        question: 'Xét các định luật bảo toàn trong phản ứng hạt nhân:',
        items: [
          { text: 'Số nucleon (số khối $A$) luôn được bảo toàn.', answer: true, explain: 'Đúng.' },
          { text: 'Điện tích ($Z$) luôn được bảo toàn.', answer: true, explain: 'Đúng.' },
          { text: 'Khối lượng nghỉ của hệ luôn được bảo toàn.', answer: false, explain: 'Sai. Không có định luật bảo toàn khối lượng nghỉ trong phản ứng hạt nhân.' },
          { text: 'Năng lượng toàn phần và động lượng luôn được bảo toàn.', answer: true, explain: 'Đúng.' }
        ]
      },
      {
        uid: 'pck2_tf2', qType: 'tf', level: 'van-dung',
        question: 'Chất phóng xạ $^{210}_{84}\\text{Po}$ phóng xạ $\\alpha$ tạo thành hạt nhân chì $^{206}_{82}\\text{Pb}$ với chu kì bán rã $T = 138\\text{ ngày}$. Ban đầu có $100\\text{ g}$ Po nguyên chất.',
        items: [
          { text: 'Sau $138$ ngày, khối lượng Po còn lại là $50\\text{ g}$.', answer: true, explain: '$m = 100\\cdot 2^{-1} = 50\\text{ g}$.' },
          { text: 'Sau $276$ ngày, khối lượng Po còn lại là $25\\text{ g}$.', answer: true, explain: '$276 = 2T \\Rightarrow m = 100/4 = 25\\text{ g}$.' },
          { text: 'Tia $\\alpha$ bị lệch về phía bản âm khi đi vào điện trường đều.', answer: true, explain: 'Hạt $\\alpha$ mang điện dương nên bị hút về bản âm.' },
          { text: 'Sau $138$ ngày, độ phóng xạ của mẫu tăng lên gấp đôi.', answer: false, explain: 'Sai. Độ phóng xạ giảm một nửa.' }
        ]
      },
      {
        uid: 'pck2_sa1', qType: 'short', level: 'thong-hieu',
        question: 'Hạt nhân $^{12}_6\\text{C}$ có năng lượng liên kết bằng $92{,}16\\text{ MeV}$. Năng lượng liên kết riêng của nó bằng bao nhiêu MeV/nucleon?',
        answer: '7.68',
        accept: ['7.68', '7,68'],
        explain: '$E_{lkr} = 92{,}16 / 12 = 7{,}68\\text{ MeV/nucleon}$.'
      },
      {
        uid: 'pck2_sa2', qType: 'short', level: 'thong-hieu',
        question: 'Một phản ứng hạt nhân có tổng khối lượng trước phản ứng lớn hơn tổng khối lượng sau phản ứng là $0{,}01\\text{ amu}$. Phản ứng tỏa ra bao nhiêu MeV? (Lấy $1\\text{ amu } c^2 = 931{,}5\\text{ MeV}$, làm tròn đến hàng phần trăm)',
        answer: '9.32',
        accept: ['9.32', '9,32', '9.315', '9,315'],
        explain: '$\\Delta E = 0{,}01 \\times 931{,}5 = 9{,}315 \\approx 9{,}32\\text{ MeV}$.'
      },
      {
        uid: 'pck2_sa3', qType: 'short', level: 'van-dung',
        question: 'Một mẫu phóng xạ ban đầu có độ phóng xạ $H_0 = 800\\text{ Bq}$. Sau $2$ chu kì bán rã, độ phóng xạ của mẫu còn lại bao nhiêu Bq?',
        answer: '200',
        explain: '$H = 800 / 2^2 = 200\\text{ Bq}$.'
      },
      {
        uid: 'pck2_sa4', qType: 'short', level: 'van-dung',
        question: 'Hạt nhân $X$ có số khối $A = 27$. Lấy $R_0 = 1{,}2\\text{ fm}$. Bán kính hạt nhân $X$ bằng bao nhiêu fm?',
        answer: '3.6',
        accept: ['3.6', '3,6'],
        explain: '$R = R_0 A^{1/3} = 1{,}2 \\cdot 27^{1/3} = 1{,}2 \\cdot 3 = 3{,}6\\text{ fm}$.'
      }
    ]
  }
];
