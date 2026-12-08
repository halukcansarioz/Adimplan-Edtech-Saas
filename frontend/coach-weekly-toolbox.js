(function () {
  "use strict";
  var STYLE_ID = "apWeeklyToolboxStyle";
  var PANEL_ID = "apWeeklyToolbox";
  var TASKS_KEY = "ap_coach_tasks_v1";

  var DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var EXTRA_ACTIVITIES = [
    { label: "Konu Tekrarı", cat: "Rutin" },
    { label: "Kitap Okuma (30 dk)", cat: "Rutin" },
    { label: "Genel Deneme", cat: "Deneme" },
    { label: "Branş Denemesi", cat: "Deneme" },
    { label: "Paragraf Rutini (25 soru)", cat: "Rutin" },
    { label: "Yanlış Defteri Tekrarı", cat: "Rutin" }
  ];
  var YKS_SUBJECTS = [
    "TYT Türkçe", "TYT Matematik", "TYT Geometri", "TYT Fizik", "TYT Kimya", "TYT Biyoloji",
    "TYT Tarih", "TYT Coğrafya", "TYT Felsefe", "TYT Din Kültürü",
    "AYT Matematik", "AYT Geometri", "AYT Fizik", "AYT Kimya", "AYT Biyoloji",
    "AYT Edebiyat", "AYT Tarih-1", "AYT Coğrafya-1", "AYT Tarih-2", "AYT Coğrafya-2",
    "AYT Felsefe Grubu", "AYT Din Kültürü", "YDT İngilizce"
  ];

  var state = { open: false, selectedDay: DAYS[0], search: "", activity: "Test Çöz" };

  function isRealAccount() { return document.documentElement.classList.contains("real-account"); }
  function loadJson(k, fb) {
    try { var v = JSON.parse(window.localStorage.getItem(k) || "null"); return v == null ? fb : v; } catch (_e) { return fb; }
  }
  function saveJson(k, v) {
    try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (_e) {}
  }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  }
  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function toast(msg) {
    var old = document.getElementById("apWtbToast");
    if (old) old.remove();
    var t = el("div", "ap-wtb-toast", msg);
    t.id = "apWtbToast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
    window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      ".ap-wtb-fab{position:fixed;right:18px;bottom:76px;z-index:9940;display:flex;flex-direction:column;gap:8px;align-items:flex-end}" +
      ".ap-wtb-btn{padding:10px 14px;border-radius:999px;border:1px solid #065f46;background:#0d7a5f;color:#fff;font-size:.84rem;font-weight:700;cursor:pointer;box-shadow:0 8px 20px rgba(6,78,59,.22)}" +
      ".ap-wtb-btn-pdf{background:#1e1b4b;border-color:#1e1b4b}" +
      "@media (max-width:640px){.ap-wtb-fab{flex-direction:row;right:84px;bottom:22px;gap:6px}.ap-wtb-btn{padding:8px 10px;font-size:.74rem;box-shadow:0 4px 12px rgba(6,78,59,.2)}}" +
      "#" + PANEL_ID + "{position:fixed;top:0;right:0;bottom:0;width:340px;max-width:92vw;background:#faf9f6;border-left:1px solid #e7e5e4;z-index:9950;padding:18px 16px 28px;overflow-y:auto;box-shadow:-12px 0 32px rgba(15,23,42,.12);box-sizing:border-box}" +
      "#" + PANEL_ID + "[hidden]{display:none}" +
      "#" + PANEL_ID + " *{box-sizing:border-box}" +
      ".ap-wtb-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}" +
      ".ap-wtb-title{margin:0;font-size:1rem;font-weight:800;color:#111827}" +
      ".ap-wtb-x{border:1px solid #d6d3d1;background:#fff;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer}" +
      ".ap-wtb-lbl{display:block;font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:#78716c;margin:12px 0 6px}" +
      ".ap-wtb-in,.ap-wtb-sel{width:100%;padding:8px 10px;border:1px solid #d6d3d1;border-radius:10px;font-size:.86rem;background:#fff;color:#111827}" +
      ".ap-wtb-pills{display:flex;flex-wrap:wrap;gap:6px}" +
      ".ap-wtb-pill{padding:6px 10px;border-radius:999px;border:1px solid #d6d3d1;background:#fff;color:#374151;font-size:.78rem;font-weight:600;cursor:pointer}" +
      ".ap-wtb-pill.on{background:#0d7a5f;border-color:#0d7a5f;color:#fff}" +
      ".ap-wtb-item{width:100%;text-align:left;padding:8px 11px;border-radius:10px;border:1px solid #e7e5e4;background:#fff;color:#111827;font-size:.84rem;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}" +
      ".ap-wtb-item:hover{background:#ecfdf5;border-color:#6ee7b7}" +
      ".ap-wtb-toast{position:fixed;right:18px;bottom:18px;z-index:10040;background:#064e3b;color:#fff;padding:10px 15px;border-radius:10px;font-size:.84rem;font-weight:600}" +
      "@media print{.ap-wtb-fab,#" + PANEL_ID + ",#apRealCoachSidebar,#apRcMobileBar{display:none!important}}";
    document.head.appendChild(s);
  }

  function addTask(subject, activity) {
    var tasks = loadJson(TASKS_KEY, []);
    tasks.unshift({
      id: "tk-" + Date.now(),
      day: state.selectedDay,
      subject: subject,
      activity: activity,
      date: todayIso(),
      done: false
    });
    saveJson(TASKS_KEY, tasks);
    toast(state.selectedDay + " eklendi: " + subject + " (" + activity + ")");
    window.dispatchEvent(new CustomEvent("ap:coach-data-updated", { detail: { type: "tasks" } }));
  }

  function renderPanel() {
    var panel = document.getElementById(PANEL_ID);
    if (!panel) return;
    panel.hidden = !state.open;
    if (!state.open) return;
    clearNode(panel);

    var hd = el("div", "ap-wtb-hd");
    hd.appendChild(el("h2", "ap-wtb-title", "YKS Ders & Görev Paleti"));
    var closeBtn = el("button", "ap-wtb-x", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Paleti kapat");
    closeBtn.addEventListener("click", function () { state.open = false; renderPanel(); });
    hd.appendChild(closeBtn);
    panel.appendChild(hd);

    var pdfBtn = el("button", "ap-wtb-item", "Haftalık Programı PDF / Yazdır");
    pdfBtn.type = "button";
    pdfBtn.style.background = "#1e1b4b";
    pdfBtn.style.color = "#fff";
    pdfBtn.style.borderColor = "#1e1b4b";
    pdfBtn.addEventListener("click", function () {
      state.open = false;
      renderPanel();
      window.setTimeout(function () { window.print(); }, 120);
    });
    panel.appendChild(pdfBtn);

    panel.appendChild(el("label", "ap-wtb-lbl", "Hedef Gün"));
    var dayPills = el("div", "ap-wtb-pills");
    DAYS.forEach(function (d) {
      var b = el("button", "ap-wtb-pill" + (state.selectedDay === d ? " on" : ""), d.slice(0, 3));
      b.type = "button";
      b.addEventListener("click", function () { state.selectedDay = d; renderPanel(); });
      dayPills.appendChild(b);
    });
    panel.appendChild(dayPills);

    panel.appendChild(el("label", "ap-wtb-lbl", "Hızlı Görevler (Tek Tık Ekle)"));
    EXTRA_ACTIVITIES.forEach(function (ex) {
      var b = el("button", "ap-wtb-item");
      b.type = "button";
      b.appendChild(el("span", "", ex.label));
      b.appendChild(el("span", "", "+"));
      b.addEventListener("click", function () { addTask(ex.label, ex.cat); });
      panel.appendChild(b);
    });

    panel.appendChild(el("label", "ap-wtb-lbl", "Ders Aktivitesi"));
    var actSel = el("select", "ap-wtb-sel");
    ["Test Çöz", "Konu Çalış", "Konu Tekrarı", "Branş Denemesi", "Video İzle"].forEach(function (a) {
      var o = document.createElement("option"); o.value = a; o.textContent = a; if (a === state.activity) o.selected = true; actSel.appendChild(o);
    });
    actSel.addEventListener("change", function () { state.activity = actSel.value; });
    panel.appendChild(actSel);

    panel.appendChild(el("label", "ap-wtb-lbl", "YKS Tüm Dersler (TYT · AYT · YDT)"));
    var sIn = el("input", "ap-wtb-in");
    sIn.placeholder = "Ders ara...";
    sIn.value = state.search;
    sIn.style.marginBottom = "8px";
    sIn.addEventListener("input", function () { state.search = sIn.value; renderPanel(); });
    panel.appendChild(sIn);

    var q = state.search.trim().toLowerCase();
    YKS_SUBJECTS.filter(function (s) { return !q || s.toLowerCase().indexOf(q) !== -1; }).forEach(function (sub) {
      var b = el("button", "ap-wtb-item");
      b.type = "button";
      b.appendChild(el("span", "", sub));
      b.appendChild(el("span", "", "+ Ekle"));
      b.addEventListener("click", function () { addTask(sub, state.activity); });
      panel.appendChild(b);
    });
  }

  function mount() {
    if (!isRealAccount()) return;
    injectStyles();
    if (!document.getElementById("apWtbFab")) {
      var fab = el("div", "ap-wtb-fab");
      fab.id = "apWtbFab";
      var openBtn = el("button", "ap-wtb-btn", "YKS Ders Paleti");
      openBtn.type = "button";
      openBtn.addEventListener("click", function () { state.open = !state.open; renderPanel(); });
      var pdfBtn = el("button", "ap-wtb-btn ap-wtb-btn-pdf", "Program PDF");
      pdfBtn.type = "button";
      pdfBtn.addEventListener("click", function () { window.print(); });
      fab.appendChild(openBtn);
      fab.appendChild(pdfBtn);
      document.body.appendChild(fab);
    }
    if (!document.getElementById(PANEL_ID)) {
      var p = el("aside");
      p.id = PANEL_ID;
      p.hidden = true;
      p.setAttribute("aria-label", "YKS Ders ve Görev Paleti");
      document.body.appendChild(p);
    }
  }

  var obs = new MutationObserver(function () { if (isRealAccount()) mount(); });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
