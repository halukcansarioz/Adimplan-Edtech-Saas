(function () {
  'use strict';

  var STREAK_KEY = 'adimplan_study_streak';
  var FOCUS_MINS_KEY = 'adimplan_daily_focus_mins';
  var DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  var PRESET_MINS = [25, 15, 50];

  function getLocalDateKey(date) {
    var d = date || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getWeekDates() {
    var now = new Date();
    var dayOfWeek = now.getDay();
    var diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    var list = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      list.push(getLocalDateKey(d));
    }
    return list;
  }

  function loadStreakDates() {
    try {
      var raw = localStorage.getItem(STREAK_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && Array.isArray(parsed.dates)) return parsed.dates;
      return [];
    } catch (e) {
      return [];
    }
  }

  function saveStreakDates(dates) {
    try {
      localStorage.setItem(STREAK_KEY, JSON.stringify({ dates: dates }));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function loadDailyFocusMins() {
    var today = getLocalDateKey();
    try {
      var raw = localStorage.getItem(FOCUS_MINS_KEY);
      if (!raw) return 0;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.date === today && typeof parsed.mins === 'number') {
        return parsed.mins;
      }
      return 0;
    } catch (e) {
      return 0;
    }
  }

  function saveDailyFocusMins(mins) {
    var today = getLocalDateKey();
    try {
      localStorage.setItem(FOCUS_MINS_KEY, JSON.stringify({ date: today, mins: mins }));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function calcCurrentStreak(dates) {
    var set = {};
    for (var i = 0; i < dates.length; i++) {
      set[dates[i]] = true;
    }
    var count = 0;
    var now = new Date();
    var cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!set[getLocalDateKey(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (set[getLocalDateKey(cursor)]) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function formatTime(totalSeconds) {
    var mins = Math.floor(totalSeconds / 60);
    var secs = totalSeconds % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function injectStyles() {
    if (document.getElementById('adimplan-streak-focus-styles')) return;
    var style = document.createElement('style');
    style.id = 'adimplan-streak-focus-styles';
    style.textContent = [
      '.ssf-card, .ssf-card * { box-sizing: border-box; max-width: 100%; }',
      '.ssf-card {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  margin: 16px 0;',
      '  padding: 20px;',
      '  background: var(--ap-surface, var(--card-bg, #ffffff));',
      '  color: var(--ap-ink, var(--text-primary, #1f2937));',
      '  border: 1px solid var(--ap-border, var(--border-color, #e7e5e4));',
      '  border-radius: var(--ap-radius-lg, 18px);',
      '  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));',
      '  font-family: inherit;',
      '}',
      'html.dark .ssf-card, body.dark .ssf-card, html[data-theme="dark"] .ssf-card {',
      '  background: var(--ap-surface, #111827);',
      '  color: var(--ap-ink, #f3f4f6);',
      '  border-color: var(--ap-border, #374151);',
      '}',
      '.ssf-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  margin-bottom: 16px;',
      '}',
      '.ssf-title {',
      '  margin: 0;',
      '  font-size: 1.125rem;',
      '  font-weight: 700;',
      '  color: inherit;',
      '}',
      '.ssf-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 4px 10px;',
      '  border-radius: 999px;',
      '  font-size: 0.85rem;',
      '  font-weight: 600;',
      '  background: var(--ap-brand-soft, #ecfdf5);',
      '  color: var(--ap-brand, #0d7a5f);',
      '}',
      'html.dark .ssf-badge, body.dark .ssf-badge, html[data-theme="dark"] .ssf-badge {',
      '  background: rgba(13, 122, 95, 0.22);',
      '  color: #34d399;',
      '}',
      '.ssf-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));',
      '  gap: 16px;',
      '}',
      '.ssf-panel {',
      '  padding: 14px;',
      '  border-radius: var(--ap-radius-md, 13px);',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  border: 1px solid var(--ap-border, #e7e5e4);',
      '}',
      'html.dark .ssf-panel, body.dark .ssf-panel, html[data-theme="dark"] .ssf-panel {',
      '  background: rgba(255, 255, 255, 0.04);',
      '  border-color: var(--ap-border, #374151);',
      '}',
      '.ssf-subtitle {',
      '  margin: 0 0 10px 0;',
      '  font-size: 0.92rem;',
      '  font-weight: 600;',
      '  color: #475569;',
      '}', 'html.dark .ssf-subtitle, body.dark .ssf-subtitle, html[data-theme="dark"] .ssf-subtitle {',
      '  color: #cbd5e1;',
      '}',
      '.ssf-days {',
      '  display: grid;',
      '  grid-template-columns: repeat(7, minmax(0, 1fr));',
      '  gap: 6px;',
      '  margin-bottom: 12px;',
      '}',
      '.ssf-day {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 8px 2px;',
      '  border-radius: 10px;',
      '  font-size: 0.75rem;',
      '  font-weight: 600;',
      '  border: 1px solid var(--ap-border, #e7e5e4);',
      '  background: var(--ap-surface, #ffffff);',
      '  color: var(--ap-muted, #6b7280);',
      '}',
      'html.dark .ssf-day, body.dark .ssf-day, html[data-theme="dark"] .ssf-day {',
      '  background: rgba(17, 24, 39, 0.7);',
      '  border-color: var(--ap-border, #374151);',
      '}',
      '.ssf-day.is-done {',
      '  background: var(--ap-brand, #0d7a5f);',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  color: #ffffff;',
      '}',
      '.ssf-day.is-today:not(.is-done) {',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  color: var(--ap-brand, #0d7a5f);',
      '}',
      '.ssf-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 8px 14px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--ap-border, #e7e5e4);',
      '  background: var(--ap-surface, #ffffff);',
      '  color: var(--ap-ink, #1f2937);',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  transition: background-color 0.15s ease, border-color 0.15s ease;',
      '}',
      '.ssf-btn:hover {',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '}',
      '.ssf-btn-primary {',
      '  background: var(--ap-brand, #0d7a5f);',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  color: #ffffff;',
      '}',
      '.ssf-btn-primary:hover {',
      '  background: var(--ap-brand-hover, #065f46);',
      '  border-color: var(--ap-brand-hover, #065f46);',
      '}',
      '.ssf-btn.is-active {',
      '  background: var(--ap-brand-soft, #ecfdf5);',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  color: var(--ap-brand, #0d7a5f);',
      '}',
      'html.dark .ssf-btn, body.dark .ssf-btn, html[data-theme="dark"] .ssf-btn {',
      '  background: rgba(17, 24, 39, 0.8);',
      '  color: #f3f4f6;',
      '  border-color: #374151;',
      '}',
      'html.dark .ssf-btn-primary, body.dark .ssf-btn-primary, html[data-theme="dark"] .ssf-btn-primary {',
      '  background: var(--ap-brand, #0d7a5f);',
      '  color: #ffffff;',
      '}',
      '.ssf-row {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '.ssf-timer-display {',
      '  font-size: 2rem;',
      '  font-weight: 800;',
      '  font-variant-numeric: tabular-nums;',
      '  letter-spacing: 0.03em;',
      '  margin: 10px 0;',
      '}',
      '.ssf-focus-total {',
      '  margin-top: 10px;',
      '  font-size: 0.85rem;',
      '  color: #1d4ed8;',
      '  font-weight: 600;',
      '}', 'html.dark .ssf-focus-total, body.dark .ssf-focus-total, html[data-theme="dark"] .ssf-focus-total, html.dark #ssf-focus-total, body.dark #ssf-focus-total, html[data-theme="dark"] #ssf-focus-total {',
      '  color: #93c5fd;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // Paylaşım görseli yalnızca seri ve odak dakikasını içerir; ad, e-posta veya kayıt içermez.
  function drawShareCanvas(streak, mins) {
    var c = document.createElement('canvas');
    c.width = 1080;
    c.height = 1080;
    var g = c.getContext('2d');
    if (!g) return null;
    var grad = g.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#4338ca');
    grad.addColorStop(1, '#0f766e');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1080, 1080);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = '700 56px system-ui, sans-serif';
    g.fillText('AdımPlan', 540, 150);
    g.font = '400 40px system-ui, sans-serif';
    g.fillText('Çalışma serim', 540, 330);
    g.font = '800 300px system-ui, sans-serif';
    g.fillText(String(streak), 540, 620);
    g.font = '600 64px system-ui, sans-serif';
    g.fillText(streak === 1 ? 'gün' : 'gün üst üste', 540, 710);
    g.font = '400 44px system-ui, sans-serif';
    g.fillText('Bugünkü odak: ' + mins + ' dk', 540, 850);
    g.font = '400 32px system-ui, sans-serif';
    g.globalAlpha = 0.8;
    g.fillText('Sen de serini başlat', 540, 990);
    return c;
  }

  function shareStreakImage(streak, mins, button) {
    var canvas = drawShareCanvas(streak, mins);
    if (!canvas) return;
    var original = button.textContent;
    function note(text) {
      button.textContent = text;
      setTimeout(function () {
        button.textContent = original;
      }, 2500);
    }
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var file;
      try {
        file = new File([blob], 'adimplan-seri.png', { type: 'image/png' });
      } catch (e) {
        file = null;
      }
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: 'AdımPlan çalışma serim' }).catch(function () {});
        return;
      }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'adimplan-seri.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      note('Görsel indirildi');
    }, 'image/png');
  }

  function createWidget() {
    if (document.getElementById('adimplan-streak-focus-card')) return;
    injectStyles();

    var card = document.createElement('section');
    card.id = 'adimplan-streak-focus-card';
    card.className = 'ssf-card';
    card.setAttribute('aria-labelledby', 'ssf-card-title');

    var selectedMins = 25;
    var remainingSecs = selectedMins * 60;
    var timerId = null;

    card.innerHTML = [
      '<div class="ssf-header">',
      '  <h2 id="ssf-card-title" class="ssf-title">Günlük Odak &amp; Çalışma Serisi</h2>',
      '  <span id="ssf-streak-badge" class="ssf-badge" aria-live="polite">0 gün seri</span>',
      '</div>',
      '<div class="ssf-grid">',
      '  <div class="ssf-panel">',
      '    <h3 class="ssf-subtitle">Haftalık Çalışma Serisi (Pzt–Paz)</h3>',
      '    <div id="ssf-days-grid" class="ssf-days"></div>',
      '    <div class="ssf-row">',
      '      <button type="button" id="ssf-checkin-btn" class="ssf-btn ssf-btn-primary">Bugünü Tamamla</button>',
      '      <button type="button" id="ssf-share-btn" class="ssf-btn">Seriyi Paylaş</button>',
      '    </div>',
      '  </div>',
      '  <div class="ssf-panel">',
      '    <h3 class="ssf-subtitle">Mini Odak Zamanlayıcı</h3>',
      '    <div id="ssf-presets" class="ssf-row"></div>',
      '    <div id="ssf-timer-display" class="ssf-timer-display" aria-live="polite">25:00</div>',
      '    <div class="ssf-row">',
      '      <button type="button" id="ssf-start-btn" class="ssf-btn ssf-btn-primary">Başlat</button>',
      '      <button type="button" id="ssf-pause-btn" class="ssf-btn">Duraklat</button>',
      '      <button type="button" id="ssf-reset-btn" class="ssf-btn">Sıfırla</button>',
      '    </div>',
      '    <div id="ssf-focus-total" class="ssf-focus-total" aria-live="polite">Bugünkü toplam odak: 0 dk</div>',
      '  </div>',
      '</div>'
    ].join('\n');

    var target =
      document.querySelector('main, .main-content, #mainContent, .dashboard-main, .container') ||
      document.body;
    target.appendChild(card);

    var streakBadge = card.querySelector('#ssf-streak-badge');
    var daysGrid = card.querySelector('#ssf-days-grid');
    var checkinBtn = card.querySelector('#ssf-checkin-btn');
    var shareBtn = card.querySelector('#ssf-share-btn');
    var presetsWrap = card.querySelector('#ssf-presets');
    var timerDisplay = card.querySelector('#ssf-timer-display');
    var startBtn = card.querySelector('#ssf-start-btn');
    var pauseBtn = card.querySelector('#ssf-pause-btn');
    var resetBtn = card.querySelector('#ssf-reset-btn');
    var focusTotalEl = card.querySelector('#ssf-focus-total');

    function renderStreak() {
      var dates = loadStreakDates();
      var today = getLocalDateKey();
      var weekDates = getWeekDates();
      var set = {};
      for (var i = 0; i < dates.length; i++) {
        set[dates[i]] = true;
      }

      daysGrid.innerHTML = '';
      for (var j = 0; j < 7; j++) {
        var dayEl = document.createElement('div');
        var dKey = weekDates[j];
        var isDone = !!set[dKey];
        var isToday = dKey === today;
        dayEl.className = 'ssf-day' + (isDone ? ' is-done' : '') + (isToday ? ' is-today' : '');
        dayEl.textContent = DAY_LABELS[j];
        if (isDone) {
          dayEl.setAttribute('data-completed', 'true');
        }
        daysGrid.appendChild(dayEl);
      }

      var streakCount = calcCurrentStreak(dates);
      streakBadge.textContent = streakCount + ' gün seri';

      if (set[today]) {
        checkinBtn.textContent = 'Bugün Tamamlandı';
        checkinBtn.setAttribute('aria-pressed', 'true');
      } else {
        checkinBtn.textContent = 'Bugünü Tamamla';
        checkinBtn.setAttribute('aria-pressed', 'false');
      }
    }

    function renderFocusTotal() {
      var mins = loadDailyFocusMins();
      focusTotalEl.textContent = 'Bugünkü toplam odak: ' + mins + ' dk';
    }

    function renderPresets() {
      presetsWrap.innerHTML = '';
      PRESET_MINS.forEach(function (mins) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ssf-btn' + (selectedMins === mins ? ' is-active' : '');
        btn.textContent = mins + ' dk';
        btn.setAttribute('aria-pressed', selectedMins === mins ? 'true' : 'false');
        btn.addEventListener('click', function () {
          if (timerId) {
            clearInterval(timerId);
            timerId = null;
          }
          selectedMins = mins;
          remainingSecs = mins * 60;
          timerDisplay.textContent = formatTime(remainingSecs);
          renderPresets();
        });
        presetsWrap.appendChild(btn);
      });
    }

    checkinBtn.addEventListener('click', function () {
      var dates = loadStreakDates();
      var today = getLocalDateKey();
      var idx = dates.indexOf(today);
      if (idx === -1) {
        dates.push(today);
      } else {
        dates.splice(idx, 1);
      }
      saveStreakDates(dates);
      renderStreak();
    });

    startBtn.addEventListener('click', function () {
      if (timerId) return;
      if (remainingSecs <= 0) {
        remainingSecs = selectedMins * 60;
      }
      timerId = setInterval(function () {
        remainingSecs -= 1;
        timerDisplay.textContent = formatTime(Math.max(0, remainingSecs));
        if (remainingSecs <= 0) {
          clearInterval(timerId);
          timerId = null;
          var updated = loadDailyFocusMins() + selectedMins;
          saveDailyFocusMins(updated);
          renderFocusTotal();
          remainingSecs = selectedMins * 60;
          timerDisplay.textContent = formatTime(remainingSecs);
        }
      }, 1000);
    });

    pauseBtn.addEventListener('click', function () {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    });

    resetBtn.addEventListener('click', function () {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      remainingSecs = selectedMins * 60;
      timerDisplay.textContent = formatTime(remainingSecs);
    });

    shareBtn.addEventListener('click', function () {
      shareStreakImage(calcCurrentStreak(loadStreakDates()), loadDailyFocusMins(), shareBtn);
    });

    renderStreak();
    renderPresets();
    renderFocusTotal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
