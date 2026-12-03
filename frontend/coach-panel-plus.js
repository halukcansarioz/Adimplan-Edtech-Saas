(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_coach_custom_goals_v1';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadGoals() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveGoals(goals) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    } catch (_) {}
  }

  function injectTopbarLinks() {
    var header = document.querySelector('header[data-real-only]');
    if (!header) {
      var logoutBtn = document.querySelector('[data-logout]');
      header = logoutBtn ? logoutBtn.closest('header, div') : null;
    }
    if (!header) return;

    var anchorBefore = header.querySelector('a[href="./app.html"]') || header.querySelector('[data-logout]');
    var links = [
      { href: './program.html', text: 'Program' },
      { href: './optical-reader.html', text: 'Optik Okuyucu' },
      { href: './puan-hesapla.html', text: 'Puan Hesapla' },
      { href: './sinav-hazirla.html', text: 'Sınav Hazırla', id: 'coachQuickExamCreatorLink' }
    ];

    links.forEach(function (item) {
      if (header.querySelector('a[href="' + item.href + '"]')) return;
      var a = document.createElement('a');
      a.href = item.href;
      if (item.id) a.id = item.id;
      a.className = 'text-xs font-semibold text-[#0d7a5f] hover:underline';
      a.textContent = item.text;
      if (anchorBefore) {
        header.insertBefore(a, anchorBefore);
      } else {
        header.appendChild(a);
      }
    });
  }

  function ensureCardContainer() {
    var existing = document.getElementById('apCoachGoalTracker');
    if (existing) return existing;

    var section = document.createElement('section');
    section.id = 'apCoachGoalTracker';
    section.className = 'w-full max-w-full overflow-x-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4 my-4';

    var main = document.querySelector('main');
    if (main) {
      main.insertBefore(section, main.firstChild);
      return section;
    }

    var header = document.querySelector('header[data-real-only]') || document.querySelector('header');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(section, header.nextSibling);
      return section;
    }

    document.body.appendChild(section);
    return section;
  }

  function renderTracker(container, goals, filterStudent) {
    var studentsMap = {};
    goals.forEach(function (g) {
      if (g.student) studentsMap[g.student] = true;
    });
    var studentNames = Object.keys(studentsMap).sort();

    var filtered = filterStudent && filterStudent !== '__ALL__'
      ? goals.filter(function (g) { return g.student === filterStudent; })
      : goals;

    var filterOptions = '<option value="__ALL__">Tüm öğrenciler (' + goals.length + ')</option>' +
      studentNames.map(function (name) {
        var selected = filterStudent === name ? ' selected' : '';
        return '<option value="' + escapeHtml(name) + '"' + selected + '>' + escapeHtml(name) + '</option>';
      }).join('');

    var listHtml = '';
    if (!filtered.length) {
      listHtml = '<p class="text-xs text-slate-500">Henüz kayıtlı öğrenci hedefi bulunmuyor. Yukarıdaki formdan yeni hedef ekleyebilirsiniz.</p>';
    } else {
      listHtml = filtered.map(function (g) {
        var current = Math.max(0, Number(g.current) || 0);
        var target = Math.max(1, Number(g.target) || 1);
        var pct = Math.min(100, Math.round((current / target) * 100));
        var done = current >= target;

        return (
          '<article class="rounded-xl border border-slate-200 bg-[#faf9f6] p-3.5 space-y-2.5 min-w-0">' +
            '<div class="flex flex-wrap items-start justify-between gap-2 min-w-0">' +
              '<div class="min-w-0 flex-1">' +
                '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
                  '<span class="inline-flex items-center rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-semibold text-[#0d7a5f]">' + escapeHtml(g.student) + '</span>' +
                  '<span class="text-xs font-bold text-slate-900 break-words">' + escapeHtml(g.title) + '</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" data-action="delete-goal" data-id="' + escapeHtml(g.id) + '" class="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50">Sil</button>' +
            '</div>' +
            '<div class="space-y-1">' +
              '<div class="flex items-center justify-between gap-2 text-xs">' +
                '<span class="text-slate-600 font-medium">İlerleme: <strong class="text-slate-900">' + current + ' / ' + target + '</strong></span>' +
                '<span class="font-bold ' + (done ? 'text-emerald-700' : 'text-[#0d7a5f]') + '">' + pct + '%</span>' +
              '</div>' +
              '<div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">' +
                '<div class="h-full rounded-full transition-all ' + (done ? 'bg-emerald-600' : 'bg-[#0d7a5f]') + '" style="width:' + pct + '%"></div>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2 pt-1">' +
              '<button type="button" data-action="step-goal" data-id="' + escapeHtml(g.id) + '" data-delta="-1" class="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">-1</button>' +
              '<button type="button" data-action="step-goal" data-id="' + escapeHtml(g.id) + '" data-delta="1" class="rounded-lg bg-[#0d7a5f] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#095c47]">+1</button>' +
              '<button type="button" data-action="step-goal" data-id="' + escapeHtml(g.id) + '" data-delta="5" class="rounded-lg bg-[#ecfdf5] px-2.5 py-1 text-xs font-semibold text-[#0d7a5f] hover:bg-[#d1fae5]">+5</button>' +
              '<label class="ml-auto flex items-center gap-1.5 text-[11px] text-slate-600">' +
                '<span>Mevcut:</span>' +
                '<input type="number" min="0" data-action="set-current" data-id="' + escapeHtml(g.id) + '" value="' + current + '" class="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800" />' +
              '</label>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    container.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2 min-w-0">' +
        '<div class="min-w-0">' +
          '<h2 class="text-base font-bold text-slate-900">Öğrenci Bazlı Hedef Takipçisi</h2>' +
          '<p class="text-xs text-slate-500">Her öğrenci için özel hedef tanımlayın, mevcut/hedef ilerlemesini anlık güncelleyin.</p>' +
        '</div>' +
        '<select data-field="filter-student" class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 max-w-full">' +
          filterOptions +
        '</select>' +
      '</div>' +
      '<form data-form="coach-add-goal" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 min-w-0">' +
        '<input type="text" data-field="student" required placeholder="Öğrenci adı" class="lg:col-span-3 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800" />' +
        '<input type="text" data-field="title" required placeholder="Hedef (örn: 150 AYT Fizik sorusu)" class="lg:col-span-5 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800" />' +
        '<input type="number" data-field="current" min="0" value="0" placeholder="Mevcut" class="lg:col-span-1 min-w-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800" />' +
        '<input type="number" data-field="target" min="1" value="100" placeholder="Hedef" class="lg:col-span-1 min-w-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800" />' +
        '<button type="submit" class="lg:col-span-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">Hedef Ekle</button>' +
      '</form>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">' + listHtml + '</div>';
  }
  function mountMobileDrawerToggle() {
    var aside = document.querySelector('aside');
    if (!aside || document.getElementById('coachMobileNavBtn')) return;
    var header = document.querySelector('header[data-real-only]') || document.querySelector('header');
    var btn = document.createElement('button');
    btn.id = 'coachMobileNavBtn';
    btn.type = 'button';
    btn.className = 'lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-[#faf9f6] shrink-0';
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Menü';
    if (header) {
      header.insertBefore(btn, header.firstChild);
    } else {
      btn.className += ' fixed top-3 left-3 z-50';
      document.body.appendChild(btn);
    }
    var backdrop = document.createElement('div');
    backdrop.id = 'coachMobileNavBackdrop';
    backdrop.className = 'fixed inset-0 z-40 hidden bg-slate-900/40 lg:hidden';
    document.body.appendChild(backdrop);
    var isOpen = false;
    function setDrawer(open) {
      isOpen = Boolean(open);
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (window.innerWidth >= 1024) {
        aside.style.position = '';
        aside.style.top = '';
        aside.style.bottom = '';
        aside.style.left = '';
        aside.style.zIndex = '';
        aside.style.maxWidth = '';
        aside.style.display = '';
        aside.classList.remove('hidden');
        backdrop.classList.add('hidden');
        return;
      }
      if (isOpen) {
        aside.classList.remove('hidden');
        aside.style.position = 'fixed';
        aside.style.top = '0';
        aside.style.bottom = '0';
        aside.style.left = '0';
        aside.style.zIndex = '50';
        aside.style.maxWidth = '85vw';
        aside.style.display = 'flex';
        backdrop.classList.remove('hidden');
      } else {
        aside.style.position = '';
        aside.style.top = '';
        aside.style.bottom = '';
        aside.style.left = '';
        aside.style.zIndex = '';
        aside.style.maxWidth = '';
        aside.style.display = '';
        aside.classList.add('hidden');
        backdrop.classList.add('hidden');
      }
    }
    btn.addEventListener('click', function () { setDrawer(!isOpen); });
    backdrop.addEventListener('click', function () { setDrawer(false); });
    aside.addEventListener('click', function (ev) {
      if (window.innerWidth < 1024 && ev.target && ev.target.closest('a, button')) setDrawer(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setDrawer(false);
    });
  }

  function init() {
    injectTopbarLinks();
    mountMobileDrawerToggle();
    var container = ensureCardContainer();
    if (!container) return;

    var goals = loadGoals();
    var filterStudent = '__ALL__';
    renderTracker(container, goals, filterStudent);

    container.addEventListener('submit', function (ev) {
      var form = ev.target;
      if (!form || form.getAttribute('data-form') !== 'coach-add-goal') return;
      ev.preventDefault();

      var studentEl = form.querySelector('[data-field="student"]');
      var titleEl = form.querySelector('[data-field="title"]');
      var currentEl = form.querySelector('[data-field="current"]');
      var targetEl = form.querySelector('[data-field="target"]');

      var student = studentEl ? studentEl.value.trim() : '';
      var title = titleEl ? titleEl.value.trim() : '';
      var current = Math.max(0, Number(currentEl ? currentEl.value : 0) || 0);
      var target = Math.max(1, Number(targetEl ? targetEl.value : 1) || 1);
      if (!student || !title) return;

      goals.unshift({
        id: 'cg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        student: student,
        title: title,
        current: current,
        target: target
      });
      saveGoals(goals);
      renderTracker(container, goals, filterStudent);
    });

    container.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var gid = btn.getAttribute('data-id');

      if (action === 'step-goal') {
        var delta = Number(btn.getAttribute('data-delta')) || 0;
        goals = goals.map(function (g) {
          if (g.id !== gid) return g;
          var nextCurrent = Math.max(0, (Number(g.current) || 0) + delta);
          return { id: g.id, student: g.student, title: g.title, current: nextCurrent, target: g.target };
        });
        saveGoals(goals);
        renderTracker(container, goals, filterStudent);
      } else if (action === 'delete-goal') {
        goals = goals.filter(function (g) { return g.id !== gid; });
        saveGoals(goals);
        renderTracker(container, goals, filterStudent);
      }
    });

    container.addEventListener('change', function (ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;

      if (target.getAttribute('data-field') === 'filter-student') {
        filterStudent = target.value || '__ALL__';
        renderTracker(container, goals, filterStudent);
      } else if (target.getAttribute('data-action') === 'set-current') {
        var gid = target.getAttribute('data-id');
        var val = Math.max(0, Number(target.value) || 0);
        goals = goals.map(function (g) {
          if (g.id !== gid) return g;
          return { id: g.id, student: g.student, title: g.title, current: val, target: g.target };
        });
        saveGoals(goals);
        renderTracker(container, goals, filterStudent);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
