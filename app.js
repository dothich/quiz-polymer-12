// ==================== CỔNG ÔN THI LỚP 12 — APP LOGIC ====================
const LETTERS = ['A', 'B', 'C', 'D'];
const TF_LETTERS = ['a', 'b', 'c', 'd'];

const ENCOURAGEMENTS = [
  'Giỏi quá trời luôn em ơi! Tiếp tục giữ vững phong độ nhé!',
  'Mỗi ngày tiến bộ thêm một chút, kỳ thi tới chắc chắn 9+!',
  'Tự hào về em lắm luôn! Nghỉ uống ngụm nước rồi chiến tiếp nào.',
  'Không gì làm khó được em yêu đâu, cố lên nha!',
  'Phong độ quá đỉnh! Ôn thêm vài đề nữa là bá chủ luôn!'
];

function pickRandom(arr, k) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, k);
}

function renderMathIn(el) {
  if (!el) return;
  if (typeof window.renderMathInElement === 'function') {
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  } else {
    setTimeout(() => renderMathIn(el), 150);
  }
}

// ==================== STORAGE: HISTORY, BOOKMARKS, STREAK ====================
const Store = {
  getHistory: () => JSON.parse(localStorage.getItem('ont12_history') || '[]'),
  addHistory(entry) {
    const h = this.getHistory();
    h.unshift({ ...entry, date: new Date().toISOString() });
    localStorage.setItem('ont12_history', JSON.stringify(h.slice(0, 120)));
    this.touchStreak();
  },
  getBest: id => localStorage.getItem(`ont12_best_${id}`),
  setBest(id, score) {
    const prev = parseFloat(this.getBest(id) || '-1');
    if (parseFloat(score) > prev) localStorage.setItem(`ont12_best_${id}`, String(score));
  },
  getBookmarks: () => JSON.parse(localStorage.getItem('ont12_bookmarks') || '{}'),
  toggleBookmark(id) {
    const b = this.getBookmarks();
    if (b[id]) delete b[id]; else b[id] = true;
    localStorage.setItem('ont12_bookmarks', JSON.stringify(b));
    return !!b[id];
  },
  getDoneMap: () => JSON.parse(localStorage.getItem('ont12_done') || '{}'),
  markDone(id, score) {
    const d = this.getDoneMap();
    d[id] = { score, at: Date.now() };
    localStorage.setItem('ont12_done', JSON.stringify(d));
    if (score !== undefined) this.setBest(id, score);
  },
  touchStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const data = JSON.parse(localStorage.getItem('ont12_streak') || '{"days":0,"last":""}');
    if (data.last === today) return data.days;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    data.days = data.last === yesterday ? data.days + 1 : 1;
    data.last = today;
    localStorage.setItem('ont12_streak', JSON.stringify(data));
    updateStreakUI();
    return data.days;
  },
  getStreak() {
    const data = JSON.parse(localStorage.getItem('ont12_streak') || '{"days":1,"last":""}');
    return Math.max(1, data.days || 1);
  }
};

function updateStreakUI() {
  document.getElementById('streakText').textContent = `${Store.getStreak()} ngày`;
}

// ==================== CONFETTI FIREWORKS (>= 8.0) ====================
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#7c3aed', '#059669', '#f59e0b', '#ec4899', '#2563eb'];
  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 4,
    vy: 3 + Math.random() * 4.5,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.2,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frames = 0;
  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (++frames < 140) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}

// ==================== SUBJECTS & CHEMISTRY DATA ====================
const CHEM_LESSONS = [
  {
    id: 'b12', kicker: 'Bài 12', title: 'Đại cương về Polymer',
    meta: '80 câu 4 lựa chọn • 18 câu Đúng/Sai',
    exams: [
      {
        id: 'b12-quick', type: 'mixed', featured: true, timeLimit: 15,
        title: 'Đề Luyện Nhanh Bài 12 (12 Trắc nghiệm + 2 Đúng/Sai)',
        desc: 'Đề nhẹ nhàng 15 phút, bốc ngẫu nhiên 12 câu Phần I + 2 câu Đúng/Sai lý thuyết.',
        tags: [{ text: 'Khuyên dùng', cls: 'tag-amber' }, { text: '12 TN + 2 Đ/S', cls: 'tag-purple' }],
        getQuestions: () => [
          ...pickRandom(window.QUIZ_DATA, 12).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })),
          ...pickRandom(window.QUIZ_TF_DATA, 2).map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id }))
        ]
      },
      {
        id: 'b12-tf', type: 'tf', timeLimit: 25,
        title: 'Phần II — Trắc nghiệm Đúng / Sai Lý thuyết (18 câu)',
        desc: 'Trọn bộ 18 câu Đúng/Sai thuần lý thuyết (72 ý), có giải thích chi tiết từng ý.',
        tags: [{ text: 'Đúng / Sai', cls: 'tag-purple' }, { text: 'Chỉ lý thuyết', cls: 'tag-green' }],
        getQuestions: () => window.QUIZ_TF_DATA.map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id }))
      },
      {
        id: 'b12-mcq', type: 'mcq', timeLimit: 45,
        title: 'Phần I — Trọn bộ 80 câu Nhiều lựa chọn',
        desc: '57 câu Nhận biết + 23 câu Thông hiểu (Trang 9–15), đầy đủ hình công thức & kí hiệu nhựa.',
        tags: [{ text: '4 lựa chọn', cls: 'tag-purple' }, { text: '80 câu', cls: 'tag-green' }],
        getQuestions: () => window.QUIZ_DATA.map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id }))
      },
      {
        id: 'b12-th', type: 'mcq', timeLimit: 20,
        title: 'Chuyên đề Thông hiểu Bài 12 (23 câu)',
        desc: 'Luyện chắc 23 câu phân loại suy luận monomer, cấu tạo mạch và phản ứng polymer.',
        tags: [{ text: 'Thông hiểu', cls: 'tag-amber' }, { text: '23 câu', cls: 'tag-green' }],
        getQuestions: () => window.QUIZ_DATA.filter(q => q.level === 'thong-hieu').map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id }))
      }
    ]
  },
  {
    id: 'b13', kicker: 'Bài 13', title: 'Vật liệu Polymer',
    meta: '100 câu 4 lựa chọn • 28 câu Đúng/Sai',
    exams: [
      {
        id: 'b13-quick', type: 'mixed', featured: true, timeLimit: 15,
        title: 'Đề Luyện Nhanh Bài 13 (12 Trắc nghiệm + 2 Đúng/Sai)',
        desc: 'Đề nhẹ nhàng 15 phút: 12 câu Phần I + 2 câu Đúng/Sai về Chất dẻo, Tơ, Cao su, Composite, Keo dán.',
        tags: [{ text: 'Khuyên dùng', cls: 'tag-amber' }, { text: '12 TN + 2 Đ/S', cls: 'tag-purple' }],
        getQuestions: () => [
          ...pickRandom(window.QUIZ_B13_DATA, 12).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })),
          ...pickRandom(window.QUIZ_B13_TF_DATA, 2).map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id }))
        ]
      },
      {
        id: 'b13-tf', type: 'tf', timeLimit: 30,
        title: 'Phần II — Trắc nghiệm Đúng / Sai Lý thuyết (28 câu)',
        desc: 'Trọn bộ 28 câu Đúng/Sai thuần lý thuyết (112 ý), không tính toán, kèm giải thích chi tiết.',
        tags: [{ text: 'Đúng / Sai', cls: 'tag-purple' }, { text: 'Chỉ lý thuyết', cls: 'tag-green' }],
        getQuestions: () => window.QUIZ_B13_TF_DATA.map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id }))
      },
      {
        id: 'b13-mcq', type: 'mcq', timeLimit: 45,
        title: 'Phần I — Trọn bộ 100 câu Nhiều lựa chọn',
        desc: '75 câu Nhận biết + 25 câu Thông hiểu về Chất dẻo, Tơ, Cao su, Composite và Keo dán.',
        tags: [{ text: '4 lựa chọn', cls: 'tag-purple' }, { text: '100 câu', cls: 'tag-green' }],
        getQuestions: () => window.QUIZ_B13_DATA.map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id }))
      },
      {
        id: 'b13-th', type: 'mcq', timeLimit: 20,
        title: 'Chuyên đề Thông hiểu Bài 13 (25 câu)',
        desc: 'Luyện chắc 25 câu phân loại Thông hiểu về tính chất, ứng dụng và nhận định đúng/sai.',
        tags: [{ text: 'Thông hiểu', cls: 'tag-amber' }, { text: '25 câu', cls: 'tag-green' }],
        getQuestions: () => window.QUIZ_B13_DATA.filter(q => q.level === 'thong-hieu').map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id }))
      }
    ]
  }
];

