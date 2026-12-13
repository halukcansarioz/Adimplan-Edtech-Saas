/**
 * Interactive Exam Countdown & Quick Launch Bar for index.html.
 * Displays dynamic days remaining for YKS and LGS (rolling over to next year
 * after mid-June) along with quick launch links and persistent collapse state.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_countdown_collapsed";
  var STYLE_ID = "ap-exam-countdown-styles";
  var BAR_ID = "ap-exam-countdown-bar";

  var EXAMS = [
    { id: "yks", label: "YKS", month: 5, day: 21 },
    { id: "lgs", label: "LGS", month: 5, day: 14 },
  ];

  var QUICK_LINKS = [
    { label: "Score Calculator", href: "./puan-hesapla.html", primary: true },
    { label: "Study Planner", href: "./program.html", primary: false },
  ];

  /**
   * Calculate days remaining until the next mid-June exam date.
   * If the current year's mid-June date has already passed, roll over to next year.
   */
  function getDaysRemaining(monthIndex, dayOfMonth, referenceDate) {
    var now = referenceDate || new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var target = new Date(now.getFullYear(), monthIndex, dayOfMonth);

    if (target.getTime() < today.getTime()) {
      target = new Date(now.getFullYear() + 1, monthIndex, dayOfMonth);
    }

    var msPerDay = 1000 * 60 * 60 * 24;
    var diffDays = Math.ceil((target.getTime() - today.getTime()) / msPerDay);

    return {
      days: diffDays,
      year: target.getFullYear(),
    };
  }

  function readCollapsedState() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "true";
    } catch (_err) {
      return false;
    }
  }

  function saveCollapsedState(isCollapsed) {
    try {
      window.localStorage.setItem(STORAGE_KEY, isCollapsed ? "true" : "false");
    } catch (_err) {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + BAR_ID + " {",
      "  --ecb-bg: var(--ap-surface, var(--surface, #ffffff));",
      "  --ecb-bg-subtle: var(--ap-surface-2, var(--soft, #f1f5f9));",
      "  --ecb-ink: var(--ap-ink, var(--ink, #0f172a));",
      "  --ecb-muted: var(--ap-muted, var(--muted, #475569));",
      "  --ecb-border: var(--ap-border, var(--line, #cbd5e1));",
      "  --ecb-brand: var(--ap-brand, var(--brand, #4f46e5));",
      "  --ecb-brand-hover: var(--ap-brand-hover, var(--brand-dark, #3730a3));",
      "  --ecb-shadow: var(--ap-shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.06));",
      "  box-sizing: border-box;",
      "  width: 100%;",
      "  max-width: 100%;",
      "  padding: 12px 16px 0;",
      "  margin: 0 auto;",
      "}",
      "html.dark #" + BAR_ID + ",",
      "body.dark #" + BAR_ID + ",",
      "[data-theme='dark'] #" + BAR_ID + " {",
      "  --ecb-bg: var(--ap-surface, #111827);",
      "  --ecb-bg-subtle: var(--ap-surface-2, #1e293b);",
      "  --ecb-ink: var(--ap-ink, #f1f5f9);",
      "  --ecb-muted: var(--ap-muted, #94a3b8);",
      "  --ecb-border: var(--ap-border, rgba(148, 163, 184, 0.25));",
      "  --ecb-brand: #4f46e5;",
      "  --ecb-brand-hover: #4338ca;",
      "  --ecb-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);",
      "}",
      "#" + BAR_ID + " *, #" + BAR_ID + " *::before, #" + BAR_ID + " *::after {",
      "  box-sizing: border-box;",
      "}",
      ".ap-ecb-card {",
      "  width: 100%;",
      "  max-width: 1180px;",
      "  margin: 0 auto;",
      "  background: var(--ecb-bg);",
      "  color: var(--ecb-ink);",
      "  border: 1px solid var(--ecb-border);",
      "  border-radius: 14px;",
      "  box-shadow: var(--ecb-shadow);",
      "  padding: 14px 18px;",
      "}",
      ".ap-ecb-header {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  flex-wrap: wrap;",
      "}",
      ".ap-ecb-title {",
      "  margin: 0;",
      "  font-size: 0.95rem;",
      "  font-weight: 700;",
      "  color: var(--ecb-ink);",
      "  letter-spacing: -0.01em;",
      "}",
      ".ap-ecb-toggle {",
      "  appearance: none;",
      "  background: var(--ecb-bg-subtle);",
      "  color: var(--ecb-ink);",
      "  border: 1px solid var(--ecb-border);",
      "  border-radius: 8px;",
      "  padding: 6px 12px;",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  line-height: 1.3;",
      "  cursor: pointer;",
      "  min-height: 36px;",
      "}",
      ".ap-ecb-toggle:hover {",
      "  border-color: var(--ecb-brand);",
      "}",
      ".ap-ecb-toggle:focus-visible,",
      ".ap-ecb-link:focus-visible {",
      "  outline: 2px solid var(--ecb-brand);",
      "  outline-offset: 2px;",
      "}",
      ".ap-ecb-body {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 14px;",
      "  flex-wrap: wrap;",
      "  margin-top: 12px;",
      "  padding-top: 12px;",
      "  border-top: 1px solid var(--ecb-border);",
      "}",
      ".ap-ecb-body[hidden] {",
      "  display: none;",
      "}",
      ".ap-ecb-countdowns {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 10px;",
      "  flex-wrap: wrap;",
      "  max-width: 100%;",
      "}",
      ".ap-ecb-pill {",
      "  display: inline-flex;",
      "  align-items: baseline;",
      "  gap: 6px;",
      "  padding: 7px 12px;",
      "  border-radius: 10px;",
      "  background: var(--ecb-bg-subtle);",
      "  border: 1px solid var(--ecb-border);",
      "  max-width: 100%;",
      "}",
      ".ap-ecb-exam-name {",
      "  font-size: 0.8125rem;",
      "  font-weight: 700;",
      "  color: var(--ecb-ink);",
      "}",
      ".ap-ecb-days {",
      "  font-size: 0.9375rem;",
      "  font-weight: 800;",
      "  color: var(--ecb-ink);",
      "  font-variant-numeric: tabular-nums;",
      "}",
      ".ap-ecb-meta {",
      "  font-size: 0.75rem;",
      "  font-weight: 600;",
      "  color: var(--ecb-muted);",
      "}",
      ".ap-ecb-actions {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 10px;",
      "  flex-wrap: wrap;",
      "  max-width: 100%;",
      "}",
      ".ap-ecb-link {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 8px 14px;",
      "  border-radius: 9px;",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  text-decoration: none;",
      "  min-height: 40px;",
      "  transition: background-color 0.15s ease, border-color 0.15s ease;",
      "}",
      ".ap-ecb-link--primary {",
      "  background: var(--ecb-brand);",
      "  color: #ffffff;",
      "  border: 1px solid transparent;",
      "}",
      ".ap-ecb-link--primary:hover {",
      "  background: var(--ecb-brand-hover);",
      "}",
      ".ap-ecb-link--secondary {",
      "  background: var(--ecb-bg-subtle);",
      "  color: var(--ecb-ink);",
      "  border: 1px solid var(--ecb-border);",
      "}",
      ".ap-ecb-link--secondary:hover {",
      "  border-color: var(--ecb-brand);",
      "}",
      "@media (max-width: 640px) {",
      "  #" + BAR_ID + " {",
      "    padding: 10px 12px 0;",
      "  }",
      "  .ap-ecb-card {",
      "    padding: 12px 14px;",
      "  }",
      "  .ap-ecb-body {",
      "    flex-direction: column;",
      "    align-items: stretch;",
      "  }",
      "  .ap-ecb-actions {",
      "    width: 100%;",
      "  }",
      "  .ap-ecb-link {",
      "    flex: 1 1 auto;",
      "  }",
      "}",
    ].join("\n");

    document.head.appendChild(style);
  }

  function buildCountdownBar() {
    if (document.getElementById(BAR_ID)) return;

    injectStyles();

    var isCollapsed = readCollapsedState();

    var section = document.createElement("section");
    section.id = BAR_ID;
    section.setAttribute("aria-labelledby", "ap-ecb-heading");

    var card = document.createElement("div");
    card.className = "ap-ecb-card";

    var header = document.createElement("div");
    header.className = "ap-ecb-header";

    var heading = document.createElement("h2");
    heading.id = "ap-ecb-heading";
    heading.className = "ap-ecb-title";
    heading.textContent = "Exam Countdown & Quick Launch";

    var toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "ap-ecb-toggle";
    toggleBtn.setAttribute("aria-controls", "ap-ecb-body");

    var body = document.createElement("div");
    body.id = "ap-ecb-body";
    body.className = "ap-ecb-body";

    function syncCollapseUI(collapsed) {
      body.hidden = collapsed;
      toggleBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      toggleBtn.textContent = collapsed ? "Expand" : "Collapse";
    }

    syncCollapseUI(isCollapsed);

    toggleBtn.addEventListener("click", function () {
      isCollapsed = !isCollapsed;
      saveCollapsedState(isCollapsed);
      syncCollapseUI(isCollapsed);
    });

    header.appendChild(heading);
    header.appendChild(toggleBtn);

    var countdownList = document.createElement("div");
    countdownList.className = "ap-ecb-countdowns";

    EXAMS.forEach(function (exam) {
      var info = getDaysRemaining(exam.month, exam.day);
      var pill = document.createElement("div");
      pill.className = "ap-ecb-pill";

      var nameEl = document.createElement("span");
      nameEl.className = "ap-ecb-exam-name";
      nameEl.textContent = exam.label + " " + info.year;

      var daysEl = document.createElement("span");
      daysEl.className = "ap-ecb-days";
      daysEl.textContent = info.days === 0 ? "Today" : String(info.days);

      var metaEl = document.createElement("span");
      metaEl.className = "ap-ecb-meta";
      metaEl.textContent = info.days === 0 ? "" : info.days === 1 ? "day left" : "days left";

      pill.appendChild(nameEl);
      pill.appendChild(daysEl);
      if (metaEl.textContent) {
        pill.appendChild(metaEl);
      }
      countdownList.appendChild(pill);
    });

    var actions = document.createElement("div");
    actions.className = "ap-ecb-actions";

    QUICK_LINKS.forEach(function (item) {
      var link = document.createElement("a");
      link.className = item.primary ? "ap-ecb-link ap-ecb-link--primary" : "ap-ecb-link ap-ecb-link--secondary";
      link.href = item.href;
      link.textContent = item.label;
      actions.appendChild(link);
    });

    body.appendChild(countdownList);
    body.appendChild(actions);

    card.appendChild(header);
    card.appendChild(body);
    section.appendChild(card);

    var mainEl = document.querySelector("main");
    if (mainEl && mainEl.parentNode) {
      mainEl.parentNode.insertBefore(section, mainEl);
    } else {
      document.body.insertBefore(section, document.body.firstChild);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildCountdownBar);
  } else {
    buildCountdownBar();
  }
})();
