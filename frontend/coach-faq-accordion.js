/**
 * Coaching Methodology & Interactive FAQ
 * Renders an accessible, theme-aware, mobile-safe FAQ accordion card
 * explaining the coaching workflow on the coach profile page.
 */
(function () {
  'use strict';

  var SECTION_ID = 'ap-coach-faq-section';
  var STYLE_ID = 'ap-coach-faq-styles';

  var FAQ_ITEMS = [
    {
      id: 'weekly-check-ins',
      title: 'How Weekly Check-Ins Work',
      keywords: 'weekly check-in meeting schedule progress goals feedback',
      answer:
        'Every week, you and your coach hold a structured 1-on-1 check-in to review completed tasks, resolve roadblocks, and calibrate your upcoming study targets. Each session ends with clear, actionable priorities for the next seven days.'
    },
    {
      id: 'exam-nets',
      title: 'How Exam Nets Are Analyzed',
      keywords: 'exam nets analysis mock test accuracy topic breakdown mistakes',
      answer:
        'Practice exam results are broken down by subject, topic, and question type to distinguish conceptual gaps from time-management errors. Your coach tracks net score trends over time to pinpoint the highest-impact subjects for immediate improvement.'
    },
    {
      id: 'parent-updates',
      title: 'How Parents Receive Updates',
      keywords: 'parents updates reports summary communication transparency progress',
      answer:
        'Parents receive concise weekly progress summaries covering attendance, study consistency, and mock exam trends without overwhelming students. Milestone alerts and scheduled parent touchpoints keep everyone aligned on realistic goals.'
    },
    {
      id: 'study-plans',
      title: 'How Study Plans Adapt',
      keywords: 'study plan adapt schedule dynamic workload exam date adjustments',
      answer:
        'Your weekly study schedule dynamically adjusts based on exam net performance, school workload, and upcoming mock exam dates. When a topic requires extra reinforcement or an unexpected event shifts your availability, your coach rebalances daily blocks immediately.'
    }
  ];

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + SECTION_ID + ', #' + SECTION_ID + ' *, #' + SECTION_ID + ' *::before, #' + SECTION_ID + ' *::after {',
      '  box-sizing: border-box;',
      '}',
      '#' + SECTION_ID + ' {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  margin-top: 20px;',
      '  background: var(--ap-surface, var(--kp-surface, #ffffff));',
      '  color: var(--ap-ink, var(--kp-text, #1e293b));',
      '  border: 1px solid var(--ap-border, var(--kp-border, #e5e2d9));',
      '  border-radius: 16px;',
      '  padding: 20px;',
      '  box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.06));',
      '  overflow-wrap: break-word;',
      '}',
      'html.dark #' + SECTION_ID + ', body.dark #' + SECTION_ID + ' {',
      '  background: var(--ap-surface, #111827);',
      '  color: var(--ap-ink, #f1f5f9);',
      '  border-color: var(--ap-border, rgba(148, 163, 184, 0.24));',
      '}',
      '.ap-coach-faq-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 16px;',
      '}',
      '.ap-coach-faq-heading-wrap {',
      '  min-width: 0;',
      '  flex: 1 1 240px;',
      '}',
      '.ap-coach-faq-title {',
      '  margin: 0 0 6px;',
      '  font-size: 18px;',
      '  font-weight: 700;',
      '  line-height: 1.3;',
      '  color: var(--ap-ink, var(--kp-text, #1e293b));',
      '}',
      '.ap-coach-faq-subtitle {',
      '  margin: 0;',
      '  font-size: 13px;',
      '  line-height: 1.5;',
      '  color: var(--ap-muted, #475569);',
      '}',
      'html.dark .ap-coach-faq-subtitle, body.dark .ap-coach-faq-subtitle {',
      '  color: var(--ap-muted, #cbd5e1);',
      '}',
      '.ap-coach-faq-controls {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  gap: 10px;',
      '  margin-bottom: 16px;',
      '  width: 100%;',
      '  max-width: 100%;',
      '}',
      '.ap-coach-faq-search {',
      '  flex: 1 1 220px;',
      '  min-width: 0;',
      '  width: 100%;',
      '  max-width: 100%;',
      '  padding: 10px 12px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--ap-border, var(--kp-border, #cbd5e1));',
      '  background: var(--ap-surface-2, var(--kp-bg, #faf9f6));',
      '  color: var(--ap-ink, var(--kp-text, #1e293b));',
      '  font-size: 14px;',
      '  font-family: inherit;',
      '}',
      '.ap-coach-faq-search::placeholder {',
      '  color: var(--ap-muted, #475569);',
      '  opacity: 1;',
      '}',
      'html.dark .ap-coach-faq-search, body.dark .ap-coach-faq-search {',
      '  background: var(--ap-surface-2, #1e293b);',
      '  color: var(--ap-ink, #f1f5f9);',
      '  border-color: var(--ap-border, rgba(148, 163, 184, 0.28));',
      '}',
      'html.dark .ap-coach-faq-search::placeholder, body.dark .ap-coach-faq-search::placeholder {',
      '  color: var(--ap-muted, #cbd5e1);',
      '}',
      '.ap-coach-faq-search:focus, .ap-coach-faq-toggle-all:focus, .ap-coach-faq-trigger:focus {',
      '  outline: 2px solid var(--ap-brand, var(--kp-emerald, #0d7a5f));',
      '  outline-offset: 2px;',
      '}',
      '.ap-coach-faq-toggle-all {',
      '  flex: 0 0 auto;',
      '  max-width: 100%;',
      '  padding: 10px 14px;',
      '  border-radius: 10px;',
      '  border: 1px solid var(--ap-brand, var(--kp-emerald, #0d7a5f));',
      '  background: var(--ap-brand, var(--kp-emerald, #0d7a5f));',
      '  color: #ffffff;',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  font-family: inherit;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  transition: background 0.15s ease, border-color 0.15s ease;',
      '}',
      '.ap-coach-faq-toggle-all:hover {',
      '  background: var(--ap-brand-hover, var(--kp-emerald-dark, #065f46));',
      '  border-color: var(--ap-brand-hover, var(--kp-emerald-dark, #065f46));',
      '}',
      '.ap-coach-faq-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '  width: 100%;',
      '  max-width: 100%;',
      '}',
      '.ap-coach-faq-item {',
      '  border: 1px solid var(--ap-border, var(--kp-border, #e5e2d9));',
      '  border-radius: 12px;',
      '  background: var(--ap-surface-2, var(--kp-surface-alt, #f5f5f4));',
      '  overflow: hidden;',
      '  max-width: 100%;',
      '}',
      'html.dark .ap-coach-faq-item, body.dark .ap-coach-faq-item {',
      '  background: var(--ap-surface-2, #1e293b);',
      '  border-color: var(--ap-border, rgba(148, 163, 184, 0.24));',
      '}',
      '.ap-coach-faq-trigger {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  padding: 14px 16px;',
      '  border: 0;',
      '  background: transparent;',
      '  color: var(--ap-ink, var(--kp-text, #1e293b));',
      '  font-size: 14px;',
      '  font-weight: 600;',
      '  font-family: inherit;',
      '  text-align: left;',
      '  cursor: pointer;',
      '}',
      '.ap-coach-faq-trigger:hover {',
      '  background: var(--ap-brand-soft, var(--kp-emerald-soft, #e6f4ef));',
      '}',
      'html.dark .ap-coach-faq-trigger:hover, body.dark .ap-coach-faq-trigger:hover {',
      '  background: rgba(148, 163, 184, 0.14);',
      '}',
      '.ap-coach-faq-trigger-label {',
      '  min-width: 0;',
      '  flex: 1 1 auto;',
      '  overflow-wrap: break-word;',
      '}',
      '.ap-coach-faq-icon {',
      '  flex: 0 0 auto;',
      '  font-size: 16px;',
      '  font-weight: 700;',
      '  line-height: 1;',
      '  color: var(--ap-brand-hover, var(--kp-emerald-dark, #065f46));',
      '}',
      'html.dark .ap-coach-faq-icon, body.dark .ap-coach-faq-icon {',
      '  color: #34d399;',
      '}',
      '.ap-coach-faq-panel {',
      '  padding: 0 16px 14px;',
      '  border-top: 1px solid var(--ap-border, var(--kp-border, #e5e2d9));',
      '  background: var(--ap-surface, var(--kp-surface, #ffffff));',
      '}',
      'html.dark .ap-coach-faq-panel, body.dark .ap-coach-faq-panel {',
      '  background: var(--ap-surface, #111827);',
      '  border-top-color: var(--ap-border, rgba(148, 163, 184, 0.2));',
      '}',
      '.ap-coach-faq-panel[hidden] {',
      '  display: none;',
      '}',
      '.ap-coach-faq-answer {',
      '  margin: 12px 0 0;',
      '  font-size: 13.5px;',
      '  line-height: 1.6;',
      '  color: var(--ap-ink, var(--kp-text, #1e293b));',
      '}',
      '.ap-coach-faq-empty {',
      '  margin: 0;',
      '  padding: 16px;',
      '  border-radius: 12px;',
      '  border: 1px dashed var(--ap-border, var(--kp-border, #cbd5e1));',
      '  font-size: 13.5px;',
      '  text-align: center;',
      '  color: var(--ap-muted, #475569);',
      '}',
      'html.dark .ap-coach-faq-empty, body.dark .ap-coach-faq-empty {',
      '  color: var(--ap-muted, #cbd5e1);',
      '}',
      '@media (max-width: 600px) {',
      '  #' + SECTION_ID + ' {',
      '    padding: 16px;',
      '  }',
      '  .ap-coach-faq-toggle-all {',
      '    width: 100%;',
      '  }',
      '}'
    ].join('\n');

    document.head.appendChild(style);
  }

  function createFaqCard() {
    if (document.getElementById(SECTION_ID)) return;

    injectStyles();

    var mountTarget =
      document.querySelector('.kp-main') ||
      document.querySelector('main') ||
      document.body;

    if (!mountTarget) return;

    var section = document.createElement('section');
    section.id = SECTION_ID;
    section.setAttribute('aria-labelledby', 'ap-coach-faq-heading');

    var header = document.createElement('div');
    header.className = 'ap-coach-faq-header';

    var headingWrap = document.createElement('div');
    headingWrap.className = 'ap-coach-faq-heading-wrap';

    var heading = document.createElement('h2');
    heading.id = 'ap-coach-faq-heading';
    heading.className = 'ap-coach-faq-title';
    heading.textContent = 'Coaching Workflow & FAQ';

    var subtitle = document.createElement('p');
    subtitle.className = 'ap-coach-faq-subtitle';
    subtitle.textContent =
      'Explore how weekly check-ins, exam net analytics, parent updates, and adaptive study plans work together.';

    headingWrap.appendChild(heading);
    headingWrap.appendChild(subtitle);
    header.appendChild(headingWrap);
    section.appendChild(header);

    var controls = document.createElement('div');
    controls.className = 'ap-coach-faq-controls';

    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'ap-coach-faq-search';
    searchInput.className = 'ap-coach-faq-search';
    searchInput.placeholder = 'Search topics or keywords...';
    searchInput.setAttribute('aria-label', 'Search coaching workflow and FAQ');

    var toggleAllBtn = document.createElement('button');
    toggleAllBtn.type = 'button';
    toggleAllBtn.id = 'ap-coach-faq-toggle-all';
    toggleAllBtn.className = 'ap-coach-faq-toggle-all';
    toggleAllBtn.textContent = 'Expand All';

    controls.appendChild(searchInput);
    controls.appendChild(toggleAllBtn);
    section.appendChild(controls);

    var list = document.createElement('div');
    list.className = 'ap-coach-faq-list';
    section.appendChild(list);

    var emptyState = document.createElement('p');
    emptyState.className = 'ap-coach-faq-empty';
    emptyState.textContent = 'No matching topics found. Try another keyword.';
    emptyState.hidden = true;
    section.appendChild(emptyState);

    var itemRefs = [];

    function setItemExpanded(ref, expanded) {
      ref.button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      ref.panel.hidden = !expanded;
      ref.icon.textContent = expanded ? '-' : '+';
    }

    function updateToggleAllLabel() {
      var visibleRefs = itemRefs.filter(function (ref) {
        return !ref.container.hidden;
      });
      var allExpanded =
        visibleRefs.length > 0 &&
        visibleRefs.every(function (ref) {
          return ref.button.getAttribute('aria-expanded') === 'true';
        });

      toggleAllBtn.textContent = allExpanded ? 'Collapse All' : 'Expand All';
      toggleAllBtn.disabled = visibleRefs.length === 0;
    }

    FAQ_ITEMS.forEach(function (item) {
      var itemEl = document.createElement('div');
      itemEl.className = 'ap-coach-faq-item';

      var btnId = 'ap-coach-faq-btn-' + item.id;
      var panelId = 'ap-coach-faq-panel-' + item.id;

      var trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = btnId;
      trigger.className = 'ap-coach-faq-trigger';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', panelId);

      var labelSpan = document.createElement('span');
      labelSpan.className = 'ap-coach-faq-trigger-label';
      labelSpan.textContent = item.title;

      var iconSpan = document.createElement('span');
      iconSpan.className = 'ap-coach-faq-icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = '+';

      trigger.appendChild(labelSpan);
      trigger.appendChild(iconSpan);

      var panel = document.createElement('div');
      panel.id = panelId;
      panel.className = 'ap-coach-faq-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', btnId);
      panel.hidden = true;

      var answer = document.createElement('p');
      answer.className = 'ap-coach-faq-answer';
      answer.textContent = item.answer;
      panel.appendChild(answer);

      var ref = {
        container: itemEl,
        button: trigger,
        panel: panel,
        icon: iconSpan,
        searchableText: (item.title + ' ' + item.answer + ' ' + item.keywords).toLowerCase()
      };

      trigger.addEventListener('click', function () {
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        setItemExpanded(ref, !isExpanded);
        updateToggleAllLabel();
      });

      itemEl.appendChild(trigger);
      itemEl.appendChild(panel);
      list.appendChild(itemEl);
      itemRefs.push(ref);
    });

    toggleAllBtn.addEventListener('click', function () {
      var visibleRefs = itemRefs.filter(function (ref) {
        return !ref.container.hidden;
      });
      var shouldExpand = visibleRefs.some(function (ref) {
        return ref.button.getAttribute('aria-expanded') !== 'true';
      });

      visibleRefs.forEach(function (ref) {
        setItemExpanded(ref, shouldExpand);
      });
      updateToggleAllLabel();
    });

    searchInput.addEventListener('input', function () {
      var query = searchInput.value.trim().toLowerCase();
      var visibleCount = 0;

      itemRefs.forEach(function (ref) {
        var matches = !query || ref.searchableText.indexOf(query) !== -1;
        ref.container.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      emptyState.hidden = visibleCount > 0;
      updateToggleAllLabel();
    });

    mountTarget.appendChild(section);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createFaqCard);
  } else {
    createFaqCard();
  }
})();