const SUBJECTS = [
  {
    id: 'toan-12', name: 'Toán học 12', ready: true,
    desc: 'Lớp 12 (GK1, CK1, GK2, CK2) & Tốt nghiệp THPT (Đề thật + 60 tỉnh 2024–2026)',
    color: 'linear-gradient(135deg, #2563eb, #7c3aed)',
    icon: '<path d="M4 19h16M5 15l4-8 4 5 4-9 3 6"/>',
    foot: `${(window.MATH_CATALOG?.length || 0) + (window.MATH_INTERACTIVE_EXAMS?.length || 0)} đề sẵn sàng`
  },
  {
    id: 'hoa-12', name: 'Hóa học 12', ready: true,
    desc: 'Chương 4: Polymer — Bài 12 & Bài 13 (Lý thuyết 4 lựa chọn + Đúng/Sai)',
    color: 'linear-gradient(135deg, #7c3aed, #059669)',
    icon: '<path d="M9 3h6M10 3v6.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 9.5V3"/>',
    foot: '2 bài học • 226 câu'
  },
  {
    id: 'vat-li-12', name: 'Vật lí 12', ready: true,
    desc: 'Lớp 12 (GK1, CK1, GK2, CK2) & Tốt nghiệp THPT (Vật lí nhiệt, Khí, Từ trường, Hạt nhân)',
    color: 'linear-gradient(135deg, #ea580c, #f59e0b)',
    icon: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/>',
    foot: `${(window.PHYSICS_CATALOG?.length || 0) + (window.PHYSICS_INTERACTIVE_EXAMS?.length || 0)} đề có đáp án`
  },
  {
    id: 'anh-12', name: 'Tiếng Anh 12', ready: false,
    desc: 'Ngữ pháp, Từ vựng, Đọc hiểu & Sắp xếp câu chuẩn 2025...',
    color: 'linear-gradient(135deg, #db2777, #f43f5e)',
    icon: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
    foot: 'Đang cập nhật nội dung'
  },
  {
    id: 'van-12', name: 'Ngữ văn 12', ready: false,
    desc: 'Đọc hiểu văn bản, Kiến thức tiếng Việt & Tác phẩm...',
    color: 'linear-gradient(135deg, #4f46e5, #818cf8)',
    icon: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    foot: 'Đang cập nhật nội dung'
  },
  {
    id: 'dgnl', name: 'Đánh giá năng lực', ready: false,
    desc: 'Tư duy định lượng, Tư duy định tính, Logic & Giải quyết vấn đề ĐHQG...',
    color: 'linear-gradient(135deg, #059669, #0d9488)',
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    foot: 'Đang cập nhật nội dung'
  }
];

// ==================== APP STATE ====================
let currentView = 'portal'; // 'portal' | 'math' | 'chem' | 'quiz' | 'split'
let prevHub = 'portal';
let hubSubject = 'toan'; // 'toan' | 'vat-li'
let subjectFilterMode = 'all';
let activeChemLesson = 'b12';
let activeFormulaModalSub = 'toan';

function getHubConfig() {
  if (hubSubject === 'vat-li') {
    return {
      key: 'vat-li', name: 'Vật lí 12', fullTitle: 'Vật lí 12 & Tốt nghiệp THPT',
      catalog: window.PHYSICS_CATALOG || [],
      interactive: window.PHYSICS_INTERACTIVE_EXAMS || [],
      formulas: window.PHYSICS_FORMULAS || []
    };
  }
  return {
    key: 'toan', name: 'Toán học 12', fullTitle: 'Toán học 12 & Tốt nghiệp THPT',
    catalog: window.MATH_CATALOG || [],
    interactive: window.MATH_INTERACTIVE_EXAMS || [],
    formulas: window.MATH_FORMULAS || []
  };
}

function renderFormulaCardsHtml(formulas) {
  return (formulas || []).map(sec => `
    <div class="formula-card">
      <h4>${sec.title}</h4>
      ${sec.items.map(it => `<div class="formula-row"><span class="formula-name">${it.name}</span><div>$$${it.latex}$$</div></div>`).join('')}
    </div>
  `).join('');
}

const mathState = {
  cat: 'lop-12',     // 'lop-12' | 'tot-nghiep'
  sub: 'gk1',        // 'gk1'|'ck1'|'gk2'|'ck2' or 'de-that'|'thi-thu'
  search: '',
  year: 'all',
  region: 'all',
  province: 'all',
  status: 'all',
  onlySo: false,
  page: 1,
  perPage: 24
};

const quizState = {
  exam: null,
  mode: 'practice', // 'practice' | 'exam'
  questions: [],
  currentIdx: 0,
  answers: {},
  flags: {},
  submitted: false,
  seconds: 0,
  limitSeconds: 90 * 60
};

const splitState = {
  item: null,
  answers: {},
  seconds: 0,
  limitSeconds: 90 * 60
};

