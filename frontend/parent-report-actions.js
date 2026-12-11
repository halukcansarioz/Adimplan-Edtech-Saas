(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_parent_report_notes";
  var STYLE_ID = "ap-parent-report-actions-style";
  var CARD_ID = "ap-parent-report-actions-card";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-pra-card, .ap-pra-card *, .ap-pra-card *::before, .ap-pra-card *::after {",
      "  box-sizing: border-box;",
      "}",
      ".ap-pra-card {",
      "  max-width: 100%;",
      "  width: 100%;",
      "  margin-top: 24px;",
      "  padding: 20px;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-lg, 18px);",
      "  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));",
      "  font-family: var(--ap-font-sans, system-ui, -apple-system, sans-serif);",
      "}",
      ".ap-pra-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 16px;",
      "}",
      ".ap-pra-title {",
      "  margin: 0;",
      "  font-size: 1.125rem;",
      "  font-weight: 700;",
      "  line-height: 1.35;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-pra-subtitle {",
      "  margin: 4px 0 0;",
      "  font-size: 0.875rem;",
      "  line-height: 1.45;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".ap-pra-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  margin-bottom: 20px;",
      "}",
      ".ap-pra-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  gap: 6px;",
      "  min-height: 40px;",
      "  padding: 8px 14px;",
      "  max-width: 100%;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  border: 1px solid var(--ap-border, #d1d5db);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-family: inherit;",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  line-height: 1.25;",
      "  cursor: pointer;",
      "  transition: background-color 0.15s ease, border-color 0.15s ease;",
      "}",
      ".ap-pra-btn:hover {",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".ap-pra-btn:focus-visible {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".ap-pra-btn-primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "}",
      ".ap-pra-btn-primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "  border-color: var(--ap-brand-hover, #065f46);",
      "}",
      ".ap-pra-section {",
      "  padding-top: 16px;",
      "  border-top: 1px solid var(--ap-border, #e7e5e4);",
      "}",
      ".ap-pra-section-title {",
      "  margin: 0 0 6px;",
      "  font-size: 1rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-pra-section-desc {",
      "  margin: 0 0 14px;",
      "  font-size: 0.875rem;",
      "  color: var(--ap-muted, #4b5563);",
      "}",
      ".ap-pra-steps {",
      "  display: grid;",
      "  grid-template-columns: 1fr;",
      "  gap: 12px;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-pra-step {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 6px;",
      "  min-width: 0;",
      "}",
      ".ap-pra-label {",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-pra-input {",
      "  width: 100%;",
      "  max-width: 100%;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  border: 1px solid var(--ap-border, #d1d5db);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-family: inherit;",
      "  font-size: 0.9375rem;",
      "  line-height: 1.4;",
      "}",
      ".ap-pra-input:focus-visible {",
      "  outline: 2px solid var(--ap-brand, #0d7a5f);",
      "  outline-offset: 1px;",
      "}",
      ".ap-pra-footer {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 10px;",
      "}",
      ".ap-pra-status {",
      "  margin: 0;",
      "  font-size: 0.875rem;",
      "  font-weight: 500;",
      "  color: var(--ap-ink, #1f2937);",
      "  min-height: 1.25em;",
      "}",
      "@media print {",
      "  .ap-pra-actions,",
      "  .ap-pra-footer {",
      "    display: none !important;",
      "  }",
      "  .ap-pra-card {",
      "    box-shadow: none !important;",
      "    border: 1px solid #d1d5db !important;",
      "    background: #ffffff !important;",
      "    color: #111827 !important;",
      "    break-inside: avoid;",
      "  }",
      "  .ap-pra-title,",
      "  .ap-pra-subtitle,",
      "  .ap-pra-section-title,",
      "  .ap-pra-section-desc,",
      "  .ap-pra-label,",
      "  .ap-pra-input {",
      "    color: #111827 !important;",
      "    background: #ffffff !important;",
      "  }",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function loadNotes() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return ["", "", ""];
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return [
          typeof parsed[0] === "string" ? parsed[0] : "",
          typeof parsed[1] === "string" ? parsed[1] : "",
          typeof parsed[2] === "string" ? parsed[2] : ""
        ];
      }
      if (parsed && Array.isArray(parsed.steps)) {
        return [
          typeof parsed.steps[0] === "string" ? parsed.steps[0] : "",
          typeof parsed.steps[1] === "string" ? parsed.steps[1] : "",
          typeof parsed.steps[2] === "string" ? parsed.steps[2] : ""
        ];
      }
    } catch (e) {
      return ["", "", ""];
    }
    return ["", "", ""];
  }

  function saveNotes(steps) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          steps: steps,
          updatedAt: new Date().toISOString()
        })
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  function collectReportSummary(inputs) {
    var headingEl = document.querySelector("h1");
    var heading = headingEl ? headingEl.textContent.trim() : "Parent Report";
    var lines = [heading];

    var summaryNodes = document.querySelectorAll(
      "[data-report-summary], .report-summary, .kpi-value"
    );
    for (var i = 0; i < summaryNodes.length && i < 6; i += 1) {
      var txt = summaryNodes[i].textContent.replace(/\s+/g, " ").trim();
      if (txt) {
        lines.push("- " + txt);
      }
    }

    var notes = inputs
      .map(function (input, idx) {
        var val = input.value.trim();
        return val ? idx + 1 + ". " + val : "";
      })
      .filter(Boolean);

    if (notes.length > 0) {
      lines.push("Next-Week Action Plan:");
      for (var j = 0; j < notes.length; j += 1) {
        lines.push(notes[j]);
      }
    }

    if (window.location && window.location.href) {
      lines.push("Report link: " + window.location.href);
    }

    return lines.join("\n");
  }

  function createButton(label, isPrimary) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = isPrimary
      ? "ap-pra-btn ap-pra-btn-primary"
      : "ap-pra-btn";
    btn.textContent = label;
    return btn;
  }

  function mountCard() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-pra-card";
    card.setAttribute("aria-labelledby", "ap-pra-heading");

    var header = document.createElement("div");
    header.className = "ap-pra-header";

    var titleGroup = document.createElement("div");
    var title = document.createElement("h2");
    title.id = "ap-pra-heading";
    title.className = "ap-pra-title";
    title.textContent = "Report Actions & Next-Week Takeaways";

    var subtitle = document.createElement("p");
    subtitle.className = "ap-pra-subtitle";
    subtitle.textContent =
      "Export this report or share key takeaways and next-week goals.";

    titleGroup.appendChild(title);
    titleGroup.appendChild(subtitle);
    header.appendChild(titleGroup);
    card.appendChild(header);

    var actionsRow = document.createElement("div");
    actionsRow.className = "ap-pra-actions";

    var printBtn = createButton("Print / Save PDF", true);
    var copyBtn = createButton("Copy Summary", false);
    var whatsappBtn = createButton("Share via WhatsApp", false);

    actionsRow.appendChild(printBtn);
    actionsRow.appendChild(copyBtn);
    actionsRow.appendChild(whatsappBtn);
    card.appendChild(actionsRow);

    var planSection = document.createElement("div");
    planSection.className = "ap-pra-section";

    var planTitle = document.createElement("h3");
    planTitle.className = "ap-pra-section-title";
    planTitle.textContent = "Next-Week Action Plan";

    var planDesc = document.createElement("p");
    planDesc.className = "ap-pra-section-desc";
    planDesc.textContent =
      "Record up to 3 focused goals or parent-coach action steps for next week.";

    planSection.appendChild(planTitle);
    planSection.appendChild(planDesc);

    var stepsContainer = document.createElement("div");
    stepsContainer.className = "ap-pra-steps";

    var savedSteps = loadNotes();
    var inputs = [];
    var placeholders = [
      "e.g., Complete 20 minutes of daily focused review",
      "e.g., Practice 15 targeted questions on weak topics",
      "e.g., Review weekly progress together on Sunday evening"
    ];

    for (var i = 0; i < 3; i += 1) {
      var stepWrap = document.createElement("div");
      stepWrap.className = "ap-pra-step";

      var inputId = "ap-pra-step-" + (i + 1);
      var label = document.createElement("label");
      label.className = "ap-pra-label";
      label.setAttribute("for", inputId);
      label.textContent = "Step " + (i + 1) + " Goal / Note";

      var input = document.createElement("input");
      input.type = "text";
      input.id = inputId;
      input.className = "ap-pra-input";
      input.maxLength = 240;
      input.placeholder = placeholders[i];
      input.value = savedSteps[i] || "";

      stepWrap.appendChild(label);
      stepWrap.appendChild(input);
      stepsContainer.appendChild(stepWrap);
      inputs.push(input);
    }

    planSection.appendChild(stepsContainer);

    var footer = document.createElement("div");
    footer.className = "ap-pra-footer";

    var saveBtn = createButton("Save Action Plan", true);
    var clearBtn = createButton("Clear Notes", false);

    var statusEl = document.createElement("p");
    statusEl.className = "ap-pra-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    footer.appendChild(saveBtn);
    footer.appendChild(clearBtn);
    footer.appendChild(statusEl);
    planSection.appendChild(footer);
    card.appendChild(planSection);

    function setStatus(message) {
      statusEl.textContent = message;
    }

    function getStepValues() {
      return inputs.map(function (el) {
        return el.value.trim();
      });
    }

    printBtn.addEventListener("click", function () {
      window.print();
    });

    copyBtn.addEventListener("click", function () {
      var summary = collectReportSummary(inputs);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            setStatus("Report summary copied to clipboard.");
          })
          .catch(function () {
            setStatus("Could not copy automatically. Please copy manually.");
          });
      } else {
        setStatus("Clipboard access is unavailable in this browser.");
      }
    });

    whatsappBtn.addEventListener("click", function () {
      var summary = collectReportSummary(inputs);
      var url = "https://wa.me/?text=" + encodeURIComponent(summary);
      window.open(url, "_blank", "noopener,noreferrer");
      setStatus("Opened WhatsApp share window.");
    });

    saveBtn.addEventListener("click", function () {
      var ok = saveNotes(getStepValues());
      setStatus(
        ok
          ? "Next-week action plan saved."
          : "Unable to save notes to local storage."
      );
    });

    clearBtn.addEventListener("click", function () {
      for (var k = 0; k < inputs.length; k += 1) {
        inputs[k].value = "";
      }
      saveNotes(["", "", ""]);
      setStatus("Next-week action plan cleared.");
    });

    var target =
      document.querySelector(".max-w-4xl") ||
      document.querySelector("main") ||
      document.body;
    target.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountCard);
  } else {
    mountCard();
  }
})();
