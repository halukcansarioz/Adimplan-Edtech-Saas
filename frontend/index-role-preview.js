(function () {
"use strict";

var ROLES = [
{
id: "student",
label: "Student",
title: "Stay on top of weekly study blocks and exam goals",
summary: "Organize daily tasks, track practice test scores, and see clear progress toward your target score.",
highlights: [
"Adaptive weekly study planner with focus timers",
"Topic-level mastery tracking and weak-spot alerts",
"Real-time mock exam score and net trend charts"
],
ctaText: "Open Student Workspace",
ctaHref: "./app.html"
},
{
id: "coach",
label: "Coach",
title: "Manage every student cohort from a single dashboard",
summary: "Assign tailored study plans, review exam analytics, and spot students who need a check-in early.",
highlights: [
"Cohort risk signals and missed-goal notifications",
"One-click weekly plan templates and feedback notes",
"Session scheduling with shared student action items"
],
ctaText: "Open Coach Workspace",
ctaHref: "./coach.html"
},
{
id: "parent",
label: "Parent",
title: "Follow weekly momentum without micromanaging",
summary: "Get clear weekly summaries, attendance updates, and guided check-in prompts that support healthy habits.",
highlights: [
"Weekly completion rate and study streak overview",
"Guided conversation prompts for supportive check-ins",
"Direct milestone alerts shared by the study coach"
],
ctaText: "View Parent Report",
ctaHref: "./parent-report.html"
},
{
id: "institution",
label: "Institution",
title: "Scale structured coaching across classrooms and campuses",
summary: "Standardize curriculum pacing, monitor advisor workloads, and export campus-wide readiness reports.",
highlights: [
"Multi-campus cohort and advisor performance overview",
"Role-based access controls and audit-ready exports",
"Bulk student onboarding and readiness checklists"
],
ctaText: "Explore Institution Tools",
ctaHref: "./institution-portal.html"
}
];

function createStyles() {
if (document.getElementById("adimplan-role-preview-styles")) return;
var style = document.createElement("style");
style.id = "adimplan-role-preview-styles";
style.textContent = [
".arp-section{box-sizing:border-box;width:100%;max-width:100%;padding:2.5rem 1rem;background:#f8fafc;color:#0f172a;font-family:system-ui,-apple-system,sans-serif;}",
".arp-wrap{box-sizing:border-box;max-width:960px;width:100%;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;border-radius:16px;padding:1.5rem;box-shadow:0 4px 16px rgba(15,23,42,0.06);}",
".arp-heading{margin:0 0 0.375rem;font-size:1.5rem;line-height:1.25;color:#0f172a;font-weight:700;}",
".arp-sub{margin:0 0 1.25rem;font-size:1rem;line-height:1.5;color:#334155;}",
".arp-tabs{display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1.25rem;max-width:100%;}",
".arp-tab{appearance:none;border:1px solid #94a3b8;background:#ffffff;color:#0f172a;padding:0.55rem 1rem;border-radius:999px;font-size:0.95rem;font-weight:600;cursor:pointer;max-width:100%;}",
".arp-tab:hover{background:#f1f5f9;}",
".arp-tab:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}",
".arp-tab[aria-selected='true']{background:#1e3a8a;border-color:#1e3a8a;color:#ffffff;}",
".arp-panel{box-sizing:border-box;width:100%;max-width:100%;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:1.25rem;}",
".arp-title{margin:0 0 0.5rem;font-size:1.2rem;line-height:1.35;color:#0f172a;font-weight:700;}",
".arp-summary{margin:0 0 0.875rem;font-size:0.975rem;line-height:1.55;color:#334155;}",
".arp-list{margin:0 0 1rem;padding-left:1.25rem;color:#1e293b;line-height:1.6;}",
".arp-cta{display:inline-block;max-width:100%;box-sizing:border-box;background:#1e3a8a;color:#ffffff;text-decoration:none;font-weight:600;padding:0.625rem 1.125rem;border-radius:8px;font-size:0.95rem;}",
".arp-cta:hover{background:#1e40af;}",
".arp-cta:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}"
].join("");
document.head.appendChild(style);
}

function render() {
if (document.getElementById("adimplan-role-preview")) return;
createStyles();

var section = document.createElement("section");
section.id = "adimplan-role-preview";
section.className = "arp-section";
section.setAttribute("aria-labelledby", "arp-heading");

var wrap = document.createElement("div");
wrap.className = "arp-wrap";

var heading = document.createElement("h2");
heading.id = "arp-heading";
heading.className = "arp-heading";
heading.textContent = "Explore by Role";

var sub = document.createElement("p");
sub.className = "arp-sub";
sub.textContent = "Switch roles to preview how Adimplan adapts workflows for every member of your learning community.";

var tablist = document.createElement("div");
tablist.className = "arp-tabs";
tablist.setAttribute("role", "tablist");
tablist.setAttribute("aria-label", "Explore by Role");

var panel = document.createElement("div");
panel.className = "arp-panel";
panel.setAttribute("role", "tabpanel");
panel.tabIndex = 0;

var panelTitle = document.createElement("h3");
panelTitle.className = "arp-title";
var panelSummary = document.createElement("p");
panelSummary.className = "arp-summary";
var panelList = document.createElement("ul");
panelList.className = "arp-list";
var panelCta = document.createElement("a");
panelCta.className = "arp-cta";

panel.appendChild(panelTitle);
panel.appendChild(panelSummary);
panel.appendChild(panelList);
panel.appendChild(panelCta);

var buttons = [];

function selectRole(index) {
var role = ROLES[index];
buttons.forEach(function (btn, idx) {
var active = idx === index;
btn.setAttribute("aria-selected", active ? "true" : "false");
btn.tabIndex = active ? 0 : -1;
});
panel.id = "arp-panel-" + role.id;
panel.setAttribute("aria-labelledby", "arp-tab-" + role.id);
panelTitle.textContent = role.title;
panelSummary.textContent = role.summary;
panelList.textContent = "";
role.highlights.forEach(function (item) {
var li = document.createElement("li");
li.textContent = item;
panelList.appendChild(li);
});
panelCta.textContent = role.ctaText;
panelCta.href = role.ctaHref;
}

ROLES.forEach(function (role, index) {
var btn = document.createElement("button");
btn.type = "button";
btn.id = "arp-tab-" + role.id;
btn.className = "arp-tab";
btn.setAttribute("role", "tab");
btn.setAttribute("aria-controls", "arp-panel-" + role.id);
btn.textContent = role.label;
btn.addEventListener("click", function () {
selectRole(index);
});
btn.addEventListener("keydown", function (e) {
if (e.key === "ArrowRight") {
var next = (index + 1) % ROLES.length;
selectRole(next);
buttons[next].focus();
} else if (e.key === "ArrowLeft") {
var prev = (index - 1 + ROLES.length) % ROLES.length;
selectRole(prev);
buttons[prev].focus();
}
});
buttons.push(btn);
tablist.appendChild(btn);
});

selectRole(0);
wrap.appendChild(heading);
wrap.appendChild(sub);
wrap.appendChild(tablist);
wrap.appendChild(panel);
section.appendChild(wrap);

var main = document.querySelector("main");
var footer = document.querySelector("footer");
if (footer && footer.parentNode) {
footer.parentNode.insertBefore(section, footer);
} else if (main) {
main.appendChild(section);
} else {
document.body.appendChild(section);
}
}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", render);
} else {
render();
}
})();
