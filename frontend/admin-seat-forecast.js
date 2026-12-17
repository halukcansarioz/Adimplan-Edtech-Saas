/**
 * Seat Utilization & Revenue Forecast Calculator for Institution Admin (admin.html).
 * Persists forecast inputs in localStorage and provides summary copy and CSV export.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_admin_forecast";
  var STYLE_ID = "adminSeatForecastStyles";
  var CARD_ID = "seatForecastCard";

  var DEFAULTS = {
    activeStudents: 120,
    plannedEnrollments: 25,
    seatQuota: 200,
    monthlyFee: 29,
  };

  function parseNonNegativeInt(value, fallback) {
    var num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return fallback;
    return num;
  }

  function parseNonNegativeFloat(value, fallback) {
    var num = parseFloat(value);
    if (isNaN(num) || num < 0) return fallback;
    return num;
  }

  function loadForecastState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      var parsed = JSON.parse(raw);
      return {
        activeStudents: parseNonNegativeInt(
          parsed.activeStudents,
          DEFAULTS.activeStudents
        ),
        plannedEnrollments: parseNonNegativeInt(
          parsed.plannedEnrollments,
          DEFAULTS.plannedEnrollments
        ),
        seatQuota: Math.max(
          1,
          parseNonNegativeInt(parsed.seatQuota, DEFAULTS.seatQuota)
        ),
        monthlyFee: parseNonNegativeFloat(
          parsed.monthlyFee,
          DEFAULTS.monthlyFee
        ),
      };
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveForecastState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota or private mode errors
    }
  }

  function formatCurrency(amount) {
    return (
      "$" +
      amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  function computeMetrics(state) {
    var projectedSeats = state.activeStudents + state.plannedEnrollments;
    var quota = Math.max(1, state.seatQuota);
    var utilizationPct = (projectedSeats / quota) * 100;
    var remainingSeats = quota - projectedSeats;
    var monthlyTotal = projectedSeats * state.monthlyFee;
    var quarterlyTotal = monthlyTotal * 3;

    return {
      projectedSeats: projectedSeats,
      quota: quota,
      utilizationPct: utilizationPct,
      remainingSeats: remainingSeats,
      monthlyTotal: monthlyTotal,
      quarterlyTotal: quarterlyTotal,
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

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
      "  max-width: 100%;",
      "  width: 100%;",
      "  background: var(--card, #ffffff);",
      "  color: var(--tx, #0f172a);",
      "  border: 1px solid var(--bd, #cbd5e1);",
      "  border-radius: 12px;",
      "  padding: 20px;",
      "  margin: 20px 0;",
      "  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);",
      "  overflow-x: hidden;",
      "}",
      "#" + CARD_ID + " .sf-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  justify-content: space-between;",
      "  align-items: center;",
      "  gap: 10px;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .sf-title {",
      "  margin: 0;",
      "  font-size: 1.125rem;",
      "  font-weight: 700;",
      "  color: var(--tx, #0f172a);",
      "}",
      "#" + CARD_ID + " .sf-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.875rem;",
      "  color: var(--mu, #475569);",
      "}",
      "#" + CARD_ID + " .sf-badge {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  padding: 4px 10px;",
      "  border-radius: 999px;",
      "  font-size: 0.75rem;",
      "  font-weight: 700;",
      "  border: 1px solid transparent;",
      "}",
      "#" + CARD_ID + " .sf-badge-ok {",
      "  background: #ecfdf5;",
      "  color: #065f46;",
      "  border-color: #a7f3d0;",
      "}",
      "#" + CARD_ID + " .sf-badge-warn {",
      "  background: #fffbeb;",
      "  color: #92400e;",
      "  border-color: #fde68a;",
      "}",
      "#" + CARD_ID + " .sf-badge-over {",
      "  background: #fef2f2;",
      "  color: #991b1b;",
      "  border-color: #fecaca;",
      "}",
      "#" + CARD_ID + " .sf-inputs-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .sf-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      "#" + CARD_ID + " .sf-label {",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  color: var(--tx, #0f172a);",
      "}",
      "#" + CARD_ID + " .sf-input {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  padding: 9px 12px;",
      "  border: 1px solid var(--bd, #cbd5e1);",
      "  border-radius: 8px;",
      "  background: var(--bg, #f8fafc);",
      "  color: var(--tx, #0f172a);",
      "  font-size: 0.9375rem;",
      "  line-height: 1.4;",
      "}",
      "#" + CARD_ID + " .sf-input:focus {",
      "  outline: 2px solid var(--ac, #4338ca);",
      "  outline-offset: 1px;",
      "}",
      "#" + CARD_ID + " .sf-progress-wrap {",
      "  width: 100%;",
      "  height: 10px;",
      "  border-radius: 999px;",
      "  background: var(--bd, #e2e8f0);",
      "  overflow: hidden;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .sf-progress-bar {",
      "  height: 100%;",
      "  width: 0%;",
      "  background: var(--ac, #4338ca);",
      "  transition: width 0.2s ease;",
      "}",
      "#" + CARD_ID + " .sf-kpis-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      "#" + CARD_ID + " .sf-kpi {",
      "  background: var(--bg, #f8fafc);",
      "  border: 1px solid var(--bd, #cbd5e1);",
      "  border-radius: 10px;",
      "  padding: 12px;",
      "  min-width: 0;",
      "}",
      "#" + CARD_ID + " .sf-kpi-label {",
      "  font-size: 0.75rem;",
      "  font-weight: 600;",
      "  color: var(--mu, #475569);",
      "  margin-bottom: 4px;",
      "}",
      "#" + CARD_ID + " .sf-kpi-value {",
      "  font-size: 1.25rem;",
      "  font-weight: 700;",
      "  color: var(--tx, #0f172a);",
      "  word-break: break-word;",
      "}",
      "#" + CARD_ID + " .sf-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 10px;",
      "}",
      "#" + CARD_ID + " .sf-btn {",
      "  padding: 9px 14px;",
      "  border-radius: 8px;",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  border: 1px solid transparent;",
      "  max-width: 100%;",
      "}",
      "#" + CARD_ID + " .sf-btn-primary {",
      "  background: var(--ac, #4338ca);",
      "  color: #ffffff;",
      "}",
      "#" + CARD_ID + " .sf-btn-primary:hover {",
      "  filter: brightness(1.08);",
      "}",
      "#" + CARD_ID + " .sf-btn-secondary {",
      "  background: var(--bg, #f8fafc);",
      "  color: var(--tx, #0f172a);",
      "  border-color: var(--bd, #cbd5e1);",
      "}",
      "#" + CARD_ID + " .sf-btn-secondary:hover {",
      "  filter: brightness(0.97);",
      "}",
      "#" + CARD_ID + " .sf-status {",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  color: var(--mu, #475569);",
      "  margin-left: auto;",
      "}",
      "html.dark #" + CARD_ID + ",",
      "body.dark #" + CARD_ID + ",",
      "[data-theme='dark'] #" + CARD_ID + " {",
      "  background: var(--card, #1e293b);",
      "  color: var(--tx, #f8fafc);",
      "  border-color: var(--bd, #334155);",
      "}",
      "html.dark #" + CARD_ID + " .sf-subtitle,",
      "body.dark #" + CARD_ID + " .sf-subtitle,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-subtitle,",
      "html.dark #" + CARD_ID + " .sf-kpi-label,",
      "body.dark #" + CARD_ID + " .sf-kpi-label,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-kpi-label,",
      "html.dark #" + CARD_ID + " .sf-status,",
      "body.dark #" + CARD_ID + " .sf-status,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-status {",
      "  color: #cbd5e1;",
      "}",
      "html.dark #" + CARD_ID + " .sf-input,",
      "body.dark #" + CARD_ID + " .sf-input,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-input,",
      "html.dark #" + CARD_ID + " .sf-kpi,",
      "body.dark #" + CARD_ID + " .sf-kpi,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-kpi,",
      "html.dark #" + CARD_ID + " .sf-btn-secondary,",
      "body.dark #" + CARD_ID + " .sf-btn-secondary,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-btn-secondary {",
      "  background: var(--bg, #0f172a);",
      "  color: var(--tx, #f8fafc);",
      "  border-color: var(--bd, #334155);",
      "}",
      "html.dark #" + CARD_ID + " .sf-badge-ok,",
      "body.dark #" + CARD_ID + " .sf-badge-ok,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-badge-ok {",
      "  background: #064e3b;",
      "  color: #d1fae5;",
      "  border-color: #047857;",
      "}",
      "html.dark #" + CARD_ID + " .sf-badge-warn,",
      "body.dark #" + CARD_ID + " .sf-badge-warn,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-badge-warn {",
      "  background: #78350f;",
      "  color: #fef3c7;",
      "  border-color: #b45309;",
      "}",
      "html.dark #" + CARD_ID + " .sf-badge-over,",
      "body.dark #" + CARD_ID + " .sf-badge-over,",
      "[data-theme='dark'] #" + CARD_ID + " .sf-badge-over {",
      "  background: #7f1d1d;",
      "  color: #fee2e2;",
      "  border-color: #b91c1c;",
      "}",
      "@media (max-width: 480px) {",
      "  #" + CARD_ID + " {",
      "    padding: 14px;",
      "  }",
      "  #" + CARD_ID + " .sf-inputs-grid,",
      "  #" + CARD_ID + " .sf-kpis-grid {",
      "    grid-template-columns: 1fr;",
      "  }",
      "  #" + CARD_ID + " .sf-status {",
      "    margin-left: 0;",
      "    width: 100%;",
      "  }",
      "}",
    ].join("\n");

    document.head.appendChild(style);
  }

  function createField(id, labelText, initialValue, step, min) {
    var wrapper = document.createElement("div");
    wrapper.className = "sf-field";

    var label = document.createElement("label");
    label.className = "sf-label";
    label.setAttribute("for", id);
    label.textContent = labelText;

    var input = document.createElement("input");
    input.className = "sf-input";
    input.id = id;
    input.type = "number";
    input.min = String(min);
    input.step = String(step);
    input.value = String(initialValue);

    wrapper.appendChild(label);
    wrapper.appendChild(input);

    return { wrapper: wrapper, input: input };
  }

  function createKpi(labelText, valueId) {
    var box = document.createElement("div");
    box.className = "sf-kpi";

    var label = document.createElement("div");
    label.className = "sf-kpi-label";
    label.textContent = labelText;

    var value = document.createElement("div");
    value.className = "sf-kpi-value";
    value.id = valueId;
    value.textContent = "-";

    box.appendChild(label);
    box.appendChild(value);

    return { box: box, valueEl: value };
  }

  function mount() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();

    var state = loadForecastState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "sfCardTitle");

    // Header
    var header = document.createElement("div");
    header.className = "sf-header";

    var titleGroup = document.createElement("div");
    var title = document.createElement("h2");
    title.id = "sfCardTitle";
    title.className = "sf-title";
    title.textContent = "Seat Utilization & Forecast Calculator";

    var subtitle = document.createElement("p");
    subtitle.className = "sf-subtitle";
    subtitle.textContent =
      "Estimate seat capacity utilization, remaining quota, and recurring revenue.";

    titleGroup.appendChild(title);
    titleGroup.appendChild(subtitle);

    var statusBadge = document.createElement("span");
    statusBadge.id = "sfCapacityBadge";
    statusBadge.className = "sf-badge sf-badge-ok";
    statusBadge.textContent = "Healthy";

    header.appendChild(titleGroup);
    header.appendChild(statusBadge);
    card.appendChild(header);

    // Inputs
    var inputsGrid = document.createElement("div");
    inputsGrid.className = "sf-inputs-grid";

    var activeField = createField(
      "sfActiveStudents",
      "Active Students",
      state.activeStudents,
      1,
      0
    );
    var plannedField = createField(
      "sfPlannedEnrollments",
      "Planned Enrollments",
      state.plannedEnrollments,
      1,
      0
    );
    var quotaField = createField(
      "sfSeatQuota",
      "Seat Quota",
      state.seatQuota,
      1,
      1
    );
    var feeField = createField(
      "sfMonthlyFee",
      "Monthly Fee per Student ($)",
      state.monthlyFee,
      0.01,
      0
    );

    inputsGrid.appendChild(activeField.wrapper);
    inputsGrid.appendChild(plannedField.wrapper);
    inputsGrid.appendChild(quotaField.wrapper);
    inputsGrid.appendChild(feeField.wrapper);
    card.appendChild(inputsGrid);

    // Progress bar
    var progressWrap = document.createElement("div");
    progressWrap.className = "sf-progress-wrap";
    var progressBar = document.createElement("div");
    progressBar.className = "sf-progress-bar";
    progressBar.id = "sfProgressBar";
    progressWrap.appendChild(progressBar);
    card.appendChild(progressWrap);

    // KPIs
    var kpisGrid = document.createElement("div");
    kpisGrid.className = "sf-kpis-grid";

    var utilKpi = createKpi("Utilization Rate", "sfUtilizationRate");
    var remainingKpi = createKpi("Remaining Seats", "sfRemainingSeats");
    var monthlyKpi = createKpi("Estimated Monthly Total", "sfMonthlyTotal");
    var quarterlyKpi = createKpi("Quarterly Total (3 Mo)", "sfQuarterlyTotal");

    kpisGrid.appendChild(utilKpi.box);
    kpisGrid.appendChild(remainingKpi.box);
    kpisGrid.appendChild(monthlyKpi.box);
    kpisGrid.appendChild(quarterlyKpi.box);
    card.appendChild(kpisGrid);

    // Actions
    var actions = document.createElement("div");
    actions.className = "sf-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "sf-btn sf-btn-primary";
    copyBtn.id = "sfCopySummaryBtn";
    copyBtn.textContent = "Copy Forecast Summary";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "sf-btn sf-btn-secondary";
    exportBtn.id = "sfExportCsvBtn";
    exportBtn.textContent = "Export CSV";

    var statusMsg = document.createElement("span");
    statusMsg.className = "sf-status";
    statusMsg.id = "sfActionStatus";
    statusMsg.setAttribute("role", "status");
    statusMsg.setAttribute("aria-live", "polite");

    actions.appendChild(copyBtn);
    actions.appendChild(exportBtn);
    actions.appendChild(statusMsg);
    card.appendChild(actions);

    function readInputs() {
      state = {
        activeStudents: parseNonNegativeInt(activeField.input.value, 0),
        plannedEnrollments: parseNonNegativeInt(plannedField.input.value, 0),
        seatQuota: Math.max(1, parseNonNegativeInt(quotaField.input.value, 1)),
        monthlyFee: parseNonNegativeFloat(feeField.input.value, 0),
      };
      return state;
    }

    function updateDisplay() {
      var current = readInputs();
      saveForecastState(current);
      var metrics = computeMetrics(current);

      utilKpi.valueEl.textContent = metrics.utilizationPct.toFixed(1) + "%";
      remainingKpi.valueEl.textContent = String(metrics.remainingSeats);
      monthlyKpi.valueEl.textContent = formatCurrency(metrics.monthlyTotal);
      quarterlyKpi.valueEl.textContent = formatCurrency(metrics.quarterlyTotal);

      var clampedPct = Math.min(100, Math.max(0, metrics.utilizationPct));
      progressBar.style.width = clampedPct.toFixed(1) + "%";

      if (metrics.utilizationPct > 100) {
        statusBadge.className = "sf-badge sf-badge-over";
        statusBadge.textContent = "Over Quota";
      } else if (metrics.utilizationPct >= 85) {
        statusBadge.className = "sf-badge sf-badge-warn";
        statusBadge.textContent = "Near Capacity";
      } else {
        statusBadge.className = "sf-badge sf-badge-ok";
        statusBadge.textContent = "Healthy";
      }
    }

    function setActionStatus(text) {
      statusMsg.textContent = text;
    }

    [
      activeField.input,
      plannedField.input,
      quotaField.input,
      feeField.input,
    ].forEach(function (inputEl) {
      inputEl.addEventListener("input", function () {
        setActionStatus("");
        updateDisplay();
      });
    });

    copyBtn.addEventListener("click", function () {
      var current = readInputs();
      var metrics = computeMetrics(current);
      var summary = [
        "Seat Utilization & Forecast Summary",
        "Active Students: " + current.activeStudents,
        "Planned Enrollments: " + current.plannedEnrollments,
        "Projected Total Seats: " + metrics.projectedSeats,
        "Seat Quota: " + metrics.quota,
        "Utilization Rate: " + metrics.utilizationPct.toFixed(1) + "%",
        "Remaining Seats: " + metrics.remainingSeats,
        "Monthly Fee per Student: " + formatCurrency(current.monthlyFee),
        "Estimated Monthly Total: " + formatCurrency(metrics.monthlyTotal),
        "Estimated Quarterly Total (3 Months): " +
          formatCurrency(metrics.quarterlyTotal),
      ].join("\n");

      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            setActionStatus("Forecast summary copied to clipboard.");
          })
          .catch(function () {
            setActionStatus("Unable to copy summary to clipboard.");
          });
      } else {
        setActionStatus("Clipboard API is unavailable in this browser.");
      }
    });

    exportBtn.addEventListener("click", function () {
      var current = readInputs();
      var metrics = computeMetrics(current);
      var headers = [
        "Active Students",
        "Planned Enrollments",
        "Projected Seats",
        "Seat Quota",
        "Utilization Rate (%)",
        "Remaining Seats",
        "Monthly Fee per Student ($)",
        "Estimated Monthly Total ($)",
        "Estimated Quarterly Total ($)",
      ];
      var row = [
        current.activeStudents,
        current.plannedEnrollments,
        metrics.projectedSeats,
        metrics.quota,
        metrics.utilizationPct.toFixed(1),
        metrics.remainingSeats,
        current.monthlyFee.toFixed(2),
        metrics.monthlyTotal.toFixed(2),
        metrics.quarterlyTotal.toFixed(2),
      ];
      var csvContent =
        "\uFEFF" + headers.join(",") + "\n" + row.join(",") + "\n";

      var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "adimplan-seat-forecast.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setActionStatus("Forecast exported as CSV.");
    });

    updateDisplay();

    var target =
      document.querySelector("main") ||
      document.querySelector(".main") ||
      document.querySelector("#mainContent") ||
      document.querySelector("#app") ||
      document.querySelector(".container") ||
      document.body;

    target.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
