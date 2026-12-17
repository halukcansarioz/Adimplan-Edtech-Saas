(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_pricing_roi";
  var DEFAULTS = {
    coaches: 4,
    studentsPerCoach: 20,
    manualMinutesPerWeek: 15
  };

  // Estimated share of manual follow-up time saved through automated planning workflows
  var TIME_SAVED_RATIO = 0.5;
  var WEEKS_PER_MONTH = 4;

  function clampInt(value, min, max, fallback) {
    var parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
      return fallback;
    }
    if (parsed < min) {
      return min;
    }
    if (parsed > max) {
      return max;
    }
    return parsed;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          coaches: DEFAULTS.coaches,
          studentsPerCoach: DEFAULTS.studentsPerCoach,
          manualMinutesPerWeek: DEFAULTS.manualMinutesPerWeek
        };
      }
      var parsed = JSON.parse(raw);
      return {
        coaches: clampInt(parsed.coaches, 1, 200, DEFAULTS.coaches),
        studentsPerCoach: clampInt(
          parsed.studentsPerCoach,
          1,
          200,
          DEFAULTS.studentsPerCoach
        ),
        manualMinutesPerWeek: clampInt(
          parsed.manualMinutesPerWeek,
          1,
          180,
          DEFAULTS.manualMinutesPerWeek
        )
      };
    } catch (e) {
      return {
        coaches: DEFAULTS.coaches,
        studentsPerCoach: DEFAULTS.studentsPerCoach,
        manualMinutesPerWeek: DEFAULTS.manualMinutesPerWeek
      };
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors in restricted environments
    }
  }

  function injectStyles() {
    if (document.getElementById("ap-roi-estimator-styles")) {
      return;
    }
    var style = document.createElement("style");
    style.id = "ap-roi-estimator-styles";
    style.textContent = [
      ".ap-roi-section { max-width: 100%; box-sizing: border-box; margin: 2.5rem auto; padding: 0 1rem; }",
      ".ap-roi-section *, .ap-roi-section *::before, .ap-roi-section *::after { box-sizing: border-box; }",
      ".ap-roi-card { max-width: 960px; width: 100%; margin: 0 auto; background: var(--ap-surface, #ffffff); color: var(--ap-ink, #111827); border: 1px solid var(--ap-border, #d6d3d1); border-radius: var(--ap-radius-lg, 18px); box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.08)); padding: 1.5rem; overflow-wrap: break-word; }",
      ".ap-roi-header { margin-bottom: 1.25rem; }",
      ".ap-roi-title { margin: 0 0 0.375rem 0; font-size: 1.375rem; font-weight: 700; color: var(--ap-ink, #111827); }",
      ".ap-roi-subtitle { margin: 0; font-size: 0.9375rem; color: #374151; line-height: 1.5; }",
      "html.dark .ap-roi-subtitle, body.dark .ap-roi-subtitle { color: var(--ap-muted, #cbd5e1); }",
      ".ap-roi-inputs { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }",
      ".ap-roi-field { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #d6d3d1); border-radius: var(--ap-radius-md, 13px); padding: 1rem; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 0.5rem; }",
      ".ap-roi-label { font-size: 0.9375rem; font-weight: 600; color: var(--ap-ink, #111827); }",
      ".ap-roi-input { width: 100%; max-width: 100%; padding: 0.5rem 0.75rem; font-size: 1rem; font-weight: 600; color: var(--ap-ink, #111827); background: var(--ap-surface, #ffffff); border: 1px solid var(--ap-border, #9ca3af); border-radius: var(--ap-radius-sm, 9px); }",
      ".ap-roi-input:focus { outline: 2px solid var(--ap-brand, #065f46); outline-offset: 2px; }",
      ".ap-roi-hint { font-size: 0.8125rem; color: #374151; }",
      "html.dark .ap-roi-hint, body.dark .ap-roi-hint { color: var(--ap-muted, #cbd5e1); }",
      ".ap-roi-results { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.875rem; margin-bottom: 1.5rem; }",
      ".ap-roi-stat { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #d6d3d1); border-radius: var(--ap-radius-md, 13px); padding: 1rem; min-width: 0; }",
      ".ap-roi-stat-label { font-size: 0.8125rem; font-weight: 600; color: #374151; margin-bottom: 0.375rem; }",
      "html.dark .ap-roi-stat-label, body.dark .ap-roi-stat-label { color: var(--ap-muted, #cbd5e1); }",
      ".ap-roi-stat-value { font-size: 1.25rem; font-weight: 700; color: var(--ap-ink, #111827); }",
      ".ap-roi-stat-highlight { color: #065f46; }",
      "html.dark .ap-roi-stat-highlight, body.dark .ap-roi-stat-highlight { color: #34d399; }",
      ".ap-roi-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }",
      ".ap-roi-btn-primary { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 1.25rem; font-size: 0.9375rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); background: var(--ap-brand, #065f46); color: #ffffff; border: 1px solid var(--ap-brand, #065f46); cursor: pointer; max-width: 100%; }",
      ".ap-roi-btn-primary:hover { background: var(--ap-brand-hover, #047857); border-color: var(--ap-brand-hover, #047857); }",
      ".ap-roi-btn-secondary { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 1.25rem; font-size: 0.9375rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); background: var(--ap-surface, #ffffff); color: var(--ap-ink, #111827); border: 1px solid var(--ap-border, #9ca3af); cursor: pointer; max-width: 100%; }",
      ".ap-roi-btn-secondary:hover { background: var(--ap-surface-2, #f5f5f4); }",
      ".ap-roi-status { font-size: 0.875rem; font-weight: 600; color: #065f46; margin: 0; }",
      "html.dark .ap-roi-status, body.dark .ap-roi-status { color: #34d399; }",
      "@media (max-width: 640px) { .ap-roi-card { padding: 1rem; } .ap-roi-btn-primary, .ap-roi-btn-secondary { width: 100%; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function computeMetrics(state) {
    var totalStudents = state.coaches * state.studentsPerCoach;
    var weeklyManualHours = (totalStudents * state.manualMinutesPerWeek) / 60;
    var weeklyHoursSaved = weeklyManualHours * TIME_SAVED_RATIO;
    var monthlyHoursSaved = weeklyHoursSaved * WEEKS_PER_MONTH;
    var additionalStudents = Math.floor(
      (weeklyHoursSaved * 60) / state.manualMinutesPerWeek
    );

    return {
      totalStudents: totalStudents,
      weeklyHoursSaved: weeklyHoursSaved,
      monthlyHoursSaved: monthlyHoursSaved,
      additionalStudents: additionalStudents
    };
  }

  function formatHours(hours) {
    return hours.toFixed(1) + " hrs";
  }

  function initEstimator() {
    if (document.getElementById("ap-roi-estimator-section")) {
      return;
    }

    injectStyles();

    var state = loadState();

    var section = createEl("section", "ap-roi-section");
    section.id = "ap-roi-estimator-section";

    var card = createEl("div", "ap-roi-card");

    // Header
    var header = createEl("div", "ap-roi-header");
    var title = createEl(
      "h2",
      "ap-roi-title",
      "Coach Time-Saved & Capacity Estimator"
    );
    var subtitle = createEl(
      "p",
      "ap-roi-subtitle",
      "Estimate weekly and monthly coaching hours saved and additional student capacity unlocked through automated follow-up workflows."
    );
    header.appendChild(title);
    header.appendChild(subtitle);
    card.appendChild(header);

    // Input controls
    var inputsGrid = createEl("div", "ap-roi-inputs");

    function buildNumberField(id, labelText, min, max, initialValue, hintText) {
      var field = createEl("div", "ap-roi-field");
      var label = createEl("label", "ap-roi-label", labelText);
      label.setAttribute("for", id);

      var input = createEl("input", "ap-roi-input");
      input.type = "number";
      input.id = id;
      input.min = String(min);
      input.max = String(max);
      input.step = "1";
      input.value = String(initialValue);

      var hint = createEl("span", "ap-roi-hint", hintText);

      field.appendChild(label);
      field.appendChild(input);
      field.appendChild(hint);
      inputsGrid.appendChild(field);

      return input;
    }

    var coachesInput = buildNumberField(
      "ap-roi-coaches",
      "Number of Coaches",
      1,
      200,
      state.coaches,
      "Range: 1 to 200 coaches"
    );

    var studentsInput = buildNumberField(
      "ap-roi-students-per-coach",
      "Students per Coach",
      1,
      200,
      state.studentsPerCoach,
      "Range: 1 to 200 students"
    );

    var minutesInput = buildNumberField(
      "ap-roi-manual-minutes",
      "Manual Follow-Up Minutes / Student / Week",
      1,
      180,
      state.manualMinutesPerWeek,
      "Range: 1 to 180 minutes"
    );

    card.appendChild(inputsGrid);

    // Results display
    var resultsGrid = createEl("div", "ap-roi-results");

    function buildStat(labelText, highlight) {
      var stat = createEl("div", "ap-roi-stat");
      stat.appendChild(createEl("div", "ap-roi-stat-label", labelText));
      var valClass = highlight
        ? "ap-roi-stat-value ap-roi-stat-highlight"
        : "ap-roi-stat-value";
      var valueEl = createEl("div", valClass, "");
      stat.appendChild(valueEl);
      resultsGrid.appendChild(stat);
      return valueEl;
    }

    var totalStudentsVal = buildStat("Total Active Students", false);
    var weeklySavedVal = buildStat("Estimated Hours Saved (Weekly)", true);
    var monthlySavedVal = buildStat("Estimated Hours Saved (Monthly)", true);
    var extraCapacityVal = buildStat("Additional Student Capacity", true);

    card.appendChild(resultsGrid);

    // Actions
    var actions = createEl("div", "ap-roi-actions");

    var copyBtn = createEl("button", "ap-roi-btn-primary", "Copy Estimate");
    copyBtn.type = "button";

    var resetBtn = createEl("button", "ap-roi-btn-secondary", "Reset");
    resetBtn.type = "button";

    var statusText = createEl("p", "ap-roi-status", "");
    statusText.setAttribute("aria-live", "polite");

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(statusText);
    card.appendChild(actions);

    section.appendChild(card);

    function render() {
      var metrics = computeMetrics(state);
      totalStudentsVal.textContent = String(metrics.totalStudents) + " students";
      weeklySavedVal.textContent = formatHours(metrics.weeklyHoursSaved) + " / week";
      monthlySavedVal.textContent = formatHours(metrics.monthlyHoursSaved) + " / month";
      extraCapacityVal.textContent = "+" + String(metrics.additionalStudents) + " students";
    }

    function syncInputs() {
      coachesInput.value = String(state.coaches);
      studentsInput.value = String(state.studentsPerCoach);
      minutesInput.value = String(state.manualMinutesPerWeek);
    }

    function handleInputChange() {
      state.coaches = clampInt(coachesInput.value, 1, 200, state.coaches);
      state.studentsPerCoach = clampInt(
        studentsInput.value,
        1,
        200,
        state.studentsPerCoach
      );
      state.manualMinutesPerWeek = clampInt(
        minutesInput.value,
        1,
        180,
        state.manualMinutesPerWeek
      );
      saveState(state);
      statusText.textContent = "";
      render();
    }

    function handleInputBlur() {
      handleInputChange();
      syncInputs();
    }

    coachesInput.addEventListener("input", handleInputChange);
    studentsInput.addEventListener("input", handleInputChange);
    minutesInput.addEventListener("input", handleInputChange);

    coachesInput.addEventListener("change", handleInputBlur);
    studentsInput.addEventListener("change", handleInputBlur);
    minutesInput.addEventListener("change", handleInputBlur);

    copyBtn.addEventListener("click", function () {
      var metrics = computeMetrics(state);
      var summary = [
        "Coach Time-Saved & Capacity Estimator",
        "Number of Coaches: " + state.coaches,
        "Students per Coach: " + state.studentsPerCoach,
        "Manual Follow-Up Minutes / Student / Week: " + state.manualMinutesPerWeek,
        "Total Active Students: " + metrics.totalStudents,
        "Estimated Hours Saved (Weekly): " + formatHours(metrics.weeklyHoursSaved),
        "Estimated Hours Saved (Monthly): " + formatHours(metrics.monthlyHoursSaved),
        "Additional Student Capacity: +" + metrics.additionalStudents + " students"
      ].join("\n");

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            statusText.textContent = "Estimate copied to clipboard.";
          })
          .catch(function () {
            statusText.textContent = "Unable to copy estimate to clipboard.";
          });
      } else {
        statusText.textContent = "Clipboard API is not supported in this browser.";
      }
    });

    resetBtn.addEventListener("click", function () {
      state.coaches = DEFAULTS.coaches;
      state.studentsPerCoach = DEFAULTS.studentsPerCoach;
      state.manualMinutesPerWeek = DEFAULTS.manualMinutesPerWeek;
      saveState(state);
      syncInputs();
      render();
      statusText.textContent = "Estimator reset to default values.";
    });

    render();

    var calcAnchor = document.getElementById("ap-pricing-calculator-section");
    var pricingAnchor = document.getElementById("fiyatlandirma");
    if (calcAnchor && calcAnchor.parentNode) {
      calcAnchor.parentNode.insertBefore(section, calcAnchor.nextSibling);
    } else if (pricingAnchor && pricingAnchor.parentNode) {
      pricingAnchor.parentNode.insertBefore(section, pricingAnchor.nextSibling);
    } else {
      var main = document.querySelector("main") || document.body;
      main.appendChild(section);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEstimator);
  } else {
    initEstimator();
  }
})();
