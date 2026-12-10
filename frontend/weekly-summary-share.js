(function () {
  "use strict";
const BTN_ID = "weeklySummaryShareBtn";
const MODAL_ID = "weeklySummaryShareModal";
const STYLE_ID = "weeklySummaryShareStyles";

function isLightTheme() {
const docTheme = document.documentElement.getAttribute("data-theme");
const bodyTheme = document.body ? document.body.getAttribute("data-theme") : "";
if (docTheme === "light" || bodyTheme === "light") return true;
if (docTheme === "dark" || bodyTheme === "dark") return false;
if (document.body && (document.body.classList.contains("light-theme") || document.body.classList.contains("light"))) return true;
if (document.documentElement.classList.contains("light")) return true;
return false;
}

function injectStyles() {
if (document.getElementById(STYLE_ID)) return;
const style = document.createElement("style");
style.id = STYLE_ID;
style.textContent = [
".wss-trigger-btn { display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:10px; border:1px solid rgba(99,102,241,0.45); background:linear-gradient(135deg,#4f46e5,#6366f1); color:#fff; font-weight:600; font-size:13px; cursor:pointer; transition:transform .15s,opacity .15s; }",
".wss-trigger-btn:hover { opacity:.92; transform:translateY(-1px); }",
".wss-overlay { position:fixed; inset:0; z-index:9999; background:rgba(15,23,42,0.72); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; padding:16px; }",
".wss-modal { width:100%; max-width:460px; border-radius:16px; background:#111827; color:#f8fafc; border:1px solid #334155; box-shadow:0 24px 48px rgba(0,0,0,0.45); padding:22px; font-family:inherit; }",
".wss-overlay.wss-light .wss-modal { background:#ffffff; color:#0f172a; border-color:#cbd5e1; box-shadow:0 20px 40px rgba(15,23,42,0.18); }",
".wss-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }",
".wss-title { margin:0; font-size:18px; font-weight:700; }",
".wss-close { background:transparent; border:none; color:inherit; font-size:22px; line-height:1; cursor:pointer; padding:4px 8px; border-radius:8px; }",
".wss-close:hover { background:rgba(148,163,184,0.18); }",
".wss-card { border-radius:12px; padding:14px; background:#1e293b; border:1px solid #334155; display:grid; gap:10px; margin-bottom:16px; }",
".wss-overlay.wss-light .wss-card { background:#f8fafc; border-color:#e2e8f0; }",
".wss-row { display:flex; justify-content:space-between; gap:12px; font-size:14px; border-bottom:1px dashed rgba(148,163,184,0.25); padding-bottom:8px; }",
".wss-row:last-child { border-bottom:none; padding-bottom:0; }",
".wss-label { opacity:.75; font-weight:500; }",
".wss-val { font-weight:700; text-align:right; }",
".wss-actions { display:grid; grid-template-columns:1fr; gap:8px; }",
".wss-btn { width:100%; padding:10px 14px; border-radius:10px; border:none; font-weight:600; font-size:14px; cursor:pointer; transition:opacity .15s; }",
".wss-btn:hover { opacity:.9; }",
".wss-btn-wa { background:#16a34a; color:#ffffff; }",
".wss-btn-print { background:#2563eb; color:#ffffff; }",
".wss-btn-copy { background:#334155; color:#f8fafc; }",
".wss-overlay.wss-light .wss-btn-copy { background:#e2e8f0; color:#0f172a; }",
".wss-feedback { margin-top:10px; font-size:13px; text-align:center; color:#22c55e; min-height:18px; font-weight:600; }",
"@media print { body * { visibility:hidden; } #weeklySummaryShareModal, #weeklySummaryShareModal * { visibility:visible; } #weeklySummaryShareModal { position:fixed; inset:0; background:#fff; } .wss-actions, .wss-close { display:none !important; } }"
].join("\n");
document.head.appendChild(style);
}
function firstText(selectors) {
for (let i = 0; i < selectors.length; i++) {
const el = document.querySelector(selectors[i]);
if (el && el.textContent && el.textContent.trim()) {
return el.textContent.trim();
}
}
return "";
}

function findMetricByKeyword(keywords) {
const metrics = document.querySelectorAll(".metrics .metric, .stat-card, .kpi-card");
for (let i = 0; i < metrics.length; i++) {
const txt = (metrics[i].textContent || "").toLowerCase();
for (let j = 0; j < keywords.length; j++) {
if (txt.indexOf(keywords[j]) !== -1) {
const val = metrics[i].querySelector("strong, .value, .stat-value");
if (val && val.textContent && val.textContent.trim()) {
return val.textContent.trim();
}
return metrics[i].textContent.replace(/\s+/g, " ").trim();
}
}
}
return "";
}

function collectSummaryData() {
const studentName =
firstText([
".student-name",
"#studentName",
"#activeStudentName",
"#profileName",
".user-name",
"[data-student-name]"
]) ||
localStorage.getItem("studentName") ||
localStorage.getItem("adimplan_student_name") ||
"Öğrenci";

let taskCompletion =
firstText([
"#taskCompletion",
"#tasksCompleted",
".task-summary",
"[data-task-completion]"
]) || findMetricByKeyword(["görev", "tamam", "task", "ilerleme"]);

if (!taskCompletion) {
const checks = document.querySelectorAll('.task-item input[type="checkbox"], [data-task-id] input[type="checkbox"]');
if (checks.length > 0) {
let done = 0;
for (let i = 0; i < checks.length; i++) {
if (checks[i].checked) done++;
}
taskCompletion = done + " / " + checks.length + " görev";
} else {
taskCompletion = "Güncel veri bekleniyor";
}
}

const examNet =
firstText([
"#examNet",
"#netSummary",
".exam-net",
"[data-exam-net]"
]) ||
findMetricByKeyword(["net", "deneme", "puan", "sınav"]) ||
"Güncel veri bekleniyor";

const dateStr = new Date().toLocaleDateString("tr-TR", {
day: "2-digit",
month: "long",
year: "numeric"
});

return { studentName, taskCompletion, examNet, dateStr };
}

function buildShareText(data) {
return [
"AdımPlan Haftalık Özet",
"Tarih: " + data.dateStr,
"Öğrenci: " + data.studentName,
"Görev Tamamlama: " + data.taskCompletion,
"Deneme Neti Özeti: " + data.examNet
].join("\n");
}

function copyText(text, onSuccess) {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
fallbackCopy(text, onSuccess);
});
} else {
fallbackCopy(text, onSuccess);
}
}

