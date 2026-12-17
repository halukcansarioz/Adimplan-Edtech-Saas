/**
 * Institution Rollout Timeline Estimator
 * Enhances kurum-basvuru.html with an interactive 4-phase rollout schedule
 * calculator, localStorage persistence, clipboard export, and reset controls.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_inst_rollout";
  var STYLE_ID = "ap-rollout-styles";
  var CARD_ID = "ap-rollout-card";

  var SIZE_OPTIONS = [
    { value: "small", label: "Small: up to 50 students" },
    { value: "medium", label: "Medium: 51–200 students" },
    { value: "large", label: "Large: 200+ students" },
  ];

  var BASE_DURATIONS = {
    small: { setup: 2, onboarding: 3, pilot: 5, rollout: 4 },
    medium: { setup: 4, onboarding: 5, pilot: 7, rollout: 7 },
    large: { setup: 6, onboarding: 8, pilot: 10, rollout: 10 },
  };

  function getTodayISO() {
    var now = new Date();
    var year = now.getFullYear();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function getDefaultState() {
    return {
      size: "small",
      coaches: 3,
      startDate: getTodayISO(),
    };
  }

  function sanitizeCoaches(value) {
    var parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 1) return 1;
    if (parsed > 500) return 500;
    return parsed;
  }

  function isValidSize(value) {
    return value === "small" || value === "medium" || value === "large";
  }

  function isValidISODate(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  }

  function loadState() {
    var defaults = getDefaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaults;
      return {
        size: isValidSize(parsed.size) ? parsed.size : defaults.size,
        coaches: sanitizeCoaches(parsed.coaches),
        startDate: isValidISODate(parsed.startDate)
          ? parsed.startDate
          : defaults.startDate,
      };
    } catch (_err) {
      return defaults;
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota or privacy mode errors
    }
  }

  function parseLocalDate(isoDate) {
    var parts = isoDate.split("-");
    return new Date(
      parseInt(parts[0], 10),
      parseInt(parts[1], 10) - 1,
      parseInt(parts[2], 10)
    );
  }

  function addDays(date, days) {
    var next = new Date(date.getTime());
    next.setDate(next.getDate() + days);
    return next;
  }

  function formatDate(date) {
    try {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (_err) {
      var year = date.getFullYear();
      var month = String(date.getMonth() + 1).padStart(2, "0");
      var day = String(date.getDate()).padStart(2, "0");
      return year + "-" + month + "-" + day;
    }
  }

  function calculatePhases(state) {
    var base = BASE_DURATIONS[state.size] || BASE_DURATIONS.small;
    var coaches = sanitizeCoaches(state.coaches);
    var extraOnboarding = Math.min(7, Math.max(0, Math.ceil(coaches / 5) - 1));

    var specs = [
      { key: "setup", name: "Setup & CSV Import", days: base.setup },
      {
        key: "onboarding",
        name: "Coach Onboarding",
        days: base.onboarding + extraOnboarding,
      },
      { key: "pilot", name: "Pilot Launch", days: base.pilot },
      { key: "rollout", name: "Full Rollout", days: base.rollout },
    ];

    var cursor = parseLocalDate(
      isValidISODate(state.startDate) ? state.startDate : getTodayISO()
    );

    var phases = [];
    var totalDays = 0;

    specs.forEach(function (spec) {
      var start = new Date(cursor.getTime());
      var end = addDays(start, spec.days - 1);
      phases.push({
        name: spec.name,
        days: spec.days,
        startText: formatDate(start),
        endText: formatDate(end),
      });
      cursor = addDays(end, 1);
      totalDays += spec.days;
    });

    return {
      phases: phases,
      totalDays: totalDays,
      completionText: phases[phases.length - 1].endText,
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + ",",
      "#" + CARD_ID + " * { box-sizing: border-box; max-width: 100%; }",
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
      ".ap-rp-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 8px;",
      "}",
      ".ap-rp-title {",
      "  margin: 0;",
      "  font-size: 1.05rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-rp-badge {",
      "  font-size: 0.85rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: 999px;",
      "  padding: 4px 10px;",
      "}",
      ".ap-rp-subtitle {",
      "  margin: 0 0 16px 0;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".ap-rp-form {",
      "  display: grid;",
      "  grid-template-columns: 1fr;",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      ".ap-rp-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      ".ap-rp-label {",
      "  margin: 0;",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-rp-input {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  min-width: 0;",
      "  margin: 0;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  font: inherit;",
      "  font-size: 0.925rem;",
      "}",
      ".ap-rp-input:focus-visible,",
      ".ap-rp-btn:focus-visible {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".ap-rp-list {",
      "  list-style: none;",
      "  margin: 0 0 16px 0;",
      "  padding: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "}",
      ".ap-rp-phase {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 4px;",
      "  padding: 12px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-rp-phase-top {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 6px;",
      "}",
      ".ap-rp-phase-name {",
      "  font-size: 0.925rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-rp-phase-days {",
      "  font-size: 0.825rem;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".ap-rp-phase-dates {",
      "  font-size: 0.85rem;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".ap-rp-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  margin-bottom: 8px;",
      "}",
      ".ap-rp-btn {",
      "  flex: 1 1 140px;",
      "  max-width: 100%;",
      "  padding: 10px 14px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  font: inherit;",
      "  font-size: 0.925rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  text-align: center;",
      "}",
      ".ap-rp-btn-primary {",
      "  border: none;",
      "  background: var(--ap-brand-hover, #065f46);",
      "  color: #ffffff;",
      "}",
      ".ap-rp-btn-primary:hover {",
      "  opacity: 0.94;",
      "}",
      ".ap-rp-btn-secondary {",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-rp-btn-secondary:hover {",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".ap-rp-status {",
      "  font-size: 0.85rem;",
      "  color: var(--ap-ink, #1f2937);",
      "  min-height: 1.2em;",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function buildSummaryText(state, result) {
    var sizeEntry = SIZE_OPTIONS.find(function (opt) {
      return opt.value === state.size;
    });
    var sizeLabel = sizeEntry ? sizeEntry.label : state.size;
    var lines = [
      "Institution Rollout Timeline",
      "Institution Size: " + sizeLabel,
      "Number of Coaches: " + state.coaches,
      "Target Start Date: " + state.startDate,
      "Estimated Total Duration: " +
        result.totalDays +
        " days (Complete by " +
        result.completionText +
        ")",
      "",
    ];
    result.phases.forEach(function (phase, index) {
      lines.push(
        index +
          1 +
          ". " +
          phase.name +
          ": " +
          phase.startText +
          " - " +
          phase.endText +
          " (" +
          phase.days +
          " days)"
      );
    });
    return lines.join("\n");
  }

  function initRolloutPlanner() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();
    var state = loadState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "ap-rp-heading");

    var header = document.createElement("div");
    header.className = "ap-rp-header";

    var title = document.createElement("h2");
    title.id = "ap-rp-heading";
    title.className = "ap-rp-title";
    title.textContent = "Institution Rollout Timeline Estimator";

    var totalBadge = document.createElement("span");
    totalBadge.className = "ap-rp-badge";

    header.appendChild(title);
    header.appendChild(totalBadge);

    var subtitle = document.createElement("p");
    subtitle.className = "ap-rp-subtitle";
    subtitle.textContent =
      "Estimate your 4-phase rollout schedule based on institution size, coaching team, and target launch date.";

    var form = document.createElement("div");
    form.className = "ap-rp-form";

    // Institution Size field
    var sizeField = document.createElement("div");
    sizeField.className = "ap-rp-field";
    var sizeLabel = document.createElement("label");
    sizeLabel.className = "ap-rp-label";
    sizeLabel.setAttribute("for", "ap-rp-size");
    sizeLabel.textContent = "Institution Size";

    var sizeSelect = document.createElement("select");
    sizeSelect.id = "ap-rp-size";
    sizeSelect.className = "ap-rp-input";
    SIZE_OPTIONS.forEach(function (opt) {
      var optionEl = document.createElement("option");
      optionEl.value = opt.value;
      optionEl.textContent = opt.label;
      sizeSelect.appendChild(optionEl);
    });
    sizeSelect.value = state.size;
    sizeField.appendChild(sizeLabel);
    sizeField.appendChild(sizeSelect);

    // Number of Coaches field
    var coachesField = document.createElement("div");
    coachesField.className = "ap-rp-field";
    var coachesLabel = document.createElement("label");
    coachesLabel.className = "ap-rp-label";
    coachesLabel.setAttribute("for", "ap-rp-coaches");
    coachesLabel.textContent = "Number of Coaches";

    var coachesInput = document.createElement("input");
    coachesInput.id = "ap-rp-coaches";
    coachesInput.className = "ap-rp-input";
    coachesInput.type = "number";
    coachesInput.min = "1";
    coachesInput.max = "500";
    coachesInput.step = "1";
    coachesInput.value = String(state.coaches);
    coachesField.appendChild(coachesLabel);
    coachesField.appendChild(coachesInput);

    // Target Start Date field
    var dateField = document.createElement("div");
    dateField.className = "ap-rp-field";
    var dateLabel = document.createElement("label");
    dateLabel.className = "ap-rp-label";
    dateLabel.setAttribute("for", "ap-rp-start-date");
    dateLabel.textContent = "Target Start Date";

    var dateInput = document.createElement("input");
    dateInput.id = "ap-rp-start-date";
    dateInput.className = "ap-rp-input";
    dateInput.type = "date";
    dateInput.value = state.startDate;
    dateField.appendChild(dateLabel);
    dateField.appendChild(dateInput);

    form.appendChild(sizeField);
    form.appendChild(coachesField);
    form.appendChild(dateField);

    var phaseList = document.createElement("ol");
    phaseList.className = "ap-rp-list";

    var actions = document.createElement("div");
    actions.className = "ap-rp-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-rp-btn ap-rp-btn-primary";
    copyBtn.textContent = "Copy Rollout Plan";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-rp-btn ap-rp-btn-secondary";
    resetBtn.textContent = "Reset";

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);

    var statusEl = document.createElement("div");
    statusEl.className = "ap-rp-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    function renderSchedule() {
      var result = calculatePhases(state);
      totalBadge.textContent = "Total: " + result.totalDays + " days";

      while (phaseList.firstChild) {
        phaseList.removeChild(phaseList.firstChild);
      }

      result.phases.forEach(function (phase, idx) {
        var li = document.createElement("li");
        li.className = "ap-rp-phase";

        var top = document.createElement("div");
        top.className = "ap-rp-phase-top";

        var nameSpan = document.createElement("span");
        nameSpan.className = "ap-rp-phase-name";
        nameSpan.textContent = idx + 1 + ". " + phase.name;

        var daysSpan = document.createElement("span");
        daysSpan.className = "ap-rp-phase-days";
        daysSpan.textContent = phase.days + " days";

        top.appendChild(nameSpan);
        top.appendChild(daysSpan);

        var datesSpan = document.createElement("span");
        datesSpan.className = "ap-rp-phase-dates";
        datesSpan.textContent = phase.startText + " – " + phase.endText;

        li.appendChild(top);
        li.appendChild(datesSpan);
        phaseList.appendChild(li);
      });

      return result;
    }

    function handleInputChange() {
      state.size = isValidSize(sizeSelect.value) ? sizeSelect.value : "small";
      state.coaches = sanitizeCoaches(coachesInput.value);
      state.startDate = isValidISODate(dateInput.value)
        ? dateInput.value
        : getTodayISO();
      saveState(state);
      renderSchedule();
      statusEl.textContent = "";
    }

    sizeSelect.addEventListener("change", handleInputChange);
    coachesInput.addEventListener("input", handleInputChange);
    coachesInput.addEventListener("blur", function () {
      coachesInput.value = String(state.coaches);
    });
    dateInput.addEventListener("change", handleInputChange);

    copyBtn.addEventListener("click", function () {
      var result = renderSchedule();
      var summary = buildSummaryText(state, result);
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard.writeText(summary).then(
          function () {
            statusEl.textContent = "Rollout plan copied to clipboard.";
          },
          function () {
            statusEl.textContent = "Unable to copy rollout plan to clipboard.";
          }
        );
      } else {
        statusEl.textContent = "Clipboard API is unavailable in this browser.";
      }
    });

    resetBtn.addEventListener("click", function () {
      state = getDefaultState();
      sizeSelect.value = state.size;
      coachesInput.value = String(state.coaches);
      dateInput.value = state.startDate;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (_err) {
        // Ignore storage errors
      }
      renderSchedule();
      statusEl.textContent = "Rollout estimator reset to defaults.";
    });

    card.appendChild(header);
    card.appendChild(subtitle);
    card.appendChild(form);
    card.appendChild(phaseList);
    card.appendChild(actions);
    card.appendChild(statusEl);

    renderSchedule();

    var mainCard =
      document.querySelector("main.card") || document.querySelector("main");
    if (mainCard) {
      mainCard.appendChild(card);
    } else if (document.body) {
      document.body.appendChild(card);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRolloutPlanner);
  } else {
    initRolloutPlanner();
  }
})();
