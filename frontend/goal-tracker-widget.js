(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_goal_target";
  var SUBJECTS = [
    { key: "matematik", label: "Matematik" },
    { key: "turkce", label: "Türkçe" },
    { key: "fen", label: "Fen Bilimleri" },
    { key: "sosyal", label: "Sosyal Bilimler" }
  ];

  function getDefaultState() {
    return {
      examName: "",
      targetNet: 90,
      currentNet: 60,
      subjects: {
        matematik: 0,
        turkce: 0,
        fen: 0,
        sosyal: 0
      }
    };
  }

  function clamp(val, min, max) {
    var num = Number(val);
    if (!Number.isFinite(num)) return min;
    return Math.min(max, Math.max(min, num));
  }

  function loadState() {
    var def = getDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return def;
      var subjects = {};
      SUBJECTS.forEach(function (s) {
        var v = parsed.subjects && parsed.subjects[s.key];
        subjects[s.key] = clamp(v !== undefined ? v : def.subjects[s.key], 0, 100);
      });
      return {
        examName: typeof parsed.examName === "string" ? parsed.examName : def.examName,
        targetNet: clamp(parsed.targetNet !== undefined ? parsed.targetNet : def.targetNet, 0, 500),
        currentNet: clamp(parsed.currentNet !== undefined ? parsed.currentNet : def.currentNet, 0, 500),
        subjects: subjects
      };
    } catch (e) {
      return def;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function formatNet(n) {
    var rounded = Math.round(n * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, "");
  }

  function injectStyles() {
    if (document.getElementById("apGoalTrackerStyles")) return;
    var style = document.createElement("style");
    style.id = "apGoalTrackerStyles";
    style.textContent = [
      ".ap-gt-card {",
      "  box-sizing: border-box;",
      "  width: 100%;",
      "  max-width: 100%;",
      "  overflow-x: hidden;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));",
      "  padding: 20px;",
      "  margin: 20px auto;",
      "  font-family: inherit;",
      "}",
      ".ap-gt-card *, .ap-gt-card *::before, .ap-gt-card *::after { box-sizing: border-box; }",
      ".ap-gt-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; }",
      ".ap-gt-title { margin: 0; font-size: 1.15rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-gt-badge { font-size: 0.85rem; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: var(--ap-brand-soft, #ecfdf5); color: var(--ap-brand, #0d7a5f); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
      ".ap-gt-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 16px; }",
      ".ap-gt-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }",
      ".ap-gt-label { font-size: 0.85rem; font-weight: 600; color: var(--ap-muted, #6b7280); }",
      ".ap-gt-input { width: 100%; min-width: 0; padding: 9px 12px; font-size: 0.95rem; color: var(--ap-ink, #1f2937); background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-sm, 9px); }",
      ".ap-gt-input:focus { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 1px; }",
      ".ap-gt-summary { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 14px; margin-bottom: 18px; }",
      ".ap-gt-summary-top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 8px; }",
      ".ap-gt-remaining-label { font-size: 0.9rem; font-weight: 600; color: #475569; }",
      ".ap-gt-remaining-val { font-size: 1.1rem; font-weight: 700; color: var(--ap-brand, #0d7a5f); }",
      ".ap-gt-bar-track { width: 100%; height: 12px; background: var(--ap-border, #e7e5e4); border-radius: 999px; overflow: hidden; }",
      ".ap-gt-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--ap-brand, #0d7a5f), var(--ap-accent, #0891b2)); border-radius: 999px; transition: width 0.2s ease; }",
      ".ap-gt-pct-text, #apGtPctText { margin-top: 6px; font-size: 0.82rem; color: #1d4ed8; text-align: right; }",
      ".ap-gt-subjects-title { margin: 0 0 10px 0; font-size: 0.98rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-gt-subjects { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }",
      ".ap-gt-subj { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 12px; min-width: 0; }",
      ".ap-gt-subj-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }",
      ".ap-gt-subj-name { font-size: 0.92rem; font-weight: 600; color: var(--ap-ink, #1f2937); }",
      ".ap-gt-subj-pct { font-size: 0.88rem; font-weight: 700; color: var(--ap-brand, #0d7a5f); }",
      ".ap-gt-subj-controls { display: flex; align-items: center; gap: 8px; min-width: 0; }",
      ".ap-gt-btn { flex: 0 0 auto; width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; font-size: 1rem; font-weight: 700; color: var(--ap-ink, #1f2937); background: var(--ap-surface, #ffffff); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-sm, 9px); cursor: pointer; }",
      ".ap-gt-btn:hover { border-color: var(--ap-brand, #0d7a5f); color: var(--ap-brand, #0d7a5f); }",
      ".ap-gt-btn:focus-visible { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 2px; }",
      ".ap-gt-slider { flex: 1 1 auto; min-width: 0; width: 100%; accent-color: var(--ap-brand, #0d7a5f); cursor: pointer; }",
      "@media (max-width: 640px) { .ap-gt-card { padding: 14px; } .ap-gt-grid, .ap-gt-subjects { grid-template-columns: 1fr; } }",
      "@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) .ap-gt-remaining-label { color: #cbd5e1; } :root:not([data-theme='light']) .ap-gt-pct-text, :root:not([data-theme='light']) #apGtPctText { color: #93c5fd; } }",
      "[data-theme='dark'] .ap-gt-remaining-label, .dark .ap-gt-remaining-label, .dark-theme .ap-gt-remaining-label { color: #cbd5e1; }",
      "[data-theme='dark'] .ap-gt-pct-text, [data-theme='dark'] #apGtPctText, .dark .ap-gt-pct-text, .dark #apGtPctText, .dark-theme .ap-gt-pct-text, .dark-theme #apGtPctText { color: #93c5fd; }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function mountWidget() {
    if (document.getElementById("apGoalTrackerCard")) return;
    var container =
      document.getElementById("goalTrackerMount") ||
      document.querySelector("main") ||
      document.querySelector(".main-content, .container, .page-wrap") ||
      document.body;
    if (!container) return;

    injectStyles();
    var state = loadState();

    var section = document.createElement("section");
    section.id = "apGoalTrackerCard";
    section.className = "ap-gt-card";
    section.setAttribute("aria-labelledby", "apGtTitle");

    section.innerHTML = [
      '<div class="ap-gt-header">',
      '  <h2 id="apGtTitle" class="ap-gt-title">Hedef Net &amp; Ders İlerleme Takibi</h2>',
      '  <span id="apGtExamBadge" class="ap-gt-badge"></span>',
      '</div>',
      '<div class="ap-gt-grid">',
      '  <div class="ap-gt-field">',
      '    <label class="ap-gt-label" for="apGtExamInput">Hedef Sınav / Bölüm</label>',
      '    <input id="apGtExamInput" class="ap-gt-input" type="text" placeholder="Örn: YKS Sayısal / Bilgisayar Müh." maxlength="80" />',
      '  </div>',
      '  <div class="ap-gt-field">',
      '    <label class="ap-gt-label" for="apGtTargetInput">Hedef Net</label>',
      '    <input id="apGtTargetInput" class="ap-gt-input" type="number" min="0" max="500" step="0.25" />',
      '  </div>',
      '  <div class="ap-gt-field">',
      '    <label class="ap-gt-label" for="apGtCurrentInput">Güncel / Son Deneme Neti</label>',
      '    <input id="apGtCurrentInput" class="ap-gt-input" type="number" min="0" max="500" step="0.25" />',
      '  </div>',
      '</div>',
      '<div class="ap-gt-summary">',
      '  <div class="ap-gt-summary-top">',
      '    <span class="ap-gt-remaining-label">Hedefe Kalan Net</span>',
      '    <span id="apGtRemainingVal" class="ap-gt-remaining-val"></span>',
      '  </div>',
      '  <div id="apGtProgressBar" class="ap-gt-bar-track" role="progressbar" aria-label="Hedef net ilerleme durumu" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">',
      '    <div id="apGtProgressFill" class="ap-gt-bar-fill"></div>',
      '  </div>',
      '  <div id="apGtPctText" class="ap-gt-pct-text"></div>',
      '</div>',
      '<h3 class="ap-gt-subjects-title">Ders Bazlı Tamamlanan Konular</h3>',
      '<div id="apGtSubjects" class="ap-gt-subjects"></div>'
    ].join("\n");

    container.appendChild(section);

    var examBadge = document.getElementById("apGtExamBadge");
    var examInput = document.getElementById("apGtExamInput");
    var targetInput = document.getElementById("apGtTargetInput");
    var currentInput = document.getElementById("apGtCurrentInput");
    var remainingVal = document.getElementById("apGtRemainingVal");
    var progressBar = document.getElementById("apGtProgressBar");
    var progressFill = document.getElementById("apGtProgressFill");
    var pctText = document.getElementById("apGtPctText");
    var subjectsWrap = document.getElementById("apGtSubjects");

    examInput.value = state.examName;
    targetInput.value = String(state.targetNet);
    currentInput.value = String(state.currentNet);

    function renderSummary() {
      var trimmed = state.examName.trim();
      examBadge.textContent = trimmed ? trimmed : "Hedef Belirlenmedi";

      var target = Math.max(0, Number(state.targetNet) || 0);
      var current = Math.max(0, Number(state.currentNet) || 0);
      var remaining = Math.max(0, target - current);
      var pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

      if (target > 0 && remaining === 0) {
        remainingVal.textContent = "0 Net (Hedefe Ulaşıldı)";
      } else {
        remainingVal.textContent = formatNet(remaining) + " Net";
      }

      progressBar.setAttribute("aria-valuenow", String(pct));
      progressFill.style.width = pct + "%";
      pctText.textContent = "%" + pct + " tamamlandı (" + formatNet(current) + " / " + formatNet(target) + " Net)";
    }

    SUBJECTS.forEach(function (subj) {
      var card = document.createElement("div");
      card.className = "ap-gt-subj";

      var head = document.createElement("div");
      head.className = "ap-gt-subj-head";

      var nameLabel = document.createElement("label");
      nameLabel.className = "ap-gt-subj-name";
      nameLabel.setAttribute("for", "apGtSlider-" + subj.key);
      nameLabel.textContent = subj.label;

      var pctSpan = document.createElement("span");
      pctSpan.className = "ap-gt-subj-pct";
      pctSpan.textContent = "%" + state.subjects[subj.key];

      head.appendChild(nameLabel);
      head.appendChild(pctSpan);

      var controls = document.createElement("div");
      controls.className = "ap-gt-subj-controls";

      var decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "ap-gt-btn";
      decBtn.textContent = "-";
      decBtn.setAttribute("aria-label", "- " + subj.label + " yüzdesini azalt");

      var slider = document.createElement("input");
      slider.type = "range";
      slider.id = "apGtSlider-" + subj.key;
      slider.className = "ap-gt-slider";
      slider.min = "0";
      slider.max = "100";
      slider.step = "1";
      slider.value = String(state.subjects[subj.key]);

      var incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "ap-gt-btn";
      incBtn.textContent = "+";
      incBtn.setAttribute("aria-label", "+ " + subj.label + " yüzdesini artır");

      controls.appendChild(decBtn);
      controls.appendChild(slider);
      controls.appendChild(incBtn);

      card.appendChild(head);
      card.appendChild(controls);
      subjectsWrap.appendChild(card);

      function updateSubject(nextVal) {
        var clamped = Math.round(clamp(nextVal, 0, 100));
        state.subjects[subj.key] = clamped;
        slider.value = String(clamped);
        pctSpan.textContent = "%" + clamped;
        saveState(state);
      }

      decBtn.addEventListener("click", function () {
        updateSubject(state.subjects[subj.key] - 5);
      });

      incBtn.addEventListener("click", function () {
        updateSubject(state.subjects[subj.key] + 5);
      });

      slider.addEventListener("input", function () {
        updateSubject(slider.value);
      });
    });

    examInput.addEventListener("input", function () {
      state.examName = examInput.value;
      saveState(state);
      renderSummary();
    });

    targetInput.addEventListener("input", function () {
      state.targetNet = clamp(targetInput.value, 0, 500);
      saveState(state);
      renderSummary();
    });

    currentInput.addEventListener("input", function () {
      state.currentNet = clamp(currentInput.value, 0, 500);
      saveState(state);
      renderSummary();
    });

    renderSummary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWidget);
  } else {
    mountWidget();
  }
})();
