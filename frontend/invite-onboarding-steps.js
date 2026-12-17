/**
 * First-Time Onboarding Steps & Role Quick-Guide for davet.html.
 * Renders a theme-aware, mobile-safe onboarding checklist with role tabs,
 * persistent localStorage progress, clipboard copy, and reset controls.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_invite_onboarding";
  var STYLE_ID = "adimplan-invite-onboarding-styles";
  var CARD_ID = "adimplan-invite-onboarding-card";

  var ROLES = [
    {
      id: "student",
      label: "Student",
      steps: [
        "Accept your invitation using the invited email address.",
        "Set your weekly study targets and preferred exam track.",
        "Log your first study session to start tracking progress.",
      ],
    },
    {
      id: "parent",
      label: "Parent",
      steps: [
        "Sign in with your invited email to link your family account.",
        "Review your student's weekly goals and study schedule.",
        "Enable progress notifications to follow milestone updates.",
      ],
    },
    {
      id: "coach",
      label: "Coach",
      steps: [
        "Accept the institution invitation and verify your coach profile.",
        "Create or assign student study plans and weekly templates.",
        "Invite students or review pending invitations from this page.",
      ],
    },
    {
      id: "admin",
      label: "Institution Admin",
      steps: [
        "Sign in as the institution owner to unlock team management.",
        "Invite coaches first, then link or invite student accounts.",
        "Monitor pending invitations and revoke expired links regularly.",
      ],
    },
  ];

  function createDefaultState() {
    var completed = {};
    ROLES.forEach(function (role) {
      completed[role.id] = role.steps.map(function () {
        return false;
      });
    });
    return {
      activeRole: ROLES[0].id,
      completed: completed,
    };
  }

  function loadState() {
    var fallback = createDefaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;

      var validRole = ROLES.some(function (r) {
        return r.id === parsed.activeRole;
      });
      if (validRole) {
        fallback.activeRole = parsed.activeRole;
      }

      if (parsed.completed && typeof parsed.completed === "object") {
        ROLES.forEach(function (role) {
          var savedSteps = parsed.completed[role.id];
          if (Array.isArray(savedSteps)) {
            fallback.completed[role.id] = role.steps.map(function (_s, idx) {
              return Boolean(savedSteps[idx]);
            });
          }
        });
      }
      return fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      /* Ignore storage quota or private-mode errors */
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      ".ap-onboard-card {" +
      "  margin-top: 20px;" +
      "  padding: 18px;" +
      "  width: 100%;" +
      "  max-width: 100%;" +
      "  box-sizing: border-box;" +
      "  background: var(--ap-surface-2, #f5f5f4);" +
      "  color: var(--ap-ink, #1f2937);" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  border-radius: var(--ap-radius-md, 13px);" +
      "}" +
      ".ap-onboard-card * {" +
      "  box-sizing: border-box;" +
      "}" +
      ".ap-onboard-header {" +
      "  display: flex;" +
      "  align-items: center;" +
      "  justify-content: space-between;" +
      "  gap: 8px;" +
      "  margin-bottom: 6px;" +
      "  flex-wrap: wrap;" +
      "}" +
      ".ap-onboard-title {" +
      "  font-size: 1rem;" +
      "  font-weight: 700;" +
      "  color: var(--ap-ink, #1f2937);" +
      "  margin: 0;" +
      "}" +
      ".ap-onboard-progress {" +
      "  font-size: 0.78rem;" +
      "  font-weight: 600;" +
      "  color: var(--ap-muted, #5b6472);" +
      "}" +
      ".ap-onboard-desc {" +
      "  font-size: 0.84rem;" +
      "  color: var(--ap-muted, #5b6472);" +
      "  margin: 0 0 12px;" +
      "}" +
      ".ap-onboard-tabs {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  gap: 6px;" +
      "  margin-bottom: 12px;" +
      "  max-width: 100%;" +
      "}" +
      ".ap-onboard-tab {" +
      "  flex: 1 1 auto;" +
      "  min-width: 0;" +
      "  padding: 8px 10px;" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  border-radius: 8px;" +
      "  background: var(--ap-surface, #ffffff);" +
      "  color: var(--ap-ink, #1f2937);" +
      "  font: 600 0.8rem/1.25 inherit;" +
      "  cursor: pointer;" +
      "  text-align: center;" +
      "  max-width: 100%;" +
      "}" +
      '.ap-onboard-tab[aria-selected="true"] {' +
      "  background: var(--ap-brand, #0d7a5f);" +
      "  border-color: var(--ap-brand, #0d7a5f);" +
      "  color: #ffffff;" +
      "}" +
      ".ap-onboard-tab:focus-visible," +
      ".ap-onboard-btn:focus-visible," +
      ".ap-onboard-check:focus-visible {" +
      "  outline: 2px solid var(--ap-brand, #0d7a5f);" +
      "  outline-offset: 2px;" +
      "}" +
      ".ap-onboard-list {" +
      "  list-style: none;" +
      "  margin: 0 0 14px;" +
      "  padding: 0;" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  gap: 8px;" +
      "  max-width: 100%;" +
      "}" +
      ".ap-onboard-card li.ap-onboard-item {" +
      "  display: flex;" +
      "  justify-content: flex-start;" +
      "  align-items: flex-start;" +
      "  gap: 10px;" +
      "  padding: 10px;" +
      "  background: var(--ap-surface, #ffffff);" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  border-radius: 10px;" +
      "  max-width: 100%;" +
      "}" +
      ".ap-onboard-label {" +
      "  display: flex;" +
      "  align-items: flex-start;" +
      "  gap: 10px;" +
      "  width: 100%;" +
      "  margin: 0;" +
      "  font-size: 0.85rem;" +
      "  font-weight: 500;" +
      "  color: var(--ap-ink, #1f2937);" +
      "  cursor: pointer;" +
      "  overflow-wrap: anywhere;" +
      "}" +
      ".ap-onboard-check {" +
      "  width: 18px;" +
      "  height: 18px;" +
      "  min-width: 18px;" +
      "  margin: 2px 0 0;" +
      "  accent-color: var(--ap-brand, #0d7a5f);" +
      "  cursor: pointer;" +
      "}" +
      ".ap-onboard-step-done {" +
      "  text-decoration: line-through;" +
      "  color: var(--ap-muted, #5b6472);" +
      "}" +
      ".ap-onboard-actions {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  gap: 8px;" +
      "  max-width: 100%;" +
      "}" +
      ".ap-onboard-btn {" +
      "  flex: 1 1 140px;" +
      "  max-width: 100%;" +
      "  padding: 10px 12px;" +
      "  border-radius: 9px;" +
      "  font: 600 0.84rem/1.25 inherit;" +
      "  cursor: pointer;" +
      "  text-align: center;" +
      "}" +
      ".ap-onboard-btn-primary {" +
      "  border: 1px solid var(--ap-brand, #0d7a5f);" +
      "  background: var(--ap-brand, #0d7a5f);" +
      "  color: #ffffff;" +
      "}" +
      ".ap-onboard-btn-primary:hover {" +
      "  background: var(--ap-brand-hover, #065f46);" +
      "  border-color: var(--ap-brand-hover, #065f46);" +
      "}" +
      ".ap-onboard-btn-secondary {" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  background: var(--ap-surface, #ffffff);" +
      "  color: var(--ap-ink, #1f2937);" +
      "}" +
      ".ap-onboard-status {" +
      "  margin: 10px 0 0;" +
      "  min-height: 1.2em;" +
      "  font-size: 0.8rem;" +
      "  color: var(--ap-muted, #5b6472);" +
      "}";
    document.head.appendChild(style);
  }

  function formatGuideText(role, completedFlags) {
    var lines = ["AdimPlan - " + role.label + " Getting Started Guide:"];
    role.steps.forEach(function (step, idx) {
      var mark = completedFlags[idx] ? "[x]" : "[ ]";
      lines.push(idx + 1 + ". " + mark + " " + step);
    });
    return lines.join("\n");
  }

  function mountOnboardingCard() {
    if (document.getElementById(CARD_ID)) return;
    var host = document.querySelector("main.card") || document.body;
    if (!host) return;

    injectStyles();
    var state = loadState();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.className = "ap-onboard-card";
    card.setAttribute("aria-labelledby", "ap-onboard-heading");

    var header = document.createElement("div");
    header.className = "ap-onboard-header";

    var heading = document.createElement("h2");
    heading.id = "ap-onboard-heading";
    heading.className = "ap-onboard-title";
    heading.textContent = "First-Time Onboarding Steps";

    var progress = document.createElement("span");
    progress.className = "ap-onboard-progress";

    header.appendChild(heading);
    header.appendChild(progress);

    var desc = document.createElement("p");
    desc.className = "ap-onboard-desc";
    desc.textContent =
      "Select your role below for a 3-step quick-start checklist.";

    var tablist = document.createElement("div");
    tablist.className = "ap-onboard-tabs";
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-label", "Onboarding role quick-guide");

    var panel = document.createElement("div");
    panel.id = "ap-onboard-panel";
    panel.setAttribute("role", "tabpanel");

    var list = document.createElement("ul");
    list.className = "ap-onboard-list";
    panel.appendChild(list);

    var actions = document.createElement("div");
    actions.className = "ap-onboard-actions";

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "ap-onboard-btn ap-onboard-btn-primary";
    copyBtn.textContent = "Copy Getting Started Guide";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ap-onboard-btn ap-onboard-btn-secondary";
    resetBtn.textContent = "Reset Steps";

    actions.appendChild(copyBtn);
    actions.appendChild(resetBtn);

    var statusMsg = document.createElement("p");
    statusMsg.className = "ap-onboard-status";
    statusMsg.setAttribute("role", "status");
    statusMsg.setAttribute("aria-live", "polite");

    var tabButtons = [];

    function getActiveRole() {
      return (
        ROLES.find(function (r) {
          return r.id === state.activeRole;
        }) || ROLES[0]
      );
    }

    function renderRoleContent() {
      var role = getActiveRole();
      var flags = state.completed[role.id] || [false, false, false];
      var doneCount = flags.filter(Boolean).length;

      progress.textContent = doneCount + " / " + role.steps.length + " done";

      tabButtons.forEach(function (btn, idx) {
        var isSelected = ROLES[idx].id === role.id;
        btn.setAttribute("aria-selected", isSelected ? "true" : "false");
        btn.tabIndex = isSelected ? 0 : -1;
      });

      panel.setAttribute("aria-labelledby", "ap-onboard-tab-" + role.id);
      list.textContent = "";

      role.steps.forEach(function (stepText, idx) {
        var li = document.createElement("li");
        li.className = "ap-onboard-item";

        var label = document.createElement("label");
        label.className = "ap-onboard-label";

        var checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "ap-onboard-check";
        checkbox.checked = Boolean(flags[idx]);

        var span = document.createElement("span");
        span.textContent = stepText;
        if (checkbox.checked) {
          span.className = "ap-onboard-step-done";
        }

        checkbox.addEventListener("change", function () {
          state.completed[role.id][idx] = checkbox.checked;
          saveState(state);
          renderRoleContent();
        });

        label.appendChild(checkbox);
        label.appendChild(span);
        li.appendChild(label);
        list.appendChild(li);
      });
    }

    ROLES.forEach(function (role, idx) {
      var tab = document.createElement("button");
      tab.type = "button";
      tab.id = "ap-onboard-tab-" + role.id;
      tab.className = "ap-onboard-tab";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "ap-onboard-panel");
      tab.textContent = role.label;

      tab.addEventListener("click", function () {
        state.activeRole = role.id;
        saveState(state);
        statusMsg.textContent = "";
        renderRoleContent();
      });

      tab.addEventListener("keydown", function (event) {
        var nextIndex = null;
        if (event.key === "ArrowRight") {
          nextIndex = (idx + 1) % ROLES.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (idx - 1 + ROLES.length) % ROLES.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          state.activeRole = ROLES[nextIndex].id;
          saveState(state);
          renderRoleContent();
          tabButtons[nextIndex].focus();
        }
      });

      tabButtons.push(tab);
      tablist.appendChild(tab);
    });

    copyBtn.addEventListener("click", async function () {
      var role = getActiveRole();
      var flags = state.completed[role.id] || [false, false, false];
      var guideText = formatGuideText(role, flags);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(guideText);
          statusMsg.textContent =
            role.label + " getting started guide copied to clipboard.";
        } else {
          statusMsg.textContent = "Clipboard is unavailable in this browser.";
        }
      } catch (_err) {
        statusMsg.textContent = "Unable to copy guide. Please copy manually.";
      }
    });

    resetBtn.addEventListener("click", function () {
      var role = getActiveRole();
      state.completed[role.id] = role.steps.map(function () {
        return false;
      });
      saveState(state);
      renderRoleContent();
      statusMsg.textContent = role.label + " steps have been reset.";
    });

    card.appendChild(header);
    card.appendChild(desc);
    card.appendChild(tablist);
    card.appendChild(panel);
    card.appendChild(actions);
    card.appendChild(statusMsg);

    var backLink = host.querySelector("a.back");
    if (backLink) {
      host.insertBefore(card, backLink);
    } else {
      host.appendChild(card);
    }

    renderRoleContent();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountOnboardingCard);
  } else {
    mountOnboardingCard();
  }
})();
