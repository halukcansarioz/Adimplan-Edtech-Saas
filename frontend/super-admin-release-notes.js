/**
 * Platform Admin — Release Notes & Maintenance Notice Builder
 * Dark-theme, WCAG AA compliant card with localStorage persistence,
 * clipboard copy, and CSV export.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_sa_release_notes';
  var NOTICE_TYPES = [
    'Feature Release',
    'Security Patch',
    'Scheduled Maintenance',
  ];

  function injectStyles() {
    if (document.getElementById('sarn-styles')) return;

    var style = document.createElement('style');
    style.id = 'sarn-styles';
    style.textContent =
      '#sarn-card, #sarn-card * { box-sizing: border-box; max-width: 100%; }\n' +
      '#sarn-card {\n' +
      '  background: #111827;\n' +
      '  border: 1px solid rgba(148, 163, 184, 0.24);\n' +
      '  border-radius: 12px;\n' +
      '  padding: 20px;\n' +
      '  margin-top: 20px;\n' +
      '  color: #f8fafc;\n' +
      '  font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;\n' +
      '  width: 100%;\n' +
      '  overflow-x: hidden;\n' +
      '}\n' +
      '.sarn-header {\n' +
      '  display: flex;\n' +
      '  flex-wrap: wrap;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  gap: 12px;\n' +
      '  margin-bottom: 16px;\n' +
      '}\n' +
      '.sarn-title {\n' +
      '  margin: 0;\n' +
      '  font-size: 1.125rem;\n' +
      '  font-weight: 700;\n' +
      '  color: #f8fafc;\n' +
      '}\n' +
      '.sarn-subtitle {\n' +
      '  margin: 4px 0 0;\n' +
      '  font-size: 0.85rem;\n' +
      '  color: #cbd5e1;\n' +
      '}\n' +
      '.sarn-form {\n' +
      '  display: grid;\n' +
      '  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));\n' +
      '  gap: 12px;\n' +
      '  margin-bottom: 16px;\n' +
      '}\n' +
      '.sarn-field {\n' +
      '  display: flex;\n' +
      '  flex-direction: column;\n' +
      '  gap: 6px;\n' +
      '  min-width: 0;\n' +
      '}\n' +
      '.sarn-field-full {\n' +
      '  grid-column: 1 / -1;\n' +
      '}\n' +
      '.sarn-label {\n' +
      '  font-size: 0.85rem;\n' +
      '  font-weight: 600;\n' +
      '  color: #e2e8f0;\n' +
      '}\n' +
      '.sarn-input, .sarn-select, .sarn-textarea {\n' +
      '  width: 100%;\n' +
      '  background: #0b1120;\n' +
      '  color: #f8fafc;\n' +
      '  border: 1px solid rgba(148, 163, 184, 0.35);\n' +
      '  border-radius: 8px;\n' +
      '  padding: 9px 12px;\n' +
      '  font-size: 0.9rem;\n' +
      '  font-family: inherit;\n' +
      '}\n' +
      '.sarn-input::placeholder, .sarn-textarea::placeholder {\n' +
      '  color: #94a3b8;\n' +
      '}\n' +
      '.sarn-input:focus, .sarn-select:focus, .sarn-textarea:focus {\n' +
      '  outline: 2px solid #818cf8;\n' +
      '  outline-offset: 1px;\n' +
      '}\n' +
      '.sarn-textarea {\n' +
      '  min-height: 84px;\n' +
      '  resize: vertical;\n' +
      '}\n' +
      '.sarn-actions {\n' +
      '  display: flex;\n' +
      '  flex-wrap: wrap;\n' +
      '  align-items: center;\n' +
      '  gap: 10px;\n' +
      '}\n' +
      '.sarn-btn {\n' +
      '  border: 1px solid transparent;\n' +
      '  border-radius: 8px;\n' +
      '  padding: 8px 14px;\n' +
      '  font-size: 0.875rem;\n' +
      '  font-weight: 600;\n' +
      '  cursor: pointer;\n' +
      '  font-family: inherit;\n' +
      '  line-height: 1.3;\n' +
      '}\n' +
      '.sarn-btn-primary {\n' +
      '  background: #4f46e5;\n' +
      '  color: #ffffff;\n' +
      '}\n' +
      '.sarn-btn-primary:hover { background: #4338ca; }\n' +
      '.sarn-btn-secondary {\n' +
      '  background: #1e293b;\n' +
      '  color: #f8fafc;\n' +
      '  border-color: rgba(148, 163, 184, 0.38);\n' +
      '}\n' +
      '.sarn-btn-secondary:hover { background: #334155; }\n' +
      '.sarn-btn-danger {\n' +
      '  background: #9f1239;\n' +
      '  color: #ffffff;\n' +
      '}\n' +
      '.sarn-btn-danger:hover { background: #881337; }\n' +
      '.sarn-status {\n' +
      '  font-size: 0.85rem;\n' +
      '  color: #6ee7b7;\n' +
      '  min-height: 1.2em;\n' +
      '}\n' +
      '.sarn-status-error { color: #fda4af; }\n' +
      '.sarn-list {\n' +
      '  display: flex;\n' +
      '  flex-direction: column;\n' +
      '  gap: 10px;\n' +
      '  margin-top: 16px;\n' +
      '}\n' +
      '.sarn-item {\n' +
      '  background: #1e293b;\n' +
      '  border: 1px solid rgba(148, 163, 184, 0.24);\n' +
      '  border-radius: 10px;\n' +
      '  padding: 14px;\n' +
      '  display: flex;\n' +
      '  flex-direction: column;\n' +
      '  gap: 8px;\n' +
      '}\n' +
      '.sarn-item-top {\n' +
      '  display: flex;\n' +
      '  flex-wrap: wrap;\n' +
      '  align-items: center;\n' +
      '  justify-content: space-between;\n' +
      '  gap: 8px;\n' +
      '}\n' +
      '.sarn-item-meta {\n' +
      '  display: flex;\n' +
      '  flex-wrap: wrap;\n' +
      '  align-items: center;\n' +
      '  gap: 8px;\n' +
      '}\n' +
      '.sarn-version {\n' +
      '  font-weight: 700;\n' +
      '  font-size: 0.95rem;\n' +
      '  color: #f8fafc;\n' +
      '}\n' +
      '.sarn-badge {\n' +
      '  display: inline-block;\n' +
      '  padding: 3px 9px;\n' +
      '  border-radius: 999px;\n' +
      '  font-size: 0.75rem;\n' +
      '  font-weight: 700;\n' +
      '}\n' +
      '.sarn-badge-feature { background: #064e3b; color: #a7f3d0; }\n' +
      '.sarn-badge-security { background: #7f1d1d; color: #fecaca; }\n' +
      '.sarn-badge-maintenance { background: #78350f; color: #fde68a; }\n' +
      '.sarn-window {\n' +
      '  font-size: 0.82rem;\n' +
      '  color: #cbd5e1;\n' +
      '}\n' +
      '.sarn-summary {\n' +
      '  margin: 0;\n' +
      '  font-size: 0.9rem;\n' +
      '  color: #f1f5f9;\n' +
      '  white-space: pre-wrap;\n' +
      '  overflow-wrap: anywhere;\n' +
      '}\n' +
      '.sarn-item-actions {\n' +
      '  display: flex;\n' +
      '  flex-wrap: wrap;\n' +
      '  gap: 8px;\n' +
      '}\n' +
      '.sarn-empty {\n' +
      '  font-size: 0.875rem;\n' +
      '  color: #cbd5e1;\n' +
      '  padding: 12px;\n' +
      '  background: #0b1120;\n' +
      '  border: 1px dashed rgba(148, 163, 184, 0.3);\n' +
      '  border-radius: 8px;\n' +
      '}\n';

    document.head.appendChild(style);
  }

  function loadDrafts() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveDrafts(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      // Ignore storage quota errors gracefully
    }
  }

  function formatNoticeText(item) {
    var lines = [
      '[' + item.noticeType + '] ' + item.version,
    ];
    if (item.maintenanceWindow) {
      lines.push('Maintenance Window: ' + item.maintenanceWindow);
    }
    lines.push('Summary: ' + item.summary);
    return lines.join('\n');
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? '' : value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportCsv(items, setStatus) {
    if (!items.length) {
      setStatus('No release note drafts available to export.', true);
      return;
    }

    var headers = ['Version', 'Notice Type', 'Maintenance Window', 'Release Summary', 'Created At'];
    var rows = [headers.map(escapeCsvCell).join(',')];

    items.forEach(function (item) {
      rows.push([
        item.version,
        item.noticeType,
        item.maintenanceWindow || '',
        item.summary,
        item.createdAt || '',
      ].map(escapeCsvCell).join(','));
    });

    var blob = new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'adimplan-release-notes.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus('Exported ' + items.length + ' draft(s) to adimplan-release-notes.csv.', false);
  }

  function getBadgeClass(type) {
    if (type === 'Security Patch') return 'sarn-badge sarn-badge-security';
    if (type === 'Scheduled Maintenance') return 'sarn-badge sarn-badge-maintenance';
    return 'sarn-badge sarn-badge-feature';
  }

  function createField(id, labelText, control) {
    var wrap = document.createElement('div');
    wrap.className = 'sarn-field';
    var label = document.createElement('label');
    label.className = 'sarn-label';
    label.htmlFor = id;
    label.textContent = labelText;
    control.id = id;
    wrap.appendChild(label);
    wrap.appendChild(control);
    return wrap;
  }

  function init() {
    if (document.getElementById('sarn-card')) return;
    injectStyles();

    var card = document.createElement('section');
    card.id = 'sarn-card';

    // Header
    var header = document.createElement('div');
    header.className = 'sarn-header';

    var titleWrap = document.createElement('div');
    var title = document.createElement('h2');
    title.className = 'sarn-title';
    title.textContent = 'Release Notes & Maintenance Notice Builder';
    var subtitle = document.createElement('p');
    subtitle.className = 'sarn-subtitle';
    subtitle.textContent = 'Draft platform release announcements and scheduled maintenance notices.';
    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'sarn-btn sarn-btn-secondary';
    exportBtn.textContent = 'Export CSV';

    header.appendChild(titleWrap);
    header.appendChild(exportBtn);

    // Form
    var form = document.createElement('form');
    form.className = 'sarn-form';

    var versionInput = document.createElement('input');
    versionInput.type = 'text';
    versionInput.className = 'sarn-input';
    versionInput.placeholder = 'e.g. v2.4.0';
    versionInput.required = true;

    var typeSelect = document.createElement('select');
    typeSelect.className = 'sarn-select';
    NOTICE_TYPES.forEach(function (typeName) {
      var opt = document.createElement('option');
      opt.value = typeName;
      opt.textContent = typeName;
      typeSelect.appendChild(opt);
    });

    var windowInput = document.createElement('input');
    windowInput.type = 'text';
    windowInput.className = 'sarn-input';
    windowInput.placeholder = 'e.g. 2026-12-20 02:00 - 04:00 UTC';

    var summaryInput = document.createElement('textarea');
    summaryInput.className = 'sarn-textarea';
    summaryInput.placeholder = 'Summarize key changes, fixes, or maintenance impact...';
    summaryInput.required = true;

    var summaryField = createField('sarn-summary', 'Release Summary', summaryInput);
    summaryField.className += ' sarn-field-full';

    form.appendChild(createField('sarn-version', 'Version', versionInput));
    form.appendChild(createField('sarn-type', 'Notice Type', typeSelect));
    form.appendChild(createField('sarn-window', 'Maintenance Window', windowInput));
    form.appendChild(summaryField);

    var actions = document.createElement('div');
    actions.className = 'sarn-actions sarn-field-full';

    var saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'sarn-btn sarn-btn-primary';
    saveBtn.textContent = 'Save Draft';

    var statusEl = document.createElement('span');
    statusEl.className = 'sarn-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    actions.appendChild(saveBtn);
    actions.appendChild(statusEl);
    form.appendChild(actions);

    var listEl = document.createElement('div');
    listEl.className = 'sarn-list';

    function setStatus(message, isError) {
      statusEl.textContent = message;
      statusEl.className = isError ? 'sarn-status sarn-status-error' : 'sarn-status';
    }

    function renderList() {
      while (listEl.firstChild) {
        listEl.removeChild(listEl.firstChild);
      }

      var drafts = loadDrafts();
      if (!drafts.length) {
        var empty = document.createElement('div');
        empty.className = 'sarn-empty';
        empty.textContent = 'No release notes or maintenance notices saved yet.';
        listEl.appendChild(empty);
        return;
      }

      drafts.forEach(function (item) {
        var row = document.createElement('article');
        row.className = 'sarn-item';

        var top = document.createElement('div');
        top.className = 'sarn-item-top';

        var meta = document.createElement('div');
        meta.className = 'sarn-item-meta';

        var ver = document.createElement('span');
        ver.className = 'sarn-version';
        ver.textContent = item.version;

        var badge = document.createElement('span');
        badge.className = getBadgeClass(item.noticeType);
        badge.textContent = item.noticeType;

        meta.appendChild(ver);
        meta.appendChild(badge);

        if (item.maintenanceWindow) {
          var win = document.createElement('span');
          win.className = 'sarn-window';
          win.textContent = 'Window: ' + item.maintenanceWindow;
          meta.appendChild(win);
        }

        var itemActions = document.createElement('div');
        itemActions.className = 'sarn-item-actions';

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'sarn-btn sarn-btn-secondary';
        copyBtn.textContent = 'Copy Notice';
        copyBtn.addEventListener('click', function () {
          var text = formatNoticeText(item);
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              setStatus('Copied notice for ' + item.version + ' to clipboard.', false);
            }).catch(function () {
              setStatus('Unable to copy notice to clipboard.', true);
            });
          } else {
            setStatus('Clipboard API is unavailable in this browser.', true);
          }
        });

        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'sarn-btn sarn-btn-danger';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', function () {
          var updated = loadDrafts().filter(function (entry) {
            return entry.id !== item.id;
          });
          saveDrafts(updated);
          renderList();
          setStatus('Deleted draft ' + item.version + '.', false);
        });

        itemActions.appendChild(copyBtn);
        itemActions.appendChild(deleteBtn);

        top.appendChild(meta);
        top.appendChild(itemActions);

        var summary = document.createElement('p');
        summary.className = 'sarn-summary';
        summary.textContent = item.summary;

        row.appendChild(top);
        row.appendChild(summary);
        listEl.appendChild(row);
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var version = versionInput.value.trim();
      var noticeType = typeSelect.value;
      var maintenanceWindow = windowInput.value.trim();
      var summary = summaryInput.value.trim();

      if (!version || !summary) {
        setStatus('Please enter both Version and Release Summary.', true);
        return;
      }

      var drafts = loadDrafts();
      drafts.unshift({
        id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
        version: version,
        noticeType: noticeType,
        maintenanceWindow: maintenanceWindow,
        summary: summary,
        createdAt: new Date().toISOString(),
      });
      saveDrafts(drafts);

      versionInput.value = '';
      windowInput.value = '';
      summaryInput.value = '';
      renderList();
      setStatus('Saved draft ' + version + '.', false);
    });

    exportBtn.addEventListener('click', function () {
      exportCsv(loadDrafts(), setStatus);
    });

    card.appendChild(header);
    card.appendChild(form);
    card.appendChild(listEl);

    var target = document.querySelector('main, .main, .container, #mainContent') || document.body;
    target.appendChild(card);
    renderList();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
