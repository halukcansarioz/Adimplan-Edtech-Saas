(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_kronometre_history';
  var SECTIONS = [
    { key: 'turkce', label: 'Türkçe', questions: 40, idealMaxSec: 75, warnMaxSec: 95 },
    { key: 'sosyal', label: 'Sosyal', questions: 20, idealMaxSec: 60, warnMaxSec: 80 },
    { key: 'matematik', label: 'Matematik', questions: 40, idealMaxSec: 95, warnMaxSec: 120 },
    { key: 'fen', label: 'Fen', questions: 20, idealMaxSec: 75, warnMaxSec: 95 }
  ];

  function injectStyles() {
    if (document.getElementById('ka-analytics-styles')) return;
    var style = document.createElement('style');
    style.id = 'ka-analytics-styles';
    style.textContent =
      '.ka-card, .ka-card * { box-sizing: border-box; max-width: 100%; }\n' +
      '.ka-card { background: var(--surface, #ffffff); color: var(--text-main, #0f172a); border: 1px solid var(--border, #e2dfd7); border-radius: 16px; padding: 18px; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); width: 100%; overflow: hidden; }\n' +
      '.ka-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; }\n' +
      '.ka-title { margin: 0; font-size: 1.05rem; font-weight: 700; color: var(--text-main, #0f172a); }\n' +
      '.ka-subtitle { margin: 4px 0 0; font-size: 0.86rem; color: var(--text-muted, #475569); }\n' +
      '.ka-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 14px; }\n' +
      '.ka-box { background: var(--surface-soft, #f3f1eb); border: 1px solid var(--border, #e2dfd7); border-radius: 12px; padding: 12px; min-width: 0; }\n' +
      '.ka-label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-main, #0f172a); margin-bottom: 6px; }\n' +
      '.ka-input { width: 100%; padding: 9px 10px; border: 1px solid var(--border, #e2dfd7); border-radius: 8px; background: var(--surface, #ffffff); color: var(--text-main, #0f172a); font-size: 0.92rem; }\n' +
      '.ka-metric-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 8px; font-size: 0.84rem; }\n' +
      '.ka-speed { font-weight: 700; color: var(--text-main, #0f172a); }\n' +
      '.ka-badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.76rem; font-weight: 700; }\n' +
      '.ka-badge-ideal { background: #095c47; color: #ffffff; }\n' +
      '.ka-badge-warn { background: #92400e; color: #ffffff; }\n' +
      '.ka-badge-slow { background: #991b1b; color: #ffffff; }\n' +
      '.ka-badge-idle { background: var(--border, #e2dfd7); color: var(--text-main, #0f172a); }\n' +
      '.ka-summary { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; padding: 12px; border-radius: 12px; background: var(--surface-soft, #f3f1eb); border: 1px solid var(--border, #e2dfd7); margin-bottom: 14px; font-size: 0.9rem; }\n' +
      '.ka-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 16px; }\n' +
      '.ka-name-input { flex: 1 1 200px; min-width: 0; padding: 9px 10px; border: 1px solid var(--border, #e2dfd7); border-radius: 8px; background: var(--surface, #ffffff); color: var(--text-main, #0f172a); font-size: 0.9rem; }\n' +
      '.ka-btn { padding: 9px 14px; border-radius: 10px; border: 1px solid transparent; font-size: 0.88rem; font-weight: 600; cursor: pointer; }\n' +
      '.ka-btn-primary { background: var(--emerald-dark, #095c47); color: #ffffff; }\n' +
      '.ka-btn-secondary { background: var(--surface-soft, #f3f1eb); color: var(--text-main, #0f172a); border-color: var(--border, #e2dfd7); }\n' +
      '.ka-btn-danger { background: #991b1b; color: #ffffff; padding: 5px 10px; font-size: 0.78rem; border-radius: 8px; }\n' +
      '.ka-table-wrap { width: 100%; overflow-x: auto; }\n' +
      '.ka-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }\n' +
      '.ka-table th, .ka-table td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--border, #e2dfd7); white-space: nowrap; color: var(--text-main, #0f172a); }\n' +
      '.ka-table th { color: var(--text-muted, #475569); font-weight: 600; }\n' +
      '.ka-empty { margin: 0; font-size: 0.86rem; color: var(--text-muted, #475569); }';
    document.head.appendChild(style);
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      // storage full or unavailable
    }
  }

  function evaluateSpeed(minutes, section) {
    if (!minutes || minutes <= 0) {
      return { secPerQ: null, status: 'Bekleniyor', badgeClass: 'ka-badge ka-badge-idle' };
    }
    var secPerQ = (minutes * 60) / section.questions;
    if (secPerQ <= section.idealMaxSec) {
      return { secPerQ: secPerQ, status: 'İdeal Hız', badgeClass: 'ka-badge ka-badge-ideal' };
    }
    if (secPerQ <= section.warnMaxSec) {
      return { secPerQ: secPerQ, status: 'Orta Hız', badgeClass: 'ka-badge ka-badge-warn' };
    }
    return { secPerQ: secPerQ, status: 'Yavaş', badgeClass: 'ka-badge ka-badge-slow' };
  }

  function csvEscape(val) {
    var str = String(val == null ? '' : val);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function downloadCsv(history) {
    if (!history.length) return;
    var headers = ['Tarih', 'Deneme Adi', 'Turkce (dk)', 'Sosyal (dk)', 'Matematik (dk)', 'Fen (dk)', 'Toplam (dk)', 'Ortalama (sn/soru)'];
    var rows = [headers.join(',')];
    history.forEach(function (item) {
      rows.push([
        csvEscape(item.date),
        csvEscape(item.name),
        csvEscape(item.turkce),
        csvEscape(item.sosyal),
        csvEscape(item.matematik),
        csvEscape(item.fen),
        csvEscape(item.totalMin),
        csvEscape(item.avgSecPerQ)
      ].join(','));
    });
    var blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'deneme-sure-gecmisi.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function initAnalyticsCard() {
    if (document.getElementById('ka-analytics-card')) return;
    injectStyles();

    var container = document.querySelector('.page-wrap') || document.querySelector('main') || document.body;
    var card = document.createElement('section');
    card.id = 'ka-analytics-card';
    card.className = 'ka-card';

    var header = document.createElement('div');
    header.className = 'ka-header';
    var titleWrap = document.createElement('div');
    var title = document.createElement('h2');
    title.className = 'ka-title';
    title.textContent = 'Bölüm Bazlı Hız Analizi & Süre Geçmişi';
    var subtitle = document.createElement('p');
    subtitle.className = 'ka-subtitle';
    subtitle.textContent = 'Her bölüm için dakika girerek soru başına ortalama süreyi ve ideal hız durumunu anlık görün.';
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);
    header.appendChild(titleWrap);
    card.appendChild(header);

    var grid = document.createElement('div');
    grid.className = 'ka-grid';
    var inputs = {};
    var outputs = {};

    SECTIONS.forEach(function (sec) {
      var box = document.createElement('div');
      box.className = 'ka-box';

      var label = document.createElement('label');
      label.className = 'ka-label';
      label.setAttribute('for', 'ka-input-' + sec.key);
      label.textContent = sec.label + ' (' + sec.questions + ' soru) - dk';

      var input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.max = '300';
      input.step = '0.5';
      input.id = 'ka-input-' + sec.key;
      input.className = 'ka-input';
      input.placeholder = 'Dakika';

      var metricRow = document.createElement('div');
      metricRow.className = 'ka-metric-row';

      var speedSpan = document.createElement('span');
      speedSpan.className = 'ka-speed';
      speedSpan.textContent = '-- sn/soru';

      var badge = document.createElement('span');
      badge.className = 'ka-badge ka-badge-idle';
      badge.textContent = 'Bekleniyor';

      metricRow.appendChild(speedSpan);
      metricRow.appendChild(badge);
      box.appendChild(label);
      box.appendChild(input);
      box.appendChild(metricRow);
      grid.appendChild(box);

      inputs[sec.key] = input;
      outputs[sec.key] = { speed: speedSpan, badge: badge };
    });
    card.appendChild(grid);

    var summary = document.createElement('div');
    summary.className = 'ka-summary';
    var totalMinText = document.createElement('span');
    totalMinText.textContent = 'Toplam Süre: 0 dk';
    var avgSpeedText = document.createElement('span');
    avgSpeedText.textContent = 'Genel Ortalama: -- sn/soru';
    summary.appendChild(totalMinText);
    summary.appendChild(avgSpeedText);
    card.appendChild(summary);

    var actions = document.createElement('div');
    actions.className = 'ka-actions';

    var nameLabel = document.createElement('label');
    nameLabel.setAttribute('for', 'ka-exam-name');
    nameLabel.style.position = 'absolute';
    nameLabel.style.width = '1px';
    nameLabel.style.height = '1px';
    nameLabel.style.overflow = 'hidden';
    nameLabel.style.clipPath = 'inset(50%)';
    nameLabel.textContent = 'Deneme Adı';

    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = 'ka-exam-name';
    nameInput.className = 'ka-name-input';
    nameInput.placeholder = 'Deneme adı (ör. TYT Deneme 1)';

    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'ka-btn ka-btn-primary';
    saveBtn.textContent = 'Süreyi Kaydet';

    var csvBtn = document.createElement('button');
    csvBtn.type = 'button';
    csvBtn.className = 'ka-btn ka-btn-secondary';
    csvBtn.textContent = 'CSV İndir';

    actions.appendChild(nameLabel);
    actions.appendChild(nameInput);
    actions.appendChild(saveBtn);
    actions.appendChild(csvBtn);
    card.appendChild(actions);

    var historyContainer = document.createElement('div');
    historyContainer.className = 'ka-table-wrap';
    card.appendChild(historyContainer);

    function updateMetrics() {
      var totalMin = 0;
      var totalEnteredQuestions = 0;
      SECTIONS.forEach(function (sec) {
        var val = parseFloat(inputs[sec.key].value);
        var validVal = !isNaN(val) && val > 0 ? val : 0;
        var res = evaluateSpeed(validVal, sec);
        outputs[sec.key].speed.textContent = res.secPerQ !== null ? res.secPerQ.toFixed(1) + ' sn/soru' : '-- sn/soru';
        outputs[sec.key].badge.className = res.badgeClass;
        outputs[sec.key].badge.textContent = res.status;
        if (validVal > 0) {
          totalMin += validVal;
          totalEnteredQuestions += sec.questions;
        }
      });
      totalMinText.textContent = 'Toplam Süre: ' + totalMin.toFixed(1).replace(/\.0$/, '') + ' dk';
      if (totalEnteredQuestions > 0) {
        var overallSec = (totalMin * 60) / totalEnteredQuestions;
        avgSpeedText.textContent = 'Genel Ortalama: ' + overallSec.toFixed(1) + ' sn/soru';
      } else {
        avgSpeedText.textContent = 'Genel Ortalama: -- sn/soru';
      }
    }

    function renderHistory() {
      var history = loadHistory();
      while (historyContainer.firstChild) {
        historyContainer.removeChild(historyContainer.firstChild);
      }
      if (!history.length) {
        var empty = document.createElement('p');
        empty.className = 'ka-empty';
        empty.textContent = 'Henüz kaydedilmiş deneme süresi bulunmuyor.';
        historyContainer.appendChild(empty);
        return;
      }

      var table = document.createElement('table');
      table.className = 'ka-table';
      var thead = document.createElement('thead');
      var headRow = document.createElement('tr');
      ['Tarih', 'Deneme', 'TR', 'SOS', 'MAT', 'FEN', 'Toplam', 'Ort.', 'İşlem'].forEach(function (col) {
        var th = document.createElement('th');
        th.textContent = col;
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      var tbody = document.createElement('tbody');
      history.forEach(function (entry, idx) {
        var tr = document.createElement('tr');
        [
          entry.date,
          entry.name,
          entry.turkce + ' dk',
          entry.sosyal + ' dk',
          entry.matematik + ' dk',
          entry.fen + ' dk',
          entry.totalMin + ' dk',
          entry.avgSecPerQ + ' sn'
        ].forEach(function (cellText) {
          var td = document.createElement('td');
          td.textContent = cellText;
          tr.appendChild(td);
        });

        var actionTd = document.createElement('td');
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'ka-btn ka-btn-danger';
        delBtn.textContent = 'Sil';
        delBtn.addEventListener('click', function () {
          var current = loadHistory();
          current.splice(idx, 1);
          saveHistory(current);
          renderHistory();
        });
        actionTd.appendChild(delBtn);
        tr.appendChild(actionTd);
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      historyContainer.appendChild(table);
    }

    SECTIONS.forEach(function (sec) {
      inputs[sec.key].addEventListener('input', updateMetrics);
    });

    saveBtn.addEventListener('click', function () {
      var values = {};
      var totalMin = 0;
      var totalQ = 0;
      SECTIONS.forEach(function (sec) {
        var v = parseFloat(inputs[sec.key].value);
        var clean = !isNaN(v) && v > 0 ? v : 0;
        values[sec.key] = clean;
        if (clean > 0) {
          totalMin += clean;
          totalQ += sec.questions;
        }
      });
      if (totalMin <= 0) return;

      var now = new Date();
      var dateStr = now.toLocaleDateString('tr-TR') + ' ' + now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      var avgSecPerQ = totalQ > 0 ? ((totalMin * 60) / totalQ).toFixed(1) : '0';
      var history = loadHistory();
      history.unshift({
        date: dateStr,
        name: nameInput.value.trim() || 'Deneme Kaydı',
        turkce: values.turkce,
        sosyal: values.sosyal,
        matematik: values.matematik,
        fen: values.fen,
        totalMin: totalMin.toFixed(1).replace(/\.0$/, ''),
        avgSecPerQ: avgSecPerQ
      });
      saveHistory(history);
      nameInput.value = '';
      renderHistory();
    });

    csvBtn.addEventListener('click', function () {
      downloadCsv(loadHistory());
    });

    container.appendChild(card);
    updateMetrics();
    renderHistory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnalyticsCard);
  } else {
    initAnalyticsCard();
  }
})();
