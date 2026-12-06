(function () {
  "use strict";

  var STYLE_ID = "apCoachHomeDashboardStyle";
  var ROOT_ID = "apCoachHomeDashboard";
  var WIDGETS_KEY = "adimplan_coach_dash_widgets_v1";
  var NOTES_KEY = "adimplan_coach_dash_notes_v1";
  var ACTIVITY_KEY = "adimplan_coach_dash_activity_v1";

  var WIDGET_DEFS = [
    { id: "today", label: "Bugünkü Seanslar" },
    { id: "shortcuts", label: "Hızlı Erişim" },
    { id: "calendar", label: "Takvim" },
    { id: "stars", label: "Haftanın Yıldızları" },
    { id: "notes", label: "Not Defteri" },
    { id: "activity", label: "Son Aktiviteler" }
  ];

  var MONTHS_TR = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];
  var DAYS_SHORT = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];

  var calDate = new Date();
  var customOpen = false;

  function isRealAccountActive() {
    return document.documentElement.classList.contains("real-account");
  }

  function loadJson(key, fb) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fb;
      var parsed = JSON.parse(raw);
      return parsed == null ? fb : parsed;
    } catch (_e) {
      return fb;
    }
  }

  function saveJson(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (_e) {}
  }

  function getWidgets() {
    var saved = loadJson(WIDGETS_KEY, {});
    var out = {};
    WIDGET_DEFS.forEach(function (w) {
      out[w.id] = saved[w.id] !== false;
    });
    return out;
  }

  function getCoachName() {
    var prof = loadJson("ap_coach_profile_v1", null);
    if (prof && prof.name) return String(prof.name);
    var u = loadJson("ivme_user", null) || loadJson("adimplan_user", null) || {};
    return String(u.full_name || u.name || "Koç");
  }

  function getStudents() {
    var keys = ["ap_coach_students_v1", "adimplan_coach_students", "ap_students_v1"];
    for (var i = 0; i < keys.length; i++) {
      var list = loadJson(keys[i], null);
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return [];
  }

  function getMeetings() {
    var list = loadJson("ap_coach_meetings_v1", null) || loadJson("adimplan_coach_sessions_v1", []);
    return Array.isArray(list) ? list : [];
  }

  function getTasks() {
    var list = loadJson("ap_coach_tasks_v1", []);
    return Array.isArray(list) ? list : [];
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function formatTrFullDate() {
    var d = new Date();
    return d.getDate() + " " + MONTHS_TR[d.getMonth()] + " " + d.getFullYear();
  }

  function greetingByHour() {
    var h = new Date().getHours();
    if (h < 12) return "Günaydın";
    if (h < 18) return "İyi Günler";
    return "İyi Akşamlar";
  }

  function initialsOf(name) {
    var p = String(name || "K").trim().split(/\s+/).filter(Boolean);
    if (p.length <= 1) return (p[0] || "K").slice(0, 2).toUpperCase();
    return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  }

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  }

  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  function clickSidebarLabel(label) {
    var sb = document.getElementById("apRealCoachSidebar");
    if (!sb) return;
    var links = sb.querySelectorAll("a.ap-rc-item, button.ap-rc-home");
    for (var i = 0; i < links.length; i++) {
      if ((links[i].textContent || "").trim() === label) {
        links[i].click();
        return;
      }
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      "#" + ROOT_ID + "{max-width:1200px;margin:0 auto;padding:22px 20px 64px;color:#1c1917;box-sizing:border-box}",
      "#" + ROOT_ID + " *{box-sizing:border-box}",
      ".ap-chd-hero{position:relative;overflow:hidden;border-radius:22px;padding:26px 28px;color:#faf9f6;background:linear-gradient(135deg,#053d2e 0%,#0d7a5f 58%,#0f766e 100%);box-shadow:0 16px 36px rgba(6,78,59,.18);margin-bottom:20px}",
      ".ap-chd-hero-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px}",
      ".ap-chd-hero-left{display:flex;align-items:center;gap:18px;min-width:0}",
      ".ap-chd-ring{position:relative;width:72px;height:72px;flex-shrink:0;display:flex;align-items:center;justify-content:center}",
      ".ap-chd-ring-init{position:absolute;font-size:1.25rem;font-weight:800;color:#fff}",
      ".ap-chd-eyebrow{font-size:.76rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#a7f3d0;margin-bottom:4px}",
      ".ap-chd-name{margin:0;font-family:var(--ap-font-sans,'Plus Jakarta Sans',system-ui,sans-serif);font-size:1.75rem;font-weight:700;color:#fff;line-height:1.15}",
      ".ap-chd-meta{margin:6px 0 0;font-size:.9rem;color:#d1fae5}",
      ".ap-chd-hero-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".ap-chd-pill-date{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);color:#fff;padding:8px 14px;border-radius:999px;font-size:.84rem;font-weight:600}",
      ".ap-chd-logout{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);color:#fff;padding:8px 14px;border-radius:999px;font-size:.84rem;font-weight:600;cursor:pointer}",
      ".ap-chd-logout:hover{background:rgba(255,255,255,.22)}",
      ".ap-chd-cmd-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;padding-top:18px;border-top:1px solid rgba(255,255,255,.16)}",
      ".ap-chd-cmd{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;font-size:.88rem;font-weight:700;border:none;cursor:pointer;transition:transform .12s ease,background .15s ease}",
      ".ap-chd-cmd-primary{background:#faf9f6;color:#064e3b}",
      ".ap-chd-cmd-primary:hover{background:#ecfdf5;transform:translateY(-1px)}",
      ".ap-chd-cmd-ghost{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.22)}",
      ".ap-chd-cmd-ghost:hover{background:rgba(255,255,255,.24)}",
      ".ap-chd-kpi-bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:10px;flex-wrap:wrap}",
      ".ap-chd-sec-title{font-size:.82rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#78716c;margin:0}",
      ".ap-chd-cust-btn{padding:6px 12px;border-radius:999px;border:1px solid #d6d3d1;background:#fff;color:#44403c;font-size:.8rem;font-weight:600;cursor:pointer}",
      ".ap-chd-cust-panel{background:#fff;border:1px solid #e7e5e4;border-radius:14px;padding:12px 16px;margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px}",
      ".ap-chd-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:20px}",
      ".ap-chd-kpi{background:#fff;border:1px solid #e7e5e4;border-top:3px solid #0d7a5f;border-radius:16px;padding:16px 18px;box-shadow:0 2px 8px rgba(15,23,42,.03);cursor:pointer;transition:transform .12s ease,box-shadow .15s ease;text-align:left}",
      ".ap-chd-kpi:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(15,23,42,.06)}",
      ".ap-chd-kpi-amber{border-top-color:#d97706}.ap-chd-kpi-blue{border-top-color:#2563eb}.ap-chd-kpi-rose{border-top-color:#e11d48}",
      ".ap-chd-kpi-lbl{font-size:.74rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#78716c}",
      ".ap-chd-kpi-val{font-size:1.85rem;font-weight:800;color:#111827;margin:4px 0 2px;line-height:1.1}",
      ".ap-chd-kpi-sub{font-size:.78rem;color:#78716c}",
      ".ap-chd-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:18px;align-items:start}",
      ".ap-chd-card{background:#fff;border:1px solid #e7e5e4;border-radius:18px;padding:20px;box-shadow:0 2px 10px rgba(15,23,42,.03);margin-bottom:18px}",
      ".ap-chd-card-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}",
      ".ap-chd-card-title{margin:0;font-size:1rem;font-weight:800;color:#1c1917}",
      ".ap-chd-shortcuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}",
      ".ap-chd-sc{background:#faf9f6;border:1px solid #e7e5e4;border-radius:14px;padding:14px;text-align:left;cursor:pointer;transition:border-color .15s ease,background .15s ease}",
      ".ap-chd-sc:hover{background:#ecfdf5;border-color:#6ee7b7}",
      ".ap-chd-sc-t{font-size:.88rem;font-weight:700;color:#111827;margin-bottom:3px}",
      ".ap-chd-sc-d{font-size:.76rem;color:#6b7280;line-height:1.4}",
      ".ap-chd-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}",
      ".ap-chd-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:.8rem;margin-top:8px}",
      ".ap-chd-cal-dh{font-weight:700;color:#78716c;padding:4px 0;font-size:.74rem}",
      ".ap-chd-cal-d{padding:6px 0;border-radius:8px;color:#374151;font-weight:600}",
      ".ap-chd-cal-d.today{background:#0d7a5f;color:#fff;font-weight:800}",
      ".ap-chd-in{width:100%;padding:9px 11px;border:1px solid #d6d3d1;border-radius:10px;font-size:.86rem;background:#fff;color:#111827;font-family:inherit}",
      ".ap-chd-btn-sm{padding:7px 12px;border-radius:9px;border:none;background:#0d7a5f;color:#fff;font-size:.82rem;font-weight:700;cursor:pointer}",
      ".ap-chd-btn-out{padding:6px 11px;border-radius:9px;border:1px solid #d6d3d1;background:#fff;color:#374151;font-size:.8rem;font-weight:600;cursor:pointer}",
      ".ap-chd-empty{padding:20px 10px;text-align:center;color:#78716c;font-size:.88rem}",
      ".ap-chd-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:12px;background:#faf9f6;border:1px solid #f1f5f9;margin-bottom:8px;font-size:.86rem}",
      "@media(max-width:960px){.ap-chd-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.ap-chd-layout{grid-template-columns:1fr}.ap-chd-shortcuts{grid-template-columns:repeat(2,minmax(0,1fr))}.ap-chd-g2{grid-template-columns:1fr}}",
      "@media(max-width:520px){#" + ROOT_ID + "{padding:14px 12px 48px}.ap-chd-hero{padding:20px 16px}.ap-chd-name{font-size:1.38rem}.ap-chd-kpis{grid-template-columns:1fr}.ap-chd-shortcuts{grid-template-columns:1fr}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  function buildRing(initials, pct) {
    var ns = "http://www.w3.org/2000/svg";
    var wrap = el("div", "ap-chd-ring");
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "72");
    svg.setAttribute("height", "72");
    svg.setAttribute("viewBox", "0 0 72 72");
    var bg = document.createElementNS(ns, "circle");
    bg.setAttribute("cx", "36"); bg.setAttribute("cy", "36"); bg.setAttribute("r", "30");
    bg.setAttribute("fill", "none"); bg.setAttribute("stroke", "rgba(255,255,255,0.2)"); bg.setAttribute("stroke-width", "6");
    var fg = document.createElementNS(ns, "circle");
    var circ = 2 * Math.PI * 30;
    fg.setAttribute("cx", "36"); fg.setAttribute("cy", "36"); fg.setAttribute("r", "30");
    fg.setAttribute("fill", "none"); fg.setAttribute("stroke", "#6ee7b7"); fg.setAttribute("stroke-width", "6");
    fg.setAttribute("stroke-linecap", "round");
    fg.setAttribute("stroke-dasharray", String(circ));
    fg.setAttribute("stroke-dashoffset", String(circ * (1 - pct / 100)));
    fg.setAttribute("transform", "rotate(-90 36 36)");
    svg.appendChild(bg); svg.appendChild(fg);
    wrap.appendChild(svg);
    wrap.appendChild(el("span", "ap-chd-ring-init", initials));
    return wrap;
  }

  function render() {
    var root = document.getElementById(ROOT_ID);
    if (!root || !isRealAccountActive()) return;
    clearNode(root);

    var name = getCoachName();
    var students = getStudents();
    var meetings = getMeetings();
    var tasks = getTasks();
    var today = todayIso();
    var todayMeetings = meetings.filter(function (m) { return m.date === today; });
    var pendingTasks = tasks.filter(function (t) { return !t.done; });
    var pct = students.length > 0 ? 100 : 0;
    var widgets = getWidgets();

    var hero = el("div", "ap-chd-hero");
    var hTop = el("div", "ap-chd-hero-top");
    var hLeft = el("div", "ap-chd-hero-left");
    hLeft.appendChild(buildRing(initialsOf(name), pct));
    var hTxt = el("div");
    hTxt.appendChild(el("div", "ap-chd-eyebrow", "ADIMPLAN KOÇ KOMUTA MERKEZİ"));
    hTxt.appendChild(el("h1", "ap-chd-name", greetingByHour() + ", " + name));
    hTxt.appendChild(el("p", "ap-chd-meta", students.length > 0
      ? (students.length + " kayıtlı öğrenci · Bugün " + todayMeetings.length + " görüşme · " + pendingTasks.length + " bekleyen görev")
      : "İlk öğrencini ekleyerek haftalık program, deneme analizi ve veli raporlarını hemen başlat."));
    hLeft.appendChild(hTxt);

    var hRight = el("div", "ap-chd-hero-right");
    hRight.appendChild(el("span", "ap-chd-pill-date", formatTrFullDate()));
    var outBtn = el("button", "ap-chd-logout", "Oturumu Kapat");
    outBtn.type = "button";
    outBtn.addEventListener("click", function () {
      var realOut = document.getElementById("logoutBtn") || document.querySelector("[data-action='logout']");
      if (realOut && realOut !== outBtn) { realOut.click(); return; }
      try { window.localStorage.removeItem("adimplan_token"); window.localStorage.removeItem("adimplan_user"); } catch (_e) {}
      window.location.href = "./login.html";
    });
    hRight.appendChild(outBtn);
    hTop.appendChild(hLeft); hTop.appendChild(hRight);
    hero.appendChild(hTop);

    var cmdRow = el("div", "ap-chd-cmd-row");
    var cmdTask = el("button", "ap-chd-cmd ap-chd-cmd-primary", "+ Görev Ekle");
    cmdTask.type = "button";
    cmdTask.addEventListener("click", function () {
      if (window.apCoachModals && window.apCoachModals.openTaskModal) window.apCoachModals.openTaskModal();
      else clickSidebarLabel("Haftalık Program");
    });
    var cmdMeet = el("button", "ap-chd-cmd ap-chd-cmd-ghost", "+ Görüşme Planla");
    cmdMeet.type = "button";
    cmdMeet.addEventListener("click", function () {
      if (window.apCoachModals && window.apCoachModals.openMeetingModal) window.apCoachModals.openMeetingModal();
      else clickSidebarLabel("Görüşmeler");
    });
    var cmdStu = el("button", "ap-chd-cmd ap-chd-cmd-ghost", "+ Öğrenci Ekle / Yönet");
    cmdStu.type = "button";
    cmdStu.addEventListener("click", function () { clickSidebarLabel("Öğrenciler"); });
    var cmdRep = el("button", "ap-chd-cmd ap-chd-cmd-ghost", "Haftalık Raporlar");
    cmdRep.type = "button";
    cmdRep.addEventListener("click", function () { clickSidebarLabel("Haftalık Raporlar"); });
    cmdRow.appendChild(cmdTask); cmdRow.appendChild(cmdMeet); cmdRow.appendChild(cmdStu); cmdRow.appendChild(cmdRep);
    hero.appendChild(cmdRow);
    root.appendChild(hero);

    var kBar = el("div", "ap-chd-kpi-bar");
    kBar.appendChild(el("h2", "ap-chd-sec-title", "Genel Durum"));
    var custBtn = el("button", "ap-chd-cust-btn", customOpen ? "Özelleştirmeyi Kapat" : "Paneli Özelleştir");
    custBtn.type = "button";
    custBtn.addEventListener("click", function () { customOpen = !customOpen; render(); });
    kBar.appendChild(custBtn);
    root.appendChild(kBar);

    if (customOpen) {
      var cp = el("div", "ap-chd-cust-panel");
      WIDGET_DEFS.forEach(function (w) {
        var lb = el("label"); lb.style.cssText = "display:inline-flex;align-items:center;gap:6px;font-size:.84rem;font-weight:600;cursor:pointer";
        var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = widgets[w.id];
        cb.addEventListener("change", function () {
          var next = getWidgets(); next[w.id] = cb.checked; saveJson(WIDGETS_KEY, next); render();
        });
        lb.appendChild(cb); lb.appendChild(document.createTextNode(w.label));
        cp.appendChild(lb);
      });
      root.appendChild(cp);
    }

    var kpis = el("div", "ap-chd-kpis");
    [
      { cls: "ap-chd-kpi ap-chd-kpi-blue", lbl: "TOPLAM ÖĞRENCİ", val: students.length, sub: "Öğrenciler listesine git →", target: "Öğrenciler" },
      { cls: "ap-chd-kpi", lbl: "BUGÜNKÜ SEANSLAR", val: todayMeetings.length, sub: "Görüşmeler takvimini aç →", target: "Görüşmeler" },
      { cls: "ap-chd-kpi ap-chd-kpi-amber", lbl: "BEKLEYEN GÖREVLER", val: pendingTasks.length, sub: "Haftalık programa git →", target: "Haftalık Program" },
      { cls: "ap-chd-kpi ap-chd-kpi-rose", lbl: "RİSK ALTINDA", val: 0, sub: "Deneme & yanlış analizi →", target: "Yanlış Analizi" }
    ].forEach(function (k) {
      var btn = el("button", k.cls);
      btn.type = "button";
      btn.appendChild(el("div", "ap-chd-kpi-lbl", k.lbl));
      btn.appendChild(el("div", "ap-chd-kpi-val", k.val));
      btn.appendChild(el("div", "ap-chd-kpi-sub", k.sub));
      btn.addEventListener("click", function () { clickSidebarLabel(k.target); });
      kpis.appendChild(btn);
    });
    root.appendChild(kpis);

    var layout = el("div", "ap-chd-layout");
    var colL = el("div");
    var colR = el("div");

    if (widgets.today) {
      var sCard = el("div", "ap-chd-card");
      var sHd = el("div", "ap-chd-card-hd");
      sHd.appendChild(el("h3", "ap-chd-card-title", "Bugünkü Seanslar"));
      var sAdd = el("button", "ap-chd-btn-out", "+ Seans Ekle"); sAdd.type = "button";
      sAdd.addEventListener("click", function () {
        if (window.apCoachModals && window.apCoachModals.openMeetingModal) window.apCoachModals.openMeetingModal();
        else clickSidebarLabel("Görüşmeler");
      });
      sHd.appendChild(sAdd); sCard.appendChild(sHd);
      if (todayMeetings.length === 0) {
        sCard.appendChild(el("div", "ap-chd-empty", "Bugün için planlanmış görüşme yok. Yeni bir seans planlayabilirsin."));
      } else {
        todayMeetings.forEach(function (m) {
          var row = el("div", "ap-chd-item");
          row.appendChild(el("strong", "", (m.start || "—") + " · " + (m.type || "Görüşme")));
          row.appendChild(el("span", "", m.notes || ""));
          sCard.appendChild(row);
        });
      }
      colL.appendChild(sCard);
    }

    if (widgets.shortcuts) {
      var scCard = el("div", "ap-chd-card");
      scCard.appendChild(el("h3", "ap-chd-card-title", "Çalışma Alanları"));
      var scGrid = el("div", "ap-chd-shortcuts"); scGrid.style.marginTop = "12px";
      [
        ["Haftalık Program", "7 günlük Kanban görev planı", function () { clickSidebarLabel("Haftalık Program"); }],
        ["Deneme Analitiği", "Öğrenci bazlı net trendleri", function () { clickSidebarLabel("Deneme Analitiği"); }],
        ["Fotoğraftan Optik", "Cevap anahtarı & ızgara okuma", function () { clickSidebarLabel("Fotoğraftan Optik"); }],
        ["Ödeme Takibi", "Aylık 4 seanslık öğrenci takibi", function () { clickSidebarLabel("Ödeme Takibi"); }],
        ["Kaynak Kütüphanem", "Yayınevi ve kitap atamaları", function () { clickSidebarLabel("Kaynak Kütüphanem"); }],
        ["Sınav Sihirbazı", "Online sınav & yorum/teklifler", function () { if (window.apCoachExt && window.apCoachExt.open) window.apCoachExt.open("exams"); }]
      ].forEach(function (sc) {
        var b = el("button", "ap-chd-sc"); b.type = "button";
        b.appendChild(el("div", "ap-chd-sc-t", sc[0]));
        b.appendChild(el("div", "ap-chd-sc-d", sc[1]));
        b.addEventListener("click", sc[2]);
        scGrid.appendChild(b);
      });
      scCard.appendChild(scGrid);
      colL.appendChild(scCard);
    }

    if (widgets.stars || widgets.activity) {
      var subGrid = el("div", "ap-chd-g2");
      if (widgets.stars) {
        var stCard = el("div", "ap-chd-card");
        stCard.appendChild(el("h3", "ap-chd-card-title", "Haftanın Yıldızları"));
        if (students.length === 0) {
          stCard.appendChild(el("div", "ap-chd-empty", "Öğrenci eklendiğinde haftalık görev sıralaması burada görünür."));
        } else {
          students.slice(0, 3).forEach(function (st, idx) {
            var r = el("div", "ap-chd-item");
            r.appendChild(el("strong", "", (idx + 1) + ". " + (st.name || st.full_name || "Öğrenci")));
            r.appendChild(el("span", "", (st.exam || "YKS").toUpperCase()));
            stCard.appendChild(r);
          });
        }
        subGrid.appendChild(stCard);
      }
      if (widgets.activity) {
        var acCard = el("div", "ap-chd-card");
        acCard.appendChild(el("h3", "ap-chd-card-title", "Son Aktiviteler"));
        var acts = loadJson(ACTIVITY_KEY, []);
        if (!Array.isArray(acts) || acts.length === 0) {
          acCard.appendChild(el("div", "ap-chd-empty", "Henüz yeni aktivite kaydı yok."));
        } else {
          acts.slice(0, 5).forEach(function (a) {
            var r = el("div", "ap-chd-item");
            r.appendChild(el("span", "", String(a.text || a)));
            acCard.appendChild(r);
          });
        }
        subGrid.appendChild(acCard);
      }
      colL.appendChild(subGrid);
    }

    if (widgets.calendar) {
      var calCard = el("div", "ap-chd-card");
      var cHd = el("div", "ap-chd-card-hd");
      cHd.appendChild(el("h3", "ap-chd-card-title", MONTHS_TR[calDate.getMonth()] + " " + calDate.getFullYear()));
      var nav = el("div"); nav.style.display = "flex"; nav.style.gap = "6px";
      var prev = el("button", "ap-chd-btn-out", "‹"); prev.type = "button";
      prev.addEventListener("click", function () { calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1); render(); });
      var next = el("button", "ap-chd-btn-out", "›"); next.type = "button";
      next.addEventListener("click", function () { calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1); render(); });
      nav.appendChild(prev); nav.appendChild(next); cHd.appendChild(nav);
      calCard.appendChild(cHd);

      var cg = el("div", "ap-chd-cal-grid");
      DAYS_SHORT.forEach(function (ds) { cg.appendChild(el("div", "ap-chd-cal-dh", ds)); });
      var firstDay = new Date(calDate.getFullYear(), calDate.getMonth(), 1);
      var offset = (firstDay.getDay() + 6) % 7;
      for (var o = 0; o < offset; o++) cg.appendChild(el("div", "", ""));
      var daysInMonth = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 0).getDate();
      var now = new Date();
      for (var d = 1; d <= daysInMonth; d++) {
        var isToday = d === now.getDate() && calDate.getMonth() === now.getMonth() && calDate.getFullYear() === now.getFullYear();
        cg.appendChild(el("div", "ap-chd-cal-d" + (isToday ? " today" : ""), d));
      }
      calCard.appendChild(cg);
      colR.appendChild(calCard);
    }

    if (widgets.notes) {
      var nCard = el("div", "ap-chd-card");
      nCard.appendChild(el("h3", "ap-chd-card-title", "Koç Not Defteri"));
      var nRow = el("div"); nRow.style.cssText = "display:flex;gap:8px;margin:12px 0";
      var nIn = el("input", "ap-chd-in"); nIn.placeholder = "Bugün için hızlı bir not ekle...";
      var nAdd = el("button", "ap-chd-btn-sm", "Ekle"); nAdd.type = "button";
      nAdd.addEventListener("click", function () {
        if (!nIn.value.trim()) return;
        var list = loadJson(NOTES_KEY, []);
        list.unshift({ id: "n-" + Date.now(), date: today, text: nIn.value.trim() });
        saveJson(NOTES_KEY, list); render();
      });
      nRow.appendChild(nIn); nRow.appendChild(nAdd); nCard.appendChild(nRow);

      var notes = loadJson(NOTES_KEY, []);
      if (!Array.isArray(notes) || notes.length === 0) {
        nCard.appendChild(el("div", "ap-chd-empty", "Henüz not yok."));
      } else {
        notes.slice(0, 5).forEach(function (nt) {
          var r = el("div", "ap-chd-item");
          r.appendChild(el("span", "", nt.text));
          var del = el("button", "ap-chd-btn-out", "×"); del.type = "button";
          del.addEventListener("click", function () {
            var upd = loadJson(NOTES_KEY, []).filter(function (x) { return x.id !== nt.id; });
            saveJson(NOTES_KEY, upd); render();
          });
          r.appendChild(del); nCard.appendChild(r);
        });
      }
      colR.appendChild(nCard);
    }

    layout.appendChild(colL);
    layout.appendChild(colR);
    root.appendChild(layout);
  }

  function mount() {
    if (!isRealAccountActive()) return;
    injectStyles();
    var root = document.getElementById(ROOT_ID);
    if (!root) {
      root = el("section");
      root.id = ROOT_ID;
      root.setAttribute("aria-label", "Koç Ana Paneli");
      var host = document.querySelector("#realAccountPanel .ap-main")
        || document.querySelector("#realAccountPanel main")
        || document.querySelector("main")
        || document.body;
      host.insertBefore(root, host.firstChild);
    }
    render();
  }

  var obs = new MutationObserver(function () {
    if (isRealAccountActive()) mount();
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  window.addEventListener("ap:coach-data-updated", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
