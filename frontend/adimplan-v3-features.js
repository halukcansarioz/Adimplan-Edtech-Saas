(function () {
  'use strict';

  function el(tag, styleText, text) {
    var node = document.createElement(tag);
    if (styleText) node.setAttribute('style', styleText);
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function cardStyle() {
    return 'max-width:100%;box-sizing:border-box;overflow-x:hidden;margin:16px 0;padding:18px;border-radius:14px;border:1px solid #e2e8f0;background:#ffffff;color:#0f172a;font-family:inherit;box-shadow:0 4px 16px rgba(15,23,42,0.06);';
  }

  function btnStyle(active) {
    if (active) {
      return 'padding:9px 14px;border-radius:8px;border:1px solid #2563eb;background:#2563eb;color:#ffffff;font-weight:600;font-size:14px;cursor:pointer;max-width:100%;box-sizing:border-box;';
    }
    return 'padding:9px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:600;font-size:14px;cursor:pointer;max-width:100%;box-sizing:border-box;';
  }

  function inputStyle() {
    return 'width:100%;max-width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;font-size:14px;';
  }

  function formatTL(num) {
    return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL';
  }

  /* Module 1: Pricing Annual/Monthly Toggle & Live Checkout */
  function initPricingModule() {
    var path = (window.location && window.location.pathname || '').toLowerCase();
    var target = document.getElementById('fiyatlandirma') || document.getElementById('pricing-grid');
    if (path.indexOf('pricing') === -1 && !target) return;
    if (document.getElementById('ap-v3-checkout-card')) return;

    var host = document.getElementById('fiyatlandirma') || (target ? target.parentNode : document.querySelector('main'));
    if (!host) return;

    var plans = [
      { id: 'mini', name: 'Mini', monthly: 700 },
      { id: 'baslangic', name: 'Ba\u015flang\u0131\u00e7', monthly: 1200 },
      { id: 'orta', name: 'Orta', monthly: 1800 },
      { id: 'profesyonel', name: 'Profesyonel', monthly: 3000 }
    ];

    var state = { cycle: 'monthly', planId: 'baslangic' };

    var toggleBar = el('div', 'max-width:100%;box-sizing:border-box;overflow-x:hidden;display:flex;flex-flow:row wrap;align-items:center;justify-content:center;gap:10px;margin:14px 0;padding:12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;');
    toggleBar.id = 'ap-v3-billing-toggle';
    var btnMonthly = el('button', btnStyle(true), 'Ayl\u0131k');
    btnMonthly.type = 'button';
    var btnAnnual = el('button', btnStyle(false), 'Y\u0131ll\u0131k (%20 \u0130ndirim)');
    btnAnnual.type = 'button';
    toggleBar.appendChild(btnMonthly);
    toggleBar.appendChild(btnAnnual);

    var grid = document.getElementById('pricing-grid');
    if (grid && grid.parentNode === host) {
      host.insertBefore(toggleBar, grid);
    } else {
      host.insertBefore(toggleBar, host.firstChild);
    }

    var card = el('section', cardStyle());
    card.id = 'ap-v3-checkout-card';
    var title = el('h3', 'margin:0 0 12px 0;font-size:18px;font-weight:700;', 'H\u0131zl\u0131 \u00d6deme / Checkout Olu\u015ftur');
    card.appendChild(title);

    var formGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;max-width:100%;box-sizing:border-box;');

    var planWrap = el('div', 'max-width:100%;box-sizing:border-box;');
    planWrap.appendChild(el('label', 'display:block;font-size:13px;font-weight:600;margin-bottom:4px;', 'Paket Se\u00e7imi'));
    var planSelect = el('select', inputStyle());
    plans.forEach(function (p) {
      var opt = el('option', '', p.name + ' (' + formatTL(p.monthly) + '/ay)');
      opt.value = p.id;
      if (p.id === state.planId) opt.selected = true;
      planSelect.appendChild(opt);
    });
    planWrap.appendChild(planSelect);

    var summaryWrap = el('div', 'max-width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;background:#f1f5f9;display:flex;flex-direction:column;justify-content:center;');
    summaryWrap.appendChild(el('span', 'font-size:12px;color:#475569;', 'Hesaplanan Tutar'));
    var amountText = el('strong', 'font-size:16px;color:#0f172a;margin-top:2px;', '');
    summaryWrap.appendChild(amountText);

    formGrid.appendChild(planWrap);
    formGrid.appendChild(summaryWrap);
    card.appendChild(formGrid);

    var actionRow = el('div', 'margin-top:14px;display:flex;flex-flow:row wrap;gap:10px;align-items:center;max-width:100%;box-sizing:border-box;');
    var startBtn = el('button', btnStyle(true), '\u00d6deme Oturumu Ba\u015flat');
    startBtn.type = 'button';
    actionRow.appendChild(startBtn);
    card.appendChild(actionRow);

    var resultBox = el('div', 'display:none;margin-top:14px;padding:12px;border-radius:10px;border:1px solid #bfdbfe;background:#eff6ff;max-width:100%;box-sizing:border-box;');
    card.appendChild(resultBox);

    function getSelectedPlan() {
      for (var i = 0; i < plans.length; i++) {
        if (plans[i].id === state.planId) return plans[i];
      }
      return plans[0];
    }

    function computeAmount(plan) {
      if (state.cycle === 'annual') {
        return Math.round(plan.monthly * 12 * 0.8);
      }
      return plan.monthly;
    }

    function refreshSummary() {
      var p = getSelectedPlan();
      var total = computeAmount(p);
      var suffix = state.cycle === 'annual' ? ' / Y\u0131l (%20 \u0130ndirimli)' : ' / Ay';
      amountText.textContent = formatTL(total) + suffix;
      btnMonthly.setAttribute('style', btnStyle(state.cycle === 'monthly'));
      btnAnnual.setAttribute('style', btnStyle(state.cycle === 'annual'));
    }

    btnMonthly.addEventListener('click', function () {
      state.cycle = 'monthly';
      refreshSummary();
    });
    btnAnnual.addEventListener('click', function () {
      state.cycle = 'annual';
      refreshSummary();
    });
    planSelect.addEventListener('change', function () {
      state.planId = planSelect.value;
      refreshSummary();
    });

    function showCheckoutResult(refCode, planName, total, offlineNote) {
      while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
      resultBox.style.display = 'block';
      resultBox.appendChild(el('div', 'font-weight:700;font-size:14px;color:#1e3a8a;margin-bottom:6px;', 'Referans Kodu: ' + refCode));
      resultBox.appendChild(el('div', 'font-size:14px;margin-bottom:8px;', 'Paket: ' + planName + ' | Toplam Tutar: ' + formatTL(total)));
      if (offlineNote) {
        resultBox.appendChild(el('div', 'font-size:12px;color:#475569;margin-bottom:8px;', offlineNote));
      }
      var waMsg = encodeURIComponent('Merhaba, ' + planName + ' paketi i\u00e7in \u00f6deme oturumu ba\u015flatt\u0131m. Referans: ' + refCode + ', Tutar: ' + formatTL(total));
      var waNumber = ((window.AdimplanSite && window.AdimplanSite.whatsapp) || '905394933614');
      var waLink = el('a', 'display:inline-block;padding:8px 12px;border-radius:8px;background:#16a34a;color:#ffffff;text-decoration:none;font-weight:600;font-size:13px;max-width:100%;box-sizing:border-box;', 'WhatsApp ile Aktivasyon (' + waNumber + ')');
      waLink.href = 'https://' + 'wa.me/' + waNumber + '?text=' + waMsg;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      resultBox.appendChild(waLink);
    }

    startBtn.addEventListener('click', function () {
      var p = getSelectedPlan();
      var total = computeAmount(p);
      var apiBase = (window.ADIMPLAN_CONFIG && window.ADIMPLAN_CONFIG.apiUrl) ? String(window.ADIMPLAN_CONFIG.apiUrl).replace(/\/+$/, '') : '';
      var endpoint = apiBase + '/api/v1/billing/checkout-session';
      var fallbackRef = 'AP-PAY-' + Date.now().toString(36).toUpperCase();

      startBtn.disabled = true;
      startBtn.textContent = 'Haz\u0131rlan\u0131yor...';

      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: p.id, billing_cycle: state.cycle, amount_tl: total })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var ref = (data && (data.reference || data.reference_code || data.session_id)) || fallbackRef;
          showCheckoutResult(ref, p.name, total, '');
        })
        .catch(function () {
          showCheckoutResult(fallbackRef, p.name, total, '\u00c7evrimd\u0131\u015f\u0131 referans olu\u015fturuldu.');
        })
        .finally(function () {
          startBtn.disabled = false;
          startBtn.textContent = '\u00d6deme Oturumu Ba\u015flat';
        });
    });

    refreshSummary();
    host.appendChild(card);
  }

  /* Module 2: AI Weekly Schedule Generator (program.html) */
  function initProgramModule() {
    var path = (window.location && window.location.pathname || '').toLowerCase();
    if (path.indexOf('program') === -1) return;
    if (document.getElementById('ap-v3-ai-schedule-card')) return;

    var mainEl = document.querySelector('main') || document.body;
    if (!mainEl) return;

    var card = el('section', cardStyle());
    card.id = 'ap-v3-ai-schedule-card';
    card.appendChild(el('h3', 'margin:0 0 12px 0;font-size:18px;font-weight:700;', 'Yapay Zek\u00e2 Haftal\u0131k Program \u00dcretici'));

    var grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;max-width:100%;box-sizing:border-box;');

    function makeSelect(labelText, options) {
      var wrap = el('div', 'max-width:100%;box-sizing:border-box;');
      wrap.appendChild(el('label', 'display:block;font-size:13px;font-weight:600;margin-bottom:4px;', labelText));
      var sel = el('select', inputStyle());
      options.forEach(function (optText) {
        var o = el('option', '', optText);
        o.value = optText;
        sel.appendChild(o);
      });
      wrap.appendChild(sel);
      grid.appendChild(wrap);
      return sel;
    }

    var examSel = makeSelect('S\u0131nav T\u00fcr\u00fc', ['YKS Say\u0131sal', 'YKS E\u015fit A\u011f\u0131rl\u0131k', 'LGS', 'KPSS']);
    var hoursSel = makeSelect('G\u00fcnl\u00fck Saat', ['3', '4', '6', '8']);
    var weakSel = makeSelect('\u00d6ncelikli Zay\u0131f Ders', ['Matematik', 'T\u00fcrk\u00e7e / Paragraf', 'Fen Bilimleri', 'Sosyal Bilimler']);

    card.appendChild(grid);

    var btnRow = el('div', 'margin-top:14px;display:flex;flex-flow:row wrap;gap:10px;max-width:100%;box-sizing:border-box;');
    var genBtn = el('button', btnStyle(true), 'Otomatik Program Olu\u015ftur');
    genBtn.type = 'button';
    var csvBtn = el('button', btnStyle(false), 'CSV \u0130ndir (UTF-8)');
    csvBtn.type = 'button';
    csvBtn.style.display = 'none';
    btnRow.appendChild(genBtn);
    btnRow.appendChild(csvBtn);
    card.appendChild(btnRow);

    var listBox = el('div', 'margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;max-width:100%;box-sizing:border-box;');
    card.appendChild(listBox);

    var lastRows = [];

    genBtn.addEventListener('click', function () {
      var exam = examSel.value;
      var hours = parseInt(hoursSel.value, 10) || 4;
      var weak = weakSel.value;
      var days = ['Pazartesi', 'Sal\u0131', '\u00c7ar\u015famba', 'Per\u015fembe', 'Cuma', 'Cumartesi', 'Pazar'];
      var otherSubjects = ['Matematik', 'T\u00fcrk\u00e7e / Paragraf', 'Fen Bilimleri', 'Sosyal Bilimler'].filter(function (s) {
        return s !== weak;
      });

      while (listBox.firstChild) listBox.removeChild(listBox.firstChild);
      lastRows = [];

      days.forEach(function (day, idx) {
        var blocks = [];
        if (day === 'Pazar') {
          blocks.push(exam + ' Deneme S\u0131nav\u0131 + Analiz (' + Math.max(2, Math.floor(hours / 2)) + ' sa)');
          blocks.push(weak + ' Hata Telafisi (' + Math.max(1, hours - Math.max(2, Math.floor(hours / 2))) + ' sa)');
        } else {
          var weakHours = Math.max(2, Math.ceil(hours * 0.5));
          var restHours = Math.max(1, hours - weakHours);
          var secSubj = otherSubjects[idx % otherSubjects.length];
          blocks.push(weak + ' Odakl\u0131 Konu + Soru (' + weakHours + ' sa)');
          blocks.push(secSubj + ' Tekrar + Test (' + restHours + ' sa)');
        }

        lastRows.push([day, exam, String(hours) + ' sa', weak, blocks.join(' | ')]);

        var dayCard = el('div', 'padding:10px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;max-width:100%;box-sizing:border-box;');
        dayCard.appendChild(el('div', 'font-weight:700;font-size:14px;color:#1e293b;margin-bottom:4px;', day));
        blocks.forEach(function (b) {
          dayCard.appendChild(el('div', 'font-size:13px;color:#334155;margin-top:2px;', '- ' + b));
        });
        listBox.appendChild(dayCard);
      });

      csvBtn.style.display = 'inline-block';
    });

    csvBtn.addEventListener('click', function () {
      if (!lastRows.length) return;
      var header = ['G\u00fcn', 'S\u0131nav', 'G\u00fcnl\u00fck Saat', 'Zay\u0131f Ders', 'Bloklar'];
      var lines = [header].concat(lastRows).map(function (row) {
        return row.map(function (cell) {
          return '"' + String(cell).replace(/"/g, '""') + '"';
        }).join(',');
      });
      var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'adimplan-haftalik-program.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    mainEl.appendChild(card);
  }

  /* Module 3: Student Gamification & Badges (student.html) */
  function initStudentModule() {
    var path = (window.location && window.location.pathname || '').toLowerCase();
    if (path.indexOf('student') === -1) return;
    if (document.getElementById('ap-v3-gamification-card')) return;

    var container = document.querySelector('main .overflow-y-auto') || document.querySelector('main') || document.querySelector('#sec-home') || document.querySelector('#home') || document.body;
    if (!container) return;

    var card = el('section', cardStyle());
    card.id = 'ap-v3-gamification-card';
    card.appendChild(el('h3', 'margin:0 0 10px 0;font-size:18px;font-weight:700;', 'XP, Seri & Rozetlerim'));

    var statsLine = el('div', 'font-size:14px;font-weight:600;color:#1e293b;margin-bottom:8px;', '');
    card.appendChild(statsLine);

    var barWrap = el('div', 'width:100%;height:10px;border-radius:999px;background:#e2e8f0;overflow:hidden;margin-bottom:14px;');
    var barFill = el('div', 'height:100%;width:0%;background:#2563eb;transition:width 0.25s ease;');
    barWrap.appendChild(barFill);
    card.appendChild(barWrap);

    var badgesGrid = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;max-width:100%;box-sizing:border-box;');
    card.appendChild(badgesGrid);

    var badgeDefs = [
      { name: '\u0130lk Ad\u0131m', min: 1 },
      { name: 'Paragraf Ustas\u0131', min: 3 },
      { name: '5 G\u00fcnl\u00fck Seri', min: 5 },
      { name: 'Deneme Avc\u0131s\u0131', min: 8 }
    ];

    function updateGamification() {
      var checked = document.querySelectorAll('input[type="checkbox"]:checked').length;
      var xp = checked * 25;
      var level = Math.floor(xp / 100) + 1;
      var pct = xp % 100;

      statsLine.textContent = 'Seviye ' + level + ' | ' + xp + ' XP Puan\u0131 (' + checked + ' g\u00f6rev tamamland\u0131)';
      barFill.style.width = pct + '%';

      while (badgesGrid.firstChild) badgesGrid.removeChild(badgesGrid.firstChild);
      badgeDefs.forEach(function (b) {
        var unlocked = checked >= b.min;
        var bStyle = unlocked
          ? 'padding:10px;border-radius:10px;border:1px solid #16a34a;background:#f0fdf4;color:#166534;font-size:13px;font-weight:700;text-align:center;max-width:100%;box-sizing:border-box;'
          : 'padding:10px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;color:#64748b;font-size:13px;font-weight:600;text-align:center;max-width:100%;box-sizing:border-box;';
        var item = el('div', bStyle, b.name + (unlocked ? ' (A\u00e7\u0131k)' : ' (' + b.min + ' g\u00f6rev)'));
        badgesGrid.appendChild(item);
      });
    }

    document.addEventListener('change', function (e) {
      if (e.target && e.target.type === 'checkbox') {
        updateGamification();
      }
    });
    document.addEventListener('click', function (e) { if (e.target && (e.target.type === 'checkbox' || (e.target.closest && e.target.closest('input[type="checkbox"], label')))) { setTimeout(updateGamification, 0); } });
    
    container.appendChild(card);
    updateGamification();
  }

  function boot() {
    initPricingModule();
    initProgramModule();
    initStudentModule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
