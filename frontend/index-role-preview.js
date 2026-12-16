/**
 * Interactive Role Workspace Preview for index.html.
 * Renders an accessible, theme-aware "Explore by Role" section with
 * Student, Coach, Parent, and Institution tabs.
 */
(function () {
  "use strict";

  var SECTION_ID = "explore-by-role";

  var ROLES = [
    {
      id: "student",
      label: "Student",
      headline: "Personal Study & Exam Workspace",
      description:
        "Stay on top of daily study plans, track mock exam scores, and review flashcards in one focused space.",
      capabilities: [
        "Daily study schedule and smart task tracking",
        "Mock exam net-score trends and topic breakdown",
        "Spaced-repetition flashcards and focus timer",
        "Direct messaging and feedback from your coach"
      ],
      href: "./student.html",
      cta: "Open Student Workspace"
    },
    {
      id: "coach",
      label: "Coach",
      headline: "Coaching & Cohort Management",
      description:
        "Build personalized study roadmaps, monitor student progress in real time, and automate weekly check-ins.",
      capabilities: [
        "Drag-and-drop weekly study plan templates",
        "Live student adherence and exam performance alerts",
        "Optical sheet scanning and instant error analysis",
        "Session notes, goals, and parent progress summaries"
      ],
      href: "./app.html",
      cta: "Open Coach Workspace"
    },
    {
      id: "parent",
      label: "Parent",
      headline: "Transparent Family Progress Portal",
      description:
        "Follow weekly study consistency, upcoming exam milestones, and coach updates without micromanaging.",
      capabilities: [
        "Clear weekly completion and attendance overview",
        "Exam score progression and milestone notifications",
        "Coach feedback highlights and action items",
        "Mobile-friendly summaries for quick daily check-ins"
      ],
      href: "./parent-portal.html",
      cta: "Open Parent Portal"
    },
    {
      id: "institution",
      label: "Institution",
      headline: "Multi-Coach & Campus Operations",
      description:
        "Standardize coaching quality across branches with centralized analytics, role permissions, and cohort reporting.",
      capabilities: [
        "Campus-wide student and coach performance dashboards",
        "Role-based access control and branch management",
        "Bulk student onboarding and curriculum templates",
        "Exportable institutional reports and readiness metrics"
      ],
      href: "./admin.html",
      cta: "Open Institution Admin"
    }
  ];

  function injectStyles() {
    if (document.getElementById("role-preview-styles")) return;

    var style = document.createElement("style");
    style.id = "role-preview-styles";
    style.textContent = [
      "#explore-by-role, #explore-by-role * { box-sizing: border-box; }",
      "#explore-by-role { max-width: 100%; overflow-x: hidden; padding: 56px 0; }",
      "#explore-by-role .rp-container { width: 100%; max-width: 1180px; margin: 0 auto; padding: 0 20px; }",
      "#explore-by-role .rp-header { margin-bottom: 24px; }",
      "#explore-by-role .rp-eyebrow { font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--brand-dark, #3730a3); margin: 0 0 6px; }",
      "#explore-by-role .rp-heading { font-size: clamp(1.5rem, 2.5vw, 2rem); font-weight: 700; color: var(--ink, #0f172a); margin: 0 0 8px; line-height: 1.25; }",
      "#explore-by-role .rp-subtitle { font-size: 1rem; color: var(--muted, #475569); margin: 0; max-width: 60ch; }",
      "#explore-by-role .rp-card { background: var(--surface, #ffffff); color: var(--ink, #0f172a); border: 1px solid var(--line, #e2e8f0); border-radius: var(--radius, 14px); box-shadow: var(--shadow, 0 8px 30px rgba(15, 23, 42, 0.06)); padding: 28px; max-width: 100%; }",
      "#explore-by-role .rp-tablist { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; max-width: 100%; }",
      "#explore-by-role .rp-tab { appearance: none; border: 1px solid var(--line, #e2e8f0); background: var(--bg, #fafaf9); color: var(--ink, #0f172a); padding: 10px 18px; border-radius: 999px; font-family: inherit; font-size: 0.95rem; font-weight: 600; line-height: 1.3; cursor: pointer; max-width: 100%; transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease; }",
      "#explore-by-role .rp-tab:hover { border-color: var(--brand, #4f46e5); }",
      "#explore-by-role .rp-tab[aria-selected='true'] { background: var(--brand-dark, #3730a3); color: #ffffff; border-color: var(--brand-dark, #3730a3); }",
      "#explore-by-role .rp-tab:focus-visible, #explore-by-role .rp-cta:focus-visible { outline: 2px solid var(--brand, #4f46e5); outline-offset: 2px; }",
      "#explore-by-role .rp-panel { display: block; max-width: 100%; }",
      "#explore-by-role .rp-panel-title { font-size: 1.3rem; font-weight: 700; color: var(--ink, #0f172a); margin: 0 0 8px; line-height: 1.3; }",
      "#explore-by-role .rp-panel-desc { font-size: 1rem; color: var(--muted, #475569); margin: 0 0 18px; max-width: 65ch; line-height: 1.55; }",
      "#explore-by-role .rp-list { list-style: none; padding: 0; margin: 0 0 22px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px 20px; max-width: 100%; }",
      "#explore-by-role .rp-list-item { display: flex; align-items: flex-start; gap: 8px; color: var(--ink, #0f172a); font-size: 0.95rem; line-height: 1.5; overflow-wrap: anywhere; }",
      "#explore-by-role .rp-bullet { color: var(--brand-dark, #3730a3); font-weight: 700; flex-shrink: 0; }",
      "#explore-by-role .rp-cta { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 20px; border-radius: 10px; background: var(--brand-dark, #3730a3); color: #ffffff; font-weight: 600; font-size: 0.95rem; text-decoration: none; max-width: 100%; transition: opacity 0.15s ease; }",
      "#explore-by-role .rp-cta:hover { opacity: 0.92; }",
      "@media (max-width: 640px) {",
      "  #explore-by-role { padding: 40px 0; }",
      "  #explore-by-role .rp-card { padding: 18px; }",
      "  #explore-by-role .rp-list { grid-template-columns: 1fr; }",
      "  #explore-by-role .rp-cta { width: 100%; }",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function renderRolePreview() {
    if (document.getElementById(SECTION_ID)) return;

    injectStyles();

    var section = document.createElement("section");
    section.id = SECTION_ID;
    section.className = "section";
    section.setAttribute("aria-labelledby", "rp-heading");

    var container = document.createElement("div");
    container.className = "rp-container";

    var header = document.createElement("div");
    header.className = "rp-header";

    var eyebrow = document.createElement("p");
    eyebrow.className = "rp-eyebrow";
    eyebrow.textContent = "Workspace Preview";

    var heading = document.createElement("h2");
    heading.id = "rp-heading";
    heading.className = "rp-heading";
    heading.textContent = "Explore by Role";

    var subtitle = document.createElement("p");
    subtitle.className = "rp-subtitle";
    subtitle.textContent =
      "Select a role to preview tailored capabilities and jump straight into the corresponding workspace.";

    header.appendChild(eyebrow);
    header.appendChild(heading);
    header.appendChild(subtitle);

    var card = document.createElement("div");
    card.className = "rp-card";

    var tablist = document.createElement("div");
    tablist.className = "rp-tablist";
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-labelledby", "rp-heading");

    var panel = document.createElement("div");
    panel.id = "rp-panel";
    panel.className = "rp-panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("tabindex", "0");

    var panelTitle = document.createElement("h3");
    panelTitle.className = "rp-panel-title";

    var panelDesc = document.createElement("p");
    panelDesc.className = "rp-panel-desc";

    var list = document.createElement("ul");
    list.className = "rp-list";

    var cta = document.createElement("a");
    cta.className = "rp-cta";

    panel.appendChild(panelTitle);
    panel.appendChild(panelDesc);
    panel.appendChild(list);
    panel.appendChild(cta);

    var tabButtons = [];

    function activateRole(index, focusTab) {
      var role = ROLES[index];
      if (!role) return;

      for (var i = 0; i < tabButtons.length; i++) {
        var isSelected = i === index;
        tabButtons[i].setAttribute("aria-selected", isSelected ? "true" : "false");
        tabButtons[i].setAttribute("tabindex", isSelected ? "0" : "-1");
      }

      panel.setAttribute("aria-labelledby", tabButtons[index].id);
      panelTitle.textContent = role.headline;
      panelDesc.textContent = role.description;

      while (list.firstChild) {
        list.removeChild(list.firstChild);
      }

      for (var j = 0; j < role.capabilities.length; j++) {
        var li = document.createElement("li");
        li.className = "rp-list-item";

        var bullet = document.createElement("span");
        bullet.className = "rp-bullet";
        bullet.setAttribute("aria-hidden", "true");
        bullet.textContent = "✓";

        var itemText = document.createElement("span");
        itemText.textContent = role.capabilities[j];

        li.appendChild(bullet);
        li.appendChild(itemText);
        list.appendChild(li);
      }

      cta.href = role.href;
      cta.textContent = role.cta;

      if (focusTab) {
        tabButtons[index].focus();
      }
    }

    ROLES.forEach(function (role, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "rp-tab-" + role.id;
      btn.className = "rp-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-controls", "rp-panel");
      btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      btn.setAttribute("tabindex", idx === 0 ? "0" : "-1");
      btn.textContent = role.label;

      btn.addEventListener("click", function () {
        activateRole(idx, false);
      });

      btn.addEventListener("keydown", function (event) {
        var nextIdx = null;
        if (event.key === "ArrowRight") {
          nextIdx = (idx + 1) % ROLES.length;
        } else if (event.key === "ArrowLeft") {
          nextIdx = (idx - 1 + ROLES.length) % ROLES.length;
        } else if (event.key === "Home") {
          nextIdx = 0;
        } else if (event.key === "End") {
          nextIdx = ROLES.length - 1;
        }

        if (nextIdx !== null) {
          event.preventDefault();
          activateRole(nextIdx, true);
        }
      });

      tabButtons.push(btn);
      tablist.appendChild(btn);
    });

    card.appendChild(tablist);
    card.appendChild(panel);
    container.appendChild(header);
    container.appendChild(card);
    section.appendChild(container);

    activateRole(0, false);

    var targetAnchor = document.getElementById("kimler-icin");
    var mainEl = document.querySelector("main");
    if (targetAnchor && targetAnchor.parentNode) {
      targetAnchor.parentNode.insertBefore(section, targetAnchor.nextSibling);
    } else if (mainEl) {
      mainEl.appendChild(section);
    } else {
      document.body.appendChild(section);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderRolePreview);
  } else {
    renderRolePreview();
  }
})();
