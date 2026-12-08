(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_student_personal_v1';
  var AVATAR_STORAGE_KEY = 'adimplan_student_avatar_v1';
  var POMO_SESSIONS_KEY = 'adimplan_pomo_sessions_v1';
  var LESSONS_13 = [
    { name: 'TYT Türkçe', group: 'TYT', color: '#2563eb' },
    { name: 'TYT Matematik', group: 'TYT', color: '#dc2626' },
    { name: 'TYT Geometri', group: 'TYT', color: '#d97706' },
    { name: 'TYT Fizik', group: 'TYT', color: '#7c3aed' },
    { name: 'TYT Kimya', group: 'TYT', color: '#059669' },
    { name: 'TYT Biyoloji', group: 'TYT', color: '#16a34a' },
    { name: 'TYT Tarih', group: 'TYT', color: '#b45309' },
    { name: 'TYT Coğrafya', group: 'TYT', color: '#0891b2' },
    { name: 'TYT Felsefe', group: 'TYT', color: '#db2777' },
    { name: 'AYT Matematik', group: 'AYT', color: '#4f46e5' },
    { name: 'AYT Fizik', group: 'AYT', color: '#9333ea' },
    { name: 'AYT Kimya', group: 'AYT', color: '#0d9488' },
    { name: 'AYT Biyoloji', group: 'AYT', color: '#65a30d' }
  ];
  var MOOD_OPTIONS = [
    { key: 'cok_kotu', label: 'Çok kötü', emoji: '😫' },
    { key: 'kotu', label: 'Kötü', emoji: '😕' },
    { key: 'idare_eder', label: 'İdare eder', emoji: '😐' },
    { key: 'iyi', label: 'İyi', emoji: '🙂' },
    { key: 'harika', label: 'Harika', emoji: '🤩' }
  ];

  function getLocalDateStr(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function shiftDateStr(dateStr, deltaDays) {
    var parts = dateStr.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + deltaDays);
    return getLocalDateStr(d);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function defaultState() {
    var today = getLocalDateStr();
    var nextYear = new Date().getFullYear() + 1;
    return {
      dailyGoal: 100,
      dailyDone: 0,
      lastStudyDate: today,
      studyHistory: [],
      examName: 'YKS / LGS Hedef Sınavı',
      examDate: nextYear + '-06-20',
      goals: [],
      totalQuestions: 0,
      moods: {}
    };
  }

  function loadState() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          base.dailyGoal = Math.max(10, Number(parsed.dailyGoal) || 100);
          base.dailyDone = Math.max(0, Number(parsed.dailyDone) || 0);
          base.lastStudyDate = typeof parsed.lastStudyDate === 'string' ? parsed.lastStudyDate : base.lastStudyDate;
          base.studyHistory = Array.isArray(parsed.studyHistory) ? parsed.studyHistory.filter(function (x) { return typeof x === 'string'; }) : [];
          base.examName = typeof parsed.examName === 'string' && parsed.examName.trim() ? parsed.examName : base.examName;
          base.examDate = typeof parsed.examDate === 'string' ? parsed.examDate : base.examDate;
          base.goals = Array.isArray(parsed.goals) ? parsed.goals : [];
          base.totalQuestions = Math.max(0, Number(parsed.totalQuestions) || 0);
          base.moods = parsed.moods && typeof parsed.moods === 'object' ? parsed.moods : {};
        }
      }
    } catch (_) {}

    var today = getLocalDateStr();
    if (base.lastStudyDate !== today) {
      base.dailyDone = 0;
      base.lastStudyDate = today;
    }
    return base;
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function computeStreak(history) {
    var set = {};
    for (var i = 0; i < history.length; i++) {
      set[history[i]] = true;
    }
    var today = getLocalDateStr();
    var cursor = set[today] ? today : shiftDateStr(today, -1);
    var streak = 0;
    while (set[cursor]) {
      streak += 1;
      cursor = shiftDateStr(cursor, -1);
    }
    return {
      streak: streak,
      activeToday: Boolean(set[today]),
      historySet: set
    };
  }

  function computeExamCountdown(examDateStr) {
    if (!examDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(examDateStr)) {
      return { label: 'Tarih seçin', tone: 'bg-slate-100 text-slate-600' };
    }
    var todayStr = getLocalDateStr();
    var tParts = todayStr.split('-').map(Number);
    var eParts = examDateStr.split('-').map(Number);
    var tDate = new Date(tParts[0], tParts[1] - 1, tParts[2]);
    var eDate = new Date(eParts[0], eParts[1] - 1, eParts[2]);
    var diffDays = Math.round((eDate.getTime() - tDate.getTime()) / 86400000);
    if (diffDays > 0) {
      return { label: diffDays + ' gün kaldı', tone: 'bg-[#ecfdf5] text-[#0d7a5f]' };
    }
    if (diffDays === 0) {
      return { label: 'Sınav günü bugün!', tone: 'bg-emerald-50 text-emerald-700' };
    }
    return { label: Math.abs(diffDays) + ' gün önceydi', tone: 'bg-amber-50 text-amber-700' };
  }

  function injectTopbarLinks() {
    var h1 = document.querySelector('main h1[data-real-only]');
    var topbar = h1 ? h1.parentElement : null;
    if (!topbar) {
      var logoutBtn = document.querySelector('main [data-logout]');
      topbar = logoutBtn ? logoutBtn.parentElement : null;
    }
    if (!topbar) return;

    var anchorBefore = topbar.querySelector('a[href="./app.html"]') || topbar.querySelector('[data-logout]');
    var links = [
      { href: './program.html', text: 'Program' },
      { href: './puan-hesapla.html', text: 'Puan Hesapla' },
      { href: './deneme-kronometre.html', text: 'Kronometre', id: 'stuQuickTimerLink' },
      { href: './flashcard.html', text: 'Flashcard', id: 'stuQuickFlashcardLink' }
    ];

    links.forEach(function (item) {
      if (topbar.querySelector('a[href="' + item.href + '"]')) return;
      var a = document.createElement('a');
      a.href = item.href;
      if (item.id) a.id = item.id;
      a.setAttribute('data-real-only', '');
      a.className = 'text-xs font-semibold text-[#0d7a5f] hover:underline';
      a.textContent = item.text;
      if (anchorBefore) {
        topbar.insertBefore(a, anchorBefore);
      } else {
        topbar.appendChild(a);
      }
    });
  }

  function ensureCardContainer() {
    var existing = document.getElementById('apStudentPersonalHub');
    if (existing) return existing;
    var main = document.querySelector('main');
    if (!main) return null;

    var section = document.createElement('section');
    section.id = 'apStudentPersonalHub';
    section.className = 'w-full max-w-full overflow-x-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4';

    var firstChild = main.firstElementChild;
    if (firstChild && firstChild.nextElementSibling) {
      main.insertBefore(section, firstChild.nextElementSibling);
    } else {
      main.appendChild(section);
    }
    return section;
  }

  function renderHub(container, state) {
    var pct = Math.min(100, Math.round((state.dailyDone / Math.max(1, state.dailyGoal)) * 100));
    var streakInfo = computeStreak(state.studyHistory);
    var countdown = computeExamCountdown(state.examDate);
    var todayStr = getLocalDateStr();
    var totalQuestions = Math.max(Number(state.totalQuestions) || 0, Number(state.dailyDone) || 0);
    var level = 1 + Math.floor(totalQuestions / 250);
    var todayMood = (state.moods && state.moods[todayStr]) || '';
    var savedAvatar = '';
    try {
      savedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY) || '';
    } catch (e) {}
    var moodHtml = MOOD_OPTIONS.map(function (m) {
      var active = todayMood === m.key;
      var cls = active
        ? 'px-2 py-1 rounded-lg border border-indigo-500 bg-indigo-50 text-indigo-800 text-xs font-bold'
        : 'px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium';
      return '<button type="button" data-action="set-mood" data-mood="' + m.key + '" class="' + cls + '">' + m.emoji + ' ' + escapeHtml(m.label) + '</button>';
    }).join('');
    var avatarImgHtml = savedAvatar
      ? '<img src="' + escapeHtml(savedAvatar) + '" alt="Öğrenci profil fotoğrafı" style="width:44px;height:44px;min-width:44px;flex-shrink:0;" class="w-11 h-11 rounded-full object-cover border border-slate-300">'
      : '<img src="data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 200 200"><rect width="200" height="200" fill="#e2e8f0"/><circle cx="100" cy="78" r="34" fill="#94a3b8"/><path d="M40 176c8-34 32-52 60-52s52 18 60 52" fill="#94a3b8"/></svg>') + '" alt="Öğrenci profil fotoğrafı" style="width:44px;height:44px;min-width:44px;flex-shrink:0;" class="w-11 h-11 rounded-full object-cover border border-slate-300">';
    var avatarHtml =
      '<div class="flex items-center gap-2 shrink-0">' +
      '<button type="button" data-action="pick-avatar" title="Profil fotoğrafı yükle" class="relative rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500">' +
      avatarImgHtml +
      '</button>' +
      '<input type="file" id="apAvatarFileInput" data-field="avatar-file" accept="image/*" class="hidden">' +
      '</div>';

    var weekHtml = '';
    for (var offset = -6; offset <= 0; offset++) {
      var dStr = shiftDateStr(todayStr, offset);
      var dayNum = dStr.slice(8, 10);
      var active = Boolean(streakInfo.historySet[dStr]);
      weekHtml +=
        '<div class="flex flex-col items-center justify-center rounded-lg px-2 py-1 text-[11px] font-semibold border ' +
        (active ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-[#faf9f6] border-slate-200 text-slate-500') +
        '"><span>' + escapeHtml(dayNum) + '</span><span>' + (active ? '✓' : '·') + '</span></div>';
    }

    var goalsHtml = '';
    if (!state.goals.length) {
      goalsHtml = '<li class="text-xs text-slate-600 list-none">Henüz kişisel hedef eklenmedi. Yukarıdan yeni bir hedef ekleyebilirsin.</li>';
    } else {
      goalsHtml = state.goals.map(function (g) {
        return (
          '<li class="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#faf9f6] px-3 py-2 min-w-0">' +
            '<button type="button" data-action="toggle-goal" data-id="' + escapeHtml(g.id) + '" class="flex items-center gap-2 text-left text-xs font-medium min-w-0 flex-1 ' + (g.done ? 'line-through text-slate-400' : 'text-slate-700') + '">' +
              '<span class="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ' + (g.done ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300') + '">' + (g.done ? '✓' : '') + '</span>' +
              '<span class="truncate">' + escapeHtml(g.text) + '</span>' +
            '</button>' +
            '<button type="button" data-action="delete-goal" data-id="' + escapeHtml(g.id) + '" class="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Sil</button>' +
          '</li>'
        );
      }).join('');
    }

    container.innerHTML =
      avatarHtml +
      '<span id="apStudentLevelBadge" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200">SEVİYE ' + level + '</span>' +
      '<div class="flex flex-wrap items-center justify-between gap-2 min-w-0">' +
        '<div class="min-w-0">' +
          '<h2 class="text-base font-bold text-slate-900">Günlük Çalışma &amp; Kişisel Hedefler</h2>' +
          '<p class="text-xs text-slate-500">Soru hedefin, çalışma serin, sınav geri sayımın ve kişisel yapılacakların.</p>' +
        '</div>' +
        '<div class="flex items-center gap-2">' + '<button type="button" id="apStuBreathBtn" class="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-xs font-semibold text-[#0d7a5f] hover:bg-[#d1fae5] border border-[#0d7a5f]/20">1 dk Nefes</button>' + '<span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ' + countdown.tone + '">' + escapeHtml(countdown.label) + '</span>' + '</div>' +
      '</div>' +
      '<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#faf9f6] px-3 py-2 min-w-0">' +
        '<span class="text-xs font-bold text-slate-700">Bugünkü Ruh Halin</span>' +
        '<div class="flex flex-wrap items-center gap-1.5">' + moodHtml + '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-w-0">' +
        '<div class="rounded-xl border border-slate-200 p-3.5 space-y-3 min-w-0">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-xs font-bold text-slate-700">Günlük Soru Hedefi</span>' +
            '<span class="text-xs font-extrabold text-[#0d7a5f]">' + state.dailyDone + ' / ' + state.dailyGoal + ' (' + pct + '%)</span>' +
          '</div>' +
          '<div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">' +
            '<div class="h-full rounded-full bg-[#0d7a5f] transition-all" style="width:' + pct + '%"></div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<button type="button" data-action="add-q" data-amount="10" class="rounded-lg bg-[#0d7a5f] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#095c47]">+10 Soru</button>' +
            '<button type="button" data-action="add-q" data-amount="25" style="background:#ecfdf5;color:#0d7a5f;border:1px solid #a7f3d0;" class="rounded-lg bg-[#ecfdf5] px-3 py-1.5 text-xs font-semibold text-[#0d7a5f] hover:bg-[#d1fae5]">+25 Soru</button>' +
            '<label class="ml-auto flex items-center gap-1 text-[11px] text-slate-600">' +
              '<span>Hedef:</span>' +
              '<input type="number" min="10" max="1000" step="5" data-field="daily-goal" value="' + state.dailyGoal + '" class="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-800" />' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div class="rounded-xl border border-slate-200 p-3.5 space-y-3 min-w-0">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-xs font-bold text-slate-700">Takvim Bazlı Çalışma Serisi</span>' +
            '<span class="text-xs font-extrabold text-emerald-700">' + streakInfo.streak + ' gün seri</span>' +
          '</div>' +
          '<div class="grid grid-cols-7 gap-1">' + weekHtml + '</div>' +
          '<p class="text-[11px] text-slate-500">' + (streakInfo.activeToday ? 'Bugünkü çalışman takvime işlendi.' : 'Bugün +10 veya +25 ekleyerek serini sürdür.') + '</p>' +
        '</div>' +
        '<div class="rounded-xl border border-slate-200 p-3.5 space-y-2.5 min-w-0 md:col-span-2 lg:col-span-1">' +
          '<span class="block text-xs font-bold text-slate-700">Hedef Sınav Geri Sayımı</span>' +
          '<input type="text" data-field="exam-name" value="' + escapeHtml(state.examName) + '" placeholder="Sınav adı" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800" />' +
          '<input type="date" data-field="exam-date" value="' + escapeHtml(state.examDate) + '" class="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800" />' +
        '</div>' +
      '</div>' +
      '<div class="rounded-xl border border-slate-200 p-3.5 space-y-3 min-w-0">' +
        '<form data-form="add-goal" class="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">' +
          '<input type="text" data-field="new-goal" placeholder="Kişisel hedef ekle (örn: 2 TYT Matematik denemesi)" class="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800" />' +
          '<button type="submit" class="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">Hedef Ekle</button>' +
        '</form>' +
        '<ul class="space-y-2 min-w-0">' + goalsHtml + '</ul>' +
      '</div>';
    var breathBtn = document.getElementById('apStuBreathBtn'); if (breathBtn) breathBtn.addEventListener('click', openBreathModal);
  }

  function openBreathModal() {
  var existing = document.getElementById('apBreathModal');
  if (existing) { if (existing._apTimer) clearInterval(existing._apTimer); existing.remove(); }
  var modal = document.createElement('div');
  modal.id = 'apBreathModal';
  modal.className = 'fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-white';
  modal.style.background = '#0b162c';
  modal.innerHTML = '<div class="flex flex-col items-center gap-6 max-w-sm w-full text-center"><div id="apBreathCircle" style="width:150px;height:150px;border-radius:9999px;background:radial-gradient(circle,#60a5fa 0%,#2563eb 55%,rgba(11,22,44,0.2) 100%);transition:transform 4s ease-in-out;transform:scale(0.85);"></div><p class="text-base font-semibold tracking-wide text-blue-100">4 sn al · 4 sn tut · 4 sn ver</p><p id="apBreathPhase" class="text-sm text-blue-300">Nefes Al</p><div id="apBreathTimer" class="text-3xl font-extrabold tabular-nums text-white">60 sn</div><button type="button" id="apBreathCloseBtn" class="rounded-xl bg-white/10 hover:bg-white/20 px-5 py-2 text-sm font-semibold text-white border border-white/20">Kapat</button></div>';
  document.body.appendChild(modal);
  var circle = document.getElementById('apBreathCircle');
  var phaseEl = document.getElementById('apBreathPhase');
  var timerEl = document.getElementById('apBreathTimer');
  var closeBtn = document.getElementById('apBreathCloseBtn');
  var remaining = 60;
  var elapsed = 0;
  function updatePhase() {
    var step = Math.floor((elapsed % 12) / 4);
    if (step === 0) { if (phaseEl) phaseEl.textContent = 'Nefes Al (4 sn)'; if (circle) circle.style.transform = 'scale(1.15)'; }
    else if (step === 1) { if (phaseEl) phaseEl.textContent = 'Tut (4 sn)'; if (circle) circle.style.transform = 'scale(1.15)'; }
    else { if (phaseEl) phaseEl.textContent = 'Nefes Ver (4 sn)'; if (circle) circle.style.transform = 'scale(0.85)'; }
  }
  setTimeout(updatePhase, 50);
  function closeModal() { if (modal._apTimer) clearInterval(modal._apTimer); modal.remove(); }
  modal._apTimer = setInterval(function () {
    remaining -= 1; elapsed += 1;
    if (remaining <= 0) { if (timerEl) timerEl.textContent = '0 sn'; if (phaseEl) phaseEl.textContent = 'Tamamlandı'; clearInterval(modal._apTimer); return; }
    if (timerEl) timerEl.textContent = remaining + ' sn';
    updatePhase();
  }, 1000);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (ev) { if (ev.target === modal) closeModal(); });
}
  function handleAvatarUpload(file, onDone) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        var size = Math.min(img.width, img.height);
        var sx = Math.floor((img.width - size) / 2);
        var sy = Math.floor((img.height - size) / 2);
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 200, 200);
        var dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        try {
          localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
        } catch (e) {}
        if (typeof onDone === 'function') onDone(dataUrl);
      };
      img.src = ev.target && ev.target.result ? ev.target.result : '';
    };
    reader.readAsDataURL(file);
  }

  function enhancePomodoro() {
    var pomoSubject = document.getElementById('pomo-subject');
    if (!pomoSubject) return;
    if (!document.getElementById('apPomoLessonSelect')) {
      var sel = document.createElement('select');
      sel.id = 'apPomoLessonSelect';
      sel.setAttribute('aria-label', 'Pomodoro dersi seç');
      sel.className = 'rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 max-w-full min-w-0';
      var tytGroup = document.createElement('optgroup');
      tytGroup.label = 'TYT (9 Ders)';
      var aytGroup = document.createElement('optgroup');
      aytGroup.label = 'AYT (4 Ders)';
      LESSONS_13.forEach(function (item) {
        var opt = document.createElement('option');
        opt.value = item.name;
        opt.textContent = item.name;
        if (item.group === 'TYT') tytGroup.appendChild(opt);
        else aytGroup.appendChild(opt);
      });
      sel.appendChild(tytGroup);
      sel.appendChild(aytGroup);
      if (pomoSubject.value) {
        for (var i = 0; i < LESSONS_13.length; i += 1) {
          if (LESSONS_13[i].name === pomoSubject.value) {
            sel.value = pomoSubject.value;
            break;
          }
        }
      }
      pomoSubject.insertAdjacentElement('afterend', sel);
      sel.addEventListener('change', function () {
        pomoSubject.value = sel.value;
        pomoSubject.dispatchEvent(new Event('input', { bubbles: true }));
        pomoSubject.dispatchEvent(new Event('change', { bubbles: true }));
      });
      pomoSubject.addEventListener('change', function () {
        for (var j = 0; j < LESSONS_13.length; j += 1) {
          if (LESSONS_13[j].name === pomoSubject.value) {
            sel.value = pomoSubject.value;
            break;
          }
        }
      });
    }
    if (!document.getElementById('apPomoStopSaveBtn')) {
      var refBtn = document.getElementById('pomo-pause') || document.getElementById('pomo-start') || document.getElementById('pomo-reset');
      var btnHost = (refBtn && refBtn.parentElement) || pomoSubject.parentElement;
      if (btnHost) {
        var stopSaveBtn = document.createElement('button');
        stopSaveBtn.type = 'button';
        stopSaveBtn.id = 'apPomoStopSaveBtn';
        stopSaveBtn.className = 'rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 text-xs font-semibold transition max-w-full';
        stopSaveBtn.textContent = 'Durdur ve Kaydet';
        btnHost.appendChild(stopSaveBtn);
        stopSaveBtn.addEventListener('click', function () {
          var pauseBtn = document.getElementById('pomo-pause') || document.getElementById('pomo-stop');
          if (pauseBtn) pauseBtn.click();
          var selEl = document.getElementById('apPomoLessonSelect');
          var subj = (pomoSubject && pomoSubject.value) || (selEl && selEl.value) || '';
          try {
            var list = JSON.parse(localStorage.getItem(POMO_SESSIONS_KEY) || '[]');
            if (!Array.isArray(list)) list = [];
            list.push({ subject: subj, savedAt: new Date().toISOString() });
            localStorage.setItem(POMO_SESSIONS_KEY, JSON.stringify(list));
          } catch (e) {}
          stopSaveBtn.textContent = 'Kaydedildi ✓';
          setTimeout(function () {
            stopSaveBtn.textContent = 'Durdur ve Kaydet';
          }, 1800);
        });
      }
    }
  }

  function enhanceWeeklyProgram() {
    var secProgram = document.getElementById('sec-program');
    if (!secProgram || document.getElementById('apWeekNavBar')) return;
    var weekOffset = 0;
    var TR_MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    function formatWeekRange(offset) {
      var now = new Date();
      var day = now.getDay();
      var diffToMon = (day === 0 ? -6 : 1 - day) + offset * 7;
      var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
      var sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
      var fmt = function (d) {
        return String(d.getDate()).padStart(2, '0') + ' ' + TR_MONTHS[d.getMonth()];
      };
      return fmt(mon) + ' – ' + fmt(sun);
    }
    var bar = document.createElement('div');
    bar.id = 'apWeekNavBar';
    bar.className = 'flex flex-wrap items-center justify-between gap-2 my-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 max-w-full box-border';
    bar.innerHTML =
      '<div class="flex flex-wrap items-center gap-1.5">' +
      '<button type="button" data-week-nav="-1" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700">&lt; Önceki</button>' +
      '<button type="button" data-week-nav="0" class="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700">Bu Hafta</button>' +
      '<button type="button" data-week-nav="1" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700">Sonraki &gt;</button>' +
      '</div>' +
      '<span id="apWeekRangeLabel" class="text-xs sm:text-sm font-bold text-slate-700">' + escapeHtml(formatWeekRange(0)) + '</span>';
    var heading = secProgram.querySelector('h1, h2, h3, .section-header');
    if (heading && heading.parentElement) {
      heading.insertAdjacentElement('afterend', bar);
    } else {
      secProgram.insertBefore(bar, secProgram.firstChild);
    }
    bar.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-week-nav]') : null;
      if (!btn) return;
      var delta = Number(btn.getAttribute('data-week-nav'));
      if (delta === 0) weekOffset = 0;
      else weekOffset += delta;
      var lbl = document.getElementById('apWeekRangeLabel');
      if (lbl) lbl.textContent = formatWeekRange(weekOffset);
    });
  }

  function enhanceStudyQuestions() {
    var tabQ = document.getElementById('tab-study-questions');
    if (!tabQ) return;
    var qForm = tabQ.querySelector('form') || tabQ;
    if (!document.getElementById('apQDurationMin')) {
      var durWrap = document.createElement('div');
      durWrap.className = 'inline-flex flex-col gap-1 max-w-full';
      durWrap.innerHTML =
        '<label for="apQDurationMin" class="block text-xs font-semibold text-slate-600">Süre (dk)</label>' +
        '<input type="number" id="apQDurationMin" min="0" max="600" placeholder="0–600" class="w-28 max-w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800">';
      var submitBtn = qForm.querySelector('button[type="submit"]');
      if (submitBtn && submitBtn.parentElement === qForm) {
        qForm.insertBefore(durWrap, submitBtn);
      } else {
        qForm.appendChild(durWrap);
      }
    }
    if (!document.getElementById('apColoredSubjectPills')) {
      var pillsWrap = document.createElement('div');
      pillsWrap.id = 'apColoredSubjectPills';
      pillsWrap.className = 'flex flex-wrap gap-1.5 my-2 max-w-full';
      LESSONS_13.forEach(function (item) {
        var pill = document.createElement('button');
        pill.type = 'button';
        pill.setAttribute('data-lesson-pill', item.name);
        pill.className = 'px-2.5 py-1 rounded-full text-xs font-semibold text-white transition shadow-sm';
        pill.style.backgroundColor = item.color;
        pill.textContent = item.name;
        pillsWrap.appendChild(pill);
      });
      pillsWrap.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('[data-lesson-pill]') : null;
        if (!btn) return;
        var lessonName = btn.getAttribute('data-lesson-pill') || '';
        var subjectInput =
          tabQ.querySelector('input[name*="subject" i], input[id*="subject" i], input[id*="ders" i], select[id*="subject" i], select[id*="ders" i], input[type="text"]');
        if (subjectInput) {
          subjectInput.value = lessonName;
          subjectInput.dispatchEvent(new Event('input', { bubbles: true }));
          subjectInput.dispatchEvent(new Event('change', { bubbles: true }));
        }
        var allPills = pillsWrap.querySelectorAll('[data-lesson-pill]');
        for (var i = 0; i < allPills.length; i += 1) {
          allPills[i].style.outline = allPills[i] === btn ? '2px solid #0f172a' : 'none';
          allPills[i].style.outlineOffset = '1px';
        }
      });
      qForm.insertBefore(pillsWrap, qForm.firstChild);
    }
  }

  function runParityEnhancements() {
    enhancePomodoro();
    enhanceWeeklyProgram();
    enhanceStudyQuestions();
  }

