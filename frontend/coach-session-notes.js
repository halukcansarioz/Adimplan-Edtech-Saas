/**
 * Coach Session Notes & Next-Meeting Agenda
 * Self-contained module for the Coach Dashboard (app.html).
 * Persists notes in localStorage under "adimplan_coach_session_notes".
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_coach_session_notes";
  var ROOT_ID = "apCoachSessionNotes";
  var STYLE_ID = "apCoachSessionNotesStyles";

  function loadNotes() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveNotes(notes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return true;
    } catch (err) {
      return false;
    }
  }

  function generateId() {
    return (
      "note_" +
      Date.now().toString(36) +
      "_" +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function escapeCsvCell(value) {
    var str = String(value == null ? "" : value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function copyToClipboard(text, onComplete) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          onComplete(true);
        },
        function () {
          fallbackCopy(text, onComplete);
        }
      );
      return;
    }
    fallbackCopy(text, onComplete);
  }

  function fallbackCopy(text, onComplete) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      onComplete(Boolean(ok));
    } catch (err) {
      onComplete(false);
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + ROOT_ID + ",",
      "#" + ROOT_ID + " * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      "#" + ROOT_ID + " {",
      "  width: 100%;",
      "  margin: 16px 0;",
      "  padding: 20px;",
      "  border-radius: var(--radius, var(--ap-radius-lg, 14px));",
      "  background: var(--card, var(--ap-surface, #ffffff));",
      "  color: var(--ink, var(--ap-ink, #1f2937));",
      "  border: 1px solid var(--border, var(--ap-border, #e7e5e4));",
      "  box-shadow: var(--shadow, var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045)));",
      "  overflow-x: hidden;",
      "}",
      "#" + ROOT_ID + " .ap-csn-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-title {",
      "  margin: 0;",
      "  font-size: 1.125rem;",
      "  font-weight: 700;",
      "  color: var(--ink, var(--ap-ink, #1f2937));",
      "}",
      "#" + ROOT_ID + " .ap-csn-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.875rem;",
      "  color: var(--muted, var(--ap-muted, #475569));",
      "}",
      "#" + ROOT_ID + " .ap-csn-header-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-form {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "  padding: 14px;",
      "  border-radius: var(--ap-radius-md, 12px);",
      "  background: var(--bg, var(--ap-surface-2, #f5f5f4));",
      "  border: 1px solid var(--border, var(--ap-border, #e7e5e4));",
      "}",
      "#" + ROOT_ID + " .ap-csn-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      "#" + ROOT_ID + " .ap-csn-field--full {",
      "  grid-column: 1 / -1;",
      "}",
      "#" + ROOT_ID + " .ap-csn-label {",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  color: var(--ink, var(--ap-ink, #1f2937));",
      "}",
      "#" + ROOT_ID + " .ap-csn-input,",
      "#" + ROOT_ID + " .ap-csn-select,",
      "#" + ROOT_ID + " .ap-csn-textarea {",
      "  width: 100%;",
      "  min-height: 42px;",
      "  padding: 8px 12px;",
      "  border-radius: var(--ap-radius-sm, 8px);",
      "  border: 1px solid var(--border, var(--ap-border, #cbd5e1));",
      "  background: var(--card, var(--ap-surface, #ffffff));",
      "  color: var(--ink, var(--ap-ink, #1f2937));",
      "  font-family: inherit;",
      "  font-size: 0.9rem;",
      "}",
      "#" + ROOT_ID + " .ap-csn-textarea {",
      "  min-height: 72px;",
      "  resize: vertical;",
      "}",
      "#" + ROOT_ID + " .ap-csn-form-actions {",
      "  grid-column: 1 / -1;",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  justify-content: flex-end;",
      "  gap: 8px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  min-height: 38px;",
      "  padding: 8px 14px;",
      "  border-radius: var(--ap-radius-sm, 8px);",
      "  border: 1px solid var(--border, var(--ap-border, #cbd5e1));",
      "  background: var(--ap-surface-2, #f1f5f9);",
      "  color: var(--ink, #0f172a);",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  transition: background-color 0.15s ease, border-color 0.15s ease;",
      "}",
      "#" + ROOT_ID + " .ap-csn-btn:hover {",
      "  background: #e2e8f0;",
      "}",
      "#" + ROOT_ID + " .ap-csn-btn--primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "}",
      "#" + ROOT_ID + " .ap-csn-btn--primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "  border-color: var(--ap-brand-hover, #065f46);",
      "}",
      "#" + ROOT_ID + " .ap-csn-btn--danger {",
      "  background: #fef2f2;",
      "  border-color: #fecaca;",
      "  color: #991b1b;",
      "}",
      "#" + ROOT_ID + " .ap-csn-btn--danger:hover {",
      "  background: #fee2e2;",
      "}",
      "#" + ROOT_ID + " .ap-csn-filters {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  margin-bottom: 14px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-filter-search {",
      "  flex: 1 1 220px;",
      "  min-width: 0;",
      "}",
      "#" + ROOT_ID + " .ap-csn-filter-status {",
      "  flex: 0 1 180px;",
      "  min-width: 0;",
      "}",
      "#" + ROOT_ID + " .ap-csn-list {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-item {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: flex-start;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  padding: 14px;",
      "  border-radius: var(--ap-radius-md, 12px);",
      "  background: var(--bg, var(--ap-surface-2, #f8fafc));",
      "  border: 1px solid var(--border, var(--ap-border, #e2e8f0));",
      "}",
      "#" + ROOT_ID + " .ap-csn-item--completed {",
      "  opacity: 0.85;",
      "}",
      "#" + ROOT_ID + " .ap-csn-item-main {",
      "  flex: 1 1 240px;",
      "  min-width: 0;",
      "  overflow-wrap: anywhere;",
      "  word-break: break-word;",
      "}",
      "#" + ROOT_ID + " .ap-csn-item-top {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 8px;",
      "  margin-bottom: 6px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-student {",
      "  font-weight: 700;",
      "  font-size: 0.95rem;",
      "  color: var(--ink, var(--ap-ink, #1f2937));",
      "}",
      "#" + ROOT_ID + " .ap-csn-badge {",
      "  display: inline-block;",
      "  padding: 2px 8px;",
      "  border-radius: 999px;",
      "  font-size: 0.75rem;",
      "  font-weight: 600;",
      "}",
      "#" + ROOT_ID + " .ap-csn-badge--pending {",
      "  background: #fef3c7;",
      "  color: #92400e;",
      "}",
      "#" + ROOT_ID + " .ap-csn-badge--completed {",
      "  background: #dcfce7;",
      "  color: #166534;",
      "}",
      "#" + ROOT_ID + " .ap-csn-meta {",
      "  font-size: 0.85rem;",
      "  color: var(--muted, var(--ap-muted, #475569));",
      "  margin: 2px 0;",
      "}",
      "#" + ROOT_ID + " .ap-csn-item-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "}",
      "#" + ROOT_ID + " .ap-csn-empty {",
      "  padding: 16px;",
      "  text-align: center;",
      "  font-size: 0.9rem;",
      "  color: var(--muted, var(--ap-muted, #475569));",
      "}",
      "#" + ROOT_ID + " .ap-csn-status {",
      "  margin-top: 10px;",
      "  min-height: 20px;",
      "  font-size: 0.85rem;",
      "  color: var(--muted, var(--ap-muted, #475569));",
      "}",
      "html.dark #" + ROOT_ID + ",",
      "body.dark #" + ROOT_ID + ",",
      '[data-theme="dark"] #' + ROOT_ID + " {",
      "  background: var(--ap-surface, #111827);",
      "  color: var(--ap-ink, #f1f5f9);",
      "  border-color: var(--ap-border, rgba(148, 163, 184, 0.25));",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-form,",
      "body.dark #" + ROOT_ID + " .ap-csn-form,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-form,",
      "html.dark #" + ROOT_ID + " .ap-csn-item,",
      "body.dark #" + ROOT_ID + " .ap-csn-item,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-item {",
      "  background: var(--ap-surface-2, #1e293b);",
      "  border-color: var(--ap-border, rgba(148, 163, 184, 0.25));",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-input,",
      "body.dark #" + ROOT_ID + " .ap-csn-input,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-input,",
      "html.dark #" + ROOT_ID + " .ap-csn-select,",
      "body.dark #" + ROOT_ID + " .ap-csn-select,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-select,",
      "html.dark #" + ROOT_ID + " .ap-csn-textarea,",
      "body.dark #" + ROOT_ID + " .ap-csn-textarea,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-textarea {",
      "  background: #0f172a;",
      "  color: #f1f5f9;",
      "  border-color: rgba(148, 163, 184, 0.35);",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-subtitle,",
      "body.dark #" + ROOT_ID + " .ap-csn-subtitle,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-subtitle,",
      "html.dark #" + ROOT_ID + " .ap-csn-meta,",
      "body.dark #" + ROOT_ID + " .ap-csn-meta,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-meta,",
      "html.dark #" + ROOT_ID + " .ap-csn-empty,",
      "body.dark #" + ROOT_ID + " .ap-csn-empty,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-empty,",
      "html.dark #" + ROOT_ID + " .ap-csn-status,",
      "body.dark #" + ROOT_ID + " .ap-csn-status,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-status {",
      "  color: #cbd5e1;",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-btn:not(.ap-csn-btn--primary):not(.ap-csn-btn--danger),",
      "body.dark #" + ROOT_ID + " .ap-csn-btn:not(.ap-csn-btn--primary):not(.ap-csn-btn--danger),",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-btn:not(.ap-csn-btn--primary):not(.ap-csn-btn--danger) {",
      "  background: #1e293b;",
      "  color: #f1f5f9;",
      "  border-color: rgba(148, 163, 184, 0.35);",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-btn:not(.ap-csn-btn--primary):not(.ap-csn-btn--danger):hover,",
      "body.dark #" + ROOT_ID + " .ap-csn-btn:not(.ap-csn-btn--primary):not(.ap-csn-btn--danger):hover,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-btn:not(.ap-csn-btn--primary):not(.ap-csn-btn--danger):hover {",
      "  background: #334155;",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-btn--danger,",
      "body.dark #" + ROOT_ID + " .ap-csn-btn--danger,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-btn--danger {",
      "  background: #7f1d1d;",
      "  border-color: #991b1b;",
      "  color: #fef2f2;",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-badge--pending,",
      "body.dark #" + ROOT_ID + " .ap-csn-badge--pending,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-badge--pending {",
      "  background: #78350f;",
      "  color: #fef3c7;",
      "}",
      "html.dark #" + ROOT_ID + " .ap-csn-badge--completed,",
      "body.dark #" + ROOT_ID + " .ap-csn-badge--completed,",
      '[data-theme="dark"] #' + ROOT_ID + " .ap-csn-badge--completed {",
      "  background: #064e3b;",
      "  color: #ecfdf5;",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function findHostContainer() {
    return (
      document.querySelector(".container") ||
      document.querySelector("main") ||
      document.body
    );
  }

  function createField(id, labelText, inputEl, fullWidth) {
    var wrapper = document.createElement("div");
    wrapper.className = fullWidth
      ? "ap-csn-field ap-csn-field--full"
      : "ap-csn-field";

    var label = document.createElement("label");
    label.className = "ap-csn-label";
    label.setAttribute("for", id);
    label.textContent = labelText;

    inputEl.id = id;
    wrapper.appendChild(label);
    wrapper.appendChild(inputEl);
    return wrapper;
  }

  function formatAgendaText(notes) {
    if (!notes.length) {
      return "Coach Session Notes & Next-Meeting Agenda: No matching records.";
    }
    var lines = ["Coach Session Notes & Next-Meeting Agenda", "========================================="];
    notes.forEach(function (note, idx) {
      var statusLabel = note.completed ? "Completed" : "Pending";
      var nextDate = note.nextSessionDate || "Not scheduled";
      lines.push(
        idx +
          1 +
          ". " +
          note.studentName +
          " [" +
          statusLabel +
          "]" +
          "\n   Focus Topic: " +
          note.focusTopic +
          "\n   Action Item: " +
          (note.actionItem || "None") +
          "\n   Next Session Date: " +
          nextDate
      );
    });
    return lines.join("\n");
  }

  function downloadCsv(notes) {
    var headers = [
      "Student Name",
      "Focus Topic",
      "Action Item",
      "Next Session Date",
      "Status",
      "Created At"
    ];
    var rows = [headers.map(escapeCsvCell).join(",")];
    notes.forEach(function (note) {
      rows.push(
        [
          note.studentName,
          note.focusTopic,
          note.actionItem || "",
          note.nextSessionDate || "",
          note.completed ? "Completed" : "Pending",
          note.createdAt || ""
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    });

    var blob = new Blob([rows.join("\r\n")], {
      type: "text/csv;charset=utf-8;"
    });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "coach-session-notes.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function init() {
    if (document.getElementById(ROOT_ID)) return;
    var host = findHostContainer();
    if (!host) return;

    injectStyles();

    var card = document.createElement("section");
    card.id = ROOT_ID;
    card.className = "card no-print";
    card.setAttribute("aria-labelledby", "apCsnTitle");

    // Header
    var header = document.createElement("div");
    header.className = "ap-csn-header";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.id = "apCsnTitle";
    title.className = "ap-csn-title";
    title.textContent = "Coach Session Notes & Agenda";

    var subtitle = document.createElement("p");
    subtitle.className = "ap-csn-subtitle";
    subtitle.textContent =
      "Log student session takeaways, action items, and next-meeting agendas.";

    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var headerActions = document.createElement("div");
    headerActions.className = "ap-csn-header-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-csn-btn";
    copyBtn.textContent = "Copy Agenda";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "ap-csn-btn";
    exportBtn.textContent = "Export CSV";

    headerActions.appendChild(copyBtn);
    headerActions.appendChild(exportBtn);

    header.appendChild(titleWrap);
    header.appendChild(headerActions);
    card.appendChild(header);

    // Form
    var form = document.createElement("form");
    form.className = "ap-csn-form";

    var studentInput = document.createElement("input");
    studentInput.type = "text";
    studentInput.className = "ap-csn-input";
    studentInput.required = true;
    studentInput.placeholder = "e.g., Alex Morgan";

    var topicInput = document.createElement("input");
    topicInput.type = "text";
    topicInput.className = "ap-csn-input";
    topicInput.required = true;
    topicInput.placeholder = "e.g., Math Mock Exam Review";

    var dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "ap-csn-input";

    var actionInput = document.createElement("textarea");
    actionInput.className = "ap-csn-textarea";
    actionInput.placeholder = "e.g., Complete 20 geometry practice problems before Friday";

    form.appendChild(
      createField("apCsnStudentName", "Student Name", studentInput, false)
    );
    form.appendChild(
      createField("apCsnFocusTopic", "Focus Topic", topicInput, false)
    );
    form.appendChild(
      createField("apCsnNextDate", "Next Session Date", dateInput, false)
    );
    form.appendChild(
      createField("apCsnActionItem", "Action Item", actionInput, true)
    );

    var formActions = document.createElement("div");
    formActions.className = "ap-csn-form-actions";

    var saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "ap-csn-btn ap-csn-btn--primary";
    saveBtn.textContent = "Save Session Note";
    formActions.appendChild(saveBtn);
    form.appendChild(formActions);
    card.appendChild(form);

    // Filters
    var filters = document.createElement("div");
    filters.className = "ap-csn-filters";

    var searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "ap-csn-input ap-csn-filter-search";
    searchInput.placeholder = "Filter by student, topic, or action item...";
    searchInput.setAttribute("aria-label", "Filter session notes");

    var statusSelect = document.createElement("select");
    statusSelect.className = "ap-csn-select ap-csn-filter-status";
    statusSelect.setAttribute("aria-label", "Filter by completion status");

    [
      { value: "all", label: "All Notes" },
      { value: "pending", label: "Pending" },
      { value: "completed", label: "Completed" }
    ].forEach(function (optData) {
      var opt = document.createElement("option");
      opt.value = optData.value;
      opt.textContent = optData.label;
      statusSelect.appendChild(opt);
    });

    filters.appendChild(searchInput);
    filters.appendChild(statusSelect);
    card.appendChild(filters);

    // List & status
    var listEl = document.createElement("div");
    listEl.className = "ap-csn-list";
    card.appendChild(listEl);

    var statusEl = document.createElement("div");
    statusEl.className = "ap-csn-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    card.appendChild(statusEl);

    function getFilteredNotes() {
      var notes = loadNotes();
      var query = searchInput.value.trim().toLowerCase();
      var statusFilter = statusSelect.value;

      return notes.filter(function (note) {
        if (statusFilter === "pending" && note.completed) return false;
        if (statusFilter === "completed" && !note.completed) return false;
        if (!query) return true;
        var haystack = [
          note.studentName,
          note.focusTopic,
          note.actionItem,
          note.nextSessionDate
        ]
          .join(" ")
          .toLowerCase();
        return haystack.indexOf(query) !== -1;
      });
    }

    function renderList() {
      while (listEl.firstChild) {
        listEl.removeChild(listEl.firstChild);
      }

      var filtered = getFilteredNotes();
      if (!filtered.length) {
        var empty = document.createElement("div");
        empty.className = "ap-csn-empty";
        empty.textContent =
          "No session notes found. Add a note above to build your next-meeting agenda.";
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach(function (note) {
        var item = document.createElement("article");
        item.className = note.completed
          ? "ap-csn-item ap-csn-item--completed"
          : "ap-csn-item";

        var main = document.createElement("div");
        main.className = "ap-csn-item-main";

        var top = document.createElement("div");
        top.className = "ap-csn-item-top";

        var studentEl = document.createElement("span");
        studentEl.className = "ap-csn-student";
        studentEl.textContent = note.studentName;

        var badge = document.createElement("span");
        badge.className = note.completed
          ? "ap-csn-badge ap-csn-badge--completed"
          : "ap-csn-badge ap-csn-badge--pending";
        badge.textContent = note.completed ? "Completed" : "Pending";

        top.appendChild(studentEl);
        top.appendChild(badge);
        main.appendChild(top);

        var topicEl = document.createElement("p");
        topicEl.className = "ap-csn-meta";
        topicEl.textContent = "Focus Topic: " + note.focusTopic;
        main.appendChild(topicEl);

        if (note.actionItem) {
          var actionEl = document.createElement("p");
          actionEl.className = "ap-csn-meta";
          actionEl.textContent = "Action Item: " + note.actionItem;
          main.appendChild(actionEl);
        }

        if (note.nextSessionDate) {
          var dateEl = document.createElement("p");
          dateEl.className = "ap-csn-meta";
          dateEl.textContent = "Next Session: " + note.nextSessionDate;
          main.appendChild(dateEl);
        }

        var actions = document.createElement("div");
        actions.className = "ap-csn-item-actions";

        var toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "ap-csn-btn";
        toggleBtn.textContent = note.completed
          ? "Mark Pending"
          : "Mark Completed";
        toggleBtn.addEventListener("click", function () {
          var allNotes = loadNotes();
          var updated = allNotes.map(function (entry) {
            if (entry.id === note.id) {
              return Object.assign({}, entry, { completed: !entry.completed });
            }
            return entry;
          });
          saveNotes(updated);
          renderList();
          statusEl.textContent =
            "Updated status for " +
            note.studentName +
            " to " +
            (note.completed ? "Pending." : "Completed.");
        });

        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "ap-csn-btn ap-csn-btn--danger";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", function () {
          var remaining = loadNotes().filter(function (entry) {
            return entry.id !== note.id;
          });
          saveNotes(remaining);
          renderList();
          statusEl.textContent = "Removed session note for " + note.studentName + ".";
        });

        actions.appendChild(toggleBtn);
        actions.appendChild(removeBtn);

        item.appendChild(main);
        item.appendChild(actions);
        listEl.appendChild(item);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var studentName = studentInput.value.trim();
      var focusTopic = topicInput.value.trim();
      var actionItem = actionInput.value.trim();
      var nextSessionDate = dateInput.value;

      if (!studentName || !focusTopic) {
        statusEl.textContent =
          "Please enter both Student Name and Focus Topic.";
        return;
      }

      var notes = loadNotes();
      notes.unshift({
        id: generateId(),
        studentName: studentName,
        focusTopic: focusTopic,
        actionItem: actionItem,
        nextSessionDate: nextSessionDate,
        completed: false,
        createdAt: new Date().toISOString()
      });

      if (saveNotes(notes)) {
        form.reset();
        renderList();
        statusEl.textContent =
          "Saved session note for " + studentName + ".";
      } else {
        statusEl.textContent = "Could not save note to localStorage.";
      }
    });

    searchInput.addEventListener("input", renderList);
    statusSelect.addEventListener("change", renderList);

    copyBtn.addEventListener("click", function () {
      var filtered = getFilteredNotes();
      var text = formatAgendaText(filtered);
      copyToClipboard(text, function (ok) {
        statusEl.textContent = ok
          ? "Agenda copied to clipboard."
          : "Unable to copy agenda to clipboard.";
      });
    });

    exportBtn.addEventListener("click", function () {
      var filtered = getFilteredNotes();
      if (!filtered.length) {
        statusEl.textContent = "No session notes available to export.";
        return;
      }
      downloadCsv(filtered);
      statusEl.textContent =
        "Exported " + filtered.length + " session note(s) to CSV.";
    });

    var anchor =
      document.getElementById("coachRiskRadarCard") ||
      document.getElementById("apCoachHomeDashboard");
    if (anchor && anchor.parentNode === host) {
      anchor.insertAdjacentElement("afterend", card);
    } else {
      host.appendChild(card);
    }

    renderList();
    window.addEventListener("storage", function (e) {
      if (e.key === STORAGE_KEY) {
        renderList();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
