/**
 * Institution Onboarding Checklist & Readiness Estimator
 * Enhances kurum-basvuru.html with an interactive readiness checklist,
 * localStorage persistence, live score progress bar, and clipboard summary.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_inst_readiness";
  var STYLE_ID = "ap-readiness-styles";
  var CARD_ID = "ap-readiness-card";

  var CHECKLIST_ITEMS = [
    { id: "student_roster_csv", label: "Student Roster CSV Ready" },
    { id: "coach_accounts", label: "Coach Accounts Assigned" },
    { id: "weekly_exam_schedule", label: "Weekly Exam Schedule Defined" },
    { id: "parent_portal", label: "Parent Portal Enabled" },
    { id: "custom_domain", label: "Custom Domain / Branding Ready" }
  ];

  function loadState() {
    var saved = {};
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          saved = parsed;
        }
      }
    } catch (_err) {
      saved = {};
    }
    return saved;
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
      "#" + CARD_ID + ",",
      "#" + CARD_ID + " * { box-sizing: border-box; }",
      "#" + CARD_ID + " {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  margin-top: 20px;",
      "  padding: 20px;",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.08));",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "  overflow-wrap: anywhere;",
      "}",
      ".ap-rc-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 12px;",
      "}",
      ".ap-rc-title {",
      "  margin: 0;",
      "  font-size: 1.05rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-rc-score-badge {",
      "  font-size: 0.875rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: 999px;",
      "  padding: 4px 10px;",
      "}",
      ".ap-rc-subtitle {",
      "  margin: 0 0 12px 0;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".ap-rc-progress-track {",
      "  width: 100%;",
      "  height: 10px;",
      "  border-radius: 999px;",
      "  background: var(--ap-border, #e7e5e4);",
      "  overflow: hidden;",
      "  margin-bottom: 16px;",
      "}",
      ".ap-rc-progress-fill {",
      "  height: 100%;",
      "  width: 0%;",
      "  border-radius: 999px;",
      "  background: var(--ap-brand, #0d7a5f);",
      "  transition: width 0.25s ease;",
      "}",
      ".ap-rc-list {",
      "  list-style: none;",
      "  margin: 0 0 16px 0;",
      "  padding: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "}",
      ".ap-rc-item-label {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 10px;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  cursor: pointer;",
      "  font-size: 0.925rem;",
      "  font-weight: 500;",
      "}",
      ".ap-rc-item-label:hover {",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".ap-rc-checkbox {",
      "  width: 18px;",
      "  height: 18px;",
      "  accent-color: var(--ap-brand, #0d7a5f);",
      "  flex-shrink: 0;",
      "  cursor: pointer;",
      "}",
      ".ap-rc-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 10px;",
      "}",
      ".ap-rc-copy-btn {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  padding: 10px 16px;",
      "  border: none;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  background: var(--ap-brand-hover, #065f46);",
      "  color: #ffffff;",
      "  font-size: 0.925rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "}",
      ".ap-rc-copy-btn:hover {",
      "  opacity: 0.94;",
      "}",
      ".ap-rc-copy-btn:focus-visible,",
      ".ap-rc-checkbox:focus-visible {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".ap-rc-status {",
      "  font-size: 0.85rem;",
      "  color: var(--ap-ink, #1f2937);",
      "  min-height: 1.2em;",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function buildSummaryText(state, score, completedCount) {
    var lines = [
      "Institution Onboarding Readiness Summary",
      "Readiness Score: " + score + "% (" + completedCount + "/" + CHECKLIST_ITEMS.length + " completed)",
      ""
    ];
    CHECKLIST_ITEMS.forEach(function (item) {
      var mark = state[item.id] ? "[x]" : "[ ]";
      lines.push(mark + " " + item.label);
    });
    return lines.join("\n");
  }

  function initReadinessChecklist() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();
    var state = loadState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "ap-rc-heading");

    var header = document.createElement("div");
    header.className = "ap-rc-header";

    var title = document.createElement("h2");
    title.id = "ap-rc-heading";
    title.className = "ap-rc-title";
    title.textContent = "Institution Onboarding Checklist & Readiness Estimator";

    var scoreBadge = document.createElement("span");
    scoreBadge.className = "ap-rc-score-badge";

    header.appendChild(title);
    header.appendChild(scoreBadge);

    var subtitle = document.createElement("p");
    subtitle.className = "ap-rc-subtitle";
    subtitle.textContent = "Track your institution's onboarding prerequisites before launch.";

    var track = document.createElement("div");
    track.className = "ap-rc-progress-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-label", "Readiness Score");

    var fill = document.createElement("div");
    fill.className = "ap-rc-progress-fill";
    track.appendChild(fill);

    var list = document.createElement("ul");
    list.className = "ap-rc-list";

    function updateProgress() {
      var completedCount = 0;
      CHECKLIST_ITEMS.forEach(function (item) {
        if (state[item.id]) {
          completedCount += 1;
        }
      });
      var score = Math.round((completedCount / CHECKLIST_ITEMS.length) * 100);
      scoreBadge.textContent = "Readiness Score: " + score + "%";
      fill.style.width = score + "%";
      track.setAttribute("aria-valuenow", String(score));
      return { score: score, completedCount: completedCount };
    }

    CHECKLIST_ITEMS.forEach(function (item) {
      var li = document.createElement("li");
      var label = document.createElement("label");
      label.className = "ap-rc-item-label";

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "ap-rc-checkbox";
      checkbox.checked = Boolean(state[item.id]);

      checkbox.addEventListener("change", function () {
        state[item.id] = checkbox.checked;
        saveState(state);
        updateProgress();
      });

      var textSpan = document.createElement("span");
      textSpan.textContent = item.label;

      label.appendChild(checkbox);
      label.appendChild(textSpan);
      li.appendChild(label);
      list.appendChild(li);
    });

    var actions = document.createElement("div");
    actions.className = "ap-rc-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-rc-copy-btn";
    copyBtn.textContent = "Copy Onboarding Summary";

    var statusEl = document.createElement("div");
    statusEl.className = "ap-rc-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    copyBtn.addEventListener("click", function () {
      var progress = updateProgress();
      var summary = buildSummaryText(state, progress.score, progress.completedCount);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(summary).then(
          function () {
            statusEl.textContent = "Onboarding summary copied to clipboard.";
          },
          function () {
            statusEl.textContent = "Unable to copy summary to clipboard.";
          }
        );
      } else {
        statusEl.textContent = "Clipboard API is unavailable in this browser.";
      }
    });

    actions.appendChild(copyBtn);
    actions.appendChild(statusEl);

    card.appendChild(header);
    card.appendChild(subtitle);
    card.appendChild(track);
    card.appendChild(list);
    card.appendChild(actions);

    updateProgress();

    var mainCard = document.querySelector("main.card") || document.querySelector("main");
    if (mainCard) {
      mainCard.appendChild(card);
    } else if (document.body) {
      document.body.appendChild(card);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReadinessChecklist);
  } else {
    initReadinessChecklist();
  }
})();
