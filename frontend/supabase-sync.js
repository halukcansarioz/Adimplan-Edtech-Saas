(function (global) {
  'use strict';

  // Gönderilemeyen kayıtlar sayfa yenilense de kaybolmasın diye tarayıcıda bekler.
  // Her kayıt sahibinin hesabıyla etiketlenir; başka hesapla gönderilmez.
  const QUEUE_KEY = 'adimplan_sync_queue';
  let client = null;
  let flushing = Promise.resolve();

  function isOnline() {
    return typeof navigator === 'undefined' || navigator.onLine !== false;
  }

  function getSupabaseClient() {
    const cfg = global.ADIMPLAN_CONFIG;
    if (!client && global.supabase && cfg && cfg.supabaseUrl && cfg.supabaseAnonKey) {
      client = global.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    }
    return client;
  }

  function isDemo() {
    return global.localStorage.getItem('ivme_demo') === 'true';
  }

  async function currentUserId() {
    const sb = getSupabaseClient();
    if (!sb) return null;
    try {
      const res = await sb.auth.getSession();
      const session = res && res.data && res.data.session;
      return session && session.user ? session.user.id : null;
    } catch (_err) {
      return null;
    }
  }

  function readQueue() {
    try {
      const list = JSON.parse(global.localStorage.getItem(QUEUE_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (_err) {
      return [];
    }
  }

  function writeQueue(list) {
    global.localStorage.setItem(QUEUE_KEY, JSON.stringify(list));
  }

  async function sendQueue() {
    const owner = isDemo() ? null : await currentUserId();
    const mine = function () {
      return readQueue().filter(function (e) { return e.owner === owner; });
    };
    if (!owner) return { flushed: 0, remaining: 0, reason: 'no_session' };
    if (!mine().length) return { flushed: 0, remaining: 0 };
    if (!isOnline()) return { flushed: 0, remaining: mine().length, reason: 'offline' };

    let flushed = 0;
    let reason;
    try {
      const sb = getSupabaseClient();
      const found = await sb.from('memberships').select('tenant_id')
        .eq('user_id', owner).eq('role', 'student').limit(1);
      if (found.error) throw found.error;
      if (!found.data.length) {
        return { flushed: 0, remaining: mine().length, reason: 'not_student' };
      }
      const identity = { tenant_id: found.data[0].tenant_id, student_id: owner };
      for (const entry of mine()) {
        const res = await sb.from(entry.table).insert(Object.assign({}, entry.row, identity));
        // 23505: kayıt daha önce ulaşmış.
        if (res.error && res.error.code !== '23505') {
          reason = 'error';
          continue;
        }
        writeQueue(readQueue().filter(function (e) { return e.row.id !== entry.row.id; }));
        flushed += 1;
      }
    } catch (_err) {
      reason = 'error';
    }
    return { flushed: flushed, remaining: mine().length, reason: reason };
  }

  function flushQueue() {
    flushing = flushing.then(sendQueue, sendQueue);
    return flushing;
  }

  async function save(table, row) {
    if (isDemo()) return { ok: false, reason: 'demo' };
    const owner = await currentUserId();
    if (!owner) return { ok: false, reason: 'no_session' };
    row.id = global.crypto.randomUUID();
    try {
      writeQueue(readQueue().concat({ owner: owner, table: table, row: row }));
    } catch (_err) {
      return { ok: false, reason: 'storage' };
    }
    const result = await flushQueue();
    const waiting = readQueue().some(function (e) { return e.row.id === row.id; });
    return { ok: true, queued: waiting, reason: waiting ? result.reason : undefined };
  }

  function count(value) {
    return Math.min(1000, Math.max(0, Math.floor(Number(value) || 0)));
  }

  function logPomodoro(session) {
    const minutes = Math.min(600, Math.max(1, Math.floor(Number(session.duration_minutes) || 0)));
    const ended = new Date();
    return save('pomodoro_sessions', {
      duration_minutes: minutes,
      started_at: new Date(ended.getTime() - minutes * 60000).toISOString(),
      ended_at: ended.toISOString()
    });
  }

  function logQuestions(entry) {
    const correct = count(entry.correct_count);
    const wrong = count(entry.wrong_count);
    const now = new Date();
    const pad = function (n) { return String(n).padStart(2, '0'); };
    return save('daily_question_logs', {
      log_date: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()),
      subject: String(entry.subject || '').trim().slice(0, 80) || 'Genel',
      correct_count: correct,
      wrong_count: wrong,
      blank_count: count(entry.blank_count),
      net_score: correct - wrong * 0.25,
      created_at: now.toISOString()
    });
  }

  function sanitizeApiBase(rawBase) {
    if (typeof rawBase !== 'string') return null;
    const trimmed = rawBase.trim().replace(/\/+$/, '');
    if (!trimmed) return null;
    if (trimmed.startsWith('/')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin + parsed.pathname.replace(/\/+$/, '');
      }
    } catch (_err) {
      return null;
    }
    return null;
  }

  async function postJson(path, body, fallbackFn) {
    const base = sanitizeApiBase(global.__adimplanApiBase);
    if (!base || !isOnline() || typeof fetch !== 'function') {
      return fallbackFn(body);
    }
    try {
      const response = await fetch(base + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {})
      });
      if (!response.ok) {
        return fallbackFn(body);
      }
      const data = await response.json();
      return Object.assign({ ok: true, fallback: false }, data);
    } catch (_err) {
      return fallbackFn(body);
    }
  }

  function fallbackSuggestPlan(input) {
    const data = input && typeof input === 'object' ? input : {};
    const subject = typeof data.subject === 'string' && data.subject.trim() ? data.subject.trim() : 'Matematik';
    const dailyMinutes = Number(data.daily_minutes) > 0 ? Number(data.daily_minutes) : 90;
    return {
      ok: true,
      fallback: true,
      plan: [
        { day: 'Pazartesi', subject: subject, task: 'Konu tekrar + 20 soru', minutes: dailyMinutes },
        { day: 'Çarşamba', subject: subject, task: 'Deneme analizi + eksik kapatma', minutes: dailyMinutes },
        { day: 'Cuma', subject: subject, task: 'Zamanlı karma test', minutes: dailyMinutes }
      ]
    };
  }

  function fallbackWeeklyParentReport(input) {
    const data = input && typeof input === 'object' ? input : {};
    const totalQuestions = Number(data.total_questions) || 0;
    const totalPomodoro = Number(data.total_pomodoro_minutes) || 0;
    return {
      ok: true,
      fallback: true,
      week_start: data.week_start || new Date().toISOString().slice(0, 10),
      total_questions: totalQuestions,
      total_pomodoro_minutes: totalPomodoro,
      summary: 'Haftalık özet: ' + totalQuestions + ' soru, ' + totalPomodoro + ' dakika odaklanma kaydedildi.'
    };
  }

  function fallbackSessionLedger(input) {
    const data = input && typeof input === 'object' ? input : {};
    const delta = Number(data.delta_sessions) || 0;
    return {
      ok: true,
      fallback: true,
      delta_sessions: delta,
      reason: typeof data.reason === 'string' ? data.reason : 'offline_record',
      recorded_at: new Date().toISOString()
    };
  }

  global.AdimplanSync = Object.freeze({
    logPomodoro: logPomodoro,
    logQuestions: logQuestions,
    flushQueue: flushQueue,
    getPendingQueue: readQueue
  });

  if (global.addEventListener) {
    global.addEventListener('online', flushQueue);
    flushQueue();
  }

  global.AdimplanAPI = Object.freeze({
    suggestPlan: function (payload) {
      return postJson('/api/v1/ai/suggest-plan', payload, fallbackSuggestPlan);
    },
    getWeeklyParentReport: function (payload) {
      return postJson('/api/v1/reports/weekly-parent', payload, fallbackWeeklyParentReport);
    },
    recordSessionLedger: function (payload) {
      return postJson('/api/v1/sessions/ledger', payload, fallbackSessionLedger);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
