(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_kronometre_pace_preset';

  var PRESETS = [
    { id: 'tyt', label: 'TYT 165m / 120Q', minutes: 165, questions: 120 },
    { id: 'ayt', label: 'AYT 180m / 80Q', minutes: 180, questions: 80 },
    { id: 'lgs-verbal', label: 'LGS Verbal 75m / 50Q', minutes: 75, questions: 50 },
    { id: 'lgs-numerical', label: 'LGS Numerical 80m / 40Q', minutes: 80, questions: 40 }
  ];

  var CHECKPOINTS = [
    { label: '25% Checkpoint', ratio: 0.25 },
    { label: '50% Checkpoint', ratio: 0.5 },
    { label: '75% Checkpoint', ratio: 0.75 }
  ];

  function loadSelectedPresetId() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && PRESETS.some(function (p) { return p.id === saved; })) {
        return saved;
      }
    } catch (err) {
      /* Ignore storage access errors */
    }
    return PRESETS[0].id;
  }

  function saveSelectedPresetId(presetId) {
    try {
      window.localStorage.setItem(STORAGE_KEY, presetId);
    } catch (err) {
      /* Ignore storage access errors */
    }
  }

  function getPresetById(presetId) {
    for (var i = 0; i < PRESETS.length; i += 1) {
      if (PRESETS[i].id === presetId) return PRESETS[i];
    }
    return PRESETS[0];
  }

  function formatTargetSeconds(minutes, questions) {
    var secPerQuestion = (minutes * 60) / questions;
    return secPerQuestion.toFixed(1) + ' sec / question';
  }

  function formatMinutesTarget(minutes, ratio) {
    var totalSeconds = Math.round(minutes * 60 * ratio);
    var mins = Math.floor(totalSeconds / 60);
    var secs = totalSeconds % 60;
    if (secs === 0) return mins + ' min';
    return mins + 'm ' + String(secs).padStart(2, '0') + 's';
  }

  function formatQuestionTarget(questions, ratio) {
    return Math.round(questions * ratio) + ' Q';
  }

  function buildPacePlanText(preset) {
    var lines = [
      'Exam Pace Plan: ' + preset.label,
      'Target Pace: ' + formatTargetSeconds(preset.minutes, preset.questions)
    ];
    CHECKPOINTS.forEach(function (cp) {
      lines.push(
        cp.label +
          ': ' +
          formatQuestionTarget(preset.questions, cp.ratio) +
          ' at ' +
          formatMinutesTarget(preset.minutes, cp.ratio)
      );
    });
    return lines.join('\n');
  }

  function injectStyles() {
    if (document.getElementById('kronometre-pace-presets-styles')) return;
    var style = document.createElement('style');
    style.id = 'kronometre-pace-presets-styles';
    style.textContent = [
      '.pace-presets-card,',
      '.pace-presets-card * {',
      '  box-sizing: border-box;',
      '  max-width: 100%;',
      '}',
      '.pace-presets-card {',
      '  background: var(--surface, #ffffff);',
      '  border: 1px solid var(--border, #e2dfd7);',
      '  border-radius: 16px;',
      '  padding: 18px;',
      '  color: var(--text-main, #0f172a);',
      '  min-width: 0;',
      '}',
      '.pace-presets-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  margin-bottom: 12px;',
      '}',
      '.pace-presets-title {',
      '  margin: 0;',
      '  font-size: 16px;',
      '  font-weight: 700;',
      '  color: var(--text-main, #0f172a);',
      '}',
      '.pace-presets-subtitle {',
      '  margin: 0 0 12px;',
      '  font-size: 13px;',
      '  color: var(--text-muted, #475569);',
      '}',
      '.pace-presets-grid {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '  margin-bottom: 14px;',
      '}',
      '.pace-preset-btn {',
      '  padding: 8px 12px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--border, #e2dfd7);',
      '  background: var(--surface-soft, #f3f1eb);',
      '  color: var(--text-main, #0f172a);',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  line-height: 1.3;',
      '}',
      '.pace-preset-btn:hover {',
      '  border-color: var(--emerald, #0d7a5f);',
      '}',
      '.pace-preset-btn:focus-visible,',
      '.pace-copy-btn:focus-visible {',
      '  outline: 2px solid var(--emerald, #0d7a5f);',
      '  outline-offset: 2px;',
      '}',
      '.pace-preset-btn.is-active {',
      '  background: var(--emerald-dark, #095c47);',
      '  border-color: var(--emerald-dark, #095c47);',
      '  color: #ffffff;',
      '}',
      '.pace-summary-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));',
      '  gap: 10px;',
      '  margin-bottom: 14px;',
      '}',
      '.pace-metric-box {',
      '  background: var(--surface-soft, #f3f1eb);',
      '  border: 1px solid var(--border, #e2dfd7);',
      '  border-radius: 12px;',
      '  padding: 12px;',
      '  min-width: 0;',
      '}',
      '.pace-metric-label {',
      '  display: block;',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  color: var(--text-muted, #475569);',
      '  margin-bottom: 4px;',
      '}',
      '.pace-metric-value {',
      '  display: block;',
      '  font-size: 15px;',
      '  font-weight: 700;',
      '  color: var(--text-main, #0f172a);',
      '  word-break: break-word;',
      '}',
      '.pace-metric-sub {',
      '  display: block;',
      '  font-size: 12px;',
      '  color: var(--text-muted, #475569);',
      '  margin-top: 2px;',
      '}',
      '.pace-actions-row {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  gap: 10px;',
      '}',
      '.pace-copy-btn {',
      '  padding: 9px 14px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--emerald-dark, #095c47);',
      '  background: var(--emerald-dark, #095c47);',
      '  color: #ffffff;',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '}',
      '.pace-copy-btn:hover {',
      '  opacity: 0.92;',
      '}',
      '.pace-copy-status {',
      '  font-size: 13px;',
      '  color: var(--text-muted, #475569);',
      '}',
      '@media (max-width: 480px) {',
      '  .pace-presets-card {',
      '    padding: 14px;',
      '  }',
      '  .pace-summary-grid {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function initPacePresets() {
    if (document.getElementById('examPacePresetsCard')) return;
    injectStyles();

    var selectedPresetId = loadSelectedPresetId();
    var copyTimer = null;

    var card = document.createElement('section');
    card.id = 'examPacePresetsCard';
    card.className = 'card pace-presets-card';
    card.setAttribute('aria-labelledby', 'examPacePresetsTitle');

    var header = document.createElement('div');
    header.className = 'pace-presets-header';

    var title = document.createElement('h2');
    title.id = 'examPacePresetsTitle';
    title.className = 'pace-presets-title';
    title.textContent = 'Exam Pace Presets & Checkpoints';
    header.appendChild(title);

    var subtitle = document.createElement('p');
    subtitle.className = 'pace-presets-subtitle';
    subtitle.textContent = 'Select an exam template to calculate target seconds per question and 25% / 50% / 75% checkpoints.';

    var presetGrid = document.createElement('div');
    presetGrid.className = 'pace-presets-grid';
    presetGrid.setAttribute('role', 'group');
    presetGrid.setAttribute('aria-label', 'Exam Pace Presets');

    var summaryGrid = document.createElement('div');
    summaryGrid.className = 'pace-summary-grid';

    var targetBox = document.createElement('div');
    targetBox.className = 'pace-metric-box';
    var targetLabel = document.createElement('span');
    targetLabel.className = 'pace-metric-label';
    targetLabel.textContent = 'Target Sec / Question';
    var targetValue = document.createElement('span');
    targetValue.className = 'pace-metric-value';
    var targetSub = document.createElement('span');
    targetSub.className = 'pace-metric-sub';
    targetBox.appendChild(targetLabel);
    targetBox.appendChild(targetValue);
    targetBox.appendChild(targetSub);
    summaryGrid.appendChild(targetBox);

    var checkpointElements = CHECKPOINTS.map(function (cp) {
      var box = document.createElement('div');
      box.className = 'pace-metric-box';

      var cpLabel = document.createElement('span');
      cpLabel.className = 'pace-metric-label';
      cpLabel.textContent = cp.label;

      var cpValue = document.createElement('span');
      cpValue.className = 'pace-metric-value';

      var cpSub = document.createElement('span');
      cpSub.className = 'pace-metric-sub';

      box.appendChild(cpLabel);
      box.appendChild(cpValue);
      box.appendChild(cpSub);
      summaryGrid.appendChild(box);

      return { ratio: cp.ratio, valueEl: cpValue, subEl: cpSub };
    });

    var actionsRow = document.createElement('div');
    actionsRow.className = 'pace-actions-row';

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'pace-copy-btn';
    copyBtn.textContent = 'Copy Pace Plan';

    var copyStatus = document.createElement('span');
    copyStatus.className = 'pace-copy-status';
    copyStatus.setAttribute('role', 'status');
    copyStatus.setAttribute('aria-live', 'polite');

    actionsRow.appendChild(copyBtn);
    actionsRow.appendChild(copyStatus);

    var presetButtons = PRESETS.map(function (preset) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pace-preset-btn';
      btn.textContent = preset.label;
      btn.setAttribute('data-pace-preset', preset.id);
      btn.addEventListener('click', function () {
        selectedPresetId = preset.id;
        saveSelectedPresetId(selectedPresetId);
        render();
      });
      presetGrid.appendChild(btn);
      return { id: preset.id, el: btn };
    });

    function render() {
      var activePreset = getPresetById(selectedPresetId);

      presetButtons.forEach(function (item) {
        var isActive = item.id === activePreset.id;
        item.el.classList.toggle('is-active', isActive);
        item.el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      targetValue.textContent = formatTargetSeconds(activePreset.minutes, activePreset.questions);
      targetSub.textContent = activePreset.minutes + ' min total / ' + activePreset.questions + ' Q';

      checkpointElements.forEach(function (cp) {
        cp.valueEl.textContent = formatMinutesTarget(activePreset.minutes, cp.ratio);
        cp.subEl.textContent = 'Target: ' + formatQuestionTarget(activePreset.questions, cp.ratio);
      });
    }

    copyBtn.addEventListener('click', function () {
      var activePreset = getPresetById(selectedPresetId);
      var textToCopy = buildPacePlanText(activePreset);

      if (copyTimer) {
        window.clearTimeout(copyTimer);
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(textToCopy).then(
          function () {
            copyStatus.textContent = 'Pace plan copied to clipboard.';
            copyTimer = window.setTimeout(function () {
              copyStatus.textContent = '';
            }, 2500);
          },
          function () {
            copyStatus.textContent = 'Unable to copy pace plan.';
          }
        );
      } else {
        copyStatus.textContent = 'Clipboard API is unavailable in this browser.';
      }
    });

    card.appendChild(header);
    card.appendChild(subtitle);
    card.appendChild(presetGrid);
    card.appendChild(summaryGrid);
    card.appendChild(actionsRow);

    var container = document.querySelector('main.page-wrap') || document.body;
    container.appendChild(card);

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPacePresets);
  } else {
    initPacePresets();
  }
})();
