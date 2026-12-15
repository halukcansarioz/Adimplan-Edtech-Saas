/**
 * Score History & Target Gap Tracker for puan-hesapla.html
 * Stores exam score history in localStorage (adimplan_score_history),
 * computes Points Remaining against a user-defined Target Score,
 * and exports saved records as CSV.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_score_history";
  var TARGET_KEY = "adimplan_score_target";
  var CARD_ID = "ap-score-history-tracker";

  var EXAM_TYPES = [
    { value: "TYT", label: "YKS - TYT", panel: "yks", scoreIndex: 0, max: 560 },
    { value: "AYT SAY", label: "YKS - AYT SAY", panel: "yks", scoreIndex: 1, max: 560 },
    { value: "AYT EA", label: "YKS - AYT EA", panel: "yks", scoreIndex: 2, max: 560 },
    { value: "AYT SOZ", label: "YKS - AYT SOZ", panel: "yks", scoreIndex: 3, max: 560 },
    { value: "LGS", label: "LGS (500 Scale)", panel: "lgs", scoreIndex: 0, max: 500 }
  ];

  function createEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function injectStyles() {
    if (document.getElementById("ap-sht-styles")) return;
    var style = document.createElement("style");
    style.id = "ap-sht-styles";
    style.textContent = [
      "#" + CARD_ID + ", #" + CARD_ID + " *, #" + CARD_ID + " *::before, #" + CARD_ID + " *::after {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      "#" + CARD_ID + " {",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e2e8f0);",
      "  border-radius: var(--ap-radius-lg, 16px);",
      "  padding: 20px;",
      "  margin-top: 20px;",
      "  margin-bottom: 18px;",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.04));",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "  overflow: hidden;",
      "}",
      ".ap-sht-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  margin-bottom: 16px;",
      "}",
      ".ap-sht-title {",
      "  margin: 0;",
      "  font-size: 18px;",
      "  font-weight: 800;",
      "  color: var(--ap-ink, #0f172a);",
      "}",
      ".ap-sht-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 13px;",
      "  color: var(--ap-muted, #475569);",
      "}",
      ".ap-sht-gap-banner {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));",
      "  gap: 12px;",
      "  padding: 14px;",
      "  border-radius: var(--ap-radius-md, 12px);",
      "  background: var(--ap-surface-2, #f8fafc);",
      "  border: 1px solid var(--ap-border, #e2e8f0);",
      "  margin-bottom: 16px;",
      "}",
      ".ap-sht-stat {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 4px;",
      "  min-width: 0;",
      "}",
      ".ap-sht-stat-label {",
      "  font-size: 12px;",
      "  font-weight: 700;",
      "  color: var(--ap-muted, #475569);",
      "  text-transform: uppercase;",
      "  letter-spacing: 0.03em;",
      "}",
      ".ap-sht-stat-value {",
      "  font-size: 20px;",
      "  font-weight: 800;",
      "  color: var(--ap-ink, #0f172a);",
      "  font-variant-numeric: tabular-nums;",
      "}",
      ".ap-sht-stat-value.is-remaining {",
      "  color: #92400e;",
      "}",
      ".ap-sht-stat-value.is-reached {",
      "  color: #065f46;",
      "}",
      "html.dark .ap-sht-stat-value.is-remaining, body.dark .ap-sht-stat-value.is-remaining {",
      "  color: #fbbf24;",
      "}",
      "html.dark .ap-sht-stat-value.is-reached, body.dark .ap-sht-stat-value.is-reached {",
      "  color: #34d399;",
      "}",
      ".ap-sht-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-sht-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      ".ap-sht-label {",
      "  font-size: 13px;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1e293b);",
      "}",
      ".ap-sht-input, .ap-sht-select {",
      "  width: 100%;",
      "  min-width: 0;",
      "  padding: 9px 11px;",
      "  border-radius: var(--ap-radius-sm, 8px);",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #0f172a);",
      "  font-size: 14px;",
      "  font-weight: 600;",
      "}",
      ".ap-sht-input:focus, .ap-sht-select:focus {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 1px;",
      "}",
      ".ap-sht-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  align-items: center;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-sht-btn {",
      "  cursor: pointer;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  padding: 9px 14px;",
      "  font-size: 13px;",
      "  font-weight: 700;",
      "  border: 1px solid var(--ap-border, #cbd5e1);",
      "  background: var(--ap-surface-2, #f8fafc);",
      "  color: var(--ap-ink, #1e293b);",
      "  transition: background-color 0.15s ease, border-color 0.15s ease;",
      "}",
      ".ap-sht-btn:hover {",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".ap-sht-btn-primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".ap-sht-btn-primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "  border-color: var(--ap-brand-hover, #065f46);",
      "}",
      ".ap-sht-btn-danger {",
      "  color: #b91c1c;",
      "  background: var(--ap-surface, #ffffff);",
      "  border-color: var(--ap-border, #cbd5e1);",
      "  padding: 5px 10px;",
      "  font-size: 12px;",
      "}",
      "html.dark .ap-sht-btn-danger, body.dark .ap-sht-btn-danger {",
      "  color: #fca5a5;",
      "  background: var(--ap-surface-2, #1e293b);",
      "}",
      ".ap-sht-status {",
      "  min-height: 20px;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, #475569);",
      "  margin-bottom: 10px;",
      "}",
      ".ap-sht-table-wrap {",
      "  width: 100%;",
      "  overflow-x: auto;",
      "  border: 1px solid var(--ap-border, #e2e8f0);",
      "  border-radius: var(--ap-radius-md, 12px);",
      "}",
      ".ap-sht-table {",
      "  width: 100%;",
      "  border-collapse: collapse;",
      "  font-size: 13px;",
      "  text-align: left;",
      "}",
      ".ap-sht-table th, .ap-sht-table td {",
      "  padding: 10px 12px;",
      "  border-bottom: 1px solid var(--ap-border, #e2e8f0);",
      "  color: var(--ap-ink, #1f2937);",
      "  white-space: nowrap;",
      "}",
      ".ap-sht-table th {",
      "  background: var(--ap-surface-2, #f8fafc);",
      "  color: var(--ap-muted, #475569);",
      "  font-weight: 700;",
      "  font-size: 12px;",
      "  text-transform: uppercase;",
      "  letter-spacing: 0.03em;",
      "}",
      ".ap-sht-table tr:last-child td {",
      "  border-bottom: none;",
      "}",
      ".ap-sht-empty {",
      "  padding: 18px;",
      "  text-align: center;",
      "  font-size: 13px;",
      "  color: var(--ap-muted, #475569);",
      "}",
      "@media (max-width: 520px) {",
      "  #" + CARD_ID + " {",
      "    padding: 14px;",
      "  }",
      "  .ap-sht-grid, .ap-sht-gap-banner {",
      "    grid-template-columns: 1fr;",
      "  }",
      "  .ap-sht-actions .ap-sht-btn {",
      "    width: 100%;",
      "    text-align: center;",
      "  }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadTargetScore() {
    try {
      var raw = localStorage.getItem(TARGET_KEY);
      var num = parseFloat(raw);
      return isFinite(num) && num >= 0 ? num : 450;
    } catch (e) {
      return 450;
    }
  }

  function saveTargetScore(val) {
    try {
      localStorage.setItem(TARGET_KEY, String(val));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function getExamMeta(examValue) {
    for (var i = 0; i < EXAM_TYPES.length; i++) {
      if (EXAM_TYPES[i].value === examValue) return EXAM_TYPES[i];
    }
    return EXAM_TYPES[0];
  }

  function readCalculatedScore(examValue) {
    var meta = getExamMeta(examValue);
    var panelId = meta.panel === "lgs" ? "panel-lgs" : "panel-yks";
    var panel = document.getElementById(panelId);
    if (!panel) return null;
    var vals = panel.querySelectorAll(".ap-score-val");
    var targetNode = vals[meta.scoreIndex];
    if (!targetNode) return null;
    var parsed = parseFloat(targetNode.textContent);
    return isFinite(parsed) ? parsed : null;
  }

  function detectActiveExamDefault() {
    var lgsPanel = document.getElementById("panel-lgs");
    if (lgsPanel && !lgsPanel.classList.contains("ap-hidden")) {
      return "LGS";
    }
    return "TYT";
  }

  function formatCsvCell(value) {
    var str = String(value === undefined || value === null ? "" : value);
    if (/^[=+\-@]/.test(str)) {
      str = "'" + str;
    }
    return '"' + str.replace(/"/g, '""') + '"';
  }

  function formatDateDisplay(isoString) {
    try {
      var d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit"
      });
    } catch (e) {
      return isoString;
    }
  }

  function mountTracker() {
    if (document.getElementById(CARD_ID)) return;
    var mainEl = document.querySelector("main.ap-main") || document.querySelector("main") || document.body;
    if (!mainEl) return;

    injectStyles();

    var history = loadHistory();
    var targetScore = loadTargetScore();

    var card = createEl("section", "ap-card");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "ap-sht-heading");

    var header = createEl("div", "ap-sht-header");
    var titleWrap = createEl("div");
    var heading = createEl("h2", "ap-sht-title", "Score History & Target Gap");
    heading.id = "ap-sht-heading";
    var subtitle = createEl(
      "p",
      "ap-sht-subtitle",
      "Track mock exam scores locally, measure points remaining to your target, and export CSV."
    );
    titleWrap.appendChild(heading);
    titleWrap.appendChild(subtitle);
    header.appendChild(titleWrap);
    card.appendChild(header);

    // Target gap summary banner
    var banner = createEl("div", "ap-sht-gap-banner");

    var statCurrent = createEl("div", "ap-sht-stat");
    statCurrent.appendChild(createEl("span", "ap-sht-stat-label", "Latest / Current Score"));
    var statCurrentVal = createEl("span", "ap-sht-stat-value", "--");
    statCurrent.appendChild(statCurrentVal);

    var statTarget = createEl("div", "ap-sht-stat");
    statTarget.appendChild(createEl("span", "ap-sht-stat-label", "Target Score"));
    var statTargetVal = createEl("span", "ap-sht-stat-value", targetScore.toFixed(2));
    statTarget.appendChild(statTargetVal);

    var statRemaining = createEl("div", "ap-sht-stat");
    statRemaining.appendChild(createEl("span", "ap-sht-stat-label", "Points Remaining"));
    var statRemainingVal = createEl("span", "ap-sht-stat-value", "--");
    statRemaining.appendChild(statRemainingVal);

    banner.appendChild(statCurrent);
    banner.appendChild(statTarget);
    banner.appendChild(statRemaining);
    card.appendChild(banner);

    // Input controls
    var grid = createEl("div", "ap-sht-grid");

    // Exam type select
    var examField = createEl("div", "ap-sht-field");
    var examLabel = createEl("label", "ap-sht-label", "Exam Type");
    examLabel.setAttribute("for", "ap-sht-exam");
    var examSelect = createEl("select", "ap-sht-select");
    examSelect.id = "ap-sht-exam";
    EXAM_TYPES.forEach(function (item) {
      var opt = createEl("option", null, item.label);
      opt.value = item.value;
      examSelect.appendChild(opt);
    });
    examSelect.value = detectActiveExamDefault();
    examField.appendChild(examLabel);
    examField.appendChild(examSelect);

    // Score input
    var scoreField = createEl("div", "ap-sht-field");
    var scoreLabel = createEl("label", "ap-sht-label", "Score");
    scoreLabel.setAttribute("for", "ap-sht-score");
    var scoreInput = createEl("input", "ap-sht-input");
    scoreInput.id = "ap-sht-score";
    scoreInput.type = "number";
    scoreInput.step = "0.01";
    scoreInput.min = "0";
    scoreInput.max = "560";
    scoreInput.placeholder = "e.g. 412.50";
    scoreField.appendChild(scoreLabel);
    scoreField.appendChild(scoreInput);

    // Target score input
    var targetField = createEl("div", "ap-sht-field");
    var targetLabel = createEl("label", "ap-sht-label", "Target Score");
    targetLabel.setAttribute("for", "ap-sht-target");
    var targetInput = createEl("input", "ap-sht-input");
    targetInput.id = "ap-sht-target";
    targetInput.type = "number";
    targetInput.step = "0.01";
    targetInput.min = "0";
    targetInput.max = "560";
    targetInput.value = String(targetScore);
    targetField.appendChild(targetLabel);
    targetField.appendChild(targetInput);

    // Note input
    var noteField = createEl("div", "ap-sht-field");
    var noteLabel = createEl("label", "ap-sht-label", "Note (Optional)");
    noteLabel.setAttribute("for", "ap-sht-note");
    var noteInput = createEl("input", "ap-sht-input");
    noteInput.id = "ap-sht-note";
    noteInput.type = "text";
    noteInput.maxLength = 80;
    noteInput.placeholder = "e.g. Mock Exam #4";
    noteField.appendChild(noteLabel);
    noteField.appendChild(noteInput);

    grid.appendChild(examField);
    grid.appendChild(scoreField);
    grid.appendChild(targetField);
    grid.appendChild(noteField);
    card.appendChild(grid);

    // Action buttons
    var actions = createEl("div", "ap-sht-actions");
    var useCurrentBtn = createEl("button", "ap-sht-btn", "Use Calculated Score");
    useCurrentBtn.type = "button";

    var saveBtn = createEl("button", "ap-sht-btn ap-sht-btn-primary", "Save Score");
    saveBtn.type = "button";

    var exportBtn = createEl("button", "ap-sht-btn", "Export CSV");
    exportBtn.type = "button";

    var clearBtn = createEl("button", "ap-sht-btn", "Clear History");
    clearBtn.type = "button";

    actions.appendChild(useCurrentBtn);
    actions.appendChild(saveBtn);
    actions.appendChild(exportBtn);
    actions.appendChild(clearBtn);
    card.appendChild(actions);

    var statusEl = createEl("div", "ap-sht-status", "");
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    card.appendChild(statusEl);

    // History table container
    var tableWrap = createEl("div", "ap-sht-table-wrap");
    card.appendChild(tableWrap);

    function setStatus(msg) {
      statusEl.textContent = msg;
    }

    function getReferenceScore() {
      var typed = parseFloat(scoreInput.value);
      if (isFinite(typed) && typed >= 0) {
        return typed;
      }
      if (history.length > 0 && isFinite(history[0].score)) {
        return history[0].score;
      }
      var calc = readCalculatedScore(examSelect.value);
      return calc !== null ? calc : 0;
    }

    function updateTargetGap() {
      var tVal = parseFloat(targetInput.value);
      if (!isFinite(tVal) || tVal < 0) {
        tVal = 0;
      }
      targetScore = tVal;
      saveTargetScore(targetScore);

      var refScore = getReferenceScore();
      var remaining = targetScore - refScore;

      statCurrentVal.textContent = refScore.toFixed(2);
      statTargetVal.textContent = targetScore.toFixed(2);

      statRemainingVal.classList.remove("is-remaining", "is-reached");
      if (remaining > 0) {
        statRemainingVal.textContent = remaining.toFixed(2) + " pts";
        statRemainingVal.classList.add("is-remaining");
      } else {
        statRemainingVal.textContent = "0.00 pts (Target Reached)";
        statRemainingVal.classList.add("is-reached");
      }
    }

    function renderTable() {
      while (tableWrap.firstChild) {
        tableWrap.removeChild(tableWrap.firstChild);
      }

      if (history.length === 0) {
        tableWrap.appendChild(
          createEl(
            "div",
            "ap-sht-empty",
            "No saved scores yet. Use the calculator or enter a score above to start tracking."
          )
        );
        return;
      }

      var table = createEl("table", "ap-sht-table");
      var thead = createEl("thead");
      var headRow = createEl("tr");
      ["Date", "Exam", "Score", "Target", "Points Remaining", "Note", "Action"].forEach(function (col) {
        headRow.appendChild(createEl("th", null, col));
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      var tbody = createEl("tbody");
      history.forEach(function (entry, index) {
        var tr = createEl("tr");
        var entryTarget = isFinite(entry.target) ? entry.target : targetScore;
        var gap = Math.max(0, entryTarget - entry.score);

        tr.appendChild(createEl("td", null, formatDateDisplay(entry.date)));
        tr.appendChild(createEl("td", null, entry.examType));
        tr.appendChild(createEl("td", null, Number(entry.score).toFixed(2)));
        tr.appendChild(createEl("td", null, Number(entryTarget).toFixed(2)));
        tr.appendChild(createEl("td", null, gap > 0 ? gap.toFixed(2) + " pts" : "0.00 pts"));
        tr.appendChild(createEl("td", null, entry.note || "-"));

        var actionTd = createEl("td");
        var delBtn = createEl("button", "ap-sht-btn ap-sht-btn-danger", "Delete");
        delBtn.type = "button";
        delBtn.addEventListener("click", function () {
          history.splice(index, 1);
          saveHistory(history);
          renderTable();
          updateTargetGap();
          setStatus("Score entry deleted.");
        });
        actionTd.appendChild(delBtn);
        tr.appendChild(actionTd);

        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableWrap.appendChild(table);
    }

    useCurrentBtn.addEventListener("click", function () {
      var activeExam = examSelect.value;
      var calc = readCalculatedScore(activeExam);
      if (calc === null) {
        setStatus("Could not read calculated score for " + activeExam + ".");
        return;
      }
      scoreInput.value = calc.toFixed(2);
      updateTargetGap();
      setStatus("Loaded calculated " + activeExam + " score: " + calc.toFixed(2));
    });

    saveBtn.addEventListener("click", function () {
      var examType = examSelect.value;
      var rawScore = scoreInput.value.trim();
      var scoreVal = rawScore === "" ? readCalculatedScore(examType) : parseFloat(rawScore);

      if (scoreVal === null || !isFinite(scoreVal) || scoreVal < 0 || scoreVal > 600) {
        setStatus("Please enter a valid score between 0 and 600.");
        return;
      }

      var entry = {
        id: String(Date.now()),
        date: new Date().toISOString(),
        examType: examType,
        score: Number(scoreVal.toFixed(2)),
        target: Number(targetScore.toFixed(2)),
        note: noteInput.value.trim()
      };

      history.unshift(entry);
      if (saveHistory(history)) {
        noteInput.value = "";
        scoreInput.value = entry.score.toFixed(2);
        renderTable();
        updateTargetGap();
        setStatus("Saved " + entry.examType + " score (" + entry.score.toFixed(2) + ") to history.");
      } else {
        setStatus("Unable to save score to localStorage.");
      }
    });

    exportBtn.addEventListener("click", function () {
      if (history.length === 0) {
        setStatus("No history available to export.");
        return;
      }

      var rows = [
        ["Date", "Exam Type", "Score", "Target Score", "Points Remaining", "Note"]
      ];
      history.forEach(function (entry) {
        var entryTarget = isFinite(entry.target) ? entry.target : targetScore;
        var gap = Math.max(0, entryTarget - entry.score);
        rows.push([
          entry.date,
          entry.examType,
          Number(entry.score).toFixed(2),
          Number(entryTarget).toFixed(2),
          gap.toFixed(2),
          entry.note || ""
        ]);
      });

      var csvContent = rows
        .map(function (row) {
          return row.map(formatCsvCell).join(",");
        })
        .join("\r\n");

      var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "adimplan-score-history.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatus("Exported " + history.length + " score record(s) to CSV.");
    });

    clearBtn.addEventListener("click", function () {
      if (history.length === 0) {
        setStatus("History is already empty.");
        return;
      }
      history = [];
      saveHistory(history);
      renderTable();
      updateTargetGap();
      setStatus("Score history cleared.");
    });

    targetInput.addEventListener("input", updateTargetGap);
    scoreInput.addEventListener("input", updateTargetGap);
    examSelect.addEventListener("change", updateTargetGap);

    mainEl.appendChild(card);
    renderTable();
    updateTargetGap();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountTracker);
  } else {
    mountTracker();
  }
})();
