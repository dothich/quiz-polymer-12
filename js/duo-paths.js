// ==================== DUOLINGO PURE-THEORY & FORMULA LEARNING PATHS (5 SUBJECTS) ====================
// 100% Lý thuyết + Hỏi Công thức (Trắc nghiệm 4 lựa chọn & Đúng/Sai) — KHÔNG giải đề tính toán dài!
window.DuoPaths = (function () {
  function pickSlice(arr, start, end) {
    return (arr || []).slice(start, end);
  }
  function tagMcq(arr, pref) {
    return (arr || []).map((q, i) => ({ ...q, qType: 'mcq', uid: `${pref}_${q.id || i}` }));
  }
  function tagTf(arr, pref) {
    return (arr || []).map((q, i) => ({ ...q, qType: 'tf', uid: `${pref}_${q.id || i}` }));
  }

  function buildMathUnits() {
    const curated = window.MATH_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.math) || { mcq: [], tf: [] };
    const colors = [
      { bg: '#1CB0F6', shade: '#1899D6' },
      { bg: '#CE82FF', shade: '#A560E8' },
      { bg: '#58CC02', shade: '#46A302' },
      { bg: '#FF9600', shade: '#E07B00' }
    ];

    return curated.map((ch, ci) => {
      const col = colors[ci % colors.length];
      const chMinedMcq = mined.mcq.filter(q => q.chapter === ch.id);
      const chFormulaMcq = chMinedMcq.filter(q => String(q.id || '').startsWith('mf_'));
      const chExamTheoryMcq = chMinedMcq.filter(q => !String(q.id || '').startsWith('mf_'));
      const chMinedTf = mined.tf.filter(q => q.chapter === ch.id);

      const nodes = [
        {
          id: `toan_${ch.id}_core`, kind: 'lesson', icon: 'star',
          label: `Lý thuyết Cốt lõi (${ch.mcq.length} câu TN)`, xp: 30,
          loader: async () => tagMcq(ch.mcq, `mc_${ch.id}`)
        }
      ];
      if (chFormulaMcq.length) {
        nodes.push({
          id: `toan_${ch.id}_form`, kind: 'lesson', icon: 'book',
          label: `Hỏi nhanh Công thức (${chFormulaMcq.length} câu)`, xp: 30,
          loader: async () => tagMcq(chFormulaMcq, `mf_${ch.id}`)
        });
      }
      nodes.push({
        id: `toan_${ch.id}_chest`, kind: 'chest', icon: 'chest',
        label: `Rương Công Thức (+40 💎)`, gems: 40
      });
      if (chExamTheoryMcq.length) {
        nodes.push({
          id: `toan_${ch.id}_ex1`, kind: 'lesson', icon: 'bolt',
          label: `Lý thuyết tổng hợp từ đề #1 (${Math.min(12, chExamTheoryMcq.length)} câu)`, xp: 35,
          loader: async () => tagMcq(pickSlice(chExamTheoryMcq, 0, 12), `me1_${ch.id}`)
        });
        if (chExamTheoryMcq.length > 12) {
          nodes.push({
            id: `toan_${ch.id}_ex2`, kind: 'lesson', icon: 'book',
            label: `Lý thuyết tổng hợp từ đề #2 (${Math.min(12, chExamTheoryMcq.length - 12)} câu)`, xp: 35,
            loader: async () => tagMcq(pickSlice(chExamTheoryMcq, 12, 24), `me2_${ch.id}`)
          });
        }
      }
      const tfPool = [...(ch.tf || []), ...chMinedTf.slice(0, 4)];
      if (tfPool.length) {
        nodes.push({
          id: `toan_${ch.id}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Lý thuyết ${ch.kicker} (${tfPool.length} câu)`, xp: 55,
          loader: async () => tagTf(tfPool, `mtf_${ch.id}`)
        });
      }

      return {
        id: `toan_u${ci + 1}`,
        unitNum: ci + 1,
        title: `${ch.kicker}: ${ch.title}`,
        desc: ch.desc,
        color: col.bg,
        shade: col.shade,
        mascotMood: ci % 2 === 0 ? 'idle' : 'encourage',
        nodes
      };
    });
  }

  function buildPhysicsUnits() {
    const bank = window.PHYSICS_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.physics) || { mcq: [], tf: [] };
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
          { id: `vl_u${ci + 1}_n1`, kind: 'lesson', icon: 'star', label: 'Nhận biết Lý thuyết (12 câu)', xp: 30, loader: async () => tagMcq(pickSlice(ch.mcq, 0, 12), 'pt') },
          { id: `vl_u${ci + 1}_n2`, kind: 'lesson', icon: 'book', label: 'Củng cố Khái niệm (12 câu)', xp: 30, loader: async () => tagMcq(pickSlice(ch.mcq, 12, 24), 'pt') },
          { id: `vl_u${ci + 1}_chest`, kind: 'chest', icon: 'chest', label: 'Rương Lý Thuyết (+40 💎)', gems: 40 },
          { id: `vl_u${ci + 1}_n3`, kind: 'lesson', icon: 'bolt', label: 'Thông hiểu & Bẫy Lý thuyết (16 câu)', xp: 40, loader: async () => tagMcq(pickSlice(ch.mcq, 24, 40), 'pt') },
          { id: `vl_u${ci + 1}_trophy`, kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Lý thuyết ${ch.kicker} (${ch.tf.length} câu)`, xp: 55, loader: async () => tagTf(ch.tf, 'pt') }
        ]
      };
    });

    // Unit 5: 100% Formula & Mined Pure Theory from 198 Physics Exams!
    const pfFormulas = mined.mcq.filter(q => String(q.id || '').startsWith('pf_'));
    const pfExams = mined.mcq.filter(q => !String(q.id || '').startsWith('pf_'));
    if (pfFormulas.length || pfExams.length) {
      const u5Nodes = [];
      if (pfFormulas.length) {
        u5Nodes.push({
          id: 'vl_u5_f1', kind: 'lesson', icon: 'star',
          label: `Hỏi nhanh Công thức Vật lí 12 — Phần 1 (${Math.min(16, pfFormulas.length)} câu)`, xp: 40,
          loader: async () => tagMcq(pickSlice(pfFormulas, 0, 16), 'pf1')
        });
        if (pfFormulas.length > 16) {
          u5Nodes.push({
            id: 'vl_u5_f2', kind: 'lesson', icon: 'book',
            label: `Hỏi nhanh Công thức Vật lí 12 — Phần 2 (${pfFormulas.length - 16} câu)`, xp: 40,
            loader: async () => tagMcq(pickSlice(pfFormulas, 16, 40), 'pf2')
          });
        }
      }
      u5Nodes.push({ id: 'vl_u5_chest', kind: 'chest', icon: 'chest', label: 'Rương Công Thức (+60 💎)', gems: 60 });
      if (pfExams.length) {
        u5Nodes.push({
          id: 'vl_u5_m1', kind: 'lesson', icon: 'bolt',
          label: `Lý thuyết chọn lọc từ kho đề #1 (${Math.min(15, pfExams.length)} câu)`, xp: 45,
          loader: async () => tagMcq(pickSlice(pfExams, 0, 15), 'pm1')
        });
        u5Nodes.push({
          id: 'vl_u5_m2', kind: 'lesson', icon: 'book',
          label: `Lý thuyết chọn lọc từ kho đề #2 (${Math.min(15, Math.max(0, pfExams.length - 15))} câu)`, xp: 45,
          loader: async () => tagMcq(pickSlice(pfExams, 15, 30), 'pm2')
        });
        u5Nodes.push({
          id: 'vl_u5_trophy', kind: 'trophy', icon: 'trophy',
          label: `Tổng ôn Lý thuyết Kho Đề (${Math.min(20, Math.max(0, pfExams.length - 30))} TN + Đ/S)`, xp: 60,
          loader: async () => [...tagMcq(pickSlice(pfExams, 30, 50), 'pm3'), ...tagTf(mined.tf, 'pmtf')]
        });
      }
      units.push({
        id: 'vl_u5',
        unitNum: 5,
        title: 'Chặng 5: Hỏi Công Thức & Lý Thuyết Tổng Hợp Từ 198 Đề',
        desc: '100% câu hỏi công thức và lý thuyết chắt lọc từ các đề Sở GD&ĐT 2025–2026 (không bài tập tính dài).',
        color: '#FF4B4B',
        shade: '#EA2B2B',
        mascotMood: 'happy',
        nodes: u5Nodes
      });
    }
    return units;
  }

  function buildChemUnits() {
    const b12m = window.QUIZ_DATA || [];
    const b12t = window.QUIZ_TF_DATA || [];
    const b13m = window.QUIZ_B13_DATA || [];
    const b13t = window.QUIZ_B13_TF_DATA || [];
    const ct = window.CHEM_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.chemistry) || { mcq: [], tf: [] };

    return [
      {
        id: 'hh_u1', unitNum: 1, title: 'Chặng 1: Ester – Lipid & Carbohydrate',
        desc: 'Danh pháp, phản ứng xà phòng hóa, chất béo, glucose, fructose, saccharose, tinh bột và cellulose.',
        color: '#58CC02', shade: '#46A302', mascotMood: 'idle',
        nodes: [
          ...(ct[0] ? [{ id: 'hh_ct_c1', kind: 'lesson', icon: 'star', label: 'Chương 1: Ester – Lipid & Xà phòng (10 câu)', xp: 30, loader: async () => tagMcq(ct[0].mcq, 'ct1') }] : []),
          ...(ct[1] ? [{ id: 'hh_ct_c2', kind: 'lesson', icon: 'book', label: 'Chương 2: Carbohydrate (10 câu)', xp: 30, loader: async () => tagMcq(ct[1].mcq, 'ct2') }] : []),
          { id: 'hh_u1_chest', kind: 'chest', icon: 'chest', label: 'Rương Hữu Cơ (+40 💎)', gems: 40 },
          ...(ct[0]?.tf && ct[1]?.tf ? [{ id: 'hh_ct_tf12', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai: Ester – Lipid & Carbohydrate', xp: 50, loader: async () => tagTf([...ct[0].tf, ...ct[1].tf], 'ctf12') }] : [])
        ]
      },
      {
        id: 'hh_u2', unitNum: 2, title: 'Chặng 2: Amine – Amino Acid – Protein & Công Thức Hóa',
        desc: 'Tính base của amine, tính lưỡng tính amino acid, phản ứng biuret và bộ câu hỏi Công thức Hóa 12.',
        color: '#1CB0F6', shade: '#1899D6', mascotMood: 'encourage',
        nodes: [
          ...(ct[2] ? [{ id: 'hh_ct_c3', kind: 'lesson', icon: 'star', label: 'Chương 3: Amine – Amino Acid – Peptide (8 câu)', xp: 30, loader: async () => tagMcq(ct[2].mcq, 'ct3') }] : []),
          ...(mined.mcq.length ? [{ id: 'hh_ct_form', kind: 'lesson', icon: 'bolt', label: `Hỏi nhanh Công thức Hóa 12 (${mined.mcq.length} câu)`, xp: 35, loader: async () => tagMcq(mined.mcq, 'cf') }] : []),
          { id: 'hh_u2_chest', kind: 'chest', icon: 'chest', label: 'Rương Công Thức (+40 💎)', gems: 40 },
          ...(ct[2]?.tf ? [{ id: 'hh_ct_tf3', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai: Amine – Amino Acid – Protein', xp: 45, loader: async () => tagTf(ct[2].tf, 'ctf3') }] : [])
        ]
      },
      {
        id: 'hh_u3', unitNum: 3, title: 'Chặng 3: Đại Cương Về Polymer (Bài 12 SGK)',
        desc: 'Trọn bộ 80 câu trắc nghiệm lý thuyết + 18 câu Đúng/Sai chuyên sâu về Polymer.',
        color: '#CE82FF', shade: '#A560E8', mascotMood: 'idle',
        nodes: [
          { id: 'hh_p12_1', kind: 'lesson', icon: 'star', label: 'Nhận biết Polymer Phần 1 (15 câu)', xp: 30, loader: async () => tagMcq(pickSlice(b12m, 0, 15), 'b12') },
          { id: 'hh_p12_2', kind: 'lesson', icon: 'book', label: 'Nhận biết Polymer Phần 2 (15 câu)', xp: 30, loader: async () => tagMcq(pickSlice(b12m, 15, 30), 'b12') },
          { id: 'hh_p12_chest', kind: 'chest', icon: 'chest', label: 'Rương Polymer (+45 💎)', gems: 45 },
          { id: 'hh_p12_3', kind: 'lesson', icon: 'bolt', label: 'Thông hiểu Bài 12 (15 câu)', xp: 35, loader: async () => tagMcq(b12m.filter(q => q.level === 'thong-hieu').slice(0, 15), 'b12') },
          { id: 'hh_p12_tf', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai Lý thuyết Bài 12 (6 câu)', xp: 55, loader: async () => tagTf(pickSlice(b12t, 0, 6), 'b12t') }
        ]
      },
      {
        id: 'hh_u4', unitNum: 4, title: 'Chặng 4: Vật Liệu Polymer (Bài 13 SGK)',
        desc: 'Chất dẻo, composite, tơ, cao su, keo dán tổng hợp (100 câu TN + 28 câu Đ/S thuần lý thuyết).',
        color: '#FF9600', shade: '#E07B00', mascotMood: 'encourage',
        nodes: [
          { id: 'hh_p13_1', kind: 'lesson', icon: 'star', label: 'Chất dẻo & Composite (15 câu)', xp: 30, loader: async () => tagMcq(pickSlice(b13m, 0, 15), 'b13') },
          { id: 'hh_p13_2', kind: 'lesson', icon: 'book', label: 'Tơ & Cao su (15 câu)', xp: 30, loader: async () => tagMcq(pickSlice(b13m, 15, 30), 'b13') },
          { id: 'hh_p13_chest', kind: 'chest', icon: 'chest', label: 'Rương Vật Liệu (+45 💎)', gems: 45 },
          { id: 'hh_p13_3', kind: 'lesson', icon: 'bolt', label: 'Thông hiểu Bài 13 (15 câu)', xp: 35, loader: async () => tagMcq(b13m.filter(q => q.level === 'thong-hieu').slice(0, 15), 'b13') },
          { id: 'hh_p13_tf', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai Lý thuyết Bài 13 (6 câu)', xp: 55, loader: async () => tagTf(pickSlice(b13t, 0, 6), 'b13t') }
        ]
      },
      {
        id: 'hh_u5', unitNum: 5, title: 'Chặng 5: Pin Điện – Điện Phân & Đại Cương Kim Loại',
        desc: 'Quy tắc An-Ox / Cat-Red, suất điện động pin Galvani, điện phân nóng chảy/dung dịch & ăn mòn kim loại.',
        color: '#FF4B4B', shade: '#EA2B2B', mascotMood: 'happy',
        nodes: [
          ...(ct[3] ? [{ id: 'hh_ct_c5', kind: 'lesson', icon: 'star', label: 'Chương 5: Pin Điện & Điện Phân (6 câu)', xp: 30, loader: async () => tagMcq(ct[3].mcq, 'ct5') }] : []),
          ...(ct[4] ? [{ id: 'hh_ct_c6', kind: 'lesson', icon: 'book', label: 'Chương 6: Đại Cương Kim Loại & Ăn Mòn (6 câu)', xp: 30, loader: async () => tagMcq(ct[4].mcq, 'ct6') }] : []),
          { id: 'hh_u5_chest', kind: 'chest', icon: 'chest', label: 'Rương Vô Cơ (+50 💎)', gems: 50 },
          ...(ct[3]?.tf && ct[4]?.tf ? [{ id: 'hh_ct_tf56', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai: Pin Điện, Điện Phân & Ăn Mòn', xp: 55, loader: async () => tagTf([...ct[3].tf, ...ct[4].tf], 'ctf56') }] : [])
        ]
      }
    ];
  }

  function buildEnglishUnits() {
    const vb = window.ENGLISH_VOCAB_BANK || [];
    const cols = [
      { bg: '#1CB0F6', shade: '#1899D6' },
      { bg: '#CE82FF', shade: '#A560E8' },
      { bg: '#58CC02', shade: '#46A302' },
      { bg: '#FF4B4B', shade: '#EA2B2B' }
    ];
    return vb.map((u, i) => ({
      id: `en_u${i + 1}`,
      unitNum: i + 1,
      title: `${u.kicker}: ${u.title}`,
      desc: u.desc,
      color: cols[i % cols.length].bg,
      shade: cols[i % cols.length].shade,
      mascotMood: i % 2 === 0 ? 'idle' : 'happy',
      nodes: [
        {
          id: `${u.id}_mcq`, kind: 'lesson', icon: 'star',
          label: `Trắc nghiệm Công thức & Từ vựng (${u.mcq.length} câu)`, xp: 35,
          loader: async () => tagMcq(u.mcq, `ev_${u.id}`)
        },
        { id: `${u.id}_chest`, kind: 'chest', icon: 'chest', label: 'Rương English (+40 💎)', gems: 40 },
        ...(u.tf && u.tf.length ? [{
          id: `${u.id}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Quy tắc Ngữ pháp (${u.tf.length} câu • ${u.tf.length * 4} ý)`, xp: 50,
          loader: async () => tagTf(u.tf, `evtf_${u.id}`)
        }] : [])
      ]
    }));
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
          label: `Lý thuyết & Tư duy ${u.kicker} (${u.mcq.length} câu TN)`,
          xp: 35,
          loader: async () => tagMcq(u.mcq, `dg_${u.id}`)
        },
        { id: `${u.id}_chest`, kind: 'chest', icon: 'chest', label: 'Rương ĐGNL (+45 💎)', gems: 45 },
        ...(u.tf && u.tf.length ? [{
          id: `${u.id}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Quy luật Logic (${u.tf.length} câu)`,
          xp: 50,
          loader: async () => tagTf(u.tf, `dgtf_${u.id}`)
        }] : [])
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

    getHeartPracticeQuestions(subKey) {
      const pickN = (arr, n) => {
        const c = [...arr];
        for (let i = c.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [c[i], c[j]] = [c[j], c[i]];
        }
        return c.slice(0, n);
      };
      if (subKey === 'toan') {
        const m = [...(window.MATH_THEORY_BANK || []).flatMap(c => c.mcq), ...((window.MINED_THEORY_BANK?.math?.mcq) || [])];
        return pickN(m, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpm_' + (q.id || i) }));
      }
      if (subKey === 'hoa') {
        const ct = (window.CHEM_THEORY_BANK || []).flatMap(ch => ch.mcq);
        const pool = [...ct, ...(window.QUIZ_DATA || []), ...(window.QUIZ_B13_DATA || [])];
        return pickN(pool, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hph_' + (q.id || i) }));
      }
      if (subKey === 'anh') {
        const vb = (window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq);
        if (vb.length) return pickN(vb, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpa_' + (q.id || i) }));
      }
      if (subKey === 'dgnl') {
        const dg = (window.DGNL_BANK || []).flatMap(u => u.mcq);
        if (dg.length) return pickN(dg, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpd_' + (q.id || i) }));
      }
      const pt = (window.PHYSICS_THEORY_BANK || []).flatMap(ch => ch.mcq);
      return pickN(pt, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpp_' + (q.id || i) }));
    }
  };
})();
