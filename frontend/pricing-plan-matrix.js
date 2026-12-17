(function () {
  "use strict";

  // Prevent duplicate initialization if the script is loaded more than once
  if (document.getElementById("ap-plan-matrix-section")) {
    return;
  }

  var CATEGORIES = [
    "All",
    "Student Tools",
    "Coach & Parent",
    "Institution Admin"
  ];

  var PLANS = [
    {
      id: "starter",
      name: "Starter",
      audience: "Individual learners & solo mentors"
    },
    {
      id: "pro_coach",
      name: "Pro Coach",
      audience: "Active coaches & growing studios"
    },
    {
      id: "institution",
      name: "Institution",
      audience: "Schools, prep centers & multi-branch teams"
    }
  ];

  var FEATURES = [
    {
      name: "Weekly Study Planner & Goal Tracking",
      category: "Student Tools",
      values: {
        starter: "Included",
        pro_coach: "Included",
        institution: "Included"
      }
    },
    {
      name: "8 Exam Groups Curriculum Trees",
      category: "Student Tools",
      values: {
        starter: "Included",
        pro_coach: "Included",
        institution: "Included"
      }
    },
    {
      name: "Active Student Capacity",
      category: "Student Tools",
      values: {
        starter: "Up to 10 students",
        pro_coach: "Up to 50 students",
        institution: "Unlimited seats"
      }
    },
    {
      name: "Automated Mock Exam & Net Analytics",
      category: "Student Tools",
      values: {
        starter: "Basic summary",
        pro_coach: "Full topic breakdown",
        institution: "Multi-cohort analytics"
      }
    },
    {
      name: "Coach Feedback & Task Check-ins",
      category: "Coach & Parent",
      values: {
        starter: "Included",
        pro_coach: "Included",
        institution: "Included"
      }
    },
    {
      name: "Parent Weekly Progress Portal",
      category: "Coach & Parent",
      values: {
        starter: "Read-only summary",
        pro_coach: "Interactive portal & alerts",
        institution: "Branded parent portal"
      }
    },
    {
      name: "1-on-1 Coaching Session Scheduler",
      category: "Coach & Parent",
      values: {
        starter: "Not included",
        pro_coach: "Included",
        institution: "Included"
      }
    },
    {
      name: "Custom Program Export Templates",
      category: "Coach & Parent",
      values: {
        starter: "Not included",
        pro_coach: "Included",
        institution: "Shared team templates"
      }
    },
    {
      name: "Multi-Branch & Coach Role Management",
      category: "Institution Admin",
      values: {
        starter: "Not included",
        pro_coach: "Up to 3 coaches",
        institution: "Unlimited branches & roles"
      }
    },
    {
      name: "Optical Reader Batch Scanning",
      category: "Institution Admin",
      values: {
        starter: "Not included",
        pro_coach: "Not included",
        institution: "Included"
      }
    },
    {
      name: "Dedicated Onboarding & SLA Support",
      category: "Institution Admin",
      values: {
        starter: "Email support",
        pro_coach: "Priority support",
        institution: "Dedicated onboarding & SLA"
      }
    }
  ];

  function injectStyles() {
    if (document.getElementById("ap-plan-matrix-styles")) {
      return;
    }

    var style = document.createElement("style");
    style.id = "ap-plan-matrix-styles";
    style.textContent = [
      ".ap-matrix-section { max-width: 100%; box-sizing: border-box; margin: 2.5rem auto; padding: 0 1rem; }",
      ".ap-matrix-section *, .ap-matrix-section *::before, .ap-matrix-section *::after { box-sizing: border-box; }",
      ".ap-matrix-card { max-width: 960px; width: 100%; margin: 0 auto; background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-lg, 18px); box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.08)); padding: 1.5rem; overflow-wrap: break-word; }",
      "html.dark .ap-matrix-card, body.dark .ap-matrix-card { background: var(--ap-surface, #0f172a); color: var(--ap-ink, #f8fafc); border-color: var(--ap-border, #334155); }",
      ".ap-matrix-header { margin-bottom: 1.25rem; }",
      ".ap-matrix-title { margin: 0 0 0.375rem 0; font-size: 1.375rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      "html.dark .ap-matrix-title, body.dark .ap-matrix-title { color: var(--ap-ink, #f8fafc); }",
      ".ap-matrix-subtitle { margin: 0; font-size: 0.9375rem; color: #4b5563; }",
      "html.dark .ap-matrix-subtitle, body.dark .ap-matrix-subtitle { color: #cbd5e1; }",
      ".ap-matrix-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }",
      ".ap-matrix-filters { display: flex; flex-wrap: wrap; gap: 0.5rem; max-width: 100%; }",
      ".ap-matrix-btn { padding: 0.5rem 0.875rem; font-size: 0.875rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); border: 1px solid var(--ap-border, #d6d3d1); background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); cursor: pointer; transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease; }",
      "html.dark .ap-matrix-btn, body.dark .ap-matrix-btn { background: var(--ap-surface-2, #1e293b); color: var(--ap-ink, #f8fafc); border-color: var(--ap-border, #475569); }",
      ".ap-matrix-btn:focus-visible, .ap-matrix-copy-btn:focus-visible { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 2px; }",
      ".ap-matrix-btn[aria-pressed='true'] { background: #0d7a5f; color: #ffffff; border-color: #0d7a5f; }",
      "html.dark .ap-matrix-btn[aria-pressed='true'], body.dark .ap-matrix-btn[aria-pressed='true'] { background: #0f766e; color: #ffffff; border-color: #14b8a6; }",
      ".ap-matrix-plan-bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; padding: 0.875rem 1rem; margin-bottom: 1rem; background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); }",
      "html.dark .ap-matrix-plan-bar, body.dark .ap-matrix-plan-bar { background: var(--ap-surface-2, #1e293b); border-color: var(--ap-border, #334155); }",
      ".ap-matrix-plan-group { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }",
      ".ap-matrix-plan-label { font-size: 0.875rem; font-weight: 600; color: var(--ap-ink, #1f2937); margin-right: 0.25rem; }",
      "html.dark .ap-matrix-plan-label, body.dark .ap-matrix-plan-label { color: var(--ap-ink, #f8fafc); }",
      ".ap-matrix-copy-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }",
      ".ap-matrix-copy-btn { padding: 0.625rem 1rem; font-size: 0.875rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); border: 1px solid #0d7a5f; background: #0d7a5f; color: #ffffff; cursor: pointer; }",
      ".ap-matrix-copy-btn:hover { background: #0b6851; }",
      "html.dark .ap-matrix-copy-btn, body.dark .ap-matrix-copy-btn { background: #0f766e; border-color: #14b8a6; color: #ffffff; }",
      ".ap-matrix-status { font-size: 0.875rem; font-weight: 500; color: #065f46; min-height: 1.25rem; }",
      "html.dark .ap-matrix-status, body.dark .ap-matrix-status { color: #6ee7b7; }",
      ".ap-matrix-table-wrap { width: 100%; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); background: var(--ap-surface, #ffffff); }",
      "html.dark .ap-matrix-table-wrap, body.dark .ap-matrix-table-wrap { background: var(--ap-surface, #0f172a); border-color: var(--ap-border, #334155); }",
      ".ap-matrix-table { width: 100%; min-width: 620px; border-collapse: collapse; text-align: left; font-size: 0.9375rem; }",
      ".ap-matrix-table th, .ap-matrix-table td { padding: 0.875rem 1rem; border-bottom: 1px solid var(--ap-border, #e7e5e4); vertical-align: top; }",
      "html.dark .ap-matrix-table th, html.dark .ap-matrix-table td, body.dark .ap-matrix-table th, body.dark .ap-matrix-table td { border-bottom-color: var(--ap-border, #334155); }",
      ".ap-matrix-table thead th { background: var(--ap-surface-2, #f5f5f4); font-weight: 700; color: var(--ap-ink, #1f2937); }",
      "html.dark .ap-matrix-table thead th, body.dark .ap-matrix-table thead th { background: var(--ap-surface-2, #1e293b); color: var(--ap-ink, #f8fafc); }",
      ".ap-matrix-cat-badge { display: inline-block; padding: 0.2rem 0.5rem; font-size: 0.75rem; font-weight: 600; border-radius: 999px; background: var(--ap-surface-2, #f5f5f4); color: #374151; border: 1px solid var(--ap-border, #d6d3d1); }",
      "html.dark .ap-matrix-cat-badge, body.dark .ap-matrix-cat-badge { background: #1e293b; color: #e2e8f0; border-color: #475569; }",
      ".ap-matrix-col-selected { background: rgba(13, 122, 95, 0.08); }",
      "html.dark .ap-matrix-col-selected, body.dark .ap-matrix-col-selected { background: rgba(20, 184, 166, 0.14); }",
      ".ap-matrix-muted { color: #4b5563; }",
      "html.dark .ap-matrix-muted, body.dark .ap-matrix-muted { color: #cbd5e1; }",
      ".ap-matrix-empty { padding: 1.5rem; text-align: center; color: #4b5563; font-size: 0.9375rem; }",
      "html.dark .ap-matrix-empty, body.dark .ap-matrix-empty { color: #cbd5e1; }"
    ].join("\n");

    document.head.appendChild(style);
  }

  function hasDifferences(feature) {
    var s = feature.values.starter;
    var p = feature.values.pro_coach;
    var i = feature.values.institution;
    return s !== p || p !== i || s !== i;
  }

  function createElement(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function initPlanMatrix() {
    if (document.getElementById("ap-plan-matrix-section")) {
      return;
    }

    injectStyles();

    var state = {
      category: "All",
      differencesOnly: false,
      selectedPlanId: "pro_coach"
    };

    var section = createElement("section", "ap-matrix-section");
    section.id = "ap-plan-matrix-section";
    section.setAttribute("aria-labelledby", "ap-matrix-heading");

    var card = createElement("div", "ap-matrix-card");

    // Card header
    var header = createElement("div", "ap-matrix-header");
    var heading = createElement(
      "h2",
      "ap-matrix-title",
      "Compare Plans & Feature Matrix"
    );
    heading.id = "ap-matrix-heading";
    var subtitle = createElement(
      "p",
      "ap-matrix-subtitle",
      "Filter capabilities by category, highlight plan differences, and copy a summary of your selected plan."
    );
    header.appendChild(heading);
    header.appendChild(subtitle);
    card.appendChild(header);

    // Filter toolbar
    var toolbar = createElement("div", "ap-matrix-toolbar");
    var filterGroup = createElement("div", "ap-matrix-filters");
    filterGroup.setAttribute("role", "group");
    filterGroup.setAttribute("aria-label", "Feature category filter");

    var categoryButtons = [];
    CATEGORIES.forEach(function (cat) {
      var btn = createElement("button", "ap-matrix-btn", cat);
      btn.type = "button";
      btn.setAttribute("aria-pressed", cat === state.category ? "true" : "false");
      btn.addEventListener("click", function () {
        state.category = cat;
        updateControls();
        renderTable();
      });
      categoryButtons.push({ category: cat, el: btn });
      filterGroup.appendChild(btn);
    });

    var diffBtn = createElement("button", "ap-matrix-btn", "Differences Only");
    diffBtn.type = "button";
    diffBtn.setAttribute("aria-pressed", "false");
    diffBtn.addEventListener("click", function () {
      state.differencesOnly = !state.differencesOnly;
      updateControls();
      renderTable();
    });

    toolbar.appendChild(filterGroup);
    toolbar.appendChild(diffBtn);
    card.appendChild(toolbar);

    // Selected plan & copy summary bar
    var planBar = createElement("div", "ap-matrix-plan-bar");
    var planGroup = createElement("div", "ap-matrix-plan-group");
    planGroup.setAttribute("role", "group");
    planGroup.setAttribute("aria-label", "Select plan to summarize");

    var planLabel = createElement("span", "ap-matrix-plan-label", "Selected Plan:");
    planGroup.appendChild(planLabel);

    var planButtons = [];
    PLANS.forEach(function (plan) {
      var pBtn = createElement("button", "ap-matrix-btn", plan.name);
      pBtn.type = "button";
      pBtn.setAttribute(
        "aria-pressed",
        plan.id === state.selectedPlanId ? "true" : "false"
      );
      pBtn.addEventListener("click", function () {
        state.selectedPlanId = plan.id;
        statusText.textContent = "";
        updateControls();
        renderTable();
      });
      planButtons.push({ planId: plan.id, el: pBtn });
      planGroup.appendChild(pBtn);
    });

    var copyWrap = createElement("div", "ap-matrix-copy-wrap");
    var copyBtn = createElement(
      "button",
      "ap-matrix-copy-btn",
      "Copy Selected Plan Summary"
    );
    copyBtn.type = "button";

    var statusText = createElement("span", "ap-matrix-status", "");
    statusText.setAttribute("role", "status");
    statusText.setAttribute("aria-live", "polite");

    copyBtn.addEventListener("click", function () {
      var selectedPlan = PLANS.filter(function (p) {
        return p.id === state.selectedPlanId;
      })[0];
      if (!selectedPlan) return;

      var lines = [
        "AdimPlan Plan Summary: " + selectedPlan.name,
        "Best for: " + selectedPlan.audience,
        "Features:"
      ];

      getFilteredFeatures().forEach(function (feat) {
        lines.push("- " + feat.name + ": " + feat.values[selectedPlan.id]);
      });

      var summaryText = lines.join("\n");

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(summaryText)
          .then(function () {
            statusText.textContent =
              selectedPlan.name + " plan summary copied to clipboard.";
          })
          .catch(function () {
            statusText.textContent = "Unable to copy plan summary to clipboard.";
          });
      } else {
        statusText.textContent =
          "Clipboard access is not supported in this browser.";
      }
    });

    copyWrap.appendChild(copyBtn);
    copyWrap.appendChild(statusText);
    planBar.appendChild(planGroup);
    planBar.appendChild(copyWrap);
    card.appendChild(planBar);

    // Horizontally scrollable table container
    var tableWrap = createElement("div", "ap-matrix-table-wrap");
    tableWrap.setAttribute("role", "region");
    tableWrap.setAttribute("aria-label", "Plan comparison table");
    tableWrap.tabIndex = 0;

    var table = createElement("table", "ap-matrix-table");
    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");

    var thFeature = createElement("th", "", "Feature");
    thFeature.scope = "col";
    var thCategory = createElement("th", "", "Category");
    thCategory.scope = "col";
    headRow.appendChild(thFeature);
    headRow.appendChild(thCategory);

    var planHeaderCells = [];
    PLANS.forEach(function (plan) {
      var thPlan = createElement("th", "", plan.name);
      thPlan.scope = "col";
      planHeaderCells.push({ planId: plan.id, el: thPlan });
      headRow.appendChild(thPlan);
    });

    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement("tbody");
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    card.appendChild(tableWrap);

    section.appendChild(card);

    function getFilteredFeatures() {
      return FEATURES.filter(function (feat) {
        var matchesCategory =
          state.category === "All" || feat.category === state.category;
        var matchesDiff = !state.differencesOnly || hasDifferences(feat);
        return matchesCategory && matchesDiff;
      });
    }

    function updateControls() {
      categoryButtons.forEach(function (item) {
        item.el.setAttribute(
          "aria-pressed",
          item.category === state.category ? "true" : "false"
        );
      });

      diffBtn.setAttribute(
        "aria-pressed",
        state.differencesOnly ? "true" : "false"
      );

      planButtons.forEach(function (item) {
        item.el.setAttribute(
          "aria-pressed",
          item.planId === state.selectedPlanId ? "true" : "false"
        );
      });

      planHeaderCells.forEach(function (item) {
        if (item.planId === state.selectedPlanId) {
          item.el.classList.add("ap-matrix-col-selected");
        } else {
          item.el.classList.remove("ap-matrix-col-selected");
        }
      });
    }

    function renderTable() {
      while (tbody.firstChild) {
        tbody.removeChild(tbody.firstChild);
      }

      var rows = getFilteredFeatures();

      if (rows.length === 0) {
        var emptyRow = document.createElement("tr");
        var emptyCell = createElement(
          "td",
          "ap-matrix-empty",
          "No features match the selected filters."
        );
        emptyCell.colSpan = 2 + PLANS.length;
        emptyRow.appendChild(emptyCell);
        tbody.appendChild(emptyRow);
        return;
      }

      rows.forEach(function (feat) {
        var tr = document.createElement("tr");

        var tdName = createElement("th", "", feat.name);
        tdName.scope = "row";
        tr.appendChild(tdName);

        var tdCat = createElement("td", "", "");
        var badge = createElement("span", "ap-matrix-cat-badge", feat.category);
        tdCat.appendChild(badge);
        tr.appendChild(tdCat);

        PLANS.forEach(function (plan) {
          var val = feat.values[plan.id];
          var cls = plan.id === state.selectedPlanId ? "ap-matrix-col-selected" : "";
          if (val === "Not included") {
            cls = cls ? cls + " ap-matrix-muted" : "ap-matrix-muted";
          }
          var tdVal = createElement("td", cls, val);
          tr.appendChild(tdVal);
        });

        tbody.appendChild(tr);
      });
    }

    updateControls();
    renderTable();

    // Mount right after the pricing section or fallback to main/body
    var anchor = document.getElementById("fiyatlandirma");
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(section, anchor.nextSibling);
    } else {
      var main = document.querySelector("main") || document.body;
      main.appendChild(section);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlanMatrix);
  } else {
    initPlanMatrix();
  }
})();
