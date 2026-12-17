(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_subject_allocation";
  var CARD_ID = "subject-time-balancer-card";
  var STYLE_ID = "subject-time-balancer-styles";
  var DEFAULT_WEEKLY_HOURS = 25;
  var SESSION_MINUTES = 45;

  var SUBJECTS = [
    { key: "mathematics", label: "Mathematics", defaultWeight: 30 },
    { key: "languageReading", label: "Language & Reading", defaultWeight: 25 },
    { key: "science", label: "Science", defaultWeight: 25 },
    { key: "socialStudies", label: "Social Studies", defaultWeight: 20 }
  ];

  function createDefaultState() {
    var weights = {};
    SUBJECTS.forEach(function (subject) {
      weights[subject.key] = subject.defaultWeight;
    });
    return {
      weeklyHours: DEFAULT_WEEKLY_HOURS,
      weights: weights
    };
  }

  function sanitizeNumber(value, fallback, min, max) {
    var num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    if (num < min) return min;
    if (num > max) return max;
    return num;
  }

  function loadState() {
    var fallback = createDefaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      var weeklyHours = sanitizeNumber(parsed.weeklyHours, DEFAULT_WEEKLY_HOURS, 0, 168);
      var weights = {};
      SUBJECTS.forEach(function (subject) {
        var rawWeight = parsed.weights ? parsed.weights[subject.key] : subject.defaultWeight;
        weights[subject.key] = sanitizeNumber(rawWeight, subject.defaultWeight, 0, 100);
      });
      return { weeklyHours: weeklyHours, weights: weights };
    } catch (err) {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota or privacy mode errors.
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".stb-card{box-sizing:border-box;width:100%;max-width:100%;margin:20px 0;padding:20px;background:var(--ap-surface,#ffffff);color:var(--ap-ink,#1f2937);border:1px solid var(--ap-border,#e7e5e4);border-radius:var(--ap-radius-lg,18px);box-shadow:var(--ap-shadow-sm,0 2px 8px rgba(23,32,51,0.045));overflow:hidden;}",
      ".stb-card *,.stb-card *::before,.stb-card *::after{box-sizing:border-box;}",
      ".stb-header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px;}",
      ".stb-title{margin:0;font-size:1.125rem;font-weight:700;color:var(--ap-ink,#1f2937);line-height:1.3;}",
      ".stb-subtitle{margin:4px 0 0;font-size:0.875rem;color:var(--ap-muted,#5b6472);line-height:1.4;}",
      ".stb-hours-box{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;background:var(--ap-surface-2,#f5f5f4);border:1px solid var(--ap-border,#e7e5e4);border-radius:var(--ap-radius-md,13px);margin-bottom:16px;}",
      ".stb-label{font-size:0.875rem;font-weight:600;color:var(--ap-ink,#1f2937);}",
      ".stb-input{width:100%;max-width:110px;min-height:40px;padding:8px 10px;font-size:0.9375rem;font-weight:600;color:var(--ap-ink,#1f2937);background:var(--ap-surface,#ffffff);border:1px solid var(--ap-border,#e7e5e4);border-radius:9px;}",
      ".stb-input:focus{outline:2px solid var(--ap-brand,#0d7a5f);outline-offset:2px;}",
      ".stb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;width:100%;}",
      ".stb-subject{min-width:0;padding:14px;background:var(--ap-surface-2,#f5f5f4);border:1px solid var(--ap-border,#e7e5e4);border-radius:var(--ap-radius-md,13px);display:flex;flex-direction:column;gap:8px;}",
      ".stb-subject-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".stb-subject-name{font-size:0.9375rem;font-weight:700;color:var(--ap-ink,#1f2937);}",
      ".stb-weight-wrap{display:flex;align-items:center;gap:6px;}",
      ".stb-weight-input{width:76px;min-height:36px;padding:6px 8px;font-size:0.875rem;font-weight:600;color:var(--ap-ink,#1f2937);background:var(--ap-surface,#ffffff);border:1px solid var(--ap-border,#e7e5e4);border-radius:8px;}",
      ".stb-weight-input:focus{outline:2px solid var(--ap-brand,#0d7a5f);outline-offset:2px;}",
      ".stb-unit{font-size:0.875rem;font-weight:600;color:var(--ap-muted,#5b6472);}",
      ".stb-metrics{display:flex;flex-direction:column;gap:2px;font-size:0.875rem;color:var(--ap-ink,#1f2937);font-variant-numeric:tabular-nums;}",
      ".stb-sessions{font-size:0.8125rem;color:var(--ap-muted,#5b6472);}",
      ".stb-footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;padding-top:12px;border-top:1px solid var(--ap-border,#e7e5e4);}",
      ".stb-summary{font-size:0.875rem;font-weight:600;color:var(--ap-muted,#5b6472);}",
      ".stb-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;}",
      ".stb-btn{padding:10px 16px;font-size:0.875rem;font-weight:700;color:#ffffff;background:var(--ap-brand,#0d7a5f);border:0;border-radius:10px;cursor:pointer;min-height:40px;}",
      ".stb-btn:hover{background:var(--ap-brand-hover,#065f46);}",
      ".stb-btn:focus{outline:2px solid var(--ap-brand,#0d7a5f);outline-offset:2px;}",
      ".stb-status{font-size:0.8125rem;font-weight:600;color:var(--ap-ink,#1f2937);}",
      "@media (max-width:480px){.stb-card{padding:14px;}.stb-grid{grid-template-columns:1fr;}}"
    ].join("");
    document.head.appendChild(style);
  }

  function computeAllocations(state) {
    var totalWeight = SUBJECTS.reduce(function (sum, subject) {
      return sum + sanitizeNumber(state.weights[subject.key], 0, 0, 100);
    }, 0);

    var items = SUBJECTS.map(function (subject) {
      var weight = sanitizeNumber(state.weights[subject.key], 0, 0, 100);
      var share = totalWeight > 0 ? weight / totalWeight : 0;
      var hours = state.weeklyHours * share;
      var sessions = Math.round((hours * 60) / SESSION_MINUTES);
      return {
        key: subject.key,
        label: subject.label,
        weight: weight,
        hours: hours,
        sessions: sessions
      };
    });

    return { totalWeight: totalWeight, items: items };
  }

  function buildCopyText(state, result) {
    var lines = ["Weekly Subject Time Allocation (" + state.weeklyHours.toFixed(1) + " hrs/week)"];
    result.items.forEach(function (item) {
      lines.push(
        "- " +
          item.label +
          ": " +
          item.weight +
          "% | " +
          item.hours.toFixed(1) +
          " hrs | " +
          item.sessions +
          " x 45 min sessions"
      );
    });
    return lines.join("\n");
  }

  function mountWidget() {
    if (document.getElementById(CARD_ID)) return;
    var host = document.querySelector("main") || document.body;
    if (!host) return;

    injectStyles();
    var state = loadState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "stb-card";
    card.setAttribute("aria-labelledby", "stb-heading");

    var header = document.createElement("div");
    header.className = "stb-header";

    var titleGroup = document.createElement("div");
    var heading = document.createElement("h2");
    heading.id = "stb-heading";
    heading.className = "stb-title";
    heading.textContent = "Weekly Subject Time Allocator";

    var subtitle = document.createElement("p");
    subtitle.className = "stb-subtitle";
    subtitle.textContent = "Balance your weekly study hours and 45 min sessions across core subjects.";

    titleGroup.appendChild(heading);
    titleGroup.appendChild(subtitle);
    header.appendChild(titleGroup);
    card.appendChild(header);

    var hoursBox = document.createElement("div");
    hoursBox.className = "stb-hours-box";

    var hoursLabel = document.createElement("label");
    hoursLabel.className = "stb-label";
    hoursLabel.setAttribute("for", "stb-weekly-hours");
    hoursLabel.textContent = "Weekly Study Hours";

    var hoursInput = document.createElement("input");
    hoursInput.id = "stb-weekly-hours";
    hoursInput.className = "stb-input";
    hoursInput.type = "number";
    hoursInput.min = "0";
    hoursInput.max = "168";
    hoursInput.step = "0.5";
    hoursInput.value = String(state.weeklyHours);

    hoursBox.appendChild(hoursLabel);
    hoursBox.appendChild(hoursInput);
    card.appendChild(hoursBox);

    var grid = document.createElement("div");
    grid.className = "stb-grid";

    var refs = {};
    SUBJECTS.forEach(function (subject) {
      var itemCard = document.createElement("div");
      itemCard.className = "stb-subject";

      var topRow = document.createElement("div");
      topRow.className = "stb-subject-top";

      var nameLabel = document.createElement("label");
      nameLabel.className = "stb-subject-name";
      var inputId = "stb-weight-" + subject.key;
      nameLabel.setAttribute("for", inputId);
      nameLabel.textContent = subject.label;

      var weightWrap = document.createElement("div");
      weightWrap.className = "stb-weight-wrap";

      var weightInput = document.createElement("input");
      weightInput.id = inputId;
      weightInput.className = "stb-weight-input";
      weightInput.type = "number";
      weightInput.min = "0";
      weightInput.max = "100";
      weightInput.step = "1";
      weightInput.value = String(state.weights[subject.key]);

      var unitSpan = document.createElement("span");
      unitSpan.className = "stb-unit";
      unitSpan.textContent = "%";

      weightWrap.appendChild(weightInput);
      weightWrap.appendChild(unitSpan);
      topRow.appendChild(nameLabel);
      topRow.appendChild(weightWrap);

      var metrics = document.createElement("div");
      metrics.className = "stb-metrics";

      var hoursOut = document.createElement("span");
      var sessionsOut = document.createElement("span");
      sessionsOut.className = "stb-sessions";

      metrics.appendChild(hoursOut);
      metrics.appendChild(sessionsOut);

      itemCard.appendChild(topRow);
      itemCard.appendChild(metrics);
      grid.appendChild(itemCard);

      refs[subject.key] = {
        input: weightInput,
        hoursOut: hoursOut,
        sessionsOut: sessionsOut
      };
    });

    card.appendChild(grid);

    var footer = document.createElement("div");
    footer.className = "stb-footer";

    var summaryOut = document.createElement("div");
    summaryOut.className = "stb-summary";

    var actions = document.createElement("div");
    actions.className = "stb-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "stb-btn";
    copyBtn.textContent = "Copy Allocation";

    var statusOut = document.createElement("span");
    statusOut.className = "stb-status";
    statusOut.setAttribute("role", "status");
    statusOut.setAttribute("aria-live", "polite");

    actions.appendChild(copyBtn);
    actions.appendChild(statusOut);
    footer.appendChild(summaryOut);
    footer.appendChild(actions);
    card.appendChild(footer);

    function updateView() {
      var result = computeAllocations(state);
      result.items.forEach(function (item) {
        var row = refs[item.key];
        row.hoursOut.textContent = item.hours.toFixed(1) + " hrs / week";
        row.sessionsOut.textContent = item.sessions + " x 45 min sessions";
      });
      if (Math.abs(result.totalWeight - 100) < 0.01) {
        summaryOut.textContent = "Total weight: 100%";
      } else {
        summaryOut.textContent =
          "Total weight: " + result.totalWeight.toFixed(0) + "% (normalized to 100%)";
      }
      saveState(state);
    }

    hoursInput.addEventListener("input", function () {
      state.weeklyHours = sanitizeNumber(hoursInput.value, 0, 0, 168);
      statusOut.textContent = "";
      updateView();
    });

    SUBJECTS.forEach(function (subject) {
      refs[subject.key].input.addEventListener("input", function () {
        state.weights[subject.key] = sanitizeNumber(refs[subject.key].input.value, 0, 0, 100);
        statusOut.textContent = "";
        updateView();
      });
    });

    copyBtn.addEventListener("click", function () {
      var result = computeAllocations(state);
      var text = buildCopyText(state, result);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            statusOut.textContent = "Copied!";
          })
          .catch(function () {
            statusOut.textContent = "Unable to copy.";
          });
      } else {
        statusOut.textContent = "Clipboard unavailable.";
      }
    });

    updateView();
    host.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWidget);
  } else {
    mountWidget();
  }
})();
