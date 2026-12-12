// ==================== ÔNTHILỚP12 CLOUD AUTH, AUTO-LOGIN & LIVE LEADERBOARD ====================
window.DuoCloud = (function () {
  const API_BASE = 'https://onthi12-api.phong-xac-suat-online.workers.dev';
  const TOKEN_KEY = 'ont12_auth_token';
  const USER_CACHE_KEY = 'ont12_auth_user';

  let currentUser = null;
  let syncTimer = null;
  let cachedBoards = {};

  try {
    currentUser = JSON.parse(localStorage.getItem(USER_CACHE_KEY) || 'null');
  } catch { currentUser = null; }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function setSession(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
    currentUser = user || null;
    if (user) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_CACHE_KEY);
  }

  function collectLocalPayload(overrideName = null, overrideClass = null) {
    const s = window.DuoState ? window.DuoState.get() : {};
    const streakObj = JSON.parse(localStorage.getItem('ont12_streak') || '{"days":1,"last":""}');
    const doneMap = JSON.parse(localStorage.getItem('ont12_done') || '{}');
    const history = JSON.parse(localStorage.getItem('ont12_history') || '[]');
    const bookmarks = JSON.parse(localStorage.getItem('ont12_bookmarks') || '{}');
    const lessonsDone = Object.keys(s.completedNodes || {}).length;
    const examsDone = Object.keys(doneMap).length;
    const bundle = { duo: s, history: history.slice(0, 80), done: doneMap, bookmarks, streak: streakObj };
    return {
      displayName: overrideName || (currentUser?.displayName) || s.displayName || 'Học sinh 12',
      className: overrideClass || (currentUser?.className) || 'Lớp 12',
      xp: s.xp || 0,
      weeklyXp: s.weeklyXp || 0,
      weekKey: s.weekKey || '',
      streak: Math.max(1, streakObj.days || 1),
      correctTotal: (s.daily?.correct || 0) + lessonsDone * 10,
      lessonsDone,
      examsDone,
      gems: s.gems || 500,
      equippedAcc: s.equippedAcc || [],
      stateJson: JSON.stringify(bundle)
    };
  }

  function applyCloudBundle(stateJson, user) {
    if (!stateJson || stateJson === '{}') return;
    try {
      const parsed = JSON.parse(stateJson);
      if (parsed && parsed.duo && window.DuoState) {
        const local = window.DuoState.get();
        // Keep whichever has higher XP when auto-syncing, or full overwrite on explicit login
        if ((parsed.duo.xp || 0) >= (local.xp || 0)) {
          parsed.duo.displayName = user?.displayName || parsed.duo.displayName;
          window.DuoState.save(parsed.duo);
          if (parsed.history) localStorage.setItem('ont12_history', JSON.stringify(parsed.history));
          if (parsed.done) localStorage.setItem('ont12_done', JSON.stringify(parsed.done));
          if (parsed.bookmarks) localStorage.setItem('ont12_bookmarks', JSON.stringify(parsed.bookmarks));
          if (parsed.streak) localStorage.setItem('ont12_streak', JSON.stringify(parsed.streak));
        }
      }
    } catch {}
  }

  async function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    const tok = getToken();
    if (tok) headers['Authorization'] = `Bearer ${tok}`;
    const resp = await fetch(API_BASE + path, { ...opts, headers });
    const data = await resp.json().catch(() => ({ ok: false, error: 'Lỗi đọc phản hồi máy chủ.' }));
    return { status: resp.status, data };
  }

  return {
    API_BASE,
    isLoggedIn: () => !!getToken() && !!currentUser,
    getUser: () => currentUser,

    async autoLogin() {
      const tok = getToken();
      if (!tok) return null;
      try {
        const { status, data } = await api('/api/me', { method: 'GET' });
        if (data.ok && data.user) {
          setSession(tok, data.user);
          applyCloudBundle(data.stateJson, data.user);
          // Sync displayName into DuoState
          if (window.DuoState) {
            const s = window.DuoState.get();
            s.displayName = data.user.displayName;
            window.DuoState.save(s);
          }
          return data.user;
        }
        if (status === 401) setSession('', null);
      } catch {
        // Offline: keep cached user so UI stays logged in gracefully
      }
      return currentUser;
    },

    async register({ username, password, displayName, className }) {
      const payload = collectLocalPayload(displayName, className);
      const { data } = await api('/api/register', {
        method: 'POST',
        body: JSON.stringify({ ...payload, username, password })
      });
      if (data.ok && data.token && data.user) {
        setSession(data.token, data.user);
        if (window.DuoState) {
          const s = window.DuoState.get();
          s.displayName = data.user.displayName;
          window.DuoState.save(s);
        }
      }
      return data;
    },

    async login({ username, password }) {
      const { data } = await api('/api/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      if (data.ok && data.token && data.user) {
        setSession(data.token, data.user);
        // On explicit login, restore cloud progress directly
        if (data.stateJson && data.stateJson !== '{}') {
          try {
            const parsed = JSON.parse(data.stateJson);
            if (parsed.duo && window.DuoState) {
              parsed.duo.displayName = data.user.displayName;
              window.DuoState.save(parsed.duo);
            }
            if (parsed.history) localStorage.setItem('ont12_history', JSON.stringify(parsed.history));
            if (parsed.done) localStorage.setItem('ont12_done', JSON.stringify(parsed.done));
            if (parsed.bookmarks) localStorage.setItem('ont12_bookmarks', JSON.stringify(parsed.bookmarks));
            if (parsed.streak) localStorage.setItem('ont12_streak', JSON.stringify(parsed.streak));
          } catch {}
        }
      }
      return data;
    },

    async logout() {
      try { await api('/api/logout', { method: 'POST' }); } catch {}
      setSession('', null);
      return true;
    },

    syncNow(delayMs = 500) {
      if (!getToken()) return;
      clearTimeout(syncTimer);
      syncTimer = setTimeout(async () => {
        try {
          const payload = collectLocalPayload();
          const { data } = await api('/api/sync', { method: 'POST', body: JSON.stringify(payload) });
          if (data.ok && data.user) setSession(getToken(), data.user);
        } catch {}
      }, delayMs);
    },

    async fetchLeaderboard(sort = 'weekly') {
      try {
        const wk = window.DuoState ? window.DuoState.get().weekKey : '';
        const { data } = await api(`/api/leaderboard?sort=${encodeURIComponent(sort)}&weekKey=${encodeURIComponent(wk)}`, { method: 'GET' });
        if (data.ok) {
          cachedBoards[sort] = data;
          return data;
        }
      } catch {}
      return cachedBoards[sort] || { ok: false, users: [], totalUsers: 0, sort };
    }
  };
})();
