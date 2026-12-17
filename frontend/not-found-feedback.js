(function () {
  "use strict";

  const STORAGE_KEY = "adimplan_404_reports";
  const MAX_REPORTS = 5;
  const STYLE_ID = "ap-not-found-feedback-styles";
  const CARD_ID = "ap-not-found-feedback-card";

  function loadReports() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_REPORTS) : [];
    } catch (_err) {
      return [];
    }
  }

  function saveReport(path, note) {
    const existing = loadReports();
    const entry = {
      path: path,
      note: note,
      createdAt: new Date().toISOString()
    };
    const updated = [entry].concat(existing).slice(0, MAX_REPORTS);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (_err) {
      // Ignore storage quota or private-mode errors
    }
    return updated;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "body {",
      "  flex-direction: column;",
      "  gap: 20px;",
      "}",
      ".ap-nff-card {",
      "  width: 520px;",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e2e8f0);",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  padding: 24px;",
      "  box-shadow: var(--ap-shadow-md, 0 18px 38px -20px rgba(23, 32, 51, 0.24));",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "  text-align: left;",
      "}",
      ".ap-nff-card *,",
      ".ap-nff-card *::before,",
      ".ap-nff-card *::after {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".ap-nff-title {",
      "  font-size: 18px;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "  margin: 0 0 6px 0;",
      "}",
      ".ap-nff-subtitle {",
      "  font-size: 14px;",
      "  line-height: 1.5;",
      "  color: var(--ap-muted, #5b6472);",
      "  margin: 0 0 16px 0;",
      "}",
      ".ap-nff-field {",
      "  margin-bottom: 14px;",
      "}",
      ".ap-nff-label {",
      "  display: block;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "  margin-bottom: 6px;",
      "}",
      ".ap-nff-path {",
      "  display: block;",
      "  width: 100%;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  font-family: var(--ap-font-mono, ui-monospace, monospace);",
      "  font-size: 13px;",
      "  overflow-wrap: anywhere;",
      "  word-break: break-word;",
      "}",
      ".ap-nff-textarea {",
      "  width: 100%;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  font-family: inherit;",
      "  font-size: 14px;",
      "  line-height: 1.5;",
      "  resize: vertical;",
      "}",
      ".ap-nff-textarea:focus {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".ap-nff-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  margin-top: 12px;",
      "}",
      ".ap-nff-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 10px 16px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  font-size: 14px;",
      "  font-weight: 600;",
      "  line-height: 1.2;",
      "  text-decoration: none;",
      "  cursor: pointer;",
      "  border: 1px solid transparent;",
      "  transition: background-color 0.15s ease, transform 0.15s ease;",
      "}",
      ".ap-nff-btn:hover {",
      "  transform: translateY(-1px);",
      "}",
      ".ap-nff-btn:focus-visible {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".ap-nff-btn-primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "}",
      ".ap-nff-btn-primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "}",
      ".ap-nff-btn-secondary {",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border-color: var(--ap-border, #cbd5e1);",
      "}",
      ".ap-nff-btn-secondary:hover {",
      "  background: var(--ap-border, #e7e5e4);",
      "}",
      ".ap-nff-status {",
      "  min-height: 20px;",
      "  margin: 12px 0 0 0;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  color: var(--ap-success, #047857);",
      "}",
      ".ap-nff-status.is-error {",
      "  color: var(--ap-danger, #b91c1c);",
      "}",
      ".ap-nff-history {",
      "  margin-top: 16px;",
      "  padding-top: 14px;",
      "  border-top: 1px solid var(--ap-border, #e2e8f0);",
      "}",
      ".ap-nff-history-title {",
      "  font-size: 13px;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "  margin: 0 0 8px 0;",
      "}",
      ".ap-nff-history-list {",
      "  list-style: none;",
      "  padding: 0;",
      "  margin: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "}",
      ".ap-nff-history-item {",
      "  padding: 8px 10px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e2e8f0);",
      "  font-size: 12px;",
      "  line-height: 1.4;",
      "  color: var(--ap-ink, #1f2937);",
      "  overflow-wrap: anywhere;",
      "  word-break: break-word;",
      "}",
      ".ap-nff-history-meta {",
      "  color: var(--ap-muted, #5b6472);",
      "  font-size: 11px;",
      "  margin-top: 2px;",
      "}",
      "@media (max-width: 480px) {",
      "  .ap-nff-card {",
      "    padding: 18px 16px;",
      "  }",
      "  .ap-nff-btn {",
      "    flex: 1 1 100%;",
      "  }",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function renderHistory(container, reports) {
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    if (!reports.length) {
      const empty = document.createElement("p");
      empty.className = "ap-nff-subtitle";
      empty.style.marginBottom = "0";
      empty.textContent = "No recent missing page notes saved yet.";
      container.appendChild(empty);
      return;
    }

    const heading = document.createElement("h3");
    heading.className = "ap-nff-history-title";
    heading.textContent = "Recent Saved Notes (Last 5)";
    container.appendChild(heading);

    const list = document.createElement("ul");
    list.className = "ap-nff-history-list";

    reports.forEach(function (item) {
      const li = document.createElement("li");
      li.className = "ap-nff-history-item";

      const pathLine = document.createElement("div");
      pathLine.textContent = item.path + (item.note ? " — " + item.note : "");
      li.appendChild(pathLine);

      const meta = document.createElement("div");
      meta.className = "ap-nff-history-meta";
      meta.textContent = item.createdAt || "";
      li.appendChild(meta);

      list.appendChild(li);
    });

    container.appendChild(list);
  }

  function buildCard() {
    if (document.getElementById(CARD_ID)) return;

    const currentPath = window.location.pathname || "/";
    const card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-nff-card";
    card.setAttribute("aria-labelledby", "ap-nff-heading");

    const title = document.createElement("h2");
    title.id = "ap-nff-heading";
    title.className = "ap-nff-title";
    title.textContent = "Report Missing Page";
    card.appendChild(title);

    const subtitle = document.createElement("p");
    subtitle.className = "ap-nff-subtitle";
    subtitle.textContent =
      "Save or copy a quick report for this missing URL, or jump back to a working section.";
    card.appendChild(subtitle);

    const pathField = document.createElement("div");
    pathField.className = "ap-nff-field";

    const pathLabel = document.createElement("span");
    pathLabel.className = "ap-nff-label";
    pathLabel.textContent = "Missing Path";
    pathField.appendChild(pathLabel);

    const pathCode = document.createElement("code");
    pathCode.className = "ap-nff-path";
    pathCode.textContent = currentPath;
    pathField.appendChild(pathCode);
    card.appendChild(pathField);

    const form = document.createElement("form");
    form.className = "ap-nff-form";

    const noteField = document.createElement("div");
    noteField.className = "ap-nff-field";

    const noteLabel = document.createElement("label");
    noteLabel.className = "ap-nff-label";
    noteLabel.setAttribute("for", "ap-nff-note");
    noteLabel.textContent = "Expected Page / Note (optional)";
    noteField.appendChild(noteLabel);

    const noteInput = document.createElement("textarea");
    noteInput.id = "ap-nff-note";
    noteInput.className = "ap-nff-textarea";
    noteInput.rows = 3;
    noteInput.maxLength = 300;
    noteInput.placeholder = "Describe what you expected to find on this page...";
    noteField.appendChild(noteInput);
    form.appendChild(noteField);

    const actions = document.createElement("div");
    actions.className = "ap-nff-actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "ap-nff-btn ap-nff-btn-primary";
    saveBtn.textContent = "Save Note";
    actions.appendChild(saveBtn);

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-nff-btn ap-nff-btn-secondary";
    copyBtn.textContent = "Copy Report";
    actions.appendChild(copyBtn);

    const homeLink = document.createElement("a");
    homeLink.href = "./index.html";
    homeLink.className = "ap-nff-btn ap-nff-btn-secondary";
    homeLink.textContent = "Back to Home";
    actions.appendChild(homeLink);

    const toolsLink = document.createElement("a");
    toolsLink.href = "./araclar.html";
    toolsLink.className = "ap-nff-btn ap-nff-btn-secondary";
    toolsLink.textContent = "Explore Tools";
    actions.appendChild(toolsLink);

    form.appendChild(actions);
    card.appendChild(form);

    const status = document.createElement("p");
    status.className = "ap-nff-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    card.appendChild(status);

    const historyContainer = document.createElement("div");
    historyContainer.className = "ap-nff-history";
    renderHistory(historyContainer, loadReports());
    card.appendChild(historyContainer);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const noteText = noteInput.value.trim();
      const updated = saveReport(currentPath, noteText);
      renderHistory(historyContainer, updated);
      status.classList.remove("is-error");
      status.textContent = "Note saved locally (last 5 reports kept).";
      noteInput.value = "";
    });

    copyBtn.addEventListener("click", function () {
      const noteText = noteInput.value.trim();
      const reportLines = [
        "Missing Page Report",
        "Path: " + currentPath,
        "Expected Page / Note: " + (noteText || "(none)"),
        "Timestamp: " + new Date().toISOString()
      ];
      const reportText = reportLines.join("\n");

      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        status.classList.add("is-error");
        status.textContent = "Clipboard access is unavailable in this browser.";
        return;
      }

      navigator.clipboard
        .writeText(reportText)
        .then(function () {
          status.classList.remove("is-error");
          status.textContent = "Report copied to clipboard.";
        })
        .catch(function () {
          status.classList.add("is-error");
          status.textContent = "Could not copy report to clipboard.";
        });
    });

    document.body.appendChild(card);
  }

  function init() {
    if (!document.body) return;
    injectStyles();
    buildCard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
