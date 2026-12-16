(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_araclar_quick_net";
  var DEFAULTS = { total: 40, correct: 0, wrong: 0 };

  function sanitizeCount(value, fallback) {
    var num = Number(value);
    if (!Number.isFinite(num) || num < 0) return fallback;
    return Math.floor(num);
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { total: DEFAULTS.total, correct: DEFAULTS.correct, wrong: DEFAULTS.wrong };
      var parsed = JSON.parse(raw);
      return {
        total: sanitizeCount(parsed && parsed.total, DEFAULTS.total),
        correct: sanitizeCount(parsed && parsed.correct, DEFAULTS.correct),
        wrong: sanitizeCount(parsed && parsed.wrong, DEFAULTS.wrong)
      };
    } catch (e) {
      return { total: DEFAULTS.total, correct: DEFAULTS.correct, wrong: DEFAULTS.wrong };
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* Ignore storage quota or privacy mode errors */
    }
  }

  function computeMetrics(state) {
    var attempted = state.correct + state.wrong;
    var blank = Math.max(0, state.total - attempted);
    var net = state.correct - state.wrong / 4;
    var accuracy = attempted > 0 ? (state.correct / attempted) * 100 : 0;
    return {
      blank: blank,
      net: net.toFixed(2),
      accuracy: accuracy.toFixed(1) + "%",
      exceedsTotal: attempted > state.total
    };
  }

  function injectStyles() {
    if (document.getElementById("ap-qn-styles")) return;
    var style = document.createElement("style");
    style.id = "ap-qn-styles";
    style.textContent = [
      ".ap-qn-card, .ap-qn-card * { box-sizing: border-box; max-width: 100%; }",
      ".ap-qn-card { background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 18px; margin: 0 0 18px; width: 100%; font-family: var(--ap-font-sans, system-ui, sans-serif); }",
      ".ap-qn-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }",
      ".ap-qn-title { margin: 0; font-size: 1.15rem; font-weight: 800; color: var(--ap-ink, #1f2937); }",
      ".ap-qn-sub { margin: 4px 0 0; font-size: 0.88rem; color: var(--ap-muted, #4b5563); }",
      ".ap-qn-inputs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }",
      ".ap-qn-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }",
      ".ap-qn-label { font-size: 0.84rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-qn-input { width: 100%; padding: 9px 11px; border-radius: var(--ap-radius-sm, 9px); border: 1px solid var(--ap-border, #d6d3d1); background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); font-size: 0.94rem; font-family: inherit; }",
      ".ap-qn-input:focus-visible { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 2px; }",
      ".ap-qn-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }",
      ".ap-qn-kpi { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-sm, 9px); padding: 12px; min-width: 0; }",
      ".ap-qn-kpi-label { font-size: 0.76rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; color: var(--ap-muted, #4b5563); }",
      ".ap-qn-kpi-val { font-size: 1.35rem; font-weight: 800; color: var(--ap-brand-ink, #065f46); margin-top: 4px; }",
      ".ap-qn-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }",
      ".ap-qn-btn { display: inline-flex; align-items: center; justify-content: center; padding: 9px 15px; border-radius: var(--ap-radius-sm, 9px); border: 1px solid transparent; font-size: 0.88rem; font-weight: 700; cursor: pointer; text-decoration: none; font-family: inherit; }",
      ".ap-qn-btn-primary { background: var(--ap-brand, #0d7a5f); color: #ffffff; }",
      ".ap-qn-btn-secondary { background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); border-color: var(--ap-border, #d6d3d1); }",
      ".ap-qn-btn:focus-visible { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 2px; }",
      ".ap-qn-status { margin: 10px 0 0; font-size: 0.85rem; color: var(--ap-muted, #4b5563); min-height: 1.2em; }",
      ".ap-qn-status:empty { display: none; }",
      "@media (max-width: 640px) { .ap-qn-inputs, .ap-qn-kpis { grid-template-columns: 1fr; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function createField(id, labelText, initialValue) {
    var wrapper = document.createElement("div");
    wrapper.className = "ap-qn-field";

    var label = document.createElement("label");
    label.className = "ap-qn-label";
    label.setAttribute("for", id);
    label.textContent = labelText;

    var input = document.createElement("input");
    input.className = "ap-qn-input";
    input.id = id;
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.inputMode = "numeric";
    input.value = String(initialValue);

    wrapper.appendChild(label);
    wrapper.appendChild(input);
    return { wrapper: wrapper, input: input };
  }

  function createKpi(labelText) {
    var box = document.createElement("div");
    box.className = "ap-qn-kpi";

    var label = document.createElement("div");
    label.className = "ap-qn-kpi-label";
    label.textContent = labelText;

    var value = document.createElement("div");
    value.className = "ap-qn-kpi-val";

    box.appendChild(label);
    box.appendChild(value);
    return { box: box, valueEl: value };
  }

  function init() {
    var wrap = document.querySelector(".ap-wrap");
    if (!wrap || document.getElementById("apQuickNetCard")) return;

    injectStyles();

    var state = loadState();

    var card = document.createElement("section");
    card.id = "apQuickNetCard";
    card.className = "ap-qn-card";
    card.setAttribute("aria-labelledby", "apQuickNetTitle");

    var head = document.createElement("div");
    head.className = "ap-qn-head";

    var titleWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.id = "apQuickNetTitle";
    title.className = "ap-qn-title";
    title.textContent = "Quick Net Score Estimator";

    var sub = document.createElement("p");
    sub.className = "ap-qn-sub";
    sub.textContent = "Instant net score (Correct - Wrong / 4) and accuracy estimator.";

    titleWrap.appendChild(title);
    titleWrap.appendChild(sub);
    head.appendChild(titleWrap);

    var inputsGrid = document.createElement("div");
    inputsGrid.className = "ap-qn-inputs";

    var totalField = createField("apQnTotal", "Total Questions", state.total);
    var correctField = createField("apQnCorrect", "Correct", state.correct);
    var wrongField = createField("apQnWrong", "Wrong", state.wrong);

    inputsGrid.appendChild(totalField.wrapper);
    inputsGrid.appendChild(correctField.wrapper);
    inputsGrid.appendChild(wrongField.wrapper);

    var kpisGrid = document.createElement("div");
    kpisGrid.className = "ap-qn-kpis";

    var blankKpi = createKpi("Blank");
    var netKpi = createKpi("Net Score");
    var accuracyKpi = createKpi("Accuracy (%)");

    kpisGrid.appendChild(blankKpi.box);
    kpisGrid.appendChild(netKpi.box);
    kpisGrid.appendChild(accuracyKpi.box);

    var actions = document.createElement("div");
    actions.className = "ap-qn-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-qn-btn ap-qn-btn-primary";
    copyBtn.textContent = "Copy Result";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-qn-btn ap-qn-btn-secondary";
    resetBtn.textContent = "Reset";

    var fullCalcLink = document.createElement("a");
    fullCalcLink.className = "ap-qn-btn ap-qn-btn-secondary";
    fullCalcLink.href = "./puan-hesapla.html";
    fullCalcLink.textContent = "Full Score Calculator";

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(fullCalcLink);

    var statusEl = document.createElement("p");
    statusEl.className = "ap-qn-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    card.appendChild(head);
    card.appendChild(inputsGrid);
    card.appendChild(kpisGrid);
    card.appendChild(actions);
    card.appendChild(statusEl);

    var anchor = wrap.querySelector(".ap-tabs") || wrap.firstElementChild;
    if (anchor && anchor.parentNode === wrap) {
      wrap.insertBefore(card, anchor);
    } else {
      wrap.appendChild(card);
    }

    function updateUI(customStatus) {
      var metrics = computeMetrics(state);
      blankKpi.valueEl.textContent = String(metrics.blank);
      netKpi.valueEl.textContent = metrics.net;
      accuracyKpi.valueEl.textContent = metrics.accuracy;

      if (typeof customStatus === "string") {
        statusEl.textContent = customStatus;
      } else if (metrics.exceedsTotal) {
        statusEl.textContent = "Correct + Wrong exceeds Total Questions.";
      } else {
        statusEl.textContent = "";
      }
    }

    function handleInput() {
      state.total = sanitizeCount(totalField.input.value, 0);
      state.correct = sanitizeCount(correctField.input.value, 0);
      state.wrong = sanitizeCount(wrongField.input.value, 0);
      saveState(state);
      updateUI();
    }

    totalField.input.addEventListener("input", handleInput);
    correctField.input.addEventListener("input", handleInput);
    wrongField.input.addEventListener("input", handleInput);

    copyBtn.addEventListener("click", function () {
      var metrics = computeMetrics(state);
      var summary =
        "Quick Net Score Estimator — Total: " +
        state.total +
        ", Correct: " +
        state.correct +
        ", Wrong: " +
        state.wrong +
        ", Blank: " +
        metrics.blank +
        ", Net Score: " +
        metrics.net +
        ", Accuracy: " +
        metrics.accuracy;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(
          function () {
            updateUI("Result copied to clipboard.");
          },
          function () {
            updateUI("Unable to copy to clipboard.");
          }
        );
      } else {
        updateUI("Clipboard is not available in this browser.");
      }
    });

    resetBtn.addEventListener("click", function () {
      state = { total: DEFAULTS.total, correct: DEFAULTS.correct, wrong: DEFAULTS.wrong };
      totalField.input.value = String(state.total);
      correctField.input.value = String(state.correct);
      wrongField.input.value = String(state.wrong);
      saveState(state);
      updateUI("Estimator reset to default values.");
    });

    updateUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
