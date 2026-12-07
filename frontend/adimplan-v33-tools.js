(function () {
  'use strict';

  var page = (window.location.pathname.split('/').pop() || '').toLowerCase();

  function el(tag, text, css) {
    var node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (css) node.style.cssText = css;
    return node;
  }

  function mountToMain(node) {
    var target = document.querySelector('main') || document.querySelector('.container') || document.body;
    if (target) target.appendChild(node);
  }

  function playSoftBeep() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
      setTimeout(function () {
        if (ctx && typeof ctx.close === 'function') ctx.close();
      }, 700);
    } catch (e) {}
  }

  function initStudentPomodoro() {
    if (document.getElementById('ap-v33-pomodoro')) return;

    var d = new Date();
    var dayKey = 'ap_pomo_' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    function getDoneCount() {
      try { return parseInt(localStorage.getItem(dayKey) || '0', 10) || 0; } catch (e) { return 0; }
    }
    function saveDoneCount(n) {
      try { localStorage.setItem(dayKey, String(n)); } catch (e) {}
    }

    var focusMin = 25;
    var breakMin = 5;
    var isBreak = false;
    var remaining = focusMin * 60;
    var timerId = null;
  var endAt = null;
    
    var card = el('section', null, 'max-width:100%;box-sizing:border-box;overflow-x:hidden;margin:20px auto;padding:18px;border-radius:16px;border:1px solid #e2e8f0;background:#ffffff;box-shadow:0 2px 10px rgba(15,23,42,0.04);font-family:system-ui,-apple-system,sans-serif;');
    card.id = 'ap-v33-pomodoro';

    var header = el('div', null, 'display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;');
    var title = el('h3', 'Sesli Pomodoro & Odaklanma Sayac\u0131', 'margin:0;font-size:16px;font-weight:800;color:#0f172a;');
    var countBadge = el('span', 'Bug\u00fcn: ' + getDoneCount() + ' Oturum', 'font-size:12px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;white-space:nowrap;');
    header.appendChild(title);
    header.appendChild(countBadge);
    card.appendChild(header);

    var modeRow = el('div', null, 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;max-width:340px;');
    var btn25 = el('button', '25 / 5 Modu', 'cursor:pointer;padding:8px 12px;border-radius:10px;font-size:13px;font-weight:700;border:1px solid #059669;background:#059669;color:#ffffff;');
    var btn50 = el('button', '50 / 10 Modu', 'cursor:pointer;padding:8px 12px;border-radius:10px;font-size:13px;font-weight:700;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;');
    btn25.type = 'button';
    btn50.type = 'button';
    modeRow.appendChild(btn25);
    modeRow.appendChild(btn50);
    card.appendChild(modeRow);

    var phaseLbl = el('div', 'Odaklanma S\u00fcresi', 'font-size:12px;font-weight:700;color:#64748b;text-align:center;');
    var clock = el('div', '25:00', 'font-size:38px;font-weight:800;color:#0f172a;text-align:center;margin:4px 0 14px;font-variant-numeric:tabular-nums;');
    card.appendChild(phaseLbl);
    card.appendChild(clock);

    var btnGrid = el('div', null, 'display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;');
    var btnStart = el('button', 'Ba\u015flat', 'cursor:pointer;padding:9px 12px;border-radius:10px;border:none;background:#059669;color:#ffffff;font-weight:700;font-size:13px;');
    var btnPause = el('button', 'Duraklat', 'cursor:pointer;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-weight:700;font-size:13px;');
    var btnReset = el('button', 'S\u0131f\u0131rla', 'cursor:pointer;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-weight:700;font-size:13px;');
    var btnSound = el('button', 'Ses Testi', 'cursor:pointer;padding:9px 12px;border-radius:10px;border:1px solid #a7f3d0;background:#ecfdf5;color:#047857;font-weight:700;font-size:13px;');
    btnStart.type = 'button';
    btnPause.type = 'button';
    btnReset.type = 'button';
    btnSound.type = 'button';
    btnGrid.appendChild(btnStart);
    btnGrid.appendChild(btnPause);
    btnGrid.appendChild(btnReset);
    btnGrid.appendChild(btnSound);
    card.appendChild(btnGrid);

    function renderClock() {
      var m = Math.floor(remaining / 60);
      var s = remaining % 60;
      clock.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
      phaseLbl.textContent = isBreak ? 'Mola S\u00fcresi' : 'Odaklanma S\u00fcresi';
    }

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      } endAt = null;
    }

    function setMode(f, b) {
      stopTimer();
      focusMin = f;
      breakMin = b;
      isBreak = false;
      remaining = focusMin * 60;
      if (f === 25) {
        btn25.style.background = '#059669';
        btn25.style.color = '#ffffff';
        btn25.style.borderColor = '#059669';
        btn50.style.background = '#f8fafc';
        btn50.style.color = '#334155';
        btn50.style.borderColor = '#cbd5e1';
      } else {
        btn50.style.background = '#059669';
        btn50.style.color = '#ffffff';
        btn50.style.borderColor = '#059669';
        btn25.style.background = '#f8fafc';
        btn25.style.color = '#334155';
        btn25.style.borderColor = '#cbd5e1';
      }
      renderClock();
    }

    btn25.addEventListener('click', function () { setMode(25, 5); });
    btn50.addEventListener('click', function () { setMode(50, 10); });

    btnStart.addEventListener('click', function () {
      if (timerId !== null) return; endAt = Date.now() + remaining * 1000;
      timerId = setInterval(function () { remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        if (remaining > 0) {
          
          renderClock();
          return;
        }
        stopTimer();
        playSoftBeep();
        if (!isBreak) {
          var nextCount = getDoneCount() + 1;
          saveDoneCount(nextCount);
          countBadge.textContent = 'Bug\u00fcn: ' + nextCount + ' Oturum';
          isBreak = true;
          remaining = breakMin * 60;
        } else {
          isBreak = false;
          remaining = focusMin * 60;
        }
        renderClock();
      }, 500);
    });

    btnPause.addEventListener('click', stopTimer);
    btnReset.addEventListener('click', function () {
      stopTimer();
      isBreak = false;
      remaining = focusMin * 60;
      renderClock();
    });
    btnSound.addEventListener('click', playSoftBeep);

    renderClock();
    mountToMain(card);
  }

  function initProgramDnd() {
    var draggedCard = null;

    function findDayColumn(node) {
      var cur = node;
      while (cur && cur !== document.body) {
        if (cur.hasAttribute && (cur.hasAttribute('data-day') || cur.hasAttribute('data-day-col') || (cur.className && typeof cur.className === 'string' && cur.className.indexOf('day-col') !== -1))) {
          return cur;
        }
        cur = cur.parentNode;
      }
      return null;
    }

    function bindCards() {
      var root = document.getElementById('weeks-container') || document.querySelector('main') || document.body;
      if (!root) return;
      var cards = root.querySelectorAll('[data-task-id], .task-card, [data-day] > div > div, [data-day-col] > div');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (c.getAttribute('data-v33-dnd') === '1') continue;
        if (c.tagName === 'BUTTON' || c.tagName === 'INPUT' || c.tagName === 'SELECT') continue;
        c.setAttribute('data-v33-dnd', '1');
        c.setAttribute('draggable', 'true');
        c.addEventListener('dragstart', function (ev) {
          draggedCard = this;
          this.style.opacity = '0.55';
          if (ev.dataTransfer) {
            ev.dataTransfer.effectAllowed = 'move';
            try { ev.dataTransfer.setData('text/plain', this.getAttribute('data-task-id') || 'task'); } catch (e) {}
          }
        });
        c.addEventListener('dragend', function () {
          this.style.opacity = '1';
          draggedCard = null;
        });
      }

      var cols = root.querySelectorAll('[data-day], [data-day-col], .day-col');
      for (var j = 0; j < cols.length; j++) {
        var col = cols[j];
        if (col.getAttribute('data-v33-drop') === '1') continue;
        col.setAttribute('data-v33-drop', '1');
        col.addEventListener('dragover', function (ev) {
          if (!draggedCard) return;
          ev.preventDefault();
          this.style.boxShadow = '0 0 0 2px #10b981 inset';
        });
        col.addEventListener('dragleave', function () {
          this.style.boxShadow = '';
        });
        col.addEventListener('drop', function (ev) {
          this.style.boxShadow = '';
          if (!draggedCard) return;
          ev.preventDefault();
          var targetCol = findDayColumn(this) || this;
          var listHost = targetCol.querySelector('[data-task-list], .task-list') || targetCol;
          if (listHost && draggedCard !== listHost && !draggedCard.contains(listHost)) {
            listHost.appendChild(draggedCard); try { targetCol.dispatchEvent(new CustomEvent('adimplan:task-moved', { bubbles: true, detail: { taskId: draggedCard.getAttribute('data-task-id') || null, targetDay: targetCol.getAttribute('data-day') || targetCol.getAttribute('data-day-col') || null } })); } catch (e) {}
          }
        });
      }
    }

    bindCards();
    if (typeof MutationObserver === 'function') {
      var obs = new MutationObserver(function () { bindCards(); });
      obs.observe(document.getElementById('weeks-container') || document.body, { childList: true, subtree: true });
    }
  }

  function boot() {
    if (page === 'student.html' || page === 'student') {
      initStudentPomodoro();
    } else if (page === 'program.html' || page === 'program') {
      initProgramDnd();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
