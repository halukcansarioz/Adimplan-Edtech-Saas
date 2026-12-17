(function () {
"use strict";

var STORAGE_KEY = "adimplan_security_checklist";
var ITEMS = [
{ id: "unique-pass", label: "Use a unique password of at least 12 characters not reused on other sites." },
{ id: "recovery-email", label: "Verify that your recovery email address is active and accessible." },
{ id: "two-factor", label: "Enable two-factor authentication or a backup sign-in method." },
{ id: "sign-out-shared", label: "Sign out of any shared or public devices after updating your password." },
{ id: "store-codes", label: "Save backup recovery codes in a secure password manager." }
];

function loadState() {
try {
var raw = localStorage.getItem(STORAGE_KEY);
var parsed = raw ? JSON.parse(raw) : {};
return parsed && typeof parsed === "object" ? parsed : {};
} catch (e) {
return {};
}
}

function saveState(state) {
try {
localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
} catch (e) {}
}

function createStyles() {
if (document.getElementById("adimplan-sec-checklist-styles")) return;
var style = document.createElement("style");
style.id = "adimplan-sec-checklist-styles";
style.textContent = [
".asc-card{box-sizing:border-box;width:100%;max-width:640px;margin:1.5rem auto;padding:1.25rem;background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:14px;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 4px 14px rgba(15,23,42,0.06);}",
".asc-title{margin:0 0 0.375rem;font-size:1.25rem;font-weight:700;color:#0f172a;line-height:1.3;}",
".asc-sub{margin:0 0 1rem;font-size:0.925rem;color:#334155;line-height:1.5;}",
".asc-progress-row{display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.4rem;font-size:0.875rem;font-weight:600;color:#1e293b;}",
".asc-bar-bg{box-sizing:border-box;width:100%;max-width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-bottom:1rem;}",
".asc-bar-fill{height:100%;width:0%;background:#1e3a8a;border-radius:999px;transition:width 0.2s ease;}",
".asc-list{list-style:none;margin:0 0 1rem;padding:0;display:flex;flex-direction:column;gap:0.625rem;}",
".asc-item{box-sizing:border-box;width:100%;max-width:100%;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:0.65rem 0.75rem;}",
".asc-label{display:flex;align-items:flex-start;gap:0.625rem;cursor:pointer;font-size:0.935rem;line-height:1.45;color:#0f172a;}",
".asc-checkbox{margin-top:0.2rem;width:18px;height:18px;flex-shrink:0;accent-color:#1e3a8a;cursor:pointer;}",
".asc-actions{display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;max-width:100%;}",
".asc-btn{appearance:none;border:1px solid #1e3a8a;background:#1e3a8a;color:#ffffff;padding:0.5rem 0.9rem;border-radius:8px;font-size:0.9rem;font-weight:600;cursor:pointer;max-width:100%;}",
".asc-btn:hover{background:#1e40af;}",
".asc-btn-sec{background:#ffffff;color:#0f172a;border-color:#64748b;}",
".asc-btn-sec:hover{background:#f1f5f9;}",
".asc-btn:focus-visible,.asc-checkbox:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}",
".asc-status{font-size:0.875rem;color:#1e3a8a;font-weight:600;min-height:1.25rem;}"
].join("");
document.head.appendChild(style);
}

function render() {
if (document.getElementById("adimplan-security-checklist")) return;
createStyles();

var state = loadState();
var section = document.createElement("section");
section.id = "adimplan-security-checklist";
section.className = "asc-card";
section.setAttribute("aria-labelledby", "asc-title");

var title = document.createElement("h2");
title.id = "asc-title";
title.className = "asc-title";
title.textContent = "Account Security & Recovery Checklist";

var sub = document.createElement("p");
sub.className = "asc-sub";
sub.textContent = "Complete these five steps after resetting your password to keep your account protected.";

var progRow = document.createElement("div");
progRow.className = "asc-progress-row";
var progLabel = document.createElement("span");
progLabel.textContent = "Completion";
var progCount = document.createElement("span");
progRow.appendChild(progLabel);
progRow.appendChild(progCount);

var barBg = document.createElement("div");
barBg.className = "asc-bar-bg";
barBg.setAttribute("role", "progressbar");
barBg.setAttribute("aria-valuemin", "0");
barBg.setAttribute("aria-valuemax", String(ITEMS.length));
barBg.setAttribute("aria-label", "Security checklist completion");
var barFill = document.createElement("div");
barFill.className = "asc-bar-fill";
barBg.appendChild(barFill);

var list = document.createElement("ul");
list.className = "asc-list";
var checkboxes = [];

function updateProgress() {
var done = ITEMS.filter(function (item) {
return Boolean(state[item.id]);
}).length;
var pct = Math.round((done / ITEMS.length) * 100);
progCount.textContent = done + " of " + ITEMS.length + " completed (" + pct + "%)";
barFill.style.width = pct + "%";
barBg.setAttribute("aria-valuenow", String(done));
}

ITEMS.forEach(function (item) {
var li = document.createElement("li");
li.className = "asc-item";
var label = document.createElement("label");
label.className = "asc-label";
var cb = document.createElement("input");
cb.type = "checkbox";
cb.className = "asc-checkbox";
cb.checked = Boolean(state[item.id]);
cb.addEventListener("change", function () {
state[item.id] = cb.checked;
saveState(state);
updateProgress();
});
var span = document.createElement("span");
span.textContent = item.label;
label.appendChild(cb);
label.appendChild(span);
li.appendChild(label);
list.appendChild(li);
checkboxes.push(cb);
});

var actions = document.createElement("div");
actions.className = "asc-actions";

var copyBtn = document.createElement("button");
copyBtn.type = "button";
copyBtn.className = "asc-btn";
copyBtn.textContent = "Copy Checklist";

var resetBtn = document.createElement("button");
resetBtn.type = "button";
resetBtn.className = "asc-btn asc-btn-sec";
resetBtn.textContent = "Reset";

var status = document.createElement("span");
status.className = "asc-status";
status.setAttribute("aria-live", "polite");

copyBtn.addEventListener("click", function () {
var lines = ITEMS.map(function (item) {
return (state[item.id] ? "[x] " : "[ ] ") + item.label;
});
var text = "Account Security & Recovery Checklist\n" + lines.join("\n");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(function () {
status.textContent = "Checklist copied to clipboard.";
}).catch(function () {
status.textContent = "Unable to copy automatically.";
});
} else {
status.textContent = "Clipboard is unavailable in this browser.";
}
});

resetBtn.addEventListener("click", function () {
state = {};
saveState(state);
checkboxes.forEach(function (cb) {
cb.checked = false;
});
updateProgress();
status.textContent = "Checklist reset.";
});

actions.appendChild(copyBtn);
actions.appendChild(resetBtn);
actions.appendChild(status);

section.appendChild(title);
section.appendChild(sub);
section.appendChild(progRow);
section.appendChild(barBg);
section.appendChild(list);
section.appendChild(actions);

updateProgress();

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
