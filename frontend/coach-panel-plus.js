(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_coach_custom_goals_v1';
  var QUICK_HW_KEY = 'adimplan_coach_quick_hw_v1';
  var SESSION_NOTES_KEY = 'adimplan_coach_session_notes_v1';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJsonList(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveJsonList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (_) {}
  }

  function loadGoals() {
    return loadJsonList(STORAGE_KEY);
  }

  function saveGoals(goals) {
    saveJsonList(STORAGE_KEY, goals);
  }

  function loadQuickHw() {
    return loadJsonList(QUICK_HW_KEY);
  }

  function saveQuickHw(items) {
    saveJsonList(QUICK_HW_KEY, items);
  }

  function injectTopbarLinks() {
    var header = document.querySelector('header[data-real-only]');
    if (!header) {
      var logoutBtn = document.querySelector('[data-logout]');
      header = logoutBtn ? logoutBtn.closest('header, div') : null;
    }
    if (!header) return;

    var navRow = header.querySelector('.flex.items-center.gap-3, .flex.flex-wrap.items-center.gap-2');
    var target = navRow || header;

    var links = [
      { href: './program.html', text: 'Program' },
      { href: './optical-reader.html', text: 'Optik Okuyucu' },
      { href: './puan-hesapla.html', text: 'Puan Hesapla' },
      { href: './sinav-hazirla.html', text: 'Sınav Hazırla', id: 'coachQuickExamCreatorLink' },
      { href: './koc-profili.html', text: 'Profilim & Teklifler', id: 'coachQuickProfileLink' }
    ];

    links.forEach(function (item) {
      if (header.querySelector('a[href="' + item.href + '"]')) return;
      var a = document.createElement('a');
      a.href = item.href;
      if (item.id) a.id = item.id;
      a.textContent = item.text;
      a.className = 'inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition whitespace-nowrap';
      target.insertBefore(a, target.firstChild);
    });
  }

  function getPeriodMultiplier(period) {
    if (period === 'Hafta İçi 5 Gün') return 5;
    if (period === '7 Gün Üst Üste') return 7;
    return 1;
  }

  function renderLeaderboard(range) {
    var container = document.getElementById('apCoachLeaderboardList');
    if (!container) return;

    var now = Date.now();
    var cutoffDays = range === 'monthly' ? 30 : 7;
    var cutoffMs = now - cutoffDays * 24 * 60 * 60 * 1000;

    var goals = loadGoals();
    var homeworks = loadQuickHw();
    var scoreMap = {};

    function addScore(name, pts, detailLabel) {
      var clean = String(name || '').trim();
      if (!clean) return;
      var key = clean.toLowerCase();
      if (!scoreMap[key]) {
        scoreMap[key] = { name: clean, points: 0, tasks: 0, lockedCount: 0, details: [] };
      }
      scoreMap[key].points += pts;
      scoreMap[key].tasks += 1;
      if (detailLabel) scoreMap[key].details.push(detailLabel);
    }

    goals.forEach(function (g) {
      var ts = g.createdAt ? Date.parse(g.createdAt) : now;
      if (!isNaN(ts) && ts < cutoffMs) return;
      var pts = Number(g.target) > 0 ? Math.min(200, Math.round(Number(g.target) * 2)) : 40;
      addScore(g.student || 'Öğrenci', pts, 'Hedef');
    });

    homeworks.forEach(function (hw) {
      var ts = hw.createdAt ? Date.parse(hw.createdAt) : now;
      if (!isNaN(ts) && ts < cutoffMs) return;
      var qCount = Number(hw.questions) || 20;
      var mult = getPeriodMultiplier(hw.period);
      var lockBonus = hw.locked ? 25 : 0;
      var pts = qCount * mult + lockBonus;
      addScore(hw.student || 'Öğrenci', pts, qCount + ' soru');
      var key = String(hw.student || '').trim().toLowerCase();
      if (hw.locked && scoreMap[key]) scoreMap[key].lockedCount += 1;
    });

    var rows = Object.keys(scoreMap)
      .map(function (k) { return scoreMap[k]; })
      .sort(function (a, b) { return b.points - a.points; });

    if (!rows.length) {
      container.innerHTML = '<div class="p-4 rounded-xl border border-dashed border-stone-300 bg-[#faf9f6] text-xs text-slate-500 text-center">Seçili dönem için kayıtlı hedef veya paragraf ödevi bulunamadı. Kayıt eklendikçe sıralama otomatik oluşur.</div>';
      return;
    }

    container.innerHTML = rows.map(function (row, idx) {
      var rankBadge = idx === 0
        ? 'bg-[#0d7a5f] text-white'
        : (idx === 1 ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-200 text-slate-700');
      var lockText = row.lockedCount > 0 ? ' • ' + row.lockedCount + ' kilitli hedef' : '';
      return '' +
        '<div class="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-stone-200 bg-[#faf9f6] min-w-0">' +
          '<div class="flex items-center gap-2.5 min-w-0">' +
            '<span class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ' + rankBadge + '">' + (idx + 1) + '</span>' +
            '<div class="min-w-0">' +
              '<div class="text-sm font-semibold text-slate-800 truncate">' + escapeHtml(row.name) + '</div>' +
              '<div class="text-[11px] text-slate-500 truncate">' + row.tasks + ' kayıt' + escapeHtml(lockText) + '</div>' +
            '</div>' +
          '</div>' +
          '<span class="text-xs font-bold text-[#0d7a5f] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0">' + row.points + ' Puan</span>' +
        '</div>';
    }).join('');
  }

  function renderQuickHwList() {
    var listEl = document.getElementById('apQuickHwList');
    if (!listEl) return;
    var items = loadQuickHw();
    if (!items.length) {
      listEl.innerHTML = '<div class="text-xs text-slate-500">Henüz hızlı paragraf ödevi kaydı yok.</div>';
      return;
    }
    listEl.innerHTML = items.slice(0, 6).map(function (hw) {
      var lockBadge = hw.locked
        ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-[#0d7a5f]">Kilitli</span>'
        : '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-stone-200 text-slate-600">Esnek</span>';
      return '' +
        '<div class="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-stone-200 bg-[#faf9f6] min-w-0">' +
          '<div class="min-w-0">' +
            '<div class="text-sm font-semibold text-slate-800 truncate">' + escapeHtml(hw.student) + '</div>' +
            '<div class="text-xs text-slate-500">' + escapeHtml(hw.questions) + ' Soru • ' + escapeHtml(hw.period) + '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            lockBadge +
            '<button type="button" data-del-hw="' + escapeHtml(hw.id) + '" class="text-xs font-semibold text-rose-600 hover:underline">Sil</button>' +
          '</div>' +
        '</div>';
    }).join('');

    listEl.querySelectorAll('[data-del-hw]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-del-hw');
        var updated = loadQuickHw().filter(function (x) { return x.id !== id; });
        saveQuickHw(updated);
        renderQuickHwList();
        var activeRangeBtn = document.querySelector('#apCoachLeaderboard [data-lb-range].bg-\\[\\#0d7a5f\\]');
        renderLeaderboard(activeRangeBtn ? activeRangeBtn.getAttribute('data-lb-range') : 'weekly');
      });
    });
  }

  function injectQuickHwAndLeaderboard(tracker) {
    if (!tracker || !tracker.parentNode) return;

    if (!document.getElementById('apCoachQuickHw')) {
      var hwCard = document.createElement('section');
      hwCard.id = 'apCoachQuickHw';
      hwCard.className = 'bg-[#faf9f6] rounded-2xl border border-emerald-200 p-4 shadow-sm mt-4 max-w-full overflow-hidden';
      hwCard.innerHTML = '' +
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
          '<h3 class="text-base font-bold text-slate-900">Hızlı Paragraf Ödevi &amp; Hedef Kilidi</h3>' +
          '<span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-[#0d7a5f]">Tek Tıkla Kayıt</span>' +
        '</div>' +
        '<form id="apQuickHwForm" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">' +
          '<input id="apQuickHwStudent" type="text" placeholder="Öğrenci Adı" required class="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm text-slate-800" />' +
          '<select id="apQuickHwCount" class="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm text-slate-800">' +
            '<option value="20">20 Soru</option>' +
            '<option value="30" selected>30 Soru</option>' +
            '<option value="40">40 Soru</option>' +
            '<option value="60">60 Soru</option>' +
          '</select>' +
          '<select id="apQuickHwPeriod" class="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm text-slate-800">' +
            '<option value="Yarın">Yarın</option>' +
            '<option value="Hafta İçi 5 Gün">Hafta İçi 5 Gün</option>' +
            '<option value="7 Gün Üst Üste">7 Gün Üst Üste</option>' +
          '</select>' +
          '<label class="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-medium text-slate-700 cursor-pointer">' +
            '<input id="apQuickHwLock" type="checkbox" class="rounded text-[#0d7a5f]" />' +
            '<span>Hedefi Kilitle</span>' +
          '</label>' +
          '<div class="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-2">' +
            '<button type="submit" class="px-4 py-2 rounded-xl bg-[#0d7a5f] hover:bg-[#095c47] text-white text-xs font-bold transition">Ödevi &amp; Hedefi Kaydet</button>' +
            '<span id="apQuickHwMsg" class="text-xs font-semibold text-[#0d7a5f]"></span>' +
          '</div>' +
        '</form>' +
        '<div id="apQuickHwList" class="mt-3 space-y-2"></div>';

      tracker.insertAdjacentElement('afterend', hwCard);

      var hwForm = document.getElementById('apQuickHwForm');
      if (hwForm) {
        hwForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var stEl = document.getElementById('apQuickHwStudent');
          var cntEl = document.getElementById('apQuickHwCount');
          var perEl = document.getElementById('apQuickHwPeriod');
          var lockEl = document.getElementById('apQuickHwLock');
          var msgEl = document.getElementById('apQuickHwMsg');
          var student = stEl ? stEl.value.trim() : '';
          if (!student) return;

          var items = loadQuickHw();
          items.unshift({
            id: 'qhw_' + Date.now(),
            student: student,
            questions: Number(cntEl ? cntEl.value : 30) || 30,
            period: perEl ? perEl.value : 'Yarın',
            locked: !!(lockEl && lockEl.checked),
            createdAt: new Date().toISOString()
          });
          saveQuickHw(items);
          if (stEl) stEl.value = '';
          if (lockEl) lockEl.checked = false;
          if (msgEl) {
            msgEl.textContent = 'Kaydedildi!';
            setTimeout(function () { msgEl.textContent = ''; }, 2000);
          }
          renderQuickHwList();
          var activeRangeBtn = document.querySelector('#apCoachLeaderboard [data-lb-range].bg-\\[\\#0d7a5f\\]');
          renderLeaderboard(activeRangeBtn ? activeRangeBtn.getAttribute('data-lb-range') : 'weekly');
        });
      }
      renderQuickHwList();
    }

    if (!document.getElementById('apCoachLeaderboard')) {
      var lbCard = document.createElement('section');
      lbCard.id = 'apCoachLeaderboard';
      lbCard.className = 'bg-[#faf9f6] rounded-2xl border border-emerald-200 p-4 shadow-sm mt-4 max-w-full overflow-hidden';
      lbCard.innerHTML = '' +
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
          '<h3 class="text-base font-bold text-slate-900">Puan Sıralaması / Liderlik Tablosu</h3>' +
          '<div class="inline-flex rounded-xl border border-stone-300 bg-white p-0.5 gap-1">' +
            '<button type="button" data-lb-range="weekly" class="px-3 py-1 rounded-lg text-xs font-bold bg-[#0d7a5f] text-white">Haftalık</button>' +
            '<button type="button" data-lb-range="monthly" class="px-3 py-1 rounded-lg text-xs font-bold text-slate-600">Aylık</button>' +
          '</div>' +
        '</div>' +
        '<div id="apCoachLeaderboardList" class="space-y-2"></div>';

      var anchor = document.getElementById('apCoachQuickHw') || tracker;
      anchor.insertAdjacentElement('afterend', lbCard);

      var rangeButtons = lbCard.querySelectorAll('[data-lb-range]');
      rangeButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var range = btn.getAttribute('data-lb-range') || 'weekly';
          rangeButtons.forEach(function (b) {
            var active = b === btn;
            b.className = active
              ? 'px-3 py-1 rounded-lg text-xs font-bold bg-[#0d7a5f] text-white'
              : 'px-3 py-1 rounded-lg text-xs font-bold text-slate-600';
          });
          renderLeaderboard(range);
        });
      });

      renderLeaderboard('weekly');
    }
  }

  function injectGoalTracker() {
    var existing = document.getElementById('apCoachGoalTracker');
    if (existing) {
      injectQuickHwAndLeaderboard(existing);
      return;
    }

    var main = document.querySelector('main') || document.body;
    var section = document.createElement('section');
    section.id = 'apCoachGoalTracker';
    section.className = 'bg-white rounded-2xl border border-slate-200 p-4 shadow-sm mt-4 max-w-full overflow-hidden';
    section.innerHTML = '' +
      '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
        '<h3 class="text-base font-bold text-slate-900">Koç Hedef Takipçisi</h3>' +
        '<span class="text-xs text-slate-500">Yerel Kayıt</span>' +
      '</div>' +
      '<form id="apCoachGoalForm" class="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">' +
        '<input id="apGoalStudent" type="text" placeholder="Öğrenci adı" required class="w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
        '<input id="apGoalTitle" type="text" placeholder="Hedef (ör. Haftalık 150 soru)" required class="w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
        '<div class="flex gap-2">' +
          '<input id="apGoalTarget" type="number" min="1" placeholder="Hedef sayı" class="w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-sm" />' +
          '<button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap">Ekle</button>' +
        '</div>' +
      '</form>' +
      '<div id="apCoachGoalList" class="space-y-2"></div>';

    main.appendChild(section);

    function renderGoals() {
      var listEl = document.getElementById('apCoachGoalList');
      if (!listEl) return;
      var goals = loadGoals();
      if (!goals.length) {
        listEl.innerHTML = '<div class="text-xs text-slate-500">Henüz eklenmiş hedef yok.</div>';
        return;
      }
      listEl.innerHTML = goals.map(function (g) {
        return '' +
          '<div class="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 min-w-0">' +
            '<div class="min-w-0">' +
              '<div class="text-sm font-semibold text-slate-800 truncate">' + escapeHtml(g.student) + '</div>' +
              '<div class="text-xs text-slate-600 truncate">' + escapeHtml(g.title) + (g.target ? ' (' + escapeHtml(g.target) + ')' : '') + '</div>' +
            '</div>' +
            '<button type="button" data-del-goal="' + escapeHtml(g.id) + '" class="text-xs font-semibold text-rose-600 hover:underline shrink-0">Sil</button>' +
          '</div>';
      }).join('');

      listEl.querySelectorAll('[data-del-goal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-goal');
          saveGoals(loadGoals().filter(function (x) { return x.id !== id; }));
          renderGoals();
          var activeRangeBtn = document.querySelector('#apCoachLeaderboard [data-lb-range].bg-\\[\\#0d7a5f\\]');
          renderLeaderboard(activeRangeBtn ? activeRangeBtn.getAttribute('data-lb-range') : 'weekly');
        });
      });
    }

    var form = document.getElementById('apCoachGoalForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var st = document.getElementById('apGoalStudent');
        var ti = document.getElementById('apGoalTitle');
        var tg = document.getElementById('apGoalTarget');
        var student = st ? st.value.trim() : '';
        var title = ti ? ti.value.trim() : '';
        if (!student || !title) return;
        var goals = loadGoals();
        goals.unshift({
          id: 'goal_' + Date.now(),
          student: student,
          title: title,
          target: tg && tg.value ? Number(tg.value) : 0,
          createdAt: new Date().toISOString()
        });
        saveGoals(goals);
        if (st) st.value = '';
        if (ti) ti.value = '';
        if (tg) tg.value = '';
        renderGoals();
        var activeRangeBtn = document.querySelector('#apCoachLeaderboard [data-lb-range].bg-\\[\\#0d7a5f\\]');
        renderLeaderboard(activeRangeBtn ? activeRangeBtn.getAttribute('data-lb-range') : 'weekly');
      });
    }

    renderGoals();
    injectQuickHwAndLeaderboard(section);
  }

  function loadSessionNotes() {
    return loadJsonList(SESSION_NOTES_KEY);
  }

  function saveSessionNotes(items) {
    saveJsonList(SESSION_NOTES_KEY, items);
  }

  function buildParentSummaryText(note) {
    var lines = [
      'Sayın Veli, ' + note.student + ' ile ' + (note.sessionDate || '-') + ' tarihli koçluk görüşmesi özeti:',
      '',
      'Görüşme Özeti: ' + (note.summary || '-'),
      'Verilen Sözler / Aksiyonlar: ' + (note.actions || '-'),
      'Sonraki Görüşme: ' + (note.nextDate || 'Planlanacak')
    ];
    return lines.join('\n');
  }

  function injectCoachSessionNotes() {
    if (document.getElementById('apCoachSessionNotes')) return;
    var anchor =
      document.getElementById('apCoachLeaderboard') ||
      document.getElementById('apCoachGoalTracker') ||
      document.querySelector('main');
    if (!anchor || !anchor.parentNode) return;

    var card = document.createElement('section');
    card.id = 'apCoachSessionNotes';
    card.className =
      'mt-6 max-w-full overflow-hidden rounded-2xl border border-[#e6dfd3] bg-[#fbf9f5] p-4 sm:p-5 shadow-sm';

    var header = document.createElement('div');
    header.className = 'mb-4 flex flex-wrap items-center justify-between gap-2';

    var titleWrap = document.createElement('div');
    titleWrap.className = 'min-w-0';

    var title = document.createElement('h3');
    title.className = 'text-base sm:text-lg font-extrabold text-slate-900 break-words';
    title.textContent = 'Koç Görüşme Tutanağı & Veli Özet Şablonu';

    var subtitle = document.createElement('p');
    subtitle.className = 'mt-0.5 text-xs text-slate-600 break-words';
    subtitle.textContent =
      'Görüşme notlarını kaydedin, veli özetini tek tıkla kopyalayın veya WhatsApp ile paylaşın.';

    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var badge = document.createElement('span');
    badge.className =
      'inline-flex shrink-0 items-center rounded-full bg-[#0d7a5f]/10 px-2.5 py-1 text-[11px] font-bold text-[#0d7a5f]';
    badge.textContent = 'Veli Özet Şablonu';

    header.appendChild(titleWrap);
    header.appendChild(badge);
    card.appendChild(header);

    var form = document.createElement('form');
    form.className = 'grid grid-cols-1 gap-3 sm:grid-cols-2';

    function makeField(labelText, inputEl, fullWidth) {
      var wrap = document.createElement('div');
      wrap.className = fullWidth ? 'min-w-0 sm:col-span-2' : 'min-w-0';
      var lbl = document.createElement('label');
      lbl.className = 'mb-1 block text-xs font-semibold text-slate-700';
      lbl.textContent = labelText;
      wrap.appendChild(lbl);
      wrap.appendChild(inputEl);
      return wrap;
    }

    var inputCls =
      'w-full min-w-0 rounded-xl border border-[#dfd6c7] bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0d7a5f] focus:outline-none';

    var studentInput = document.createElement('input');
    studentInput.type = 'text';
    studentInput.placeholder = 'Örn. Zeynep Kaya';
    studentInput.required = true;
    studentInput.className = inputCls;

    var dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = new Date().toISOString().slice(0, 10);
    dateInput.className = inputCls;

    var summaryInput = document.createElement('textarea');
    summaryInput.rows = 2;
    summaryInput.placeholder = 'Haftalık deneme analizi, odak ve motivasyon değerlendirmesi...';
    summaryInput.required = true;
    summaryInput.className = inputCls;

    var actionsInput = document.createElement('textarea');
    actionsInput.rows = 2;
    actionsInput.placeholder = 'Günde 20 paragraf, TYT Mat eksikleri tekrar edilecek...';
    actionsInput.className = inputCls;

    var nextDateInput = document.createElement('input');
    nextDateInput.type = 'date';
    nextDateInput.className = inputCls;

    var submitWrap = document.createElement('div');
    submitWrap.className = 'flex items-end min-w-0';
    var saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className =
      'w-full rounded-xl bg-[#0d7a5f] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0a634d]';
    saveBtn.textContent = 'Tutanağı Kaydet';
    submitWrap.appendChild(saveBtn);

    form.appendChild(makeField('Öğrenci Adı', studentInput, false));
    form.appendChild(makeField('Görüşme Tarihi', dateInput, false));
    form.appendChild(makeField('Görüşme Özeti', summaryInput, true));
    form.appendChild(makeField('Verilen Sözler / Aksiyon Maddeleri', actionsInput, true));
    form.appendChild(makeField('Sonraki Görüşme Tarihi', nextDateInput, false));
    form.appendChild(submitWrap);

    card.appendChild(form);

    var listWrap = document.createElement('div');
    listWrap.className = 'mt-4 space-y-3';
    card.appendChild(listWrap);

    function renderNotes() {
      while (listWrap.firstChild) {
        listWrap.removeChild(listWrap.firstChild);
      }
      var notes = loadSessionNotes();
      if (!notes.length) {
        var empty = document.createElement('p');
        empty.className =
          'rounded-xl border border-dashed border-[#dfd6c7] bg-white/70 p-3 text-center text-xs text-slate-500';
        empty.textContent = 'Henüz kaydedilmiş görüşme tutanağı yok.';
        listWrap.appendChild(empty);
        return;
      }

      notes.forEach(function (note) {
        var item = document.createElement('article');
        item.className =
          'max-w-full overflow-hidden rounded-xl border border-[#e6dfd3] bg-white p-3.5 shadow-xs';

        var top = document.createElement('div');
        top.className = 'flex flex-wrap items-center justify-between gap-2';

        var who = document.createElement('div');
        who.className = 'text-sm font-bold text-slate-900 break-words';
        who.textContent = note.student;

        var when = document.createElement('span');
        when.className =
          'rounded-full bg-[#fbf9f5] border border-[#e6dfd3] px-2 py-0.5 text-[11px] font-semibold text-[#0d7a5f]';
        when.textContent = note.sessionDate || '-';

        top.appendChild(who);
        top.appendChild(when);
        item.appendChild(top);

        var sumP = document.createElement('p');
        sumP.className = 'mt-2 text-xs text-slate-700 whitespace-pre-line break-words';
        sumP.textContent = 'Özet: ' + (note.summary || '-');
        item.appendChild(sumP);

        if (note.actions) {
          var actP = document.createElement('p');
          actP.className = 'mt-1 text-xs text-slate-700 whitespace-pre-line break-words';
          actP.textContent = 'Aksiyonlar: ' + note.actions;
          item.appendChild(actP);
        }

        if (note.nextDate) {
          var nextP = document.createElement('p');
          nextP.className = 'mt-1 text-[11px] font-medium text-slate-500';
          nextP.textContent = 'Sonraki Görüşme: ' + note.nextDate;
          item.appendChild(nextP);
        }

        var btnRow = document.createElement('div');
        btnRow.className = 'mt-3 flex flex-wrap items-center gap-2';

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className =
          'rounded-lg border border-[#0d7a5f] bg-[#0d7a5f]/5 px-2.5 py-1.5 text-xs font-semibold text-[#0d7a5f] hover:bg-[#0d7a5f]/10';
        copyBtn.textContent = 'Veli Özetini Kopyala';
        copyBtn.addEventListener('click', function () {
          var msg = buildParentSummaryText(note);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(msg).then(function () {
              copyBtn.textContent = 'Kopyalandı!';
              setTimeout(function () {
                copyBtn.textContent = 'Veli Özetini Kopyala';
              }, 1500);
            });
          }
        });

        var waLink = document.createElement('a');
        waLink.href = 'https://wa.me/?text=' + encodeURIComponent(buildParentSummaryText(note));
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.className =
          'inline-flex items-center rounded-lg bg-[#0d7a5f] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0a634d]';
        waLink.textContent = 'WhatsApp ile Gönder';

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className =
          'rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100';
        delBtn.textContent = 'Sil';
        delBtn.addEventListener('click', function () {
          var next = loadSessionNotes().filter(function (x) {
            return x.id !== note.id;
          });
          saveSessionNotes(next);
          renderNotes();
        });

        btnRow.appendChild(copyBtn);
        btnRow.appendChild(waLink);
        btnRow.appendChild(delBtn);
        item.appendChild(btnRow);
        listWrap.appendChild(item);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var student = studentInput.value.trim();
      var summary = summaryInput.value.trim();
      if (!student || !summary) return;
      var notes = loadSessionNotes();
      notes.unshift({
        id: 'sn_' + Date.now(),
        student: student,
        sessionDate: dateInput.value || '',
        summary: summary,
        actions: actionsInput.value.trim(),
        nextDate: nextDateInput.value || ''
      });
      saveSessionNotes(notes);
      studentInput.value = '';
      summaryInput.value = '';
      actionsInput.value = '';
      nextDateInput.value = '';
      renderNotes();
    });

    renderNotes();

    if (anchor.id === 'apCoachLeaderboard' || anchor.id === 'apCoachGoalTracker') {
      anchor.insertAdjacentElement('afterend', card);
    } else {
      anchor.appendChild(card);
    }
  }

  function init() {
    injectTopbarLinks();
    injectGoalTracker();
    injectCoachSessionNotes();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
