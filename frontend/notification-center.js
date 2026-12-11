(function () {
"use strict";
if (window.__apNotifCenterLoaded) return;
var path = (window.location && window.location.pathname) || "";
if (!/(student|parent-portal|app|admin)\.html$/i.test(path)) return;
window.__apNotifCenterLoaded = true;

var STORAGE_KEY = "adimplan_notif_read_ids";
var STYLE_ID = "ap-notif-center-style";

var NOTIFICATIONS = [
{
id: "notif-exam-upcoming",
category: "Deneme",
title: "Yaklaşan Deneme Sınavı",
body: "Hafta sonu planlanan deneme sınavı için hazırlıklarını kontrol et.",
time: "Bugün"
},
{
id: "notif-study-streak",
category: "Seri",
title: "Çalışma Serisi Devam Ediyor",
body: "Günlük çalışma hedefini tamamlayarak serini canlı tut.",
time: "2 saat önce"
},
{
id: "notif-weekly-task",
category: "Görev",
title: "Haftalık Görev Hatırlatması",
body: "Bu haftaya ait konu tekrarı ve soru çözümü görevlerin seni bekliyor.",
time: "Dün"
},
{
id: "notif-system-update",
category: "Sistem",
title: "Sistem Bildirimi",
body: "Uygulama içi bildirim merkezi artık tüm panellerde aktif.",
time: "Yeni"
}
];

function isLightTheme() {
var docTheme = document.documentElement.getAttribute("data-theme");
var bodyTheme = document.body ? document.body.getAttribute("data-theme") : "";
if (docTheme === "light" || bodyTheme === "light") return true;
if (docTheme === "dark" || bodyTheme === "dark") return false;
if (document.body && (document.body.classList.contains("light-theme") || document.body.classList.contains("light"))) return true;
if (document.documentElement.classList.contains("light")) return true;
return false;
}

function getReadIds() {
try {
var raw = localStorage.getItem(STORAGE_KEY);
var parsed = raw ? JSON.parse(raw) : [];
return Array.isArray(parsed) ? parsed : [];
} catch (e) {
return [];
}
}

function saveReadIds(ids) {
try {
localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
} catch (e) {}
}

function injectStyles() {
if (document.getElementById(STYLE_ID)) return;
var style = document.createElement("style");
style.id = STYLE_ID;
style.textContent =
".ap-notif-wrap{position:relative;display:inline-flex;align-items:center;z-index:1000}" +
".ap-notif-bell{position:relative;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer;padding:0;transition:background .15s ease,border-color .15s ease}" +
".ap-notif-bell:hover{background:#334155}" +
".ap-notif-bell.light{background:#ffffff;color:#0f172a;border-color:#cbd5e1}" +
".ap-notif-bell.light:hover{background:#f1f5f9}" +
".ap-notif-badge{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#ffffff;font-size:11px;font-weight:700;line-height:18px;text-align:center;box-sizing:border-box}" +
".ap-notif-badge[hidden]{display:none}" +
".ap-notif-drawer{position:fixed;top:64px;right:12px;width:360px;max-width:calc(100vw - 24px);max-height:calc(100vh - 88px);display:none;flex-direction:column;border-radius:14px;border:1px solid #334155;background:#111827;color:#f8fafc;box-shadow:0 20px 45px rgba(0,0,0,.45);overflow:hidden;z-index:10000;box-sizing:border-box}" +
".ap-notif-drawer.open{display:flex}" +
".ap-notif-drawer.light{background:#ffffff;color:#0f172a;border-color:#cbd5e1;box-shadow:0 20px 45px rgba(15,23,42,.15)}" +
".ap-notif-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;border-bottom:1px solid #1f2937}" +
".ap-notif-drawer.light .ap-notif-head{border-bottom-color:#e2e8f0}" +
".ap-notif-title{margin:0;font-size:14px;font-weight:700}" +
".ap-notif-actions{display:flex;align-items:center;gap:8px}" +
".ap-notif-mark-all{border:none;background:transparent;color:#38bdf8;font-size:12px;font-weight:600;cursor:pointer;padding:4px 6px;border-radius:6px}" +
".ap-notif-mark-all:hover{background:rgba(56,189,248,.12)}" +
".ap-notif-drawer.light .ap-notif-mark-all{color:#0284c7}" +
".ap-notif-close{border:none;background:transparent;color:inherit;font-size:18px;line-height:1;cursor:pointer;padding:2px 6px;border-radius:6px}" +
".ap-notif-list{overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:8px}" +
".ap-notif-item{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:10px;border:1px solid #1f2937;background:#1e293b;cursor:pointer;text-align:left;color:inherit;width:100%;box-sizing:border-box}" +
".ap-notif-item.read{opacity:.65;background:transparent}" +
".ap-notif-drawer.light .ap-notif-item{border-color:#e2e8f0;background:#f8fafc}" +
".ap-notif-drawer.light .ap-notif-item.read{background:transparent}" +
".ap-notif-item-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px}" +
".ap-notif-cat{font-weight:700;color:#38bdf8}" +
".ap-notif-drawer.light .ap-notif-cat{color:#0284c7}" +
".ap-notif-time{opacity:.7}" +
".ap-notif-item-title{font-size:13px;font-weight:600}" +
".ap-notif-item-body{font-size:12px;opacity:.85;line-height:1.4}";
document.head.appendChild(style);
}

function findMountTarget() {
var target = document.querySelector(".student-top-actions, .parent-top-actions, .top-controls, .top-actions");
if (target) return target;
var header = document.querySelector("header, .header, .topbar");
if (header) return header;
return document.body;
}

function init() {
if (document.getElementById("ap-notif-bell")) return;
injectStyles();

var mount = findMountTarget();
if (!mount) return;

var wrap = document.createElement("div");
wrap.className = "ap-notif-wrap";

var bell = document.createElement("button");
bell.id = "ap-notif-bell";
bell.type = "button";
bell.className = "ap-notif-bell";
bell.setAttribute("aria-expanded", "false");
bell.setAttribute("aria-controls", "ap-notif-drawer");
bell.innerHTML =
'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>' +
'<path d="M13.73 21a2 2 0 0 1-3.46 0"></path>' +
"</svg>" +
  '<span style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;">Bildirimler</span>';

var badge = document.createElement("span");
badge.id = "ap-notif-badge";
badge.className = "ap-notif-badge"; 
  badge.setAttribute("aria-hidden", "true");
bell.appendChild(badge);

var drawer = document.createElement("div");
drawer.id = "ap-notif-drawer";
drawer.className = "ap-notif-drawer";
drawer.setAttribute("role", "dialog");
drawer.setAttribute("aria-label", "Bildirim Merkezi");

var head = document.createElement("div");
head.className = "ap-notif-head";

var title = document.createElement("h2");
title.className = "ap-notif-title";
title.textContent = "Bildirimler";

var actions = document.createElement("div");
actions.className = "ap-notif-actions";

var markAllBtn = document.createElement("button");
markAllBtn.id = "ap-notif-mark-all";
markAllBtn.type = "button";
markAllBtn.className = "ap-notif-mark-all";
markAllBtn.textContent = "Tümünü Okundu İşaretle";

var closeBtn = document.createElement("button");
closeBtn.id = "ap-notif-close";
closeBtn.type = "button";
closeBtn.className = "ap-notif-close";
closeBtn.setAttribute("aria-label", "Kapat");
closeBtn.textContent = "×";

actions.appendChild(markAllBtn);
actions.appendChild(closeBtn);
head.appendChild(title);
head.appendChild(actions);

var list = document.createElement("div");
list.className = "ap-notif-list";

drawer.appendChild(head);
drawer.appendChild(list);

wrap.appendChild(bell);
if (mount === document.body) {
wrap.style.position = "fixed";
wrap.style.top = "14px";
wrap.style.right = "14px";
}
mount.appendChild(wrap);
document.body.appendChild(drawer);

function syncTheme() {
var light = isLightTheme();
bell.classList.toggle("light", light);
drawer.classList.toggle("light", light);
}

function render() {
var readIds = getReadIds();
var unreadCount = 0;
list.innerHTML = "";

NOTIFICATIONS.forEach(function (item) {
var isRead = readIds.indexOf(item.id) !== -1;
if (!isRead) unreadCount += 1;

var btn = document.createElement("button");
btn.type = "button";
btn.className = "ap-notif-item" + (isRead ? " read" : "");

var top = document.createElement("div");
top.className = "ap-notif-item-top";

var cat = document.createElement("span");
cat.className = "ap-notif-cat";
cat.textContent = item.category;

var time = document.createElement("span");
time.className = "ap-notif-time";
time.textContent = item.time;

top.appendChild(cat);
top.appendChild(time);

var itemTitle = document.createElement("div");
itemTitle.className = "ap-notif-item-title";
itemTitle.textContent = item.title;

var itemBody = document.createElement("div");
itemBody.className = "ap-notif-item-body";
itemBody.textContent = item.body;

btn.appendChild(top);
btn.appendChild(itemTitle);
btn.appendChild(itemBody);

btn.addEventListener("click", function () {
var current = getReadIds();
if (current.indexOf(item.id) === -1) {
current.push(item.id);
saveReadIds(current);
render();
}
});

list.appendChild(btn);
});

badge.textContent = String(unreadCount);
badge.hidden = unreadCount === 0;
}

function setOpen(open) {
syncTheme();
drawer.classList.toggle("open", open);
bell.setAttribute("aria-expanded", open ? "true" : "false");
}

bell.addEventListener("click", function (e) {
e.stopPropagation();
setOpen(!drawer.classList.contains("open"));
});

closeBtn.addEventListener("click", function () {
setOpen(false);
});

markAllBtn.addEventListener("click", function () {
var allIds = NOTIFICATIONS.map(function (n) {
return n.id;
});
saveReadIds(allIds);
render();
});

document.addEventListener("click", function (e) {
if (!drawer.classList.contains("open")) return;
if (!drawer.contains(e.target) && !bell.contains(e.target)) {
setOpen(false);
}
});

document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && drawer.classList.contains("open")) {
setOpen(false);
}
});

syncTheme();
render();
}

if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();
