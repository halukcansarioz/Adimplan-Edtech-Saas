(function () {
  'use strict';

  var page = (window.location.pathname.split('/').pop() || '').toLowerCase();

  function el(tag, text, css) {
    var node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (css) node.style.cssText = css;
    return node;
  }

  function cardStyle() {
    return 'max-width:100%;box-sizing:border-box;overflow-x:hidden;margin:20px auto;padding:16px;border-radius:14px;border:1px solid #e2e8f0;background:#ffffff;color:#0f172a;font-family:inherit;';
  }

  function btnStyle(active) {
    return 'padding:8px 12px;border-radius:8px;border:1px solid ' + (active ? '#4f46e5' : '#cbd5e1') + ';background:' + (active ? '#4f46e5' : '#f8fafc') + ';color:' + (active ? '#ffffff' : '#0f172a') + ';cursor:pointer;font-size:13px;font-weight:600;max-width:100%;box-sizing:border-box;';
  }

  function mountToMain(node) {
    var target = document.querySelector('main') || document.querySelector('.container') || document.body;
    if (target) target.appendChild(node);
  }

  function initStudentBank() {
    if (document.getElementById('adimplan-v32-study-bank')) return;
    var data = {
      'TYT Matematik': {
        summary: 'Temel Kavramlar ve Oran-Orant\u0131: \u0130\u015flem \u00f6nceli\u011fi (parantez, \u00fcs, \u00e7arpma/b\u00f6lme, toplama/\u00e7\u0131karma) ve do\u011fru/ters orant\u0131 problemlerinde birim de\u011fer bulma temeldir.',
        questions: [
          { q: '1) 3x + 6 = 21 ise x ka\u00e7t\u0131r?', opts: ['3', '5', '7'], ans: 1, exp: '3x = 15 oldu\u011fundan x = 5 bulunur.' },
          { q: '2) 2/5 oran\u0131ndaki iki say\u0131n\u0131n toplam\u0131 35 ise b\u00fcy\u00fck say\u0131 ka\u00e7t\u0131r?', opts: ['10', '20', '25'], ans: 2, exp: '2k + 5k = 35 => k = 5, b\u00fcy\u00fck say\u0131 5k = 25.' },
          { q: '3) En k\u00fc\u00e7\u00fck asal say\u0131 hangisidir?', opts: ['1', '2', '3'], ans: 1, exp: '2 hem en k\u00fc\u00e7\u00fck hem tek \u00e7ift asal say\u0131d\u0131r.' }
        ]
      },
      'TYT T\u00fcrk\u00e7e': {
        summary: 'Paragraf ve Yaz\u0131m Kurallar\u0131: Ana d\u00fc\u015f\u00fcnceyi bulurken son c\u00fcmleye ve ba\u011fla\u00e7lara odaklan\u0131n; ba\u011fla\u00e7 olan "de/da" her zaman ayr\u0131 yaz\u0131l\u0131r.',
        questions: [
          { q: '1) Hangisinde "ki" ba\u011flac\u0131 do\u011fru yaz\u0131lm\u0131\u015ft\u0131r?', opts: ['Evdeki hesap', 'Duydumki gelmi\u015f', 'Seninki g\u00fczel'], ans: 0, exp: '"Evdeki" s\u00f6zc\u00fc\u011f\u00fcnde -ki s\u0131fat yapan ektir ve biti\u015fik yaz\u0131l\u0131r.' },
          { q: '2) A\u015fa\u011f\u0131dakilerden hangisi fiilimsidir?', opts: ['Ko\u015farak', 'Masa', 'G\u00fczel'], ans: 0, exp: '"-arak" zarf-fiil ekidir.' },
          { q: '3) Hangisi nesnel bir yarg\u0131d\u0131r?', opts: ['Harika bir roman', 'Kitap 200 sayfadan olu\u015fur', 'En iyi film budur'], ans: 1, exp: 'Sayfa say\u0131s\u0131 kan\u0131tlanabilir nesnel bilgidir.' }
        ]
      },
      'TYT Fen': {
        summary: 'Madde ve H\u00fcre: \u00d6zk\u00fctle d = m/V form\u00fcl\u00fcyle hesaplan\u0131r; \u00f6karyot h\u00fccrelerde zarla \u00e7evrili \u00e7ekirdek bulunur.',
        questions: [
          { q: '1) K\u00fctlesi 40 g, hacmi 8 cm3 olan maddenin \u00f6zk\u00fctlesi ka\u00e7t\u0131r?', opts: ['4 g/cm3', '5 g/cm3', '8 g/cm3'], ans: 1, exp: 'd = 40 / 8 = 5 g/cm3 bulunur.' },
          { q: '2) Suyun kimyasal form\u00fcl\u00fc nedir?', opts: ['CO2', 'H2O', 'NaCl'], ans: 1, exp: 'Su iki hidrojen ve bir oksijen atomundan olu\u015fur (H2O).' },
          { q: '3) H\u00fccrede enerji \u00fcretiminden sorumlu organel hangisidir?', opts: ['Mitokondri', 'Ribozom', 'Golgi'], ans: 0, exp: 'Mitokondri ATP sentezi ile enerji \u00fcretir.' }
        ]
      }
    };

    var box = el('section', null, cardStyle());
    box.id = 'adimplan-v32-study-bank';
    box.appendChild(el('h3', 'Konu \u00d6zeti & Mini Soru Bankas\u0131', 'margin:0 0 10px 0;font-size:17px;font-weight:700;'));

    var tabs = el('div', null, 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px;max-width:100%;box-sizing:border-box;');
    var summaryBox = el('p', '', 'margin:0 0 12px 0;padding:10px 12px;border-radius:10px;background:#f1f5f9;font-size:13px;line-height:1.5;max-width:100%;box-sizing:border-box;');
    var scoreEl = el('div', 'Skor: 0 / 3', 'font-size:13px;font-weight:700;color:#4f46e5;margin-bottom:10px;');
    var qWrap = el('div', null, 'display:flex;flex-direction:column;gap:10px;max-width:100%;box-sizing:border-box;');

    var subjects = Object.keys(data);
    var currentSub = subjects[0];

    function renderSubject(sub) {
      currentSub = sub;
      while (tabs.firstChild) tabs.removeChild(tabs.firstChild);
      subjects.forEach(function (s) {
        var b = el('button', s, btnStyle(s === currentSub));
        b.type = 'button';
        b.addEventListener('click', function () { renderSubject(s); });
        tabs.appendChild(b);
      });

      var item = data[currentSub];
      summaryBox.textContent = item.summary;
      var score = 0;
      var answered = {};
      scoreEl.textContent = 'Skor: 0 / ' + item.questions.length;

      while (qWrap.firstChild) qWrap.removeChild(qWrap.firstChild);
      item.questions.forEach(function (qObj, qi) {
        var qCard = el('div', null, 'padding:10px;border:1px solid #e2e8f0;border-radius:10px;max-width:100%;box-sizing:border-box;');
        qCard.appendChild(el('div', qObj.q, 'font-size:13px;font-weight:600;margin-bottom:8px;'));
        var optRow = el('div', null, 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:6px;max-width:100%;box-sizing:border-box;');
        var fb = el('div', '', 'font-size:12px;margin-top:4px;');

        qObj.opts.forEach(function (optText, oi) {
          var ob = el('button', optText, btnStyle(false));
          ob.type = 'button';
          ob.addEventListener('click', function () {
            if (answered[qi]) return;
            answered[qi] = true;
            var ok = oi === qObj.ans;
            if (ok) score += 1;
            scoreEl.textContent = 'Skor: ' + score + ' / ' + item.questions.length;
            ob.style.background = ok ? '#16a34a' : '#dc2626';
            ob.style.color = '#ffffff';
            ob.style.borderColor = ok ? '#16a34a' : '#dc2626';
            fb.textContent = (ok ? 'Do\u011fru! ' : 'Yanl\u0131\u015f. ') + qObj.exp;
            fb.style.color = ok ? '#15803d' : '#b91c1c';
          });
          optRow.appendChild(ob);
        });
        qCard.appendChild(optRow);
        qCard.appendChild(fb);
        qWrap.appendChild(qCard);
      });
    }

    box.appendChild(tabs);
    box.appendChild(summaryBox);
    box.appendChild(scoreEl);
    box.appendChild(qWrap);
    renderSubject(currentSub);
    mountToMain(box);
  }

  function initCoachKpi() {
    if (document.getElementById('adimplan-v32-coach-kpi')) return;
    var box = el('section', null, cardStyle());
    box.id = 'adimplan-v32-coach-kpi';
    box.appendChild(el('h3', 'Ko\u00e7 Performans Raporu', 'margin:0 0 10px 0;font-size:17px;font-weight:700;'));

    var metrics = [
      { label: 'Aktif \u00d6\u011frenci', val: '24' },
      { label: 'Ort. G\u00f6rev Tamamlama', val: '%84' },
      { label: 'Haftal\u0131k G\u00f6r\u00fc\u015fme', val: '18' }
    ];
    var grid = el('div', null, 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px;max-width:100%;box-sizing:border-box;');
    metrics.forEach(function (m) {
      var c = el('div', null, 'padding:10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;max-width:100%;box-sizing:border-box;');
      c.appendChild(el('div', m.val, 'font-size:18px;font-weight:700;color:#4f46e5;'));
      c.appendChild(el('div', m.label, 'font-size:12px;color:#475569;margin-top:2px;'));
      grid.appendChild(c);
    });
    box.appendChild(grid);

    var csvBtn = el('button', 'Performans CSV \u0130ndir', btnStyle(true));
    csvBtn.type = 'button';
    csvBtn.addEventListener('click', function () {
      var rows = [
        ['Metrik', 'De\u011fer'],
        ['Aktif \u00d6\u011frenci Say\u0131s\u0131', '24'],
        ['Ortalama G\u00f6rev Tamamlama (%)', '84'],
        ['Haftal\u0131k G\u00f6r\u00fc\u015fme Say\u0131s\u0131', '18']
      ];
      var csv = '\uFEFF' + rows.map(function (r) { return r.join(';'); }).join('\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'koc-performans-raporu.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    box.appendChild(csvBtn);
    mountToMain(box);
  }

  function initParentReminder() {
    if (document.getElementById('adimplan-v32-parent-reminder')) return;
    var box = el('section', null, cardStyle());
    box.id = 'adimplan-v32-parent-reminder';
    box.appendChild(el('h3', 'Veli Bildirim Hat\u0131rlat\u0131c\u0131s\u0131', 'margin:0 0 8px 0;font-size:17px;font-weight:700;'));

    var statusText = function () {
      if (!('Notification' in window)) return 'Taray\u0131c\u0131 bildirimleri desteklenmiyor.';
      if (Notification.permission === 'granted') return 'Bildirim izni aktif. Her Pazar 15:00 haftal\u0131k veli \u00f6zeti hat\u0131rlat\u0131lacak.';
      if (Notification.permission === 'denied') return 'Bildirim izni reddedildi. Taray\u0131c\u0131 ayarlar\u0131ndan a\u00e7abilirsiniz.';
      return 'Pazar 15:00 haftal\u0131k veli \u00f6zeti i\u00e7in bildirim izni bekleniyor.';
    };

    var info = el('p', statusText(), 'margin:0 0 10px 0;font-size:13px;color:#334155;line-height:1.5;');
    var btn = el('button', 'Bildirim \u0130zni \u0130ste (Pazar 15:00)', btnStyle(true));
    btn.type = 'button';
    btn.addEventListener('click', function () {
      if (!('Notification' in window)) {
        info.textContent = statusText();
        return;
      }
      Notification.requestPermission().then(function () {
        info.textContent = statusText();
      });
    });

    box.appendChild(info);
    box.appendChild(btn);
    mountToMain(box);
  }

  function boot() {
    if (page === 'student.html') initStudentBank();
    else if (page === 'coach-panel.html') initCoachKpi();
    else if (page === 'parent-report.html') initParentReminder();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
