// Veritabanındaki gerçek kayıtları gösteren panel bölümlerinin (görev, deneme)
// ortak parçaları. Yetki sunucuda RLS ve sütun izinleriyle sınanır.
(function () {
  'use strict';

  var style = document.createElement('style');
  style.textContent =
    '.live-card{border:1px solid #c7d2fe;border-radius:18px;background:#fff;padding:18px 20px;color:#0f172a;font-size:14px;box-shadow:0 1px 2px rgba(15,23,42,.05)}' +
    '.live-card summary{cursor:pointer;font-weight:800;list-style:none;display:flex;align-items:center;gap:10px;margin:-6px -8px;padding:6px 8px;border-radius:12px;transition:background-color .15s ease}' +
    '.live-card summary::-webkit-details-marker{display:none}' +
    '.live-card summary::before{content:"";flex:0 0 auto;width:8px;height:8px;border-right:2.5px solid #4f46e5;border-bottom:2.5px solid #4f46e5;transform:rotate(-45deg);transition:transform .18s ease;margin:0 4px 0 2px}' +
    '.live-card[open]>summary::before{transform:rotate(45deg)}' +
    '.live-card summary:hover{background:#eef2ff}' +
    '.live-card[open]{border-color:#818cf8;box-shadow:0 14px 30px -20px rgba(79,70,229,.55)}' +
    '@media (prefers-reduced-motion:reduce){.live-card summary,.live-card summary::before{transition:none}}' +
    '.live-card h2{margin:0;font-size:16px;font-weight:800}' +
    '.live-card .lt-muted{color:#475569;font-size:13px;margin:8px 0}' +
    '.live-card .lt-form{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '.live-card .lt-form label,.live-card .lt-filter{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;flex:1 1 160px;min-width:0}' +
    '.live-card input:not([type=checkbox]),.live-card select,.live-card textarea{border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:14px;background:#fff;width:100%;box-sizing:border-box;font-weight:400}' +
    '.live-card button{border:1px solid #cbd5e1;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700;background:#fff;cursor:pointer}' +
    '.live-card button.lt-primary{background:#4f46e5;border-color:#4f46e5;color:#fff;align-self:flex-end}' +
    '.live-card button:disabled{opacity:.5;cursor:default}' +
    '.live-card button.lt-danger{border-color:#e11d48;color:#be123c}' +
    '.live-card button.lt-danger:not(:disabled):hover{background:#fff1f2}' +
    '.live-card ul{list-style:none;margin:8px 0 0;padding:0;max-height:320px;overflow-y:auto}' +
    '.live-card li{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:flex-start;border-top:1px solid #e2e8f0;padding:10px 0}' +
    '.live-card li>div,.live-card li>label{flex:1 1 180px;min-width:0;overflow-wrap:anywhere}' +
    '.live-card li>input:not([type=checkbox]){width:96px;flex:none}' +
    '.live-card label.lt-inline{display:flex;gap:8px;flex-direction:row;align-items:center;flex:1 1 100%;font-size:13px;font-weight:600}' +
    '.live-card label.lt-inline input[type=checkbox]{margin:0}' +
    '.live-card li.lt-done .lt-title{text-decoration:line-through;color:#64748b}' +
    '.live-card .lt-title{font-weight:700}' +
    '.live-card input[type=checkbox]{width:20px;height:20px;margin-top:2px;flex:none}' +
    '.live-card .lt-chart{display:block;width:100%;max-width:440px;height:auto;margin:6px 0}' +
    '.live-card .lt-error{color:#b91c1c}' +
    '.live-card .lt-new{display:inline-block;margin-left:6px;border-radius:999px;background:#4f46e5;color:#fff;font-size:11px;font-weight:700;padding:1px 8px;vertical-align:middle;text-decoration:none}' +
    '#liveNotices:empty{display:none}' +
    '.live-notice{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;border:1px solid #4f46e5;border-radius:16px;background:#eef2ff;color:#1e1b4b;padding:12px 16px;font-size:14px}' +
    '.live-notice a{color:#4338ca;font-weight:700;text-decoration:underline}' +
    '.live-notice button{margin-left:auto;border:1px solid #4f46e5;border-radius:10px;background:#fff;color:#4338ca;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer}';
  document.head.appendChild(style);

  function el(tag, text, className) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function note(parent, text, isError) {
    var p = el('p', text, 'lt-muted' + (isError ? ' lt-error' : ''));
    parent.appendChild(p);
    return p;
  }

  function field(form, text, control) {
    var label = el('label', text);
    label.appendChild(control);
    form.appendChild(label);
    return control;
  }

  function own(text) {
    var error = new Error(text);
    error.own = true;
    return error;
  }

  // Sunucu hata metni gösterilmez; yalnızca anlaşılır Türkçe karşılığı.
  function message(error, feature) {
    if (error && error.own) return error.message;
    if (error && String(error.message || '').indexOf('student_quota_exceeded') > -1) {
      return 'Planınızın öğrenci kontenjanı doldu. Planınızı yükseltin ya da kullanmadığınız bir öğrenciyi arşivleyin.';
    }
    if (error && error.code === '42501') {
      return 'Bu işlem için yetkiniz yok veya ' + feature + ' özelliği henüz etkinleştirilmedi.';
    }
    return 'İşlem tamamlanamadı. Bağlantınızı kontrol edip tekrar deneyin.';
  }

  function unwrap(response) {
    if (response.error) throw response.error;
    return response.data;
  }

  function today() {
    var now = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }

  function trDate(day) {
    return day.split('-').reverse().join('.');
  }

  async function connect(what) {
    if (localStorage.getItem('ivme_demo') === 'true') {
      throw own('Demo modunda ' + what + ' gösterilmez.');
    }
    var sb = window.AdimplanSync && window.AdimplanSync.getClient();
    var session = sb && (await sb.auth.getSession()).data.session;
    if (!session) throw own('Bu bölüm için hesabınızla yeniden giriş yapın.');
    return { sb: sb, userId: session.user.id };
  }

  // Koç veya sahip olunan kurum ve o kurumun öğrencileri.
  async function coachContext(what) {
    var ctx = await connect(what);
    var member = unwrap(await ctx.sb.from('memberships').select('tenant_id')
      .eq('user_id', ctx.userId).in('role', ['owner', 'coach']).limit(1));
    if (!member.length) throw own('Hesabınız bir kuruma koç veya sahip olarak bağlı değil.');
    ctx.tenant = member[0].tenant_id;
    ctx.students = unwrap(await ctx.sb.from('students').select('id,user_id,full_name')
      .eq('tenant_id', ctx.tenant).is('archived_at', null).order('full_name').limit(1000));
    return ctx;
  }

  // Oturumdaki hesabın kendi öğrenci kayıtları. Açıkça süzülür: aynı hesap başka kurumda koç olabilir.
  async function ownRecordIds(ctx) {
    return unwrap(await ctx.sb.from('students').select('id').eq('user_id', ctx.userId))
      .map(function (r) { return r.id; });
  }

  function noStudents(body) {
    note(body, 'Kurumunuzda henüz öğrenci yok.');
    var invite = el('a', 'Öğrenci davet et');
    invite.href = './davet.html';
    invite.style.cssText = 'color:#4f46e5;font-weight:700';
    body.appendChild(invite);
  }

  function start(root, body, render, feature) {
    var loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      try {
        await render();
      } catch (error) {
        body.textContent = '';
        note(body, message(error, feature), !error.own);
      } finally {
        loading = false;
      }
    }
    root.querySelector('[data-live-refresh]').addEventListener('click', load);
    load();
  }

  // ---------- Site içi bildirim ----------
  // Hangi kayıtların görüldüğü yalnızca bu tarayıcıda, hesap başına, kayıt kimliği olarak tutulur.
  var NOTICES = {
    tasks: { label: 'görev', target: '#liveTasks' },
    exams: { label: 'deneme neti', target: '#liveExams' },
    messages: { label: 'mesaj', target: '#liveMessages' }
  };
  var unseen = {};
  var remembered = {};

  function readSeen(key) {
    if (remembered[key]) return remembered[key];
    try {
      var stored = JSON.parse(localStorage.getItem(key));
      return Array.isArray(stored) ? stored : [];
    } catch (error) {
      return [];
    }
  }

  function markSeen(feature, ids) {
    var state = unseen[feature];
    if (!state) return;
    var done = ids.filter(function (id) { return state.ids.indexOf(id) > -1; });
    if (!done.length) return;
    var seen = readSeen(state.key).concat(done).slice(-1000);
    remembered[state.key] = seen;
    try { localStorage.setItem(state.key, JSON.stringify(seen)); } catch (error) { /* yalnızca bu sayfada hatırlanır */ }
    state.ids = state.ids.filter(function (id) { return done.indexOf(id) === -1; });
    done.forEach(function (id) {
      document.querySelectorAll('.lt-new[data-id="' + id + '"]').forEach(function (badge) { badge.remove(); });
    });
    document.querySelectorAll(NOTICES[feature].target + ' option[data-new]').forEach(function (option) {
      if (!state.ids.length) {
        option.textContent = option.value;
        option.removeAttribute('data-new');
      }
    });
    drawNotice();
  }

  function drawNotice() {
    var box = document.getElementById('liveNotices');
    if (!box) return;
    var features = Object.keys(NOTICES).filter(function (f) { return unseen[f] && unseen[f].ids.length; });
    box.textContent = '';
    box.className = features.length ? 'live-notice' : '';
    if (!features.length) return;
    box.appendChild(el('strong', '🔔 Yeni:'));
    features.forEach(function (feature) {
      var link = el('a', unseen[feature].ids.length + ' ' + NOTICES[feature].label);
      link.href = NOTICES[feature].target;
      box.appendChild(link);
    });
    var button = el('button', 'Gördüm');
    button.type = 'button';
    button.addEventListener('click', function () {
      features.forEach(function (feature) { markSeen(feature, unseen[feature].ids); });
    });
    box.appendChild(button);
  }

  // ids: bu hesaba gösterilen ve bildirime konu olan kayıtların kimlikleri.
  function notify(userId, feature, ids) {
    var key = 'adimplan_seen_' + userId + '_' + feature;
    var seen = readSeen(key);
    unseen[feature] = { key: key, ids: ids.filter(function (id) { return seen.indexOf(id) === -1; }) };
    drawNotice();
  }

  function isNew(feature, id) {
    return !!unseen[feature] && unseen[feature].ids.indexOf(id) > -1;
  }

  function newBadge(parent, id) {
    var badge = el('span', 'Yeni', 'lt-new');
    badge.setAttribute('data-id', id);
    parent.appendChild(badge);
  }

  window.AdimplanLive = {
    notify: notify, markSeen: markSeen, isNew: isNew, newBadge: newBadge,
    el: el, note: note, field: field, own: own, message: message, unwrap: unwrap, today: today,
    trDate: trDate, connect: connect, coachContext: coachContext, ownRecordIds: ownRecordIds,
    noStudents: noStudents, start: start
  };
})();