// ==================== VIEW ROUTER ====================
function setView(view) {
  currentView = view;
  ['portalView', 'mathView', 'subjectView', 'quizView', 'splitView'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  const map = { portal: 'portalView', math: 'mathView', chem: 'subjectView', quiz: 'quizView', split: 'splitView' };
  document.getElementById(map[view]).classList.remove('hidden');

  const inExam = view === 'quiz' || view === 'split';
  document.getElementById('btnNavBack').classList.toggle('hidden', view === 'portal');
  document.getElementById('timerBadge').classList.toggle('hidden', !inExam);
  document.getElementById('btnNavSubmit').classList.toggle('hidden', view !== 'quiz');
  document.getElementById('navBackLabel').textContent =
    inExam ? (prevHub === 'math' ? getHubConfig().name : prevHub === 'chem' ? 'Hóa học 12' : 'Trang chủ') : 'Trang chủ';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showPortal() { renderPortal(); setView('portal'); }
function openSubject(id) {
  if (id === 'toan-12') {
    hubSubject = 'toan'; prevHub = 'math'; mathState.cat = 'lop-12'; mathState.sub = 'gk1'; mathState.page = 1;
    renderMathHub(); setView('math');
  } else if (id === 'vat-li-12') {
    hubSubject = 'vat-li'; prevHub = 'math'; mathState.cat = 'lop-12'; mathState.sub = 'gk1'; mathState.page = 1;
    renderMathHub(); setView('math');
  } else if (id === 'hoa-12') {
    prevHub = 'chem'; renderChemSubject(); setView('chem');
  }
}

// ==================== 1. PORTAL RENDER ====================
function renderPortal(query = '') {
  const q = query.trim().toLowerCase();
  const totalAll = (window.MATH_CATALOG?.length || 0) + (window.MATH_INTERACTIVE_EXAMS?.length || 0)
    + (window.PHYSICS_CATALOG?.length || 0) + (window.PHYSICS_INTERACTIVE_EXAMS?.length || 0);
  document.getElementById('kpiTotalExams').textContent = totalAll.toLocaleString('vi-VN');

  // Global quick search results (across both Math & Physics)
  const resWrap = document.getElementById('portalSearchResults');
  if (q.length >= 2) {
    const allCat = [...(window.MATH_CATALOG || []), ...(window.PHYSICS_CATALOG || [])];
    const matches = allCat.filter(x =>
      x.t.toLowerCase().includes(q) || x.p.toLowerCase().includes(q)
    ).slice(0, 6);
    if (matches.length) {
      resWrap.classList.remove('hidden');
      document.getElementById('portalSearchGrid').innerHTML = matches.map(renderMathCatalogCard).join('');
    } else resWrap.classList.add('hidden');
  } else resWrap.classList.add('hidden');

  // Quick 1-click picks (Toán TN + Vật lí TN + Hóa Bài 12/13)
  const quickCards = [
    `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-blue">Toán 12 • KaTeX</span><span class="tag tag-amber">3 phần chuẩn 2025</span></div>
        <h3>Đề Chuẩn Tốt Nghiệp THPT 2025–2026 môn Toán</h3>
        <p class="exam-desc">12 câu 4 lựa chọn + 4 câu Đúng/Sai + 6 câu Trả lời ngắn, có lời giải chi tiết từng câu.</p>
      </div>
      <div class="exam-foot">
        <span class="best-score">${Store.getBest('math-tn-2025-standard') ? `Cao nhất: ${Store.getBest('math-tn-2025-standard')}/10` : 'Chưa làm'}</span>
        <button class="btn btn-primary" onclick="startInteractiveById('toan','math-tn-2025-standard')">Làm bài →</button>
      </div>
    </div>`,
    `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-amber">Vật lí 12 • KaTeX</span><span class="tag tag-green">Mới cập nhật</span></div>
        <h3>Đề Chuẩn Tốt Nghiệp THPT 2025–2026 môn Vật lí</h3>
        <p class="exam-desc">Trọn 4 chương Vật lí nhiệt, Khí, Từ trường, Hạt nhân — 20 câu 3 phần kèm lời giải chi tiết.</p>
      </div>
      <div class="exam-foot">
        <span class="best-score">${Store.getBest('phys-tn-2025-standard') ? `Cao nhất: ${Store.getBest('phys-tn-2025-standard')}/10` : 'Chưa làm'}</span>
        <button class="btn btn-primary" onclick="startInteractiveById('vat-li','phys-tn-2025-standard')">Làm bài →</button>
      </div>
    </div>`,
    `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-purple">Hóa 12 • Bài 12 &amp; 13</span><span class="tag tag-amber">12 TN + 2 Đ/S</span></div>
        <h3>Đề Luyện Nhanh Polymer 15 Phút (Có giải thích)</h3>
        <p class="exam-desc">Chọn nhanh Bài 12 (Đại cương Polymer) hoặc Bài 13 (Vật liệu Polymer) để ôn 14 câu nhẹ nhàng.</p>
      </div>
      <div class="exam-foot">
        <button class="btn" onclick="startChemExam('b12','b12-quick')">Bài 12 →</button>
        <button class="btn btn-primary" onclick="startChemExam('b13','b13-quick')">Bài 13 →</button>
      </div>
    </div>`
  ];
  document.getElementById('portalQuickGrid').innerHTML = quickCards.join('');

  // Subjects 3x2 Matrix
  const subs = SUBJECTS.filter(s => {
    const okQ = !q || s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q);
    const okF = subjectFilterMode === 'all' || s.ready;
    return okQ && okF;
  });
  document.getElementById('subjectGrid').innerHTML = subs.map(s => `
    <button class="subject-card ${s.ready ? 'ready' : 'soon'}" ${s.ready ? `onclick="openSubject('${s.id}')"` : 'disabled'}>
      <div>
        <div class="subject-top">
          <div class="subject-icon" style="background:${s.color}">
            <svg class="icon" style="width:24px;height:24px;" viewBox="0 0 24 24">${s.icon}</svg>
          </div>
          <span class="status-pill ${s.ready ? 'status-live' : 'status-soon'}">${s.ready ? 'Đang mở' : 'Sắp ra mắt'}</span>
        </div>
        <h3 style="margin-top:14px;">${s.name}</h3>
        <p>${s.desc}</p>
      </div>
      <div class="subject-foot">
        <span>${s.foot}</span>
        <span>${s.ready ? 'Vào ôn →' : ''}</span>
      </div>
    </button>
  `).join('');
}

// ==================== 2. MATH HUB (LỚP 12 & TỐT NGHIỆP THPT) ====================
const SUBTABS = {
  'lop-12': [
    { id: 'gk1', label: 'Giữa kì 1' },
    { id: 'ck1', label: 'Cuối kì 1' },
    { id: 'gk2', label: 'Giữa kì 2' },
    { id: 'ck2', label: 'Cuối kì 2' }
  ],
  'tot-nghiep': [
    { id: 'de-that', label: 'Đề Thi Thật & Minh Họa (Bộ GD&ĐT)' },
    { id: 'thi-thu', label: 'Đề Thi Thử Các Tỉnh Thành (60 tỉnh)' }
  ]
};

function renderMathHub() {
  const cfg = getHubConfig();
  const catalog = cfg.catalog;

  document.getElementById('hubCrumb').textContent = cfg.fullTitle;
  document.getElementById('hubTabLop12Title').textContent = `${cfg.name} (GK1 • CK1 • GK2 • CK2)`;
  document.getElementById('hubTabFormulaTitle').textContent = `Sổ Tay Công Thức ${cfg.name}`;

  document.querySelectorAll('#mathMainTabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.mcat === mathState.cat);
  });

  const formulaSec = document.getElementById('hubFormulaSection');
  const examsWrap = document.getElementById('hubExamsWrapper');
  if (mathState.cat === 'formulas') {
    formulaSec.classList.remove('hidden');
    examsWrap.classList.add('hidden');
    formulaSec.innerHTML = renderFormulaCardsHtml(cfg.formulas);
    renderMathIn(formulaSec);
    return;
  }
  formulaSec.classList.add('hidden');
  examsWrap.classList.remove('hidden');

  // Render sub-tabs with live counts
  const subs = SUBTABS[mathState.cat];
  if (!subs.some(x => x.id === mathState.sub)) mathState.sub = subs[0].id;
  document.getElementById('mathSubTabs').innerHTML = subs.map(s => {
    const cnt = catalog.filter(x => x.c === mathState.cat && x.s === s.id).length;
    return `<button class="subtab-btn ${s.id === mathState.sub ? 'active' : ''}" onclick="selectMathSub('${s.id}')">${s.label}<span class="subtab-count">(${cnt})</span></button>`;
  }).join('');

  // Show/hide province & region filters when appropriate
  const showGeo = mathState.sub !== 'de-that';
  document.getElementById('mRegion').classList.toggle('hidden', !showGeo);
  document.getElementById('mProvince').classList.toggle('hidden', !showGeo);

  // Populate province dropdown dynamically
  const provSel = document.getElementById('mProvince');
  const provs = [...new Set(catalog
    .filter(x => x.c === mathState.cat && x.s === mathState.sub && (mathState.region === 'all' || x.r === mathState.region) && x.p !== 'Toàn quốc')
    .map(x => x.p))].sort((a, b) => a.localeCompare(b, 'vi'));
  const prevProv = mathState.province;
  provSel.innerHTML = `<option value="all">Tất cả tỉnh/thành (${provs.length})</option>` +
    provs.map(p => `<option value="${p}" ${p === prevProv ? 'selected' : ''}>${p}</option>`).join('');
  if (prevProv !== 'all' && !provs.includes(prevProv)) mathState.province = 'all';

  // Interactive KaTeX exams matching current subtab
  const inter = cfg.interactive.filter(e =>
    e.category === mathState.cat && (e.subCategory === mathState.sub || (mathState.cat === 'tot-nghiep' && mathState.sub === 'thi-thu' && e.subCategory === 'de-that'))
  );
  const interSec = document.getElementById('mathInteractiveSection');
  if (inter.length) {
    interSec.classList.remove('hidden');
    document.getElementById('mathInteractiveGrid').innerHTML = inter.map(e => `
      <div class="exam-card featured">
        <div>
          <div class="exam-tags">
            <span class="tag tag-purple">Làm trực tiếp KaTeX</span>
            <span class="tag tag-amber">CT mới 2018 (3 phần)</span>
            <span class="tag tag-green">Có lời giải chi tiết • ${e.questions.length} câu</span>
          </div>
          <h3>${e.title}</h3>
          <p class="exam-desc">${e.desc}</p>
        </div>
        <div class="exam-foot">
          <span class="best-score">${Store.getBest(e.id) ? `Điểm cao nhất: ${Store.getBest(e.id)}/10` : 'Chưa làm'}</span>
          <button class="btn btn-primary" onclick="startInteractiveById('${cfg.key}','${e.id}')">Làm bài trực tiếp →</button>
        </div>
      </div>
    `).join('');
  } else interSec.classList.add('hidden');

  renderMathCatalogList();
}

