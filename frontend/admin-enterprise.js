(function () {
  'use strict';

  function el(tag, css, text) {
    var node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function parseCsvRows(raw) {
    var lines = String(raw || '').split(/\r?\n/);
    var rows = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var cols = line.split(',').map(function (c) { return c.trim(); });
      if (i === 0 && /ad\s*soyad/i.test(cols[0] || '')) continue;
      rows.push({
        name: cols[0] || '-',
        exam: cols[1] || '-',
        branch: cols[2] || '-',
        teacher: cols[3] || '-',
        status: 'Geldi'
      });
    }
    return rows;
  }

  function init() {
    if (!document.body || document.getElementById('adimplanEnterpriseBar')) return;

    var students = [
      { name: 'Ayşe Yılmaz', exam: 'YKS', branch: '12-A', teacher: 'Ahmet Hoca', status: 'Geldi' },
      { name: 'Mehmet Demir', exam: 'LGS', branch: '8-B', teacher: 'Zeynep Hoca', status: 'Gelmedi' },
      { name: 'Elif Kaya', exam: 'YKS', branch: '12-B', teacher: 'Ahmet Hoca', status: 'İzinli' }
    ];

    var bar = el('div', 'position:fixed;bottom:18px;right:18px;z-index:9990;display:flex;align-items:center;gap:8px;background:#0f172a;color:#f8fafc;padding:10px 14px;border-radius:12px;box-shadow:0 10px 25px rgba(15,23,42,0.28);font-family:system-ui,-apple-system,sans-serif;font-size:13px;');
    bar.id = 'adimplanEnterpriseBar';
    var barLabel = el('span', 'font-weight:700;letter-spacing:0.2px;', 'Kurumsal Araçlar');
    var openCsvBtn = el('button', 'background:#2563eb;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;', 'Toplu CSV');
    var openAttBtn = el('button', 'background:#059669;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;', 'Günlük Yoklama');
    bar.appendChild(barLabel);
    bar.appendChild(openCsvBtn);
    bar.appendChild(openAttBtn);
    document.body.appendChild(bar);

    var backdrop = el('div', 'position:fixed;inset:0;z-index:9995;background:rgba(15,23,42,0.55);display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;');
    var modal = el('div', 'background:#ffffff;color:#0f172a;width:100%;max-width:760px;max-height:88vh;overflow:auto;border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.25);');

    var header = el('div', 'display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:14px;');
    var title = el('h3', 'margin:0;font-size:17px;font-weight:700;color:#0f172a;', 'Kurumsal Araçlar');
    var closeBtn = el('button', 'background:#f1f5f9;color:#334155;border:none;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer;', 'Kapat');
    header.appendChild(title);
    header.appendChild(closeBtn);
    modal.appendChild(header);

    var tabs = el('div', 'display:flex;gap:8px;margin-bottom:14px;');
    var tabCsv = el('button', 'padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;font-weight:600;cursor:pointer;', 'Toplu Öğrenci CSV İçe Aktarım');
    var tabAtt = el('button', 'padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;font-weight:600;cursor:pointer;', 'Günlük Yoklama & Devamsızlık Özeti');
    tabs.appendChild(tabCsv);
    tabs.appendChild(tabAtt);
    modal.appendChild(tabs);

    var csvPanel = el('div', 'display:block;');
    var csvHint = el('p', 'margin:0 0 8px 0;font-size:12px;color:#475569;', 'Format: Ad Soyad,Sınav,Şube,Öğretmen');
    var csvArea = el('textarea', 'width:100%;min-height:110px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-family:monospace;font-size:12px;box-sizing:border-box;');
    csvArea.value = 'Ad Soyad,Sınav,Şube,Öğretmen\nAyşe Yılmaz,YKS,12-A,Ahmet Hoca\nMehmet Demir,LGS,8-B,Zeynep Hoca\nElif Kaya,YKS,12-B,Ahmet Hoca';
    var csvActions = el('div', 'display:flex;gap:8px;margin:10px 0;');
    var previewBtn = el('button', 'background:#2563eb;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;', 'CSV Ayrıştır ve Önizle');
    var csvStatus = el('span', 'font-size:12px;color:#059669;align-self:center;font-weight:600;', '');
    csvActions.appendChild(previewBtn);
    csvActions.appendChild(csvStatus);
    var previewWrap = el('div', 'overflow-x:auto;border:1px solid #e2e8f0;border-radius:8px;');
    csvPanel.appendChild(csvHint);
    csvPanel.appendChild(csvArea);
    csvPanel.appendChild(csvActions);
    csvPanel.appendChild(previewWrap);

    var attPanel = el('div', 'display:none;');
    var attListWrap = el('div', 'overflow-x:auto;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:12px;');
    var summaryBtn = el('button', 'background:#059669;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;margin-right:8px;', 'Devamsızlık Mesajı Oluştur');
    var copyMsgBtn = el('button', 'background:#0f172a;color:#fff;border:none;border-radius:8px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;', 'Veli Mesajını Kopyala');
    var copyFeedback = el('span', 'margin-left:8px;font-size:12px;color:#059669;font-weight:600;', '');
    var msgBox = el('textarea', 'width:100%;min-height:95px;margin-top:10px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;box-sizing:border-box;');
    msgBox.readOnly = true;
    attPanel.appendChild(attListWrap);
    attPanel.appendChild(summaryBtn);
    attPanel.appendChild(copyMsgBtn);
    attPanel.appendChild(copyFeedback);
    attPanel.appendChild(msgBox);

    modal.appendChild(csvPanel);
    modal.appendChild(attPanel);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    function renderPreview(rows) {
      while (previewWrap.firstChild) previewWrap.removeChild(previewWrap.firstChild);
      var table = el('table', 'width:100%;border-collapse:collapse;font-size:12px;');
      var thead = el('thead', 'background:#f8fafc;');
      var headRow = el('tr', '');
      ['Ad Soyad', 'Sınav', 'Şube', 'Öğretmen'].forEach(function (h) {
        headRow.appendChild(el('th', 'text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;', h));
      });
      thead.appendChild(headRow);
      table.appendChild(thead);
      var tbody = el('tbody', '');
      rows.forEach(function (r) {
        var tr = el('tr', '');
        [r.name, r.exam, r.branch, r.teacher].forEach(function (val) {
          tr.appendChild(el('td', 'padding:8px;border-bottom:1px solid #f1f5f9;', val));
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      previewWrap.appendChild(table);
    }

    function renderAttendance() {
      while (attListWrap.firstChild) attListWrap.removeChild(attListWrap.firstChild);
      var table = el('table', 'width:100%;border-collapse:collapse;font-size:12px;');
      var thead = el('thead', 'background:#f8fafc;');
      var hr = el('tr', '');
      ['Öğrenci', 'Şube', 'Öğretmen', 'Durum'].forEach(function (h) {
        hr.appendChild(el('th', 'text-align:left;padding:8px;border-bottom:1px solid #e2e8f0;', h));
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody', '');
      students.forEach(function (st) {
        var tr = el('tr', '');
        tr.appendChild(el('td', 'padding:8px;border-bottom:1px solid #f1f5f9;font-weight:600;', st.name));
        tr.appendChild(el('td', 'padding:8px;border-bottom:1px solid #f1f5f9;', st.branch));
        tr.appendChild(el('td', 'padding:8px;border-bottom:1px solid #f1f5f9;', st.teacher));
        var tdSel = el('td', 'padding:8px;border-bottom:1px solid #f1f5f9;', '');
        var sel = el('select', 'padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;');
        ['Geldi', 'Gelmedi', 'İzinli'].forEach(function (optVal) {
          var opt = el('option', '', optVal);
          opt.value = optVal;
          if (st.status === optVal) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', function () {
          st.status = sel.value;
        });
        tdSel.appendChild(sel);
        tr.appendChild(tdSel);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      attListWrap.appendChild(table);
    }

    function buildSummaryMessage() {
      var today = new Date().toLocaleDateString('tr-TR');
      var absent = students.filter(function (s) { return s.status === 'Gelmedi'; });
      var excused = students.filter(function (s) { return s.status === 'İzinli'; });
      var presentCount = students.filter(function (s) { return s.status === 'Geldi'; }).length;
      var lines = ['Sayın Veli, ' + today + ' tarihli günlük yoklama özeti:'];
      lines.push('Katılan: ' + presentCount + ' | Gelmedi: ' + absent.length + ' | İzinli: ' + excused.length);
      absent.forEach(function (s) {
        lines.push('- ' + s.name + ' (' + s.branch + '): Bugünkü derse/etüde katılmadı (Gelmedi).');
      });
      excused.forEach(function (s) {
        lines.push('- ' + s.name + ' (' + s.branch + '): İzinli olarak kaydedildi.');
      });
      msgBox.value = lines.join('\n');
    }

    function switchTab(mode) {
      var isCsv = mode === 'csv';
      csvPanel.style.display = isCsv ? 'block' : 'none';
      attPanel.style.display = isCsv ? 'none' : 'block';
      tabCsv.style.background = isCsv ? '#2563eb' : '#f8fafc';
      tabCsv.style.color = isCsv ? '#ffffff' : '#0f172a';
      tabAtt.style.background = isCsv ? '#f8fafc' : '#059669';
      tabAtt.style.color = isCsv ? '#0f172a' : '#ffffff';
      if (!isCsv) {
        renderAttendance();
        buildSummaryMessage();
      }
    }

    previewBtn.addEventListener('click', function () {
      var parsed = parseCsvRows(csvArea.value);
      if (parsed.length > 0) students = parsed;
      renderPreview(parsed);
      csvStatus.textContent = parsed.length + ' öğrenci ayrıştırıldı ve yoklamaya aktarıldı.';
    });

    summaryBtn.addEventListener('click', buildSummaryMessage);

    copyMsgBtn.addEventListener('click', function () {
      if (!msgBox.value) buildSummaryMessage();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msgBox.value).then(function () {
          copyFeedback.textContent = 'Kopyalandı!';
        }).catch(function () {
          msgBox.select();
          copyFeedback.textContent = 'Seçildi (Ctrl+C ile kopyalayın).';
        });
      } else {
        msgBox.select();
        copyFeedback.textContent = 'Seçildi (Ctrl+C ile kopyalayın).';
      }
    });

    openCsvBtn.addEventListener('click', function () {
      backdrop.style.display = 'flex';
      switchTab('csv');
      renderPreview(parseCsvRows(csvArea.value));
    });
    openAttBtn.addEventListener('click', function () {
      backdrop.style.display = 'flex';
      switchTab('att');
    });
    tabCsv.addEventListener('click', function () { switchTab('csv'); });
    tabAtt.addEventListener('click', function () { switchTab('att'); });
    closeBtn.addEventListener('click', function () { backdrop.style.display = 'none'; });
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) backdrop.style.display = 'none';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
