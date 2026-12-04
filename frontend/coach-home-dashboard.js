(function () {
  "use strict";

  var ROOT_ID = "apCoachHomeDashboard";
  var STYLE_ID = "apCoachHomeDashboardStyle";
  var WIDGETS_KEY = "adimplan_coach_dash_widgets_v1";
  var GOALS_KEY = "adimplan_coach_custom_goals_v1";
  var SESSIONS_KEY = "adimplan_coach_session_notes_v1";
  var DAILY_NOTES_KEY = "adimplan_coach_daily_notes_v1";
  var ACTIVITY_KEY = "adimplan_coach_activity_v1";
  var SVG_NS = "http://www.w3.org/2000/svg";

  var MONTHS_TR = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
  ];
  var DAYS_TR = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];

  var WIDGET_DEFS = [
    { id: "calendar", label: "Takvim" },
    { id: "quickActions", label: "Hızlı İşlemler" },
    { id: "todaySessions", label: "Bugünkü Seanslar" },
    { id: "weeklyStars", label: "Haftanın Yıldızları" },
    { id: "noteBoard", label: "Not Tablosu" },
    { id: "recentActivity", label: "Son Aktiviteler" },
  ];

  var calDate = new Date();
  var calYear = calDate.getFullYear();
  var calMonth = calDate.getMonth();
  var customizeOpen = false;
  var selectedNoteDate = toIsoDate(new Date());

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function makeIcon(paths, strokeColor) {
    var svg = svgEl("svg", {
      width: "18",
      height: "18",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: strokeColor || "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    });
    paths.forEach(function (d) {
      svg.appendChild(svgEl("path", { d: d }));
    });
    return svg;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function toIsoDate(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function formatTrDate(d) {
    return pad2(d.getDate()) + "." + pad2(d.getMonth() + 1) + "." + d.getFullYear();
  }

  function safeJsonParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function readList(key) {
    try {
      var val = safeJsonParse(localStorage.getItem(key), []);
      return Array.isArray(val) ? val : [];
    } catch (_e) {
      return [];
    }
  }

  function writeList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (_e) {}
  }

  function readWidgetPrefs() {
    var prefs = {};
    WIDGET_DEFS.forEach(function (w) {
      prefs[w.id] = true;
    });
    try {
      var saved = safeJsonParse(localStorage.getItem(WIDGETS_KEY), null);
      if (saved && typeof saved === "object") {
        WIDGET_DEFS.forEach(function (w) {
          if (typeof saved[w.id] === "boolean") prefs[w.id] = saved[w.id];
        });
      }
    } catch (_e) {}
    return prefs;
  }

  function saveWidgetPrefs(prefs) {
    try {
      localStorage.setItem(WIDGETS_KEY, JSON.stringify(prefs));
    } catch (_e) {}
  }

  function isRealAccountActive() {
    return document.documentElement.classList.contains("real-account");
  }

  function resolveCoachName() {
    try {
      var raw = localStorage.getItem("ivme_user");
      if (raw) {
        var u = JSON.parse(raw);
        if (u && (u.full_name || u.name || u.username || u.email)) {
          return String(u.full_name || u.name || u.username || u.email).trim();
        }
      }
    } catch (_e) {}
    if (window.__AP_USER__ && (window.__AP_USER__.full_name || window.__AP_USER__.name)) {
      return String(window.__AP_USER__.full_name || window.__AP_USER__.name).trim();
    }
    var domName = document.querySelector("[data-user-name], .ap-sb-user-name");
    if (domName && domName.textContent && domName.textContent.trim()) {
      return domName.textContent.trim();
    }
    return "Koç";
  }

  function triggerLogout() {
    var btn = document.querySelector("[data-logout]");
    if (btn && typeof btn.click === "function") {
      btn.click();
      return;
    }
    try {
      localStorage.removeItem("ivme_user");
      localStorage.removeItem("ivme_token");
    } catch (_e) {}
    window.location.reload();
  }

  function logActivity(text) {
    var items = readList(ACTIVITY_KEY);
    var now = new Date();
    items.unshift({
      id: "act_" + Date.now(),
      text: String(text || ""),
      time: pad2(now.getHours()) + ":" + pad2(now.getMinutes()),
      date: formatTrDate(now),
    });
    if (items.length > 30) items = items.slice(0, 30);
    writeList(ACTIVITY_KEY, items);
  }

  function computeMetrics() {
    var goals = readList(GOALS_KEY);
    var sessions = readList(SESSIONS_KEY);
    var studentMap = Object.create(null);
    var pendingCount = 0;

    goals.forEach(function (g) {
      if (!g || typeof g !== "object") return;
      var sName = String(g.studentName || g.student || g.name || "").trim();
      var done = Boolean(g.done || g.completed || Number(g.progress) >= 100);
      if (!done) pendingCount += 1;
      if (sName) {
        if (!studentMap[sName]) {
          studentMap[sName] = { name: sName, total: 0, done: 0 };
        }
        studentMap[sName].total += 1;
        if (done) studentMap[sName].done += 1;
      }
    });

    sessions.forEach(function (s) {
      if (!s || typeof s !== "object") return;
      var sName = String(s.studentName || s.student || s.name || "").trim();
      if (sName && !studentMap[sName]) {
        studentMap[sName] = { name: sName, total: 0, done: 0 };
      }
    });

    var students = Object.keys(studentMap).map(function (k) {
      return studentMap[k];
    });
    var totalStudents = students.length;
    var activeStudents = 0;
    var atRiskStudents = 0;

    students.forEach(function (st) {
      var ratio = st.total > 0 ? st.done / st.total : 0;
      if (st.done > 0) activeStudents += 1;
      if (st.total > 0 && ratio < 0.3) atRiskStudents += 1;
    });

    var pct = totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0;
    return {
      totalStudents: totalStudents,
      pendingCount: pendingCount,
      activeStudents: activeStudents,
      atRiskStudents: atRiskStudents,
      pct: pct,
      students: students,
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "#" + ROOT_ID + "{box-sizing:border-box;width:100%;max-width:100%;overflow-x:hidden;background:#faf9f6;padding:20px;color:#1f2937;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;}" +
      "#" + ROOT_ID + " *{box-sizing:border-box;}" +
      ".ap-chd-card{background:#ffffff;border:1px solid #eceae2;border-radius:16px;padding:18px;box-shadow:0 2px 10px rgba(15,23,42,0.04);min-width:0;max-width:100%;}" +
      ".ap-chd-hero{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px;}" +
      ".ap-chd-hero-left{display:flex;align-items:center;gap:16px;min-width:0;flex:1 1 260px;}" +
      ".ap-chd-ring-wrap{position:relative;width:68px;height:68px;flex-shrink:0;display:flex;align-items:center;justify-content:center;}" +
      ".ap-chd-ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;}" +
      ".ap-chd-initial{font-size:18px;font-weight:700;color:#065f46;line-height:1;}" +
      ".ap-chd-pct{font-size:11px;font-weight:700;color:#059669;margin-top:2px;}" +
      ".ap-chd-hero-info{min-width:0;flex:1;}" +
      ".ap-chd-coach-name{margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#111827;word-break:break-word;}" +
      ".ap-chd-active-line{margin:4px 0 8px;font-size:13px;color:#4b5563;}" +
      ".ap-chd-bar-track{width:100%;max-width:320px;height:8px;background:#e5e7eb;border-radius:999px;overflow:hidden;}" +
      ".ap-chd-bar-fill{height:100%;background:#10b981;border-radius:999px;transition:width .3s ease;}" +
      ".ap-chd-hero-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}" +
      ".ap-chd-date-pill{background:#e0f2fe;color:#0369a1;font-size:13px;font-weight:600;padding:7px 12px;border-radius:999px;white-space:nowrap;}" +
      ".ap-chd-logout-btn{background:#fff;border:1px solid #d1d5db;color:#374151;font-size:13px;font-weight:600;padding:7px 14px;border-radius:10px;cursor:pointer;white-space:nowrap;}" +
      ".ap-chd-logout-btn:hover{background:#f3f4f6;}" +
      ".ap-chd-metrics-bar{display:flex;align-items:stretch;gap:12px;margin-bottom:16px;flex-wrap:wrap;}" +
      ".ap-chd-metrics-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;flex:1 1 600px;min-width:0;}" +
      ".ap-chd-metric-card{display:flex;align-items:center;gap:12px;padding:14px 16px;}" +
      ".ap-chd-metric-icon{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}" +
      ".ap-chd-m-blue{background:#dbeafe;color:#2563eb;}" +
      ".ap-chd-m-amber{background:#fef3c7;color:#d97706;}" +
      ".ap-chd-m-emerald{background:#d1fae5;color:#059669;}" +
      ".ap-chd-m-red{background:#fee2e2;color:#dc2626;}" +
      ".ap-chd-metric-label{font-size:11px;font-weight:700;letter-spacing:0.04em;color:#6b7280;}" +
      ".ap-chd-metric-val{font-size:22px;font-weight:700;color:#111827;line-height:1.2;}" +
      ".ap-chd-cust-wrap{position:relative;display:flex;align-items:center;}" +
      ".ap-chd-cust-btn{display:inline-flex;align-items:center;gap:8px;background:#ffffff;border:1px solid #d1d5db;border-radius:12px;padding:10px 14px;font-size:13px;font-weight:600;color:#374151;cursor:pointer;white-space:nowrap;}" +
      ".ap-chd-cust-badge{background:#f3f4f6;color:#4b5563;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;}" +
      ".ap-chd-cust-menu{position:absolute;top:100%;right:0;margin-top:6px;width:230px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:10px;box-shadow:0 10px 25px rgba(0,0,0,0.1);z-index:50;}" +
      ".ap-chd-cust-item{display:flex;align-items:center;gap:8px;padding:6px 4px;font-size:13px;color:#1f2937;cursor:pointer;}" +
      ".ap-chd-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:16px;}" +
      ".ap-chd-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;}" +
      ".ap-chd-card-title{margin:0;font-size:15px;font-weight:700;color:#111827;}" +
      ".ap-chd-pill{background:#f3f4f6;color:#374151;font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap;}" +
      ".ap-chd-cal-nav{display:flex;align-items:center;gap:6px;}" +
      ".ap-chd-cal-btn{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;width:28px;height:28px;cursor:pointer;font-weight:700;color:#374151;}" +
      ".ap-chd-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;}" +
      ".ap-chd-cal-dow{font-size:11px;font-weight:700;color:#6b7280;padding:4px 0;}" +
      ".ap-chd-cal-day{font-size:12px;padding:6px 0;border-radius:999px;color:#374151;}" +
      ".ap-chd-cal-today{background:#2563eb;color:#ffffff;font-weight:700;}" +
      ".ap-chd-legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid #f3f4f6;}" +
      ".ap-chd-legend-item{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#4b5563;}" +
      ".ap-chd-dot{width:8px;height:8px;border-radius:50%;display:inline-block;}" +
      ".ap-chd-qa-list{display:flex;flex-direction:column;gap:10px;}" +
      ".ap-chd-qa-btn{width:100%;background:#059669;color:#ffffff;border:none;border-radius:12px;padding:11px 14px;font-size:13px;font-weight:600;cursor:pointer;text-align:left;}" +
      ".ap-chd-qa-btn:hover{background:#047857;}" +
      ".ap-chd-empty{font-size:13px;color:#6b7280;margin:8px 0;}" +
      ".ap-chd-list{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none;}" +
      ".ap-chd-list-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;background:#faf9f6;border:1px solid #eceae2;border-radius:10px;font-size:13px;}" +
      ".ap-chd-note-form{display:flex;flex-direction:column;gap:8px;margin-bottom:10px;}" +
      ".ap-chd-note-row{display:flex;gap:8px;min-width:0;}" +
      ".ap-chd-input{width:100%;min-width:0;padding:8px 10px;border:1px solid #d1d5db;border-radius:10px;font-size:13px;background:#fff;color:#111827;}" +
      ".ap-chd-add-btn{background:#059669;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;}" +
      ".ap-chd-del-btn{background:transparent;border:none;color:#dc2626;font-size:12px;font-weight:600;cursor:pointer;flex-shrink:0;}" +
      ".ap-chd-modal-backdrop{position:fixed;inset:0;background:rgba(15,23,42,0.45);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999;}" +
      ".ap-chd-modal{background:#ffffff;border-radius:16px;padding:20px;width:100%;max-width:420px;box-shadow:0 20px 40px rgba(0,0,0,0.2);}" +
      ".ap-chd-textarea{width:100%;min-height:96px;padding:10px;border:1px solid #d1d5db;border-radius:10px;font-size:13px;resize:vertical;margin:10px 0 14px;}" +
      ".ap-chd-modal-actions{display:flex;justify-content:flex-end;gap:8px;}" +
      "@media (max-width:960px){.ap-chd-metrics-grid{grid-template-columns:repeat(2,minmax(0,1fr));}.ap-chd-row{grid-template-columns:1fr;}}" +
      "@media (max-width:520px){#" + ROOT_ID + "{padding:12px;}.ap-chd-metrics-grid{grid-template-columns:1fr;}.ap-chd-note-row{flex-direction:column;}}";
    document.head.appendChild(style);
  }

  function scrollToSessionNotes() {
    var target = document.getElementById("apCoachSessionNotes");
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openBulkMessageModal() {
    var existing = document.getElementById("apChdBulkModal");
    if (existing) existing.remove();

    var backdrop = el("div", "ap-chd-modal-backdrop");
    backdrop.id = "apChdBulkModal";

    var modal = el("div", "ap-chd-modal");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    var title = el("h3", "ap-chd-card-title", "Toplu Mesaj Gönder");
    var textarea = el("textarea", "ap-chd-textarea");
    textarea.placeholder = "Tüm öğrencilere iletilecek mesajınızı yazın...";

    var actions = el("div", "ap-chd-modal-actions");
    var cancelBtn = el("button", "ap-chd-logout-btn", "Vazgeç");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", function () {
      backdrop.remove();
    });

    var sendBtn = el("button", "ap-chd-add-btn", "Gönder");
    sendBtn.type = "button";
    sendBtn.addEventListener("click", function () {
      var msg = textarea.value.trim();
      if (!msg) return;
      logActivity("Toplu mesaj gönderildi: " + msg.slice(0, 60));
      backdrop.remove();
      renderDashboard();
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(sendBtn);
    modal.appendChild(title);
    modal.appendChild(textarea);
    modal.appendChild(actions);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    textarea.focus();
  }

  function buildHeroCard(coachName, metrics) {
    var card = el("section", "ap-chd-card ap-chd-hero");
    var left = el("div", "ap-chd-hero-left");

    var ringWrap = el("div", "ap-chd-ring-wrap");
    var r = 28;
    var circ = 2 * Math.PI * r;
    var offset = circ - (metrics.pct / 100) * circ;
    var ringSvg = svgEl("svg", { width: "68", height: "68", viewBox: "0 0 68 68" });
    ringSvg.appendChild(
      svgEl("circle", {
        cx: "34",
        cy: "34",
        r: String(r),
        fill: "none",
        stroke: "#e5e7eb",
        "stroke-width": "6",
      })
    );
    ringSvg.appendChild(
      svgEl("circle", {
        cx: "34",
        cy: "34",
        r: String(r),
        fill: "none",
        stroke: "#10b981",
        "stroke-width": "6",
        "stroke-linecap": "round",
        "stroke-dasharray": String(circ),
        "stroke-dashoffset": String(offset),
        transform: "rotate(-90 34 34)",
      })
    );
    var ringCenter = el("div", "ap-chd-ring-center");
    ringCenter.appendChild(
      el("span", "ap-chd-initial", coachName.charAt(0).toUpperCase() || "K")
    );
    ringCenter.appendChild(el("span", "ap-chd-pct", "%" + metrics.pct));
    ringWrap.appendChild(ringSvg);
    ringWrap.appendChild(ringCenter);

    var info = el("div", "ap-chd-hero-info");
    info.appendChild(el("h2", "ap-chd-coach-name", coachName));
    info.appendChild(
      el(
        "p",
        "ap-chd-active-line",
        "Bu hafta " + metrics.activeStudents + " / " + metrics.totalStudents + " öğrencin aktif"
      )
    );
    var barTrack = el("div", "ap-chd-bar-track");
    var barFill = el("div", "ap-chd-bar-fill");
    barFill.style.width = metrics.pct + "%";
    barTrack.appendChild(barFill);
    info.appendChild(barTrack);

    left.appendChild(ringWrap);
    left.appendChild(info);

    var right = el("div", "ap-chd-hero-right");
    right.appendChild(el("span", "ap-chd-date-pill", formatTrDate(new Date())));
    var logoutBtn = el("button", "ap-chd-logout-btn", "Oturumu Kapat");
    logoutBtn.type = "button";
    logoutBtn.addEventListener("click", triggerLogout);
    right.appendChild(logoutBtn);

    card.appendChild(left);
    card.appendChild(right);
    return card;
  }

  function buildMetricsRow(metrics, prefs) {
    var bar = el("div", "ap-chd-metrics-bar");
    var grid = el("div", "ap-chd-metrics-grid");

    var items = [
      {
        label: "ÖĞRENCİ",
        val: metrics.totalStudents,
        cls: "ap-chd-m-blue",
        paths: ["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 7a4 4 0 1 0 0.01 0"],
      },
      {
        label: "BEKLEYEN",
        val: metrics.pendingCount,
        cls: "ap-chd-m-amber",
        paths: ["M12 6v6l4 2", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"],
      },
      {
        label: "AKTİF",
        val: metrics.activeStudents,
        cls: "ap-chd-m-emerald",
        paths: ["M22 11.08V12a10 10 0 1 1-5.93-9.14", "M22 4L12 14.01l-3-3"],
      },
      {
        label: "RİSK ALTINDA",
        val: metrics.atRiskStudents,
        cls: "ap-chd-m-red",
        paths: ["M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z", "M12 9v4", "M12 17h.01"],
      },
    ];

    items.forEach(function (it) {
      var card = el("div", "ap-chd-card ap-chd-metric-card");
      var iconBox = el("div", "ap-chd-metric-icon " + it.cls);
      iconBox.appendChild(makeIcon(it.paths));
      var meta = el("div");
      meta.appendChild(el("div", "ap-chd-metric-label", it.label));
      meta.appendChild(el("div", "ap-chd-metric-val", it.val));
      card.appendChild(iconBox);
      card.appendChild(meta);
      grid.appendChild(card);
    });

    var hiddenCount = WIDGET_DEFS.filter(function (w) {
      return !prefs[w.id];
    }).length;

    var custWrap = el("div", "ap-chd-cust-wrap");
    var custBtn = el("button", "ap-chd-cust-btn");
    custBtn.type = "button";
    custBtn.appendChild(el("span", null, "Özelleştir"));
    custBtn.appendChild(el("span", "ap-chd-cust-badge", hiddenCount + " gizli"));
    custBtn.addEventListener("click", function () {
      customizeOpen = !customizeOpen;
      renderDashboard();
    });
    custWrap.appendChild(custBtn);

    if (customizeOpen) {
      var menu = el("div", "ap-chd-cust-menu");
      WIDGET_DEFS.forEach(function (w) {
        var row = el("label", "ap-chd-cust-item");
        var cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = Boolean(prefs[w.id]);
        cb.addEventListener("change", function () {
          prefs[w.id] = cb.checked;
          saveWidgetPrefs(prefs);
          renderDashboard();
        });
        row.appendChild(cb);
        row.appendChild(el("span", null, w.label));
        menu.appendChild(row);
      });
      custWrap.appendChild(menu);
    }

    bar.appendChild(grid);
    bar.appendChild(custWrap);
    return bar;
  }

  function buildCalendarCard() {
    var card = el("article", "ap-chd-card");
    var head = el("div", "ap-chd-card-head");
    head.appendChild(el("h3", "ap-chd-card-title", MONTHS_TR[calMonth] + " " + calYear));

    var nav = el("div", "ap-chd-cal-nav");
    var prevBtn = el("button", "ap-chd-cal-btn", "<");
    prevBtn.type = "button";
    prevBtn.addEventListener("click", function () {
      calMonth -= 1;
      if (calMonth < 0) {
        calMonth = 11;
        calYear -= 1;
      }
      renderDashboard();
    });
    var nextBtn = el("button", "ap-chd-cal-btn", ">");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", function () {
      calMonth += 1;
      if (calMonth > 11) {
        calMonth = 0;
        calYear += 1;
      }
      renderDashboard();
    });
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    head.appendChild(nav);
    card.appendChild(head);

    var grid = el("div", "ap-chd-cal-grid");
    DAYS_TR.forEach(function (d) {
      grid.appendChild(el("div", "ap-chd-cal-dow", d));
    });

    var firstDay = new Date(calYear, calMonth, 1).getDay();
    var offset = firstDay === 0 ? 6 : firstDay - 1;
    var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    var today = new Date();

    for (var i = 0; i < offset; i += 1) {
      grid.appendChild(el("div", "ap-chd-cal-day", ""));
    }
    for (var day = 1; day <= daysInMonth; day += 1) {
      var isToday =
        day === today.getDate() &&
        calMonth === today.getMonth() &&
        calYear === today.getFullYear();
      grid.appendChild(
        el("div", isToday ? "ap-chd-cal-day ap-chd-cal-today" : "ap-chd-cal-day", day)
      );
    }
    card.appendChild(grid);

    var legend = el("div", "ap-chd-legend");
    var legendItems = [
      { label: "Görev", color: "#10b981" },
      { label: "Görüşme", color: "#2563eb" },
      { label: "Etkinlik", color: "#8b5cf6" },
      { label: "Sınav", color: "#f59e0b" },
      { label: "Tatil", color: "#ef4444" },
    ];
    legendItems.forEach(function (lg) {
      var item = el("span", "ap-chd-legend-item");
      var dot = el("span", "ap-chd-dot");
      dot.style.backgroundColor = lg.color;
      item.appendChild(dot);
      item.appendChild(el("span", null, lg.label));
      legend.appendChild(item);
    });
    card.appendChild(legend);
    return card;
  }

  function buildQuickActionsCard() {
    var card = el("article", "ap-chd-card");
    var head = el("div", "ap-chd-card-head");
    head.appendChild(el("h3", "ap-chd-card-title", "Hızlı İşlemler"));
    card.appendChild(head);

    var list = el("div", "ap-chd-qa-list");
    var b1 = el("button", "ap-chd-qa-btn", "+ Görüşme oluştur");
    b1.type = "button";
    b1.addEventListener("click", function () {
      logActivity("Görüşme oluşturma alanına gidildi");
      scrollToSessionNotes();
    });

    var b2 = el("button", "ap-chd-qa-btn", "+ Toplu mesaj gönder");
    b2.type = "button";
    b2.addEventListener("click", openBulkMessageModal);

    var b3 = el("button", "ap-chd-qa-btn", "+ Haftalık rapor hazırla");
    b3.type = "button";
    b3.addEventListener("click", function () {
      logActivity("Haftalık rapor alanına gidildi");
      scrollToSessionNotes();
    });

    list.appendChild(b1);
    list.appendChild(b2);
    list.appendChild(b3);
    card.appendChild(list);
    return card;
  }

  function buildTodaySessionsCard() {
    var card = el("article", "ap-chd-card");
    var head = el("div", "ap-chd-card-head");
    head.appendChild(el("h3", "ap-chd-card-title", "Bugünkü Seanslar"));
    card.appendChild(head);

    var todayIso = toIsoDate(new Date());
    var todayTr = formatTrDate(new Date());
    var sessions = readList(SESSIONS_KEY).filter(function (s) {
      if (!s || typeof s !== "object") return false;
      var d = String(s.date || s.sessionDate || s.createdAt || "");
      return d.indexOf(todayIso) !== -1 || d.indexOf(todayTr) !== -1;
    });

    if (sessions.length === 0) {
      card.appendChild(el("p", "ap-chd-empty", "Bugün planlı seans yok."));
      return card;
    }

    var ul = el("ul", "ap-chd-list");
    sessions.forEach(function (s) {
      var li = el("li", "ap-chd-list-item");
      var label = String(s.studentName || s.student || s.title || s.note || "Seans");
      li.appendChild(el("span", null, label));
      if (s.time) li.appendChild(el("span", "ap-chd-pill", s.time));
      ul.appendChild(li);
    });
    card.appendChild(ul);
    return card;
  }

  function buildWeeklyStarsCard(metrics) {
    var card = el("article", "ap-chd-card");
    var head = el("div", "ap-chd-card-head");
    head.appendChild(el("h3", "ap-chd-card-title", "Haftanın Yıldızları"));
    head.appendChild(el("span", "ap-chd-pill", "İlk 3"));
    card.appendChild(head);

    if (!metrics.students.length) {
      card.appendChild(el("p", "ap-chd-empty", "Henüz öğrenci verisi yok."));
      return card;
    }

    var top3 = metrics.students
      .slice()
      .sort(function (a, b) {
        return b.done - a.done || b.total - a.total;
      })
      .slice(0, 3);

    var ul = el("ul", "ap-chd-list");
    top3.forEach(function (st, idx) {
      var li = el("li", "ap-chd-list-item");
      li.appendChild(el("span", null, idx + 1 + ". " + st.name));
      li.appendChild(el("span", "ap-chd-pill", st.done + "/" + st.total));
      ul.appendChild(li);
    });
    card.appendChild(ul);
    return card;
  }

  function buildNoteBoardCard() {
    var notes = readList(DAILY_NOTES_KEY);
    var card = el("article", "ap-chd-card");
    var head = el("div", "ap-chd-card-head");
    head.appendChild(el("h3", "ap-chd-card-title", "Not Tablosu"));
    head.appendChild(el("span", "ap-chd-pill", notes.length + " not"));
    card.appendChild(head);

    var form = el("div", "ap-chd-note-form");
    var dateInput = el("input", "ap-chd-input");
    dateInput.type = "date";
    dateInput.value = selectedNoteDate;
    dateInput.addEventListener("change", function () {
      selectedNoteDate = dateInput.value || toIsoDate(new Date());
    });

    var row = el("div", "ap-chd-note-row");
    var noteInput = el("input", "ap-chd-input");
    noteInput.type = "text";
    noteInput.placeholder = "O güne dair bir not...";

    var addBtn = el("button", "ap-chd-add-btn", "Ekle");
    addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      var txt = noteInput.value.trim();
      if (!txt) return;
      var list = readList(DAILY_NOTES_KEY);
      list.unshift({
        id: "note_" + Date.now(),
        date: dateInput.value || toIsoDate(new Date()),
        text: txt,
      });
      writeList(DAILY_NOTES_KEY, list);
      logActivity("Not eklendi: " + txt.slice(0, 40));
      renderDashboard();
    });

    row.appendChild(noteInput);
    row.appendChild(addBtn);
    form.appendChild(dateInput);
    form.appendChild(row);
    card.appendChild(form);

    if (notes.length === 0) {
      card.appendChild(
        el("p", "ap-chd-empty", "Henüz not yok. Yukarıdan o güne dair bir not ekle.")
      );
      return card;
    }

    var ul = el("ul", "ap-chd-list");
    notes.forEach(function (n) {
      var li = el("li", "ap-chd-list-item");
      li.appendChild(el("span", null, (n.date ? n.date + " — " : "") + n.text));
      var delBtn = el("button", "ap-chd-del-btn", "Sil");
      delBtn.type = "button";
      delBtn.addEventListener("click", function () {
        var next = readList(DAILY_NOTES_KEY).filter(function (x) {
          return x.id !== n.id;
        });
        writeList(DAILY_NOTES_KEY, next);
        renderDashboard();
      });
      li.appendChild(delBtn);
      ul.appendChild(li);
    });
    card.appendChild(ul);
    return card;
  }

  function buildRecentActivityCard() {
    var card = el("article", "ap-chd-card");
    var head = el("div", "ap-chd-card-head");
    head.appendChild(el("h3", "ap-chd-card-title", "Son Aktiviteler"));
    card.appendChild(head);

    var items = readList(ACTIVITY_KEY);
    if (items.length === 0) {
      card.appendChild(el("p", "ap-chd-empty", "Henüz aktivite yok."));
      return card;
    }

    var ul = el("ul", "ap-chd-list");
    items.slice(0, 8).forEach(function (act) {
      var li = el("li", "ap-chd-list-item");
      li.appendChild(el("span", null, act.text || ""));
      if (act.time) li.appendChild(el("span", "ap-chd-pill", act.time));
      ul.appendChild(li);
    });
    card.appendChild(ul);
    return card;
  }

  function findMountTarget() {
    return (
      document.querySelector("#realAccountPanel .ap-main") ||
      document.querySelector("#realAccountPanel main") ||
      document.getElementById("realAccountPanel") ||
      document.querySelector("main") ||
      document.body
    );
  }

  function renderDashboard() {
    var existing = document.getElementById(ROOT_ID);
    if (!isRealAccountActive()) {
      if (existing) existing.remove();
      return;
    }

    injectStyles();
    var target = findMountTarget();
    if (!target) return;

    var root = existing || el("section");
    root.id = ROOT_ID;
    root.setAttribute("aria-label", "Koç Ana Paneli");
    while (root.firstChild) root.removeChild(root.firstChild);

    var coachName = resolveCoachName();
    var metrics = computeMetrics();
    var prefs = readWidgetPrefs();

    root.appendChild(buildHeroCard(coachName, metrics));
    root.appendChild(buildMetricsRow(metrics, prefs));

    var midRow = el("div", "ap-chd-row");
    if (prefs.calendar) midRow.appendChild(buildCalendarCard());
    if (prefs.quickActions) midRow.appendChild(buildQuickActionsCard());
    if (prefs.todaySessions) midRow.appendChild(buildTodaySessionsCard());
    if (midRow.childNodes.length > 0) root.appendChild(midRow);

    var botRow = el("div", "ap-chd-row");
    if (prefs.weeklyStars) botRow.appendChild(buildWeeklyStarsCard(metrics));
    if (prefs.noteBoard) botRow.appendChild(buildNoteBoardCard());
    if (prefs.recentActivity) botRow.appendChild(buildRecentActivityCard());
    if (botRow.childNodes.length > 0) root.appendChild(botRow);

    if (!existing) {
      target.insertBefore(root, target.firstChild);
    }
  }

  function init() {
    renderDashboard();
    var obs = new MutationObserver(function () {
      var hasRoot = Boolean(document.getElementById(ROOT_ID));
      var active = isRealAccountActive();
      if (active && !hasRoot) renderDashboard();
      if (!active && hasRoot) renderDashboard();
    });
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