function selectMathSub(sub) {
  mathState.sub = sub;
  mathState.page = 1;
  mathState.province = 'all';
  renderMathHub();
}

function renderMathCatalogCard(item) {
  const saved = !!Store.getBookmarks()[item.id];
  const done = Store.getDoneMap()[item.id];
  const curTag = item.cur === '2018'
    ? '<span class="tag tag-purple">CT mới 2018</span>'
    : '<span class="tag tag-amber">CT cũ 50 câu</span>';
  const soTag = item.so ? '<span class="tag tag-green">Sở GD&amp;ĐT</span>' : '';
  return `
    <div class="exam-card">
      <div>
        <div class="exam-top-row">
          <div class="exam-tags">
            <span class="tag tag-blue">${item.y}</span>
            ${curTag}${soTag}
          </div>
          <button class="btn-star ${saved ? 'saved' : ''}" onclick="toggleExamStar('${item.id}')" title="Lưu đề yêu thích">★</button>
        </div>
        <h3>${item.t}</h3>
      </div>
      <div class="exam-foot">
        <div class="exam-meta">
          <span>${item.p}</span>
          <span>• ${item.src}</span>
          <span style="color:var(--accent);">• Có đáp án</span>
          ${done ? `<span style="color:var(--primary);">• Đã làm${done.score ? ` (${done.score}đ)` : ''}</span>` : ''}
        </div>
        <button class="btn btn-primary" onclick="openSplitExam('${item.id}')">Vào phòng thi →</button>
      </div>
    </div>
  `;
}

function renderMathCatalogList() {
  const catalog = getHubConfig().catalog;
  const doneMap = Store.getDoneMap();
  const bm = Store.getBookmarks();
  const q = mathState.search.trim().toLowerCase();

  const filtered = catalog.filter(x => {
    if (x.c !== mathState.cat || x.s !== mathState.sub) return false;
    if (mathState.year !== 'all' && String(x.y) !== mathState.year) return false;
    if (mathState.sub !== 'de-that') {
      if (mathState.region !== 'all' && x.r !== mathState.region) return false;
      if (mathState.province !== 'all' && x.p !== mathState.province) return false;
    }
    if (mathState.onlySo && !x.so) return false;
    if (mathState.status === 'done' && !doneMap[x.id]) return false;
    if (mathState.status === 'todo' && doneMap[x.id]) return false;
    if (mathState.status === 'saved' && !bm[x.id]) return false;
    if (q && !x.t.toLowerCase().includes(q) && !x.p.toLowerCase().includes(q)) return false;
    return true;
  });

  document.getElementById('mathResultCount').textContent = `${filtered.length} đề (không trùng lặp)`;
  const totalPages = Math.max(1, Math.ceil(filtered.length / mathState.perPage));
  if (mathState.page > totalPages) mathState.page = 1;
  const start = (mathState.page - 1) * mathState.perPage;
  const slice = filtered.slice(start, start + mathState.perPage);

  document.getElementById('mathCatalogGrid').innerHTML = slice.length
    ? slice.map(renderMathCatalogCard).join('')
    : '<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">Không tìm thấy đề phù hợp với bộ lọc hiện tại.</div>';

  // Pagination
  const pag = document.getElementById('mathPagination');
  if (totalPages <= 1) { pag.innerHTML = ''; return; }
  pag.innerHTML = `
    <button class="btn" ${mathState.page <= 1 ? 'disabled' : ''} onclick="goMathPage(${mathState.page - 1})">← Trang trước</button>
    <span style="font-size:13px;font-weight:700;padding:0 8px;">Trang ${mathState.page} / ${totalPages}</span>
    <button class="btn" ${mathState.page >= totalPages ? 'disabled' : ''} onclick="goMathPage(${mathState.page + 1})">Trang sau →</button>
  `;
}

function goMathPage(p) {
  mathState.page = p;
  renderMathCatalogList();
  window.scrollTo({ top: 240, behavior: 'smooth' });
}

function toggleExamStar(id) {
  Store.toggleBookmark(id);
  if (currentView === 'math') renderMathCatalogList();
  else if (currentView === 'portal') renderPortal(document.getElementById('portalSearch').value);
}

// ==================== 3. CHEMISTRY SUBJECT VIEW ====================
function renderChemSubject() {
  const tabsHtml = CHEM_LESSONS.map(l => `
    <button class="lesson-tab ${l.id === activeChemLesson ? 'active' : ''}" onclick="selectChemLesson('${l.id}')">
      <div class="lesson-tab-kicker">${l.kicker}</div>
      <div class="lesson-tab-title">${l.title}</div>
      <div class="lesson-tab-meta">${l.meta}</div>
    </button>
  `).join('') + `
    <button class="lesson-tab ${activeChemLesson === 'formulas' ? 'active' : ''}" onclick="selectChemLesson('formulas')">
      <div class="lesson-tab-kicker">Tra cứu nhanh</div>
      <div class="lesson-tab-title">Sổ Tay Công Thức Hóa 12</div>
      <div class="lesson-tab-meta">Đầy đủ công thức SGK + mở rộng (5 chương)</div>
    </button>
  `;
  document.getElementById('lessonTabs').innerHTML = tabsHtml;

  const fSec = document.getElementById('chemFormulaSection');
  const eWrap = document.getElementById('chemExamsWrapper');
  if (activeChemLesson === 'formulas') {
    fSec.classList.remove('hidden');
    eWrap.classList.add('hidden');
    fSec.innerHTML = renderFormulaCardsHtml(window.CHEM_FORMULAS || []);
    renderMathIn(fSec);
    return;
  }
  fSec.classList.add('hidden');
  eWrap.classList.remove('hidden');

  const les = CHEM_LESSONS.find(l => l.id === activeChemLesson) || CHEM_LESSONS[0];
  document.getElementById('lessonExamsTitle').textContent = `${les.kicker}: ${les.title}`;
  document.getElementById('subjectExamGrid').innerHTML = les.exams.map(e => `
    <div class="exam-card ${e.featured ? 'featured' : ''}">
      <div>
        <div class="exam-tags">${e.tags.map(t => `<span class="tag ${t.cls}">${t.text}</span>`).join('')}</div>
        <h3>${e.title}</h3>
        <p class="exam-desc">${e.desc}</p>
      </div>
      <div class="exam-foot">
        <div>
          <div class="exam-meta"><span>${e.getQuestions().length} câu</span><span>• ${e.timeLimit} phút</span><span>• Có đáp án</span></div>
          <span class="best-score">${Store.getBest(e.id) ? `Cao nhất: ${Store.getBest(e.id)}/10` : 'Chưa làm'}</span>
        </div>
        <button class="btn btn-primary" onclick="startChemExam('${les.id}','${e.id}')">Làm bài →</button>
      </div>
    </div>
  `).join('');
}
function selectChemLesson(id) { activeChemLesson = id; renderChemSubject(); }

