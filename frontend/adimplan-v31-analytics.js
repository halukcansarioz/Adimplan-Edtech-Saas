(function () {
  'use strict';
  var path = (window.location.pathname || '').toLowerCase();
  if (path.indexOf('coach-panel.html') === -1 && path.indexOf('app.html') === -1) return;

  function init() {
    if (document.getElementById('adimplan-v31-root')) return;
    var target = document.querySelector('main') || document.querySelector('.container') || document.body;
    if (!target) return;

    var styleEl = document.createElement('style');
    styleEl.textContent = '@media print{body *{visibility:hidden!important;}#v31-print-area,#v31-print-area *{visibility:visible!important;}#v31-print-area{position:absolute;left:0;top:0;width:100%;background:#fff;padding:12px;}.v31-a4-card{page-break-inside:avoid;border:1px solid #cbd5e1;padding:16px;margin-bottom:14px;border-radius:8px;}}';
    document.head.appendChild(styleEl);

    var root = document.createElement('section');
    root.id = 'adimplan-v31-root';
    root.style.cssText = 'max-width:100%;box-sizing:border-box;overflow-x:hidden;margin:20px auto;padding:16px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;';

    function el(tag, css, text) {
      var n = document.createElement(tag);
      if (css) n.style.cssText = css;
      if (text !== undefined) n.textContent = text;
      return n;
    }

    var title = el('h2', 'margin:0 0 12px 0;font-size:18px;font-weight:700;', 'Ad\u0131mPlan v31 Analitik ve Raporlama');
    root.appendChild(title);

    var tabBar = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:16px;');
    var panels = [];
    var tabBtns = [];
    var tabNames = [
      '1) Deneme Kar\u015f\u0131la\u015ft\u0131rma',
      '2) Veli WhatsApp',
      '3) Toplu PDF Karne'
    ];

    function showTab(idx) {
      for (var i = 0; i < panels.length; i++) {
        panels[i].style.display = i === idx ? 'block' : 'none';
        tabBtns[i].style.background = i === idx ? '#2563eb' : '#f1f5f9';
        tabBtns[i].style.color = i === idx ? '#ffffff' : '#1e293b';
      }
    }

    for (var t = 0; t < tabNames.length; t++) {
      (function (idx) {
        var btn = el('button', 'padding:8px 10px;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;box-sizing:border-box;', tabNames[idx]);
        btn.type = 'button';
        btn.addEventListener('click', function () { showTab(idx); });
        tabBtns.push(btn);
        tabBar.appendChild(btn);
      })(t);
    }
    root.appendChild(tabBar);

    var p1 = el('div', 'max-width:100%;box-sizing:border-box;');
    var subjects = [
      { key: 'tr', label: 'T\u00fcrk\u00e7e', d1: '30', d2: '33' },
      { key: 'mat', label: 'Matematik', d1: '22', d2: '26' },
      { key: 'fen', label: 'Fen', d1: '14', d2: '16' },
      { key: 'sos', label: 'Sosyal', d1: '15', d2: '16' }
    ];
    var grid1 = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px;');
    var inputs1 = {};
    var inputs2 = {};

    function makeExamBox(heading, store, isSecond) {
      var box = el('div', 'padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;box-sizing:border-box;');
      box.appendChild(el('div', 'font-weight:600;font-size:14px;margin-bottom:8px;', heading));
      for (var i = 0; i < subjects.length; i++) {
        var s = subjects[i];
        var row = el('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;');
        row.appendChild(el('label', 'font-size:13px;', s.label));
        var inp = el('input', 'width:68px;padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font-size:13px;box-sizing:border-box;');
        inp.type = 'number';
        inp.step = '0.25';
        inp.value = isSecond ? s.d2 : s.d1;
        store[s.key] = inp;
        row.appendChild(inp);
        box.appendChild(row);
      }
      return box;
    }

    grid1.appendChild(makeExamBox('1. Deneme Netleri', inputs1, false));
    grid1.appendChild(makeExamBox('2. Deneme Netleri', inputs2, true));
    p1.appendChild(grid1);

    var cmpBtn = el('button', 'padding:8px 14px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;margin-bottom:12px;', 'Kar\u015f\u0131la\u015ft\u0131r');
    cmpBtn.type = 'button';
    p1.appendChild(cmpBtn);

    var badgeRow = el('div', 'margin-bottom:10px;');
    p1.appendChild(badgeRow);
    var chartWrap = el('div', 'width:100%;max-width:100%;overflow-x:auto;box-sizing:border-box;');
    p1.appendChild(chartWrap);

    function renderChart() {
      badgeRow.textContent = '';
      chartWrap.textContent = '';
      var sum1 = 0, sum2 = 0;
      var vals = [];
      var maxV = 10;
      for (var i = 0; i < subjects.length; i++) {
        var k = subjects[i].key;
        var v1 = parseFloat(inputs1[k].value) || 0;
        var v2 = parseFloat(inputs2[k].value) || 0;
        sum1 += v1;
        sum2 += v2;
        if (v1 > maxV) maxV = v1;
        if (v2 > maxV) maxV = v2;
        vals.push({ label: subjects[i].label, v1: v1, v2: v2 });
      }
      var diff = sum2 - sum1;
      var sign = diff >= 0 ? '+' : '';
      var badge = el('span', 'display:inline-block;padding:4px 10px;border-radius:999px;font-size:13px;font-weight:700;background:' + (diff >= 0 ? '#dcfce7' : '#fee2e2') + ';color:' + (diff >= 0 ? '#166534' : '#991b1b') + ';', 'Toplam Net Fark\u0131: ' + sign + diff.toFixed(2) + ' (' + sum1.toFixed(2) + ' -> ' + sum2.toFixed(2) + ')');
      badgeRow.appendChild(badge);

      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 360 170');
      svg.setAttribute('width', '100%');
      svg.style.cssText = 'max-width:480px;height:auto;display:block;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;';

      for (var j = 0; j < vals.length; j++) {
        var gx = 24 + j * 84;
        var h1 = Math.max(2, (vals[j].v1 / maxV) * 105);
        var h2 = Math.max(2, (vals[j].v2 / maxV) * 105);

        var r1 = document.createElementNS(ns, 'rect');
        r1.setAttribute('x', String(gx));
        r1.setAttribute('y', String(130 - h1));
        r1.setAttribute('width', '24');
        r1.setAttribute('height', String(h1));
        r1.setAttribute('fill', '#94a3b8');
        r1.setAttribute('rx', '3');
        svg.appendChild(r1);

        var r2 = document.createElementNS(ns, 'rect');
        r2.setAttribute('x', String(gx + 28));
        r2.setAttribute('y', String(130 - h2));
        r2.setAttribute('width', '24');
        r2.setAttribute('height', String(h2));
        r2.setAttribute('fill', '#2563eb');
        r2.setAttribute('rx', '3');
        svg.appendChild(r2);

        var t1 = document.createElementNS(ns, 'text');
        t1.setAttribute('x', String(gx + 12));
        t1.setAttribute('y', String(126 - h1));
        t1.setAttribute('text-anchor', 'middle');
        t1.setAttribute('font-size', '9');
        t1.setAttribute('fill', '#334155');
        t1.textContent = String(vals[j].v1);
        svg.appendChild(t1);

        var t2 = document.createElementNS(ns, 'text');
        t2.setAttribute('x', String(gx + 40));
        t2.setAttribute('y', String(126 - h2));
        t2.setAttribute('text-anchor', 'middle');
        t2.setAttribute('font-size', '9');
        t2.setAttribute('fill', '#1d4ed8');
        t2.textContent = String(vals[j].v2);
        svg.appendChild(t2);

        var lbl = document.createElementNS(ns, 'text');
        lbl.setAttribute('x', String(gx + 26));
        lbl.setAttribute('y', '150');
        lbl.setAttribute('text-anchor', 'middle');
        lbl.setAttribute('font-size', '10');
        lbl.setAttribute('fill', '#0f172a');
        lbl.textContent = vals[j].label;
        svg.appendChild(lbl);
      }
      chartWrap.appendChild(svg);
    }

    cmpBtn.addEventListener('click', renderChart);
    renderChart();
    panels.push(p1);
    root.appendChild(p1);

    var p2 = el('div', 'max-width:100%;box-sizing:border-box;');
    var form2 = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:10px;');

    var stNameInp = el('input', 'width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;box-sizing:border-box;');
    stNameInp.type = 'text';
    stNameInp.placeholder = '\u00d6\u011frenci Ad\u0131';
    form2.appendChild(stNameInp);

    var typeSel = el('select', 'width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;box-sizing:border-box;background:#fff;');
    var optList = [
      'Haftal\u0131k Geli\u015fim \u00d6zeti',
      'Deneme S\u0131nav\u0131 Hat\u0131rlatmas\u0131',
      'Devams\u0131zl\u0131k / Kat\u0131l\u0131m Bildirimi'
    ];
    for (var o = 0; o < optList.length; o++) {
      var opt = document.createElement('option');
      opt.value = optList[o];
      opt.textContent = optList[o];
      typeSel.appendChild(opt);
    }
    form2.appendChild(typeSel);

    var phoneInp = el('input', 'width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;box-sizing:border-box;');
    phoneInp.type = 'tel';
    phoneInp.placeholder = 'Veli Telefonu (905xxxxxxxxx)';
    form2.appendChild(phoneInp);
    p2.appendChild(form2);

    var genBtn = el('button', 'padding:8px 14px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;margin-bottom:10px;', 'Mesaj Olu\u015ftur');
    genBtn.type = 'button';
    p2.appendChild(genBtn);

    var msgBox = el('textarea', 'width:100%;min-height:90px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;box-sizing:border-box;margin-bottom:10px;');
    p2.appendChild(msgBox);

    var actRow2 = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;');
    var waLink = el('a', 'display:inline-block;text-align:center;padding:8px 12px;background:#16a34a;color:#fff;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none;box-sizing:border-box;', 'WhatsApp ile G\u00f6nder');
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.href = 'https://wa.me/';

    var copyBtn = el('button', 'padding:8px 12px;background:#e2e8f0;color:#0f172a;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;box-sizing:border-box;', 'Kopyala');
    copyBtn.type = 'button';

    actRow2.appendChild(waLink);
    actRow2.appendChild(copyBtn);
    p2.appendChild(actRow2);

    function buildMessage() {
      var sName = (stNameInp.value || '').trim() || '\u00d6\u011frencimiz';
      var kind = typeSel.value;
      var text = '';
      if (kind === optList[0]) {
        text = 'Say\u0131n Veli, ' + sName + ' adl\u0131 \u00f6\u011frencimizin haftal\u0131k \u00e7al\u0131\u015fma plan\u0131 ve ders takip \u00f6zeti sistemimizde g\u00fcncellenmi\u015ftir. Deste\u011finiz i\u00e7in te\u015fekk\u00fcr ederiz.';
      } else if (kind === optList[1]) {
        text = 'Say\u0131n Veli, ' + sName + ' adl\u0131 \u00f6\u011frencimizin yakla\u015fan deneme s\u0131nav\u0131 program\u0131n\u0131 hat\u0131rlatmak isteriz. S\u0131nav saatinden 15 dakika \u00f6nce haz\u0131r olmas\u0131n\u0131 rica ederiz.';
      } else {
        text = 'Say\u0131n Veli, ' + sName + ' adl\u0131 \u00f6\u011frencimizin bug\u00fcnk\u00fc ders/et\u00fct kat\u0131l\u0131m durumunu bilgilerinize sunar\u0131z. Detaylar i\u00e7in ko\u00e7unuzla ileti\u015fime ge\u00e7ebilirsiniz.';
      }
      msgBox.value = text;
      var digits = (phoneInp.value || '').replace(/\D/g, '');
      waLink.href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text);
    }

    genBtn.addEventListener('click', buildMessage);
    phoneInp.addEventListener('input', function () {
      var digits = (phoneInp.value || '').replace(/\D/g, '');
      waLink.href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(msgBox.value || '');
    });
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msgBox.value || '');
      }
      copyBtn.textContent = 'Kopyaland\u0131';
      setTimeout(function () { copyBtn.textContent = 'Kopyala'; }, 1500);
    });

    panels.push(p2);
    root.appendChild(p2);

    var p3 = el('div', 'max-width:100%;box-sizing:border-box;');
    p3.appendChild(el('div', 'font-size:12px;color:#475569;margin-bottom:6px;', 'Her sat\u0131r: \u00d6\u011frenci Ad\u0131; Hedef; Son Net; Haftal\u0131k G\u00f6rev %'));

    var batchArea = el('textarea', 'width:100%;min-height:96px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;box-sizing:border-box;margin-bottom:10px;');
    batchArea.value = '\u00d6\u011frenci 1; Say\u0131sal 300; 78.5; 90\n\u00d6\u011frenci 2; E\u015fit A\u011f\u0131rl\u0131k 320; 82.0; 95';
    p3.appendChild(batchArea);

    var printBtn = el('button', 'padding:8px 14px;background:#0f172a;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;margin-bottom:12px;', 'Toplu Karne \u00d6nizle & PDF Yazd\u0131r');
    printBtn.type = 'button';
    p3.appendChild(printBtn);

    var printArea = el('div', 'max-width:100%;box-sizing:border-box;');
    printArea.id = 'v31-print-area';
    p3.appendChild(printArea);

    printBtn.addEventListener('click', function () {
      printArea.textContent = '';
      var lines = (batchArea.value || '').split(/\r?\n/);
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;
        var parts = line.split(';');
        var name = (parts[0] || '').trim() || ('\u00d6\u011frenci ' + (i + 1));
        var goal = (parts[1] || '').trim() || '-';
        var net = (parts[2] || '').trim() || '-';
        var pct = (parts[3] || '').trim() || '-';

        var card = el('div', 'border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin-bottom:10px;background:#f8fafc;box-sizing:border-box;');
        card.className = 'v31-a4-card';
        card.appendChild(el('div', 'font-weight:700;font-size:15px;margin-bottom:6px;color:#0f172a;', 'Ad\u0131mPlan Geli\u015fim Karnesi - ' + name));
        card.appendChild(el('div', 'font-size:13px;margin-bottom:3px;', 'Hedef: ' + goal));
        card.appendChild(el('div', 'font-size:13px;margin-bottom:3px;', 'Son Deneme Neti: ' + net));
        card.appendChild(el('div', 'font-size:13px;', 'Haftal\u0131k G\u00f6rev Tamamlama: %' + pct));
        printArea.appendChild(card);
      }
      window.print();
    });

    panels.push(p3);
    root.appendChild(p3);

    showTab(0);
    target.appendChild(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
