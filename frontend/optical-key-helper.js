(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_optical_quick_key";
  var STYLE_ID = "optical-key-helper-styles";
  var CARD_ID = "opticalQuickKeyCard";
  var SAMPLE_ANSWER_KEY = "ABCDABCDAABBCCDDABCD";
  var SAMPLE_STUDENT_ANSWERS = "ABCDAB-DAAB.CCDDABCA";

  function normalizeSequence(value) {
    return String(value || "")
      .replace(/\s+/g, "")
      .toUpperCase();
  }

  function compareAnswers(answerKeyRaw, studentAnswersRaw) {
    var key = normalizeSequence(answerKeyRaw);
    var student = normalizeSequence(studentAnswersRaw);
    var correct = 0;
    var wrong = 0;
    var blank = 0;
    var i;

    if (!key.length) {
      return { total: 0, correct: 0, wrong: 0, blank: 0, net: 0 };
    }

    for (i = 0; i < key.length; i += 1) {
      var expected = key.charAt(i);
      var actual = i < student.length ? student.charAt(i) : "";

      if (!actual || actual === "-" || actual === ".") {
        blank += 1;
      } else if (actual === expected) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }

    return {
      total: key.length,
      correct: correct,
      wrong: wrong,
      blank: blank,
      net: correct - wrong / 4,
    };
  }

  function loadSavedState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { answerKey: "", studentAnswers: "" };
      }
      var parsed = JSON.parse(raw);
      return {
        answerKey: typeof parsed.answerKey === "string" ? parsed.answerKey : "",
        studentAnswers:
          typeof parsed.studentAnswers === "string" ? parsed.studentAnswers : "",
      };
    } catch (error) {
      return { answerKey: "", studentAnswers: "" };
    }
  }

  function saveState(answerKey, studentAnswers) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          answerKey: answerKey,
          studentAnswers: studentAnswers,
        })
      );
    } catch (error) {
      // Ignore storage quota or private mode errors
    }
  }

  function clearSavedState() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Ignore storage errors
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + " {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "  width: 100%;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e5e7eb);",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  box-shadow: var(--ap-shadow-sm, 0 1px 2px rgba(15, 23, 42, 0.05));",
      "  padding: 20px;",
      "  margin-top: 24px;",
      "  overflow: hidden;",
      "}",
      "#" + CARD_ID + " *, #" + CARD_ID + " *::before, #" + CARD_ID + " *::after {",
      "  box-sizing: border-box;",
      "}",
      ".oqk-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: flex-start;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      ".oqk-title {",
      "  margin: 0;",
      "  font-size: 1.125rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".oqk-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".oqk-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "  max-width: 100%;",
      "}",
      ".oqk-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 8px 14px;",
      "  border-radius: var(--ap-radius-md, 10px);",
      "  border: 1px solid var(--ap-border, #d1d5db);",
      "  background: var(--ap-surface-2, #f9fafb);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  max-width: 100%;",
      "}",
      ".oqk-btn:focus-visible {",
      "  outline: 2px solid #2563eb;",
      "  outline-offset: 2px;",
      "}",
      ".oqk-btn-primary {",
      "  background: #1d4ed8;",
      "  border-color: #1d4ed8;",
      "  color: #ffffff;",
      "}",
      ".oqk-inputs {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "  max-width: 100%;",
      "}",
      ".oqk-field {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "  max-width: 100%;",
      "}",
      ".oqk-label {",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".oqk-textarea {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  min-height: 76px;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-md, 10px);",
      "  border: 1px solid var(--ap-border, #d1d5db);",
      "  background: var(--ap-surface-2, #f9fafb);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;",
      "  font-size: 0.875rem;",
      "  resize: vertical;",
      "}",
      ".oqk-textarea:focus-visible {",
      "  outline: 2px solid #2563eb;",
      "  outline-offset: 2px;",
      "}",
      ".oqk-stats {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));",
      "  gap: 10px;",
      "  max-width: 100%;",
      "}",
      ".oqk-stat {",
      "  min-width: 0;",
      "  max-width: 100%;",
      "  padding: 12px;",
      "  border-radius: var(--ap-radius-md, 10px);",
      "  border: 1px solid var(--ap-border, #d1d5db);",
      "  background: var(--ap-surface-2, #f9fafb);",
      "}",
      ".oqk-stat-label {",
      "  display: block;",
      "  font-size: 0.75rem;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, #4b5563);",
      "  margin-bottom: 4px;",
      "}",
      ".oqk-stat-value {",
      "  display: block;",
      "  font-size: 1.25rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "  overflow-wrap: anywhere;",
      "}",
      ".oqk-status {",
      "  margin: 12px 0 0;",
      "  min-height: 1.25rem;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-ink, #1f2937);",
      "  overflow-wrap: anywhere;",
      "}",
    ].join("\n");

    document.head.appendChild(style);
  }

  function createStatBox(labelText, initialValue) {
    var box = document.createElement("div");
    box.className = "oqk-stat";

    var label = document.createElement("span");
    label.className = "oqk-stat-label";
    label.textContent = labelText;

    var value = document.createElement("span");
    value.className = "oqk-stat-value";
    value.textContent = initialValue;

    box.appendChild(label);
    box.appendChild(value);

    return { box: box, value: value };
  }

  function buildCard() {
    if (document.getElementById(CARD_ID)) {
      return;
    }

    injectStyles();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "oqkHeading");

    var header = document.createElement("div");
    header.className = "oqk-header";

    var headingWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.id = "oqkHeading";
    title.className = "oqk-title";
    title.textContent = "Quick Answer Key Comparator";

    var subtitle = document.createElement("p");
    subtitle.className = "oqk-subtitle";
    subtitle.textContent =
      "Compare Answer Key and Student Answers (use '-' or '.' for blanks). Net Score = Correct - Wrong / 4.";

    headingWrap.appendChild(title);
    headingWrap.appendChild(subtitle);

    var actions = document.createElement("div");
    actions.className = "oqk-actions";

    var sampleBtn = document.createElement("button");
    sampleBtn.type = "button";
    sampleBtn.className = "oqk-btn";
    sampleBtn.textContent = "Load Sample (20Q)";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "oqk-btn oqk-btn-primary";
    copyBtn.textContent = "Copy Result Summary";

    var clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "oqk-btn";
    clearBtn.textContent = "Clear";

    actions.appendChild(sampleBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(clearBtn);

    header.appendChild(headingWrap);
    header.appendChild(actions);

    var inputsGrid = document.createElement("div");
    inputsGrid.className = "oqk-inputs";

    var keyField = document.createElement("div");
    keyField.className = "oqk-field";
    var keyLabel = document.createElement("label");
    keyLabel.className = "oqk-label";
    keyLabel.htmlFor = "oqkAnswerKeyInput";
    keyLabel.textContent = "Answer Key";
    var keyInput = document.createElement("textarea");
    keyInput.id = "oqkAnswerKeyInput";
    keyInput.className = "oqk-textarea";
    keyInput.placeholder = "Example: ABCDABCD...";
    keyField.appendChild(keyLabel);
    keyField.appendChild(keyInput);

    var studentField = document.createElement("div");
    studentField.className = "oqk-field";
    var studentLabel = document.createElement("label");
    studentLabel.className = "oqk-label";
    studentLabel.htmlFor = "oqkStudentAnswersInput";
    studentLabel.textContent = "Student Answers";
    var studentInput = document.createElement("textarea");
    studentInput.id = "oqkStudentAnswersInput";
    studentInput.className = "oqk-textarea";
    studentInput.placeholder = "Example: ABCDAB-D...";
    studentField.appendChild(studentLabel);
    studentField.appendChild(studentInput);

    inputsGrid.appendChild(keyField);
    inputsGrid.appendChild(studentField);

    var statsGrid = document.createElement("div");
    statsGrid.className = "oqk-stats";

    var correctStat = createStatBox("Correct", "0");
    var wrongStat = createStatBox("Wrong", "0");
    var blankStat = createStatBox("Blank", "0");
    var netStat = createStatBox("Net Score", "0.00");

    statsGrid.appendChild(correctStat.box);
    statsGrid.appendChild(wrongStat.box);
    statsGrid.appendChild(blankStat.box);
    statsGrid.appendChild(netStat.box);

    var statusMsg = document.createElement("p");
    statusMsg.className = "oqk-status";
    statusMsg.setAttribute("role", "status");
    statusMsg.setAttribute("aria-live", "polite");

    card.appendChild(header);
    card.appendChild(inputsGrid);
    card.appendChild(statsGrid);
    card.appendChild(statusMsg);

    function updateResults(shouldSave) {
      var answerKey = keyInput.value;
      var studentAnswers = studentInput.value;
      var result = compareAnswers(answerKey, studentAnswers);

      correctStat.value.textContent = String(result.correct);
      wrongStat.value.textContent = String(result.wrong);
      blankStat.value.textContent = String(result.blank);
      netStat.value.textContent = result.net.toFixed(2);

      if (shouldSave) {
        saveState(answerKey, studentAnswers);
      }

      return result;
    }

    keyInput.addEventListener("input", function () {
      updateResults(true);
      statusMsg.textContent = "";
    });

    studentInput.addEventListener("input", function () {
      updateResults(true);
      statusMsg.textContent = "";
    });

    sampleBtn.addEventListener("click", function () {
      keyInput.value = SAMPLE_ANSWER_KEY;
      studentInput.value = SAMPLE_STUDENT_ANSWERS;
      updateResults(true);
      statusMsg.textContent = "Loaded 20-question sample.";
    });

    copyBtn.addEventListener("click", function () {
      var result = updateResults(false);
      var summary =
        "Quick Answer Key Comparator Summary | Questions: " +
        result.total +
        " | Correct: " +
        result.correct +
        " | Wrong: " +
        result.wrong +
        " | Blank: " +
        result.blank +
        " | Net Score: " +
        result.net.toFixed(2);

      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            statusMsg.textContent = "Result summary copied to clipboard.";
          })
          .catch(function () {
            statusMsg.textContent = "Clipboard copy failed. Please copy manually.";
          });
      } else {
        statusMsg.textContent = "Clipboard API is unavailable in this browser.";
      }
    });

    clearBtn.addEventListener("click", function () {
      keyInput.value = "";
      studentInput.value = "";
      clearSavedState();
      updateResults(false);
      statusMsg.textContent = "Cleared inputs and saved data.";
    });

    var saved = loadSavedState();
    keyInput.value = saved.answerKey;
    studentInput.value = saved.studentAnswers;
    updateResults(false);

    var mountTarget = document.querySelector("main") || document.body;
    mountTarget.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildCard);
  } else {
    buildCard();
  }
})();