// ==================== 4. INTERACTIVE QUIZ ENGINE (MCQ + TF + SHORT + KATEX) ====================
function startChemExam(lesId, examId) {
  const les = CHEM_LESSONS.find(l => l.id === lesId);
  const exam = les?.exams.find(e => e.id === examId);
  if (!exam) return;
  prevHub = 'chem';
  activeChemLesson = lesId;
  launchInteractiveQuiz({
    id: exam.id, title: exam.title, type: exam.type,
    timeLimit: exam.timeLimit || 30,
    questions: exam.getQuestions(), subject: 'Hóa học 12'
  });
}

function startInteractiveById(subKey, examId) {
  hubSubject = subKey;
  const cfg = getHubConfig();
  const exam = cfg.interactive.find(e => e.id === examId);
  if (!exam) return;
  prevHub = 'math';
  launchInteractiveQuiz({
    id: exam.id, title: exam.title, type: 'math-3part',
    timeLimit: exam.timeLimit || 90,
    questions: exam.questions.map(q => ({ ...q })), subject: cfg.name
  });
}

function launchInteractiveQuiz(cfg) {
  quizState.exam = cfg;
  quizState.questions = cfg.questions;
  quizState.currentIdx = 0;
  quizState.answers = {};
  quizState.flags = {};
  quizState.submitted = false;
  quizState.seconds = 0;
  quizState.limitSeconds = (cfg.timeLimit || 90) * 60;

  // Restore draft if exists
  try {
    const draft = JSON.parse(localStorage.getItem(`ont12_draft_${cfg.id}`) || 'null');
    if (draft && draft.answers && !cfg.id.includes('quick')) {
      quizState.answers = draft.answers;
      quizState.flags = draft.flags || {};
      quizState.seconds = draft.seconds || 0;
    }
  } catch {}

  document.getElementById('activeExamTitle').textContent = cfg.title;
  document.getElementById('resultBanner').classList.remove('show');
  document.getElementById('timerBadge').classList.remove('timer-warn');
  setView('quiz');
  renderQuiz();
}

function saveQuizDraft() {
  if (!quizState.exam || quizState.submitted || quizState.exam.id.includes('quick')) return;
  localStorage.setItem(`ont12_draft_${quizState.exam.id}`, JSON.stringify({
    answers: quizState.answers, flags: quizState.flags, seconds: quizState.seconds
  }));
}

function formatTime(sec) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

setInterval(() => {
  const badge = document.getElementById('timerBadge');
  if (currentView === 'quiz' && quizState.exam && !quizState.submitted) {
    quizState.seconds++;
    if (quizState.mode === 'exam') {
      const rem = quizState.limitSeconds - quizState.seconds;
      document.getElementById('timerText').textContent = formatTime(rem);
      badge.classList.toggle('timer-warn', rem <= 15 * 60 && rem > 0);
      if (rem <= 0) submitQuiz();
    } else {
      badge.classList.remove('timer-warn');
      document.getElementById('timerText').textContent = formatTime(quizState.seconds);
    }
    if (quizState.seconds % 5 === 0) saveQuizDraft();
  } else if (currentView === 'split' && splitState.item) {
    splitState.seconds++;
    const rem = splitState.limitSeconds - splitState.seconds;
    document.getElementById('timerText').textContent = formatTime(rem);
    badge.classList.toggle('timer-warn', rem <= 15 * 60 && rem > 0);
  }
}, 1000);

function checkShortAnswer(q, userVal) {
  if (!userVal || !String(userVal).trim()) return false;
  const clean = String(userVal).trim().replace(',', '.').replace(/\s+/g, '');
  const accepts = (q.accept || [q.answer]).map(a => String(a).trim().replace(',', '.'));
  return accepts.includes(clean);
}

function renderQuiz() {
  renderQuestion();
  renderPalette();
}

