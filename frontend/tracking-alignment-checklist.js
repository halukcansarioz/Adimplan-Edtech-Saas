(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_tracking_alignment";
  var CARD_ID = "ap-tracking-alignment-card";
  var STYLE_ID = "ap-tracking-alignment-styles";

  // Five core weekly tracking habits for student alignment
  var HABITS = [
    { id: "weekly_target_set", label: "Weekly Target Set" },
    { id: "mock_exam_logged", label: "Mock Exam Logged" },
    { id: "weak_topics_reviewed", label: "Weak Topics Reviewed" },
    { id: "focus_streak_updated", label: "Focus Streak Updated" },
    { id: "parent_summary_shared", label: "Parent Summary Shared" }
  ];

  function createDefaultState() {
    var completed = {};
    for (var i = 0; i < HABITS.length; i++) {
      completed[HABITS[i].id] = false;
    }
    return {
      completed: completed,
      updatedAt: null
    };
  }

  function loadState() {
    var fallback = createDefaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || typeof parsed.completed !== "object") {
        return fallback;
      }
      var state = createDefaultState();
      for (var i = 0; i < HABITS.length; i++) {
        var habitId = HABITS[i].id;
        state.completed[habitId] = Boolean(parsed.completed[habitId]);
      }
      state.updatedAt = typeof parsed.updatedAt === "string" ? parsed.updatedAt : null;
      return state;
    } catch (err) {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      state.updatedAt = new Date().toISOString();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      return false;
    }
  }

  function calculateScore(state) {
    var done = 0;
    for (var i = 0; i < HABITS.length; i++) {
      if (state.completed[HABITS[i].id]) {
        done += 1;
      }
    }
    var total = HABITS.length;
    var percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      done: done,
      total: total,
      percent: percent
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-wa-card, .ap-wa-card * { box-sizing: border-box; max-width: 100%; }",
      ".ap-wa-card {",
      "  --wa-surface: var(--ap-surface, #ffffff);",
      "  --wa-surface-2: var(--ap-surface-2, #f5f5f4);",
      "  --wa-ink: var(--ap-ink, #1f2937);",
      "  --wa-muted: var(--ap-muted, #4b5563);",
      "  --wa-border: var(--ap-border, #d6d3d1);",
      "  --wa-brand: var(--ap-brand, #0d7a5f);",
      "  --wa-brand-hover: var(--ap-brand-hover, #065f46);",
      "  --wa-brand-ink: #ffffff;",
      "  --wa-badge-bg: var(--ap-brand-soft, #ecfdf5);",
      "  --wa-badge-ink: #065f46;",
      "  --wa-track-bg: #e5e7eb;",
      "  width: 100%;",
      "  max-width: 100%;",
      "  margin: 18px 0;",
      "  padding: 20px;",
      "  background: var(--wa-surface);",
      "  color: var(--wa-ink);",
      "  border: 1px solid var(--wa-border);",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(15, 23, 42, 0.06));",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "  overflow-wrap: break-word;",
      "}",
      "html.dark .ap-wa-card, body.dark .ap-wa-card {",
      "  --wa-surface: var(--ap-surface, #111827);",
      "  --wa-surface-2: var(--ap-surface-2, #1e293b);",
      "  --wa-ink: var(--ap-ink, #f8fafc);",
      "  --wa-muted: var(--ap-muted, #cbd5e1);",
      "  --wa-border: var(--ap-border, #334155);",
      "  --wa-brand: var(--ap-brand, #0d7a5f);",
      "  --wa-brand-hover: var(--ap-brand-hover, #065f46);",
      "  --wa-brand-ink: #ffffff;",
      "  --wa-badge-bg: #064e3b;",
      "  --wa-badge-ink: #ecfdf5;",
      "  --wa-track-bg: #334155;",
      "}",
      ".ap-wa-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-wa-title {",
      "  margin: 0;",
      "  font-size: 1.15rem;",
      "  font-weight: 700;",
      "  line-height: 1.35;",
      "  color: var(--wa-ink);",
      "}",
      ".ap-wa-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.9rem;",
      "  color: var(--wa-muted);",
      "}",
      ".ap-wa-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  padding: 4px 10px;",
      "  border-radius: 999px;",
      "  font-size: 0.85rem;",
      "  font-weight: 700;",
      "  background: var(--wa-badge-bg);",
      "  color: var(--wa-badge-ink);",
      "  border: 1px solid var(--wa-border);",
      "}",
      ".ap-wa-progress-wrap {",
      "  margin-bottom: 16px;",
      "}",
      ".ap-wa-progress-meta {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  justify-content: space-between;",
      "  align-items: center;",
      "  gap: 8px;",
      "  margin-bottom: 6px;",
      "  font-size: 0.9rem;",
      "  font-weight: 600;",
      "  color: var(--wa-ink);",
      "}",
      ".ap-wa-progress-track {",
      "  width: 100%;",
      "  height: 12px;",
      "  border-radius: 999px;",
      "  background: var(--wa-track-bg);",
      "  overflow: hidden;",
      "  border: 1px solid var(--wa-border);",
      "}",
      ".ap-wa-progress-fill {",
      "  height: 100%;",
      "  width: 0%;",
      "  background: var(--wa-brand);",
      "  transition: width 0.2s ease;",
      "}",
      ".ap-wa-list {",
      "  list-style: none;",
      "  margin: 0 0 16px;",
      "  padding: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "}",
      ".ap-wa-item {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 10px;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  border: 1px solid var(--wa-border);",
      "  background: var(--wa-surface-2);",
      "}",
      ".ap-wa-checkbox {",
      "  width: 18px;",
      "  height: 18px;",
      "  flex: 0 0 auto;",
      "  accent-color: var(--wa-brand);",
      "  cursor: pointer;",
      "}",
      ".ap-wa-checkbox:focus-visible {",
      "  outline: 2px solid var(--wa-brand);",
      "  outline-offset: 2px;",
      "}",
      ".ap-wa-item-label {",
      "  flex: 1 1 auto;",
      "  font-size: 0.95rem;",
      "  font-weight: 600;",
      "  color: var(--wa-ink);",
      "  cursor: pointer;",
      "}",
      ".ap-wa-item-label.is-done {",
      "  text-decoration: line-through;",
      "  color: var(--wa-muted);",
      "}",
      ".ap-wa-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "}",
      ".ap-wa-btn {",
      "  appearance: none;",
      "  border: 1px solid var(--wa-border);",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  padding: 10px 14px;",
      "  font-size: 0.9rem;",
      "  font-weight: 700;",
      "  cursor: pointer;",
      "  background: var(--wa-surface-2);",
      "  color: var(--wa-ink);",
      "}",
      ".ap-wa-btn-primary {",
      "  background: var(--wa-brand);",
      "  border-color: var(--wa-brand);",
      "  color: var(--wa-brand-ink);",
      "}",
      ".ap-wa-btn-primary:hover {",
      "  background: var(--wa-brand-hover);",
      "  border-color: var(--wa-brand-hover);",
      "}",
      ".ap-wa-btn:hover {",
      "  filter: brightness(0.97);",
      "}",
      ".ap-wa-btn:focus-visible {",
      "  outline: 2px solid var(--wa-brand);",
      "  outline-offset: 2px;",
      "}",
      ".ap-wa-status {",
      "  margin: 12px 0 0;",
      "  min-height: 1.3em;",
      "  font-size: 0.85rem;",
      "  color: var(--wa-muted);",
      "}",
      "@media (max-width: 480px) {",
      "  .ap-wa-card { padding: 14px; }",
      "  .ap-wa-actions { flex-direction: column; }",
      "  .ap-wa-btn { width: 100%; }",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function mountChecklistCard() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();
    var state = loadState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-wa-card";
    card.setAttribute("aria-labelledby", "ap-wa-title");

    // Header
    var header = document.createElement("div");
    header.className = "ap-wa-header";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.id = "ap-wa-title";
    title.className = "ap-wa-title";
    title.textContent = "Weekly Alignment & Habit Checklist";

    var subtitle = document.createElement("p");
    subtitle.className = "ap-wa-subtitle";
    subtitle.textContent = "Track five core weekly coaching habits to keep student progress aligned.";

    titleWrap.appendChild(title);
    titleWrap.appendChild(subtitle);

    var badge = document.createElement("span");
    badge.className = "ap-wa-badge";

    header.appendChild(titleWrap);
    header.appendChild(badge);
    card.appendChild(header);

    // Progress bar section
    var progressWrap = document.createElement("div");
    progressWrap.className = "ap-wa-progress-wrap";

    var progressMeta = document.createElement("div");
    progressMeta.className = "ap-wa-progress-meta";

    var scoreLabel = document.createElement("span");
    scoreLabel.id = "ap-wa-score-label";
    scoreLabel.textContent = "Weekly Alignment Score (%)";

    var scoreValue = document.createElement("span");
    scoreValue.id = "ap-wa-score-value";

    progressMeta.appendChild(scoreLabel);
    progressMeta.appendChild(scoreValue);

    var progressTrack = document.createElement("div");
    progressTrack.className = "ap-wa-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-labelledby", "ap-wa-score-label");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    progressTrack.setAttribute("aria-valuenow", "0");

    var progressFill = document.createElement("div");
    progressFill.className = "ap-wa-progress-fill";
    progressTrack.appendChild(progressFill);

    progressWrap.appendChild(progressMeta);
    progressWrap.appendChild(progressTrack);
    card.appendChild(progressWrap);

    // Checklist items
    var list = document.createElement("ul");
    list.className = "ap-wa-list";

    var itemRefs = [];
    for (var i = 0; i < HABITS.length; i++) {
      (function (habit) {
        var li = document.createElement("li");
        li.className = "ap-wa-item";

        var checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "ap-wa-checkbox";
        checkbox.id = "ap-wa-habit-" + habit.id;
        checkbox.checked = Boolean(state.completed[habit.id]);

        var label = document.createElement("label");
        label.className = "ap-wa-item-label";
        label.setAttribute("for", checkbox.id);
        label.textContent = habit.label;

        checkbox.addEventListener("change", function () {
          state.completed[habit.id] = checkbox.checked;
          var ok = saveState(state);
          render();
          statusEl.textContent = ok
            ? habit.label + (checkbox.checked ? " marked complete." : " marked incomplete.")
            : "Updated in view, but local storage is unavailable.";
        });

        li.appendChild(checkbox);
        li.appendChild(label);
        list.appendChild(li);
        itemRefs.push({ habit: habit, checkbox: checkbox, label: label });
      })(HABITS[i]);
    }
    card.appendChild(list);

    // Action buttons
    var actions = document.createElement("div");
    actions.className = "ap-wa-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-wa-btn ap-wa-btn-primary";
    copyBtn.textContent = "Copy Alignment Report";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-wa-btn";
    resetBtn.textContent = "Reset Week";

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);
    card.appendChild(actions);

    var statusEl = document.createElement("p");
    statusEl.className = "ap-wa-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    card.appendChild(statusEl);

    function render() {
      var score = calculateScore(state);
      badge.textContent = score.done + " / " + score.total + " completed";
      scoreValue.textContent = score.percent + "%";
      progressTrack.setAttribute("aria-valuenow", String(score.percent));
      progressFill.style.width = score.percent + "%";

      for (var j = 0; j < itemRefs.length; j++) {
        var ref = itemRefs[j];
        var isDone = Boolean(state.completed[ref.habit.id]);
        ref.checkbox.checked = isDone;
        if (isDone) {
          ref.label.classList.add("is-done");
        } else {
          ref.label.classList.remove("is-done");
        }
      }
    }

    copyBtn.addEventListener("click", function () {
      var score = calculateScore(state);
      var lines = [
        "Weekly Alignment & Habit Checklist Report",
        "Weekly Alignment Score: " + score.percent + "% (" + score.done + "/" + score.total + ")"
      ];
      for (var k = 0; k < HABITS.length; k++) {
        var h = HABITS[k];
        var mark = state.completed[h.id] ? "[x]" : "[ ]";
        lines.push(mark + " " + h.label);
      }
      var report = lines.join("\n");

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(report).then(
          function () {
            statusEl.textContent = "Alignment report copied to clipboard.";
          },
          function () {
            statusEl.textContent = "Clipboard permission denied. Please copy manually.";
          }
        );
      } else {
        statusEl.textContent = "Clipboard API is unavailable in this browser.";
      }
    });

    resetBtn.addEventListener("click", function () {
      state = createDefaultState();
      var ok = saveState(state);
      render();
      statusEl.textContent = ok
        ? "Weekly checklist has been reset."
        : "Weekly checklist reset in view, but local storage is unavailable.";
    });

    render();

    var mountTarget = document.querySelector("main") || document.body;
    mountTarget.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountChecklistCard);
  } else {
    mountChecklistCard();
  }
})();
