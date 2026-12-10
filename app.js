// ==================== CỔNG ÔN THI LỚP 12 — UNIFIED 3-SUBJECT APP LOGIC ====================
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

// ==================== CHEMISTRY POLYMER LESSONS (SGK CHƯƠNG 4) ====================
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
          ...pickRandom(window.QUIZ_DATA || [], 12).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })),
          ...pickRandom(window.QUIZ_TF_DATA || [], 2).map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id }))
        ]
      },
      {
        id: 'b12-tf', type: 'tf', timeLimit: 25,
        title: 'Phần II — Trắc nghiệm Đúng / Sai Lý thuyết (18 câu)',
        desc: 'Trọn bộ 18 câu Đúng/Sai thuần lý thuyết (72 ý), có giải thích chi tiết từng ý.',
        tags: [{ text: 'Đúng / Sai', cls: 'tag-purple' }, { text: 'Chỉ lý thuyết', cls: 'tag-green' }],
        getQuestions: () => (window.QUIZ_TF_DATA || []).map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id }))
      },
      {
        id: 'b12-mcq', type: 'mcq', timeLimit: 45,
        title: 'Phần I — Trọn bộ 80 câu Nhiều lựa chọn',
        desc: '57 câu Nhận biết + 23 câu Thông hiểu, đầy đủ hình công thức & kí hiệu nhựa.',
        tags: [{ text: '4 lựa chọn', cls: 'tag-purple' }, { text: '80 câu', cls: 'tag-green' }],
        getQuestions: () => (window.QUIZ_DATA || []).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id }))
      },
      {
        id: 'b12-th', type: 'mcq', timeLimit: 20,
        title: 'Chuyên đề Thông hiểu Bài 12 (23 câu)',
        desc: 'Luyện chắc 23 câu phân loại suy luận monomer, cấu tạo mạch và phản ứng polymer.',
        tags: [{ text: 'Thông hiểu', cls: 'tag-amber' }, { text: '23 câu', cls: 'tag-green' }],
        getQuestions: () => (window.QUIZ_DATA || []).filter(q => q.level === 'thong-hieu').map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id }))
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
          ...pickRandom(window.QUIZ_B13_DATA || [], 12).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })),
          ...pickRandom(window.QUIZ_B13_TF_DATA || [], 2).map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id }))
        ]
      },
      {
        id: 'b13-tf', type: 'tf', timeLimit: 30,
        title: 'Phần II — Trắc nghiệm Đúng / Sai Lý thuyết (28 câu)',
        desc: 'Trọn bộ 28 câu Đúng/Sai thuần lý thuyết (112 ý), không tính toán, kèm giải thích chi tiết.',
        tags: [{ text: 'Đúng / Sai', cls: 'tag-purple' }, { text: 'Chỉ lý thuyết', cls: 'tag-green' }],
        getQuestions: () => (window.QUIZ_B13_TF_DATA || []).map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id }))
      },
      {
        id: 'b13-mcq', type: 'mcq', timeLimit: 45,
        title: 'Phần I — Trọn bộ 100 câu Nhiều lựa chọn',
        desc: '75 câu Nhận biết + 25 câu Thông hiểu về Chất dẻo, Tơ, Cao su, Composite và Keo dán.',
        tags: [{ text: '4 lựa chọn', cls: 'tag-purple' }, { text: '100 câu', cls: 'tag-green' }],
        getQuestions: () => (window.QUIZ_B13_DATA || []).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id }))
      },
      {
        id: 'b13-th', type: 'mcq', timeLimit: 20,
        title: 'Chuyên đề Thông hiểu Bài 13 (25 câu)',
        desc: 'Luyện chắc 25 câu phân loại Thông hiểu về tính chất, ứng dụng và nhận định đúng/sai.',
        tags: [{ text: 'Thông hiểu', cls: 'tag-amber' }, { text: '25 câu', cls: 'tag-green' }],
        getQuestions: () => (window.QUIZ_B13_DATA || []).filter(q => q.level === 'thong-hieu').map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id }))
      }
    ]
  }
];

const SOON_SUBJECTS = [
  { name: 'Ngữ văn 12', note: 'Đọc hiểu • Nghị luận' },
  { name: 'Đánh giá năng lực', note: 'ĐHQG HN & TP.HCM' }
];

// ==================== UNIFIED 4-SUBJECT CONFIG & STATE ====================
const ACTIVE_SUBJECT_KEYS = ['toan', 'vat-li', 'hoa', 'anh'];
let currentView = 'portal'; // 'portal' | 'hub' | 'quiz'
let hubSubject = 'toan';    // 'toan' | 'vat-li' | 'hoa' | 'anh'
let activeChemLesson = 'b12';
let activePhysTheoryTab = 'all';
let activeFormulaModalSub = 'toan';
let portalSpecialFilter = 'all';
let passageCollapsed = false;
const EXAM_CACHE = {};

function getPhysTheoryStats() {
  const bank = window.PHYSICS_THEORY_BANK || [];
  const totalQs = bank.reduce((acc, ch) => acc + (ch.mcq?.length || 0) + (ch.tf?.length || 0), 0);
  return { chapters: bank.length, totalQs };
}

function getHubConfig(subKey = hubSubject) {
  if (subKey === 'vat-li') {
    return {
      key: 'vat-li', folder: 'physics', name: 'Vật lí 12',
      shortName: 'Vật lí 12',
      gradient: 'linear-gradient(135deg, #ea580c, #d97706)',
      bannerCls: 'theme-physics',
      examType: 'physics-moet',
      defaultTl: 50,
      formulaTabLabel: 'Sổ tay Công thức',
      matrixDesc: 'GDPT 2018 (18 TN • 4 Đ/S • 6 TLN • 50 phút) & CT cũ 2006 (40 TN)',
      catalog: window.PHYSICS_EXAMS_INDEX || [],
      formulas: window.PHYSICS_FORMULAS || []
    };
  }
  if (subKey === 'hoa') {
    return {
      key: 'hoa', folder: 'chemistry', name: 'Hóa học 12',
      shortName: 'Hóa học 12',
      gradient: 'linear-gradient(135deg, #059669, #0d9488)',
      bannerCls: 'theme-chem',
      examType: 'chemistry-moet',
      defaultTl: 50,
      formulaTabLabel: 'Sổ tay Công thức',
      matrixDesc: 'GDPT 2018 (18 TN • 4 Đ/S • 6 TLN • 50 phút) & Chuyên đề Polymer SGK',
      catalog: window.CHEMISTRY_EXAMS_INDEX || [],
      formulas: window.CHEM_FORMULAS || []
    };
  }
  if (subKey === 'anh') {
    return {
      key: 'anh', folder: 'english', name: 'Tiếng Anh 12',
      shortName: 'Tiếng Anh 12',
      gradient: 'linear-gradient(135deg, #db2777, #9333ea)',
      bannerCls: 'theme-english',
      examType: 'english-moet',
      defaultTl: 50,
      formulaTabLabel: 'Sổ tay Ngữ pháp',
      matrixDesc: 'GDPT 2018 (40 TN Đọc điền • Sắp xếp • Đọc hiểu • 50 phút) & CT cũ 2006 (50 TN)',
      catalog: window.ENGLISH_EXAMS_INDEX || [],
      formulas: window.ENGLISH_FORMULAS || []
    };
  }
  return {
    key: 'toan', folder: 'math', name: 'Toán học 12',
    shortName: 'Toán 12',
    gradient: 'linear-gradient(135deg, #2563eb, #7c3aed)',
    bannerCls: '',
    examType: 'math-moet',
    defaultTl: 90,
    formulaTabLabel: 'Sổ tay Công thức',
    matrixDesc: 'GDPT 2018 (12 TN • 4 Đ/S • 6 TLN • 90 phút) & CT cũ 2006 (50 TN)',
    catalog: window.MATH_EXAMS_INDEX || [],
    formulas: window.MATH_FORMULAS || []
  };
}

function renderFormulaCardsHtml(formulas) {
  return (formulas || []).map(sec => `
    <div class="formula-card">
      <h4>${sec.title}</h4>
      ${sec.items.map(it => `
        <div class="formula-row">
          <span class="formula-name">${it.name}</span>
          ${it.html ? `<div class="eng-formula-html">${it.html}</div>` : `<div>$$${it.latex}$$</div>`}
        </div>`).join('')}
    </div>
  `).join('');
}

const hubState = {
  cat: 'lop-12',    // 'lop-12' | 'tot-nghiep' | 'polymer' | 'formulas'
  sub: 'gk1',       // 'gk1'|'ck1'|'gk2'|'ck2' or 'de-that'|'thi-thu'
  search: '',
  chip: 'all',      // 'all'|'cur2018'|'cur2006'|'so'|'todo'|'done'|'saved'
  year: 'all',
  region: 'all',
  province: 'all',
  viewMode: localStorage.getItem('ont12_viewmode') || 'grid', // 'grid' | 'list'
  page: 1,
  perPage: 24
};

