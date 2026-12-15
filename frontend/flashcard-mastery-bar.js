(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_flashcard_mastery";
  var SECTION_ID = "fc-mastery-bar-section";
  var STYLE_ID = "fc-mastery-bar-styles";

  var SUBJECTS = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Literature",
    "History",
  ];

  function createDefaultState() {
    var decks = {};
    for (var i = 0; i < SUBJECTS.length; i++) {
      decks[SUBJECTS[i]] = { mastered: 0, total: 20 };
    }
    return {
      selectedSubject: SUBJECTS[0],
      decks: decks,
    };
  }

  function sanitizeCount(value, fallback) {
    var num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return fallback;
    return num;
  }

  function loadState() {
    var defaults = createDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaults;

      var selected =
        SUBJECTS.indexOf(parsed.selectedSubject) !== -1
          ? parsed.selectedSubject
          : SUBJECTS[0];
      var decks = {};
      for (var i = 0; i < SUBJECTS.length; i++) {
        var subject = SUBJECTS[i];
        var savedDeck =
          parsed.decks && parsed.decks[subject] ? parsed.decks[subject] : {};
        var total = sanitizeCount(savedDeck.total, 20);
        var mastered = sanitizeCount(savedDeck.mastered, 0);
        if (mastered > total) mastered = total;
        decks[subject] = { mastered: mastered, total: total };
      }
      return { selectedSubject: selected, decks: decks };
    } catch (_err) {
      return defaults;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota or private-mode errors
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + SECTION_ID + " {",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "  margin: 16px auto 0;",
      "  padding: 20px;",
      "  background: var(--fc-surface, var(--surface, #ffffff));",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "  border: 1px solid var(--fc-border, var(--border, #e2dfd7));",
      "  border-radius: var(--fc-radius, 16px);",
      "  box-shadow: var(--fc-shadow, 0 10px 30px rgba(13, 122, 95, 0.08));",
      "}",
      "#" + SECTION_ID + " *, #" + SECTION_ID + " *::before, #" + SECTION_ID + " *::after {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".fc-mastery-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 14px;",
      "}",
      ".fc-mastery-title {",
      "  margin: 0;",
      "  font-size: 1.05rem;",
      "  font-weight: 700;",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "}",
      ".fc-mastery-copy-btn {",
      "  padding: 8px 14px;",
      "  border-radius: 10px;",
      "  border: 1px solid var(--fc-emerald-dark, #095c47);",
      "  background: var(--fc-emerald, #0d7a5f);",
      "  color: #ffffff;",
      "  font-weight: 600;",
      "  font-size: 0.9rem;",
      "  cursor: pointer;",
      "}",
      ".fc-mastery-copy-btn:hover,",
      ".fc-mastery-copy-btn:focus-visible {",
      "  background: var(--fc-emerald-dark, #095c47);",
      "  outline: 2px solid var(--fc-emerald-dark, #095c47);",
      "  outline-offset: 2px;",
      "}",
      ".fc-mastery-controls {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      ".fc-mastery-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      ".fc-mastery-label {",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  color: var(--fc-muted, var(--muted, #4b5561));",
      "}",
      ".fc-mastery-input {",
      "  width: 100%;",
      "  padding: 9px 12px;",
      "  border-radius: 10px;",
      "  border: 1px solid var(--fc-border, var(--border, #e2dfd7));",
      "  background: var(--fc-surface-soft, var(--surface-soft, #f3f1eb));",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "  font-size: 0.95rem;",
      "}",
      ".fc-mastery-progress-block {",
      "  padding: 14px;",
      "  border-radius: 12px;",
      "  background: var(--fc-surface-soft, var(--surface-soft, #f3f1eb));",
      "  border: 1px solid var(--fc-border, var(--border, #e2dfd7));",
      "}",
      ".fc-mastery-score-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 8px;",
      "  font-weight: 700;",
      "  font-size: 0.95rem;",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "}",
      ".fc-mastery-track {",
      "  width: 100%;",
      "  height: 12px;",
      "  border-radius: 999px;",
      "  background: var(--fc-border, var(--border, #e2dfd7));",
      "  overflow: hidden;",
      "}",
      ".fc-mastery-fill {",
      "  height: 100%;",
      "  width: 0%;",
      "  border-radius: 999px;",
      "  background: var(--fc-emerald, #0d7a5f);",
      "  transition: width 0.25s ease;",
      "}",
      ".fc-mastery-meta {",
      "  margin: 8px 0 0;",
      "  font-size: 0.85rem;",
      "  color: var(--fc-muted, var(--muted, #4b5561));",
      "}",
      ".fc-mastery-status {",
      "  margin: 10px 0 0;",
      "  min-height: 1.2em;",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  color: var(--fc-emerald-dark, #095c47);",
      "}",
    ].join("\n");
    document.head.appendChild(style);
  }

  function computeSummary(state) {
    var totalMastered = 0;
    var totalCards = 0;
    for (var i = 0; i < SUBJECTS.length; i++) {
      var deck = state.decks[SUBJECTS[i]];
      totalMastered += deck.mastered;
      totalCards += deck.total;
    }
    var overallPct =
      totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0;
    var currentDeck = state.decks[state.selectedSubject];
    var subjectPct =
      currentDeck.total > 0
        ? Math.round((currentDeck.mastered / currentDeck.total) * 100)
        : 0;

    return {
      totalMastered: totalMastered,
      totalCards: totalCards,
      overallPct: overallPct,
      subjectPct: subjectPct,
    };
  }

  function buildReport(state, summary) {
    var lines = [
      "Adimplan Deck Mastery Report",
      "Overall Mastery Score: " +
        summary.overallPct +
        "% (" +
        summary.totalMastered +
        "/" +
        summary.totalCards +
        " cards)",
      "",
      "Subject Breakdown:",
    ];
    for (var i = 0; i < SUBJECTS.length; i++) {
      var subject = SUBJECTS[i];
      var deck = state.decks[subject];
      var pct = deck.total > 0 ? Math.round((deck.mastered / deck.total) * 100) : 0;
      lines.push(
        "- " + subject + ": " + deck.mastered + "/" + deck.total + " (" + pct + "%)"
      );
    }
    return lines.join("\n");
  }

  function init() {
    if (document.getElementById(SECTION_ID)) return;
    injectStyles();

    var state = loadState();

    var section = document.createElement("section");
    section.id = SECTION_ID;
    section.className = "fc-panel";
    section.setAttribute("aria-labelledby", "fc-mastery-bar-title");

    var header = document.createElement("div");
    header.className = "fc-mastery-header";

    var title = document.createElement("h2");
    title.id = "fc-mastery-bar-title";
    title.className = "fc-mastery-title";
    title.textContent = "Deck Mastery Progress";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "fc-mastery-copy-btn";
    copyBtn.textContent = "Copy Mastery Report";

    header.appendChild(title);
    header.appendChild(copyBtn);

    var controls = document.createElement("div");
    controls.className = "fc-mastery-controls";

    var subjectField = document.createElement("div");
    subjectField.className = "fc-mastery-field";
    var subjectLabel = document.createElement("label");
    subjectLabel.className = "fc-mastery-label";
    subjectLabel.setAttribute("for", "fc-mastery-subject");
    subjectLabel.textContent = "Subject / Deck";
    var subjectSelect = document.createElement("select");
    subjectSelect.id = "fc-mastery-subject";
    subjectSelect.className = "fc-mastery-input";
    for (var i = 0; i < SUBJECTS.length; i++) {
      var opt = document.createElement("option");
      opt.value = SUBJECTS[i];
      opt.textContent = SUBJECTS[i];
      subjectSelect.appendChild(opt);
    }
    subjectField.appendChild(subjectLabel);
    subjectField.appendChild(subjectSelect);

    var masteredField = document.createElement("div");
    masteredField.className = "fc-mastery-field";
    var masteredLabel = document.createElement("label");
    masteredLabel.className = "fc-mastery-label";
    masteredLabel.setAttribute("for", "fc-mastery-count");
    masteredLabel.textContent = "Mastered";
    var masteredInput = document.createElement("input");
    masteredInput.id = "fc-mastery-count";
    masteredInput.type = "number";
    masteredInput.min = "0";
    masteredInput.step = "1";
    masteredInput.className = "fc-mastery-input";
    masteredField.appendChild(masteredLabel);
    masteredField.appendChild(masteredInput);

    var totalField = document.createElement("div");
    totalField.className = "fc-mastery-field";
    var totalLabel = document.createElement("label");
    totalLabel.className = "fc-mastery-label";
    totalLabel.setAttribute("for", "fc-mastery-total");
    totalLabel.textContent = "Total Cards";
    var totalInput = document.createElement("input");
    totalInput.id = "fc-mastery-total";
    totalInput.type = "number";
    totalInput.min = "0";
    totalInput.step = "1";
    totalInput.className = "fc-mastery-input";
    totalField.appendChild(totalLabel);
    totalField.appendChild(totalInput);

    controls.appendChild(subjectField);
    controls.appendChild(masteredField);
    controls.appendChild(totalField);

    var progressBlock = document.createElement("div");
    progressBlock.className = "fc-mastery-progress-block";

    var scoreRow = document.createElement("div");
    scoreRow.className = "fc-mastery-score-row";

    var scoreLabel = document.createElement("span");
    scoreLabel.id = "fc-mastery-score-label";
    scoreLabel.textContent = "Mastery Score";

    var scoreValue = document.createElement("span");
    scoreValue.id = "fc-mastery-score-value";

    scoreRow.appendChild(scoreLabel);
    scoreRow.appendChild(scoreValue);

    var track = document.createElement("div");
    track.className = "fc-mastery-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-labelledby", "fc-mastery-score-label");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", "0");

    var fill = document.createElement("div");
    fill.className = "fc-mastery-fill";
    track.appendChild(fill);

    var metaEl = document.createElement("p");
    metaEl.className = "fc-mastery-meta";

    progressBlock.appendChild(scoreRow);
    progressBlock.appendChild(track);
    progressBlock.appendChild(metaEl);

    var statusEl = document.createElement("p");
    statusEl.className = "fc-mastery-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    function render(statusMessage) {
      var currentDeck = state.decks[state.selectedSubject];
      subjectSelect.value = state.selectedSubject;
      masteredInput.value = String(currentDeck.mastered);
      masteredInput.max = String(currentDeck.total);
      totalInput.value = String(currentDeck.total);

      var summary = computeSummary(state);
      scoreValue.textContent = summary.overallPct + "%";
      track.setAttribute("aria-valuenow", String(summary.overallPct));
      fill.style.width = summary.overallPct + "%";

      metaEl.textContent =
        state.selectedSubject +
        ": " +
        currentDeck.mastered +
        " / " +
        currentDeck.total +
        " mastered (" +
        summary.subjectPct +
        "%) | All decks: " +
        summary.totalMastered +
        " / " +
        summary.totalCards;

      if (typeof statusMessage === "string") {
        statusEl.textContent = statusMessage;
      }
    }

    subjectSelect.addEventListener("change", function () {
      state.selectedSubject = subjectSelect.value;
      saveState(state);
      render("Selected " + state.selectedSubject + " deck.");
    });

    function handleCountsChange() {
      var deck = state.decks[state.selectedSubject];
      var nextTotal = sanitizeCount(totalInput.value, deck.total);
      var nextMastered = sanitizeCount(masteredInput.value, deck.mastered);
      if (nextMastered > nextTotal) {
        nextMastered = nextTotal;
      }
      deck.total = nextTotal;
      deck.mastered = nextMastered;
      saveState(state);
      render("Updated " + state.selectedSubject + " deck progress.");
    }

    masteredInput.addEventListener("input", handleCountsChange);
    totalInput.addEventListener("input", handleCountsChange);

    copyBtn.addEventListener("click", function () {
      var summary = computeSummary(state);
      var report = buildReport(state, summary);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(report)
          .then(function () {
            render("Mastery report copied to clipboard.");
          })
          .catch(function () {
            render("Unable to copy report to clipboard.");
          });
      } else {
        render("Clipboard API is not available in this browser.");
      }
    });

    section.appendChild(header);
    section.appendChild(controls);
    section.appendChild(progressBlock);
    section.appendChild(statusEl);

    var mainEl = document.querySelector("main") || document.body;
    mainEl.appendChild(section);
    render("");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