function renderQuestion() {
  const card = document.getElementById('questionCard');
  const q = quizState.questions[quizState.currentIdx];
  if (!q) return;

  const keyId = q.uid;
  const isFlagged = !!quizState.flags[keyId];
  const lvlText = q.level === 'nhan-biet' ? 'Nhận biết' : q.level === 'van-dung' ? 'Vận dụng' : 'Thông hiểu';
  const typeText = q.qType === 'tf' ? 'Phần II: Đúng / Sai' : q.qType === 'short' ? 'Phần III: Trả lời ngắn' : 'Phần I: 4 lựa chọn';
  const imgHtml = q.image ? `<div class="q-img-wrap"><img src="${q.image}" alt="Hình minh họa" loading="lazy"></div>` : '';

  let bodyHtml = '';
  if (q.qType === 'mcq') {
    const chosen = quizState.answers[keyId];
    const reveal = quizState.submitted || (quizState.mode === 'practice' && chosen !== undefined);
    const opts = q.options.map((opt, idx) => {
      let cls = 'opt';
      if (reveal) {
        if (idx === q.answer) cls += ' correct';
        else if (idx === chosen && chosen !== q.answer) cls += ' wrong';
      } else if (idx === chosen) cls += ' selected';
      const dis = (quizState.mode === 'practice' && chosen !== undefined) || quizState.submitted ? 'disabled' : '';
      return `<button class="${cls}" data-opt="${idx}" ${dis}><span class="opt-letter">${LETTERS[idx]}</span><span>${opt}</span></button>`;
    }).join('');
    let exp = '';
    if (reveal) {
      const msg = chosen === undefined ? `Chưa chọn. Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`
        : chosen === q.answer ? `Chính xác! Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`
        : `Chưa đúng. Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`;
      exp = `<div class="explain-box">${msg}${q.explain ? `<div style="margin-top:6px;"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}</div>`;
    }
    bodyHtml = `<div class="options">${opts}</div>${exp}`;
  } else if (q.qType === 'tf') {
    const obj = quizState.answers[keyId] || {};
    bodyHtml = `<div class="tf-list">` + q.items.map((it, idx) => {
      const val = obj[idx];
      const reveal = quizState.submitted || (quizState.mode === 'practice' && val !== undefined);
      const ok = val === it.answer;
      let rCls = 'tf-row';
      if (reveal && val !== undefined) rCls += ok ? ' ok' : ' err';
      let tCls = 'tf-btn', fCls = 'tf-btn';
      if (reveal) {
        if (it.answer === true) tCls += ' correct'; else if (val === true) tCls += ' wrong';
        if (it.answer === false) fCls += ' correct'; else if (val === false) fCls += ' wrong';
      } else {
        if (val === true) tCls += ' active'; if (val === false) fCls += ' active';
      }
      const dis = (quizState.mode === 'practice' && val !== undefined) || quizState.submitted ? 'disabled' : '';
      const exp = reveal ? `<div class="tf-explain"><strong>Đáp án: ${it.answer ? 'Đúng' : 'Sai'}.</strong> ${it.explain && it.explain !== 'Đúng.' && it.explain !== 'Sai.' ? it.explain : ''}</div>` : '';
      return `
        <div class="${rCls}">
          <div class="tf-top">
            <div class="tf-statement"><span class="tf-letter">${TF_LETTERS[idx]})</span>${it.text}</div>
            <div class="tf-btns">
              <button class="${tCls}" data-tf="${idx}" data-val="true" ${dis}>Đúng</button>
              <button class="${fCls}" data-tf="${idx}" data-val="false" ${dis}>Sai</button>
            </div>
          </div>${exp}
        </div>`;
    }).join('') + `</div>`;
  } else {
    // SHORT ANSWER (Phần III)
    const val = quizState.answers[keyId] || '';
    const reveal = quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId + '_checked']);
    const isOk = checkShortAnswer(q, val);
    const inpCls = reveal ? (isOk ? 'short-input ok' : 'short-input err') : 'short-input';
    bodyHtml = `
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <input type="text" id="shortInput" class="${inpCls}" style="max-width:260px;" value="${val}" placeholder="Nhập kết quả (VD: 4 hoặc 1,33)" ${quizState.submitted ? 'disabled' : ''} />
        ${quizState.mode === 'practice' && !quizState.submitted ? `<button class="btn btn-primary" id="btnCheckShort">Kiểm tra</button>` : ''}
      </div>
      ${reveal ? `<div class="explain-box">${isOk ? 'Chính xác!' : `Chưa đúng. Đáp án đúng là <strong>${q.answer}</strong>.`}${q.explain ? `<div style="margin-top:6px;"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}</div>` : ''}
    `;
  }

  card.innerHTML = `
    <div class="q-header">
      <div class="q-badges">
        <span class="badge badge-num">Câu ${quizState.currentIdx + 1} / ${quizState.questions.length}</span>
        <span class="badge badge-lvl">${typeText} • ${lvlText}</span>
      </div>
      <button class="btn btn-flag ${isFlagged ? 'flagged' : ''}" id="btnFlag">${isFlagged ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}</button>
    </div>
    <div class="q-text">${q.question}</div>
    ${imgHtml}
    ${bodyHtml}
    <div class="q-footer">
      <button class="btn" id="btnPrev" ${quizState.currentIdx === 0 ? 'disabled' : ''}>← Câu trước</button>
      <button class="btn btn-primary" id="btnNext" ${quizState.currentIdx === quizState.questions.length - 1 ? 'disabled' : ''}>Câu tiếp →</button>
    </div>
  `;

  renderMathIn(card);

  card.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
    if (quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId] !== undefined)) return;
    quizState.answers[keyId] = Number(b.dataset.opt);
    saveQuizDraft();
    renderQuiz();
  }));
  card.querySelectorAll('.tf-btn').forEach(b => b.addEventListener('click', () => {
    if (quizState.submitted) return;
    const i = Number(b.dataset.tf);
    if (!quizState.answers[keyId]) quizState.answers[keyId] = {};
    if (quizState.mode === 'practice' && quizState.answers[keyId][i] !== undefined) return;
    quizState.answers[keyId][i] = b.dataset.val === 'true';
    saveQuizDraft();
    renderQuiz();
  }));
  const sInp = document.getElementById('shortInput');
  if (sInp) {
    sInp.addEventListener('input', e => {
      quizState.answers[keyId] = e.target.value;
      saveQuizDraft();
      renderPalette();
    });
    const chk = document.getElementById('btnCheckShort');
    if (chk) chk.addEventListener('click', () => { quizState.answers[keyId + '_checked'] = true; renderQuiz(); });
  }
  document.getElementById('btnFlag').addEventListener('click', () => { quizState.flags[keyId] = !quizState.flags[keyId]; renderQuiz(); });
  document.getElementById('btnPrev').addEventListener('click', () => goTo(quizState.currentIdx - 1));
  document.getElementById('btnNext').addEventListener('click', () => goTo(quizState.currentIdx + 1));
  document.getElementById('mPrev').disabled = quizState.currentIdx === 0;
  document.getElementById('mNext').disabled = quizState.currentIdx === quizState.questions.length - 1;
}

function goTo(idx) {
  if (idx < 0 || idx >= quizState.questions.length) return;
  quizState.currentIdx = idx;
  renderQuiz();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderPalette() {
  const grid = document.getElementById('paletteGrid');
  let done = 0;
  grid.innerHTML = quizState.questions.map((q, idx) => {
    const keyId = q.uid;
    let cls = 'p-item' + (idx === quizState.currentIdx ? ' current' : '');
    if (q.qType === 'mcq') {
      const c = quizState.answers[keyId];
      const has = c !== undefined;
      if (has) done++;
      const rev = quizState.submitted || (quizState.mode === 'practice' && has);
      if (rev && has) cls += c === q.answer ? ' ok' : ' err';
      else if (has) cls += ' answered';
    } else if (q.qType === 'tf') {
      const obj = quizState.answers[keyId] || {};
      const k = Object.keys(obj).length;
      if (k === 4) done++;
      const r = q.items.filter((it, i) => obj[i] === it.answer).length;
      const rev = quizState.submitted || (quizState.mode === 'practice' && k === 4);
      if (rev && k > 0) cls += r === 4 ? ' ok' : ' err';
      else if (k > 0) cls += ' answered';
    } else {
      const has = String(quizState.answers[keyId] || '').trim().length > 0;
      if (has) done++;
      const rev = quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId + '_checked']);
      if (rev && has) cls += checkShortAnswer(q, quizState.answers[keyId]) ? ' ok' : ' err';
      else if (has) cls += ' answered';
    }
    if (quizState.flags[keyId]) cls += ' flagged';
    return `<button class="${cls}" data-idx="${idx}">${idx + 1}</button>`;
  }).join('');

  grid.querySelectorAll('.p-item').forEach(b => b.addEventListener('click', () => goTo(Number(b.dataset.idx))));
  const total = quizState.questions.length || 1;
  document.getElementById('progressFill').style.width = `${Math.round((done / total) * 100)}%`;
  document.getElementById('progressSub').textContent = `Đã làm ${done}/${quizState.questions.length} câu`;
  document.getElementById('paletteCount').textContent = `${done}/${quizState.questions.length}`;
  document.getElementById('mCount').textContent = `${done}/${quizState.questions.length}`;
}

