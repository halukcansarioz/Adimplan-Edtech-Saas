(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_coach_booking_draft';
  var TIME_SLOTS = [
    'Mon 18:00',
    'Tue 17:00',
    'Wed 19:30',
    'Thu 18:30',
    'Fri 16:00',
    'Sat 11:00'
  ];
  var TARGET_EXAMS = ['TYT', 'AYT', 'LGS'];

  function loadDraft() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { name: '', exam: 'TYT', slot: TIME_SLOTS[0] };
      var parsed = JSON.parse(raw);
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        exam: TARGET_EXAMS.indexOf(parsed.exam) !== -1 ? parsed.exam : 'TYT',
        slot: TIME_SLOTS.indexOf(parsed.slot) !== -1 ? parsed.slot : TIME_SLOTS[0]
      };
    } catch (err) {
      return { name: '', exam: 'TYT', slot: TIME_SLOTS[0] };
    }
  }

  function saveDraft(draft) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch (err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function injectStyles() {
    if (document.getElementById('cbc-styles')) return;
    var style = document.createElement('style');
    style.id = 'cbc-styles';
    style.textContent = [
      '.cbc-card, .cbc-card *, .cbc-card *::before, .cbc-card *::after {',
      '  box-sizing: border-box;',
      '}',
      '.cbc-card {',
      '  --cbc-bg: var(--kp-surface, var(--surface, #ffffff));',
      '  --cbc-bg-alt: var(--kp-surface-alt, var(--surface-alt, #f3f1eb));',
      '  --cbc-text: var(--kp-text, var(--text-primary, #1e293b));',
      '  --cbc-muted: var(--kp-muted, var(--text-muted, #475569));',
      '  --cbc-border: var(--kp-border, var(--border-color, #cbd5e1));',
      '  --cbc-accent: var(--kp-emerald-dark, #095c47);',
      '  --cbc-accent-hover: #064435;',
      '  --cbc-accent-soft: var(--kp-emerald-soft, #e6f4ef);',
      '  --cbc-on-accent: #ffffff;',
      '  max-width: 100%;',
      '  width: 100%;',
      '  margin: 24px 0;',
      '  padding: 20px;',
      '  border-radius: 16px;',
      '  background-color: var(--cbc-bg);',
      '  color: var(--cbc-text);',
      '  border: 1px solid var(--cbc-border);',
      '  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);',
      '  font-family: inherit;',
      '}',
      '@media (prefers-color-scheme: dark) {',
      '  .cbc-card {',
      '    --cbc-bg: var(--kp-surface, #1e293b);',
      '    --cbc-bg-alt: var(--kp-surface-alt, #0f172a);',
      '    --cbc-text: var(--kp-text, #f8fafc);',
      '    --cbc-muted: var(--kp-muted, #cbd5e1);',
      '    --cbc-border: var(--kp-border, #334155);',
      '    --cbc-accent: #10b981;',
      '    --cbc-accent-hover: #34d399;',
      '    --cbc-accent-soft: rgba(16, 185, 129, 0.16);',
      '    --cbc-on-accent: #052e16;',
      '  }',
      '}',
      '[data-theme="dark"] .cbc-card, .dark .cbc-card {',
      '  --cbc-bg: var(--kp-surface, #1e293b);',
      '  --cbc-bg-alt: var(--kp-surface-alt, #0f172a);',
      '  --cbc-text: var(--kp-text, #f8fafc);',
      '  --cbc-muted: var(--kp-muted, #cbd5e1);',
      '  --cbc-border: var(--kp-border, #334155);',
      '  --cbc-accent: #10b981;',
      '  --cbc-accent-hover: #34d399;',
      '  --cbc-accent-soft: rgba(16, 185, 129, 0.16);',
      '  --cbc-on-accent: #052e16;',
      '}',
      '.cbc-header {',
      '  margin-bottom: 16px;',
      '}',
      '.cbc-title {',
      '  margin: 0 0 6px 0;',
      '  font-size: 1.25rem;',
      '  font-weight: 700;',
      '  color: var(--cbc-text);',
      '}',
      '.cbc-subtitle {',
      '  margin: 0;',
      '  font-size: 0.92rem;',
      '  color: var(--cbc-muted);',
      '}',
      '.cbc-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));',
      '  gap: 14px;',
      '  margin-bottom: 16px;',
      '}',
      '.cbc-field {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  min-width: 0;',
      '}',
      '.cbc-label {',
      '  font-size: 0.88rem;',
      '  font-weight: 600;',
      '  color: var(--cbc-text);',
      '}',
      '.cbc-input, .cbc-select {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  padding: 10px 12px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--cbc-border);',
      '  background-color: var(--cbc-bg-alt);',
      '  color: var(--cbc-text);',
      '  font-size: 0.95rem;',
      '  font-family: inherit;',
      '}',
      '.cbc-input:focus, .cbc-select:focus, .cbc-slot-btn:focus, .cbc-btn:focus {',
      '  outline: 2px solid var(--cbc-accent);',
      '  outline-offset: 2px;',
      '}',
      '.cbc-slots-wrap {',
      '  margin-bottom: 16px;',
      '}',
      '.cbc-slots {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '  margin-top: 8px;',
      '}',
      '.cbc-slot-btn {',
      '  padding: 8px 14px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--cbc-border);',
      '  background-color: var(--cbc-bg-alt);',
      '  color: var(--cbc-text);',
      '  font-size: 0.88rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  transition: background-color 0.15s ease, border-color 0.15s ease;',
      '}',
      '.cbc-slot-btn[aria-pressed="true"] {',
      '  background-color: var(--cbc-accent);',
      '  color: var(--cbc-on-accent);',
      '  border-color: var(--cbc-accent);',
      '}',
      '.cbc-summary {',
      '  padding: 12px 14px;',
      '  border-radius: 10px;',
      '  background-color: var(--cbc-bg-alt);',
      '  border: 1px solid var(--cbc-border);',
      '  font-size: 0.9rem;',
      '  color: var(--cbc-text);',
      '  margin-bottom: 16px;',
      '  word-break: break-word;',
      '}',
      '.cbc-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 10px;',
      '  align-items: center;',
      '}',
      '.cbc-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 10px 16px;',
      '  border-radius: 10px;',
      '  font-size: 0.92rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  text-decoration: none;',
      '  border: 1px solid transparent;',
      '  max-width: 100%;',
      '}',
      '.cbc-btn-primary {',
      '  background-color: var(--cbc-accent);',
      '  color: var(--cbc-on-accent);',
      '}',
      '.cbc-btn-primary:hover {',
      '  background-color: var(--cbc-accent-hover);',
      '}',
      '.cbc-btn-secondary {',
      '  background-color: var(--cbc-bg-alt);',
      '  color: var(--cbc-text);',
      '  border-color: var(--cbc-border);',
      '}',
      '.cbc-status {',
      '  font-size: 0.85rem;',
      '  color: var(--cbc-muted);',
      '  min-height: 1.2em;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function buildRequestMessage(draft) {
    var requester = draft.name.trim() || 'Student / Parent';
    return (
      'Hello! I would like to book a consultation.\n' +
      'Name: ' + requester + '\n' +
      'Target Exam: ' + draft.exam + '\n' +
      'Preferred Weekly Slot: ' + draft.slot
    );
  }

  function mountBookingCard() {
    if (document.getElementById('coach-booking-card')) return;
    injectStyles();

    var draft = loadDraft();
    var container =
      document.querySelector('main.kp-main') ||
      document.querySelector('main') ||
      document.body;

    var card = document.createElement('section');
    card.id = 'coach-booking-card';
    card.className = 'cbc-card';
    card.setAttribute('aria-labelledby', 'cbc-heading');

    var header = document.createElement('div');
    header.className = 'cbc-header';

    var title = document.createElement('h2');
    title.id = 'cbc-heading';
    title.className = 'cbc-title';
    title.textContent = 'Book a Consultation & Availability';

    var subtitle = document.createElement('p');
    subtitle.className = 'cbc-subtitle';
    subtitle.textContent =
      'Select your preferred weekly time slot and share your consultation request.';

    header.appendChild(title);
    header.appendChild(subtitle);
    card.appendChild(header);

    var grid = document.createElement('div');
    grid.className = 'cbc-grid';

    var nameField = document.createElement('div');
    nameField.className = 'cbc-field';
    var nameLabel = document.createElement('label');
    nameLabel.className = 'cbc-label';
    nameLabel.setAttribute('for', 'cbc-requester-name');
    nameLabel.textContent = 'Student / Parent Name';
    var nameInput = document.createElement('input');
    nameInput.id = 'cbc-requester-name';
    nameInput.className = 'cbc-input';
    nameInput.type = 'text';
    nameInput.placeholder = 'Enter full name';
    nameInput.value = draft.name;
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);

    var examField = document.createElement('div');
    examField.className = 'cbc-field';
    var examLabel = document.createElement('label');
    examLabel.className = 'cbc-label';
    examLabel.setAttribute('for', 'cbc-target-exam');
    examLabel.textContent = 'Target Exam';
    var examSelect = document.createElement('select');
    examSelect.id = 'cbc-target-exam';
    examSelect.className = 'cbc-select';
    TARGET_EXAMS.forEach(function (exam) {
      var option = document.createElement('option');
      option.value = exam;
      option.textContent = exam;
      if (exam === draft.exam) option.selected = true;
      examSelect.appendChild(option);
    });
    examField.appendChild(examLabel);
    examField.appendChild(examSelect);

    grid.appendChild(nameField);
    grid.appendChild(examField);
    card.appendChild(grid);

    var slotsWrap = document.createElement('div');
    slotsWrap.className = 'cbc-slots-wrap';
    var slotsLabel = document.createElement('div');
    slotsLabel.className = 'cbc-label';
    slotsLabel.id = 'cbc-slots-label';
    slotsLabel.textContent = 'Weekly Available Time Slots';
    var slotsGroup = document.createElement('div');
    slotsGroup.className = 'cbc-slots';
    slotsGroup.setAttribute('role', 'group');
    slotsGroup.setAttribute('aria-labelledby', 'cbc-slots-label');

    var slotButtons = [];
    TIME_SLOTS.forEach(function (slot) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cbc-slot-btn';
      btn.textContent = slot;
      btn.setAttribute('aria-pressed', slot === draft.slot ? 'true' : 'false');
      btn.addEventListener('click', function () {
        draft.slot = slot;
        slotButtons.forEach(function (item) {
          item.setAttribute('aria-pressed', item === btn ? 'true' : 'false');
        });
        updateSummaryAndStorage();
      });
      slotButtons.push(btn);
      slotsGroup.appendChild(btn);
    });

    slotsWrap.appendChild(slotsLabel);
    slotsWrap.appendChild(slotsGroup);
    card.appendChild(slotsWrap);

    var summaryBox = document.createElement('div');
    summaryBox.className = 'cbc-summary';
    summaryBox.id = 'cbc-summary-preview';
    card.appendChild(summaryBox);

    var actions = document.createElement('div');
    actions.className = 'cbc-actions';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'cbc-btn cbc-btn-secondary';
    copyBtn.textContent = 'Copy Request';

    var whatsappLink = document.createElement('a');
    whatsappLink.className = 'cbc-btn cbc-btn-primary';
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    whatsappLink.textContent = 'Send via WhatsApp';

    var statusMsg = document.createElement('span');
    statusMsg.className = 'cbc-status';
    statusMsg.setAttribute('role', 'status');
    statusMsg.setAttribute('aria-live', 'polite');

    actions.appendChild(copyBtn);
    actions.appendChild(whatsappLink);
    actions.appendChild(statusMsg);
    card.appendChild(actions);

    function updateSummaryAndStorage() {
      saveDraft(draft);
      var msg = buildRequestMessage(draft);
      summaryBox.textContent =
        'Selected Slot: ' +
        draft.slot +
        ' | Exam: ' +
        draft.exam +
        ' | Requester: ' +
        (draft.name.trim() || 'Not specified');
      whatsappLink.href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    }

    nameInput.addEventListener('input', function () {
      draft.name = nameInput.value;
      updateSummaryAndStorage();
    });

    examSelect.addEventListener('change', function () {
      draft.exam = examSelect.value;
      updateSummaryAndStorage();
    });

    copyBtn.addEventListener('click', function () {
      var msg = buildRequestMessage(draft);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(msg)
          .then(function () {
            statusMsg.textContent = 'Request copied to clipboard.';
          })
          .catch(function () {
            statusMsg.textContent = 'Unable to copy automatically.';
          });
      } else {
        statusMsg.textContent = 'Clipboard API is unavailable in this browser.';
      }
    });

    updateSummaryAndStorage();
    container.appendChild(card);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountBookingCard);
  } else {
    mountBookingCard();
  }
})();