function fallbackCopy(text, onSuccess) {
const ta = document.createElement("textarea");
ta.value = text;
ta.style.position = "fixed";
ta.style.opacity = "0";
document.body.appendChild(ta);
ta.select();
try {
document.execCommand("copy");
onSuccess();
} finally {
document.body.removeChild(ta);
}
}

function createRow(labelText, valText) {
const row = document.createElement("div");
row.className = "wss-row";
const label = document.createElement("span");
label.className = "wss-label";
label.textContent = labelText;
const val = document.createElement("span");
val.className = "wss-val";
val.textContent = valText;
row.appendChild(label);
row.appendChild(val);
return row;
}

function openModal() {
const existing = document.getElementById(MODAL_ID);
if (existing) existing.remove();
injectStyles();

const data = collectSummaryData();
const shareText = buildShareText(data);

const overlay = document.createElement("div");
overlay.id = MODAL_ID;
overlay.className = "wss-overlay" + (isLightTheme() ? " wss-light" : "");
overlay.setAttribute("role", "dialog");
overlay.setAttribute("aria-modal", "true");

const modal = document.createElement("div");
modal.className = "wss-modal";

const header = document.createElement("div");
header.className = "wss-header";

const title = document.createElement("h3");
title.className = "wss-title";
title.textContent = "Haftalık Özet Kartı";

const closeBtn = document.createElement("button");
closeBtn.type = "button";
closeBtn.className = "wss-close";
closeBtn.setAttribute("aria-label", "Kapat");
closeBtn.textContent = "×";

header.appendChild(title);
header.appendChild(closeBtn);

const card = document.createElement("div");
card.className = "wss-card";
card.appendChild(createRow("Tarih", data.dateStr));
card.appendChild(createRow("Öğrenci", data.studentName));
card.appendChild(createRow("Görev Tamamlama", data.taskCompletion));
card.appendChild(createRow("Deneme Neti Özeti", data.examNet));

const actions = document.createElement("div");
actions.className = "wss-actions";

const waBtn = document.createElement("button");
waBtn.type = "button";
waBtn.className = "wss-btn wss-btn-wa";
waBtn.textContent = "WhatsApp ile Paylaş";
waBtn.addEventListener("click", function () {
const url = "https://wa.me/?text=" + encodeURIComponent(shareText);
window.open(url, "_blank", "noopener,noreferrer");
});

const printBtn = document.createElement("button");
printBtn.type = "button";
printBtn.className = "wss-btn wss-btn-print";
printBtn.textContent = "Yazdır / PDF";
printBtn.addEventListener("click", function () {
window.print();
});

const copyBtn = document.createElement("button");
copyBtn.type = "button";
copyBtn.className = "wss-btn wss-btn-copy";
copyBtn.textContent = "Özeti Kopyala";

const feedback = document.createElement("div");
feedback.className = "wss-feedback";

copyBtn.addEventListener("click", function () {
copyText(shareText, function () {
feedback.textContent = "Özet panoya kopyalandı!";
setTimeout(function () {
feedback.textContent = "";
}, 2500);
});
});

actions.appendChild(waBtn);
actions.appendChild(printBtn);
actions.appendChild(copyBtn);

modal.appendChild(header);
modal.appendChild(card);
modal.appendChild(actions);
modal.appendChild(feedback);
overlay.appendChild(modal);

function closeModal() {
overlay.remove();
document.removeEventListener("keydown", onEsc);
}

function onEsc(e) {
if (e.key === "Escape") closeModal();
}

closeBtn.addEventListener("click", closeModal);
overlay.addEventListener("click", function (e) {
if (e.target === overlay) closeModal();
});
document.addEventListener("keydown", onEsc);

document.body.appendChild(overlay);
}

function mountButton() {
const container =
document.querySelector(".parent-top-actions") ||
document.querySelector(".top-controls");
if (!container || document.getElementById(BTN_ID)) return;

const btn = document.createElement("button");
btn.type = "button";
btn.id = BTN_ID;
btn.className = "wss-trigger-btn";
btn.textContent = "Haftalık Özet";
btn.addEventListener("click", openModal);
container.appendChild(btn);
}

function init() {
injectStyles();
mountButton();
if (document.body && typeof MutationObserver !== "undefined") {
const observer = new MutationObserver(function () {
mountButton();
});
observer.observe(document.body, { childList: true, subtree: true });
}
}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();
  
