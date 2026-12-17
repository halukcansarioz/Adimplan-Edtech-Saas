(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_security_checklist";
  var STYLE_ID = "ap-security-checklist-styles";
  var CARD_ID = "ap-security-checklist-card";

  // Five core account security and recovery steps
  var STEPS = [
    { id: "unique-password", label: "Use a Unique Password" },
    { id: "verify-recovery-email", label: "Verify Recovery Email" },
    { id: "avoid-shared-devices", label: "Avoid Shared Devices" },
    { id: "sign-out-public", label: "Sign Out on Public Computers" },
    { id: "password-manager", label: "Use a Password Manager" }
  ];

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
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
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-sec-card, .ap-sec-card * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".ap-sec-card {",
      "  width: 100%;",
      "  margin-top: 24px;",
      "  padding: 18px;",
      "  border-radius: var(--ap-radius-lg, 16px);",
      "  background: var(--ap-surface, var(--card, #ffffff));",
      "  color: var(--ap-ink, var(--ink, #1f2937));",
      "  border: 1px solid var(--ap-border, var(--line, #d9deee));",
      "}",
      ".ap-sec-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 12px;",
      "}",
      ".ap-sec-title {",
      "  margin: 0;",
      "  font-size: 16px;",
      "  font-weight: 700;",
      "  line-height: 1.3;",
      "  color: var(--ap-ink, var(--ink, #1f2937));",
      "}",
      ".ap-sec-readiness {",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, var(--muted, #5b6472));",
      "}",
      ".ap-sec-progress-track {",
      "  width: 100%;",
      "  height: 10px;",
      "  border-radius: 999px;",
      "  background: var(--ap-surface-2, var(--note-bg, #eef1f8));",
      "  border: 1px solid var(--ap-border, var(--line, #d9deee));",
      "  overflow: hidden;",
      "  margin-bottom: 14px;",
      "}",
      ".ap-sec-progress-fill {",
      "  height: 100%;",
      "  width: 0%;",
      "  border-radius: 999px;",
      "  background: var(--ap-brand, var(--accent, #0d7a5f));",
      "  transition: width 0.2s ease;",
      "}",
      ".ap-sec-list {",
      "  list-style: none;",
      "  margin: 0 0 14px;",
      "  padding: 0;",
      "  display: grid;",
      "  gap: 8px;",
      "}",
      ".ap-sec-item {",
      "  margin: 0;",
      "}",
      ".ap-sec-label {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 10px;",
      "  width: 100%;",
      "  margin: 0;",
      "  padding: 10px 12px;",
      "  border-radius: var(--ap-radius-sm, 10px);",
      "  background: var(--ap-surface-2, var(--note-bg, #f5f5f4));",
      "  color: var(--ap-ink, var(--ink, #1f2937));",
      "  font-size: 14px;",
      "  font-weight: 500;",
      "  line-height: 1.4;",
      "  cursor: pointer;",
      "}",
      ".ap-sec-checkbox {",
      "  width: 18px;",
      "  height: 18px;",
      "  min-width: 18px;",
      "  margin: 0;",
      "  padding: 0;",
      "  accent-color: var(--ap-brand, var(--accent, #0d7a5f));",
      "  cursor: pointer;",
      "}",
      ".ap-sec-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "}",
      ".ap-sec-btn {",
      "  flex: 1 1 140px;",
      "  font: inherit;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  padding: 10px 14px;",
      "  border-radius: var(--ap-radius-sm, 10px);",
      "  cursor: pointer;",
      "  text-align: center;",
      "}",
      ".ap-sec-btn-primary {",
      "  background: var(--ap-brand, var(--accent, #0d7a5f));",
      "  color: #ffffff;",
      "  border: 1px solid transparent;",
      "}",
      ".ap-sec-btn-secondary {",
      "  background: var(--ap-surface-2, var(--note-bg, #f5f5f4));",
      "  color: var(--ap-ink, var(--ink, #1f2937));",
      "  border: 1px solid var(--ap-border, var(--line, #d9deee));",
      "}",
      ".ap-sec-btn:focus-visible, .ap-sec-checkbox:focus-visible {",
      "  outline: 3px solid var(--ap-brand, var(--accent, #0d7a5f));",
      "  outline-offset: 2px;",
      "}",
      ".ap-sec-status {",
      "  margin: 10px 0 0;",
      "  min-height: 18px;",
      "  font-size: 13px;",
      "  color: var(--ap-muted, var(--muted, #5b6472));",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function buildChecklist() {
    if (document.getElementById(CARD_ID)) return;

    var host = document.querySelector("main.card") || document.body;
    if (!host) return;

    injectStyles();

    var state = loadState();
    var checkboxes = [];

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-sec-card";
    card.setAttribute("aria-labelledby", "ap-sec-title");

    // Header with title and live readiness percentage
    var header = document.createElement("div");
    header.className = "ap-sec-header";

    var title = document.createElement("h2");
    title.id = "ap-sec-title";
    title.className = "ap-sec-title";
    title.textContent = "Account Security & Recovery Checklist";

    var readinessLabel = document.createElement("span");
    readinessLabel.id = "ap-sec-readiness";
    readinessLabel.className = "ap-sec-readiness";

    header.appendChild(title);
    header.appendChild(readinessLabel);

    // Progress bar
    var progressTrack = document.createElement("div");
    progressTrack.className = "ap-sec-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    progressTrack.setAttribute("aria-valuenow", "0");
    progressTrack.setAttribute("aria-labelledby", "ap-sec-readiness");

    var progressFill = document.createElement("div");
    progressFill.className = "ap-sec-progress-fill";
    progressTrack.appendChild(progressFill);

    // Checklist items
    var list = document.createElement("ul");
    list.className = "ap-sec-list";

    function updateProgress() {
      var completed = 0;
      for (var i = 0; i < STEPS.length; i++) {
        if (state[STEPS[i].id]) completed += 1;
      }
      var pct = Math.round((completed / STEPS.length) * 100);
      readinessLabel.textContent = "Security Readiness: " + pct + "%";
      progressTrack.setAttribute("aria-valuenow", String(pct));
      progressFill.style.width = pct + "%";
    }

    STEPS.forEach(function (step) {
      var li = document.createElement("li");
      li.className = "ap-sec-item";

      var label = document.createElement("label");
      label.className = "ap-sec-label";

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "ap-sec-checkbox";
      checkbox.checked = Boolean(state[step.id]);

      checkbox.addEventListener("change", function () {
        state[step.id] = checkbox.checked;
        saveState(state);
        updateProgress();
      });

      var textSpan = document.createElement("span");
      textSpan.textContent = step.label;

      label.appendChild(checkbox);
      label.appendChild(textSpan);
      li.appendChild(label);
      list.appendChild(li);
      checkboxes.push({ step: step, input: checkbox });
    });

    // Action buttons
    var actions = document.createElement("div");
    actions.className = "ap-sec-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-sec-btn ap-sec-btn-primary";
    copyBtn.textContent = "Copy Checklist";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-sec-btn ap-sec-btn-secondary";
    resetBtn.textContent = "Reset";

    var status = document.createElement("p");
    status.className = "ap-sec-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    copyBtn.addEventListener("click", function () {
      var completed = 0;
      var lines = ["Account Security & Recovery Checklist"];
      for (var i = 0; i < STEPS.length; i++) {
        var step = STEPS[i];
        var checked = Boolean(state[step.id]);
        if (checked) completed += 1;
        lines.push((checked ? "[x] " : "[ ] ") + step.label);
      }
      var pct = Math.round((completed / STEPS.length) * 100);
      lines.push("Security Readiness: " + pct + "%");
      var payload = lines.join("\n");

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(payload)
          .then(function () {
            status.textContent = "Checklist copied to clipboard.";
          })
          .catch(function () {
            status.textContent = "Unable to copy checklist to clipboard.";
          });
      } else {
        status.textContent = "Clipboard API is not available in this browser.";
      }
    });

    resetBtn.addEventListener("click", function () {
      state = {};
      checkboxes.forEach(function (entry) {
        entry.input.checked = false;
      });
      saveState(state);
      updateProgress();
      status.textContent = "Checklist reset.";
    });

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);

    card.appendChild(header);
    card.appendChild(progressTrack);
    card.appendChild(list);
    card.appendChild(actions);
    card.appendChild(status);

    updateProgress();
    host.appendChild(card);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildChecklist);
  } else {
    buildChecklist();
  }
})();
