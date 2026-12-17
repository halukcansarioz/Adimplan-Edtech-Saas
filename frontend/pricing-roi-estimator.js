(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_pricing_roi";
  var CARD_ID = "adimplan-pricing-roi-estimator";
  var STYLE_ID = "adimplan-pricing-roi-style";
  var DEFAULTS = {
    coaches: 3,
    studentsPerCoach: 20,
    minutesSaved: 15
  };

  function sanitizeInt(value, fallback, min, max) {
    var num = parseInt(value, 10);
    if (!Number.isFinite(num)) return fallback;
    if (num < min) return min;
    if (num > max) return max;
    return num;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      var parsed = JSON.parse(raw);
      return {
        coaches: sanitizeInt(parsed && parsed.coaches, DEFAULTS.coaches, 1, 500),
        studentsPerCoach: sanitizeInt(
          parsed && parsed.studentsPerCoach,
          DEFAULTS.studentsPerCoach,
          1,
          200
        ),
        minutesSaved: sanitizeInt(
          parsed && parsed.minutesSaved,
          DEFAULTS.minutesSaved,
          1,
          300
        )
      };
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + ", #" + CARD_ID + " *{box-sizing:border-box;}",
      "#" +
        CARD_ID +
        "{max-width:100%;width:100%;margin:24px auto;padding:24px;border-radius:16px;background:#ffffff;border:1px solid #cbd5e1;color:#0f172a;font-family:inherit;box-shadow:0 10px 25px -12px rgba(15,23,42,0.12);overflow-wrap:anywhere;}",
      ".pre-header{margin-bottom:16px;}",
      ".pre-title{margin:0 0 6px;font-size:1.35rem;font-weight:700;color:#0f172a;line-height:1.3;}",
      ".pre-subtitle{margin:0;font-size:0.95rem;color:#334155;line-height:1.5;}",
      ".pre-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px;}",
      ".pre-field{display:flex;flex-direction:column;gap:6px;min-width:0;}",
      ".pre-label{font-size:0.875rem;font-weight:600;color:#0f172a;}",
      ".pre-input{width:100%;max-width:100%;padding:10px 12px;border:1px solid #64748b;border-radius:10px;background:#ffffff;color:#0f172a;font-size:1rem;}",
      ".pre-input:focus{outline:3px solid #4338ca;outline-offset:1px;border-color:#4338ca;}",
      ".pre-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:18px;}",
      ".pre-metric{padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;min-width:0;}",
      ".pre-metric-label{font-size:0.8125rem;font-weight:600;color:#334155;margin-bottom:4px;}",
      ".pre-metric-value{font-size:1.25rem;font-weight:800;color:#3730a3;line-height:1.2;}",
      ".pre-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;}",
      ".pre-btn{padding:10px 16px;border-radius:10px;font-size:0.9375rem;font-weight:600;cursor:pointer;border:1px solid transparent;min-height:44px;}",
      ".pre-btn-primary{background:#4338ca;color:#ffffff;}",
      ".pre-btn-primary:hover{background:#3730a3;}",
      ".pre-btn-secondary{background:#f1f5f9;color:#0f172a;border-color:#64748b;}",
      ".pre-btn-secondary:hover{background:#e2e8f0;}",
      ".pre-btn:focus{outline:3px solid #4338ca;outline-offset:2px;}",
      ".pre-status{font-size:0.875rem;font-weight:600;color:#0f172a;}",
      "@media (max-width:768px){.pre-grid{grid-template-columns:1fr;}.pre-metrics{grid-template-columns:repeat(2,minmax(0,1fr));}}",
      "@media (max-width:480px){#" +
        CARD_ID +
        "{padding:16px;}.pre-metrics{grid-template-columns:1fr;}}"
    ].join("");
    document.head.appendChild(style);
  }

  function computeMetrics(state) {
    var totalStudents = state.coaches * state.studentsPerCoach;
    var weeklyMinutes = totalStudents * state.minutesSaved;
    var weeklyHours = weeklyMinutes / 60;
    var monthlyHours = weeklyHours * 4;
    var extraSessionsPerWeek = Math.floor(weeklyMinutes / 45);
    return {
      totalStudents: totalStudents,
      weeklyHours: weeklyHours,
      monthlyHours: monthlyHours,
      extraSessionsPerWeek: extraSessionsPerWeek
    };
  }

  function buildEstimateText(state, metrics) {
    return [
      "Coach Time-Saved & Capacity Estimator",
      "Number of Coaches: " + state.coaches,
      "Students per Coach: " + state.studentsPerCoach,
      "Minutes saved per student/week: " + state.minutesSaved + " min",
      "Total Students Supported: " + metrics.totalStudents,
      "Weekly Hours Saved: " + metrics.weeklyHours.toFixed(1) + " hrs",
      "Monthly Hours Saved: " + metrics.monthlyHours.toFixed(1) + " hrs",
      "Extra 45-min Coaching Sessions / Week: " + metrics.extraSessionsPerWeek
    ].join("\n");
  }

  function createMetricCard(labelText) {
    var box = document.createElement("div");
    box.className = "pre-metric";

    var label = document.createElement("div");
    label.className = "pre-metric-label";
    label.textContent = labelText;

    var value = document.createElement("div");
    value.className = "pre-metric-value";
    value.textContent = "0";

    box.appendChild(label);
    box.appendChild(value);
    return { box: box, valueEl: value };
  }

  function createField(id, labelText, min, max, initialValue) {
    var field = document.createElement("div");
    field.className = "pre-field";

    var label = document.createElement("label");
    label.className = "pre-label";
    label.setAttribute("for", id);
    label.textContent = labelText;

    var input = document.createElement("input");
    input.id = id;
    input.className = "pre-input";
    input.type = "number";
    input.min = String(min);
    input.max = String(max);
    input.step = "1";
    input.value = String(initialValue);

    field.appendChild(label);
    field.appendChild(input);
    return { field: field, input: input };
  }

  function mountWidget() {
    if (document.getElementById(CARD_ID)) return;
    var host = document.querySelector("main") || document.body;
    if (!host) return;

    injectStyles();
    var state = loadState();

    var section = document.createElement("section");
    section.id = CARD_ID;
    section.setAttribute("aria-labelledby", "pre-heading");

    var header = document.createElement("div");
    header.className = "pre-header";

    var heading = document.createElement("h2");
    heading.id = "pre-heading";
    heading.className = "pre-title";
    heading.textContent = "Coach Time-Saved & Capacity Estimator";

    var subtitle = document.createElement("p");
    subtitle.className = "pre-subtitle";
    subtitle.textContent =
      "Estimate weekly coaching hours saved and additional session capacity for your team.";

    header.appendChild(heading);
    header.appendChild(subtitle);
    section.appendChild(header);

    var grid = document.createElement("div");
    grid.className = "pre-grid";

    var coachesField = createField(
      "pre-coaches",
      "Number of Coaches",
      1,
      500,
      state.coaches
    );
    var studentsField = createField(
      "pre-students",
      "Students per Coach",
      1,
      200,
      state.studentsPerCoach
    );
    var minutesField = createField(
      "pre-minutes",
      "Minutes saved (per student / week)",
      1,
      300,
      state.minutesSaved
    );

    grid.appendChild(coachesField.field);
    grid.appendChild(studentsField.field);
    grid.appendChild(minutesField.field);
    section.appendChild(grid);

    var metricsGrid = document.createElement("div");
    metricsGrid.className = "pre-metrics";

    var totalStudentsCard = createMetricCard("Total Students");
    var weeklyHoursCard = createMetricCard("Weekly Hours Saved");
    var monthlyHoursCard = createMetricCard("Monthly Hours Saved");
    var capacityCard = createMetricCard("Extra 45-min Sessions / Week");

    metricsGrid.appendChild(totalStudentsCard.box);
    metricsGrid.appendChild(weeklyHoursCard.box);
    metricsGrid.appendChild(monthlyHoursCard.box);
    metricsGrid.appendChild(capacityCard.box);
    section.appendChild(metricsGrid);

    var actions = document.createElement("div");
    actions.className = "pre-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "pre-btn pre-btn-primary";
    copyBtn.textContent = "Copy Estimate";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "pre-btn pre-btn-secondary";
    resetBtn.textContent = "Reset";

    var status = document.createElement("span");
    status.className = "pre-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(status);
    section.appendChild(actions);

    function render() {
      var metrics = computeMetrics(state);
      totalStudentsCard.valueEl.textContent = String(metrics.totalStudents);
      weeklyHoursCard.valueEl.textContent = metrics.weeklyHours.toFixed(1) + " hrs";
      monthlyHoursCard.valueEl.textContent = metrics.monthlyHours.toFixed(1) + " hrs";
      capacityCard.valueEl.textContent = String(metrics.extraSessionsPerWeek);
      saveState(state);
    }

    function onInputChange() {
      state.coaches = sanitizeInt(coachesField.input.value, DEFAULTS.coaches, 1, 500);
      state.studentsPerCoach = sanitizeInt(
        studentsField.input.value,
        DEFAULTS.studentsPerCoach,
        1,
        200
      );
      state.minutesSaved = sanitizeInt(
        minutesField.input.value,
        DEFAULTS.minutesSaved,
        1,
        300
      );
      status.textContent = "";
      render();
    }

    coachesField.input.addEventListener("input", onInputChange);
    studentsField.input.addEventListener("input", onInputChange);
    minutesField.input.addEventListener("input", onInputChange);

    copyBtn.addEventListener("click", function () {
      var metrics = computeMetrics(state);
      var text = buildEstimateText(state, metrics);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            status.textContent = "Estimate copied to clipboard.";
          })
          .catch(function () {
            status.textContent = "Unable to copy estimate.";
          });
      } else {
        status.textContent = "Clipboard is unavailable.";
      }
    });

    resetBtn.addEventListener("click", function () {
      state = Object.assign({}, DEFAULTS);
      coachesField.input.value = String(state.coaches);
      studentsField.input.value = String(state.studentsPerCoach);
      minutesField.input.value = String(state.minutesSaved);
      status.textContent = "Estimator reset to defaults.";
      render();
    });

    render();
    host.appendChild(section);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWidget);
  } else {
    mountWidget();
  }
})();