function init() {
    injectTopbarLinks();
    runParityEnhancements();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var obs = new MutationObserver(function () {
        runParityEnhancements();
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
    var container = ensureCardContainer();
    if (!container) return;

    var state = loadState();
    renderHub(container, state);

    container.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
      if (!btn) return;
      var action = btn.getAttribute('data-action');

      if (action === 'add-q') {
        var amt = Number(btn.getAttribute('data-amount')) || 0;
        var today = getLocalDateStr();
        if (state.lastStudyDate !== today) {
          state.dailyDone = 0;
          state.lastStudyDate = today;
        }
        state.dailyDone += amt;
        state.totalQuestions = Math.max(0, (Number(state.totalQuestions) || 0) + amt);
        if (state.studyHistory.indexOf(today) === -1) {
          state.studyHistory.push(today);
        }
        saveState(state);
        renderHub(container, state);
      } else if (action === 'toggle-goal') {
        var gid = btn.getAttribute('data-id');
        state.goals = state.goals.map(function (g) {
          if (g.id === gid) {
            return { id: g.id, text: g.text, done: !g.done, createdAt: g.createdAt };
          }
          return g;
        });
        saveState(state);
        renderHub(container, state);
      } else if (action === 'delete-goal') {
        var delId = btn.getAttribute('data-id');
        state.goals = state.goals.filter(function (g) { return g.id !== delId; });
        saveState(state);
        renderHub(container, state);
      } else if (action === 'set-mood') {
        var moodKey = btn.getAttribute('data-mood') || '';
        if (!state.moods || typeof state.moods !== 'object') state.moods = {};
        state.moods[getLocalDateStr()] = moodKey;
        saveState(state);
        renderHub(container, state);
      } else if (action === 'pick-avatar') {
        var fi = container.querySelector('#apAvatarFileInput');
        if (fi) fi.click();
      }
    });

    container.addEventListener('change', function (ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;
      var field = target.getAttribute('data-field');
      if (field === 'daily-goal') {
        state.dailyGoal = Math.max(10, Number(target.value) || 100);
        saveState(state);
        renderHub(container, state);
      } else if (field === 'exam-name') {
        state.examName = target.value.trim() || 'Hedef Sınav';
        saveState(state);
      } else if (field === 'exam-date') {
        state.examDate = target.value;
        saveState(state);
        renderHub(container, state);
      } else if (field === 'avatar-file' && target.files && target.files[0]) {
        handleAvatarUpload(target.files[0], function () {
          renderHub(container, state);
        });
      }
    });

    container.addEventListener('submit', function (ev) {
      var form = ev.target;
      if (!form || form.getAttribute('data-form') !== 'add-goal') return;
      ev.preventDefault();
      var input = form.querySelector('[data-field="new-goal"]');
      var text = input ? input.value.trim() : '';
      if (!text) return;
      state.goals.unshift({
        id: 'g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        text: text,
        done: false,
        createdAt: getLocalDateStr()
      });
      saveState(state);
      renderHub(container, state);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
