/**
 * Invitation Code Validator & Role Preview Helper for davet.html
 * Reads invitation parameters (?code=..., ?role=..., ?token=...) or user input,
 * validates format, previews role permissions, and supports copying a summary.
 */
(function () {
  "use strict";

  var ROLE_DETAILS = {
    student: {
      label: "Student",
      summary: "Access personalized study plans, daily task checklists, practice quizzes, and progress analytics."
    },
    parent: {
      label: "Parent",
      summary: "View linked student schedules, attendance logs, weekly milestones, and coach feedback."
    },
    coach: {
      label: "Coach",
      summary: "Assign study plans, review student submissions, monitor cohort progress, and send feedback."
    },
    admin: {
      label: "Institution Admin",
      summary: "Manage workspace members, send invitations, configure roles and cohorts, and view organization reports."
    }
  };

  var CODE_PATTERN = /^[A-Za-z0-9_-]{6,64}$/;

  function normalizeRole(rawRole, code) {
    if (rawRole) {
      var r = String(rawRole).trim().toLowerCase();
      if (r === "student" || r === "ogrenci") return "student";
      if (r === "parent" || r === "veli") return "parent";
      if (r === "coach" || r === "koc" || r === "mentor") return "coach";
      if (r === "admin" || r === "institution_admin" || r === "institution-admin" || r === "institution admin" || r === "kurum") return "admin";
    }
    if (code) {
      var upper = String(code).trim().toUpperCase();
      if (upper.indexOf("STU") === 0) return "student";
      if (upper.indexOf("PAR") === 0) return "parent";
      if (upper.indexOf("COA") === 0 || upper.indexOf("MNT") === 0) return "coach";
      if (upper.indexOf("ADM") === 0 || upper.indexOf("INS") === 0) return "admin";
    }
    return "student";
  }

  function validateCode(rawCode) {
    var trimmed = String(rawCode || "").trim();
    if (!trimmed) {
      return {
        valid: false,
        state: "empty",
        message: "Enter an invitation code or token, or open this page with ?code=... or ?token=...."
      };
    }
    if (!CODE_PATTERN.test(trimmed)) {
      return {
        valid: false,
        state: "invalid",
        message: "Invalid format. Use 6-64 characters containing only letters, numbers, hyphens (-), or underscores (_)."
      };
    }
    return {
      valid: true,
      state: "valid",
      message: "Valid invitation code format detected."
    };
  }

  function injectStyles() {
    if (document.getElementById("ap-invite-preview-styles")) return;
    var style = document.createElement("style");
    style.id = "ap-invite-preview-styles";
    style.textContent = [
      ".ap-invite-preview {",
      "  box-sizing: border-box;",
      "  width: 100%;",
      "  max-width: 100%;",
      "  margin-top: 20px;",
      "  padding: 16px;",
      "  border-radius: var(--ap-radius-md, 13px);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-family: var(--ap-font-sans, system-ui, sans-serif);",
      "  text-align: left;",
      "  overflow-wrap: anywhere;",
      "}",
      ".ap-invite-preview *, .ap-invite-preview *::before, .ap-invite-preview *::after {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".ap-invite-preview__header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 12px;",
      "}",
      ".ap-invite-preview__title {",
      "  margin: 0;",
      "  font-size: 15px;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-invite-preview__badge {",
      "  display: inline-block;",
      "  padding: 3px 9px;",
      "  border-radius: 999px;",
      "  font-size: 12px;",
      "  font-weight: 700;",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-invite-preview__badge[data-state='valid'] {",
      "  background: #ecfdf5;",
      "  color: #065f46;",
      "  border-color: #a7f3d0;",
      "}",
      ".ap-invite-preview__badge[data-state='invalid'] {",
      "  background: #fef2f2;",
      "  color: #991b1b;",
      "  border-color: #fecaca;",
      "}",
      "html.dark .ap-invite-preview__badge[data-state='valid'],",
      "body.dark .ap-invite-preview__badge[data-state='valid'] {",
      "  background: #064e3b;",
      "  color: #ecfdf5;",
      "  border-color: #047857;",
      "}",
      "html.dark .ap-invite-preview__badge[data-state='invalid'],",
      "body.dark .ap-invite-preview__badge[data-state='invalid'] {",
      "  background: #7f1d1d;",
      "  color: #fef2f2;",
      "  border-color: #b91c1c;",
      "}",
      ".ap-invite-preview__field {",
      "  margin-bottom: 10px;",
      "}",
      ".ap-invite-preview__label {",
      "  display: block;",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, #6b7280);",
      "  margin-bottom: 4px;",
      "}",
      ".ap-invite-preview__input, .ap-invite-preview__select {",
      "  width: 100%;",
      "  padding: 9px 11px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 13px;",
      "  font-family: var(--ap-font-mono, ui-monospace, monospace);",
      "}",
      ".ap-invite-preview__select {",
      "  font-family: var(--ap-font-sans, system-ui, sans-serif);",
      "}",
      ".ap-invite-preview__status {",
      "  margin: 8px 0 12px;",
      "  font-size: 13px;",
      "  line-height: 1.45;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-invite-preview__role-box {",
      "  padding: 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface, #ffffff);",
      "  margin-bottom: 12px;",
      "}",
      ".ap-invite-preview__role-title {",
      "  margin: 0 0 4px;",
      "  font-size: 13px;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "}",
      ".ap-invite-preview__role-desc {",
      "  margin: 0;",
      "  font-size: 13px;",
      "  line-height: 1.45;",
      "  color: var(--ap-muted, #6b7280);",
      "}",
      ".ap-invite-preview__actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "}",
      ".ap-invite-preview__btn {",
      "  flex: 1 1 140px;",
      "  padding: 9px 12px;",
      "  border-radius: var(--ap-radius-sm, 9px);",
      "  font-size: 13px;",
      "  font-weight: 700;",
      "  cursor: pointer;",
      "  border: 1px solid transparent;",
      "  transition: background-color 0.15s ease;",
      "}",
      ".ap-invite-preview__btn--primary {",
      "  background: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "}",
      ".ap-invite-preview__btn--primary:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "}",
      ".ap-invite-preview__btn--secondary {",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border-color: var(--ap-border, #e7e5e4);",
      "}",
      ".ap-invite-preview__feedback {",
      "  margin: 8px 0 0;",
      "  min-height: 18px;",
      "  font-size: 12px;",
      "  font-weight: 600;",
      "  color: var(--ap-muted, #6b7280);",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function initInvitePreview() {
    if (document.getElementById("ap-invite-preview-card")) return;
    injectStyles();

    var params = new URLSearchParams(window.location.search || "");
    var initialCode = params.get("code") || params.get("token") || "";
    var initialRole = normalizeRole(params.get("role"), initialCode);

    var section = document.createElement("section");
    section.id = "ap-invite-preview-card";
    section.className = "ap-invite-preview";
    section.setAttribute("aria-labelledby", "ap-invite-preview-heading");

    var header = document.createElement("div");
    header.className = "ap-invite-preview__header";

    var heading = document.createElement("h2");
    heading.id = "ap-invite-preview-heading";
    heading.className = "ap-invite-preview__title";
    heading.textContent = "Invitation Check & Role Preview";

    var badge = document.createElement("span");
    badge.className = "ap-invite-preview__badge";
    badge.setAttribute("data-state", "empty");

    header.appendChild(heading);
    header.appendChild(badge);
    section.appendChild(header);

    var codeField = document.createElement("div");
    codeField.className = "ap-invite-preview__field";
    var codeLabel = document.createElement("label");
    codeLabel.className = "ap-invite-preview__label";
    codeLabel.setAttribute("for", "ap-invite-code-input");
    codeLabel.textContent = "Invitation Code or Token";
    var codeInput = document.createElement("input");
    codeInput.id = "ap-invite-code-input";
    codeInput.className = "ap-invite-preview__input";
    codeInput.type = "text";
    codeInput.placeholder = "e.g. STU-2026-AB12";
    codeInput.value = initialCode;
    codeField.appendChild(codeLabel);
    codeField.appendChild(codeInput);
    section.appendChild(codeField);

    var roleField = document.createElement("div");
    roleField.className = "ap-invite-preview__field";
    var roleLabel = document.createElement("label");
    roleLabel.className = "ap-invite-preview__label";
    roleLabel.setAttribute("for", "ap-invite-role-select");
    roleLabel.textContent = "Target Role";
    var roleSelect = document.createElement("select");
    roleSelect.id = "ap-invite-role-select";
    roleSelect.className = "ap-invite-preview__select";
    Object.keys(ROLE_DETAILS).forEach(function (key) {
      var opt = document.createElement("option");
      opt.value = key;
      opt.textContent = ROLE_DETAILS[key].label;
      roleSelect.appendChild(opt);
    });
    roleSelect.value = initialRole;
    roleField.appendChild(roleLabel);
    roleField.appendChild(roleSelect);
    section.appendChild(roleField);

    var statusText = document.createElement("p");
    statusText.className = "ap-invite-preview__status";
    statusText.setAttribute("aria-live", "polite");
    section.appendChild(statusText);

    var roleBox = document.createElement("div");
    roleBox.className = "ap-invite-preview__role-box";
    var roleTitle = document.createElement("p");
    roleTitle.className = "ap-invite-preview__role-title";
    var roleDesc = document.createElement("p");
    roleDesc.className = "ap-invite-preview__role-desc";
    roleBox.appendChild(roleTitle);
    roleBox.appendChild(roleDesc);
    section.appendChild(roleBox);

    var actions = document.createElement("div");
    actions.className = "ap-invite-preview__actions";

    var checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "ap-invite-preview__btn ap-invite-preview__btn--primary";
    checkBtn.textContent = "Check Format";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-invite-preview__btn ap-invite-preview__btn--secondary";
    copyBtn.textContent = "Copy Invite Summary";

    actions.appendChild(checkBtn);
    actions.appendChild(copyBtn);
    section.appendChild(actions);

    var feedback = document.createElement("p");
    feedback.className = "ap-invite-preview__feedback";
    feedback.setAttribute("aria-live", "polite");
    section.appendChild(feedback);

    function renderState(syncRoleFromCode) {
      var codeVal = codeInput.value.trim();
      var validation = validateCode(codeVal);

      if (syncRoleFromCode && !params.get("role") && codeVal) {
        roleSelect.value = normalizeRole("", codeVal);
      }

      var roleKey = roleSelect.value in ROLE_DETAILS ? roleSelect.value : "student";
      var roleInfo = ROLE_DETAILS[roleKey];

      badge.setAttribute("data-state", validation.state);
      badge.textContent =
        validation.state === "valid"
          ? "Valid Format"
          : validation.state === "invalid"
            ? "Invalid Format"
            : "Pending Check";

      statusText.textContent = validation.message;
      roleTitle.textContent = roleInfo.label + " Access Preview";
      roleDesc.textContent = roleInfo.summary;
    }

    checkBtn.addEventListener("click", function () {
      feedback.textContent = "";
      renderState(true);
    });

    roleSelect.addEventListener("change", function () {
      feedback.textContent = "";
      renderState(false);
    });

    copyBtn.addEventListener("click", function () {
      var codeVal = codeInput.value.trim() || "(none)";
      var validation = validateCode(codeInput.value);
      var roleKey = roleSelect.value in ROLE_DETAILS ? roleSelect.value : "student";
      var roleInfo = ROLE_DETAILS[roleKey];
      var summary =
        "Invitation Summary\n" +
        "Code: " + codeVal + "\n" +
        "Format Status: " + (validation.valid ? "Valid" : "Invalid/Empty") + "\n" +
        "Role: " + roleInfo.label + "\n" +
        "Access: " + roleInfo.summary;

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            feedback.textContent = "Invite summary copied to clipboard.";
          })
          .catch(function () {
            feedback.textContent = "Unable to access clipboard in this browser.";
          });
      } else {
        feedback.textContent = "Clipboard API is unavailable in this browser.";
      }
    });

    renderState(false);

    var container = document.querySelector("main.card") || document.body;
    container.appendChild(section);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInvitePreview);
  } else {
    initInvitePreview();
  }
})();
