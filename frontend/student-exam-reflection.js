(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_student_reflections';
  var CARD_ID = 'adimplan-exam-reflection-card';
  var STYLE_ID = 'adimplan-exam-reflection-styles';
  var CATEGORIES = [
    'Careless Error',
    'Time Pressure',
    'Concept Gap',
    'Unfamiliar Question'
  ];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.ser-card, .ser-card * {',
      '  box-sizing: border-box;',
      '  max-width: 100%;',
      '}',
      '.ser-card {',
      '  width: 100%;',
      '  margin: 16px 0;',
      '  padding: 20px;',
      '  background: var(--ap-surface, var(--card-bg, #ffffff));',
      '  color: var(--ap-ink, var(--text-primary, #111827));',
      '  border: 1px solid var(--ap-border, var(--border-color, #d1d5db));',
      '  border-radius: var(--ap-radius-lg, 18px);',
      '  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(17, 24, 39, 0.06));',
      '  font-family: inherit;',
      '  overflow-x: hidden;',
      '}',
      'html.dark .ser-card, body.dark .ser-card, html[data-theme="dark"] .ser-card {',
      '  background: var(--ap-surface, #111827);',
      '  color: var(--ap-ink, #f9fafb);',
      '  border-color: var(--ap-border, #374151);',
      '}',
      '.ser-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.ser-title {',
      '  margin: 0;',
      '  font-size: 1.15rem;',
      '  font-weight: 700;',
      '  color: inherit;',
      '}',
      '.ser-subtitle {',
      '  margin: 4px 0 0 0;',
      '  font-size: 0.875rem;',
      '  color: var(--ap-muted, #4b5563);',
      '}',
      'html.dark .ser-subtitle, body.dark .ser-subtitle, html[data-theme="dark"] .ser-subtitle {',
      '  color: var(--ap-muted, #d1d5db);',
      '}',
      '.ser-form {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.ser-field {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  min-width: 0;',
      '}',
      '.ser-field-full {',
      '  grid-column: 1 / -1;',
      '}',
      '.ser-label {',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  color: inherit;',
      '}',
      '.ser-input, .ser-select {',
      '  width: 100%;',
      '  min-width: 0;',
      '  padding: 10px 12px;',
      '  font-size: 0.9375rem;',
      '  font-family: inherit;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--ap-border, #9ca3af);',
      '  background: var(--ap-surface-alt, #ffffff);',
      '  color: var(--ap-ink, #111827);',
      '}',
      'html.dark .ser-input, html.dark .ser-select,',
      'body.dark .ser-input, body.dark .ser-select,',
      'html[data-theme="dark"] .ser-input, html[data-theme="dark"] .ser-select {',
      '  background: var(--ap-surface-alt, #1f2937);',
      '  color: var(--ap-ink, #f9fafb);',
      '  border-color: var(--ap-border, #4b5563);',
      '}',
      '.ser-input:focus, .ser-select:focus, .ser-btn:focus {',
      '  outline: 2px solid #0f766e;',
      '  outline-offset: 2px;',
      '}',
      '.ser-actions-bar {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: flex-end;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.ser-btn-group {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '}',
      '.ser-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 9px 14px;',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  font-family: inherit;',
      '  border-radius: 10px;',
      '  border: 1px solid transparent;',
      '  cursor: pointer;',
      '  transition: opacity 0.15s ease;',
      '}',
      '.ser-btn:hover {',
      '  opacity: 0.92;',
      '}',
      '.ser-btn-primary {',
      '  background: #0f766e;',
      '  color: #ffffff;',
      '}',
      '.ser-btn-secondary {',
      '  background: #f3f4f6;',
      '  color: #111827;',
      '  border-color: #d1d5db;',
      '}',
      'html.dark .ser-btn-secondary, body.dark .ser-btn-secondary, html[data-theme="dark"] .ser-btn-secondary {',
      '  background: #1f2937;',
      '  color: #f9fafb;',
      '  border-color: #4b5563;',
      '}',
      '.ser-btn-danger {',
      '  background: #b91c1c;',
      '  color: #ffffff;',
      '  padding: 6px 10px;',
      '  font-size: 0.8125rem;',
      '}',
      '.ser-status {',
      '  min-height: 1.25rem;',
      '  margin: 0 0 12px 0;',
      '  font-size: 0.875rem;',
      '  font-weight: 500;',
      '  color: #0f766e;',
      '}',
      'html.dark .ser-status, body.dark .ser-status, html[data-theme="dark"] .ser-status {',
      '  color: #5eead4;',
      '}',
      '.ser-list {',
      '  list-style: none;',
      '  margin: 0;',
      '  padding: 0;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',
      '.ser-item {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  padding: 12px 14px;',
      '  border-radius: 12px;',
      '  border: 1px solid var(--ap-border, #e5e7eb);',
      '  background: var(--ap-surface-alt, #f9fafb);',
      '}',
      'html.dark .ser-item, body.dark .ser-item, html[data-theme="dark"] .ser-item {',
      '  background: #1f2937;',
      '  border-color: #374151;',
      '}',
      '.ser-item-body {',
      '  flex: 1 1 220px;',
      '  min-width: 0;',
      '}',
      '.ser-item-top {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  gap: 8px;',
      '  margin-bottom: 6px;',
      '}',
      '.ser-exam-name {',
      '  font-weight: 700;',
      '  font-size: 0.95rem;',
      '  overflow-wrap: anywhere;',
      '}',
      '.ser-badge {',
      '  display: inline-block;',
      '  padding: 2px 9px;',
      '  border-radius: 999px;',
      '  font-size: 0.75rem;',
      '  font-weight: 600;',
      '  background: #0f766e;',
      '  color: #ffffff;',
      '}',
      '.ser-fix-text {',
      '  margin: 0;',
      '  font-size: 0.875rem;',
      '  line-height: 1.45;',
      '  color: var(--ap-muted, #374151);',
      '  overflow-wrap: anywhere;',
      '}',
      'html.dark .ser-fix-text, body.dark .ser-fix-text, html[data-theme="dark"] .ser-fix-text {',
      '  color: #e5e7eb;',
      '}',
      '.ser-empty {',
      '  margin: 0;',
      '  padding: 16px;',
      '  text-align: center;',
      '  font-size: 0.9rem;',
      '  color: var(--ap-muted, #4b5563);',
      '  border: 1px dashed var(--ap-border, #d1d5db);',
      '  border-radius: 12px;',
      '}',
      'html.dark .ser-empty, body.dark .ser-empty, html[data-theme="dark"] .ser-empty {',
      '  color: #d1d5db;',
      '  border-color: #4b5563;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function loadReflections() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveReflections(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      // Ignore storage quota errors
    }
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? '' : value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function createWidget() {
    if (document.getElementById(CARD_ID)) return;
    injectStyles();

    var card = document.createElement('section');
    card.id = CARD_ID;
    card.className = 'ser-card';
    card.setAttribute('aria-labelledby', 'ser-heading');

    // Header
    var header = document.createElement('div');
    header.className = 'ser-header';

    var headerText = document.createElement('div');
    var title = document.createElement('h2');
    title.id = 'ser-heading';
    title.className = 'ser-title';
    title.textContent = 'Post-Exam Reflection & Mistake Log';

    var subtitle = document.createElement('p');
    subtitle.className = 'ser-subtitle';
    subtitle.textContent = 'Log exam mistakes, identify patterns, and commit to one actionable fix for next week.';

    headerText.appendChild(title);
    headerText.appendChild(subtitle);
    header.appendChild(headerText);
    card.appendChild(header);

    // Form
    var form = document.createElement('form');
    form.className = 'ser-form';

    // Exam Name field
    var examField = document.createElement('div');
    examField.className = 'ser-field';
    var examLabel = document.createElement('label');
    examLabel.className = 'ser-label';
    examLabel.setAttribute('for', 'ser-exam-name');
    examLabel.textContent = 'Exam Name';
    var examInput = document.createElement('input');
    examInput.id = 'ser-exam-name';
    examInput.className = 'ser-input';
    examInput.type = 'text';
    examInput.required = true;
    examInput.placeholder = 'e.g., Math Mock Exam #4';
    examField.appendChild(examLabel);
    examField.appendChild(examInput);

    // Mistake Category field
    var categoryField = document.createElement('div');
    categoryField.className = 'ser-field';
    var categoryLabel = document.createElement('label');
    categoryLabel.className = 'ser-label';
    categoryLabel.setAttribute('for', 'ser-mistake-category');
    categoryLabel.textContent = 'Mistake Category';
    var categorySelect = document.createElement('select');
    categorySelect.id = 'ser-mistake-category';
    categorySelect.className = 'ser-select';
    CATEGORIES.forEach(function (cat) {
      var opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categorySelect.appendChild(opt);
    });
    categoryField.appendChild(categoryLabel);
    categoryField.appendChild(categorySelect);

    // One Fix for Next Week field
    var fixField = document.createElement('div');
    fixField.className = 'ser-field ser-field-full';
    var fixLabel = document.createElement('label');
    fixLabel.className = 'ser-label';
    fixLabel.setAttribute('for', 'ser-next-fix');
    fixLabel.textContent = 'One Fix for Next Week';
    var fixInput = document.createElement('input');
    fixInput.id = 'ser-next-fix';
    fixInput.className = 'ser-input';
    fixInput.type = 'text';
    fixInput.required = true;
    fixInput.placeholder = 'e.g., Re-read final question units before bubbling answers';
    fixField.appendChild(fixLabel);
    fixField.appendChild(fixInput);

    // Submit button container
    var submitWrap = document.createElement('div');
    submitWrap.className = 'ser-field ser-field-full';
    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'ser-btn ser-btn-primary';
    submitBtn.textContent = 'Add Reflection';
    submitWrap.appendChild(submitBtn);

    form.appendChild(examField);
    form.appendChild(categoryField);
    form.appendChild(fixField);
    form.appendChild(submitWrap);
    card.appendChild(form);

    // Filter & Export Actions Bar
    var actionsBar = document.createElement('div');
    actionsBar.className = 'ser-actions-bar';

    var filterField = document.createElement('div');
    filterField.className = 'ser-field';
    var filterLabel = document.createElement('label');
    filterLabel.className = 'ser-label';
    filterLabel.setAttribute('for', 'ser-filter-category');
    filterLabel.textContent = 'Filter by Category';
    var filterSelect = document.createElement('select');
    filterSelect.id = 'ser-filter-category';
    filterSelect.className = 'ser-select';

    var allOpt = document.createElement('option');
    allOpt.value = 'ALL';
    allOpt.textContent = 'All Categories';
    filterSelect.appendChild(allOpt);

    CATEGORIES.forEach(function (cat) {
      var opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      filterSelect.appendChild(opt);
    });
    filterField.appendChild(filterLabel);
    filterField.appendChild(filterSelect);

    var btnGroup = document.createElement('div');
    btnGroup.className = 'ser-btn-group';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'ser-btn ser-btn-secondary';
    copyBtn.textContent = 'Copy Reflections';

    var exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'ser-btn ser-btn-secondary';
    exportBtn.textContent = 'Export CSV';

    btnGroup.appendChild(copyBtn);
    btnGroup.appendChild(exportBtn);

    actionsBar.appendChild(filterField);
    actionsBar.appendChild(btnGroup);
    card.appendChild(actionsBar);

    // Status message region
    var statusEl = document.createElement('p');
    statusEl.className = 'ser-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    card.appendChild(statusEl);

    // Reflections list container
    var listEl = document.createElement('ul');
    listEl.className = 'ser-list';
    card.appendChild(listEl);

    function setStatus(message) {
      statusEl.textContent = message;
    }

    function getFilteredReflections() {
      var items = loadReflections();
      var selected = filterSelect.value;
      if (selected === 'ALL') return items;
      return items.filter(function (item) {
        return item.category === selected;
      });
    }

    function renderList() {
      while (listEl.firstChild) {
        listEl.removeChild(listEl.firstChild);
      }

      var filtered = getFilteredReflections();
      if (filtered.length === 0) {
        var emptyItem = document.createElement('li');
        emptyItem.className = 'ser-empty';
        emptyItem.textContent = 'No reflections logged for this filter yet.';
        listEl.appendChild(emptyItem);
        return;
      }

      filtered.forEach(function (entry) {
        var li = document.createElement('li');
        li.className = 'ser-item';

        var body = document.createElement('div');
        body.className = 'ser-item-body';

        var top = document.createElement('div');
        top.className = 'ser-item-top';

        var nameSpan = document.createElement('span');
        nameSpan.className = 'ser-exam-name';
        nameSpan.textContent = entry.examName;

        var badgeSpan = document.createElement('span');
        badgeSpan.className = 'ser-badge';
        badgeSpan.textContent = entry.category;

        top.appendChild(nameSpan);
        top.appendChild(badgeSpan);

        var fixP = document.createElement('p');
        fixP.className = 'ser-fix-text';
        fixP.textContent = 'Next Week Fix: ' + entry.fix;

        body.appendChild(top);
        body.appendChild(fixP);

        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'ser-btn ser-btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', function () {
          var current = loadReflections();
          var next = current.filter(function (item) {
            return item.id !== entry.id;
          });
          saveReflections(next);
          renderList();
          setStatus('Reflection deleted.');
        });

        li.appendChild(body);
        li.appendChild(deleteBtn);
        listEl.appendChild(li);
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var examName = examInput.value.trim();
      var category = categorySelect.value;
      var fix = fixInput.value.trim();
      if (!examName || !fix) {
        setStatus('Please enter both an Exam Name and One Fix for Next Week.');
        return;
      }

      var items = loadReflections();
      items.unshift({
        id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 8),
        examName: examName,
        category: category,
        fix: fix,
        createdAt: new Date().toISOString()
      });
      saveReflections(items);

      examInput.value = '';
      fixInput.value = '';
      renderList();
      setStatus('Reflection saved.');
    });

    filterSelect.addEventListener('change', function () {
      renderList();
    });

    copyBtn.addEventListener('click', function () {
      var filtered = getFilteredReflections();
      if (filtered.length === 0) {
        setStatus('Nothing to copy for the current filter.');
        return;
      }
      var lines = filtered.map(function (item, idx) {
        return (idx + 1) + '. [' + item.category + '] ' + item.examName + ' — Next Week Fix: ' + item.fix;
      });
      var text = lines.join('\n');

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          setStatus('Reflections copied to clipboard.');
        }).catch(function () {
          setStatus('Unable to copy to clipboard.');
        });
      } else {
        setStatus('Clipboard API is unavailable in this browser.');
      }
    });

    exportBtn.addEventListener('click', function () {
      var filtered = getFilteredReflections();
      if (filtered.length === 0) {
        setStatus('Nothing to export for the current filter.');
        return;
      }
      var rows = [
        ['Exam Name', 'Mistake Category', 'One Fix for Next Week', 'Created At']
      ];
      filtered.forEach(function (item) {
        rows.push([
          escapeCsvCell(item.examName),
          escapeCsvCell(item.category),
          escapeCsvCell(item.fix),
          escapeCsvCell(item.createdAt || '')
        ]);
      });
      var csvContent = rows.map(function (r) { return r.join(','); }).join('\r\n');
      var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'adimplan-exam-reflections.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatus('Exported adimplan-exam-reflections.csv.');
    });

    var target = document.querySelector('main') || document.querySelector('.rs-main') || document.body;
    target.appendChild(card);
    renderList();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
