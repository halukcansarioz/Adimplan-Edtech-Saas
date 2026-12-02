(function () {
  'use strict';

  function downloadCsv(filename, content) {
    var blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function ensureBanner() {
    var existing = document.getElementById('opticalStatusBanner');
    if (existing) return existing;
    var host = document.querySelector('main') || document.body;
    var banner = document.createElement('div');
    banner.id = 'opticalStatusBanner';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.style.cssText = 'display:none;margin:0 0 14px 0;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:500;max-width:100%;box-sizing:border-box';
    host.insertBefore(banner, host.firstChild);
    return banner;
  }

  var hideTimer = null;
  function showStatus(text, type) {
    var banner = ensureBanner();
    var styles = {
      error: { bg: '#fef2f2', fg: '#b91c1c', border: '#fecaca' },
      warn: { bg: '#fffbeb', fg: '#b45309', border: '#fde68a' },
      ok: { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0' }
    };
    var st = styles[type] || styles.ok;
    banner.style.background = st.bg;
    banner.style.color = st.fg;
    banner.style.border = '1px solid ' + st.border;
    banner.textContent = text;
    banner.style.display = 'block';
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { banner.style.display = 'none'; }, 5500);
  }

  function makeBtn(id, label) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = id;
    btn.textContent = label;
    btn.style.cssText = 'padding:7px 12px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;font-size:12px;font-weight:600;cursor:pointer';
    return btn;
  }

  function mountTemplateButtons() {
    var keyRef = document.getElementById('loadSampleKeyBtn');
    if (keyRef && keyRef.parentNode && !document.getElementById('downloadKeyTemplateBtn')) {
      var keyBtn = makeBtn('downloadKeyTemplateBtn', '\u00d6rnek Anahtar \u015eablonu (.csv)');
      keyBtn.addEventListener('click', function () {
        var csv = 'soru,cevap\n1,A\n2,B\n3,C\n4,D\n5,E\n6,A\n7,C\n8,B\n9,D\n10,E\n11,B\n12,A\n13,D\n14,C\n15,E\n16,A\n17,B\n18,D\n19,C\n20,A\n';
        downloadCsv('adimplan-ornek-cevap-anahtari.csv', csv);
        showStatus('\u00d6rnek cevap anahtar\u0131 CSV \u015fablonu indirildi.', 'ok');
      });
      keyRef.parentNode.insertBefore(keyBtn, keyRef.nextSibling);
    }

    var stuRef = document.getElementById('loadSampleStudentsBtn');
    if (stuRef && stuRef.parentNode && !document.getElementById('downloadStudentsTemplateBtn')) {
      var stuBtn = makeBtn('downloadStudentsTemplateBtn', '\u00d6rnek \u00d6\u011frenci \u015eablonu (.csv)');
      stuBtn.addEventListener('click', function () {
        var csv = 'ogrenci,cevaplar\nAli Y\u0131lmaz,A,B,C,D,E,A,C,B,D,E,B,A,D,C,E,A,B,D,C,A\nAy\u015fe Demir,A,B,C,D,-,A,C,B,D,A,B,A,D,C,E,A,B,-,C,A\nMehmet Kaya,A,C,C,D,E,A,B,B,D,E,B,A,D,C,-,A,B,D,C,A\n';
        downloadCsv('adimplan-ornek-ogrenci-cevaplari.csv', csv);
        showStatus('\u00d6rnek \u00f6\u011frenci cevaplar\u0131 CSV \u015fablonu indirildi.', 'ok');
      });
      stuRef.parentNode.insertBefore(stuBtn, stuRef.nextSibling);
    }
  }

  function bindValidationFeedback() {
    var addBtn = document.getElementById('addStudentBtn');
    var stuInput = document.getElementById('newStudentName');
    if (addBtn && stuInput) {
      addBtn.addEventListener('click', function () {
        if (!stuInput.value.trim()) {
          showStatus('L\u00fctfen eklemek i\u00e7in ge\u00e7erli bir \u00f6\u011frenci ad\u0131 girin.', 'warn');
        }
      }, true);
    }

    var quickBtn = document.getElementById('applyQuickKeyBtn');
    var quickIn = document.getElementById('quickKeyInput');
    if (quickBtn && quickIn) {
      quickBtn.addEventListener('click', function () {
        var cleaned = quickIn.value.trim().toUpperCase().replace(/[^A-E]/g, '');
        if (!cleaned) {
          showStatus('Ge\u00e7erli cevap anahtar\u0131 bulunamad\u0131 (A-E harfleri kullan\u0131n).', 'error');
        } else {
          showStatus(cleaned.length + ' soruluk cevap anahtar\u0131 uyguland\u0131.', 'ok');
        }
      }, true);
    }

    function watchCsvInput(id, label) {
      var inp = document.getElementById(id);
      if (!inp) return;
      inp.addEventListener('change', function () {
        var file = inp.files && inp.files[0];
        if (!file) return;
        if (file.size === 0) {
          showStatus(label + ' dosyas\u0131 bo\u015f g\u00f6r\u00fcn\u00fcyor.', 'error');
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          showStatus(label + ' dosyas\u0131 2 MB s\u0131n\u0131r\u0131n\u0131 a\u015f\u0131yor.', 'error');
          return;
        }
        showStatus(label + ' y\u00fcklendi: ' + file.name, 'ok');
      });
    }

    watchCsvInput('keyCsvInput', 'Cevap anahtar\u0131 CSV');
    watchCsvInput('studentsCsvInput', '\u00d6\u011frenci cevaplar\u0131 CSV');
  }

  function init() {
    mountTemplateButtons();
    bindValidationFeedback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