function submitQuiz() {
  quizState.submitted = true;
  localStorage.removeItem(`ont12_draft_${quizState.exam.id}`);
  const tfTable = [0, 0.1, 0.25, 0.5, 1.0];
  let pts = 0, maxPts = 0, correct = 0, wrong = 0;

  quizState.questions.forEach(q => {
    if (q.qType === 'mcq') {
      const w = quizState.exam.type === 'math-3part' ? 0.25 : 0.5;
      maxPts += w;
      if (quizState.answers[q.uid] === q.answer) { pts += w; correct++; } else wrong++;
    } else if (q.qType === 'tf') {
      const w = quizState.exam.type === 'math-3part' ? 1.0 : 2.0;
      maxPts += w;
      const obj = quizState.answers[q.uid] || {};
      let r = 0;
      q.items.forEach((it, i) => { if (obj[i] === it.answer) r++; });
      pts += tfTable[r] * w;
      if (r === 4) correct++; else wrong++;
    } else {
      const w = 0.5;
      maxPts += w;
      if (checkShortAnswer(q, quizState.answers[q.uid])) { pts += w; correct++; } else wrong++;
    }
  });

  const score = ((pts / (maxPts || 1)) * 10).toFixed(2);
  Store.markDone(quizState.exam.id, score);
  Store.addHistory({ id: quizState.exam.id, title: quizState.exam.title, subject: quizState.exam.subject, score: parseFloat(score), seconds: quizState.seconds });

  document.getElementById('statScore').textContent = score;
  document.getElementById('statCorrect').textContent = correct;
  document.getElementById('statWrong').textContent = wrong;
  document.getElementById('statTime').textContent = formatTime(quizState.seconds);
  document.getElementById('resultHeadline').textContent = parseFloat(score) >= 8 ? 'Tuyệt vời quá trời luôn!' : 'Hoàn thành bài làm!';
  document.getElementById('resultEncouragement').textContent = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
  document.getElementById('resultBanner').classList.add('show');
  if (parseFloat(score) >= 8) launchConfetti();

  renderQuiz();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== 5. SPLIT-VIEW EXAM ROOM (PDF + ANSWER SHEET) ====================
function openSplitExam(id) {
  let item = (window.MATH_CATALOG || []).find(x => x.id === id);
  if (item) { hubSubject = 'toan'; }
  else {
    item = (window.PHYSICS_CATALOG || []).find(x => x.id === id);
    if (item) hubSubject = 'vat-li';
  }
  if (!item) return;
  prevHub = 'math';
  splitState.item = item;
  splitState.seconds = 0;
  splitState.limitSeconds = (hubSubject === 'vat-li' ? 50 : 90) * 60;
  splitState.answers = JSON.parse(localStorage.getItem(`ont12_sheet_${id}`) || '{}');

  document.getElementById('splitTitle').textContent = item.t;
  document.getElementById('splitMeta').textContent = `${getHubConfig().name} • ${item.p} • Năm ${item.y} • ${item.cur === '2018' ? 'CT mới 2018' : 'CT cũ 2006'} • Nguồn: ${item.src} (Có đáp án)`;

  const pdfLink = item.pdf || item.u;
  document.getElementById('splitOpenPdf').href = pdfLink;
  document.getElementById('splitOpenSource').href = item.u;
  // Sử dụng Google Docs Viewer cho PDF để hiển thị mượt trên mọi trình duyệt
  const frameUrl = item.pdf
    ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(item.pdf)}`
    : item.u;
  document.getElementById('splitFrame').src = frameUrl;

  renderAnswerSheet();
  setView('split');
}

function renderAnswerSheet() {
  const item = splitState.item;
  const body = document.getElementById('sheetBody');
  let html = '';

  if (item.cur === '2006') {
    html += `<div class="sheet-sec-title">50 câu Trắc nghiệm (A / B / C / D)</div>`;
    for (let i = 1; i <= 50; i++) {
      const val = splitState.answers['q' + i];
      html += `<div class="sheet-row"><span class="sheet-num">Câu ${i}</span><div class="bubble-grp">${LETTERS.map(L => `<button class="bubble ${val === L ? 'active' : ''}" onclick="setSheetVal('q${i}','${L}')">${L}</button>`).join('')}</div></div>`;
    }
  } else {
    html += `<div class="sheet-sec-title">Phần I — 12 câu 4 lựa chọn</div>`;
    for (let i = 1; i <= 12; i++) {
      const val = splitState.answers['p1_' + i];
      html += `<div class="sheet-row"><span class="sheet-num">Câu ${i}</span><div class="bubble-grp">${LETTERS.map(L => `<button class="bubble ${val === L ? 'active' : ''}" onclick="setSheetVal('p1_${i}','${L}')">${L}</button>`).join('')}</div></div>`;
    }
    html += `<div class="sheet-sec-title">Phần II — 4 câu Đúng / Sai (a, b, c, d)</div>`;
    for (let i = 1; i <= 4; i++) {
      html += `<div style="padding:6px 0;border-bottom:1px solid var(--border);"><strong style="font-size:12.5px;">Câu ${i}</strong><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:5px;">`;
      TF_LETTERS.forEach(l => {
        const k = `p2_${i}_${l}`, val = splitState.answers[k];
        html += `<div style="display:flex;align-items:center;justify-content:space-between;background:var(--surface-soft);padding:4px 8px;border-radius:8px;font-size:12px;">
          <b>${l})</b>
          <div class="bubble-grp">
            <button class="bubble ${val === 'Đ' ? 'active' : ''}" onclick="setSheetVal('${k}','Đ')">Đ</button>
            <button class="bubble ${val === 'S' ? 'active' : ''}" onclick="setSheetVal('${k}','S')">S</button>
          </div>
        </div>`;
      });
      html += `</div></div>`;
    }
    html += `<div class="sheet-sec-title">Phần III — 6 câu Trả lời ngắn</div>`;
    for (let i = 1; i <= 6; i++) {
      const k = `p3_${i}`, val = splitState.answers[k] || '';
      html += `<div class="sheet-row"><span class="sheet-num">Câu ${i}</span><input type="text" class="filter-input" style="min-width:0;padding:6px 10px;" value="${val}" placeholder="Nhập số..." oninput="setSheetVal('${k}', this.value, false)" /></div>`;
    }
  }

  body.innerHTML = html;
  const filled = Object.values(splitState.answers).filter(v => String(v).trim() !== '').length;
  document.getElementById('sheetProgress').textContent = `Đã tô ${filled} mục`;
}

function setSheetVal(k, v, rerender = true) {
  splitState.answers[k] = v;
  localStorage.setItem(`ont12_sheet_${splitState.item.id}`, JSON.stringify(splitState.answers));
  if (rerender) renderAnswerSheet();
  else {
    const filled = Object.values(splitState.answers).filter(x => String(x).trim() !== '').length;
    document.getElementById('sheetProgress').textContent = `Đã tô ${filled} mục`;
  }
}

// ==================== 6. MODALS: FORMULAS & STATS ====================
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function renderFormulasModal(subKey = null) {
  if (subKey) activeFormulaModalSub = subKey;
  else if (currentView === 'chem') activeFormulaModalSub = 'hoa';
  else if (currentView === 'math' || currentView === 'split') activeFormulaModalSub = hubSubject;
  else if (currentView === 'quiz' && quizState.exam) {
    activeFormulaModalSub = quizState.exam.subject.includes('Hóa') ? 'hoa'
      : quizState.exam.subject.includes('Vật lí') ? 'vat-li' : 'toan';
  }
  document.querySelectorAll('#formulaModalTabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.fsub === activeFormulaModalSub);
  });
  const map = { toan: window.MATH_FORMULAS, 'vat-li': window.PHYSICS_FORMULAS, hoa: window.CHEM_FORMULAS };
  const body = document.getElementById('formulaBody');
  body.innerHTML = renderFormulaCardsHtml(map[activeFormulaModalSub] || []);
  renderMathIn(body);
  openModal('formulaModal');
}

