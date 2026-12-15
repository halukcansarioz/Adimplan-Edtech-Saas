/**
 * Exam Blueprint & Topic Coverage Matrix
 * Adds a responsive, accessible topic coverage planner to sinav-hazirla.html.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_exam_topic_matrix';
  var CSV_FILENAME = 'adimplan-exam-blueprint.csv';
  var CARD_ID = 'examTopicMatrixCard';
  var STYLE_ID = 'examTopicMatrixStyles';

  if (document.getElementById(CARD_ID)) {
    return;
  }

  /**
   * Load saved topic rows from localStorage safely.
   * @returns {Array<{id: string, topic: string, questions: number, pointsPerQuestion: number}>}
   */
  function loadTopics() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return item && typeof item.topic === 'string' && item.topic.trim() !== '';
        })
        .map(function (item, idx) {
          var q = Number(item.questions);
          var p = Number(item.pointsPerQuestion);
          return {
            id: typeof item.id === 'string' && item.id ? item.id : 'topic_' + idx + '_' + Date.now(),
            topic: item.topic.trim(),
            questions: Number.isFinite(q) && q > 0 ? Math.floor(q) : 1,
            pointsPerQuestion: Number.isFinite(p) && p >= 0 ? p : 0
          };
        });
    } catch (_err) {
      return [];
    }
  }

  /**
   * Persist topic rows to localStorage safely.
   * @param {Array} rows
   */
  function saveTopics(rows) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch (_err) {
      // Ignore storage quota or private mode errors.
    }
  }

  /**
   * Format numbers cleanly without trailing zeroes when integer.
   * @param {number} value
   * @returns {string}
   */
  function formatPoints(value) {
    var rounded = Math.round(value * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
  }

  /**
   * Escape a single CSV cell value.
   * @param {string|number} val
   * @returns {string}
   */
  function escapeCsvCell(val) {
    var str = String(val);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  /**
   * Inject scoped styles using light/dark theme variables with WCAG AA contrast (>= 4.5:1).
   */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + CARD_ID + ', #' + CARD_ID + ' * { box-sizing: border-box; max-width: 100%; }',
      '#' + CARD_ID + ' {',
      '  width: 100%;',
      '  background: var(--ap-surface, var(--surface-card, #ffffff));',
      '  color: var(--ap-ink, var(--ink, #1f2937));',
      '  border: 1px solid var(--ap-border, var(--border, #dfe5e2));',
      '  border-radius: 14px;',
      '  padding: 18px;',
      '  overflow: hidden;',
      '}',
      '#' + CARD_ID + ' .etm-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '  margin-bottom: 12px;',
      '}',
      '#' + CARD_ID + ' .etm-title {',
      '  margin: 0;',
      '  font-size: 1.02rem;',
      '  font-weight: 700;',
      '  color: var(--ap-brand-hover, var(--emerald-dark, #065f46));',
      '}',
      '#' + CARD_ID + ' .etm-subtitle {',
      '  margin: 0 0 14px 0;',
      '  font-size: 0.84rem;',
      '  color: var(--ap-muted, var(--muted, #5b6472));',
      '  line-height: 1.45;',
      '}',
      '#' + CARD_ID + ' .etm-form {',
      '  display: grid;',
      '  grid-template-columns: 1fr;',
      '  gap: 10px;',
      '  margin-bottom: 14px;',
      '}',
      '#' + CARD_ID + ' .etm-form-row {',
      '  display: grid;',
      '  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);',
      '  gap: 10px;',
      '}',
      '#' + CARD_ID + ' .etm-field {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '  min-width: 0;',
      '}',
      '#' + CARD_ID + ' .etm-field label {',
      '  margin: 0;',
      '  font-size: 0.82rem;',
      '  font-weight: 600;',
      '  color: var(--ap-muted, var(--muted, #5b6472));',
      '}',
      '#' + CARD_ID + ' .etm-field input {',
      '  width: 100%;',
      '  min-width: 0;',
      '  padding: 9px 10px;',
      '  border: 1px solid var(--ap-border, var(--border, #dfe5e2));',
      '  border-radius: 9px;',
      '  font-size: 0.9rem;',
      '  font-family: inherit;',
      '  background: var(--ap-surface, var(--surface-card, #ffffff));',
      '  color: var(--ap-ink, var(--ink, #1f2937));',
      '}',
      '#' + CARD_ID + ' .etm-field input:focus-visible,',
      '#' + CARD_ID + ' .etm-btn:focus-visible {',
      '  outline: 2px solid var(--ap-brand, var(--emerald, #0d7a5f));',
      '  outline-offset: 2px;',
      '}',
      '#' + CARD_ID + ' .etm-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 9px 12px;',
      '  border-radius: 9px;',
      '  font-size: 0.86rem;',
      '  font-weight: 600;',
      '  font-family: inherit;',
      '  cursor: pointer;',
      '  border: 1px solid transparent;',
      '  transition: background-color 0.15s ease, border-color 0.15s ease;',
      '  white-space: nowrap;',
      '}',
      '#' + CARD_ID + ' .etm-btn-primary {',
      '  width: 100%;',
      '  background: var(--ap-brand-hover, var(--emerald-dark, #065f46));',
      '  color: #ffffff;',
      '}',
      '#' + CARD_ID + ' .etm-btn-primary:hover {',
      '  background: #044e3b;',
      '}',
      '#' + CARD_ID + ' .etm-btn-secondary {',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  color: var(--ap-ink, var(--ink, #1f2937));',
      '  border-color: var(--ap-border, var(--border, #dfe5e2));',
      '}',
      '#' + CARD_ID + ' .etm-btn-secondary:hover {',
      '  background: var(--ap-border, var(--border, #e7e5e4));',
      '}',
      '#' + CARD_ID + ' .etm-btn-secondary:disabled {',
      '  opacity: 0.55;',
      '  cursor: not-allowed;',
      '}',
      '#' + CARD_ID + ' .etm-btn-danger {',
      '  padding: 5px 9px;',
      '  font-size: 0.78rem;',
      '  background: var(--danger-soft, #fef2f2);',
      '  color: var(--ap-danger, var(--danger, #b91c1c));',
      '  border-color: #fecaca;',
      '}',
      '#' + CARD_ID + ' .etm-btn-danger:hover {',
      '  background: #fee2e2;',
      '}',
      '#' + CARD_ID + ' .etm-summary {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  gap: 8px;',
      '  margin-bottom: 12px;',
      '}',
      '#' + CARD_ID + ' .etm-stat {',
      '  padding: 10px;',
      '  border-radius: 10px;',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  border: 1px solid var(--ap-border, var(--border, #dfe5e2));',
      '}',
      '#' + CARD_ID + ' .etm-stat-label {',
      '  display: block;',
      '  font-size: 0.75rem;',
      '  font-weight: 600;',
      '  color: var(--ap-muted, var(--muted, #5b6472));',
      '  margin-bottom: 2px;',
      '}',
      '#' + CARD_ID + ' .etm-stat-value {',
      '  font-size: 1.05rem;',
      '  font-weight: 700;',
      '  color: var(--ap-ink, var(--ink, #1f2937));',
      '}',
      '#' + CARD_ID + ' .etm-table-wrap {',
      '  width: 100%;',
      '  overflow-x: auto;',
      '  border: 1px solid var(--ap-border, var(--border, #dfe5e2));',
      '  border-radius: 10px;',
      '  margin-bottom: 12px;',
      '}',
      '#' + CARD_ID + ' .etm-table {',
      '  width: 100%;',
      '  border-collapse: collapse;',
      '  font-size: 0.82rem;',
      '}',
      '#' + CARD_ID + ' .etm-table th,',
      '#' + CARD_ID + ' .etm-table td {',
      '  padding: 8px 7px;',
      '  text-align: left;',
      '  border-bottom: 1px solid var(--ap-border, var(--border, #dfe5e2));',
      '  vertical-align: middle;',
      '}',
      '#' + CARD_ID + ' .etm-table th {',
      '  font-weight: 700;',
      '  color: var(--ap-muted, var(--muted, #5b6472));',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  white-space: nowrap;',
      '}',
      '#' + CARD_ID + ' .etm-table tbody tr:last-child td {',
      '  border-bottom: none;',
      '}',
      '#' + CARD_ID + ' .etm-topic-cell {',
      '  font-weight: 600;',
      '  word-break: break-word;',
      '  min-width: 90px;',
      '}',
      '#' + CARD_ID + ' .etm-num-cell {',
      '  white-space: nowrap;',
      '  font-variant-numeric: tabular-nums;',
      '}',
      '#' + CARD_ID + ' .etm-empty {',
      '  margin: 0;',
      '  padding: 14px 10px;',
      '  text-align: center;',
      '  font-size: 0.84rem;',
      '  color: var(--ap-muted, var(--muted, #5b6472));',
      '}',
      '#' + CARD_ID + ' .etm-actions {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  gap: 8px;',
      '}',
      '#' + CARD_ID + ' .etm-status {',
      '  margin: 8px 0 0 0;',
      '  min-height: 1.2em;',
      '  font-size: 0.8rem;',
      '  font-weight: 600;',
      '  color: var(--ap-brand-hover, var(--emerald-dark, #065f46));',
      '}',
      '#' + CARD_ID + ' .etm-status.is-error {',
      '  color: var(--ap-danger, var(--danger, #b91c1c));',
      '}',
      'html.dark #' + CARD_ID + ',',
      'body.dark #' + CARD_ID + ' {',
      '  background: var(--ap-surface, #111827);',
      '  color: var(--ap-ink, #f3f4f6);',
      '  border-color: var(--ap-border, #374151);',
      '}',
      'html.dark #' + CARD_ID + ' .etm-title,',
      'body.dark #' + CARD_ID + ' .etm-title {',
      '  color: #6ee7b7;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-subtitle,',
      'body.dark #' + CARD_ID + ' .etm-subtitle,',
      'html.dark #' + CARD_ID + ' .etm-field label,',
      'body.dark #' + CARD_ID + ' .etm-field label,',
      'html.dark #' + CARD_ID + ' .etm-stat-label,',
      'body.dark #' + CARD_ID + ' .etm-stat-label,',
      'html.dark #' + CARD_ID + ' .etm-table th,',
      'body.dark #' + CARD_ID + ' .etm-table th,',
      'html.dark #' + CARD_ID + ' .etm-empty,',
      'body.dark #' + CARD_ID + ' .etm-empty {',
      '  color: #d1d5db;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-field input,',
      'body.dark #' + CARD_ID + ' .etm-field input {',
      '  background: #1f2937;',
      '  color: #f9fafb;',
      '  border-color: #374151;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-stat,',
      'body.dark #' + CARD_ID + ' .etm-stat,',
      'html.dark #' + CARD_ID + ' .etm-table th,',
      'body.dark #' + CARD_ID + ' .etm-table th {',
      '  background: #1f2937;',
      '  border-color: #374151;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-stat-value,',
      'body.dark #' + CARD_ID + ' .etm-stat-value {',
      '  color: #f9fafb;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-btn-secondary,',
      'body.dark #' + CARD_ID + ' .etm-btn-secondary {',
      '  background: #1f2937;',
      '  color: #f9fafb;',
      '  border-color: #4b5563;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-btn-secondary:hover,',
      'body.dark #' + CARD_ID + ' .etm-btn-secondary:hover {',
      '  background: #374151;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-btn-danger,',
      'body.dark #' + CARD_ID + ' .etm-btn-danger {',
      '  background: #450a0a;',
      '  color: #fecaca;',
      '  border-color: #7f1d1d;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-btn-danger:hover,',
      'body.dark #' + CARD_ID + ' .etm-btn-danger:hover {',
      '  background: #7f1d1d;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-status,',
      'body.dark #' + CARD_ID + ' .etm-status {',
      '  color: #6ee7b7;',
      '}',
      'html.dark #' + CARD_ID + ' .etm-status.is-error,',
      'body.dark #' + CARD_ID + ' .etm-status.is-error {',
      '  color: #fca5a5;',
      '}',
      '@media (max-width: 480px) {',
      '  #' + CARD_ID + ' { padding: 14px; }',
      '  #' + CARD_ID + ' .etm-form-row { grid-template-columns: 1fr; }',
      '  #' + CARD_ID + ' .etm-actions { grid-template-columns: 1fr; }',
      '}'
    ].join('\n');

    document.head.appendChild(style);
  }

  /**
   * Build and mount the Exam Blueprint & Topic Coverage card.
   */
  function initExamTopicMatrix() {
    injectStyles();

    var rows = loadTopics();

    var card = document.createElement('section');
    card.id = CARD_ID;
    card.className = 'card no-print';
    card.setAttribute('aria-labelledby', 'etmHeading');

    var header = document.createElement('div');
    header.className = 'etm-header';

    var heading = document.createElement('h2');
    heading.id = 'etmHeading';
    heading.className = 'etm-title';
    heading.textContent = 'Exam Blueprint & Topic Coverage';
    header.appendChild(heading);

    var subtitle = document.createElement('p');
    subtitle.className = 'etm-subtitle';
    subtitle.textContent =
      'Plan question counts, point weights, and live coverage shares across exam topics.';

    // Form
    var form = document.createElement('form');
    form.className = 'etm-form';
    form.noValidate = true;

    var topicField = document.createElement('div');
    topicField.className = 'etm-field';
    var topicLabel = document.createElement('label');
    topicLabel.setAttribute('for', 'etmTopicNameInput');
    topicLabel.textContent = 'Topic Name';
    var topicInput = document.createElement('input');
    topicInput.type = 'text';
    topicInput.id = 'etmTopicNameInput';
    topicInput.placeholder = 'e.g., Linear Algebra';
    topicInput.required = true;
    topicField.appendChild(topicLabel);
    topicField.appendChild(topicInput);

    var formRow = document.createElement('div');
    formRow.className = 'etm-form-row';

    var questionsField = document.createElement('div');
    questionsField.className = 'etm-field';
    var questionsLabel = document.createElement('label');
    questionsLabel.setAttribute('for', 'etmQuestionsInput');
    questionsLabel.textContent = 'Questions';
    var questionsInput = document.createElement('input');
    questionsInput.type = 'number';
    questionsInput.id = 'etmQuestionsInput';
    questionsInput.min = '1';
    questionsInput.step = '1';
    questionsInput.value = '5';
    questionsInput.required = true;
    questionsField.appendChild(questionsLabel);
    questionsField.appendChild(questionsInput);

    var pointsField = document.createElement('div');
    pointsField.className = 'etm-field';
    var pointsLabel = document.createElement('label');
    pointsLabel.setAttribute('for', 'etmPointsInput');
    pointsLabel.textContent = 'Points / Question';
    var pointsInput = document.createElement('input');
    pointsInput.type = 'number';
    pointsInput.id = 'etmPointsInput';
    pointsInput.min = '0';
    pointsInput.step = '0.5';
    pointsInput.value = '4';
    pointsInput.required = true;
    pointsField.appendChild(pointsLabel);
    pointsField.appendChild(pointsInput);

    formRow.appendChild(questionsField);
    formRow.appendChild(pointsField);

    var addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.className = 'etm-btn etm-btn-primary';
    addBtn.textContent = 'Add Topic';

    form.appendChild(topicField);
    form.appendChild(formRow);
    form.appendChild(addBtn);

    // Summary stats
    var summary = document.createElement('div');
    summary.className = 'etm-summary';

    var totalQuestionsBox = document.createElement('div');
    totalQuestionsBox.className = 'etm-stat';
    var totalQuestionsLabel = document.createElement('span');
    totalQuestionsLabel.className = 'etm-stat-label';
    totalQuestionsLabel.textContent = 'Total Questions';
    var totalQuestionsVal = document.createElement('span');
    totalQuestionsVal.className = 'etm-stat-value';
    totalQuestionsVal.id = 'etmTotalQuestions';
    totalQuestionsBox.appendChild(totalQuestionsLabel);
    totalQuestionsBox.appendChild(totalQuestionsVal);

    var totalPointsBox = document.createElement('div');
    totalPointsBox.className = 'etm-stat';
    var totalPointsLabel = document.createElement('span');
    totalPointsLabel.className = 'etm-stat-label';
    totalPointsLabel.textContent = 'Total Points';
    var totalPointsVal = document.createElement('span');
    totalPointsVal.className = 'etm-stat-value';
    totalPointsVal.id = 'etmTotalPoints';
    totalPointsBox.appendChild(totalPointsLabel);
    totalPointsBox.appendChild(totalPointsVal);

    summary.appendChild(totalQuestionsBox);
    summary.appendChild(totalPointsBox);

    // Table container
    var tableWrap = document.createElement('div');
    tableWrap.className = 'etm-table-wrap';

    // Action buttons
    var actions = document.createElement('div');
    actions.className = 'etm-actions';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'etm-btn etm-btn-secondary';
    copyBtn.textContent = 'Copy Blueprint';

    var exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'etm-btn etm-btn-secondary';
    exportBtn.textContent = 'Export CSV';

    actions.appendChild(copyBtn);
    actions.appendChild(exportBtn);

    // Live status message
    var statusEl = document.createElement('p');
    statusEl.className = 'etm-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    function setStatus(message, isError) {
      statusEl.textContent = message;
      if (isError) {
        statusEl.classList.add('is-error');
      } else {
        statusEl.classList.remove('is-error');
      }
    }

    function computeTotals() {
      var totalQ = 0;
      var totalP = 0;
      for (var i = 0; i < rows.length; i++) {
        totalQ += rows[i].questions;
        totalP += rows[i].questions * rows[i].pointsPerQuestion;
      }
      return { totalQuestions: totalQ, totalPoints: totalP };
    }

    function computeSharePercent(row, totals) {
      if (totals.totalPoints > 0) {
        return ((row.questions * row.pointsPerQuestion) / totals.totalPoints) * 100;
      }
      if (totals.totalQuestions > 0) {
        return (row.questions / totals.totalQuestions) * 100;
      }
      return 0;
    }

    function render() {
      var totals = computeTotals();
      totalQuestionsVal.textContent = String(totals.totalQuestions);
      totalPointsVal.textContent = formatPoints(totals.totalPoints);

      var hasRows = rows.length > 0;
      copyBtn.disabled = !hasRows;
      exportBtn.disabled = !hasRows;

      while (tableWrap.firstChild) {
        tableWrap.removeChild(tableWrap.firstChild);
      }

      if (!hasRows) {
        var emptyMsg = document.createElement('p');
        emptyMsg.className = 'etm-empty';
        emptyMsg.textContent = 'No topics added yet. Add a topic above to build your exam blueprint.';
        tableWrap.appendChild(emptyMsg);
        return;
      }

      var table = document.createElement('table');
      table.className = 'etm-table';

      var thead = document.createElement('thead');
      var headRow = document.createElement('tr');
      var headers = ['Topic', 'Qs', 'Pts/Q', 'Total', 'Share %', 'Action'];
      for (var h = 0; h < headers.length; h++) {
        var th = document.createElement('th');
        th.scope = 'col';
        th.textContent = headers[h];
        headRow.appendChild(th);
      }
      thead.appendChild(headRow);
      table.appendChild(thead);

      var tbody = document.createElement('tbody');
      rows.forEach(function (row) {
        var tr = document.createElement('tr');
        var rowPoints = row.questions * row.pointsPerQuestion;
        var sharePct = computeSharePercent(row, totals);

        var tdTopic = document.createElement('td');
        tdTopic.className = 'etm-topic-cell';
        tdTopic.textContent = row.topic;

        var tdQs = document.createElement('td');
        tdQs.className = 'etm-num-cell';
        tdQs.textContent = String(row.questions);

        var tdPtsPerQ = document.createElement('td');
        tdPtsPerQ.className = 'etm-num-cell';
        tdPtsPerQ.textContent = formatPoints(row.pointsPerQuestion);

        var tdRowTotal = document.createElement('td');
        tdRowTotal.className = 'etm-num-cell';
        tdRowTotal.textContent = formatPoints(rowPoints);

        var tdShare = document.createElement('td');
        tdShare.className = 'etm-num-cell';
        tdShare.textContent = sharePct.toFixed(1) + '%';

        var tdAction = document.createElement('td');
        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'etm-btn etm-btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.setAttribute('aria-label', 'Delete ' + row.topic);
        deleteBtn.addEventListener('click', function () {
          rows = rows.filter(function (item) {
            return item.id !== row.id;
          });
          saveTopics(rows);
          render();
          setStatus('Removed topic "' + row.topic + '".', false);
        });
        tdAction.appendChild(deleteBtn);

        tr.appendChild(tdTopic);
        tr.appendChild(tdQs);
        tr.appendChild(tdPtsPerQ);
        tr.appendChild(tdRowTotal);
        tr.appendChild(tdShare);
        tr.appendChild(tdAction);
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      tableWrap.appendChild(table);
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var topic = topicInput.value.trim();
      var questions = Math.floor(Number(questionsInput.value));
      var pointsPerQuestion = Number(pointsInput.value);

      if (!topic) {
        setStatus('Please enter a topic name.', true);
        topicInput.focus();
        return;
      }
      if (!Number.isFinite(questions) || questions < 1) {
        setStatus('Questions must be at least 1.', true);
        questionsInput.focus();
        return;
      }
      if (!Number.isFinite(pointsPerQuestion) || pointsPerQuestion < 0) {
        setStatus('Points per question must be 0 or greater.', true);
        pointsInput.focus();
        return;
      }

      rows.push({
        id: 'topic_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        topic: topic,
        questions: questions,
        pointsPerQuestion: pointsPerQuestion
      });

      saveTopics(rows);
      render();
      topicInput.value = '';
      topicInput.focus();
      setStatus('Added "' + topic + '" to the exam blueprint.', false);
    });

    copyBtn.addEventListener('click', function () {
      if (rows.length === 0) return;

      var totals = computeTotals();
      var lines = ['Exam Blueprint & Topic Coverage'];
      rows.forEach(function (row) {
        var rowPoints = row.questions * row.pointsPerQuestion;
        var share = computeSharePercent(row, totals).toFixed(1) + '%';
        lines.push(
          '- ' +
            row.topic +
            ': ' +
            row.questions +
            ' questions x ' +
            formatPoints(row.pointsPerQuestion) +
            ' pts = ' +
            formatPoints(rowPoints) +
            ' pts (' +
            share +
            ')'
        );
      });
      lines.push(
        'Total: ' + totals.totalQuestions + ' questions, ' + formatPoints(totals.totalPoints) + ' points'
      );

      var summaryText = lines.join('\n');
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(summaryText)
          .then(function () {
            setStatus('Blueprint copied to clipboard.', false);
          })
          .catch(function () {
            setStatus('Unable to access clipboard. Please copy manually.', true);
          });
      } else {
        setStatus('Clipboard API is unavailable in this browser.', true);
      }
    });

    exportBtn.addEventListener('click', function () {
      if (rows.length === 0) return;

      var totals = computeTotals();
      var csvLines = [
        ['Topic Name', 'Questions', 'Points / Question', 'Total Points', 'Share (%)'].join(',')
      ];

      rows.forEach(function (row) {
        var rowPoints = row.questions * row.pointsPerQuestion;
        var share = computeSharePercent(row, totals).toFixed(1) + '%';
        csvLines.push(
          [
            escapeCsvCell(row.topic),
            escapeCsvCell(row.questions),
            escapeCsvCell(formatPoints(row.pointsPerQuestion)),
            escapeCsvCell(formatPoints(rowPoints)),
            escapeCsvCell(share)
          ].join(',')
        );
      });

      csvLines.push(
        [
          escapeCsvCell('Total'),
          escapeCsvCell(totals.totalQuestions),
          escapeCsvCell(''),
          escapeCsvCell(formatPoints(totals.totalPoints)),
          escapeCsvCell('100.0%')
        ].join(',')
      );

      var blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = CSV_FILENAME;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatus('Exported ' + CSV_FILENAME + '.', false);
    });

    card.appendChild(header);
    card.appendChild(subtitle);
    card.appendChild(form);
    card.appendChild(summary);
    card.appendChild(tableWrap);
    card.appendChild(actions);
    card.appendChild(statusEl);

    var targetContainer =
      document.querySelector('.left-panel') ||
      document.querySelector('main') ||
      document.body;
    targetContainer.appendChild(card);

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExamTopicMatrix);
  } else {
    initExamTopicMatrix();
  }
})();