const quizState = {
  exam: null,
  mode: 'practice',
  questions: [],
  currentIdx: 0,
  answers: {},
  flags: {},
  submitted: false,
  seconds: 0,
  limitSeconds: 90 * 60
};

// ==================== VIEW ROUTER & TOP NAVBAR ====================
function updateNavActive() {
  const activeNav = currentView === 'portal' ? 'portal' : hubSubject;
  document.querySelectorAll('#navSubjects .nav-sub-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.nav === activeNav);
  });
}

function setView(view) {
  currentView = view;
  ['portalView', 'mathView', 'quizView'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  const map = { portal: 'portalView', hub: 'mathView', quiz: 'quizView' };
  document.getElementById(map[view]).classList.remove('hidden');

  const inExam = view === 'quiz';
  document.getElementById('btnNavBack').classList.toggle('hidden', !inExam);
  document.getElementById('timerBadge').classList.toggle('hidden', !inExam);
  document.getElementById('btnNavSubmit').classList.toggle('hidden', !inExam);
  document.getElementById('navBackLabel').textContent = inExam ? getHubConfig().shortName : 'Trang chủ';
  updateNavActive();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showPortal() { renderPortal(document.getElementById('portalSearch').value); setView('portal'); }

function jumpToSubject(subKey, cat = 'lop-12', sub = 'gk1') {
  hubSubject = subKey;
  const cfg = getHubConfig(subKey);
  if (cat === 'lop-12' && !cfg.catalog.some(x => x.c === 'lop-12')) {
    if (cfg.catalog.some(x => x.c === 'dac-biet')) {
      hubState.cat = 'dac-biet';
      hubState.sub = 'empire';
    } else if (cfg.catalog.some(x => x.c === 'tot-nghiep')) {
      hubState.cat = 'tot-nghiep';
      hubState.sub = 'thi-thu';
    } else if (subKey === 'hoa') {
      hubState.cat = 'polymer';
    }
  } else {
    hubState.cat = cat;
    if (cat === 'ly-thuyet' && sub) activePhysTheoryTab = sub;
    if (cat === 'lop-12' && !cfg.catalog.some(x => x.c === 'lop-12' && x.s === sub)) {
      const firstSub = (SUBTABS['lop-12'] || []).find(s => cfg.catalog.some(x => x.c === 'lop-12' && x.s === s.id));
      hubState.sub = firstSub ? firstSub.id : sub;
    } else {
      hubState.sub = sub;
    }
  }
  hubState.page = 1;
  hubState.province = 'all';
  hubState.search = '';
  document.getElementById('mSearch').value = '';
  renderHub();
  setView('hub');
}

function setPortalSpecialFilter(subKey) {
  portalSpecialFilter = subKey;
  renderPortalSpecialSection();
}

function renderPortalSpecialSection() {
  const cfgs = ACTIVE_SUBJECT_KEYS.map(k => getHubConfig(k));
  const allSp = cfgs.flatMap(c => c.catalog.filter(x => x.c === 'dac-biet').map(x => ({ ...x, _sub: c.key, _subName: c.shortName })));
  const sec = document.getElementById('portalSpecialSection');
  if (!allSp.length) { sec.classList.add('hidden'); return; }
  sec.classList.remove('hidden');

  const subCounts = { all: allSp.length };
  ACTIVE_SUBJECT_KEYS.forEach(k => { subCounts[k] = allSp.filter(x => x._sub === k).length; });
  const tabs = [
    { k: 'all', label: `Tất cả (${subCounts.all})` },
    ...cfgs.filter(c => subCounts[c.key] > 0).map(c => ({ k: c.key, label: `${c.shortName} (${subCounts[c.key]})` }))
  ];
  if (!tabs.some(t => t.k === portalSpecialFilter)) portalSpecialFilter = 'all';

  document.getElementById('specialFilterPills').innerHTML = tabs.map(t =>
    `<button class="f-chip ${t.k === portalSpecialFilter ? 'active' : ''}" onclick="setPortalSpecialFilter('${t.k}')">${t.label}</button>`
  ).join('');

  const shown = portalSpecialFilter === 'all' ? allSp : allSp.filter(x => x._sub === portalSpecialFilter);
  document.getElementById('portalSpecialGrid').innerHTML = shown.map((m, i) => renderExamCard(m, m._sub, i + 1, true)).join('');
}

// ==================== 1. PORTAL RENDER (CLEAN & ACTIONABLE) ====================
function renderPortal(query = '') {
  const q = query.trim().toLowerCase();
  const doneMap = Store.getDoneMap();
  const cfgs = ACTIVE_SUBJECT_KEYS.map(k => getHubConfig(k));
  const ptStats = getPhysTheoryStats();
  const totalExams = cfgs.reduce((acc, c) => acc + c.catalog.length, 0) + 2 + ptStats.chapters;
  const totalQs = cfgs.reduce((acc, c) => acc + c.catalog.reduce((a, b) => a + b.n, 0), 0) + 226 + ptStats.totalQs;
  const doneCnt = Object.keys(doneMap).length;

  const kpiSub = document.getElementById('kpiSubjects');
  if (kpiSub) kpiSub.textContent = String(ACTIVE_SUBJECT_KEYS.length);
  document.getElementById('kpiTotalExams').textContent = totalExams.toLocaleString('vi-VN');
  document.getElementById('kpiTotalQs').textContent = totalQs.toLocaleString('vi-VN');
  document.getElementById('kpiDoneExams').textContent = doneCnt.toLocaleString('vi-VN');

  // Global search across ALL 4 subjects
  const resWrap = document.getElementById('portalSearchResults');
  if (q.length >= 2) {
    const allCat = cfgs.flatMap(c => c.catalog.map(x => ({ ...x, _sub: c.key, _subName: c.shortName })));
    const matches = allCat.filter(x =>
      x.t.toLowerCase().includes(q) || x.p.toLowerCase().includes(q) || x._subName.toLowerCase().includes(q)
    );
    if (matches.length) {
      resWrap.classList.remove('hidden');
      document.getElementById('portalSearchCount').textContent = `${matches.length} kết quả`;
      document.getElementById('portalSearchGrid').innerHTML = matches.slice(0, 9).map((m, i) => renderExamCard(m, m._sub, i + 1, true)).join('');
    } else resWrap.classList.add('hidden');
  } else resWrap.classList.add('hidden');

  // 4 Featured Active Subject Cards (2x2) with Quick-Jump Pills
  document.getElementById('activeSubjectGrid').innerHTML = cfgs.map(c => {
    const cntTotal = c.catalog.length;
    const extraExams = c.key === 'hoa' ? 2 : (c.key === 'vat-li' ? ptStats.chapters : 0);
    const qTotal = c.catalog.reduce((a, b) => a + b.n, 0) + (c.key === 'hoa' ? 226 : (c.key === 'vat-li' ? ptStats.totalQs : 0));
    const doneSub = c.catalog.filter(x => doneMap[x.id]).length;
    const pct = cntTotal ? Math.round((doneSub / cntTotal) * 100) : 0;
    const cntOf = (cat, sub) => c.catalog.filter(x => x.c === cat && x.s === sub).length;
    const spCnt = c.catalog.filter(x => x.c === 'dac-biet').length;

    const pills = [
      { label: 'Giữa HK1', cat: 'lop-12', sub: 'gk1', n: cntOf('lop-12', 'gk1') },
      { label: 'Cuối HK1', cat: 'lop-12', sub: 'ck1', n: cntOf('lop-12', 'ck1') },
      { label: 'Giữa HK2', cat: 'lop-12', sub: 'gk2', n: cntOf('lop-12', 'gk2') },
      { label: 'Cuối HK2', cat: 'lop-12', sub: 'ck2', n: cntOf('lop-12', 'ck2') },
      { label: 'Thi thử TN', cat: 'tot-nghiep', sub: 'thi-thu', n: cntOf('tot-nghiep', 'thi-thu') },
      { label: 'Đề Bộ GD', cat: 'tot-nghiep', sub: 'de-that', n: cntOf('tot-nghiep', 'de-that') },
    ].filter(p => p.n > 0);

    const spPillHtml = spCnt > 0
      ? `<button class="qj-pill special-pill" onclick="jumpToSubject('${c.key}','dac-biet','empire')">★ Đặc biệt<span>${spCnt}</span></button>`
      : '';
    const physTheoryPillHtml = c.key === 'vat-li' && ptStats.chapters > 0
      ? `<button class="qj-pill theory-pill" onclick="jumpToSubject('vat-li','ly-thuyet','all')">Đề Lý thuyết<span>${ptStats.chapters} ch.</span></button>`
      : '';
    const pillsHtml = spPillHtml + physTheoryPillHtml + pills.map(p =>
      `<button class="qj-pill" onclick="jumpToSubject('${c.key}','${p.cat}','${p.sub}')">${p.label}<span>${p.n}</span></button>`
    ).join('') + (c.key === 'hoa'
      ? `<button class="qj-pill" onclick="jumpToSubject('hoa','polymer','b12')">Polymer SGK<span>2 bài</span></button>`
      : '') + `<button class="qj-pill" onclick="jumpToSubject('${c.key}','formulas','')">${c.key === 'anh' ? 'Ngữ pháp' : 'Công thức'}</button>`;

    return `
      <div class="sub-portal-card">
        <div class="sub-portal-head" style="background:${c.gradient};">
          <div>
            <h3>${c.name}</h3>
            <p>${c.matrixDesc}</p>
          </div>
          <span class="sub-portal-badge">${cntTotal + extraExams} đề</span>
        </div>
        <div class="sub-portal-body">
          <div class="sub-mini-prog">
            <div class="sub-mini-prog-row">
              <span>${qTotal.toLocaleString('vi-VN')} câu có đáp án</span>
              <span>Đã làm ${doneSub}/${cntTotal}</span>
            </div>
            <div class="sub-mini-track"><div class="sub-mini-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="quick-jump-pills">${pillsHtml}</div>
        </div>
        <div class="sub-portal-foot">
          <span style="font-size:12px;color:var(--text-muted);font-weight:600;">100% chấm điểm tự động</span>
          <button class="btn btn-primary btn-sm" onclick="jumpToSubject('${c.key}','lop-12','gk1')">Vào kho đề →</button>
        </div>
      </div>`;
  }).join('');

  renderPortalSpecialSection();

  // Quick 1-click picks (1 Toán + 1 Vật lí + 1 Hóa học + 1 Tiếng Anh)
  const pickTop = idx => idx.find(x => x.s === 'de-that' && x.cur === '2018') || idx.find(x => x.c !== 'dac-biet' && x.cur === '2018') || idx[0];
  const topMath = pickTop(window.MATH_EXAMS_INDEX || []);
  const topPhys = pickTop(window.PHYSICS_EXAMS_INDEX || []);
  const topChem = pickTop(window.CHEMISTRY_EXAMS_INDEX || []);
  const topEng = pickTop(window.ENGLISH_EXAMS_INDEX || []);

  const quickCards = [
    topMath ? `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-blue">Toán 12</span><span class="tag tag-purple">${topMath.mcq} TN • ${topMath.tf} Đ/S • ${topMath.sa} TLN</span></div>
        <h3>${topMath.t}</h3>
        <p class="exam-desc">Chuẩn Bộ GD&amp;ĐT 90 phút — chấm tự động theo thang điểm 3,0 + 4,0 + 3,0.</p>
      </div>
      <div class="exam-foot">
        <span class="best-score">${Store.getBest(topMath.id) ? `Cao nhất: ${Store.getBest(topMath.id)}/10` : 'Chưa làm'}</span>
        <button class="btn btn-primary btn-sm" onclick="openInteractiveExam('toan','${topMath.id}')">Làm ngay →</button>
      </div>
    </div>` : '',
    topPhys ? `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-amber">Vật lí 12</span><span class="tag tag-green">${topPhys.mcq} TN • ${topPhys.tf} Đ/S • ${topPhys.sa} TLN</span></div>
        <h3>${topPhys.t}</h3>
        <p class="exam-desc">Chuẩn Bộ GD&amp;ĐT 50 phút — chấm tự động theo thang điểm 4,5 + 4,0 + 1,5.</p>
      </div>
      <div class="exam-foot">
        <button class="btn btn-sm" onclick="startPhysTheoryExam('all','pt-all-moet')">Lý thuyết 25p</button>
        <button class="btn btn-primary btn-sm" onclick="openInteractiveExam('vat-li','${topPhys.id}')">Làm ngay →</button>
      </div>
    </div>` : '',
    topChem ? `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-green">Hóa học 12</span><span class="tag tag-purple">${topChem.mcq} TN • ${topChem.tf} Đ/S • ${topChem.sa} TLN</span></div>
        <h3>${topChem.t}</h3>
        <p class="exam-desc">Chuẩn Bộ GD&amp;ĐT 50 phút — chấm tự động 4,5 + 4,0 + 1,5, kèm chuyên đề Polymer 15p.</p>
      </div>
      <div class="exam-foot">
        <button class="btn btn-sm" onclick="startChemExam('b12','b12-quick')">Polymer 15p</button>
        <button class="btn btn-primary btn-sm" onclick="openInteractiveExam('hoa','${topChem.id}')">Làm ngay →</button>
      </div>
    </div>` : '',
    topEng ? `<div class="exam-card">
      <div>
        <div class="exam-tags"><span class="tag tag-rose">Tiếng Anh 12</span><span class="tag tag-purple">${topEng.mcq} TN • ${topEng.tl} phút</span></div>
        <h3>${topEng.t}</h3>
        <p class="exam-desc">Chuẩn Bộ GD&amp;ĐT 50 phút — tích hợp khung bài đọc &amp; chấm điểm tự động.</p>
      </div>
      <div class="exam-foot">
        <span class="best-score">${Store.getBest(topEng.id) ? `Cao nhất: ${Store.getBest(topEng.id)}/10` : 'Chưa làm'}</span>
        <button class="btn btn-primary btn-sm" onclick="openInteractiveExam('anh','${topEng.id}')">Làm ngay →</button>
      </div>
    </div>` : ''
  ].filter(Boolean);
  document.getElementById('portalQuickGrid').innerHTML = quickCards.join('');

  // Compact coming-soon strip
  document.getElementById('soonStrip').innerHTML = `
    <span><strong>Lộ trình mở rộng sắp tới:</strong></span>
    <div class="soon-pills">${SOON_SUBJECTS.map(s => `<span class="soon-chip">${s.name} • ${s.note}</span>`).join('')}</div>
  `;
}

// ==================== 2. UNIFIED 4-SUBJECT HUB ====================
const SUBTABS = {
  'lop-12': [
    { id: 'gk1', label: 'Giữa kì 1' },
    { id: 'ck1', label: 'Cuối kì 1' },
    { id: 'gk2', label: 'Giữa kì 2' },
    { id: 'ck2', label: 'Cuối kì 2' }
  ],
  'tot-nghiep': [
    { id: 'de-that', label: 'Đề Thi Thật & Minh Họa' },
    { id: 'thi-thu', label: 'Đề Thi Thử Các Tỉnh' }
  ],
  'dac-biet': [
    { id: 'empire', label: '★ Bộ đề Empire Team & Tuyển chọn' }
  ]
};

function renderHub() {
  const cfg = getHubConfig();
  const catalog = cfg.catalog;
  const doneMap = Store.getDoneMap();
  const doneCount = catalog.filter(x => doneMap[x.id]).length;
  const pct = catalog.length ? Math.round((doneCount / catalog.length) * 100) : 0;

  // Update Banner
  const banner = document.getElementById('hubBanner');
  banner.className = 'hub-banner ' + cfg.bannerCls;
  document.getElementById('hubKicker').textContent = `Kho đề tương tác chuẩn Bộ GD&ĐT • ${catalog.length} đề không trùng`;
  document.getElementById('hubTitle').textContent = cfg.name;
  document.getElementById('hubDesc').textContent = cfg.matrixDesc;
  document.getElementById('hubProgressText').textContent = `${doneCount} / ${catalog.length} đề`;
  document.getElementById('hubProgressFill').style.width = `${pct}%`;

  // Main tabs
  const lop12Cnt = catalog.filter(x => x.c === 'lop-12').length;
  const tnCnt = catalog.filter(x => x.c === 'tot-nghiep').length;
  const spCnt = catalog.filter(x => x.c === 'dac-biet').length;
  const ptStats = getPhysTheoryStats();
  const mainTabs = [
    { id: 'lop-12', label: 'Kiểm tra Lớp 12', cnt: lop12Cnt },
    { id: 'tot-nghiep', label: 'Tốt nghiệp THPT', cnt: tnCnt },
    { id: 'dac-biet', label: '★ Bài làm đặc biệt', cnt: spCnt, special: true },
    ...(cfg.key === 'vat-li' && ptStats.chapters > 0 ? [{ id: 'ly-thuyet', label: 'Đề Lý thuyết', cnt: `${ptStats.totalQs} câu`, theory: true }] : []),
    ...(cfg.key === 'hoa' ? [{ id: 'polymer', label: 'Chuyên đề Polymer SGK', cnt: 2 }] : []),
    { id: 'formulas', label: cfg.formulaTabLabel || 'Sổ tay Công thức', cnt: (cfg.formulas || []).length }
  ];
  if (!mainTabs.some(t => t.id === hubState.cat)) hubState.cat = mainTabs[0].id;

  document.getElementById('mathMainTabs').innerHTML = mainTabs.map(t => `
    <button class="hub-main-btn ${t.special ? 'special-tab ' : ''}${t.theory ? 'theory-tab ' : ''}${t.id === hubState.cat ? 'active' : ''}" onclick="selectHubMain('${t.id}')">
      <span>${t.label}</span><span class="hub-main-cnt">${t.cnt}</span>
    </button>
  `).join('');

  const formulaSec = document.getElementById('hubFormulaSection');
  const chemSec = document.getElementById('hubChemLessonsSection');
  const physTheorySec = document.getElementById('hubPhysTheorySection');
  const examsWrap = document.getElementById('hubExamsWrapper');
  formulaSec.classList.add('hidden');
  chemSec.classList.add('hidden');
  if (physTheorySec) physTheorySec.classList.add('hidden');
  examsWrap.classList.add('hidden');

  if (hubState.cat === 'formulas') {
    formulaSec.classList.remove('hidden');
    formulaSec.innerHTML = renderFormulaCardsHtml(cfg.formulas);
    renderMathIn(formulaSec);
    return;
  }
  if (hubState.cat === 'polymer') {
    chemSec.classList.remove('hidden');
    renderChemPolymerSection();
    return;
  }
  if (hubState.cat === 'ly-thuyet') {
    if (physTheorySec) physTheorySec.classList.remove('hidden');
    renderPhysTheorySection();
    return;
  }

  examsWrap.classList.remove('hidden');
  const subs = SUBTABS[hubState.cat];
  if (!subs.some(x => x.id === hubState.sub)) hubState.sub = subs[0].id;
  document.getElementById('mathSubTabs').innerHTML = subs.map(s => {
    const cnt = catalog.filter(x => x.c === hubState.cat && x.s === s.id).length;
    return `<button class="subtab-btn ${s.id === hubState.sub ? 'active' : ''}" onclick="selectHubSub('${s.id}')">${s.label}<span class="subtab-count">(${cnt})</span></button>`;
  }).join('');

  // Populate province dropdown ONLY if real provinces exist
  const provSel = document.getElementById('mProvince');
  const regSel = document.getElementById('mRegion');
  const provs = [...new Set(catalog
    .filter(x => x.c === hubState.cat && x.s === hubState.sub && (hubState.region === 'all' || x.r === hubState.region) && x.p && x.p !== 'Toàn quốc' && x.p !== 'Bộ GD&ĐT' && x.p !== 'Empire Team')
    .map(x => x.p))].sort((a, b) => a.localeCompare(b, 'vi'));
  const hasGeo = hubState.sub !== 'de-that' && hubState.cat !== 'dac-biet' && provs.length > 0;
  regSel.classList.toggle('hidden', !hasGeo);
  provSel.classList.toggle('hidden', !hasGeo);
  const prevProv = hubState.province;
  provSel.innerHTML = `<option value="all">Tất cả tỉnh/thành (${provs.length})</option>` +
    provs.map(p => `<option value="${p}" ${p === prevProv ? 'selected' : ''}>${p}</option>`).join('');
  if (prevProv !== 'all' && !provs.includes(prevProv)) hubState.province = 'all';

  // Sync chip UI & view mode UI
  document.querySelectorAll('#hubFilterChips .f-chip').forEach(b => b.classList.toggle('active', b.dataset.chip === hubState.chip));
  document.querySelectorAll('#viewModeSwitch button').forEach(b => b.classList.toggle('active', b.dataset.vm === hubState.viewMode));

  renderHubCatalogList();
}

function selectHubMain(cat) {
  hubState.cat = cat;
  if (SUBTABS[cat]) hubState.sub = SUBTABS[cat][0].id;
  hubState.page = 1;
  hubState.province = 'all';
  renderHub();
}

function selectHubSub(sub) {
  hubState.sub = sub;
  hubState.page = 1;
  hubState.province = 'all';
  renderHub();
}

function getFilteredHubExams() {
  const cfg = getHubConfig();
  const doneMap = Store.getDoneMap();
  const bm = Store.getBookmarks();
  const q = hubState.search.trim().toLowerCase();

  return cfg.catalog.filter(x => {
    if (x.c !== hubState.cat || x.s !== hubState.sub) return false;
    if (hubState.chip === 'cur2018' && x.cur !== '2018') return false;
    if (hubState.chip === 'cur2006' && x.cur !== '2006') return false;
    if (hubState.chip === 'so' && !x.so) return false;
    if (hubState.chip === 'done' && !doneMap[x.id]) return false;
    if (hubState.chip === 'todo' && doneMap[x.id]) return false;
    if (hubState.chip === 'saved' && !bm[x.id]) return false;
    if (hubState.year !== 'all' && String(x.y) !== hubState.year) return false;
    if (hubState.sub !== 'de-that') {
      if (hubState.region !== 'all' && x.r !== hubState.region) return false;
      if (hubState.province !== 'all' && x.p !== hubState.province) return false;
    }
    if (q && !x.t.toLowerCase().includes(q) && !x.p.toLowerCase().includes(q)) return false;
    return true;
  });
}

function renderExamCard(item, subKey, seqNum, showSubBadge = false) {
  const saved = !!Store.getBookmarks()[item.id];
  const done = Store.getDoneMap()[item.id];
  const best = Store.getBest(item.id);
  const subLabelMap = { toan: 'Toán 12', 'vat-li': 'Vật lí 12', hoa: 'Hóa 12', anh: 'Tiếng Anh 12' };
  const subClsMap = { toan: 'tag-blue', 'vat-li': 'tag-amber', hoa: 'tag-green', anh: 'tag-rose' };
  const subLabel = subLabelMap[subKey] || 'Toán 12';
  const subCls = subClsMap[subKey] || 'tag-blue';
  const isSpecial = item.c === 'dac-biet';
  const curTag = item.cur === '2018'
    ? '<span class="tag tag-purple">2018</span>'
    : '<span class="tag tag-amber">2006</span>';
  const soTag = isSpecial
    ? '<span class="tag tag-amber">★ Đặc biệt</span>'
    : (item.so ? '<span class="tag tag-green">Sở GD</span>' : '');
  const partsDesc = [item.mcq ? `${item.mcq} TN` : '', item.tf ? `${item.tf} Đ/S` : '', item.sa ? `${item.sa} TLN` : ''].filter(Boolean).join(' • ');
  const provText = (item.p && item.p !== 'Toàn quốc' && item.p !== 'Empire Team') ? item.p : '';

  return `
    <div class="exam-card ${isSpecial ? 'special-card' : ''}">
      <div>
        <div class="exam-top-row">
          <div class="exam-tags">
            ${showSubBadge ? `<span class="tag ${subCls}">${subLabel}</span>` : `<span class="tag tag-blue">#${String(seqNum).padStart(2, '0')} • ${item.y}</span>`}
            ${curTag}${soTag}
          </div>
          <button class="btn-star ${saved ? 'saved' : ''}" onclick="toggleExamStar('${item.id}')" title="Lưu đề yêu thích">★</button>
        </div>
        <h3>${item.t}</h3>
        <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">${partsDesc} • ${item.tl} phút${provText ? ` • ${provText}` : ''}</div>
      </div>
      <div class="exam-foot">
        <div class="exam-meta">
          ${best ? `<span style="color:var(--accent);font-weight:800;">Cao nhất: ${best}/10</span>` : (done ? '<span style="color:var(--primary);">Đã làm</span>' : '<span>Chưa làm</span>')}
        </div>
        <button class="btn btn-primary btn-sm" onclick="openInteractiveExam('${subKey}','${item.id}')">Làm bài →</button>
      </div>
    </div>`;
}

function renderExamRow(item, subKey, seqNum) {
  const saved = !!Store.getBookmarks()[item.id];
  const best = Store.getBest(item.id);
  const curTag = item.cur === '2018' ? '<span class="tag tag-purple">2018</span>' : '<span class="tag tag-amber">2006</span>';
  const soTag = item.so ? '<span class="tag tag-green">Sở GD</span>' : '';
  const partsDesc = [item.mcq ? `${item.mcq} TN` : '', item.tf ? `${item.tf} Đ/S` : '', item.sa ? `${item.sa} TLN` : ''].filter(Boolean).join(' • ');
  const provText = (item.p && item.p !== 'Toàn quốc') ? ` • ${item.p}` : '';

  return `
    <div class="exam-row">
      <div class="exam-row-main">
        <div class="exam-num-badge">${String(seqNum).padStart(2, '0')}</div>
        <div class="exam-row-info">
          <div class="exam-row-title" title="${item.t.replace(/"/g, '&quot;')}">${item.t}</div>
          <div class="exam-row-sub">
            <span>${item.y}</span>${curTag}${soTag}
            <span>${partsDesc} (${item.tl}p)${provText}</span>
            ${best ? `<strong style="color:var(--accent);">• ${best}/10</strong>` : ''}
          </div>
        </div>
      </div>
      <div class="exam-row-actions">
        <button class="btn-star ${saved ? 'saved' : ''}" onclick="toggleExamStar('${item.id}')" title="Lưu đề">★</button>
        <button class="btn btn-primary btn-sm" onclick="openInteractiveExam('${subKey}','${item.id}')">Làm bài →</button>
      </div>
    </div>`;
}

function renderHubCatalogList() {
  const cfg = getHubConfig();
  const filtered = getFilteredHubExams();

  document.getElementById('mathResultCount').textContent = `${filtered.length} đề`;
  const totalPages = Math.max(1, Math.ceil(filtered.length / hubState.perPage));
  if (hubState.page > totalPages) hubState.page = 1;
  const start = (hubState.page - 1) * hubState.perPage;
  const slice = filtered.slice(start, start + hubState.perPage);

  const grid = document.getElementById('mathCatalogGrid');
  grid.className = hubState.viewMode === 'list' ? 'exam-list' : 'exam-grid-3';
  grid.innerHTML = slice.length
    ? slice.map((x, idx) => hubState.viewMode === 'list'
        ? renderExamRow(x, cfg.key, start + idx + 1)
        : renderExamCard(x, cfg.key, start + idx + 1, false)
      ).join('')
    : '<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">Chưa có đề phù hợp với bộ lọc hiện tại. Bấm "Tất cả" hoặc đổi phân mục nhé!</div>';

  const pag = document.getElementById('mathPagination');
  if (totalPages <= 1) { pag.innerHTML = ''; return; }
  pag.innerHTML = `
    <button class="btn btn-sm" ${hubState.page <= 1 ? 'disabled' : ''} onclick="goHubPage(${hubState.page - 1})">← Trang trước</button>
    <span style="font-size:13px;font-weight:700;padding:0 8px;">Trang ${hubState.page} / ${totalPages}</span>
    <button class="btn btn-sm" ${hubState.page >= totalPages ? 'disabled' : ''} onclick="goHubPage(${hubState.page + 1})">Trang sau →</button>
  `;
}

function goHubPage(p) {
  hubState.page = p;
  renderHubCatalogList();
  window.scrollTo({ top: 180, behavior: 'smooth' });
}

function toggleExamStar(id) {
  Store.toggleBookmark(id);
  if (currentView === 'hub') renderHubCatalogList();
  else if (currentView === 'portal') renderPortal(document.getElementById('portalSearch').value);
}

function renderChemPolymerSection() {
  const sec = document.getElementById('hubChemLessonsSection');
  const les = CHEM_LESSONS.find(l => l.id === activeChemLesson) || CHEM_LESSONS[0];
  sec.innerHTML = `
    <div class="subtabs-row">
      ${CHEM_LESSONS.map(l => `
        <button class="subtab-btn ${l.id === activeChemLesson ? 'active' : ''}" onclick="activeChemLesson='${l.id}';renderChemPolymerSection();">
          ${l.kicker}: ${l.title} <span class="subtab-count">(${l.meta})</span>
        </button>`).join('')}
    </div>
    <div class="exam-grid">
      ${les.exams.map(e => `
        <div class="exam-card ${e.featured ? 'featured' : ''}">
          <div>
            <div class="exam-tags">${e.tags.map(t => `<span class="tag ${t.cls}">${t.text}</span>`).join('')}</div>
            <h3>${e.title}</h3>
            <p class="exam-desc">${e.desc}</p>
          </div>
          <div class="exam-foot">
            <div>
              <div class="exam-meta"><span>${e.getQuestions().length} câu</span><span>• ${e.timeLimit} phút</span></div>
              <span class="best-score">${Store.getBest(e.id) ? `Cao nhất: ${Store.getBest(e.id)}/10` : 'Chưa làm'}</span>
            </div>
            <button class="btn btn-primary btn-sm" onclick="startChemExam('${les.id}','${e.id}')">Làm bài →</button>
          </div>
        </div>`).join('')}
    </div>
  `;
}

function getPhysTheoryExams(tabId) {
  const bank = window.PHYSICS_THEORY_BANK || [];
  if (!bank.length) return [];
  if (tabId === 'all') {
    const allMcq = bank.flatMap(ch => ch.mcq.map(q => ({ ...q, qType: 'mcq', uid: 'pt_' + q.id })));
    const allTf = bank.flatMap(ch => ch.tf.map(q => ({ ...q, qType: 'tf', uid: 'pt_' + q.id })));
    const allTh = allMcq.filter(q => q.level === 'thong-hieu');
    return [
      {
        id: 'pt-all-moet', featured: true, timeLimit: 25,
        title: 'Đề Tổng Ôn Lý Thuyết Chuẩn Bộ GD (18 Trắc nghiệm + 4 Đúng/Sai)',
        desc: 'Bốc ngẫu nhiên phủ đều cả 4 chương (Vật lí nhiệt • Khí lí tưởng • Từ trường • Hạt nhân), thuần lý thuyết 100%, chấm đúng thang Bộ GD&ĐT.',
        tags: [{ text: 'Khuyên dùng', cls: 'tag-amber' }, { text: '18 TN + 4 Đ/S', cls: 'tag-purple' }, { text: 'Phủ 4 chương', cls: 'tag-blue' }],
        count: 22,
        getQuestions: () => {
          const pickedMcq = [
            ...pickRandom(bank[0].mcq, 5), ...pickRandom(bank[1].mcq, 5),
            ...pickRandom(bank[2].mcq, 4), ...pickRandom(bank[3].mcq, 4)
          ].map(q => ({ ...q, qType: 'mcq', uid: 'pt_' + q.id }));
          const pickedTf = bank.flatMap(ch => pickRandom(ch.tf, 1)).map(q => ({ ...q, qType: 'tf', uid: 'pt_' + q.id }));
          return [...pickedMcq, ...pickedTf];
        }
      },
      {
        id: 'pt-all-traps', timeLimit: 45,
        title: `Đề Chống Sai Ngu — Trọn bộ ${allTh.length} câu Thông hiểu & Bẫy Lý thuyết`,
        desc: 'Tập trung toàn bộ câu bẫy kinh điển dễ mất điểm (nhiệt độ sôi, nội năng khi chuyển thể, độ bền vững hạt nhân, thang Kelvin, định luật Lenz...).',
        tags: [{ text: 'Bẫy lý thuyết', cls: 'tag-amber' }, { text: `${allTh.length} câu`, cls: 'tag-purple' }],
        count: allTh.length,
        getQuestions: () => pickRandom(allTh, allTh.length)
      },
      {
        id: 'pt-all-tf', timeLimit: 40,
        title: `Phần II — Trọn bộ ${allTf.length} câu Đúng / Sai Lý thuyết cả 4 chương (${allTf.length * 4} ý)`,
        desc: 'Toàn bộ câu Đúng/Sai thuần lý thuyết phủ đủ 4 chương SGK GDPT 2018, có giải thích chi tiết từng ý a, b, c, d.',
        tags: [{ text: 'Đúng / Sai', cls: 'tag-purple' }, { text: `${allTf.length * 4} ý`, cls: 'tag-green' }],
        count: allTf.length,
        getQuestions: () => allTf
      },
      {
        id: 'pt-all-mcq', timeLimit: 60,
        title: `Phần I — Trọn bộ ${allMcq.length} câu Trắc nghiệm Lý thuyết 4 chương`,
        desc: 'Ôn quét sạch toàn bộ kiến thức nền tảng từ Chương 1 đến Chương 4, không có bài tập tính toán dài dòng.',
        tags: [{ text: '4 lựa chọn', cls: 'tag-blue' }, { text: `${allMcq.length} câu`, cls: 'tag-green' }],
        count: allMcq.length,
        getQuestions: () => allMcq
      }
    ];
  }
  const ch = bank.find(x => x.id === tabId);
  if (!ch) return [];
  const chMcq = ch.mcq.map(q => ({ ...q, qType: 'mcq', uid: 'pt_' + q.id }));
  const chTf = ch.tf.map(q => ({ ...q, qType: 'tf', uid: 'pt_' + q.id }));
  const chTh = chMcq.filter(q => q.level === 'thong-hieu');
  return [
    {
      id: `pt-${ch.id}-quick`, featured: true, timeLimit: 15,
      title: `Đề Luyện Nhanh ${ch.kicker}: ${ch.title} (12 TN + 2 Đ/S)`,
      desc: `Đề nhẹ nhàng 15 phút bốc ngẫu nhiên 12 câu 4 lựa chọn + 2 câu Đúng/Sai thuần lý thuyết của ${ch.kicker}.`,
      tags: [{ text: 'Khuyên dùng', cls: 'tag-amber' }, { text: '12 TN + 2 Đ/S', cls: 'tag-purple' }, { text: 'Thuần lý thuyết', cls: 'tag-green' }],
      count: 14,
      getQuestions: () => [...pickRandom(chMcq, 12), ...pickRandom(chTf, 2)]
    },
    {
      id: `pt-${ch.id}-tf`, timeLimit: 15,
      title: `Phần II — Đúng / Sai Lý thuyết ${ch.kicker} (${chTf.length} câu / ${chTf.length * 4} ý)`,
      desc: `Trọn bộ ${chTf.length} câu Đúng/Sai thuần lý thuyết (${chTf.length * 4} phát biểu) kèm giải thích rõ từng ý.`,
      tags: [{ text: 'Đúng / Sai', cls: 'tag-purple' }, { text: `${chTf.length * 4} ý`, cls: 'tag-green' }],
      count: chTf.length,
      getQuestions: () => chTf
    },
    {
      id: `pt-${ch.id}-mcq`, timeLimit: 30,
      title: `Phần I — Trọn bộ ${chMcq.length} câu Trắc nghiệm Lý thuyết ${ch.kicker}`,
      desc: ch.desc,
      tags: [{ text: '4 lựa chọn', cls: 'tag-blue' }, { text: `${chMcq.length} câu`, cls: 'tag-green' }],
      count: chMcq.length,
      getQuestions: () => chMcq
    },
    {
      id: `pt-${ch.id}-th`, timeLimit: 15,
      title: `Chuyên đề Thông hiểu & Bẫy Lý thuyết ${ch.kicker} (${chTh.length} câu)`,
      desc: `Luyện chắc ${chTh.length} câu hiểu sâu bản chất vật lí và các bẫy lý thuyết hay gặp nhất của ${ch.title}.`,
      tags: [{ text: 'Thông hiểu', cls: 'tag-amber' }, { text: `${chTh.length} câu`, cls: 'tag-purple' }],
      count: chTh.length,
      getQuestions: () => chTh
    }
  ];
}

function renderPhysTheorySection() {
  const sec = document.getElementById('hubPhysTheorySection');
  const bank = window.PHYSICS_THEORY_BANK || [];
  const ptStats = getPhysTheoryStats();
  const tabs = [
    { id: 'all', label: 'Tổng ôn 4 chương', cnt: `${ptStats.totalQs} câu` },
    ...bank.map(ch => ({ id: ch.id, label: ch.shortTitle, cnt: `${ch.mcq.length + ch.tf.length} câu` }))
  ];
  if (!tabs.some(t => t.id === activePhysTheoryTab)) activePhysTheoryTab = 'all';
  const activeCh = bank.find(ch => ch.id === activePhysTheoryTab);
  const exams = getPhysTheoryExams(activePhysTheoryTab);

  sec.innerHTML = `
    <div class="theory-banner-note">
      <strong>Mục riêng Đề Lý thuyết Vật lí 12 (100% Thuần lý thuyết • 0 bài tính toán nặng):</strong>
      ${activeCh ? `${activeCh.kicker} — <strong>${activeCh.title}</strong>: ${activeCh.desc}` : `Tổng hợp trọn vẹn <strong>${ptStats.totalQs} câu lý thuyết</strong> (160 câu 4 lựa chọn + 32 câu Đúng/Sai = 128 phát biểu) phủ đủ 4 chương GDPT 2018, giải thích chi tiết từng câu &amp; từng ý.`}
    </div>
    <div class="subtabs-row">
      ${tabs.map(t => `
        <button class="subtab-btn ${t.id === activePhysTheoryTab ? 'active' : ''}" onclick="activePhysTheoryTab='${t.id}';renderPhysTheorySection();">
          ${t.label} <span class="subtab-count">(${t.cnt})</span>
        </button>`).join('')}
    </div>
    <div class="exam-grid">
      ${exams.map(e => `
        <div class="exam-card ${e.featured ? 'featured' : ''}">
          <div>
            <div class="exam-tags">${e.tags.map(t => `<span class="tag ${t.cls}">${t.text}</span>`).join('')}</div>
            <h3>${e.title}</h3>
            <p class="exam-desc">${e.desc}</p>
          </div>
          <div class="exam-foot">
            <div>
              <div class="exam-meta"><span>${e.count} câu</span><span>• ${e.timeLimit} phút</span></div>
              <span class="best-score">${Store.getBest(e.id) ? `Cao nhất: ${Store.getBest(e.id)}/10` : 'Chưa làm'}</span>
            </div>
            <button class="btn btn-primary btn-sm" onclick="startPhysTheoryExam('${activePhysTheoryTab}','${e.id}')">Làm bài →</button>
          </div>
        </div>`).join('')}
    </div>
  `;
}

function startPhysTheoryExam(tabId, examId) {
  const exams = getPhysTheoryExams(tabId);
  const exam = exams.find(e => e.id === examId);
  if (!exam) return;
  hubSubject = 'vat-li';
  hubState.cat = 'ly-thuyet';
  activePhysTheoryTab = tabId;
  launchInteractiveQuiz({
    id: exam.id, title: exam.title, type: 'physics-moet',
    timeLimit: exam.timeLimit || 20,
    getQuestions: exam.getQuestions,
    questions: exam.getQuestions(), subject: 'Vật lí 12 • Lý thuyết'
  });
}

// ==================== 3. INTERACTIVE QUIZ ENGINE ====================
function startChemExam(lesId, examId) {
  const les = CHEM_LESSONS.find(l => l.id === lesId);
  const exam = les?.exams.find(e => e.id === examId);
  if (!exam) return;
  hubSubject = 'hoa';
  activeChemLesson = lesId;
  launchInteractiveQuiz({
    id: exam.id, title: exam.title, type: exam.type,
    timeLimit: exam.timeLimit || 30,
    questions: exam.getQuestions(), subject: 'Hóa học 12'
  });
}

const ATLAS_IMG_CACHE = {};
function preloadAtlasPages(pages) {
  if (!Array.isArray(pages)) return;
  pages.forEach(src => {
    if (!ATLAS_IMG_CACHE[src]) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      ATLAS_IMG_CACHE[src] = img;
    }
  });
}

function renderCropSlicesInto(container, pages, crops) {
  if (!container || !Array.isArray(pages) || !Array.isArray(crops)) return;
  container.innerHTML = '';
  crops.forEach(sl => {
    const src = pages[sl.p];
    if (!src) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'q-crop-canvas';
    const loader = document.createElement('div');
    loader.className = 'q-crop-loading';
    loader.textContent = 'Đang tải đề bài sắc nét...';
    container.appendChild(loader);
    container.appendChild(canvas);

    const draw = img => {
      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;
      if (!nw || !nh) return;
      const sx = Math.max(0, Math.floor(sl.x0 * nw));
      const sy = Math.max(0, Math.floor(sl.y0 * nh));
      const sw = Math.max(10, Math.min(nw - sx, Math.ceil((sl.x1 - sl.x0) * nw)));
      const sh = Math.max(10, Math.min(nh - sy, Math.ceil((sl.y1 - sl.y0) * nh)));
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sw, sh);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      if (loader.parentNode) loader.remove();
    };

    let img = ATLAS_IMG_CACHE[src];
    if (!img) { img = new Image(); img.src = src; ATLAS_IMG_CACHE[src] = img; }
    if (img.complete && img.naturalWidth > 0) draw(img);
    else {
      img.addEventListener('load', () => draw(img), { once: true });
      img.addEventListener('error', () => { loader.textContent = 'Không tải được hình câu hỏi. Vui lòng thử tải lại trang!'; }, { once: true });
    }
  });
}

async function openInteractiveExam(subKey, examId) {
  hubSubject = subKey;
  const cfg = getHubConfig(subKey);
  const cacheKey = `${cfg.folder}/${examId}`;
  try {
    let data = EXAM_CACHE[cacheKey];
    if (!data) {
      const resp = await fetch(`data/exams/${cfg.folder}/${examId}.json`);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      data = await resp.json();
      EXAM_CACHE[cacheKey] = data;
    }
    if (data.pages) preloadAtlasPages(data.pages);
    launchInteractiveQuiz({
      id: data.id,
      title: data.title,
      type: cfg.examType,
      curriculum: data.curriculum || '2018',
      timeLimit: data.timeLimit || cfg.defaultTl,
      pages: data.pages || null,
      questions: data.questions.map(q => ({ ...q })),
      subject: cfg.name
    });
  } catch (err) {
    alert('Không tải được dữ liệu đề thi này. Vui lòng thử lại hoặc tải lại trang!');
  }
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
  passageCollapsed = false;

  const examModeBtn = document.querySelector('#modeSwitch button[data-mode="exam"]');
  if (examModeBtn) examModeBtn.textContent = `Phòng thi ${cfg.timeLimit || 90}p`;

  const isRandomDrill = cfg.id.includes('quick') || cfg.id === 'pt-all-moet' || cfg.id === 'pt-all-traps';
  try {
    const draft = JSON.parse(localStorage.getItem(`ont12_draft_${cfg.id}`) || 'null');
    if (draft && draft.answers && !isRandomDrill) {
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
  if (!quizState.exam || quizState.submitted || quizState.exam.id.includes('quick') || quizState.exam.id === 'pt-all-moet' || quizState.exam.id === 'pt-all-traps') return;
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
      badge.classList.toggle('timer-warn', rem <= 10 * 60 && rem > 0);
      if (rem <= 0) submitQuiz();
    } else {
      badge.classList.remove('timer-warn');
      document.getElementById('timerText').textContent = formatTime(quizState.seconds);
    }
    if (quizState.seconds % 5 === 0) saveQuizDraft();
  }
}, 1000);

function checkShortAnswer(q, userVal) {
  if (!userVal || !String(userVal).trim()) return false;
  const clean = String(userVal).trim().replace(',', '.').replace(/\s+/g, '');
  const accepts = (q.accept || [q.answer]).map(a => String(a).trim().replace(',', '.'));
  return accepts.includes(clean);
}

function renderQuiz() { renderQuestion(); renderPalette(); }

function renderQuestion() {
  const card = document.getElementById('questionCard');
  const q = quizState.questions[quizState.currentIdx];
  if (!q) return;

  const keyId = q.uid;
  const isFlagged = !!quizState.flags[keyId];
  const isCropped = !!(q.crops && q.crops.length && quizState.exam?.pages);
  const hasPassageText = !!q.passage;
  const hasPassageCrops = !!(q.passageCrops && q.passageCrops.length && quizState.exam?.pages);
  const lvlText = q.level === 'nhan-biet' ? 'Nhận biết' : q.level === 'van-dung' ? 'Vận dụng' : 'Chuẩn Bộ GD';
  const typeText = q.partLabel ? q.partLabel : (q.qType === 'tf' ? 'Phần II: Đúng / Sai' : q.qType === 'short' ? 'Phần III: Trả lời ngắn' : 'Phần I: 4 lựa chọn');
  const imgHtml = q.image ? `<div class="q-img-wrap"><img src="${q.image}" alt="Hình minh họa" loading="lazy"></div>` : '';

  // Reading / Cloze Passage Box (for English exams — both HTML text & cropped PDF passages)
  let passageHtml = '';
  if (hasPassageText || hasPassageCrops) {
    let pInner = '';
    if (hasPassageText) {
      const qNumMatch = String(q.uid || '').match(/(\d+)$/);
      const activeNum = qNumMatch ? qNumMatch[1] : String(quizState.currentIdx + 1);
      const highlighted = q.passage.replace(
        new RegExp(`<b>\\(${activeNum}\\)\\s*_+</b>`, 'g'),
        `<mark class="blank-active">(${activeNum}) ______</mark>`
      );
      pInner = `
        <div class="passage-body ${passageCollapsed ? 'collapsed' : ''}" id="passageContent">
          ${q.passageInstr ? `<div class="passage-instr">${q.passageInstr}</div>` : ''}
          ${highlighted}
        </div>`;
    } else {
      pInner = `<div class="passage-crops-wrap ${passageCollapsed ? 'collapsed' : ''}" id="passageCropFrame"></div>`;
    }
    passageHtml = `
      <div class="passage-box">
        <div class="passage-head">
          <div>
            ${q.partLabel ? `<div class="passage-part">${q.partLabel}</div>` : ''}
            ${q.passageTitle ? `<div class="passage-title">${q.passageTitle}</div>` : '<div class="passage-title">Đoạn văn đọc hiểu / điền từ</div>'}
          </div>
          <button class="btn btn-sm" id="btnTogglePassage">${passageCollapsed ? 'Mở bài đọc ▾' : 'Thu gọn ▴'}</button>
        </div>
        ${pInner}
      </div>`;
  }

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
      const labelHtml = isCropped ? `<span>Chọn ${LETTERS[idx]}</span>` : `<span>${opt}</span>`;
      return `<button class="${cls}" data-opt="${idx}" ${dis}><span class="opt-letter">${LETTERS[idx]}</span>${labelHtml}</button>`;
    }).join('');
    let exp = '';
    if (reveal) {
      const msg = chosen === undefined ? `Chưa chọn. Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`
        : chosen === q.answer ? `Chính xác! Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`
        : `Chưa đúng. Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`;
      exp = `<div class="explain-box">${msg}${q.explain ? `<div style="margin-top:6px;"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}</div>`;
    }
    bodyHtml = `<div class="${isCropped ? 'options-compact' : 'options'}">${opts}</div>${exp}`;
  } else if (q.qType === 'tf') {
    const obj = quizState.answers[keyId] || {};
    bodyHtml = `<div class="${isCropped ? 'tf-list-compact' : 'tf-list'}">` + q.items.map((it, idx) => {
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
      const exp = reveal ? `<div class="tf-explain"><strong>Đáp án: ${it.answer ? 'Đúng' : 'Sai'}.</strong> ${it.explain && it.explain !== 'Đúng.' && it.explain !== 'Sai.' && it.explain !== q.explain ? it.explain : ''}</div>` : '';
      const stmtText = isCropped ? `<strong>Ý ${TF_LETTERS[idx]})</strong>` : `<span class="tf-letter">${TF_LETTERS[idx]})</span>${it.text}`;
      return `
        <div class="${rCls}">
          <div class="tf-top">
            <div class="tf-statement">${stmtText}</div>
            <div class="tf-btns">
              <button class="${tCls}" data-tf="${idx}" data-val="true" ${dis}>Đúng</button>
              <button class="${fCls}" data-tf="${idx}" data-val="false" ${dis}>Sai</button>
            </div>
          </div>${exp}
        </div>`;
    }).join('') + `</div>`;
    const all4Done = Object.keys(obj).length === 4;
    if ((quizState.submitted || (quizState.mode === 'practice' && all4Done)) && q.explain) {
      bodyHtml += `<div class="explain-box"><strong>Đáp án &amp; Lời giải:</strong> ${q.explain}</div>`;
    }
  } else {
    const val = quizState.answers[keyId] || '';
    const reveal = quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId + '_checked']);
    const isOk = checkShortAnswer(q, val);
    const inpCls = reveal ? (isOk ? 'short-input ok' : 'short-input err') : 'short-input';
    bodyHtml = `
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <input type="text" id="shortInput" class="${inpCls}" style="max-width:260px;" value="${String(val).replace(/"/g, '&quot;')}" placeholder="Nhập kết quả (VD: 4 hoặc 1,33)" ${quizState.submitted ? 'disabled' : ''} />
        ${quizState.mode === 'practice' && !quizState.submitted ? `<button class="btn btn-primary" id="btnCheckShort">Kiểm tra</button>` : ''}
      </div>
      ${reveal ? `<div class="explain-box">${isOk ? 'Chính xác!' : `Chưa đúng. Đáp án đúng là <strong>${q.answer}</strong>.`}${q.explain ? `<div style="margin-top:6px;"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}</div>` : ''}
    `;
  }

  const questionContentHtml = isCropped
    ? `<div class="q-crop-frame" id="qCropFrame"></div>`
    : `<div class="q-text">${q.question}</div>${imgHtml}`;

  card.innerHTML = `
    <div class="q-header">
      <div class="q-badges">
        <span class="badge badge-num">Câu ${quizState.currentIdx + 1} / ${quizState.questions.length}</span>
        <span class="badge badge-lvl">${typeText} • ${lvlText}</span>
      </div>
      <button class="btn btn-flag ${isFlagged ? 'flagged' : ''}" id="btnFlag">${isFlagged ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}</button>
    </div>
    ${passageHtml}
    ${questionContentHtml}
    ${bodyHtml}
    <div class="q-footer">
      <button class="btn" id="btnPrev" ${quizState.currentIdx === 0 ? 'disabled' : ''}>← Câu trước</button>
      <button class="btn btn-primary" id="btnNext" ${quizState.currentIdx === quizState.questions.length - 1 ? 'disabled' : ''}>Câu tiếp →</button>
    </div>
  `;

  if (hasPassageCrops) renderCropSlicesInto(document.getElementById('passageCropFrame'), quizState.exam.pages, q.passageCrops);
  if (isCropped) renderCropSlicesInto(document.getElementById('qCropFrame'), quizState.exam.pages, q.crops);
  const tglBtn = document.getElementById('btnTogglePassage');
  if (tglBtn) {
    tglBtn.addEventListener('click', () => {
      passageCollapsed = !passageCollapsed;
      const el = document.getElementById('passageContent') || document.getElementById('passageCropFrame');
      if (el) el.classList.toggle('collapsed', passageCollapsed);
      tglBtn.textContent = passageCollapsed ? 'Mở bài đọc ▾' : 'Thu gọn ▴';
    });
  }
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
  const prevG = quizState.questions[quizState.currentIdx]?.passageGroup;
  const nextG = quizState.questions[idx]?.passageGroup;
  if (nextG && nextG !== prevG) passageCollapsed = false;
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
  // Thang điểm chuẩn Bộ GD&ĐT GDPT 2018 & CT cũ 2006:
  //  - Toán 12     : 12 TN x 0.25 + 4 Đ/S x 1.0 + 6 TLN x 0.5  = 10.0đ | CT 2006: 50 TN x 0.2đ
  //  - Vật lí / Hóa: 18 TN x 0.25 + 4 Đ/S x 1.0 + 6 TLN x 0.25 = 10.0đ | CT 2006: 40 TN x 0.25đ
  const tfTable = [0, 0.1, 0.25, 0.5, 1.0];
  const isMathMoet = quizState.exam.type === 'math-moet';
  const isSciMoet = quizState.exam.type === 'physics-moet' || quizState.exam.type === 'chemistry-moet';
  const isEngMoet = quizState.exam.type === 'english-moet';
  const isMoet = isMathMoet || isSciMoet || isEngMoet;
  let pts = 0, maxPts = 0, correct = 0, wrong = 0;

  quizState.questions.forEach(q => {
    if (q.qType === 'mcq') {
      const w = isMoet ? 0.25 : 0.5;
      maxPts += w;
      if (quizState.answers[q.uid] === q.answer) { pts += w; correct++; } else wrong++;
    } else if (q.qType === 'tf') {
      const w = isMoet ? 1.0 : 2.0;
      maxPts += w;
      const obj = quizState.answers[q.uid] || {};
      let r = 0;
      q.items.forEach((it, i) => { if (obj[i] === it.answer) r++; });
      pts += tfTable[r] * w;
      if (r === 4) correct++; else wrong++;
    } else {
      const w = isSciMoet ? 0.25 : 0.5;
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

// ==================== 4. MODALS: FORMULAS & STATS ====================
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

function renderFormulasModal(subKey = null) {
  if (subKey) activeFormulaModalSub = subKey;
  else if (currentView === 'hub') activeFormulaModalSub = hubSubject;
  else if (currentView === 'quiz' && quizState.exam) {
    activeFormulaModalSub = quizState.exam.subject.includes('Hóa') ? 'hoa'
      : quizState.exam.subject.includes('Vật lí') ? 'vat-li'
      : quizState.exam.subject.includes('Tiếng Anh') ? 'anh' : 'toan';
  }
  document.querySelectorAll('#formulaModalTabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.fsub === activeFormulaModalSub);
  });
  const map = { toan: window.MATH_FORMULAS, 'vat-li': window.PHYSICS_FORMULAS, hoa: window.CHEM_FORMULAS, anh: window.ENGLISH_FORMULAS };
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
            <div><strong>${h.title}</strong><div style="font-size:11.5px;color:var(--text-muted);">${h.subject || 'Lớp 12'} • ${new Date(h.date).toLocaleString('vi-VN')}</div></div>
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
document.querySelectorAll('#navSubjects .nav-sub-btn').forEach(b => b.addEventListener('click', () => {
  const nav = b.dataset.nav;
  if (nav === 'portal') showPortal();
  else jumpToSubject(nav, 'lop-12', 'gk1');
}));
document.getElementById('btnNavBack').addEventListener('click', () => {
  renderHub();
  setView('hub');
});
document.getElementById('portalSearch').addEventListener('input', e => renderPortal(e.target.value));

// Hub filter & random picker events
document.getElementById('btnRandomExam').addEventListener('click', () => {
  const cfg = getHubConfig();
  const doneMap = Store.getDoneMap();
  const pool = (hubState.cat === 'lop-12' || hubState.cat === 'tot-nghiep' || hubState.cat === 'dac-biet') ? getFilteredHubExams() : cfg.catalog;
  const todo = pool.filter(x => !doneMap[x.id]);
  const pickFrom = todo.length ? todo : (pool.length ? pool : cfg.catalog);
  if (!pickFrom.length) return alert('Mục này chưa có đề để bốc ngẫu nhiên!');
  const chosen = pickFrom[Math.floor(Math.random() * pickFrom.length)];
  openInteractiveExam(cfg.key, chosen.id);
});
document.getElementById('mSearch').addEventListener('input', e => { hubState.search = e.target.value; hubState.page = 1; renderHubCatalogList(); });
document.querySelectorAll('#hubFilterChips .f-chip').forEach(b => b.addEventListener('click', () => {
  hubState.chip = b.dataset.chip;
  hubState.page = 1;
  document.querySelectorAll('#hubFilterChips .f-chip').forEach(x => x.classList.toggle('active', x === b));
  renderHubCatalogList();
}));
document.getElementById('btnAdvFilter').addEventListener('click', () => {
  document.getElementById('advFilterRow').classList.toggle('hidden');
});
document.getElementById('btnResetFilters').addEventListener('click', () => {
  hubState.search = ''; hubState.chip = 'all'; hubState.year = 'all'; hubState.region = 'all'; hubState.province = 'all'; hubState.page = 1;
  document.getElementById('mSearch').value = '';
  document.getElementById('mYear').value = 'all';
  document.getElementById('mRegion').value = 'all';
  document.getElementById('mProvince').value = 'all';
  renderHub();
});
document.querySelectorAll('#viewModeSwitch button').forEach(b => b.addEventListener('click', () => {
  hubState.viewMode = b.dataset.vm;
  localStorage.setItem('ont12_viewmode', hubState.viewMode);
  document.querySelectorAll('#viewModeSwitch button').forEach(x => x.classList.toggle('active', x === b));
  renderHubCatalogList();
}));
document.getElementById('mYear').addEventListener('change', e => { hubState.year = e.target.value; hubState.page = 1; renderHubCatalogList(); });
document.getElementById('mRegion').addEventListener('change', e => { hubState.region = e.target.value; hubState.province = 'all'; hubState.page = 1; renderHub(); });
document.getElementById('mProvince').addEventListener('change', e => { hubState.province = e.target.value; hubState.page = 1; renderHubCatalogList(); });

// Quiz events & keyboard shortcuts
document.querySelectorAll('#modeSwitch button').forEach(b => b.addEventListener('click', () => {
  if (quizState.submitted) return;
  quizState.mode = b.dataset.mode;
  document.querySelectorAll('#modeSwitch button').forEach(x => x.classList.toggle('active', x === b));
  renderQuiz();
}));
document.getElementById('btnShuffle').addEventListener('click', () => {
  const hasGroups = quizState.questions.some(q => q.passageGroup);
  if (hasGroups) {
    // Giữ nguyên cụm câu đi kèm chung bài đọc, chỉ trộn thứ tự các nhóm
    const groups = [];
    const seen = new Map();
    quizState.questions.forEach(q => {
      const gk = q.passageGroup || q.uid;
      if (!seen.has(gk)) { const arr = []; seen.set(gk, arr); groups.push(arr); }
      seen.get(gk).push(q);
    });
    quizState.questions = pickRandom(groups, groups.length).flat();
  } else {
    quizState.questions = pickRandom(quizState.questions, quizState.questions.length);
  }
  quizState.currentIdx = 0;
  renderQuiz();
});
document.getElementById('btnNavSubmit').addEventListener('click', submitQuiz);
document.getElementById('btnSubmitSide').addEventListener('click', submitQuiz);
document.getElementById('btnRestart').addEventListener('click', () => {
  const freshCfg = quizState.exam.getQuestions ? { ...quizState.exam, questions: quizState.exam.getQuestions() } : quizState.exam;
  launchInteractiveQuiz(freshCfg);
});
document.getElementById('btnResetSide').addEventListener('click', () => launchInteractiveQuiz(quizState.exam));
document.getElementById('btnReviewWrong').addEventListener('click', () => {
  const wrongList = quizState.questions.filter(q => {
    if (q.qType === 'mcq') return quizState.answers[q.uid] !== q.answer;
    if (q.qType === 'tf') { const obj = quizState.answers[q.uid] || {}; return q.items.some((it, i) => obj[i] !== it.answer); }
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
    if (q.qType === 'tf') { const obj = quizState.answers[q.uid] || {}; return q.items.some((it, i) => obj[i] !== it.answer); }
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
document.addEventListener('keydown', e => {
  if (currentView !== 'quiz' || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowLeft') goTo(quizState.currentIdx - 1);
  else if (e.key === 'ArrowRight') goTo(quizState.currentIdx + 1);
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
