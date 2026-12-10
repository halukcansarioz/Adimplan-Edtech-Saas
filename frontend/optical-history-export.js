(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_optical_history';

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function calculateNet(correct, wrong) {
    var d = Number(correct) || 0;
    var y = Number(wrong) || 0;
    return Math.round((d - y / 4) * 100) / 100;
  }

  function formatDate(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return String(iso || '');
    }
  }

  function escapeCsvCell(val) {
    var str = String(val === undefined || val === null ? '' : val);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function injectStyles() {
    if (document.getElementById('optical-history-export-styles')) return;
    var style = document.createElement('style');
    style.id = 'optical-history-export-styles';
    style.textContent = [
      '#opticalHistoryExportCard {',
      '  box-sizing: border-box;',
      '  max-width: 100%;',
      '  width: 100%;',
      '  background: var(--ap-surface, #ffffff);',
      '  color: var(--ap-ink, #1f2937);',
      '  border: 1px solid var(--ap-border, #e7e5e4);',
      '  border-radius: var(--ap-radius-lg, 18px);',
      '  box-shadow: var(--ap-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));',
      '  padding: 20px;',
      '  margin-top: 24px;',
      '  overflow: hidden;',
      '}',
      '#opticalHistoryExportCard *, #opticalHistoryExportCard *::before, #opticalHistoryExportCard *::after {',
      '  box-sizing: border-box;',
      '}',
      '.ohe-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.ohe-title {',
      '  margin: 0;',
      '  font-size: 1.125rem;',
      '  font-weight: 700;',
      '  color: var(--ap-ink, #1f2937);',
      '}',
      '.ohe-subtitle {',
      '  margin: 4px 0 0;',
      '  font-size: 0.875rem;',
      '  color: var(--ap-muted, #4b5563);',
      '}',
      '.ohe-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '  max-width: 100%;',
      '}',
      '.ohe-form {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));',
      '  gap: 12px;',
      '  align-items: end;',
      '  margin-bottom: 16px;',
      '  max-width: 100%;',
      '}',
      '.ohe-field {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '  min-width: 0;',
      '  max-width: 100%;',
      '}',
      '.ohe-label {',
      '  font-size: 0.8125rem;',
      '  font-weight: 600;',
      '  color: var(--ap-ink, #1f2937);',
      '}',
      '.ohe-input {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  padding: 8px 10px;',
      '  border-radius: var(--ap-radius-md, 10px);',
      '  border: 1px solid var(--ap-border, #d1d5db);',
      '  background: var(--ap-surface-2, #f9fafb);',
      '  color: var(--ap-ink, #1f2937);',
      '  font-size: 0.875rem;',
      '}',
      '.ohe-net-box {',
      '  padding: 8px 10px;',
      '  border-radius: var(--ap-radius-md, 10px);',
      '  border: 1px solid var(--ap-border, #d1d5db);',
      '  background: var(--ap-surface-2, #f9fafb);',
      '  color: var(--ap-ink, #1f2937);',
      '  font-size: 0.875rem;',
      '  font-weight: 700;',
      '  text-align: center;',
      '}',
      '.ohe-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 8px 14px;',
      '  border-radius: var(--ap-radius-md, 10px);',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  border: 1px solid transparent;',
      '  max-width: 100%;',
      '  transition: background-color 0.15s ease;',
      '}',
      '.ohe-btn-primary {',
      '  background: #065f46;',
      '  color: #ffffff;',
      '}',
      '.ohe-btn-primary:hover {',
      '  background: #047857;',
      '}',
      '.ohe-btn-secondary {',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  color: var(--ap-ink, #1f2937);',
      '  border-color: var(--ap-border, #d1d5db);',
      '}',
      '.ohe-btn-secondary:hover {',
      '  background: var(--ap-border, #e7e5e4);',
      '}',
      '.ohe-btn-danger {',
      '  background: #b91c1c;',
      '  color: #ffffff;',
      '  padding: 5px 10px;',
      '  font-size: 0.8125rem;',
      '}',
      '.ohe-btn-danger:hover {',
      '  background: #991b1b;',
      '}',
      '.ohe-status {',
      '  min-height: 20px;',
      '  margin: 0 0 12px;',
      '  font-size: 0.8125rem;',
      '  font-weight: 500;',
      '  color: var(--ap-ink, #1f2937);',
      '}',
      '.ohe-table-wrap {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  overflow-x: auto;',
      '  border: 1px solid var(--ap-border, #e7e5e4);',
      '  border-radius: var(--ap-radius-md, 10px);',
      '}',
      '.ohe-table {',
      '  width: 100%;',
      '  border-collapse: collapse;',
      '  font-size: 0.875rem;',
      '  text-align: left;',
      '}',
      '.ohe-table th, .ohe-table td {',
      '  padding: 10px 12px;',
      '  border-bottom: 1px solid var(--ap-border, #e7e5e4);',
      '  color: var(--ap-ink, #1f2937);',
      '  white-space: nowrap;',
      '}',
      '.ohe-table th {',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  font-weight: 700;',
      '}',
      '.ohe-empty {',
      '  padding: 16px;',
      '  text-align: center;',
      '  font-size: 0.875rem;',
      '  color: var(--ap-muted, #4b5563);',
      '}',
    ].join('\n');
    document.head.appendChild(style);
  }

  function init() {
    if (document.getElementById('opticalHistoryExportCard')) return;
    injectStyles();

    var mountTarget =
      document.querySelector('main') || document.body;

    var card = document.createElement('section');
    card.id = 'opticalHistoryExportCard';
    card.setAttribute('aria-labelledby', 'oheHeading');

    var header = document.createElement('div');
    header.className = 'ohe-header';

    var titleWrap = document.createElement('div');
    var heading = document.createElement('h2');
    heading.id = 'oheHeading';
    heading.className = 'ohe-title';
    heading.textContent = 'Optik Okuma Geçmişi & CSV Dışa Aktarma';

    var subtitle = document.createElement('p');
    subtitle.className = 'ohe-subtitle';
    subtitle.textContent =
      'Sayfadaki sonucu alın veya manuel girerek net hesaplayın, geçmişi kaydedin ve CSV olarak indirin.';

    titleWrap.appendChild(heading);
    titleWrap.appendChild(subtitle);

    var actions = document.createElement('div');
    actions.className = 'ohe-actions';

    var readPageBtn = document.createElement('button');
    readPageBtn.type = 'button';
    readPageBtn.className = 'ohe-btn ohe-btn-secondary';
    readPageBtn.textContent = 'Sayfadan Al';

    var exportCsvBtn = document.createElement('button');
    exportCsvBtn.type = 'button';
    exportCsvBtn.className = 'ohe-btn ohe-btn-primary';
    exportCsvBtn.textContent = 'CSV İndir';

    actions.appendChild(readPageBtn);
    actions.appendChild(exportCsvBtn);

    header.appendChild(titleWrap);
    header.appendChild(actions);

    var form = document.createElement('form');
    form.className = 'ohe-form';

    function makeField(id, labelText, type, defaultValue, placeholder) {
      var wrap = document.createElement('div');
      wrap.className = 'ohe-field';
      var label = document.createElement('label');
      label.className = 'ohe-label';
      label.setAttribute('for', id);
      label.textContent = labelText;

      var input = document.createElement('input');
      input.id = id;
      input.className = 'ohe-input';
      input.type = type;
      if (type === 'number') {
        input.min = '0';
        input.step = '1';
      }
      if (defaultValue !== undefined) input.value = defaultValue;
      if (placeholder) input.placeholder = placeholder;

      wrap.appendChild(label);
      wrap.appendChild(input);
      return { wrap: wrap, input: input };
    }

    var examField = makeField(
      'oheExamName',
      'Deneme / Öğrenci Adı',
      'text',
      '',
      'Örn: TYT Deneme 1'
    );
    var correctField = makeField('oheCorrect', 'Doğru', 'number', '0');
    var wrongField = makeField('oheWrong', 'Yanlış', 'number', '0');
    var blankField = makeField('oheBlank', 'Boş', 'number', '0');

    var netWrap = document.createElement('div');
    netWrap.className = 'ohe-field';
    var netLabel = document.createElement('span');
    netLabel.className = 'ohe-label';
    netLabel.textContent = 'Hesaplanan Net';
    var netBox = document.createElement('div');
    netBox.className = 'ohe-net-box';
    netBox.textContent = '0.00';
    netWrap.appendChild(netLabel);
    netWrap.appendChild(netBox);

    var saveWrap = document.createElement('div');
    saveWrap.className = 'ohe-field';
    var saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'ohe-btn ohe-btn-primary';
    saveBtn.textContent = 'Kaydet';
    saveWrap.appendChild(saveBtn);

    form.appendChild(examField.wrap);
    form.appendChild(correctField.wrap);
    form.appendChild(wrongField.wrap);
    form.appendChild(blankField.wrap);
    form.appendChild(netWrap);
    form.appendChild(saveWrap);

    var statusEl = document.createElement('p');
    statusEl.className = 'ohe-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    var tableWrap = document.createElement('div');
    tableWrap.className = 'ohe-table-wrap';

    card.appendChild(header);
    card.appendChild(form);
    card.appendChild(statusEl);
    card.appendChild(tableWrap);
    mountTarget.appendChild(card);

    function setStatus(msg) {
      statusEl.textContent = msg;
    }

    function updateNetPreview() {
      var net = calculateNet(correctField.input.value, wrongField.input.value);
      netBox.textContent = net.toFixed(2);
    }

    correctField.input.addEventListener('input', updateNetPreview);
    wrongField.input.addEventListener('input', updateNetPreview);

    function renderTable() {
      var history = loadHistory();
      while (tableWrap.firstChild) {
        tableWrap.removeChild(tableWrap.firstChild);
      }

      if (!history.length) {
        var empty = document.createElement('div');
        empty.className = 'ohe-empty';
        empty.textContent = 'Henüz kayıtlı optik okuma geçmişi yok.';
        tableWrap.appendChild(empty);
        return;
      }

      var table = document.createElement('table');
      table.className = 'ohe-table';

      var thead = document.createElement('thead');
      var headRow = document.createElement('tr');
      var headers = ['Deneme / Öğrenci', 'Doğru', 'Yanlış', 'Boş', 'Net', 'Tarih', 'İşlem'];
      headers.forEach(function (h) {
        var th = document.createElement('th');
        th.scope = 'col';
        th.textContent = h;
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      var tbody = document.createElement('tbody');
      history.forEach(function (item) {
        var tr = document.createElement('tr');

        var tdName = document.createElement('td');
        tdName.textContent = item.examName || 'Optik Okuma';

        var tdCorrect = document.createElement('td');
        tdCorrect.textContent = String(item.correct);

        var tdWrong = document.createElement('td');
        tdWrong.textContent = String(item.wrong);

        var tdBlank = document.createElement('td');
        tdBlank.textContent = String(item.blank);

        var tdNet = document.createElement('td');
        tdNet.textContent = Number(item.net).toFixed(2);

        var tdDate = document.createElement('td');
        tdDate.textContent = formatDate(item.createdAt);

        var tdAction = document.createElement('td');
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'ohe-btn ohe-btn-danger';
        delBtn.textContent = 'Sil';
        delBtn.addEventListener('click', function () {
          var updated = loadHistory().filter(function (entry) {
            return entry.id !== item.id;
          });
          saveHistory(updated);
          renderTable();
          setStatus('Kayıt silindi.');
        });
        tdAction.appendChild(delBtn);

        tr.appendChild(tdName);
        tr.appendChild(tdCorrect);
        tr.appendChild(tdWrong);
        tr.appendChild(tdBlank);
        tr.appendChild(tdNet);
        tr.appendChild(tdDate);
        tr.appendChild(tdAction);
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      tableWrap.appendChild(table);
    }

    readPageBtn.addEventListener('click', function () {
      var rows = document.querySelectorAll('#resultsBody tr');
      if (!rows.length) {
        setStatus('Sayfada henüz okunmuş bir optik sonuç bulunamadı.');
        return;
      }
      var firstRow = rows[0];
      var cells = firstRow.querySelectorAll('td');
      if (cells.length < 4) {
        setStatus('Sayfadaki sonuç tablosundan veri okunamadı.');
        return;
      }
      var nameText = (cells[0].textContent || '').trim();
      var correctVal = parseInt(cells[1].textContent, 10);
      var wrongVal = parseInt(cells[2].textContent, 10);
      var blankVal = parseInt(cells[3].textContent, 10);

      examField.input.value = nameText || 'Optik Okuma';
      correctField.input.value = isNaN(correctVal) ? '0' : String(Math.max(0, correctVal));
      wrongField.input.value = isNaN(wrongVal) ? '0' : String(Math.max(0, wrongVal));
      blankField.input.value = isNaN(blankVal) ? '0' : String(Math.max(0, blankVal));
      updateNetPreview();
      setStatus('Sayfadaki optik okuma sonucu forma aktarıldı.');
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var examName = (examField.input.value || '').trim() || 'Optik Okuma';
      var correct = Math.max(0, parseInt(correctField.input.value, 10) || 0);
      var wrong = Math.max(0, parseInt(wrongField.input.value, 10) || 0);
      var blank = Math.max(0, parseInt(blankField.input.value, 10) || 0);
      var net = calculateNet(correct, wrong);

      var history = loadHistory();
      history.unshift({
        id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
        examName: examName,
        correct: correct,
        wrong: wrong,
        blank: blank,
        net: net,
        createdAt: new Date().toISOString(),
      });
      saveHistory(history);
      renderTable();
      setStatus('Sonuç geçmişe kaydedildi.');
    });

    exportCsvBtn.addEventListener('click', function () {
      var history = loadHistory();
      if (!history.length) {
        setStatus('Dışa aktarılacak kayıtlı sonuç bulunamadı.');
        return;
      }
      var lines = [
        ['Deneme / Öğrenci', 'Doğru', 'Yanlış', 'Boş', 'Net', 'Tarih'].map(escapeCsvCell).join(','),
      ];
      history.forEach(function (item) {
        lines.push(
          [
            item.examName || 'Optik Okuma',
            item.correct,
            item.wrong,
            item.blank,
            Number(item.net).toFixed(2),
            formatDate(item.createdAt),
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      });

      var csvContent = '\uFEFF' + lines.join('\r\n');
      var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'optik-okuma-gecmisi.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatus('CSV dosyası indirildi.');
    });

    renderTable();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
