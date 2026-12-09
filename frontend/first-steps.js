// "İlk adımların" kontrol listesi: gerçek hesapta, yapılan adımları veriden okuyup ilerlemeyi gösterir.
// Tüm adımlar bitince ya da kullanıcı "Gizle" deyince görünmez. Demo hesapta çalışmaz.
(function () {
  'use strict';
  var BOX_ID = 'ap-first-steps';
  var isStudent = /student\.html/i.test(location.pathname);
  var STORE = 'ap_first_steps_hidden_' + (isStudent ? 'student' : 'coach');

  var STEPS = isStudent
    ? [
        { label: 'Koçuna bağlan', href: '#liveTasks', check: function (c) { return has(c, 'students', function (q) { return q; }); } },
        { label: 'İlk görevini tamamla', href: '#liveTasks', check: function (c) { return has(c, 'study_tasks', function (q) { return q.eq('status', 'completed'); }); } },
        { label: 'Deneme netini ekle', href: '#liveExams', check: function (c) { return has(c, 'exam_attempts', function (q) { return q; }); } }
      ]
    : [
        { label: 'İlk öğrencini ekle', href: '#liveStudents', check: function (c) { return has(c, 'students', function (q) { return q; }); } },
        { label: 'İlk görevi ata', href: '#liveTasks', check: function (c) { return has(c, 'study_tasks', function (q) { return q; }); } },
        { label: 'Bir öğrenciyi hesabına bağla (davet)', href: '#liveStudents', check: function (c) { return has(c, 'students', function (q) { return q.not('user_id', 'is', null); }); } }
      ];

  async function has(ctx, table, refine) {
    var res = await refine(ctx.client.from(table).select('id')).limit(1);
    return !res.error && Array.isArray(res.data) && res.data.length > 0;
  }

  function hidden() {
    try {
      return localStorage.getItem(STORE) === '1';
    } catch (_e) {
      return false;
    }
  }

  async function getCtx() {
    try {
      if (localStorage.getItem('ivme_demo') === 'true') return null;
      var client = window.AdimplanSync && window.AdimplanSync.getClient && window.AdimplanSync.getClient();
      if (!client) return null;
      var session = ((await client.auth.getSession()).data || {}).session;
      return session && session.user ? { client: client } : null;
    } catch (_e) {
      return null;
    }
  }

  function render(results) {
    var done = results.filter(Boolean).length;
    var box = document.createElement('section');
    box.id = BOX_ID;
    box.setAttribute('aria-label', 'İlk adımların');
    box.style.cssText =
      'margin:12px auto;max-width:calc(100vw - 32px);padding:14px 16px;box-sizing:border-box;border-radius:14px;background:#ecfdf5;color:#064e3b;border:1px solid #6ee7b7;';
    var head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
    var title = document.createElement('strong');
    title.textContent = 'İlk adımların (' + done + '/' + STEPS.length + ')';
    var hide = document.createElement('button');
    hide.type = 'button';
    hide.textContent = 'Gizle';
    hide.style.cssText = 'min-height:44px;min-width:44px;padding:0 12px;border-radius:10px;border:1px solid #047857;background:#fff;color:#064e3b;font-weight:600;cursor:pointer;';
    hide.addEventListener('click', function () {
      try {
        localStorage.setItem(STORE, '1');
      } catch (_e) {
        // yoksay
      }
      box.remove();
    });
    head.appendChild(title);
    head.appendChild(hide);
    box.appendChild(head);

    var bar = document.createElement('div');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(STEPS.length));
    bar.setAttribute('aria-valuenow', String(done));
    bar.setAttribute('aria-label', 'İlk adımlar ilerlemesi');
    bar.style.cssText = 'height:8px;border-radius:999px;background:#a7f3d0;margin:10px 0;overflow:hidden;';
    var fill = document.createElement('div');
    fill.style.cssText = 'height:100%;background:#047857;width:' + Math.round((done / STEPS.length) * 100) + '%;';
    bar.appendChild(fill);
    box.appendChild(bar);

    var list = document.createElement('ul');
    list.style.cssText = 'list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;';
    STEPS.forEach(function (step, i) {
      var li = document.createElement('li');
      li.setAttribute('data-done', results[i] ? '1' : '0');
      var mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = results[i] ? '✓ ' : '○ ';
      li.appendChild(mark);
      if (results[i]) {
        li.appendChild(document.createTextNode(step.label + ' (tamam)'));
      } else {
        var a = document.createElement('a');
        a.href = step.href;
        a.textContent = step.label;
        a.style.cssText = 'color:#064e3b;font-weight:700;text-decoration:underline;display:inline-block;min-height:24px;';
        li.appendChild(a);
      }
      list.appendChild(li);
    });
    box.appendChild(list);

    var anchor = document.querySelector('#liveNotices, #liveTasks, #liveStudents');
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(box, anchor);
    } else {
      document.body.insertBefore(box, document.body.firstChild);
    }
  }

  async function init() {
    if (document.getElementById(BOX_ID) || hidden()) return;
    var ctx = await getCtx();
    if (!ctx || document.getElementById(BOX_ID)) return;
    try {
      var results = [];
      for (var i = 0; i < STEPS.length; i++) results.push(await STEPS[i].check(ctx));
      if (results.every(Boolean)) return;
      if (document.getElementById(BOX_ID)) return;
      render(results);
    } catch (_e) {
      // Liste yardımcıdır; hata olursa hiç görünmez.
    }
  }

  window.AdimplanFirstSteps = { init: init };
  setTimeout(init, 1200);
})();
