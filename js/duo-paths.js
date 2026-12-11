// ==================== DUOLINGO WINDING LEARNING PATHS (4 SUBJECTS) ====================
window.DuoPaths = (function () {
  function pickSlice(arr, start, end) {
    return (arr || []).slice(start, end);
  }

  function buildPhysicsUnits() {
    const bank = window.PHYSICS_THEORY_BANK || [];
    const idx = window.PHYSICS_EXAMS_INDEX || [];
    const colors = [
      { bg: '#58CC02', shade: '#46A302' },
      { bg: '#1CB0F6', shade: '#1899D6' },
      { bg: '#CE82FF', shade: '#A560E8' },
      { bg: '#FF9600', shade: '#E07B00' }
    ];
    const units = bank.map((ch, ci) => {
      const col = colors[ci % colors.length];
      return {
        id: `vl_u${ci + 1}`,
        unitNum: ci + 1,
        title: `${ch.kicker}: ${ch.title}`,
        desc: ch.desc,
        color: col.bg,
        shade: col.shade,
        mascotMood: ci % 2 === 0 ? 'idle' : 'encourage',
        nodes: [
          {
            id: `vl_u${ci + 1}_n1`, kind: 'lesson', icon: 'star', label: 'Khởi động Nhận biết (10 câu)',
            xp: 25, loader: async () => pickSlice(ch.mcq, 0, 10).map(q => ({ ...q, qType: 'mcq', uid: `p_${q.id}` }))
          },
          {
            id: `vl_u${ci + 1}_n2`, kind: 'lesson', icon: 'book', label: 'Củng cố Khái niệm (10 câu)',
            xp: 25, loader: async () => pickSlice(ch.mcq, 10, 20).map(q => ({ ...q, qType: 'mcq', uid: `p_${q.id}` }))
          },
          {
            id: `vl_u${ci + 1}_chest`, kind: 'chest', icon: 'chest', label: 'Rương Đá Quý (+40 💎)', gems: 40
          },
          {
            id: `vl_u${ci + 1}_n3`, kind: 'lesson', icon: 'bolt', label: 'Thông hiểu & Bẫy Lý thuyết (12 câu)',
            xp: 35, loader: async () => pickSlice(ch.mcq, 25, 37).map(q => ({ ...q, qType: 'mcq', uid: `p_${q.id}` }))
          },
          {
            id: `vl_u${ci + 1}_n4`, kind: 'lesson', icon: 'check', label: 'Luyện Đúng / Sai Lý thuyết (4 câu)',
            xp: 40, loader: async () => pickSlice(ch.tf, 0, 4).map(q => ({ ...q, qType: 'tf', uid: `p_${q.id}` }))
          },
          {
            id: `vl_u${ci + 1}_trophy`, kind: 'trophy', icon: 'trophy', label: `Vượt Chặng ${ci + 1} (8 TN + 2 Đ/S)`,
            xp: 55, loader: async () => [
              ...pickSlice(ch.mcq, 32, 40).map(q => ({ ...q, qType: 'mcq', uid: `p_${q.id}` })),
              ...pickSlice(ch.tf, 4, 6).map(q => ({ ...q, qType: 'tf', uid: `p_${q.id}` }))
            ]
          }
        ]
      };
    });

    // Unit 5: Empire Team & Đề Sở GD chọn lọc
    const spExam = idx.find(x => x.c === 'dac-biet');
    const topMock = idx.filter(x => x.cur === '2018' && x.c !== 'dac-biet').slice(0, 3);
    units.push({
      id: 'vl_u5',
      unitNum: 5,
      title: 'Chặng 5: Đấu Trường Empire Team & Bộ GD',
      desc: 'Chinh phục đề tuyển chọn Empire Team và các đề Sở GD&ĐT 2025–2026 chuẩn ma trận 18–4–6.',
      color: '#FF4B4B',
      shade: '#EA2B2B',
      mascotMood: 'happy',
      nodes: [
        ...(spExam ? [{
          id: 'vl_u5_emp1', kind: 'lesson', icon: 'star', label: 'Empire Team Vật lí 1 — Phần I (18 TN)',
          xp: 45, examRef: { folder: 'physics', id: spExam.id, slice: [0, 18] }
        }, {
          id: 'vl_u5_emp2', kind: 'lesson', icon: 'bolt', label: 'Empire Team Vật lí 1 — Đ/S & TLN (10 câu)',
          xp: 50, examRef: { folder: 'physics', id: spExam.id, slice: [18, 28] }
        }] : []),
        { id: 'vl_u5_chest', kind: 'chest', icon: 'chest', label: 'Rương Vật Lí (+60 💎)', gems: 60 },
        ...topMock.map((ex, i) => ({
          id: `vl_u5_ex${i + 1}`, kind: i === topMock.length - 1 ? 'trophy' : 'lesson',
          icon: i === topMock.length - 1 ? 'trophy' : 'book',
          label: ex.t.slice(0, 52),
          xp: 60, examRef: { folder: 'physics', id: ex.id, slice: [0, 12] }
        }))
      ]
    });
    return units;
  }

  function buildChemUnits() {
    const b12m = window.QUIZ_DATA || [];
    const b12t = window.QUIZ_TF_DATA || [];
    const b13m = window.QUIZ_B13_DATA || [];
    const b13t = window.QUIZ_B13_TF_DATA || [];
    const idx = window.CHEMISTRY_EXAMS_INDEX || [];
    const ckExams = idx.filter(x => x.c === 'lop-12').slice(0, 3);
    const ttExams = idx.filter(x => x.c === 'tot-nghiep').slice(0, 3);
    const ct = window.CHEM_THEORY_BANK || [];

    return [
      ...(ct.length ? [{
        id: 'hh_u0', unitNum: 1, title: 'Chặng 1: Hữu Cơ 12 — Ester, Carbohydrate & Amine',
        desc: 'Luyện thuần lý thuyết trọng tâm 3 chương đầu SGK Hóa 12 GDPT 2018 (không cần máy tính).',
        color: '#58CC02', shade: '#46A302', mascotMood: 'idle',
        nodes: [
          ...(ct[0] ? [{ id: 'hh_ct_c1', kind: 'lesson', icon: 'star', label: 'Chương 1: Ester – Lipid & Xà phòng (10 câu)', xp: 35, loader: async () => ct[0].mcq.map(q => ({ ...q, qType: 'mcq', uid: 'ct_' + q.id })) }] : []),
          ...(ct[1] ? [{ id: 'hh_ct_c2', kind: 'lesson', icon: 'book', label: 'Chương 2: Carbohydrate (10 câu)', xp: 35, loader: async () => ct[1].mcq.map(q => ({ ...q, qType: 'mcq', uid: 'ct_' + q.id })) }] : []),
          { id: 'hh_u0_chest', kind: 'chest', icon: 'chest', label: 'Rương Hữu Cơ (+40 💎)', gems: 40 },
          ...(ct[2] ? [{ id: 'hh_ct_c3', kind: 'lesson', icon: 'bolt', label: 'Chương 3: Amine – Amino Acid – Peptide (8 câu)', xp: 35, loader: async () => ct[2].mcq.map(q => ({ ...q, qType: 'mcq', uid: 'ct_' + q.id })) }] : []),
          ...(ct[3] && ct[4] ? [{ id: 'hh_ct_c56', kind: 'trophy', icon: 'trophy', label: 'Vượt Chặng: Pin Điện & Đại Cương Kim Loại (12 câu)', xp: 55, loader: async () => [...ct[3].mcq, ...ct[4].mcq].map(q => ({ ...q, qType: 'mcq', uid: 'ct_' + q.id })) }] : [])
        ]
      }] : []),
      {
        id: 'hh_u1', unitNum: ct.length ? 2 : 1, title: 'Bài 12: Đại cương về Polymer',
        desc: 'Khái niệm, danh pháp, tính chất vật lí – hóa học và phương pháp điều chế Polymer.',
        color: '#58CC02', shade: '#46A302', mascotMood: 'idle',
        nodes: [
          { id: 'hh_u1_n1', kind: 'lesson', icon: 'star', label: 'Nhận biết cơ bản Phần 1 (15 câu)', xp: 30, loader: async () => pickSlice(b12m, 0, 15).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })) },
          { id: 'hh_u1_n2', kind: 'lesson', icon: 'book', label: 'Nhận biết cơ bản Phần 2 (15 câu)', xp: 30, loader: async () => pickSlice(b12m, 15, 30).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })) },
          { id: 'hh_u1_chest', kind: 'chest', icon: 'chest', label: 'Rương Polymer (+40 💎)', gems: 40 },
          { id: 'hh_u1_n3', kind: 'lesson', icon: 'bolt', label: 'Thông hiểu & Suy luận (15 câu)', xp: 35, loader: async () => b12m.filter(q => q.level === 'thong-hieu').slice(0, 15).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })) },
          { id: 'hh_u1_trophy', kind: 'trophy', icon: 'trophy', label: 'Vượt Chặng Bài 12 (6 Đúng/Sai)', xp: 50, loader: async () => pickSlice(b12t, 0, 6).map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id })) }
        ]
      },
      {
        id: 'hh_u2', unitNum: ct.length ? 3 : 2, title: 'Bài 13: Vật liệu Polymer',
        desc: 'Chất dẻo, vật liệu composite, tơ, cao su, keo dán tổng hợp và kí hiệu tái chế nhựa.',
        color: '#1CB0F6', shade: '#1899D6', mascotMood: 'encourage',
        nodes: [
          { id: 'hh_u2_n1', kind: 'lesson', icon: 'star', label: 'Chất dẻo & Composite (15 câu)', xp: 30, loader: async () => pickSlice(b13m, 0, 15).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })) },
          { id: 'hh_u2_n2', kind: 'lesson', icon: 'book', label: 'Tơ & Cao su (15 câu)', xp: 30, loader: async () => pickSlice(b13m, 15, 30).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })) },
          { id: 'hh_u2_chest', kind: 'chest', icon: 'chest', label: 'Rương Vật Liệu (+45 💎)', gems: 45 },
          { id: 'hh_u2_n3', kind: 'lesson', icon: 'bolt', label: 'Thông hiểu Bài 13 (15 câu)', xp: 35, loader: async () => b13m.filter(q => q.level === 'thong-hieu').slice(0, 15).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })) },
          { id: 'hh_u2_trophy', kind: 'trophy', icon: 'trophy', label: 'Vượt Chặng Bài 13 (6 Đúng/Sai)', xp: 50, loader: async () => pickSlice(b13t, 0, 6).map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id })) }
        ]
      },
      {
        id: 'hh_u3', unitNum: ct.length ? 4 : 3, title: 'Chặng 4: Kiểm Tra Lớp 12 & Thi Thử TN',
        desc: 'Thực chiến đề chuẩn Bộ GD&ĐT 2025–2026 của các trường THPT và Sở GD&ĐT.',
        color: '#CE82FF', shade: '#A560E8', mascotMood: 'happy',
        nodes: [
          ...ckExams.map((ex, i) => ({
            id: `hh_u3_c${i + 1}`, kind: 'lesson', icon: i === 0 ? 'star' : 'book',
            label: ex.t.slice(0, 52), xp: 40, examRef: { folder: 'chemistry', id: ex.id, slice: [0, 12] }
          })),
          { id: 'hh_u3_chest', kind: 'chest', icon: 'chest', label: 'Rương Hóa Học (+60 💎)', gems: 60 },
          ...ttExams.map((ex, i) => ({
            id: `hh_u3_t${i + 1}`, kind: i === ttExams.length - 1 ? 'trophy' : 'lesson',
            icon: i === ttExams.length - 1 ? 'trophy' : 'bolt',
            label: ex.t.slice(0, 52), xp: 55, examRef: { folder: 'chemistry', id: ex.id, slice: [0, 12] }
          }))
        ]
      }
    ];
  }

  function buildMathUnits() {
    const idx = window.MATH_EXAMS_INDEX || [];
    const pick = (c, s, n) => idx.filter(x => x.c === c && x.s === s && x.cur === '2018').slice(0, n);
    const sp = idx.filter(x => x.c === 'dac-biet');
    const gk1 = pick('lop-12', 'gk1', 3);
    const ck1 = pick('lop-12', 'ck1', 2);
    const gk2 = pick('lop-12', 'gk2', 3);
    const ck2 = pick('lop-12', 'ck2', 3);
    const tn = [...pick('tot-nghiep', 'de-that', 2), ...pick('tot-nghiep', 'thi-thu', 2)];

    return [
      {
        id: 'toan_u1', unitNum: 1, title: 'Chặng 1: Đạo Hàm & Ứng Dụng (Giữa HK1)',
        desc: 'Đơn điệu, cực trị, GTLN–GTNN, tiệm cận và khảo sát đồ thị hàm số.',
        color: '#1CB0F6', shade: '#1899D6', mascotMood: 'idle',
        nodes: [
          ...gk1.map((ex, i) => ({
            id: `toan_u1_n${i + 1}`, kind: 'lesson', icon: i === 0 ? 'star' : 'book',
            label: `Luyện nhanh #${i + 1}: ${ex.t.slice(0, 40)}`, xp: 35,
            examRef: { folder: 'math', id: ex.id, slice: [0, 12] }
          })),
          { id: 'toan_u1_chest', kind: 'chest', icon: 'chest', label: 'Rương Toán Học (+40 💎)', gems: 40 },
          ...(gk1[0] ? [{
            id: 'toan_u1_trophy', kind: 'trophy', icon: 'trophy', label: 'Vượt Chặng 1 (Đúng/Sai & TLN)',
            xp: 55, examRef: { folder: 'math', id: gk1[0].id, slice: [12, 22] }
          }] : [])
        ]
      },
      {
        id: 'toan_u2', unitNum: 2, title: 'Chặng 2: Vectơ Oxyz & Bộ Đề Empire Team',
        desc: 'Chinh phục trọn bộ Đề số 5 & Đề số 6 Empire Team kèm lời giải chi tiết từng câu.',
        color: '#CE82FF', shade: '#A560E8', mascotMood: 'happy',
        nodes: [
          ...(sp[0] ? [
            { id: 'toan_u2_e5a', kind: 'lesson', icon: 'star', label: 'Empire Đề 5 — 12 câu Trắc nghiệm', xp: 40, examRef: { folder: 'math', id: sp[0].id, slice: [0, 12] } },
            { id: 'toan_u2_e5b', kind: 'lesson', icon: 'bolt', label: 'Empire Đề 5 — 4 Đ/S + 6 TLN', xp: 50, examRef: { folder: 'math', id: sp[0].id, slice: [12, 22] } }
          ] : []),
          { id: 'toan_u2_chest', kind: 'chest', icon: 'chest', label: 'Rương Empire (+50 💎)', gems: 50 },
          ...(sp[1] ? [
            { id: 'toan_u2_e6a', kind: 'lesson', icon: 'book', label: 'Empire Đề 6 — 12 câu Trắc nghiệm', xp: 40, examRef: { folder: 'math', id: sp[1].id, slice: [0, 12] } },
            { id: 'toan_u2_trophy', kind: 'trophy', icon: 'trophy', label: 'Vượt Chặng Empire Đề 6 (Đ/S + TLN)', xp: 60, examRef: { folder: 'math', id: sp[1].id, slice: [12, 22] } }
          ] : ck1.map((ex, i) => ({
            id: `toan_u2_c${i + 1}`, kind: i === ck1.length - 1 ? 'trophy' : 'lesson', icon: 'book',
            label: ex.t.slice(0, 48), xp: 45, examRef: { folder: 'math', id: ex.id, slice: [0, 12] }
          })))
        ]
      },
      {
        id: 'toan_u3', unitNum: 3, title: 'Chặng 3: Nguyên Hàm, Tích Phân & Oxyz (HK2)',
        desc: 'Nguyên hàm, tích phân ứng dụng, phương trình mặt phẳng – đường thẳng – mặt cầu.',
        color: '#58CC02', shade: '#46A302', mascotMood: 'encourage',
        nodes: [
          ...gk2.slice(0, 2).map((ex, i) => ({
            id: `toan_u3_g${i + 1}`, kind: 'lesson', icon: 'star',
            label: `Giữa HK2: ${ex.t.slice(0, 42)}`, xp: 40, examRef: { folder: 'math', id: ex.id, slice: [0, 12] }
          })),
          { id: 'toan_u3_chest', kind: 'chest', icon: 'chest', label: 'Rương Học Kì 2 (+50 💎)', gems: 50 },
          ...ck2.slice(0, 2).map((ex, i) => ({
            id: `toan_u3_k${i + 1}`, kind: i === 1 ? 'trophy' : 'lesson', icon: i === 1 ? 'trophy' : 'bolt',
            label: `Cuối HK2: ${ex.t.slice(0, 42)}`, xp: 55, examRef: { folder: 'math', id: ex.id, slice: [0, 12] }
          }))
        ]
      },
      {
        id: 'toan_u4', unitNum: 4, title: 'Chặng 4: Đấu Trường Tốt Nghiệp THPT & Đề Bộ GD',
        desc: 'Tổng lực chinh phục đề Minh họa/Chính thức Bộ GD&ĐT và đề Sở GD các tỉnh.',
        color: '#FF9600', shade: '#E07B00', mascotMood: 'jump',
        nodes: [
          ...tn.slice(0, 2).map((ex, i) => ({
            id: `toan_u4_n${i + 1}`, kind: 'lesson', icon: 'star',
            label: ex.t.slice(0, 48), xp: 50, examRef: { folder: 'math', id: ex.id, slice: [0, 12] }
          })),
          { id: 'toan_u4_chest', kind: 'chest', icon: 'chest', label: 'Rương Vàng THPT (+75 💎)', gems: 75 },
          ...tn.slice(2, 4).map((ex, i) => ({
            id: `toan_u4_t${i + 1}`, kind: i === 1 ? 'trophy' : 'lesson', icon: i === 1 ? 'trophy' : 'bolt',
            label: ex.t.slice(0, 48), xp: 65, examRef: { folder: 'math', id: ex.id, slice: [0, 12] }
          }))
        ]
      }
    ];
  }

  function buildEnglishUnits() {
    const idx = window.ENGLISH_EXAMS_INDEX || [];
    const vy = idx.find(x => x.id === 'ee_sp01');
    const son = idx.find(x => x.id === 'ee_sp02');
    const hk1 = idx.filter(x => x.c === 'lop-12' && (x.s === 'gk1' || x.s === 'ck1') && x.cur === '2018').slice(0, 3);
    const tt = idx.filter(x => x.c === 'tot-nghiep' && x.cur === '2018').slice(0, 4);

    const units = [];
    const vb = window.ENGLISH_VOCAB_BANK || [];
    if (vb.length) {
      units.push({
        id: 'en_u0', unitNum: 1, title: 'Chặng 1: Từ Vựng & Ngữ Pháp Global Success (Unit 1–10)',
        desc: 'Luyện Collocations, Phrasal Verbs, So sánh kép, Bị động truyền khiến & Câu điều kiện.',
        color: '#1CB0F6', shade: '#1899D6', mascotMood: 'idle',
        nodes: [
          ...(vb[0] ? [{ id: 'en_vb_1', kind: 'lesson', icon: 'star', label: 'Unit 1–3: Life Stories & Green Living (8 câu)', xp: 30, loader: async () => vb[0].mcq.map(q => ({ ...q, qType: 'mcq', uid: 'ev_' + q.id })) }] : []),
          ...(vb[1] ? [{ id: 'en_vb_2', kind: 'lesson', icon: 'book', label: 'Unit 4–6: Urbanisation, Work & AI (8 câu)', xp: 30, loader: async () => vb[1].mcq.map(q => ({ ...q, qType: 'mcq', uid: 'ev_' + q.id })) }] : []),
          { id: 'en_vb_chest', kind: 'chest', icon: 'chest', label: 'Rương Từ Vựng (+40 💎)', gems: 40 },
          ...(vb[2] ? [{ id: 'en_vb_3', kind: 'trophy', icon: 'trophy', label: 'Unit 7–10: Media, Wildlife & Lifelong Learning (8 câu)', xp: 45, loader: async () => vb[2].mcq.map(q => ({ ...q, qType: 'mcq', uid: 'ev_' + q.id })) }] : [])
        ]
      });
    }
    if (vy) {
      units.push({
        id: 'en_u1', unitNum: units.length + 1, title: `Chặng ${units.length + 1}: Empire Team — Chị Phương Vy`,
        desc: 'Đọc điền Tờ rơi, Sắp xếp hội thoại/thư, Điền khuyết & 2 Bài đọc hiểu có giải thích chi tiết.',
        color: '#FF4B4B', shade: '#EA2B2B', mascotMood: 'idle',
        nodes: [
          { id: 'en_u1_n1', kind: 'lesson', icon: 'star', label: 'Part 1 & 2: Leaflet & Passage Cloze (Q1–12)', xp: 35, examRef: { folder: 'english', id: vy.id, slice: [0, 12] } },
          { id: 'en_u1_n2', kind: 'lesson', icon: 'book', label: 'Part 3 & 4: Ordering & Completion (Q13–22)', xp: 35, examRef: { folder: 'english', id: vy.id, slice: [12, 22] } },
          { id: 'en_u1_chest', kind: 'chest', icon: 'chest', label: 'Rương English (+45 💎)', gems: 45 },
          { id: 'en_u1_n3', kind: 'lesson', icon: 'bolt', label: 'Part 5: Reading — Role Models (Q23–30)', xp: 40, examRef: { folder: 'english', id: vy.id, slice: [22, 30] } },
          { id: 'en_u1_trophy', kind: 'trophy', icon: 'trophy', label: 'Part 6: Reading — Future Cities (Q31–40)', xp: 55, examRef: { folder: 'english', id: vy.id, slice: [30, 40] } }
        ]
      });
    }
    if (son) {
      units.push({
        id: 'en_u2', unitNum: units.length + 1, title: `Chặng ${units.length + 1}: Empire Team — Thầy Hoài Sơn`,
        desc: 'Luyện sắc bén kỹ năng Ordering, Jane Goodall, Food Miles, Hallyu & Zero-Waste Cloze.',
        color: '#CE82FF', shade: '#A560E8', mascotMood: 'encourage',
        nodes: [
          { id: 'en_u2_n1', kind: 'lesson', icon: 'star', label: 'Part 1 & 2: Ordering & Jane Goodall (Q1–10)', xp: 35, examRef: { folder: 'english', id: son.id, slice: [0, 10] } },
          { id: 'en_u2_n2', kind: 'lesson', icon: 'book', label: 'Part 3: Reading — Food Miles (Q11–20)', xp: 40, examRef: { folder: 'english', id: son.id, slice: [10, 20] } },
          { id: 'en_u2_chest', kind: 'chest', icon: 'chest', label: 'Rương Từ Vựng (+45 💎)', gems: 45 },
          { id: 'en_u2_n3', kind: 'lesson', icon: 'bolt', label: 'Part 4: Reading — Hallyu Wave (Q21–28)', xp: 40, examRef: { folder: 'english', id: son.id, slice: [20, 28] } },
          { id: 'en_u2_trophy', kind: 'trophy', icon: 'trophy', label: 'Part 5 & 6: Film Week & Zero-Waste (Q29–40)', xp: 55, examRef: { folder: 'english', id: son.id, slice: [28, 40] } }
        ]
      });
    }
    units.push({
      id: 'en_u3', unitNum: units.length + 1, title: `Chặng ${units.length + 1}: Kiểm Tra Học Kì & Sở GD 2025–2026`,
      desc: 'Luyện từng chặng ngắn 12 câu kèm khung bài đọc tự động từ kho 139 đề Tiếng Anh 12.',
      color: '#58CC02', shade: '#46A302', mascotMood: 'happy',
      nodes: [
        ...hk1.slice(0, 2).map((ex, i) => ({
          id: `en_u3_h${i + 1}`, kind: 'lesson', icon: 'star',
          label: ex.t.slice(0, 48), xp: 40, examRef: { folder: 'english', id: ex.id, slice: [0, 12] }
        })),
        { id: 'en_u3_chest', kind: 'chest', icon: 'chest', label: 'Rương Sở GD (+60 💎)', gems: 60 },
        ...tt.slice(0, 2).map((ex, i) => ({
          id: `en_u3_t${i + 1}`, kind: i === 1 ? 'trophy' : 'lesson', icon: i === 1 ? 'trophy' : 'bolt',
          label: ex.t.slice(0, 48), xp: 55, examRef: { folder: 'english', id: ex.id, slice: [0, 12] }
        }))
      ]
    });
    return units;
  }

  function buildDgnlUnits() {
    const bank = window.DGNL_BANK || [];
    const cols = [
      { bg: '#6366F1', shade: '#4338CA' },
      { bg: '#EC4899', shade: '#BE185D' },
      { bg: '#10B981', shade: '#047857' }
    ];
    return bank.map((u, i) => ({
      id: u.id,
      unitNum: i + 1,
      title: u.title,
      desc: u.desc,
      color: cols[i % cols.length].bg,
      shade: cols[i % cols.length].shade,
      mascotMood: i === 0 ? 'idle' : i === 1 ? 'encourage' : 'happy',
      nodes: [
        {
          id: `${u.id}_n1`, kind: 'lesson', icon: 'star',
          label: `Khởi động ${u.kicker} (${Math.ceil(u.mcq.length / 2)} câu)`,
          xp: 35,
          loader: async () => u.mcq.slice(0, Math.ceil(u.mcq.length / 2)).map(q => ({ ...q, qType: 'mcq', uid: 'dg_' + q.id }))
        },
        { id: `${u.id}_chest`, kind: 'chest', icon: 'chest', label: 'Rương ĐGNL (+45 💎)', gems: 45 },
        {
          id: `${u.id}_n2`, kind: 'trophy', icon: 'trophy',
          label: `Vượt Chặng ${u.kicker} (${u.mcq.length} câu tổng hợp)`,
          xp: 55,
          loader: async () => u.mcq.map(q => ({ ...q, qType: 'mcq', uid: 'dg_' + q.id }))
        }
      ]
    }));
  }

  return {
    getUnits(subKey) {
      if (subKey === 'vat-li') return buildPhysicsUnits();
      if (subKey === 'hoa') return buildChemUnits();
      if (subKey === 'anh') return buildEnglishUnits();
      if (subKey === 'dgnl') return buildDgnlUnits();
      return buildMathUnits();
    },

    // Heart Practice: 6 quick pure-theory questions to earn +1 Heart!
    getHeartPracticeQuestions(subKey) {
      const pickN = (arr, n) => {
        const c = [...arr];
        for (let i = c.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [c[i], c[j]] = [c[j], c[i]];
        }
        return c.slice(0, n);
      };
      if (subKey === 'hoa') {
        const ct = (window.CHEM_THEORY_BANK || []).flatMap(ch => ch.mcq);
        const pool = [...ct, ...(window.QUIZ_DATA || []), ...(window.QUIZ_B13_DATA || [])];
        return pickN(pool, 6).map(q => ({ ...q, qType: 'mcq', uid: 'hp_' + q.id }));
      }
      if (subKey === 'anh') {
        const vb = (window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq);
        if (vb.length) return pickN(vb, 6).map(q => ({ ...q, qType: 'mcq', uid: 'hp_' + q.id }));
      }
      if (subKey === 'dgnl') {
        const dg = (window.DGNL_BANK || []).flatMap(u => u.mcq);
        if (dg.length) return pickN(dg, 6).map(q => ({ ...q, qType: 'mcq', uid: 'hp_' + q.id }));
      }
      const pt = (window.PHYSICS_THEORY_BANK || []).flatMap(ch => ch.mcq);
      return pickN(pt, 6).map(q => ({ ...q, qType: 'mcq', uid: 'hp_' + q.id }));
    }
  };
})();
