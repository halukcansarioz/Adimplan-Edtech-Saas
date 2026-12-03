(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_student_personal_v1';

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
      goals: []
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
      { href: './puan-hesapla.html', text: 'Puan Hesapla' }
    ];

    links.forEach(function (item) {
      if (topbar.querySelector('a[href="' + item.href + '"]')) return;
      var a = document.createElement('a');
      a.href = item.href;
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
      goalsHtml = '<p class="text-xs text-slate-500">Henüz kişisel hedef eklenmedi. Yukarıdan yeni bir hedef ekleyebilirsin.</p>';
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
      '<div class="flex flex-wrap items-center justify-between gap-2 min-w-0">' +
        '<div class="min-w-0">' +
          '<h2 class="text-base font-bold text-slate-900">Günlük Çalışma &amp; Kişisel Hedefler</h2>' +
          '<p class="text-xs text-slate-500">Soru hedefin, çalışma serin, sınav geri sayımın ve kişisel yapılacakların.</p>' +
        '</div>' +
        '<div class="flex items-center gap-2">' + '<button type="button" id="apStuBreathBtn" class="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-xs font-semibold text-[#0d7a5f] hover:bg-[#d1fae5] border border-[#0d7a5f]/20">1 dk Nefes</button>' + '<span class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ' + countdown.tone + '">' + escapeHtml(countdown.label) + '</span>' + '</div>' +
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
            '<button type="button" data-action="add-q" data-amount="25" class="rounded-lg bg-[#ecfdf5] px-3 py-1.5 text-xs font-semibold text-[#0d7a5f] hover:bg-[#d1fae5]">+25 Soru</button>' +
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

function init() {
    injectTopbarLinks();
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
