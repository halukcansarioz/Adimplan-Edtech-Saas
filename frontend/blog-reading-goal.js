(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_blog_reading_goal";
  var STYLE_ID = "ap-reading-goal-styles";
  var CARD_ID = "apReadingGoalCard";
  var DEFAULT_GOAL = 3;
  var MIN_GOAL = 1;
  var MAX_GOAL = 50;
  var MAX_READ = 100;

  function clampInt(value, min, max, fallback) {
    var parsed = parseInt(value, 10);
    if (isNaN(parsed)) return fallback;
    if (parsed < min) return min;
    if (parsed > max) return max;
    return parsed;
  }

  function loadState() {
    var fallback = { goal: DEFAULT_GOAL, completed: 0, notes: [] };
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      var notes = Array.isArray(parsed.notes)
        ? parsed.notes
            .filter(function (item) {
              return (
                item &&
                typeof item === "object" &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
              );
            })
            .map(function (item, idx) {
              return {
                id:
                  typeof item.id === "string" && item.id
                    ? item.id
                    : "note-" + idx + "-" + Date.now(),
                text: item.text.trim()
              };
            })
        : [];
      return {
        goal: clampInt(parsed.goal, MIN_GOAL, MAX_GOAL, DEFAULT_GOAL),
        completed: clampInt(parsed.completed, 0, MAX_READ, 0),
        notes: notes
      };
    } catch (_err) {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-rg-card,",
      ".ap-rg-card * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".ap-rg-card {",
      "  width: 100%;",
      "  margin: 0 0 24px 0;",
      "  padding: 20px;",
      "  border-radius: 14px;",
      "  background: var(--ap-surface, var(--bg-surface, #ffffff));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  border: 1px solid var(--ap-border, var(--border-color, #d1d5db));",
      "}",
      ".ap-rg-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-rg-title {",
      "  margin: 0;",
      "  font-size: 1.125rem;",
      "  font-weight: 700;",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "}",
      ".ap-rg-summary {",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  padding: 4px 10px;",
      "  border-radius: 999px;",
      "  background: var(--ap-badge-bg, #ecfdf5);",
      "  color: var(--ap-badge-text, #065f46);",
      "}",
      ".ap-rg-progress-track {",
      "  width: 100%;",
      "  height: 12px;",
      "  border-radius: 999px;",
      "  overflow: hidden;",
      "  background: var(--ap-border, var(--border-color, #e5e7eb));",
      "  margin-bottom: 16px;",
      "}",
      ".ap-rg-progress-fill {",
      "  height: 100%;",
      "  width: 0%;",
      "  border-radius: 999px;",
      "  background: #047857;",
      "  transition: width 0.2s ease;",
      "}",
      ".ap-rg-metrics {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));",
      "  gap: 14px;",
      "  margin-bottom: 18px;",
      "}",
      ".ap-rg-metric {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "  padding: 12px;",
      "  border-radius: 10px;",
      "  background: var(--ap-bg, var(--bg-primary, #f9fafb));",
      "  border: 1px solid var(--ap-border, var(--border-color, #d1d5db));",
      "}",
      ".ap-rg-label {",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "}",
      ".ap-rg-stepper {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 8px;",
      "}",
      ".ap-rg-step-btn,",
      ".ap-rg-btn {",
      "  cursor: pointer;",
      "  border-radius: 8px;",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  padding: 8px 12px;",
      "  border: 1px solid var(--ap-border, var(--border-color, #6b7280));",
      "  background: var(--ap-surface, var(--bg-surface, #ffffff));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  transition: background-color 0.15s ease, border-color 0.15s ease;",
      "}",
      ".ap-rg-step-btn {",
      "  min-width: 38px;",
      "  text-align: center;",
      "}",
      ".ap-rg-btn-primary {",
      "  background: #047857;",
      "  color: #ffffff;",
      "  border-color: #047857;",
      "}",
      ".ap-rg-btn-danger {",
      "  color: #b91c1c;",
      "  border-color: #fca5a5;",
      "  background: #fef2f2;",
      "}",
      ".ap-rg-number-input,",
      ".ap-rg-note-input {",
      "  padding: 8px 10px;",
      "  border-radius: 8px;",
      "  border: 1px solid var(--ap-border, var(--border-color, #6b7280));",
      "  background: var(--ap-surface, var(--bg-surface, #ffffff));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  font-size: 0.925rem;",
      "}",
      ".ap-rg-number-input {",
      "  width: 72px;",
      "  text-align: center;",
      "}",
      ".ap-rg-note-form {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "  align-items: flex-end;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-rg-note-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  flex: 1 1 240px;",
      "  min-width: 0;",
      "}",
      ".ap-rg-note-input {",
      "  width: 100%;",
      "}",
      ".ap-rg-note-input::placeholder {",
      "  color: var(--ap-muted, var(--text-secondary, #4b5563));",
      "  opacity: 1;",
      "}",
      ".ap-rg-notes-list {",
      "  list-style: none;",
      "  margin: 0 0 14px 0;",
      "  padding: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "}",
      ".ap-rg-note-item {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  padding: 10px 12px;",
      "  border-radius: 8px;",
      "  background: var(--ap-bg, var(--bg-primary, #f9fafb));",
      "  border: 1px solid var(--ap-border, var(--border-color, #d1d5db));",
      "}",
      ".ap-rg-note-text {",
      "  flex: 1 1 200px;",
      "  font-size: 0.925rem;",
      "  word-break: break-word;",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "}",
      ".ap-rg-empty-notes {",
      "  margin: 0 0 14px 0;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, var(--text-secondary, #4b5563));",
      "}",
      ".ap-rg-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 10px;",
      "}",
      ".ap-rg-status {",
      "  font-size: 0.85rem;",
      "  font-weight: 500;",
      "  color: var(--ap-muted, var(--text-secondary, #374151));",
      "}",
      ".ap-rg-card button:focus-visible,",
      ".ap-rg-card input:focus-visible {",
      "  outline: 2px solid var(--ap-accent, #047857);",
      "  outline-offset: 2px;",
      "}",
      "@media (prefers-color-scheme: dark) {",
      "  .ap-rg-card {",
      "    background: var(--ap-surface, var(--bg-surface, #1f2937));",
      "    color: var(--ap-text, var(--text-primary, #f9fafb));",
      "    border-color: var(--ap-border, var(--border-color, #4b5563));",
      "  }",
      "  .ap-rg-title,",
      "  .ap-rg-label,",
      "  .ap-rg-note-text {",
      "    color: var(--ap-text, var(--text-primary, #f9fafb));",
      "  }",
      "  .ap-rg-summary {",
      "    background: var(--ap-badge-bg, #064e3b);",
      "    color: var(--ap-badge-text, #a7f3d0);",
      "  }",
      "  .ap-rg-progress-track {",
      "    background: var(--ap-border, var(--border-color, #374151));",
      "  }",
      "  .ap-rg-progress-fill {",
      "    background: #10b981;",
      "  }",
      "  .ap-rg-metric,",
      "  .ap-rg-note-item {",
      "    background: var(--ap-bg, var(--bg-primary, #111827));",
      "    border-color: var(--ap-border, var(--border-color, #4b5563));",
      "  }",
      "  .ap-rg-step-btn,",
      "  .ap-rg-btn,",
      "  .ap-rg-number-input,",
      "  .ap-rg-note-input {",
      "    background: var(--ap-surface, var(--bg-surface, #1f2937));",
      "    color: var(--ap-text, var(--text-primary, #f9fafb));",
      "    border-color: var(--ap-border, var(--border-color, #6b7280));",
      "  }",
      "  .ap-rg-btn-primary {",
      "    background: #047857;",
      "    color: #ffffff;",
      "    border-color: #10b981;",
      "  }",
      "  .ap-rg-btn-danger {",
      "    background: #450a0a;",
      "    color: #fecaca;",
      "    border-color: #f87171;",
      "  }",
      "  .ap-rg-note-input::placeholder,",
      "  .ap-rg-empty-notes,",
      "  .ap-rg-status {",
      "    color: var(--ap-muted, var(--text-secondary, #d1d5db));",
      "  }",
      "}",
      "[data-theme='dark'] .ap-rg-card,",
      ".dark .ap-rg-card {",
      "  background: var(--ap-surface, var(--bg-surface, #1f2937));",
      "  color: var(--ap-text, var(--text-primary, #f9fafb));",
      "  border-color: var(--ap-border, var(--border-color, #4b5563));",
      "}",
      "[data-theme='dark'] .ap-rg-title,",
      "[data-theme='dark'] .ap-rg-label,",
      "[data-theme='dark'] .ap-rg-note-text,",
      ".dark .ap-rg-title,",
      ".dark .ap-rg-label,",
      ".dark .ap-rg-note-text {",
      "  color: var(--ap-text, var(--text-primary, #f9fafb));",
      "}",
      "[data-theme='dark'] .ap-rg-summary,",
      ".dark .ap-rg-summary {",
      "  background: var(--ap-badge-bg, #064e3b);",
      "  color: var(--ap-badge-text, #a7f3d0);",
      "}",
      "[data-theme='dark'] .ap-rg-progress-track,",
      ".dark .ap-rg-progress-track {",
      "  background: var(--ap-border, var(--border-color, #374151));",
      "}",
      "[data-theme='dark'] .ap-rg-progress-fill,",
      ".dark .ap-rg-progress-fill {",
      "  background: #10b981;",
      "}",
      "[data-theme='dark'] .ap-rg-metric,",
      "[data-theme='dark'] .ap-rg-note-item,",
      ".dark .ap-rg-metric,",
      ".dark .ap-rg-note-item {",
      "  background: var(--ap-bg, var(--bg-primary, #111827));",
      "  border-color: var(--ap-border, var(--border-color, #4b5563));",
      "}",
      "[data-theme='dark'] .ap-rg-step-btn,",
      "[data-theme='dark'] .ap-rg-btn,",
      "[data-theme='dark'] .ap-rg-number-input,",
      "[data-theme='dark'] .ap-rg-note-input,",
      ".dark .ap-rg-step-btn,",
      ".dark .ap-rg-btn,",
      ".dark .ap-rg-number-input,",
      ".dark .ap-rg-note-input {",
      "  background: var(--ap-surface, var(--bg-surface, #1f2937));",
      "  color: var(--ap-text, var(--text-primary, #f9fafb));",
      "  border-color: var(--ap-border, var(--border-color, #6b7280));",
      "}",
      "[data-theme='dark'] .ap-rg-btn-primary,",
      ".dark .ap-rg-btn-primary {",
      "  background: #047857;",
      "  color: #ffffff;",
      "  border-color: #10b981;",
      "}",
      "[data-theme='dark'] .ap-rg-btn-danger,",
      ".dark .ap-rg-btn-danger {",
      "  background: #450a0a;",
      "  color: #fecaca;",
      "  border-color: #f87171;",
      "}",
      "[data-theme='dark'] .ap-rg-note-input::placeholder,",
      "[data-theme='dark'] .ap-rg-empty-notes,",
      "[data-theme='dark'] .ap-rg-status,",
      ".dark .ap-rg-note-input::placeholder,",
      ".dark .ap-rg-empty-notes,",
      ".dark .ap-rg-status {",
      "  color: var(--ap-muted, var(--text-secondary, #d1d5db));",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function buildCard() {
    var state = loadState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-rg-card";
    card.setAttribute("aria-labelledby", "apRgTitle");

    // Header
    var header = document.createElement("div");
    header.className = "ap-rg-header";

    var title = document.createElement("h2");
    title.id = "apRgTitle";
    title.className = "ap-rg-title";
    title.textContent = "Weekly Reading Goal & Key Takeaways";

    var summary = document.createElement("span");
    summary.className = "ap-rg-summary";

    header.appendChild(title);
    header.appendChild(summary);
    card.appendChild(header);

    // Live progress bar
    var progressTrack = document.createElement("div");
    progressTrack.className = "ap-rg-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-labelledby", "apRgTitle");

    var progressFill = document.createElement("div");
    progressFill.className = "ap-rg-progress-fill";
    progressTrack.appendChild(progressFill);
    card.appendChild(progressTrack);

    // Metrics grid
    var metrics = document.createElement("div");
    metrics.className = "ap-rg-metrics";

    // Weekly Article Goal control
    var goalBox = document.createElement("div");
    goalBox.className = "ap-rg-metric";

    var goalLabel = document.createElement("label");
    goalLabel.id = "apRgGoalLabel";
    goalLabel.className = "ap-rg-label";
    goalLabel.setAttribute("for", "apRgGoalInput");
    goalLabel.textContent = "Weekly Article Goal";

    var goalStepper = document.createElement("div");
    goalStepper.className = "ap-rg-stepper";

    var goalDecBtn = document.createElement("button");
    goalDecBtn.type = "button";
    goalDecBtn.className = "ap-rg-step-btn";
    goalDecBtn.textContent = "-";
    goalDecBtn.setAttribute("aria-describedby", "apRgGoalLabel");

    var goalInput = document.createElement("input");
    goalInput.type = "number";
    goalInput.id = "apRgGoalInput";
    goalInput.className = "ap-rg-number-input";
    goalInput.min = String(MIN_GOAL);
    goalInput.max = String(MAX_GOAL);

    var goalIncBtn = document.createElement("button");
    goalIncBtn.type = "button";
    goalIncBtn.className = "ap-rg-step-btn";
    goalIncBtn.textContent = "+";
    goalIncBtn.setAttribute("aria-describedby", "apRgGoalLabel");

    goalStepper.appendChild(goalDecBtn);
    goalStepper.appendChild(goalInput);
    goalStepper.appendChild(goalIncBtn);
    goalBox.appendChild(goalLabel);
    goalBox.appendChild(goalStepper);
    metrics.appendChild(goalBox);

    // Articles Read control
    var readBox = document.createElement("div");
    readBox.className = "ap-rg-metric";

    var readLabel = document.createElement("label");
    readLabel.id = "apRgReadLabel";
    readLabel.className = "ap-rg-label";
    readLabel.setAttribute("for", "apRgReadInput");
    readLabel.textContent = "Articles Read";

    var readStepper = document.createElement("div");
    readStepper.className = "ap-rg-stepper";

    var readDecBtn = document.createElement("button");
    readDecBtn.type = "button";
    readDecBtn.className = "ap-rg-step-btn";
    readDecBtn.textContent = "-";
    readDecBtn.setAttribute("aria-describedby", "apRgReadLabel");

    var readInput = document.createElement("input");
    readInput.type = "number";
    readInput.id = "apRgReadInput";
    readInput.className = "ap-rg-number-input";
    readInput.min = "0";
    readInput.max = String(MAX_READ);

    var readIncBtn = document.createElement("button");
    readIncBtn.type = "button";
    readIncBtn.className = "ap-rg-step-btn";
    readIncBtn.textContent = "+";
    readIncBtn.setAttribute("aria-describedby", "apRgReadLabel");

    readStepper.appendChild(readDecBtn);
    readStepper.appendChild(readInput);
    readStepper.appendChild(readIncBtn);
    readBox.appendChild(readLabel);
    readBox.appendChild(readStepper);
    metrics.appendChild(readBox);

    card.appendChild(metrics);

    // Study Takeaway Note form
    var noteForm = document.createElement("form");
    noteForm.className = "ap-rg-note-form";

    var noteField = document.createElement("div");
    noteField.className = "ap-rg-note-field";

    var noteLabel = document.createElement("label");
    noteLabel.className = "ap-rg-label";
    noteLabel.setAttribute("for", "apRgNoteInput");
    noteLabel.textContent = "Study Takeaway Note";

    var noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.id = "apRgNoteInput";
    noteInput.className = "ap-rg-note-input";
    noteInput.maxLength = 280;
    noteInput.placeholder = "Add a short study takeaway...";

    noteField.appendChild(noteLabel);
    noteField.appendChild(noteInput);

    var addNoteBtn = document.createElement("button");
    addNoteBtn.type = "submit";
    addNoteBtn.className = "ap-rg-btn ap-rg-btn-primary";
    addNoteBtn.textContent = "Add Note";

    noteForm.appendChild(noteField);
    noteForm.appendChild(addNoteBtn);
    card.appendChild(noteForm);

    // Saved notes list & empty state
    var notesList = document.createElement("ul");
    notesList.className = "ap-rg-notes-list";

    var emptyNotes = document.createElement("p");
    emptyNotes.className = "ap-rg-empty-notes";
    emptyNotes.textContent = "No study takeaways saved yet.";

    card.appendChild(notesList);
    card.appendChild(emptyNotes);

    // Action buttons & status
    var actions = document.createElement("div");
    actions.className = "ap-rg-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-rg-btn";
    copyBtn.textContent = "Copy Takeaways";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-rg-btn ap-rg-btn-danger";
    resetBtn.textContent = "Reset Week";

    var statusEl = document.createElement("span");
    statusEl.className = "ap-rg-status";
    statusEl.setAttribute("role", "status");

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(statusEl);
    card.appendChild(actions);

    function setStatus(message) {
      statusEl.textContent = message;
    }

    function render() {
      var pct = Math.min(100, Math.round((state.completed / state.goal) * 100));
      summary.textContent =
        state.completed + " / " + state.goal + " articles (" + pct + "%)";

      progressTrack.setAttribute("aria-valuemax", String(state.goal));
      progressTrack.setAttribute("aria-valuenow", String(state.completed));
      progressFill.style.width = pct + "%";

      goalInput.value = String(state.goal);
      readInput.value = String(state.completed);

      while (notesList.firstChild) {
        notesList.removeChild(notesList.firstChild);
      }

      if (state.notes.length === 0) {
        notesList.hidden = true;
        emptyNotes.hidden = false;
      } else {
        notesList.hidden = false;
        emptyNotes.hidden = true;

        state.notes.forEach(function (note) {
          var item = document.createElement("li");
          item.className = "ap-rg-note-item";

          var textSpan = document.createElement("span");
          textSpan.className = "ap-rg-note-text";
          textSpan.textContent = note.text;

          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "ap-rg-btn ap-rg-btn-danger";
          delBtn.textContent = "Delete";
          delBtn.addEventListener("click", function () {
            state.notes = state.notes.filter(function (entry) {
              return entry.id !== note.id;
            });
            saveState(state);
            render();
            setStatus("Takeaway deleted.");
          });

          item.appendChild(textSpan);
          item.appendChild(delBtn);
          notesList.appendChild(item);
        });
      }
    }

    goalDecBtn.addEventListener("click", function () {
      state.goal = clampInt(state.goal - 1, MIN_GOAL, MAX_GOAL, DEFAULT_GOAL);
      saveState(state);
      render();
    });

    goalIncBtn.addEventListener("click", function () {
      state.goal = clampInt(state.goal + 1, MIN_GOAL, MAX_GOAL, DEFAULT_GOAL);
      saveState(state);
      render();
    });

    goalInput.addEventListener("change", function () {
      state.goal = clampInt(goalInput.value, MIN_GOAL, MAX_GOAL, state.goal);
      saveState(state);
      render();
    });

    readDecBtn.addEventListener("click", function () {
      state.completed = clampInt(state.completed - 1, 0, MAX_READ, 0);
      saveState(state);
      render();
    });

    readIncBtn.addEventListener("click", function () {
      state.completed = clampInt(state.completed + 1, 0, MAX_READ, 0);
      saveState(state);
      render();
    });

    readInput.addEventListener("change", function () {
      state.completed = clampInt(readInput.value, 0, MAX_READ, state.completed);
      saveState(state);
      render();
    });

    noteForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var text = noteInput.value.trim();
      if (!text) {
        setStatus("Please enter a study takeaway note.");
        return;
      }
      state.notes.push({
        id: "note-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        text: text
      });
      noteInput.value = "";
      saveState(state);
      render();
      setStatus("Takeaway saved.");
    });

    copyBtn.addEventListener("click", function () {
      var lines = [
        "Weekly Reading Goal: " + state.completed + " / " + state.goal + " articles"
      ];
      if (state.notes.length > 0) {
        lines.push("Key Takeaways:");
        state.notes.forEach(function (note, idx) {
          lines.push(idx + 1 + ". " + note.text);
        });
      } else {
        lines.push("No study takeaways recorded yet.");
      }

      var payload = lines.join("\n");
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard
          .writeText(payload)
          .then(function () {
            setStatus("Takeaways copied to clipboard.");
          })
          .catch(function () {
            setStatus("Unable to copy takeaways.");
          });
      } else {
        setStatus("Clipboard API is not available.");
      }
    });

    resetBtn.addEventListener("click", function () {
      state.completed = 0;
      state.notes = [];
      saveState(state);
      render();
      setStatus("Weekly progress and takeaways reset.");
    });

    render();
    return card;
  }

  function init() {
    if (document.getElementById(CARD_ID)) return;

    var grid = document.getElementById("blogGrid");
    var container =
      (grid && grid.parentNode) ||
      document.querySelector("main") ||
      document.body;
    if (!container) return;

    injectStyles();

    var card = buildCard();
    if (grid && grid.parentNode) {
      grid.parentNode.insertBefore(card, grid);
    } else {
      container.insertBefore(card, container.firstChild);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
