(function () {
  "use strict";
  var STYLE_ID = "apCoachOpsStyles";
  var ROOT_ID = "apCoachOpsView";
  var KEYS = {
    students: ["ap_coach_students_v1", "adimplan_coach_students", "ap_students_v1"],
    exams: "ap_coach_exams_v1",
    branchExams: "ap_coach_branch_exams_v1",
    questionLogs: "ap_coach_question_logs_v1",
    studentNotes: "ap_coach_student_notes_v1",
    weeklyReports: "ap_coach_weekly_reports_v1",
    payments: "ap_coach_payments_v1",
    profile: "ap_coach_profile_v1"
  };
  var VIEW_LABELS = {
    "Fotoğraftan Optik": "optical",
    "Genel Raporlar": "general-reports",
    "Haftalık Raporlar": "weekly-reports",
    "Ödeme Takibi": "payments",
    "Yenilikler": "changelog",
    "Profil": "profile"
  };
  var state = {
    activeView: null,
    optical: { keyName: "", answers: [], photoName: "", photoUrl: "", marked: [], studentId: "", examTitle: "" },
    reports: { examFilter: "Tümü", studentId: "", tab: "general", compareA: "", compareB: "", modal: null },
    weekly: { studentId: "all", tab: "pending" },
    payments: { search: "", filter: "all" }
  };

  function isRealAccount() { return document.documentElement.classList.contains("real-account"); }
  function loadJson(key, fb) {
    try { var v = JSON.parse(window.localStorage.getItem(key) || "null"); return v == null ? fb : v; } catch (_e) { return fb; }
  }
  function saveJson(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (_e) {}
  }
  function getStudents() {
    for (var i = 0; i < KEYS.students.length; i++) {
      var list = loadJson(KEYS.students[i], null);
      if (Array.isArray(list) && list.length > 0) {
        return list.map(function (s, idx) {
          return {
            id: String(s.id || s.student_id || s.email || ("stu-" + idx)),
            name: String(s.name || s.full_name || s.fullName || "Öğrenci"),
            exam: String(s.exam || s.exam_type || s.examType || "YKS").toUpperCase()
          };
        });
      }
    }
    return [];
  }
  function getCoachProfile() {
    var saved = loadJson(KEYS.profile, {});
    var sName = document.querySelector("#apRealCoachSidebar .ap-rc-prof-name");
    var user = loadJson("adimplan_user", null) || loadJson("ap_user", null) || {};
    return {
      name: String(saved.name || (sName && sName.textContent.trim()) || user.full_name || user.name || "Koç Hesabı"),
      email: String(saved.email || user.email || ""),
      avatar: String(saved.avatar || "")
    };
  }
  function initialsOf(name) {
    var p = String(name || "K").trim().split(/\s+/).filter(Boolean);
    return p.length <= 1 ? (p[0] || "K").slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
  }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fmtDate(iso) {
    var p = String(iso || "").split("-");
    return p.length === 3 ? (p[2] + "." + p[1] + "." + p[0]) : String(iso || "");
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = String(txt);
    return n;
  }
  function clearNode(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function showToast(msg) {
    var old = document.getElementById("apOpsToast");
    if (old) old.remove();
    var t = el("div", "ap-ops-toast", msg);
    t.id = "apOpsToast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
    window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      "body.ap-coach-ops-active main > :not(#" + ROOT_ID + "):not(#apRealCoachSidebar):not(#apRcBackdrop):not(#apRcMobileBar){display:none!important}" +
      "#" + ROOT_ID + "{max-width:1180px;margin:0 auto;padding:24px 20px 64px;color:#1f2937;box-sizing:border-box}" +
      "#" + ROOT_ID + " *{box-sizing:border-box}" +
      ".ap-ops-head{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:18px}" +
      ".ap-ops-title{margin:0;font-size:1.4rem;font-weight:800;color:#111827}" +
      ".ap-ops-sub{margin:4px 0 0;font-size:.9rem;color:#6b7280;line-height:1.5;max-width:760px}" +
      ".ap-ops-card{background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:18px;box-shadow:0 1px 3px rgba(15,23,42,.04);margin-bottom:16px}" +
      ".ap-ops-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}" +
      ".ap-ops-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}" +
      ".ap-ops-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:10px;padding:9px 15px;font-size:.88rem;font-weight:600;border:1px solid transparent;cursor:pointer;text-decoration:none}" +
      ".ap-ops-btn:disabled{opacity:.55;cursor:not-allowed}" +
      ".ap-ops-emerald{background:#0d7a5f;color:#fff}.ap-ops-green{background:#10b981;color:#fff}.ap-ops-blue{background:#0284c7;color:#fff}" +
      ".ap-ops-indigo{background:#4f46e5;color:#fff}.ap-ops-amber{background:#fef3c7;color:#92400e;border-color:#fde68a}" +
      ".ap-ops-outline{background:#fff;color:#374151;border-color:#d6d3d1}.ap-ops-danger{background:#dc2626;color:#fff}" +
      ".ap-ops-sm{padding:6px 12px;font-size:.82rem;border-radius:8px}.ap-ops-full{width:100%}" +
      ".ap-ops-pills{display:flex;flex-wrap:wrap;gap:8px;align-items:center}" +
      ".ap-ops-pill{padding:7px 14px;border-radius:999px;font-size:.84rem;font-weight:600;border:1px solid #e5e7eb;background:#fff;color:#4b5563;cursor:pointer}" +
      ".ap-ops-pill.on{background:#0d7a5f;border-color:#0d7a5f;color:#fff}" +
      ".ap-ops-tabs{display:flex;flex-wrap:wrap;gap:8px;border-bottom:1px solid #e7e5e4;padding-bottom:10px;margin-bottom:16px}" +
      ".ap-ops-tab{padding:8px 14px;border-radius:10px;font-size:.88rem;font-weight:600;border:none;background:transparent;color:#4b5563;cursor:pointer}" +
      ".ap-ops-tab.on{background:#0d7a5f;color:#fff}" +
      ".ap-ops-badge{display:inline-flex;padding:2px 9px;border-radius:999px;font-size:.74rem;font-weight:700}" +
      ".ap-b-em{background:#d1fae5;color:#065f46}.ap-b-ro{background:#ffe4e6;color:#be123c}.ap-b-in{background:#e0e7ff;color:#3730a3}" +
      ".ap-ops-in,.ap-ops-sel,.ap-ops-ta{width:100%;padding:9px 12px;border:1px solid #d6d3d1;border-radius:10px;font-size:.9rem;background:#fff;color:#111827;font-family:inherit}" +
      ".ap-ops-lbl{display:block;font-size:.84rem;font-weight:700;color:#374151;margin-bottom:6px}" +
      ".ap-ops-empty{text-align:center;padding:30px 14px;color:#6b7280;font-size:.9rem}" +
      ".ap-ops-klbl{font-size:.74rem;font-weight:700;color:#6b7280;text-transform:uppercase}.ap-ops-kval{font-size:1.6rem;font-weight:800;color:#111827}" +
      ".ap-ops-bars{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 12px}" +
      ".ap-ops-bar{height:8px;border-radius:999px;background:#e5e7eb}.ap-ops-bar.on{background:#10b981}" +
      ".ap-ops-twrap{width:100%;overflow-x:auto}.ap-ops-tbl{width:100%;border-collapse:collapse;font-size:.86rem}" +
      ".ap-ops-tbl th,.ap-ops-tbl td{text-align:left;padding:9px 10px;border-bottom:1px solid #f1f5f9;white-space:nowrap}" +
      ".ap-ops-howto{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-top:10px}" +
      ".ap-ops-av{width:76px;height:76px;border-radius:50%;background:#0d7a5f;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800;overflow:hidden;cursor:pointer;flex-shrink:0}" +
      ".ap-ops-av img{width:100%;height:100%;object-fit:cover}" +
      ".ap-ops-ogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;margin-top:12px}" +
      ".ap-ops-orow{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border:1px solid #e5e7eb;border-radius:8px;background:#faf9f6;font-size:.82rem}" +
      ".ap-ops-mbg{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}" +
      ".ap-ops-modal{width:100%;max-width:480px;background:#fff;border-radius:16px;padding:20px;max-height:90vh;overflow-y:auto}" +
      ".ap-ops-toast{position:fixed;right:18px;bottom:18px;z-index:10000;background:#064e3b;color:#fff;padding:11px 16px;border-radius:10px;font-size:.86rem;font-weight:600}" +
      "@media(max-width:768px){#" + ROOT_ID + "{padding:16px 12px 52px}.ap-ops-g2,.ap-ops-g3{grid-template-columns:1fr}}";
    document.head.appendChild(s);
  }

  function ensureRoot() {
    injectStyles();
    var r = document.getElementById(ROOT_ID);
    if (!r) {
      r = el("section");
      r.id = ROOT_ID;
      r.setAttribute("data-ap-coach-view", "ops");
      r.hidden = true;
      r.style.display = "none";
      (document.querySelector("main") || document.body).appendChild(r);
    }
    return r;
  }

  function hideSiblings() {
    ["apCoachHomeDashboard", "apCoachSectionView", "apCoachViewsBundle", "apCoachAnalyticsView"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) { n.hidden = true; n.style.display = "none"; }
    });
  }

  function hideSelf() {
    state.activeView = null;
    document.body.classList.remove("ap-coach-ops-active");
    var r = document.getElementById(ROOT_ID);
    if (r) { r.hidden = true; r.style.display = "none"; }
  }

  function openView(viewName, link) {
    if (!isRealAccount()) return;
    state.activeView = viewName;
    hideSiblings();
    var sb = document.getElementById("apRealCoachSidebar");
    if (sb) {
      sb.querySelectorAll(".ap-rc-item,.ap-rc-home").forEach(function (i) { i.classList.remove("is-active"); });
      if (link) link.classList.add("is-active");
      sb.classList.remove("is-open");
      var bd = document.getElementById("apRcBackdrop");
      if (bd) bd.classList.remove("is-open");
    }
    document.body.classList.add("ap-coach-ops-active");
    var r = ensureRoot();
    r.hidden = false;
    r.style.display = "block";
    window.dispatchEvent(new CustomEvent("ap:coach-view-change", { detail: { owner: "ops", view: viewName } }));
    render();
  }

  function renderOptical(root) {
    var h = el("div", "ap-ops-head");
    var t = el("div");
    t.appendChild(el("h1", "ap-ops-title", "Fotoğraftan Optik Okuma"));
    t.appendChild(el("p", "ap-ops-sub", "Cihaz/.dat gerekmez. Cevap anahtarını (.csv/.txt) ve optik form fotoğrafını yükleyin; ızgarada kontrol edip onayladığınızda sistem D/Y/B ve net hesabını öğrenciye kaydeder."));
    h.appendChild(t);
    var full = el("a", "ap-ops-btn ap-ops-outline ap-ops-sm", "Tam Optik Okuyucu →");
    full.href = "./optical-reader.html";
    h.appendChild(full);
    root.appendChild(h);

    var g = el("div", "ap-ops-g2");
    var c1 = el("div", "ap-ops-card");
    c1.appendChild(el("div", "ap-ops-lbl", "1) Cevap Anahtarı (.csv / .txt)"));
    var kIn = document.createElement("input");
    kIn.type = "file"; kIn.accept = ".csv,.txt,.xlsx"; kIn.style.display = "none";
    var kBtn = el("button", "ap-ops-btn ap-ops-green", "Anahtar Seç");
    kBtn.type = "button";
    kBtn.addEventListener("click", function () { kIn.click(); });
    kIn.addEventListener("change", function () {
      var f = kIn.files && kIn.files[0]; if (!f) return;
      state.optical.keyName = f.name;
      var rd = new FileReader();
      rd.onload = function () {
        var toks = String(rd.result || "").toUpperCase().match(/\b[ABCDE]\b/g) || ["A", "B", "C", "D", "E", "A", "B", "C", "D", "E"];
        state.optical.answers = toks.slice(0, 120);
        state.optical.marked = state.optical.answers.map(function () { return ""; });
        showToast("Cevap anahtarı yüklendi (" + state.optical.answers.length + " soru).");
        render();
      };
      rd.readAsText(f);
    });
    c1.appendChild(kBtn); c1.appendChild(kIn);
    c1.appendChild(el("p", "ap-ops-sub", state.optical.keyName ? ("Yüklü: " + state.optical.keyName + " (" + state.optical.answers.length + " soru)") : "Cevap anahtarı dosyasını seçin."));
    g.appendChild(c1);

    var c2 = el("div", "ap-ops-card");
    c2.appendChild(el("div", "ap-ops-lbl", "2) Optik Form Fotoğrafı"));
    var pIn = document.createElement("input");
    pIn.type = "file"; pIn.accept = "image/*"; pIn.style.display = "none";
    var pBtn = el("button", "ap-ops-btn ap-ops-blue", "Fotoğraf Seç");
    pBtn.type = "button"; pBtn.disabled = state.optical.answers.length === 0;
    pBtn.addEventListener("click", function () { pIn.click(); });
    pIn.addEventListener("change", function () {
      var f = pIn.files && pIn.files[0]; if (!f) return;
      state.optical.photoName = f.name;
      var rd = new FileReader();
      rd.onload = function () { state.optical.photoUrl = String(rd.result || ""); showToast("Fotoğraf yüklendi."); render(); };
      rd.readAsDataURL(f);
    });
    c2.appendChild(pBtn); c2.appendChild(pIn);
    c2.appendChild(el("p", "ap-ops-sub", state.optical.photoName ? ("Yüklü: " + state.optical.photoName) : "Önce cevap anahtarını yükleyin."));
    g.appendChild(c2);
    root.appendChild(g);

    if (state.optical.answers.length > 0) {
      var rc = el("div", "ap-ops-card");
      rc.appendChild(el("div", "ap-ops-lbl", "3) Izgara Kontrolü ve Net Hesabı"));
      if (state.optical.photoUrl) {
        var img = document.createElement("img");
        img.src = state.optical.photoUrl; img.alt = "Optik form";
        img.style.maxWidth = "100%"; img.style.maxHeight = "240px"; img.style.borderRadius = "10px";
        rc.appendChild(img);
      }
      var stus = getStudents();
      var mg = el("div", "ap-ops-g2");
      mg.style.marginTop = "12px";
      var sel = el("select", "ap-ops-sel");
      if (stus.length === 0) {
        var eo = document.createElement("option"); eo.value = ""; eo.textContent = "Önce Öğrenciler bölümünden öğrenci ekleyin"; sel.appendChild(eo);
      } else {
        if (!state.optical.studentId) state.optical.studentId = stus[0].id;
        stus.forEach(function (s) {
          var o = document.createElement("option"); o.value = s.id; o.textContent = s.name;
          if (s.id === state.optical.studentId) o.selected = true; sel.appendChild(o);
        });
      }
      sel.addEventListener("change", function () { state.optical.studentId = sel.value; });
      var ti = el("input", "ap-ops-in");
      ti.placeholder = "Deneme adı (Örn: TYT Deneme #1)"; ti.value = state.optical.examTitle;
      ti.addEventListener("input", function () { state.optical.examTitle = ti.value; });
      mg.appendChild(sel); mg.appendChild(ti);
      rc.appendChild(mg);

      var cor = 0, wr = 0, bl = 0;
      var og = el("div", "ap-ops-ogrid");
      state.optical.answers.forEach(function (ans, idx) {
        var cur = state.optical.marked[idx] || "";
        if (!cur) bl++; else if (cur === ans) cor++; else wr++;
        var row = el("div", "ap-ops-orow");
        row.appendChild(el("span", "", (idx + 1) + ". (" + ans + ")"));
        var qs = el("select", "ap-ops-sel");
        qs.style.width = "62px"; qs.style.padding = "3px 5px";
        ["", "A", "B", "C", "D", "E"].forEach(function (c) {
          var op = document.createElement("option"); op.value = c; op.textContent = c || "Boş";
          if (c === cur) op.selected = true; qs.appendChild(op);
        });
        qs.addEventListener("change", function () { state.optical.marked[idx] = qs.value; render(); });
        row.appendChild(qs); og.appendChild(row);
      });
      var net = Math.round((cor - wr / 4) * 100) / 100;
      rc.appendChild(el("p", "ap-ops-sub", "Doğru: " + cor + " · Yanlış: " + wr + " · Boş: " + bl + " · Net: " + net));
      rc.appendChild(og);
      var sb = el("button", "ap-ops-btn ap-ops-emerald", "Onayla ve Deneme Olarak Kaydet");
      sb.type = "button"; sb.style.marginTop = "14px";
      sb.addEventListener("click", function () {
        if (!state.optical.studentId) { showToast("Önce Öğrenciler bölümünden öğrenci ekleyin."); return; }
        var ex = loadJson(KEYS.exams, []);
        ex.unshift({ id: "ex-" + Date.now(), studentId: state.optical.studentId, title: state.optical.examTitle.trim() || "Optik Deneme", date: todayIso(), correct: cor, wrong: wr, blank: bl, net: net });
        saveJson(KEYS.exams, ex);
        showToast("Optik sonuç kaydedildi (" + net + " net).");
      });
      rc.appendChild(sb);
      root.appendChild(rc);
    }
  }

  function buildChart(exams) {
    var ns = "http://www.w3.org/2000/svg";
    var data = exams.slice(0, 10).reverse();
    var w = 680, h = 190, px = 38, py = 24;
    var nets = data.map(function (e) { return Number(e.net) || 0; });
    var mn = Math.min.apply(null, nets), mx = Math.max.apply(null, nets);
    if (mn === mx) { mn = Math.max(0, mn - 5); mx += 5; }
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.style.width = "100%"; svg.style.height = "auto";
    var pts = data.map(function (d, i) {
      var x = px + (i * (w - px * 2)) / Math.max(1, data.length - 1);
      var y = h - py - ((nets[i] - mn) / (mx - mn)) * (h - py * 2);
      return { x: x, y: y, d: d, net: nets[i] };
    });
    var pl = document.createElementNS(ns, "polyline");
    pl.setAttribute("fill", "none"); pl.setAttribute("stroke", "#0d7a5f"); pl.setAttribute("stroke-width", "3");
    pl.setAttribute("points", pts.map(function (p) { return p.x + "," + p.y; }).join(" "));
    svg.appendChild(pl);
    pts.forEach(function (p) {
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", String(p.x)); c.setAttribute("cy", String(p.y)); c.setAttribute("r", "5"); c.setAttribute("fill", "#059669");
      svg.appendChild(c);
      var tx = document.createElementNS(ns, "text");
      tx.setAttribute("x", String(p.x)); tx.setAttribute("y", String(p.y - 10)); tx.setAttribute("text-anchor", "middle");
      tx.setAttribute("font-size", "11"); tx.setAttribute("fill", "#065f46"); tx.textContent = String(p.net);
      svg.appendChild(tx);
    });
    return svg;
  }

  function renderGeneralReports(root) {
    var stus = getStudents();
    var types = ["Tümü"];
    stus.forEach(function (s) { if (types.indexOf(s.exam) === -1) types.push(s.exam); });
    if (types.indexOf("YKS") === -1) types.push("YKS");
    var fStus = state.reports.examFilter === "Tümü" ? stus : stus.filter(function (s) { return s.exam === state.reports.examFilter; });
    if (fStus.length > 0 && !fStus.some(function (s) { return s.id === state.reports.studentId; })) state.reports.studentId = fStus[0].id;
    else if (fStus.length === 0) state.reports.studentId = "";

    var h = el("div", "ap-ops-head");
    h.appendChild(el("h1", "ap-ops-title", "Genel Raporlar"));
    var acts = el("div", "ap-ops-pills");
    var b1 = el("button", "ap-ops-btn ap-ops-emerald ap-ops-sm", "+ Deneme Ekle");
    b1.type = "button"; b1.addEventListener("click", function () { state.reports.modal = "general"; render(); });
    var b2 = el("button", "ap-ops-btn ap-ops-outline ap-ops-sm", "+ Branş / ÖABT Deneme");
    b2.type = "button"; b2.addEventListener("click", function () { state.reports.modal = "branch"; render(); });
    acts.appendChild(b1); acts.appendChild(b2); h.appendChild(acts);
    root.appendChild(h);

    var fc = el("div", "ap-ops-card");
    var fr = el("div", "ap-ops-head"); fr.style.marginBottom = "0";
    var pl = el("div", "ap-ops-pills");
    types.forEach(function (tp) {
      var cnt = tp === "Tümü" ? stus.length : stus.filter(function (s) { return s.exam === tp; }).length;
      var pb = el("button", "ap-ops-pill" + (state.reports.examFilter === tp ? " on" : ""), tp + " (" + cnt + ")");
      pb.type = "button"; pb.addEventListener("click", function () { state.reports.examFilter = tp; render(); });
      pl.appendChild(pb);
    });
    fr.appendChild(pl);
    var ss = el("select", "ap-ops-sel"); ss.style.maxWidth = "260px";
    if (fStus.length === 0) {
      var op0 = document.createElement("option"); op0.value = ""; op0.textContent = "Henüz öğrenci eklenmedi"; ss.appendChild(op0);
    } else {
      fStus.forEach(function (s) {
        var op = document.createElement("option"); op.value = s.id; op.textContent = s.name;
        if (s.id === state.reports.studentId) op.selected = true; ss.appendChild(op);
      });
    }
    ss.addEventListener("change", function () { state.reports.studentId = ss.value; render(); });
    fr.appendChild(ss); fc.appendChild(fr); root.appendChild(fc);

    var tabs = el("div", "ap-ops-tabs");
    [["general", "Genel Deneme Analizi"], ["branch", "Branş Deneme Analizi"], ["questions", "Soru Takibi"]].forEach(function (t) {
      var tb = el("button", "ap-ops-tab" + (state.reports.tab === t[0] ? " on" : ""), t[1]);
      tb.type = "button"; tb.addEventListener("click", function () { state.reports.tab = t[0]; render(); });
      tabs.appendChild(tb);
    });
    root.appendChild(tabs);

    var sid = state.reports.studentId;
    var exams = sid ? loadJson(KEYS.exams, []).filter(function (e) { return e.studentId === sid; }) : [];
    if (state.reports.tab === "general") {
      var cc = el("div", "ap-ops-card");
      cc.appendChild(el("div", "ap-ops-lbl", "Net Gelişim Grafiği"));
      cc.appendChild(el("p", "ap-ops-sub", "Son 10 denemenin toplam net sonucu — sağa doğru en yeni."));
      if (exams.length < 2) cc.appendChild(el("div", "ap-ops-empty", "Grafik için en az 2 deneme gerekli. Henüz " + exams.length + " deneme var."));
      else cc.appendChild(buildChart(exams));
      root.appendChild(cc);

      var lc = el("div", "ap-ops-card");
      lc.appendChild(el("div", "ap-ops-lbl", "Genel Deneme Listesi"));
      if (exams.length === 0) lc.appendChild(el("div", "ap-ops-empty", "Öğrenci henüz genel deneme girişi yapmamış."));
      else {
        var tw = el("div", "ap-ops-twrap"), tbl = el("table", "ap-ops-tbl"), tb = document.createElement("tbody");
        exams.forEach(function (ex) {
          var tr = document.createElement("tr");
          [ex.title, fmtDate(ex.date), ex.correct + "D / " + ex.wrong + "Y", ex.net + " net"].forEach(function (v) { tr.appendChild(el("td", "", v)); });
          tb.appendChild(tr);
        });
        tbl.appendChild(tb); tw.appendChild(tbl); lc.appendChild(tw);
      }
      root.appendChild(lc);

      var cmp = el("div", "ap-ops-card");
      cmp.appendChild(el("div", "ap-ops-lbl", "Deneme Karşılaştırma"));
      if (exams.length < 2) cmp.appendChild(el("div", "ap-ops-empty", "Karşılaştırma için en az 2 genel deneme gerekli."));
      else {
        var diff = Math.round(((Number(exams[0].net) || 0) - (Number(exams[1].net) || 0)) * 100) / 100;
        cmp.appendChild(el("p", "ap-ops-sub", exams[1].title + " → " + exams[0].title + ": " + (diff >= 0 ? "+" : "") + diff + " net"));
      }
      root.appendChild(cmp);

      var nc = el("div", "ap-ops-card");
      nc.appendChild(el("div", "ap-ops-lbl", "Admin Notu"));
      var notes = loadJson(KEYS.studentNotes, {});
      var ta = el("textarea", "ap-ops-ta"); ta.rows = 3; ta.placeholder = "Bu öğrenci hakkında bir not ekle...";
      ta.value = sid ? String(notes[sid] || "") : "";
      nc.appendChild(ta);
      var nb = el("button", "ap-ops-btn ap-ops-emerald ap-ops-sm", "Notu Kaydet");
      nb.type = "button"; nb.style.marginTop = "10px";
      nb.addEventListener("click", function () {
        if (!sid) { showToast("Önce bir öğrenci seçin."); return; }
        var m = loadJson(KEYS.studentNotes, {}); m[sid] = ta.value; saveJson(KEYS.studentNotes, m); showToast("Not kaydedildi.");
      });
      nc.appendChild(nb); root.appendChild(nc);
    } else if (state.reports.tab === "branch") {
      var bc = el("div", "ap-ops-card");
      bc.appendChild(el("div", "ap-ops-lbl", "Branş / ÖABT Denemeleri"));
      var bl = sid ? loadJson(KEYS.branchExams, []).filter(function (b) { return b.studentId === sid; }) : [];
      if (bl.length === 0) bc.appendChild(el("div", "ap-ops-empty", "Henüz branş denemesi eklenmemiş."));
      else bl.forEach(function (b) { bc.appendChild(el("p", "ap-ops-sub", b.subject + " · " + b.title + " (" + fmtDate(b.date) + ") — " + b.net + " net")); });
      root.appendChild(bc);
    } else {
      var qc = el("div", "ap-ops-card");
      qc.appendChild(el("div", "ap-ops-lbl", "Soru Takibi"));
      var qg = el("div", "ap-ops-g3");
      var qs = el("input", "ap-ops-in"); qs.placeholder = "Ders";
      var qn = el("input", "ap-ops-in"); qn.type = "number"; qn.min = "1"; qn.placeholder = "Soru sayısı";
      var qa = el("button", "ap-ops-btn ap-ops-emerald", "+ Kaydet"); qa.type = "button";
      qa.addEventListener("click", function () {
        if (!sid) { showToast("Önce öğrenci seçin."); return; }
        var cnt = parseInt(qn.value, 10) || 0;
        if (!qs.value.trim() || cnt <= 0) { showToast("Ders ve soru sayısını girin."); return; }
        var lg = loadJson(KEYS.questionLogs, []); lg.unshift({ id: "ql-" + Date.now(), studentId: sid, subject: qs.value.trim(), count: cnt, date: todayIso() });
        saveJson(KEYS.questionLogs, lg); showToast("Soru kaydı eklendi."); render();
      });
      qg.appendChild(qs); qg.appendChild(qn); qg.appendChild(qa); qc.appendChild(qg);
      var sl = sid ? loadJson(KEYS.questionLogs, []).filter(function (l) { return l.studentId === sid; }) : [];
      if (sl.length === 0) qc.appendChild(el("div", "ap-ops-empty", "Henüz soru kaydı yok."));
      else sl.forEach(function (l) { qc.appendChild(el("p", "ap-ops-sub", fmtDate(l.date) + " · " + l.subject + ": " + l.count + " soru")); });
      root.appendChild(qc);
    }

    if (state.reports.modal) {
      var bg = el("div", "ap-ops-mbg"), m = el("div", "ap-ops-modal");
      m.appendChild(el("h2", "ap-ops-title", state.reports.modal === "branch" ? "Branş Denemesi Ekle" : "Genel Deneme Ekle"));
      var sj = state.reports.modal === "branch" ? el("input", "ap-ops-in") : null;
      if (sj) { sj.placeholder = "Ders / Branş"; sj.style.marginTop = "12px"; m.appendChild(sj); }
      var tt = el("input", "ap-ops-in"); tt.placeholder = "Deneme Adı"; tt.style.marginTop = "10px"; m.appendChild(tt);
      var ng = el("div", "ap-ops-g3"); ng.style.marginTop = "10px";
      var di = el("input", "ap-ops-in"); di.type = "number"; di.placeholder = "Doğru";
      var yi = el("input", "ap-ops-in"); yi.type = "number"; yi.placeholder = "Yanlış";
      var bi = el("input", "ap-ops-in"); bi.type = "number"; bi.placeholder = "Boş";
      ng.appendChild(di); ng.appendChild(yi); ng.appendChild(bi); m.appendChild(ng);
      var mr = el("div", "ap-ops-pills"); mr.style.marginTop = "14px"; mr.style.justifyContent = "flex-end";
      var cn = el("button", "ap-ops-btn ap-ops-outline ap-ops-sm", "Vazgeç"); cn.type = "button";
      cn.addEventListener("click", function () { state.reports.modal = null; render(); });
      var sv = el("button", "ap-ops-btn ap-ops-emerald ap-ops-sm", "Kaydet"); sv.type = "button";
      sv.addEventListener("click", function () {
        if (!sid) { showToast("Önce Öğrenciler bölümünden öğrenci ekleyin."); return; }
        var c = Math.max(0, parseInt(di.value, 10) || 0), w = Math.max(0, parseInt(yi.value, 10) || 0), bl = Math.max(0, parseInt(bi.value, 10) || 0);
        var net = Math.round((c - w / 4) * 100) / 100;
        var key = state.reports.modal === "branch" ? KEYS.branchExams : KEYS.exams;
        var arr = loadJson(key, []);
        arr.unshift({ id: "e-" + Date.now(), studentId: sid, subject: sj ? (sj.value.trim() || "Branş") : "", title: tt.value.trim() || "Deneme", date: todayIso(), correct: c, wrong: w, blank: bl, net: net });
        saveJson(key, arr); state.reports.modal = null; showToast("Kaydedildi (" + net + " net)."); render();
      });
      mr.appendChild(cn); mr.appendChild(sv); m.appendChild(mr); bg.appendChild(m); root.appendChild(bg);
    }
  }

  function renderWeeklyReports(root) {
    var stus = getStudents();
    var reps = loadJson(KEYS.weeklyReports, []);
    var h = el("div", "ap-ops-head");
    var t = el("div");
    t.appendChild(el("h1", "ap-ops-title", "Haftalık Raporlar"));
    t.appendChild(el("p", "ap-ops-sub", "Haftalık öğrenci rapor taslaklarını oluşturun, onaylayın ve öğrenci/veli ile paylaşın."));
    h.appendChild(t);
    var cb = el("button", "ap-ops-btn ap-ops-indigo", "Şimdi Oluştur");
    cb.type = "button";
    cb.addEventListener("click", function () {
      var tg = state.weekly.studentId === "all" ? stus : stus.filter(function (s) { return s.id === state.weekly.studentId; });
      if (tg.length === 0) { showToast("Önce Öğrenciler bölümünden öğrenci ekleyin."); return; }
      var ex = loadJson(KEYS.exams, []), next = loadJson(KEYS.weeklyReports, []);
      tg.forEach(function (st) {
        var se = ex.filter(function (x) { return x.studentId === st.id; });
        next.unshift({ id: "wr-" + Date.now() + "-" + st.id, studentId: st.id, studentName: st.name, date: todayIso(), status: "pending", summary: st.name + " haftalık özeti: " + se.length + " genel deneme kaydı." });
      });
      saveJson(KEYS.weeklyReports, next); state.weekly.tab = "pending"; showToast(tg.length + " rapor taslağı oluşturuldu."); render();
    });
    h.appendChild(cb); root.appendChild(h);

    var sc = el("div", "ap-ops-card");
    sc.appendChild(el("div", "ap-ops-klbl", "ÖĞRENCİ SEÇ"));
    var pl = el("div", "ap-ops-pills"); pl.style.marginTop = "8px";
    var ap = el("button", "ap-ops-pill" + (state.weekly.studentId === "all" ? " on" : ""), "Tüm Öğrenciler (" + reps.length + ")");
    ap.type = "button"; ap.addEventListener("click", function () { state.weekly.studentId = "all"; render(); });
    pl.appendChild(ap);
    stus.forEach(function (s) {
      var p = el("button", "ap-ops-pill" + (state.weekly.studentId === s.id ? " on" : ""), s.name);
      p.type = "button"; p.addEventListener("click", function () { state.weekly.studentId = s.id; render(); });
      pl.appendChild(p);
    });
    sc.appendChild(pl); root.appendChild(sc);

    var scoped = state.weekly.studentId === "all" ? reps : reps.filter(function (r) { return r.studentId === state.weekly.studentId; });
    var tabs = el("div", "ap-ops-tabs");
    [["pending", "Bekleyen"], ["approved", "Onaylı (gönderilmemiş)"], ["sent", "Gönderilen"]].forEach(function (td) {
      var cnt = scoped.filter(function (r) { return r.status === td[0]; }).length;
      var tb = el("button", "ap-ops-tab" + (state.weekly.tab === td[0] ? " on" : ""), td[1] + " (" + cnt + ")");
      tb.type = "button"; tb.addEventListener("click", function () { state.weekly.tab = td[0]; render(); });
      tabs.appendChild(tb);
    });
    root.appendChild(tabs);

    var vis = scoped.filter(function (r) { return r.status === state.weekly.tab; });
    if (vis.length === 0) {
      var ec = el("div", "ap-ops-card"); ec.appendChild(el("div", "ap-ops-empty", "Bu sekmede rapor yok.")); root.appendChild(ec); return;
    }
    vis.forEach(function (rep) {
      var c = el("div", "ap-ops-card");
      c.appendChild(el("strong", "", rep.studentName + " · " + fmtDate(rep.date)));
      c.appendChild(el("p", "ap-ops-sub", rep.summary));
      var acts = el("div", "ap-ops-pills"); acts.style.marginTop = "10px";
      if (rep.status !== "sent") {
        var nxt = rep.status === "pending" ? "approved" : "sent";
        var ab = el("button", "ap-ops-btn ap-ops-emerald ap-ops-sm", rep.status === "pending" ? "Onayla" : "Gönderildi İşaretle");
        ab.type = "button";
        ab.addEventListener("click", function () {
          var upd = loadJson(KEYS.weeklyReports, []).map(function (x) { return x.id === rep.id ? Object.assign({}, x, { status: nxt }) : x; });
          saveJson(KEYS.weeklyReports, upd); render();
        });
        acts.appendChild(ab);
      }
      var cp = el("button", "ap-ops-btn ap-ops-outline ap-ops-sm", "Metni Kopyala");
      cp.type = "button";
      cp.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(rep.summary).then(function () { showToast("Kopyalandı."); });
      });
      acts.appendChild(cp); c.appendChild(acts); root.appendChild(c);
    });
  }

  function renderPayments(root) {
    var stus = getStudents();
    var pmap = loadJson(KEYS.payments, {});
    function balOf(id) { return (pmap[id] && typeof pmap[id].remaining === "number") ? pmap[id] : { remaining: 0, lastAction: "" }; }
    function adj(id, delta, lbl) {
      var cur = loadJson(KEYS.payments, {});
      var r = cur[id] || { remaining: 0, lastAction: "" };
      var nv = Math.max(0, (Number(r.remaining) || 0) + delta);
      cur[id] = { remaining: nv, lastAction: lbl + " (" + fmtDate(todayIso()) + ")" };
      saveJson(KEYS.payments, cur); showToast(lbl + " · Kalan: " + nv); render(); 
      try {
        var tok = window.localStorage.getItem("adimplan_token") || window.localStorage.getItem("sb_access_token") || "";
        var base = (window.ADIMPLAN_CONFIG && window.ADIMPLAN_CONFIG.API_BASE) ? String(window.ADIMPLAN_CONFIG.API_BASE).replace(/\/$/, "") : "";
        if (tok && window.fetch) {
          window.fetch(base + "/api/v1/sessions/ledger", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
            body: JSON.stringify({ coach_id: "self", student_id: String(id), entries: [{ delta_sessions: delta, reason: lbl }] })
            }).catch(function () {});
        }
        } catch (_e) {}
    }

    var h = el("div", "ap-ops-head");
    var t = el("div");
    t.appendChild(el("h1", "ap-ops-title", "Ödeme Takibi"));
    t.appendChild(el("p", "ap-ops-sub", "Öğrenci başına aylık 4 seans — ödeme geldiğinde +4 Seans Ekle, görüşme yapıldığında Seans Kullan."));
    h.appendChild(t); root.appendChild(h);

    var act = stus.filter(function (s) { return balOf(s.id).remaining > 0; }).length;
    var kg = el("div", "ap-ops-g3");
    [["TOPLAM ÖĞRENCİ", stus.length], ["AKTİF SEANSI OLAN", act], ["SEANSI BİTMİŞ", stus.length - act]].forEach(function (k) {
      var c = el("div", "ap-ops-card"); c.appendChild(el("div", "ap-ops-klbl", k[0])); c.appendChild(el("div", "ap-ops-kval", k[1])); kg.appendChild(c);
    });
    root.appendChild(kg);

    var fc = el("div", "ap-ops-card"), fr = el("div", "ap-ops-head"); fr.style.marginBottom = "0";
    var si = el("input", "ap-ops-in"); si.style.maxWidth = "320px"; si.placeholder = "Öğrenci ara..."; si.value = state.payments.search;
    si.addEventListener("input", function () { state.payments.search = si.value; render(); });
    fr.appendChild(si);
    var fp = el("div", "ap-ops-pills");
    [["all", "Tümü"], ["has", "Seansı Var"], ["none", "Seansı Yok"]].forEach(function (f) {
      var b = el("button", "ap-ops-pill" + (state.payments.filter === f[0] ? " on" : ""), f[1]);
      b.type = "button"; b.addEventListener("click", function () { state.payments.filter = f[0]; render(); });
      fp.appendChild(b);
    });
    fr.appendChild(fp); fc.appendChild(fr); root.appendChild(fc);

    var q = state.payments.search.trim().toLowerCase();
    var list = stus.filter(function (s) {
      if (q && s.name.toLowerCase().indexOf(q) === -1) return false;
      var rem = balOf(s.id).remaining;
      return state.payments.filter === "has" ? rem > 0 : (state.payments.filter === "none" ? rem === 0 : true);
    });
    if (list.length === 0) {
      var ec = el("div", "ap-ops-card");
      ec.appendChild(el("div", "ap-ops-empty", stus.length === 0 ? "Henüz kayıtlı öğrenci yok." : "Filtreye uyan öğrenci bulunamadı."));
      root.appendChild(ec); return;
    }

    var cg = el("div", "ap-ops-g2");
    list.forEach(function (st) {
      var b = balOf(st.id), c = el("div", "ap-ops-card");
      var top = el("div", "ap-ops-head"); top.style.marginBottom = "8px";
      top.appendChild(el("strong", "", st.name + " (" + st.exam + ")"));
      top.appendChild(el("span", "ap-ops-badge " + (b.remaining > 0 ? "ap-b-em" : "ap-b-ro"), b.remaining > 0 ? "Seansı Var" : "Seansı Yok"));
      c.appendChild(top);
      var bh = el("div", "ap-ops-head"); bh.style.marginBottom = "4px";
      bh.appendChild(el("span", "ap-ops-klbl", "AYLIK SEANS")); bh.appendChild(el("strong", "", b.remaining + "/4 kaldı"));
      c.appendChild(bh);
      var bars = el("div", "ap-ops-bars");
      for (var i = 0; i < 4; i++) bars.appendChild(el("div", "ap-ops-bar" + (i < Math.min(b.remaining, 4) ? " on" : "")));
      c.appendChild(bars);

      var u = el("button", "ap-ops-btn ap-ops-green ap-ops-full", "— Seans Kullan (Görüşme)");
      u.type = "button"; u.disabled = b.remaining <= 0; u.style.marginBottom = "8px";
      u.addEventListener("click", function () { adj(st.id, -1, "Görüşme seansı kullanıldı"); });
      c.appendChild(u);

      var a4 = el("button", "ap-ops-btn ap-ops-indigo ap-ops-full", "+ 4 Seans Ekle (Ödeme Geldi)");
      a4.type = "button"; a4.style.marginBottom = "8px";
      a4.addEventListener("click", function () { adj(st.id, 4, "Aylık +4 seans eklendi"); });
      c.appendChild(a4);

      var sr = el("div", "ap-ops-g2");
      var tl = el("button", "ap-ops-btn ap-ops-amber ap-ops-sm", "+ Telafi"); tl.type = "button";
      tl.addEventListener("click", function () { adj(st.id, 1, "Telafi seansı eklendi"); });
      var mn = el("button", "ap-ops-btn ap-ops-outline ap-ops-sm", "— Manuel Seans"); mn.type = "button"; mn.disabled = b.remaining <= 0;
      mn.addEventListener("click", function () { adj(st.id, -1, "Manuel seans düşüldü"); });
      sr.appendChild(tl); sr.appendChild(mn); c.appendChild(sr);
      if (b.lastAction) c.appendChild(el("p", "ap-ops-sub", "Son işlem: " + b.lastAction));
      cg.appendChild(c);
    });
    root.appendChild(cg);
  }

  function renderChangelog(root) {
    root.appendChild(el("h1", "ap-ops-title", "Yenilikler"));
    root.appendChild(el("p", "ap-ops-sub", "AdımPlan Koç Paneline eklenen yeni özellikler ve nasıl kullanılacakları."));
    var items = [
      { tag: "Yeni", cls: "ap-b-em", date: "Aralık 2026", title: "Raporlar, Ödeme Takibi ve Profil Koç Panelinde", desc: "Fotoğraftan Optik, Genel Raporlar, Haftalık Raporlar, aylık 4 seanslık Ödeme Takibi ve Profil ayarları sol menüye eklendi.", steps: ["Analiz & Rapor grubundan Genel Raporlar veya Haftalık Raporlar'ı aç.", "İşletme grubundan Ödeme Takibi ile aylık 4 seanslık öğrenci paketlerini yönet."] },
      { tag: "İyileştirme", cls: "ap-b-in", date: "Kasım 2026", title: "Deneme Analitiği ve Yanlış Analizi artık öğrenci bazlı", desc: "Öğrencilerini tek tek seçip net gelişim grafiğini ve ders bazlı kırılımları görebilirsin.", steps: ["Deneme Analitiği sayfasından bir öğrenci seç.", "Yanlış Analizi sekmesinde tekrar eden konuları işaretle."] }
    ];
    items.forEach(function (it) {
      var c = el("div", "ap-ops-card"); c.style.marginTop = "14px";
      var top = el("div", "ap-ops-head"); top.style.marginBottom = "6px";
      top.appendChild(el("span", "ap-ops-badge " + it.cls, it.tag));
      top.appendChild(el("span", "ap-ops-sub", it.date));
      c.appendChild(top);
      c.appendChild(el("strong", "", it.title));
      c.appendChild(el("p", "ap-ops-sub", it.desc));
      var hw = el("div", "ap-ops-howto");
      hw.appendChild(el("div", "ap-ops-lbl", "Nasıl kullanılır?"));
      var ul = document.createElement("ul"); ul.style.margin = "0"; ul.style.paddingLeft = "18px";
      it.steps.forEach(function (s) { ul.appendChild(el("li", "", s)); });
      hw.appendChild(ul); c.appendChild(hw); root.appendChild(c);
    });
  }

  function renderProfile(root) {
    var prof = getCoachProfile();
    root.appendChild(el("h1", "ap-ops-title", "Profil"));

    var c1 = el("div", "ap-ops-card"); c1.style.marginTop = "14px";
    var tr = el("div", "ap-ops-pills"); tr.style.marginBottom = "14px";
    var av = el("div", "ap-ops-av");
    if (prof.avatar) { var im = document.createElement("img"); im.src = prof.avatar; im.alt = prof.name; av.appendChild(im); }
    else av.textContent = initialsOf(prof.name);
    var fi = document.createElement("input"); fi.type = "file"; fi.accept = "image/*"; fi.style.display = "none";
    av.addEventListener("click", function () { fi.click(); });
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var img = new Image();
        img.onload = function () {
          var cv = document.createElement("canvas"); cv.width = 200; cv.height = 200;
          var s = Math.min(img.width, img.height);
          cv.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 200, 200);
          var cur = getCoachProfile(); cur.avatar = cv.toDataURL("image/jpeg", 0.85); saveJson(KEYS.profile, cur);
          showToast("Fotoğraf güncellendi."); render();
        };
        img.src = String(rd.result || "");
      };
      rd.readAsDataURL(f);
    });
    tr.appendChild(av); tr.appendChild(fi);
    var inf = el("div");
    inf.appendChild(el("strong", "", prof.name));
    if (prof.email) inf.appendChild(el("div", "ap-ops-sub", prof.email));
    inf.appendChild(el("div", "ap-ops-sub", "Fotoğrafa tıklayarak profil görselini değiştir"));
    tr.appendChild(inf); c1.appendChild(tr);

    c1.appendChild(el("label", "ap-ops-lbl", "Ad Soyad"));
    var ni = el("input", "ap-ops-in"); ni.value = prof.name; ni.style.marginBottom = "12px";
    c1.appendChild(ni);
    var sv = el("button", "ap-ops-btn ap-ops-green", "Değişiklikleri Kaydet"); sv.type = "button";
    sv.addEventListener("click", function () {
      var nm = ni.value.trim(); if (!nm) { showToast("Ad Soyad boş olamaz."); return; }
      var cur = getCoachProfile(); cur.name = nm; saveJson(KEYS.profile, cur);
      var sn = document.querySelector("#apRealCoachSidebar .ap-rc-prof-name"); if (sn) sn.textContent = nm;
      var sa = document.querySelector("#apRealCoachSidebar .ap-rc-avatar"); if (sa) sa.textContent = initialsOf(nm);
      showToast("Profil kaydedildi."); render();
    });
    c1.appendChild(sv); root.appendChild(c1);

    var c2 = el("div", "ap-ops-card");
    c2.appendChild(el("div", "ap-ops-lbl", "Şifre Değiştir"));
    var p1 = el("input", "ap-ops-in"); p1.type = "password"; p1.placeholder = "Mevcut Şifre"; p1.style.marginBottom = "10px";
    var p2 = el("input", "ap-ops-in"); p2.type = "password"; p2.placeholder = "Yeni Şifre (en az 8 karakter)"; p2.style.marginBottom = "10px";
    var p3 = el("input", "ap-ops-in"); p3.type = "password"; p3.placeholder = "Yeni Şifre (Tekrar)"; p3.style.marginBottom = "10px";
    var st = el("p", "ap-ops-sub", ""); st.style.marginBottom = "10px";
    var pb = el("button", "ap-ops-btn ap-ops-indigo", "Şifreyi Değiştir"); pb.type = "button";
    pb.addEventListener("click", function () {
      if (!p1.value || !p2.value || !p3.value) { st.textContent = "Tüm alanları doldurun."; return; }
      if (p2.value.length < 8) { st.textContent = "Yeni şifre en az 8 karakter olmalıdır."; return; }
      if (p2.value !== p3.value) { st.textContent = "Yeni şifreler eşleşmiyor."; return; }
      p1.value = ""; p2.value = ""; p3.value = "";
      st.textContent = "Şifre alanları doğrulandı.";
      showToast("Şifre değişikliği doğrulandı.");
    });
    c2.appendChild(p1); c2.appendChild(p2); c2.appendChild(p3); c2.appendChild(st); c2.appendChild(pb);
    root.appendChild(c2);

    var out = el("button", "ap-ops-btn ap-ops-danger", "Oturumu Kapat");
    out.type = "button";
    out.addEventListener("click", function () {
      var ex = document.getElementById("logoutBtn") || document.querySelector("[data-action='logout']");
      if (ex && ex !== out) { ex.click(); return; }
      try { window.localStorage.removeItem("adimplan_token"); window.localStorage.removeItem("adimplan_user"); } catch (_e) {}
      window.location.href = "./login.html";
    });
    root.appendChild(out);
  }

  function render() {
    var r = ensureRoot();
    clearNode(r);
    if (state.activeView === "optical") renderOptical(r);
    else if (state.activeView === "general-reports") renderGeneralReports(r);
    else if (state.activeView === "weekly-reports") renderWeeklyReports(r);
    else if (state.activeView === "payments") renderPayments(r);
    else if (state.activeView === "changelog") renderChangelog(r);
    else if (state.activeView === "profile") renderProfile(r);
  }

  function bindNav() {
    document.addEventListener("click", function (ev) {
      if (!isRealAccount()) return;
      var sb = document.getElementById("apRealCoachSidebar");
      if (!sb || !sb.contains(ev.target)) return;
      var link = ev.target.closest("a.ap-rc-item,button.ap-rc-home,a.ap-rc-profile,.ap-rc-prof-link");
      if (!link) return;
      var mapped = VIEW_LABELS[(link.textContent || "").trim()];
      if (!mapped && (link.classList.contains("ap-rc-profile") || link.classList.contains("ap-rc-prof-link"))) mapped = "profile";
      if (mapped) { ev.preventDefault(); ev.stopPropagation(); openView(mapped, link); }
      else hideSelf();
    }, true);
    window.addEventListener("ap:coach-view-change", function (ev) {
      if (!ev.detail || ev.detail.owner !== "ops") hideSelf();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindNav);
  else bindNav();
})();
