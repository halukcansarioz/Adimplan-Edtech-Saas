/**
 * Weekly Load Balance & Rest-Day Checker for program.html
 * Calculates total weekly hours, daily average, busiest day, and load status (Mon-Sun),
 * persists values in localStorage, and supports copying a summary or resetting.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_program_load_balance";
  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var CARD_ID = "ap-load-balance-card";
  var STYLE_ID = "ap-load-balance-styles";

  function createDefaultHours() {
    var data = {};
    DAYS.forEach(function (day) {
      data[day] = 0;
    });
    return data;
  }

  function sanitizeHours(value) {
    var num = parseFloat(value);
    if (!Number.isFinite(num) || num < 0) {
      return 0;
    }
    if (num > 24) {
      return 24;
    }
    return Math.round(num * 10) / 10;
  }

  function loadStoredHours() {
    var defaults = createDefaultHours();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaults;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return defaults;
      }
      DAYS.forEach(function (day) {
        defaults[day] = sanitizeHours(parsed[day]);
      });
      return defaults;
    } catch (err) {
      return defaults;
    }
  }

  function saveStoredHours(hoursByDay) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(hoursByDay));
    } catch (err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function computeMetrics(hoursByDay) {
    var total = 0;
    var busiestDay = "None";
    var maxHours = 0;
    var restDays = 0;

    DAYS.forEach(function (day) {
      var h = sanitizeHours(hoursByDay[day]);
      total += h;
      if (h === 0) {
        restDays += 1;
      }
      if (h > maxHours) {
        maxHours = h;
        busiestDay = day;
      }
    });

    total = Math.round(total * 10) / 10;
    var average = Math.round((total / DAYS.length) * 10) / 10;

    var status = "Light";
    var statusKey = "light";
    if (total > 35) {
      status = "Heavy Load";
      statusKey = "heavy";
    } else if (total >= 15) {
      status = "Balanced";
      statusKey = "balanced";
    }

    return {
      total: total,
      average: average,
      busiestDay: maxHours > 0 ? busiestDay + " (" + maxHours.toFixed(1) + " hrs)" : "None",
      restDays: restDays,
      status: status,
      statusKey: statusKey,
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + ",",
      "#" + CARD_ID + " *,",
      "#" + CARD_ID + " *::before,",
      "#" + CARD_ID + " *::after {",
      "  box-sizing: border-box;",
      "}",
      "#" + CARD_ID + " {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));",
      "  padding: 20px;",
      "  margin-top: 8px;",
      "  overflow-wrap: break-word;",
      "}",
      "#" + CARD_ID + " .ap-lb-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .ap-lb-title {",
      "  margin: 0;",
      "  font-size: 1.05rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      "#" + CARD_ID + " .ap-lb-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.85rem;",
      "  color: var(--ap-muted, #5b6472);",
      "}",
      "#" + CARD_ID + " .ap-lb-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  padding: 5px 12px;",
      "  border-radius: 999px;",
      "  font-size: 0.82rem;",
      "  font-weight: 700;",
      "  line-height: 1.2;",
      "}",
      "#" + CARD_ID + " .ap-lb-badge[data-status='light'] {",
      "  background: #e0f2fe;",
      "  color: #0369a1;",
      "}",
      "#" + CARD_ID + " .ap-lb-badge[data-status='balanced'] {",
      "  background: #ecfdf5;",
      "  color: #065f46;",
      "}",
      "#" + CARD_ID + " .ap-lb-badge[data-status='heavy'] {",
      "  background: #fef2f2;",
      "  color: #b91c1c;",
      "}",
      "html.dark #" + CARD_ID + " .ap-lb-badge[data-status='light'],",
      "body.dark #" + CARD_ID + " .ap-lb-badge[data-status='light'] {",
      "  background: #1e3a5f;",
      "  color: #e0f2fe;",
      "}",
      "html.dark #" + CARD_ID + " .ap-lb-badge[data-status='balanced'],",
      "body.dark #" + CARD_ID + " .ap-lb-badge[data-status='balanced'] {",
      "  background: #064e3b;",
      "  color: #d1fae5;",
      "}",
      "html.dark #" + CARD_ID + " .ap-lb-badge[data-status='heavy'],",
      "body.dark #" + CARD_ID + " .ap-lb-badge[data-status='heavy'] {",
      "  background: #7f1d1d;",
      "  color: #fee2e2;",
      "}",
      "#" + CARD_ID + " .ap-lb-days {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));",
      "  gap: 10px;",
      "  max-width: 100%;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .ap-lb-day-box {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "  padding: 10px;",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-md, 13px);",
      "}",
      "#" + CARD_ID + " .ap-lb-day-label {",
      "  font-size: 0.8rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      "#" + CARD_ID + " .ap-lb-day-input {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  min-height: 40px;",
      "  padding: 6px 8px;",
      "  font-size: 0.9rem;",
      "  font-weight: 600;",
      "  font-variant-numeric: tabular-nums;",
      "  color: var(--ap-ink, #1f2937);",
      "  background: var(--ap-surface, #ffffff);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: 9px;",
      "}",
      "#" + CARD_ID + " .ap-lb-metrics {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));",
      "  gap: 10px;",
      "  max-width: 100%;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .ap-lb-metric {",
      "  min-width: 0;",
      "  padding: 10px 12px;",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-md, 13px);",
      "}",
      "#" + CARD_ID + " .ap-lb-metric-label {",
      "  font-size: 0.78rem;",
      "  color: var(--ap-muted, #5b6472);",
      "  margin-bottom: 4px;",
      "}",
      "#" + CARD_ID + " .ap-lb-metric-value {",
      "  font-size: 0.98rem;",
      "  font-weight: 700;",
      "  font-variant-numeric: tabular-nums;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      "#" + CARD_ID + " .ap-lb-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 10px;",
      "}",
      "#" + CARD_ID + " .ap-lb-btn {",
      "  min-height: 40px;",
      "  padding: 8px 16px;",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  cursor: pointer;",
      "  max-width: 100%;",
      "  transition: background-color 0.18s ease, border-color 0.18s ease;",
      "}",
      "#" + CARD_ID + " .ap-lb-btn-primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "  border: 1px solid var(--ap-brand, #0d7a5f);",
      "}",
      "#" + CARD_ID + " .ap-lb-btn-primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "  border-color: var(--ap-brand-hover, #065f46);",
      "}",
      "#" + CARD_ID + " .ap-lb-btn-secondary {",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "}",
      "#" + CARD_ID + " .ap-lb-btn-secondary:hover {",
      "  border-color: var(--ap-muted, #5b6472);",
      "}",
      "#" + CARD_ID + " .ap-lb-feedback {",
      "  font-size: 0.82rem;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, #5b6472);",
      "  min-height: 1.2em;",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function initLoadBalanceCard() {
    if (document.getElementById(CARD_ID)) {
      return;
    }

    var mountTarget =
      document.querySelector("main") ||
      document.getElementById("program-shell") ||
      document.body;
    if (!mountTarget) {
      return;
    }

    injectStyles();

    var hoursByDay = loadStoredHours();
    var inputsByDay = {};

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "no-print";
    card.setAttribute("aria-labelledby", "ap-lb-heading");

    var header = document.createElement("div");
    header.className = "ap-lb-header";

    var titleGroup = document.createElement("div");
    var heading = document.createElement("h2");
    heading.id = "ap-lb-heading";
    heading.className = "ap-lb-title";
    heading.textContent = "Weekly Load Balance & Rest Checker";

    var subtitle = document.createElement("p");
    subtitle.className = "ap-lb-subtitle";
    subtitle.textContent =
      "Enter planned study hours for each day (Mon-Sun) to check workload balance and rest days.";

    titleGroup.appendChild(heading);
    titleGroup.appendChild(subtitle);

    var statusBadge = document.createElement("span");
    statusBadge.className = "ap-lb-badge";
    statusBadge.setAttribute("data-status", "light");
    statusBadge.textContent = "Light";

    header.appendChild(titleGroup);
    header.appendChild(statusBadge);

    var daysGrid = document.createElement("div");
    daysGrid.className = "ap-lb-days";

    DAYS.forEach(function (day) {
      var box = document.createElement("div");
      box.className = "ap-lb-day-box";

      var inputId = "ap-lb-day-" + day.toLowerCase();
      var label = document.createElement("label");
      label.className = "ap-lb-day-label";
      label.setAttribute("for", inputId);
      label.textContent = day;

      var input = document.createElement("input");
      input.id = inputId;
      input.className = "ap-lb-day-input";
      input.type = "number";
      input.min = "0";
      input.max = "24";
      input.step = "0.5";
      input.inputMode = "decimal";
      input.value = String(hoursByDay[day]);

      inputsByDay[day] = input;
      box.appendChild(label);
      box.appendChild(input);
      daysGrid.appendChild(box);
    });

    var metricsGrid = document.createElement("div");
    metricsGrid.className = "ap-lb-metrics";

    function createMetricBox(labelText) {
      var box = document.createElement("div");
      box.className = "ap-lb-metric";
      var labelEl = document.createElement("div");
      labelEl.className = "ap-lb-metric-label";
      labelEl.textContent = labelText;
      var valueEl = document.createElement("div");
      valueEl.className = "ap-lb-metric-value";
      box.appendChild(labelEl);
      box.appendChild(valueEl);
      metricsGrid.appendChild(box);
      return valueEl;
    }

    var totalValueEl = createMetricBox("Total Weekly Hours");
    var avgValueEl = createMetricBox("Daily Average");
    var busiestValueEl = createMetricBox("Busiest Day");
    var restValueEl = createMetricBox("Rest Days (0 hrs)");

    var actions = document.createElement("div");
    actions.className = "ap-lb-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-lb-btn ap-lb-btn-primary";
    copyBtn.textContent = "Copy Balance Summary";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-lb-btn ap-lb-btn-secondary";
    resetBtn.textContent = "Reset";

    var feedbackEl = document.createElement("span");
    feedbackEl.className = "ap-lb-feedback";
    feedbackEl.setAttribute("role", "status");
    feedbackEl.setAttribute("aria-live", "polite");

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(feedbackEl);

    card.appendChild(header);
    card.appendChild(daysGrid);
    card.appendChild(metricsGrid);
    card.appendChild(actions);

    function updateUI() {
      var metrics = computeMetrics(hoursByDay);
      totalValueEl.textContent = metrics.total.toFixed(1) + " hrs";
      avgValueEl.textContent = metrics.average.toFixed(1) + " hrs/day";
      busiestValueEl.textContent = metrics.busiestDay;
      restValueEl.textContent = String(metrics.restDays) + " of 7 days";
      statusBadge.textContent = metrics.status;
      statusBadge.setAttribute("data-status", metrics.statusKey);
    }

    DAYS.forEach(function (day) {
      inputsByDay[day].addEventListener("input", function (event) {
        hoursByDay[day] = sanitizeHours(event.target.value);
        saveStoredHours(hoursByDay);
        feedbackEl.textContent = "";
        updateUI();
      });

      inputsByDay[day].addEventListener("blur", function (event) {
        var clean = sanitizeHours(event.target.value);
        hoursByDay[day] = clean;
        event.target.value = String(clean);
        saveStoredHours(hoursByDay);
        updateUI();
      });
    });

    copyBtn.addEventListener("click", function () {
      var metrics = computeMetrics(hoursByDay);
      var dailyBreakdown = DAYS.map(function (day) {
        return day + ": " + sanitizeHours(hoursByDay[day]).toFixed(1) + "h";
      }).join(" | ");

      var summary = [
        "Weekly Load Balance & Rest Summary",
        "Total: " + metrics.total.toFixed(1) + " hrs",
        "Daily Avg: " + metrics.average.toFixed(1) + " hrs/day",
        "Busiest Day: " + metrics.busiestDay,
        "Rest Days: " + metrics.restDays + "/7",
        "Status: " + metrics.status,
        "Breakdown: " + dailyBreakdown,
      ].join("\n");

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            feedbackEl.textContent = "Summary copied to clipboard.";
          })
          .catch(function () {
            feedbackEl.textContent = "Could not copy summary automatically.";
          });
      } else {
        feedbackEl.textContent = "Clipboard API unavailable in this browser.";
      }
    });

    resetBtn.addEventListener("click", function () {
      hoursByDay = createDefaultHours();
      DAYS.forEach(function (day) {
        inputsByDay[day].value = "0";
      });
      saveStoredHours(hoursByDay);
      updateUI();
      feedbackEl.textContent = "Weekly hours reset.";
    });

    updateUI();
    mountTarget.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLoadBalanceCard);
  } else {
    initLoadBalanceCard();
  }
})();
