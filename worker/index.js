// ==================== ÔNTHILỚP12 CLOUDFLARE WORKER API (D1 SQLite) ====================
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 ngày tự động đăng nhập

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function jsonResp(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request) }
  });
}

function toHex(buf) {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return arr;
}

async function hashPassword(password, saltHex = null) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return `${toHex(salt)}:${toHex(bits)}`;
}

async function verifyPassword(password, stored) {
  const [saltHex, expectedHex] = String(stored || '').split(':');
  if (!saltHex || !expectedHex) return false;
  const computed = await hashPassword(password, saltHex);
  const actualHex = computed.split(':')[1] || '';
  if (actualHex.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < actualHex.length; i++) diff |= actualHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  return diff === 0;
}

function randomToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

function currentWeekKey() {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const wk = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${wk}`;
}

function publicUser(u) {
  let acc = [];
  try { acc = JSON.parse(u.equipped_acc || '[]'); } catch {}
  return {
    id: u.id,
    username: u.username,
    displayName: u.display_name,
    className: u.class_name || 'Lớp 12',
    xp: u.xp || 0,
    weeklyXp: u.weekly_xp || 0,
    weekKey: u.week_key || '',
    streak: u.streak || 1,
    correctTotal: u.correct_total || 0,
    lessonsDone: u.lessons_done || 0,
    examsDone: u.exams_done || 0,
    gems: u.gems || 500,
    equippedAcc: acc,
    updatedAt: u.updated_at
  };
}

async function getAuthedUser(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ? AND s.expires_at > ?`
  ).bind(token, now).first();
  return row ? { user: row, token } : null;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === '/api/health' && request.method === 'GET') {
        return jsonResp(request, { ok: true, service: 'onthi12-api', weekKey: currentWeekKey() });
      }

      if (path === '/api/register' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '');
        const displayName = String(body.displayName || username).trim().slice(0, 32) || username;
        const className = String(body.className || 'Lớp 12').trim().slice(0, 24) || 'Lớp 12';

        if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
          return jsonResp(request, { ok: false, error: 'Tên đăng nhập dài 3–24 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới.' }, 400);
        }
        if (password.length < 4 || password.length > 72) {
          return jsonResp(request, { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' }, 400);
        }

        const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
        if (existing) {
          return jsonResp(request, { ok: false, error: 'Tên đăng nhập này đã có người dùng. Hãy chọn tên khác hoặc chuyển sang Đăng nhập!' }, 409);
        }

        const pwHash = await hashPassword(password);
        const now = Date.now();
        const wk = String(body.weekKey || currentWeekKey());
        const xp = Math.max(0, Math.min(500000, Number(body.xp) || 0));
        const weeklyXp = Math.max(0, Math.min(100000, Number(body.weeklyXp) || 0));
        const streak = Math.max(1, Math.min(1000, Number(body.streak) || 1));
        const correctTotal = Math.max(0, Number(body.correctTotal) || 0);
        const lessonsDone = Math.max(0, Number(body.lessonsDone) || 0);
        const examsDone = Math.max(0, Number(body.examsDone) || 0);
        const gems = Math.max(0, Number(body.gems) || 500);
        const equippedAcc = JSON.stringify(Array.isArray(body.equippedAcc) ? body.equippedAcc.slice(0, 8) : []);
        const stateJson = typeof body.stateJson === 'string' && body.stateJson.length <= 200000 ? body.stateJson : '{}';

        const ins = await env.DB.prepare(
          `INSERT INTO users (username, display_name, class_name, pw_hash, xp, weekly_xp, week_key, streak, correct_total, lessons_done, exams_done, gems, equipped_acc, state_json, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(username, displayName, className, pwHash, xp, weeklyXp, wk, streak, correctTotal, lessonsDone, examsDone, gems, equippedAcc, stateJson, now, now).run();

        const userId = ins.meta.last_row_id;
        const token = randomToken();
        await env.DB.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
          .bind(token, userId, now, now + SESSION_TTL_MS).run();

        const userRow = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
        return jsonResp(request, { ok: true, token, user: publicUser(userRow) }, 201);
      }

      if (path === '/api/login' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!username || !password) {
          return jsonResp(request, { ok: false, error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' }, 400);
        }
        const userRow = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
        if (!userRow || !(await verifyPassword(password, userRow.pw_hash))) {
          return jsonResp(request, { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu!' }, 401);
        }
        const now = Date.now();
        const token = randomToken();
        await env.DB.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
          .bind(token, userRow.id, now, now + SESSION_TTL_MS).run();

        return jsonResp(request, { ok: true, token, user: publicUser(userRow), stateJson: userRow.state_json || '{}' });
      }

      if (path === '/api/me' && request.method === 'GET') {
        const auth = await getAuthedUser(request, env);
        if (!auth) return jsonResp(request, { ok: false, error: 'Phiên đăng nhập đã hết hạn.' }, 401);
        return jsonResp(request, { ok: true, user: publicUser(auth.user), stateJson: auth.user.state_json || '{}' });
      }

      if (path === '/api/logout' && request.method === 'POST') {
        const auth = await getAuthedUser(request, env);
        if (auth) {
          await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(auth.token).run();
        }
        return jsonResp(request, { ok: true });
      }

      if (path === '/api/sync' && request.method === 'POST') {
        const auth = await getAuthedUser(request, env);
        if (!auth) return jsonResp(request, { ok: false, error: 'Chưa đăng nhập.' }, 401);
        const body = await request.json().catch(() => ({}));
        const now = Date.now();
        const displayName = String(body.displayName || auth.user.display_name).trim().slice(0, 32) || auth.user.display_name;
        const className = String(body.className || auth.user.class_name || 'Lớp 12').trim().slice(0, 24);
        const wk = String(body.weekKey || currentWeekKey());
        const xp = Math.max(0, Math.min(500000, Number(body.xp) || 0));
        const weeklyXp = Math.max(0, Math.min(100000, Number(body.weeklyXp) || 0));
        const streak = Math.max(1, Math.min(1000, Number(body.streak) || 1));
        const correctTotal = Math.max(0, Number(body.correctTotal) || 0);
        const lessonsDone = Math.max(0, Number(body.lessonsDone) || 0);
        const examsDone = Math.max(0, Number(body.examsDone) || 0);
        const gems = Math.max(0, Number(body.gems) || 0);
        const equippedAcc = JSON.stringify(Array.isArray(body.equippedAcc) ? body.equippedAcc.slice(0, 8) : []);
        const stateJson = typeof body.stateJson === 'string' && body.stateJson.length <= 200000 ? body.stateJson : (auth.user.state_json || '{}');

        await env.DB.prepare(
          `UPDATE users SET display_name = ?, class_name = ?, xp = ?, weekly_xp = ?, week_key = ?, streak = ?,
           correct_total = ?, lessons_done = ?, exams_done = ?, gems = ?, equipped_acc = ?, state_json = ?, updated_at = ?
           WHERE id = ?`
        ).bind(displayName, className, xp, weeklyXp, wk, streak, correctTotal, lessonsDone, examsDone, gems, equippedAcc, stateJson, now, auth.user.id).run();

        const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(auth.user.id).first();
        return jsonResp(request, { ok: true, user: publicUser(updated) });
      }

      if (path === '/api/leaderboard' && request.method === 'GET') {
        const sort = url.searchParams.get('sort') || 'weekly';
        const wk = url.searchParams.get('weekKey') || currentWeekKey();
        const orderMap = {
          weekly: 'CASE WHEN week_key = ? THEN weekly_xp ELSE 0 END DESC, xp DESC',
          total: 'xp DESC, lessons_done DESC',
          streak: 'streak DESC, xp DESC',
          exams: 'exams_done DESC, xp DESC',
          lessons: 'lessons_done DESC, xp DESC'
        };
        const orderSql = orderMap[sort] || orderMap.weekly;
        const stmt = sort === 'weekly'
          ? env.DB.prepare(`SELECT id, username, display_name, class_name, xp, CASE WHEN week_key = ? THEN weekly_xp ELSE 0 END AS weekly_xp, week_key, streak, correct_total, lessons_done, exams_done, gems, equipped_acc, updated_at FROM users ORDER BY ${orderSql} LIMIT 50`).bind(wk, wk)
          : env.DB.prepare(`SELECT id, username, display_name, class_name, xp, CASE WHEN week_key = ? THEN weekly_xp ELSE 0 END AS weekly_xp, week_key, streak, correct_total, lessons_done, exams_done, gems, equipped_acc, updated_at FROM users ORDER BY ${orderSql} LIMIT 50`).bind(wk);

        const [rowsRes, countRes] = await Promise.all([
          stmt.all(),
          env.DB.prepare('SELECT COUNT(*) AS total FROM users').first()
        ]);
        const users = (rowsRes.results || []).map(publicUser);
        return jsonResp(request, { ok: true, sort, weekKey: wk, totalUsers: countRes?.total || users.length, users });
      }

      return jsonResp(request, { ok: false, error: 'Not Found' }, 404);
    } catch (err) {
      return jsonResp(request, { ok: false, error: 'Lỗi máy chủ: ' + (err?.message || String(err)) }, 500);
    }
  }
};
