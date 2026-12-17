(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_coach_checkin_tpl';
  var SCENARIOS = [
    {
      id: 'strong-progress',
      label: 'Strong Progress',
      build: function (student, milestone) {
        return (
          'Hi ' + student + ',\n\n' +
          'Great work this week! Your consistency and focus have really paid off, and you hit your study targets right on schedule.\n\n' +
          'Next milestone: ' + milestone + '.\n\n' +
          'Keep up the momentum—let me know if you need any extra practice materials before our next check-in!'
        );
      }
    },
    {
      id: 'missed-targets',
      label: 'Missed Targets',
      build: function (student, milestone) {
        return (
          'Hi ' + student + ',\n\n' +
          'I noticed this week was a bit heavier and a few targets were missed—that happens, and we can adjust the plan together.\n\n' +
          'Let us refocus on one clear priority for next week: ' + milestone + '.\n\n' +
          'Reply with a quick update on what slowed you down so we can trim the workload and get back on track.'
        );
      }
    },
    {
      id: 'pre-exam-boost',
      label: 'Pre-Exam Boost',
      build: function (student, milestone) {
        return (
          'Hi ' + student + ',\n\n' +
          'Exam week is approaching, and you have built a solid foundation. Focus on timed review, light revision of weak spots, and steady rest.\n\n' +
          'Key milestone before test day: ' + milestone + '.\n\n' +
          'Trust your preparation—you are ready for this!'
        );
      }
    },
    {
      id: 'parent-update',
      label: 'Parent Update',
      build: function (student, milestone) {
        return (
          'Hello,\n\n' +
          'Here is a brief weekly coaching update for ' + student + '. We reviewed this week\'s study routine and set a clear focus for the coming days.\n\n' +
          'Upcoming milestone: ' + milestone + '.\n\n' +
          'Thank you for your continued support at home. Please feel free to reach out with any questions.'
        );
      }
    }
  ];

  var DEFAULT_STATE = {
    scenario: SCENARIOS[0].id,
    studentName: '',
    milestone: ''
  };

  function getScenarioById(id) {
    for (var i = 0; i < SCENARIOS.length; i++) {
      if (SCENARIOS[i].id === id) return SCENARIOS[i];
    }
    return SCENARIOS[0];
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {
        scenario: DEFAULT_STATE.scenario,
        studentName: DEFAULT_STATE.studentName,
        milestone: DEFAULT_STATE.milestone
      };
      var parsed = JSON.parse(raw);
      var validScenario = SCENARIOS.some(function (s) {
        return s.id === parsed.scenario;
      });
      return {
        scenario: validScenario ? parsed.scenario : DEFAULT_STATE.scenario,
        studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
        milestone: typeof parsed.milestone === 'string' ? parsed.milestone : ''
      };
    } catch (err) {
      return {
        scenario: DEFAULT_STATE.scenario,
        studentName: DEFAULT_STATE.studentName,
        milestone: DEFAULT_STATE.milestone
      };
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function clearState() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      // Ignore storage errors
    }
  }

  function injectStyles() {
    if (document.getElementById('cct-styles')) return;
    var style = document.createElement('style');
    style.id = 'cct-styles';
    style.textContent = [
      '.cct-card, .cct-card *, .cct-card *::before, .cct-card *::after {',
      '  box-sizing: border-box;',
      '}',
      '.cct-card {',
      '  --cct-bg: var(--card, #ffffff);',
      '  --cct-bg-alt: var(--bg, #f4f7fb);',
      '  --cct-text: var(--ink, #0f172a);',
      '  --cct-muted: #475569;',
      '  --cct-border: var(--border, #cbd5e1);',
      '  --cct-accent: #4338ca;',
      '  --cct-accent-hover: #3730a3;',
      '  --cct-on-accent: #ffffff;',
      '  --cct-btn-bg: #f8fafc;',
      '  --cct-btn-text: #0f172a;',
      '  max-width: 100%;',
      '  width: 100%;',
      '  margin: 24px 0;',
      '  padding: 20px;',
      '  border-radius: var(--radius, 14px);',
      '  background-color: var(--cct-bg);',
      '  color: var(--cct-text);',
      '  border: 1px solid var(--cct-border);',
      '  box-shadow: var(--shadow, 0 4px 18px rgba(15, 23, 42, 0.06));',
      '  font-family: inherit;',
      '  overflow-x: hidden;',
      '}',
      '@media (prefers-color-scheme: dark) {',
      '  .cct-card {',
      '    --cct-bg: var(--card, #111827);',
      '    --cct-bg-alt: var(--bg, #0b1120);',
      '    --cct-text: var(--ink, #f1f5f9);',
      '    --cct-muted: #cbd5e1;',
      '    --cct-border: var(--border, #334155);',
      '    --cct-accent: #4f46e5;',
      '    --cct-accent-hover: #4338ca;',
      '    --cct-on-accent: #ffffff;',
      '    --cct-btn-bg: #1e293b;',
      '    --cct-btn-text: #f1f5f9;',
      '  }',
      '}',
      '[data-theme="dark"] .cct-card, .dark .cct-card {',
      '  --cct-bg: var(--card, #111827);',
      '  --cct-bg-alt: var(--bg, #0b1120);',
      '  --cct-text: var(--ink, #f1f5f9);',
      '  --cct-muted: #cbd5e1;',
      '  --cct-border: var(--border, #334155);',
      '  --cct-accent: #4f46e5;',
      '  --cct-accent-hover: #4338ca;',
      '  --cct-on-accent: #ffffff;',
      '  --cct-btn-bg: #1e293b;',
      '  --cct-btn-text: #f1f5f9;',
      '}',
      '.cct-header {',
      '  margin-bottom: 16px;',
      '}',
      '.cct-title {',
      '  margin: 0 0 6px 0;',
      '  font-size: 1.25rem;',
      '  font-weight: 700;',
      '  color: var(--cct-text);',
      '}',
      '.cct-subtitle {',
      '  margin: 0;',
      '  font-size: 0.92rem;',
      '  color: var(--cct-muted);',
      '}',
      '.cct-scenarios-wrap {',
      '  margin-bottom: 16px;',
      '}',
      '.cct-label {',
      '  display: block;',
      '  font-size: 0.88rem;',
      '  font-weight: 600;',
      '  color: var(--cct-text);',
      '  margin-bottom: 6px;',
      '}',
      '.cct-scenarios {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '}',
      '.cct-card .cct-scenario-btn {',
      '  padding: 8px 14px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--cct-border);',
      '  background-color: var(--cct-btn-bg);',
      '  color: var(--cct-btn-text);',
      '  font-size: 0.88rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  max-width: 100%;',
      '  transition: background-color 0.15s ease, border-color 0.15s ease;',
      '}',
      '.cct-card .cct-scenario-btn[aria-pressed="true"] {',
      '  background-color: var(--cct-accent);',
      '  color: var(--cct-on-accent);',
      '  border-color: var(--cct-accent);',
      '}',
      '.cct-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));',
      '  gap: 14px;',
      '  margin-bottom: 16px;',
      '}',
      '.cct-field {',
      '  display: flex;',
      '  flex-direction: column;',
      '  min-width: 0;',
      '}',
      '.cct-card .cct-input {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  padding: 10px 12px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--cct-border);',
      '  background-color: var(--cct-bg-alt);',
      '  color: var(--cct-text);',
      '  font-size: 0.95rem;',
      '  font-family: inherit;',
      '}',
      '.cct-input:focus, .cct-scenario-btn:focus, .cct-btn:focus {',
      '  outline: 2px solid var(--cct-accent);',
      '  outline-offset: 2px;',
      '}',
      '.cct-preview-wrap {',
      '  margin-bottom: 16px;',
      '}',
      '.cct-preview {',
      '  margin: 0;',
      '  padding: 14px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--cct-border);',
      '  background-color: var(--cct-bg-alt);',
      '  color: var(--cct-text);',
      '  font-size: 0.92rem;',
      '  line-height: 1.55;',
      '  white-space: pre-wrap;',
      '  word-break: break-word;',
      '  max-width: 100%;',
      '}',
      '.cct-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 10px;',
      '  align-items: center;',
      '}',
      '.cct-card .cct-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 10px 16px;',
      '  border-radius: 10px;',
      '  font-size: 0.92rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  text-decoration: none;',
      '  border: 1px solid var(--cct-border);',
      '  max-width: 100%;',
      '}',
      '.cct-card .cct-btn-primary {',
      '  background-color: var(--cct-accent);',
      '  color: var(--cct-on-accent);',
      '  border-color: var(--cct-accent);',
      '}',
      '.cct-card .cct-btn-primary:hover {',
      '  background-color: var(--cct-accent-hover);',
      '}',
      '.cct-card .cct-btn-secondary {',
      '  background-color: var(--cct-btn-bg);',
      '  color: var(--cct-btn-text);',
      '}',
      '.cct-status {',
      '  font-size: 0.86rem;',
      '  color: var(--cct-muted);',
      '  min-height: 1.2em;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function buildMessage(state) {
    var scenario = getScenarioById(state.scenario);
    var student = state.studentName.trim() || 'Student';
    var milestone = state.milestone.trim() || 'Complete this week\'s priority study blocks';
    return scenario.build(student, milestone);
  }

  function mountCheckinTemplatesCard() {
    if (document.getElementById('coach-checkin-templates-card')) return;
    injectStyles();

    var state = loadState();
    var container =
      document.querySelector('.container') ||
      document.querySelector('main') ||
      document.body;

    var card = document.createElement('section');
    card.id = 'coach-checkin-templates-card';
    card.className = 'cct-card';
    card.setAttribute('aria-labelledby', 'cct-heading');

    var header = document.createElement('div');
    header.className = 'cct-header';

    var title = document.createElement('h2');
    title.id = 'cct-heading';
    title.className = 'cct-title';
    title.textContent = 'Weekly Check-In Message Templates';

    var subtitle = document.createElement('p');
    subtitle.className = 'cct-subtitle';
    subtitle.textContent =
      'Select a coaching scenario, customize the student and milestone, and share the draft.';

    header.appendChild(title);
    header.appendChild(subtitle);
    card.appendChild(header);

    var scenariosWrap = document.createElement('div');
    scenariosWrap.className = 'cct-scenarios-wrap';

    var scenariosLabel = document.createElement('div');
    scenariosLabel.id = 'cct-scenarios-label';
    scenariosLabel.className = 'cct-label';
    scenariosLabel.textContent = 'Scenario';

    var scenariosGroup = document.createElement('div');
    scenariosGroup.className = 'cct-scenarios';
    scenariosGroup.setAttribute('role', 'group');
    scenariosGroup.setAttribute('aria-labelledby', 'cct-scenarios-label');

    var scenarioButtons = [];
    SCENARIOS.forEach(function (scenario) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cct-scenario-btn';
      btn.textContent = scenario.label;
      btn.setAttribute('aria-pressed', scenario.id === state.scenario ? 'true' : 'false');
      btn.addEventListener('click', function () {
        state.scenario = scenario.id;
        syncScenarioButtons();
        updatePreviewAndStorage();
        statusMsg.textContent = '';
      });
      scenarioButtons.push({ id: scenario.id, el: btn });
      scenariosGroup.appendChild(btn);
    });

    scenariosWrap.appendChild(scenariosLabel);
    scenariosWrap.appendChild(scenariosGroup);
    card.appendChild(scenariosWrap);

    var grid = document.createElement('div');
    grid.className = 'cct-grid';

    var nameField = document.createElement('div');
    nameField.className = 'cct-field';
    var nameLabel = document.createElement('label');
    nameLabel.className = 'cct-label';
    nameLabel.setAttribute('for', 'cct-student-name');
    nameLabel.textContent = 'Student Name';
    var nameInput = document.createElement('input');
    nameInput.id = 'cct-student-name';
    nameInput.className = 'cct-input';
    nameInput.type = 'text';
    nameInput.placeholder = 'e.g. Alex Johnson';
    nameInput.value = state.studentName;
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);

    var milestoneField = document.createElement('div');
    milestoneField.className = 'cct-field';
    var milestoneLabel = document.createElement('label');
    milestoneLabel.className = 'cct-label';
    milestoneLabel.setAttribute('for', 'cct-next-milestone');
    milestoneLabel.textContent = 'Next Milestone';
    var milestoneInput = document.createElement('input');
    milestoneInput.id = 'cct-next-milestone';
    milestoneInput.className = 'cct-input';
    milestoneInput.type = 'text';
    milestoneInput.placeholder = 'e.g. Complete 2 timed practice sets';
    milestoneInput.value = state.milestone;
    milestoneField.appendChild(milestoneLabel);
    milestoneField.appendChild(milestoneInput);

    grid.appendChild(nameField);
    grid.appendChild(milestoneField);
    card.appendChild(grid);

    var previewWrap = document.createElement('div');
    previewWrap.className = 'cct-preview-wrap';
    var previewLabel = document.createElement('div');
    previewLabel.id = 'cct-preview-label';
    previewLabel.className = 'cct-label';
    previewLabel.textContent = 'Message Draft';
    var previewBox = document.createElement('pre');
    previewBox.id = 'cct-message-preview';
    previewBox.className = 'cct-preview';
    previewBox.setAttribute('aria-labelledby', 'cct-preview-label');
    previewWrap.appendChild(previewLabel);
    previewWrap.appendChild(previewBox);
    card.appendChild(previewWrap);

    var actions = document.createElement('div');
    actions.className = 'cct-actions';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'cct-btn cct-btn-secondary';
    copyBtn.textContent = 'Copy Message';

    var whatsappLink = document.createElement('a');
    whatsappLink.className = 'cct-btn cct-btn-primary';
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    whatsappLink.textContent = 'Send via WhatsApp';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'cct-btn cct-btn-secondary';
    resetBtn.textContent = 'Reset';

    var statusMsg = document.createElement('span');
    statusMsg.className = 'cct-status';
    statusMsg.setAttribute('role', 'status');
    statusMsg.setAttribute('aria-live', 'polite');

    actions.appendChild(copyBtn);
    actions.appendChild(whatsappLink);
    actions.appendChild(resetBtn);
    actions.appendChild(statusMsg);
    card.appendChild(actions);

    function syncScenarioButtons() {
      scenarioButtons.forEach(function (item) {
        item.el.setAttribute('aria-pressed', item.id === state.scenario ? 'true' : 'false');
      });
    }

    function updatePreviewAndStorage() {
      saveState(state);
      var msg = buildMessage(state);
      previewBox.textContent = msg;
      whatsappLink.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    }

    nameInput.addEventListener('input', function () {
      state.studentName = nameInput.value;
      updatePreviewAndStorage();
    });

    milestoneInput.addEventListener('input', function () {
      state.milestone = milestoneInput.value;
      updatePreviewAndStorage();
    });

    copyBtn.addEventListener('click', function () {
      var msg = buildMessage(state);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(msg)
          .then(function () {
            statusMsg.textContent = 'Message copied to clipboard.';
          })
          .catch(function () {
            statusMsg.textContent = 'Unable to copy automatically.';
          });
      } else {
        statusMsg.textContent = 'Clipboard copy is not supported in this browser.';
      }
    });

    resetBtn.addEventListener('click', function () {
      state.scenario = DEFAULT_STATE.scenario;
      state.studentName = DEFAULT_STATE.studentName;
      state.milestone = DEFAULT_STATE.milestone;
      nameInput.value = '';
      milestoneInput.value = '';
      syncScenarioButtons();
      clearState();
      var msg = buildMessage(state);
      previewBox.textContent = msg;
      whatsappLink.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
      statusMsg.textContent = 'Template settings reset.';
    });

    updatePreviewAndStorage();
    container.appendChild(card);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountCheckinTemplatesCard);
  } else {
    mountCheckinTemplatesCard();
  }
})();
