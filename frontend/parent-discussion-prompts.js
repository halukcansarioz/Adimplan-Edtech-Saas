(function () {
"use strict";

var STORAGE_KEY = "adimplan_parent_prompts";
var FOCUSES = [
{
id: "momentum",
label: "Weekly Momentum",
intro: "Celebrate steady effort before reviewing numbers.",
prompts: [
"Which study session felt most productive for you this week?",
"What small win are you proud of from your weekly plan?",
"Was there any topic that took longer than expected?"
]
},
{
id: "balance",
label: "Study Balance",
intro: "Check energy levels, sleep, and break routines.",
prompts: [
"Did your daily break schedule help you stay focused?",
"Are you getting enough rest on practice-test days?",
"What adjustment would make next week feel more manageable?"
]
},
{
id: "confidence",
label: "Exam Confidence",
intro: "Discuss mock exam takeaways without pressure.",
prompts: [
"Which subject area feels noticeably clearer after recent practice?",
"What kind of question tripped you up that we can review with your coach?",
"How confident do you feel about your pacing during timed sets?"
]
},
{
id: "support",
label: "Next Week Support",
intro: "Agree on practical ways to help at home.",
prompts: [
"How can I best support your quiet study blocks next week?",
"Do you need any materials or a check-in with your advisor?",
"What is your single top priority for the coming week?"
]
}
];

function loadFocus() {
try {
var saved = localStorage.getItem(STORAGE_KEY);
var valid = FOCUSES.some(function (f) { return f.id === saved; });
return valid ? saved : FOCUSES[0].id;
} catch (e) {
return FOCUSES[0].id;
}
}

function saveFocus(id) {
try {
localStorage.setItem(STORAGE_KEY, id);
} catch (e) {}
}

function createStyles() {
if (document.getElementById("adimplan-parent-prompts-styles")) return;
var style = document.createElement("style");
style.id = "adimplan-parent-prompts-styles";
style.textContent = [
".app-card{box-sizing:border-box;width:100%;max-width:760px;margin:1.5rem auto;padding:1.25rem;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:14px;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,0.06);}",
".app-title{margin:0 0 0.375rem;font-size:1.25rem;font-weight:700;color:#0f172a;line-height:1.3;}",
".app-sub{margin:0 0 1rem;font-size:0.935rem;color:#334155;line-height:1.5;}",
".app-tabs{display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;max-width:100%;}",
".app-tab{appearance:none;border:1px solid #94a3b8;background:#ffffff;color:#0f172a;padding:0.48rem 0.9rem;border-radius:999px;font-size:0.9rem;font-weight:600;cursor:pointer;max-width:100%;}",
".app-tab:hover{background:#f1f5f9;}",
".app-tab[aria-pressed='true']{background:#1e3a8a;border-color:#1e3a8a;color:#ffffff;}",
".app-tab:focus-visible,.app-btn:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}",
".app-box{box-sizing:border-box;width:100%;max-width:100%;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:1rem;margin-bottom:1rem;}",
".app-intro{margin:0 0 0.625rem;font-size:0.95rem;font-weight:600;color:#1e293b;}",
".app-list{margin:0;padding-left:1.25rem;color:#0f172a;line-height:1.6;}",
".app-actions{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;max-width:100%;}",
".app-btn{appearance:none;display:inline-block;text-decoration:none;border:1px solid #1e3a8a;background:#1e3a8a;color:#ffffff;padding:0.5rem 0.9rem;border-radius:8px;font-size:0.9rem;font-weight:600;cursor:pointer;max-width:100%;box-sizing:border-box;}",
".app-btn:hover{background:#1e40af;}",
".app-btn-wa{background:#166534;border-color:#166534;color:#ffffff;}",
".app-btn-wa:hover{background:#15803d;}",
".app-status{font-size:0.875rem;color:#1e3a8a;font-weight:600;min-height:1.25rem;}"
].join("");
document.head.appendChild(style);
}

function render() {
if (document.getElementById("adimplan-parent-prompts")) return;
createStyles();

var currentId = loadFocus();
var section = document.createElement("section");
section.id = "adimplan-parent-prompts";
section.className = "app-card";
section.setAttribute("aria-labelledby", "app-title");

var title = document.createElement("h2");
title.id = "app-title";
title.className = "app-title";
title.textContent = "Parent Check-In & Discussion Prompts";

var sub = document.createElement("p");
sub.className = "app-sub";
sub.textContent = "Choose a weekly focus area to guide a calm, supportive conversation with your student.";

var tabRow = document.createElement("div");
tabRow.className = "app-tabs";
tabRow.setAttribute("role", "group");
tabRow.setAttribute("aria-label", "Discussion focus areas");

var box = document.createElement("div");
box.className = "app-box";
var intro = document.createElement("p");
intro.className = "app-intro";
var list = document.createElement("ul");
list.className = "app-list";
box.appendChild(intro);
box.appendChild(list);

var actions = document.createElement("div");
actions.className = "app-actions";

var copyBtn = document.createElement("button");
copyBtn.type = "button";
copyBtn.className = "app-btn";
copyBtn.textContent = "Copy Prompts";

var waLink = document.createElement("a");
waLink.className = "app-btn app-btn-wa";
waLink.target = "_blank";
waLink.rel = "noopener noreferrer";
waLink.textContent = "Share via WhatsApp";

var status = document.createElement("span");
status.className = "app-status";
status.setAttribute("aria-live", "polite");

var buttons = [];

function getActiveFocus() {
return FOCUSES.filter(function (f) { return f.id === currentId; })[0] || FOCUSES[0];
}

function buildShareText(focus) {
return "Parent Check-In (" + focus.label + ")\n" + focus.prompts.map(function (p) {
return "- " + p;
}).join("\n");
}

function updateView() {
var focus = getActiveFocus();
buttons.forEach(function (item) {
item.btn.setAttribute("aria-pressed", item.id === focus.id ? "true" : "false");
});
intro.textContent = focus.intro;
list.textContent = "";
focus.prompts.forEach(function (text) {
var li = document.createElement("li");
li.textContent = text;
list.appendChild(li);
});
waLink.href = "https://wa.me/?text=" + encodeURIComponent(buildShareText(focus));
}

FOCUSES.forEach(function (focus) {
var btn = document.createElement("button");
btn.type = "button";
btn.className = "app-tab";
btn.textContent = focus.label;
btn.addEventListener("click", function () {
currentId = focus.id;
saveFocus(currentId);
status.textContent = "";
updateView();
});
buttons.push({ id: focus.id, btn: btn });
tabRow.appendChild(btn);
});

copyBtn.addEventListener("click", function () {
var text = buildShareText(getActiveFocus());
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(function () {
status.textContent = "Prompts copied to clipboard.";
}).catch(function () {
status.textContent = "Unable to copy automatically.";
});
} else {
status.textContent = "Clipboard is unavailable in this browser.";
}
});

actions.appendChild(copyBtn);
actions.appendChild(waLink);
actions.appendChild(status);

section.appendChild(title);
section.appendChild(sub);
section.appendChild(tabRow);
section.appendChild(box);
section.appendChild(actions);

updateView();

var main = document.querySelector("main");
var container = main || document.body;
container.appendChild(section);
}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", render);
} else {
render();
}
})();
