(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_tracking_benchmark";
  var CARD_ID = "ap-tracking-benchmark-card";
  var STYLE_ID = "ap-tracking-benchmark-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-tb-card, .ap-tb-card * { box-sizing: border-box; max-width: 100%; }",
      ".ap-tb-card {",
      "  --tb-surface: var(--ap-surface, #ffffff);",
      "  --tb-surface-2: var(--ap-surface-2, #f5f5f4);",
      "  --tb-ink: var(--ap-ink, #1f2937);",
      "  --tb-muted: var(--ap-muted, #4b5563);",
      "  --tb-border: var(--ap-border, #d6d3d1);",
      "  --tb-brand: var(--ap-brand, #0d7a5f);",
      "  --tb-brand-hover: var(--ap-brand-hover, #065f46);",
      "  --tb-brand-ink: #ffffff;",
      "  --tb-badge-bg: var(--ap-brand-soft, #ecfdf5);",
      "  --tb-badge-ink: #065f46;",
      "  width: 100%;",
      "  max-width: 100%;",
      "  margin: 18px 0;",
      "  padding: 20px;",
      "  background: var(--tb-surface);",
      "  color: var(--tb-ink);",
      "  border: 1px solid var(--tb-border);",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(15, 23, 42, 0.06));",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "  overflow-wrap: break-word;",
      "}",
      "html.dark .ap-tb-card, body.dark .ap-tb-card {",
      "  --tb-surface: var(--ap-surface, #111827);",
      "  --tb-surface-2: var(--ap-surface-2, #1e293b);",
      "  --tb-ink: var(--ap-ink, #f8fafc);",
      "  --tb-muted: var(--ap-muted, #cbd5e1);",
      "  --tb-border: var(--ap-border, #334155);",
      "  --tb-brand: var(--ap-brand, #0d7a5f);",
      "  --tb-brand-hover: var(--ap-brand-hover, #065f46);",
      "  --tb-brand-ink: #ffffff;",
      "  --tb-badge-bg: #064e3b;",
      "  --tb-badge-ink: #ecfdf5;",
      "}",
      ".ap-tb-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-tb-title {",
      "  margin: 0;",
      "  font-size: 1.15rem;",
      "  font-weight: 700;",
      "  line-height: 1.35;",
      "  color: var(--tb-ink);",
      "}",
      ".ap-tb-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.9rem;",
      "  color: var(--tb-muted);",
      "}",
      ".ap-tb-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  padding: 4px 10px;",
      "  border-radius: 999px;",
      "  font-size: 0.8rem;",
      "  font-weight: 600;",
      "  background: var(--tb-badge-bg);",
      "  color: var(--tb-badge-ink);",
      "  border: 1px solid var(--tb-border);",
      "}",
      ".ap-tb-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(3, minmax(0, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      "@media (max-width: 640px) {",
      "  .ap-tb-grid { grid-template-columns: minmax(0, 1fr); }",
      "  .ap-tb-metrics { grid-template-columns: minmax(0, 1fr); }",
      "}",
      ".ap-tb-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      ".ap-tb-label {",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  color: var(--tb-ink);",
      "}",
      ".ap-tb-input {",
      "  width: 100%;",
      "  min-width: 0;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  border: 1px solid var(--tb-border);",
      "  background: var(--tb-surface-2);",
      "  color: var(--tb-ink);",
      "  font-size: 0.95rem;",
      "}",
      ".ap-tb-input:focus {",
      "  outline: 2px solid var(--tb-brand);",
      "  outline-offset: 2px;",
      "}",
      ".ap-tb-metrics {",
      "  display: grid;",
      "  grid-template-columns: repeat(3, minmax(0, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      ".ap-tb-metric {",
      "  padding: 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  background: var(--tb-surface-2);",
      "  border: 1px solid var(--tb-border);",
      "  min-width: 0;",
      "}",
      ".ap-tb-metric-label {",
      "  display: block;",
      "  font-size: 0.8rem;",
      "  color: var(--tb-muted);",
      "  margin-bottom: 4px;",
      "}",
      ".ap-tb-metric-value {",
      "  display: block;",
      "  font-size: 1.15rem;",
      "  font-weight: 700;",
      "  color: var(--tb-ink);",
      "}",
      ".ap-tb-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  align-items: center;",
      "}",
      ".ap-tb-btn {",
      "  padding: 10px 16px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  font-size: 0.9rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  border: 1px solid transparent;",
      "  transition: background-color 0.15s ease;",
      "}",
      ".ap-tb-btn-primary {",
      "  background: var(--tb-brand);",
      "  color: var(--tb-brand-ink);",
      "}",
      ".ap-tb-btn-primary:hover {",
      "  background: var(--tb-brand-hover);",
      "}",
      ".ap-tb-btn-secondary {",
      "  background: var(--tb-surface-2);",
      "  color: var(--tb-ink);",
      "  border-color: var(--tb-border);",
      "}",
      ".ap-tb-btn:focus-visible {",
      "  outline: 2px solid var(--tb-brand);",
      "  outline-offset: 2px;",
      "}",
      ".ap-tb-status {",
      "  margin: 12px 0 0;",
      "  font-size: 0.88rem;",
      "  color: var(--tb-muted);",
      "  min-height: 1.25em;",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function loadSavedState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    } catch (err) {
      return null;
    }
    return null;
  }

  function computeBenchmark(currentNet, targetNet, weeksRemaining) {
    var safeCurrent = Number.isFinite(currentNet) ? Math.max(0, currentNet) : 0;
    var safeTarget = Number.isFinite(targetNet) ? Math.max(0, targetNet) : 0;
    var safeWeeks = Number.isFinite(weeksRemaining) && weeksRemaining >= 1 ? Math.round(weeksRemaining) : 1;

    var netGap = Math.max(0, safeTarget - safeCurrent);
    var weeklyNetIncrease = netGap / safeWeeks;
    var recommendedWeeklyQuestions = Math.max(120, Math.round(weeklyNetIncrease * 45 + 140));

    var milestoneStatus = "On Track";
    if (safeTarget <= safeCurrent) {
      milestoneStatus = "Target Reached";
    } else if (weeklyNetIncrease > 4) {
      milestoneStatus = "High Intensity";
    } else if (weeklyNetIncrease > 2) {
      milestoneStatus = "Stretch Goal";
    }

    return {
      currentNet: safeCurrent,
      targetNet: safeTarget,
      weeksRemaining: safeWeeks,
      weeklyNetIncrease: Number(weeklyNetIncrease.toFixed(2)),
      recommendedWeeklyQuestions: recommendedWeeklyQuestions,
      milestoneStatus: milestoneStatus
    };
  }

  function createField(id, labelText, defaultValue, stepValue, minValue) {
    var wrapper = document.createElement("div");
    wrapper.className = "ap-tb-field";

    var label = document.createElement("label");
    label.className = "ap-tb-label";
    label.setAttribute("for", id);
    label.textContent = labelText;

    var input = document.createElement("input");
    input.className = "ap-tb-input";
    input.id = id;
    input.type = "number";
    input.min = String(minValue);
    input.step = String(stepValue);
    input.value = String(defaultValue);

    wrapper.appendChild(label);
    wrapper.appendChild(input);
    return { wrapper: wrapper, input: input };
  }

  function createMetric(labelText) {
    var box = document.createElement("div");
    box.className = "ap-tb-metric";

    var label = document.createElement("span");
    label.className = "ap-tb-metric-label";
    label.textContent = labelText;

    var value = document.createElement("span");
    value.className = "ap-tb-metric-value";

    box.appendChild(label);
    box.appendChild(value);
    return { box: box, valueEl: value };
  }

  function mountBenchmarkCard() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();

    var saved = loadSavedState();
    var initialCurrent = saved && typeof saved.currentNet === "number" ? saved.currentNet : 52;
    var initialTarget = saved && typeof saved.targetNet === "number" ? saved.targetNet : 85;
    var initialWeeks = saved && typeof saved.weeksRemaining === "number" ? saved.weeksRemaining : 16;

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-tb-card";

    var header = document.createElement("div");
    header.className = "ap-tb-header";

    var titleGroup = document.createElement("div");
    var title = document.createElement("h2");
    title.className = "ap-tb-title";
    title.textContent = "Student Progress Benchmark & Weekly Milestone Calculator";

    var subtitle = document.createElement("p");
    subtitle.className = "ap-tb-subtitle";
    subtitle.textContent = "Plan weekly net score gains and question targets based on remaining exam weeks.";

    titleGroup.appendChild(title);
    titleGroup.appendChild(subtitle);

    var badge = document.createElement("span");
    badge.className = "ap-tb-badge";

    header.appendChild(titleGroup);
    header.appendChild(badge);
    card.appendChild(header);

    var grid = document.createElement("div");
    grid.className = "ap-tb-grid";

    var currentField = createField("ap-tb-current-net", "Current Net Score", initialCurrent, "0.25", 0);
    var targetField = createField("ap-tb-target-net", "Target Net Score", initialTarget, "0.25", 0);
    var weeksField = createField("ap-tb-weeks-left", "Weeks Until Exam", initialWeeks, "1", 1);

    grid.appendChild(currentField.wrapper);
    grid.appendChild(targetField.wrapper);
    grid.appendChild(weeksField.wrapper);
    card.appendChild(grid);

    var metrics = document.createElement("div");
    metrics.className = "ap-tb-metrics";

    var weeklyNetMetric = createMetric("Required Weekly Net Increase");
    var weeklyQuestionsMetric = createMetric("Recommended Weekly Questions");
    var milestoneMetric = createMetric("Milestone Status");

    metrics.appendChild(weeklyNetMetric.box);
    metrics.appendChild(weeklyQuestionsMetric.box);
    metrics.appendChild(milestoneMetric.box);
    card.appendChild(metrics);

    var actions = document.createElement("div");
    actions.className = "ap-tb-actions";

    var saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "ap-tb-btn ap-tb-btn-primary";
    saveBtn.textContent = "Save Milestone";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-tb-btn ap-tb-btn-secondary";
    copyBtn.textContent = "Copy Study Plan Summary";

    actions.appendChild(saveBtn);
    actions.appendChild(copyBtn);
    card.appendChild(actions);

    var statusEl = document.createElement("p");
    statusEl.className = "ap-tb-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    if (saved && saved.updatedAt) {
      statusEl.textContent = "Loaded saved milestone from local storage.";
    }
    card.appendChild(statusEl);

    function getCurrentCalculation() {
      return computeBenchmark(
        parseFloat(currentField.input.value),
        parseFloat(targetField.input.value),
        parseInt(weeksField.input.value, 10)
      );
    }

    function renderCalculation() {
      var data = getCurrentCalculation();
      weeklyNetMetric.valueEl.textContent = "+" + data.weeklyNetIncrease.toFixed(2) + " net / week";
      weeklyQuestionsMetric.valueEl.textContent = data.recommendedWeeklyQuestions + " questions / week";
      milestoneMetric.valueEl.textContent = data.milestoneStatus;
      badge.textContent = saved ? "Saved: " + data.milestoneStatus : data.milestoneStatus;
      return data;
    }

    currentField.input.addEventListener("input", renderCalculation);
    targetField.input.addEventListener("input", renderCalculation);
    weeksField.input.addEventListener("input", renderCalculation);

    saveBtn.addEventListener("click", function () {
      var data = renderCalculation();
      var payload = {
        currentNet: data.currentNet,
        targetNet: data.targetNet,
        weeksRemaining: data.weeksRemaining,
        weeklyNetIncrease: data.weeklyNetIncrease,
        recommendedWeeklyQuestions: data.recommendedWeeklyQuestions,
        milestoneStatus: data.milestoneStatus,
        updatedAt: new Date().toISOString()
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        saved = payload;
        badge.textContent = "Saved: " + data.milestoneStatus;
        statusEl.textContent = "Milestone saved to local storage (" + data.milestoneStatus + ").";
      } catch (err) {
        statusEl.textContent = "Unable to save milestone to local storage.";
      }
    });

    copyBtn.addEventListener("click", function () {
      var data = renderCalculation();
      var summary = [
        "Student Progress Benchmark & Weekly Milestone Summary",
        "Current Net Score: " + data.currentNet,
        "Target Net Score: " + data.targetNet,
        "Weeks Remaining: " + data.weeksRemaining,
        "Required Weekly Net Increase: +" + data.weeklyNetIncrease.toFixed(2) + " net/week",
        "Recommended Weekly Questions: " + data.recommendedWeeklyQuestions + " questions/week",
        "Milestone Status: " + data.milestoneStatus
      ].join("\n");

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(summary).then(
          function () {
            statusEl.textContent = "Study plan summary copied to clipboard.";
          },
          function () {
            statusEl.textContent = "Clipboard permission denied. Please copy manually.";
          }
        );
      } else {
        statusEl.textContent = "Clipboard API is unavailable in this browser.";
      }
    });

    renderCalculation();

    var mountTarget = document.querySelector("main") || document.body;
    mountTarget.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountBenchmarkCard);
  } else {
    mountBenchmarkCard();
  }
})();