function renderStatsModal() {
  const hist = Store.getHistory();
  const totalExams = hist.length;
  const avg = totalExams ? (hist.reduce((a, b) => a + (b.score || 0), 0) / totalExams).toFixed(2) : '0.00';
  const totalMin = Math.round(hist.reduce((a, b) => a + (b.seconds || 0), 0) / 60);

  // Simple SVG line chart for last 12 attempts
  const recent = hist.slice(0, 12).reverse();
  let chartSvg = '<p style="font-size:13px;color:var(--text-muted);text-align:center;padding:18px;">Chưa có lịch sử làm bài. Hãy làm 1 đề để xem biểu đồ tiến bộ nhé!</p>';
  if (recent.length >= 2) {
    const W = 680, H = 160, pad = 26;
    const pts = recent.map((r, i) => {
      const x = pad + (i / (recent.length - 1)) * (W - pad * 2);
      const y = H - pad - ((r.score || 0) / 10) * (H - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    chartSvg = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:160px;background:var(--surface-soft);border-radius:12px;border:1px solid var(--border);">
        <polyline fill="none" stroke="var(--primary)" stroke-width="3" points="${pts.join(' ')}" />
        ${recent.map((r, i) => {
          const [x, y] = pts[i].split(',');
          return `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--accent)" /><text x="${x}" y="${Number(y) - 9}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">${r.score}</text>`;
        }).join('')}
      </svg>`;
  }

  document.getElementById('statsBody').innerHTML = `
    <div class="stats-kpi">
      <div class="stats-tile"><b>${totalExams}</b><span>Đề đã hoàn thành</span></div>
      <div class="stats-tile"><b>${avg}</b><span>Điểm trung bình</span></div>
      <div class="stats-tile"><b>${totalMin}p</b><span>Tổng thời gian ôn</span></div>
    </div>
    <div>
      <h4 style="font-size:14px;font-weight:800;margin-bottom:8px;">Biểu đồ điểm các lần làm gần nhất</h4>
      ${chartSvg}
    </div>
    <div>
      <h4 style="font-size:14px;font-weight:800;margin-bottom:8px;">Lịch sử làm bài gần đây</h4>
      <div style="display:grid;gap:8px;">
        ${hist.slice(0, 15).map(h => `
          <div class="history-row">
            <div><strong>${h.title}</strong><div style="font-size:11.5px;color:var(--text-muted);">${h.subject || 'Toán/Hóa 12'} • ${new Date(h.date).toLocaleString('vi-VN')}</div></div>
            <span class="tag tag-green" style="font-size:13px;">${h.score}/10</span>
          </div>
        `).join('') || '<p style="font-size:13px;color:var(--text-muted);">Chưa có dữ liệu.</p>'}
      </div>
    </div>
  `;
  openModal('statsModal');
}

// ==================== GLOBAL EVENTS ====================
document.getElementById('btnLogoHome').addEventListener('click', showPortal);
document.getElementById('btnNavBack').addEventListener('click', () => {
  if (currentView === 'quiz' || currentView === 'split') {
    if (prevHub === 'math') { renderMathHub(); setView('math'); }
    else if (prevHub === 'chem') { renderChemSubject(); setView('chem'); }
    else showPortal();
  } else showPortal();
});
document.getElementById('portalSearch').addEventListener('input', e => renderPortal(e.target.value));
document.querySelectorAll('#subjectFilter button').forEach(b => b.addEventListener('click', () => {
  subjectFilterMode = b.dataset.sf;
  document.querySelectorAll('#subjectFilter button').forEach(x => x.classList.toggle('active', x === b));
  renderPortal(document.getElementById('portalSearch').value);
}));

// Math Hub events
document.querySelectorAll('#mathMainTabs button').forEach(b => b.addEventListener('click', () => {
  mathState.cat = b.dataset.mcat;
  if (SUBTABS[mathState.cat]) mathState.sub = SUBTABS[mathState.cat][0].id;
  mathState.page = 1;
  mathState.province = 'all';
  renderMathHub();
}));
document.getElementById('mSearch').addEventListener('input', e => { mathState.search = e.target.value; mathState.page = 1; renderMathCatalogList(); });
document.getElementById('mYear').addEventListener('change', e => { mathState.year = e.target.value; mathState.page = 1; renderMathCatalogList(); });
document.getElementById('mRegion').addEventListener('change', e => { mathState.region = e.target.value; mathState.province = 'all'; mathState.page = 1; renderMathHub(); });
document.getElementById('mProvince').addEventListener('change', e => { mathState.province = e.target.value; mathState.page = 1; renderMathCatalogList(); });
document.getElementById('mStatus').addEventListener('change', e => { mathState.status = e.target.value; mathState.page = 1; renderMathCatalogList(); });
document.getElementById('mOnlySo').addEventListener('change', e => { mathState.onlySo = e.target.checked; mathState.page = 1; renderMathCatalogList(); });

// Quiz events
document.querySelectorAll('#modeSwitch button').forEach(b => b.addEventListener('click', () => {
  if (quizState.submitted) return;
  quizState.mode = b.dataset.mode;
  document.querySelectorAll('#modeSwitch button').forEach(x => x.classList.toggle('active', x === b));
  renderQuiz();
}));
document.getElementById('btnShuffle').addEventListener('click', () => {
  quizState.questions = pickRandom(quizState.questions, quizState.questions.length);
  quizState.currentIdx = 0;
  renderQuiz();
});
document.getElementById('btnNavSubmit').addEventListener('click', submitQuiz);
document.getElementById('btnSubmitSide').addEventListener('click', submitQuiz);
document.getElementById('btnRestart').addEventListener('click', () => launchInteractiveQuiz(quizState.exam));
document.getElementById('btnResetSide').addEventListener('click', () => launchInteractiveQuiz(quizState.exam));
document.getElementById('btnReviewWrong').addEventListener('click', () => {
  const wrongList = quizState.questions.filter(q => {
    if (q.qType === 'mcq') return quizState.answers[q.uid] !== q.answer;
    if (q.qType === 'tf') {
      const obj = quizState.answers[q.uid] || {};
      return q.items.some((it, i) => obj[i] !== it.answer);
    }
    return !checkShortAnswer(q, quizState.answers[q.uid]);
  });
  if (!wrongList.length) return alert('Xuất sắc! Không có câu nào sai để dò cả!');
  quizState.questions = wrongList;
  quizState.currentIdx = 0;
  quizState.submitted = true;
  renderQuiz();
  document.getElementById('questionCard').scrollIntoView({ behavior: 'smooth' });
});
document.getElementById('btnRetryWrong').addEventListener('click', () => {
  const wrongList = quizState.questions.filter(q => {
    if (q.qType === 'mcq') return quizState.answers[q.uid] !== q.answer;
    if (q.qType === 'tf') {
      const obj = quizState.answers[q.uid] || {};
      return q.items.some((it, i) => obj[i] !== it.answer);
    }
    return !checkShortAnswer(q, quizState.answers[q.uid]);
  });
  if (!wrongList.length) return alert('Tuyệt vời! Không có câu nào sai cả!');
  wrongList.forEach(q => { delete quizState.answers[q.uid]; delete quizState.answers[q.uid + '_checked']; });
  quizState.questions = wrongList;
  quizState.currentIdx = 0;
  quizState.submitted = false;
  document.getElementById('resultBanner').classList.remove('show');
  renderQuiz();
});
document.getElementById('mPrev').addEventListener('click', () => goTo(quizState.currentIdx - 1));
document.getElementById('mNext').addEventListener('click', () => goTo(quizState.currentIdx + 1));
document.getElementById('mPalette').addEventListener('click', () => document.getElementById('paletteSidebar').scrollIntoView({ behavior: 'smooth' }));

// Split Sheet events
document.getElementById('btnFinishSheet').addEventListener('click', () => {
  const input = prompt('Bạn đã đối chiếu với đáp án gốc chưa? Nhập điểm bạn đạt được (0 - 10) để lưu vào Lịch sử & Thống kê:', '8.5');
  if (input === null) return;
  const sc = Math.min(10, Math.max(0, parseFloat(input.replace(',', '.')) || 0)).toFixed(2);
  Store.markDone(splitState.item.id, sc);
  Store.addHistory({ id: splitState.item.id, title: splitState.item.t, subject: 'Toán học 12', score: parseFloat(sc), seconds: splitState.seconds });
  if (parseFloat(sc) >= 8) launchConfetti();
  alert(`Đã lưu kết quả ${sc}/10 vào Thống kê! ${ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)]}`);
});
document.getElementById('btnClearSheet').addEventListener('click', () => {
  if (!confirm('Xóa toàn bộ đáp án đã tô trên phiếu này?')) return;
  splitState.answers = {};
  localStorage.removeItem(`ont12_sheet_${splitState.item.id}`);
  renderAnswerSheet();
});

// Modals & Theme
document.getElementById('btnOpenFormulas').addEventListener('click', () => renderFormulasModal());
document.querySelectorAll('#formulaModalTabs button').forEach(b => b.addEventListener('click', () => renderFormulasModal(b.dataset.fsub)));
document.getElementById('btnOpenStats').addEventListener('click', renderStatsModal);
['formulaModal', 'statsModal'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => { if (e.target.id === id) closeModal(id); });
});

const savedTheme = localStorage.getItem('ont12_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
document.getElementById('btnTheme').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ont12_theme', next);
});

updateStreakUI();
renderPortal();
