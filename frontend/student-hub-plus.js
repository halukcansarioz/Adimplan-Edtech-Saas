(function () {
  "use strict";
  var STYLE_ID = "apStuHubStyles";
  var ROOT_ID = "apStudentHubPlus";
  var KEYS = {
    goals: "ap_stu_goals_v1",
    logs: "ap_stu_extra_logs_v1",
    schedule: "ap_stu_schedule_v1",
    books: "ap_stu_books_v1",
    publishers: "ap_stu_publishers_v1",
    exams: "ap_stu_exams_v1",
    profile: "ap_stu_profile_v1"
  };
  var DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var BRANCHES_17 = [
    "TYT Türkçe", "TYT Matematik", "AYT Matematik", "Geometri",
    "TYT Fizik", "AYT Fizik", "TYT Kimya", "AYT Kimya",
    "TYT Biyoloji", "AYT Biyoloji", "TYT Tarih", "AYT Tarih",
    "TYT Coğrafya", "AYT Coğrafya", "Edebiyat", "Felsefe", "İngilizce"
  ];
  var DEFAULT_PUBS = ["345", "3D", "Acil", "Bilgi Sarmal", "Orijinal", "Karekök", "Limit", "Palme", "Aydın"];
  var EXAM_SCHEMAS = {
    TYT: [
      { id: "tur", name: "Türkçe", max: 40 },
      { id: "sos", name: "Sosyal Bilimler", max: 20 },
      { id: "mat", name: "Temel Matematik", max: 40 },
      { id: "fen", name: "Fen Bilimleri", max: 20 }
    ],
    AYT: [
      { id: "mat", name: "AYT Matematik", max: 40 },
      { id: "fen", name: "AYT Fen / Edebiyat", max: 40 }
    ],
    BRANS: [
      { id: "br", name: "Branş Testi", max: 40 }
    ]
  };

  var state = {
    tab: "home",
    statTab: "soru",
    selectedBranch: BRANCHES_17[0],
    modal: null,
    copyDay: DAYS[0]
  };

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
    var old = document.getElementById("apStuToast");
    if (old) old.remove();
    var t = el("div", "ap-sh-toast", msg);
    t.id = "apStuToast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
    window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      "#" + ROOT_ID + "{max-width:1140px;margin:20px auto 56px;padding:0 16px;color:#1f2937;box-sizing:border-box}" +
      "#" + ROOT_ID + " *{box-sizing:border-box}" +
      ".ap-sh-banner{background:linear-gradient(135deg,#0d7a5f 0%,#0284c7 100%);color:#fff;border-radius:18px;padding:18px 20px;margin-bottom:16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px}" +
      ".ap-sh-cd{display:flex;gap:10px;flex-wrap:wrap}" +
      ".ap-sh-cd-box{background:rgba(255,255,255,.16);border-radius:12px;padding:8px 12px;min-width:64px;text-align:center}" +
      ".ap-sh-cd-v{font-size:1.25rem;font-weight:800;line-height:1.1}.ap-sh-cd-l{font-size:.7rem;opacity:.9;text-transform:uppercase}" +
      ".ap-sh-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}" +
      ".ap-sh-tab{padding:8px 14px;border-radius:999px;border:1px solid #d6d3d1;background:#fff;color:#374151;font-size:.86rem;font-weight:700;cursor:pointer}" +
      ".ap-sh-tab.on{background:#0d7a5f;border-color:#0d7a5f;color:#fff}" +
      ".ap-sh-card{background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(15,23,42,.04)}" +
      ".ap-sh-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}" +
      ".ap-sh-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}" +
      ".ap-sh-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}" +
      ".ap-sh-kpi{border-radius:14px;padding:14px;border:1px solid #e7e5e4;background:#faf9f6}" +
      ".ap-sh-kpi-em{background:#ecfdf5;border-color:#a7f3d0}.ap-sh-kpi-in{background:#eef2ff;border-color:#c7d2fe}" +
      ".ap-sh-klbl{font-size:.74rem;font-weight:700;color:#4b5563;text-transform:uppercase}.ap-sh-kval{font-size:1.45rem;font-weight:800;color:#111827;margin-top:3px}" +
      ".ap-sh-in,.ap-sh-sel{width:100%;padding:9px 11px;border:1px solid #d6d3d1;border-radius:10px;font-size:.88rem;background:#fff;color:#111827;font-family:inherit}" +
      ".ap-sh-lbl{display:block;font-size:.8rem;font-weight:700;color:#374151;margin-bottom:5px}" +
      ".ap-sh-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px;border-radius:10px;border:1px solid transparent;font-size:.86rem;font-weight:700;cursor:pointer}" +
      ".ap-sh-em{background:#0d7a5f;color:#fff}.ap-sh-inb{background:#4f46e5;color:#fff}.ap-sh-out{background:#fff;color:#374151;border-color:#d6d3d1}" +
      ".ap-sh-sm{padding:6px 11px;font-size:.8rem;border-radius:8px}" +
      ".ap-sh-pills{display:flex;flex-wrap:wrap;gap:7px}" +
      ".ap-sh-pill{padding:6px 12px;border-radius:999px;border:1px solid #e5e7eb;background:#fff;color:#374151;font-size:.8rem;font-weight:600;cursor:pointer}" +
      ".ap-sh-pill.on{background:#0d7a5f;border-color:#0d7a5f;color:#fff}" +
      ".ap-sh-streak{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:10px}" +
      ".ap-sh-sday{min-width:0;padding:8px 1px;border-radius:10px;text-align:center;font-size:.76rem;font-weight:700;border:1px solid #e7e5e4;background:#faf9f6;color:#6b7280}" +
      ".ap-sh-sday.on{background:#d1fae5;border-color:#34d399;color:#065f46}" +
      ".ap-sh-mbg{position:fixed;inset:0;background:rgba(15,23,42,.52);z-index:10020;display:flex;align-items:center;justify-content:center;padding:16px}" +
      ".ap-sh-modal{width:100%;max-width:520px;background:#fff;border-radius:16px;padding:20px;max-height:90vh;overflow-y:auto}" +
      ".ap-sh-toast{position:fixed;right:18px;bottom:18px;z-index:10030;background:#064e3b;color:#fff;padding:11px 16px;border-radius:10px;font-size:.86rem;font-weight:600}" +
      "@media(max-width:768px){.ap-sh-g2,.ap-sh-g3,.ap-sh-g4{grid-template-columns:1fr}}" +
      "@media(max-width:420px){.ap-sh-streak{gap:3px}.ap-sh-sday{padding:7px 0;font-size:.66rem}}";
    document.head.appendChild(s);
  }

  function renderCountdown(parent) {
    var ban = el("div", "ap-sh-banner");
    var left = el("div");
    left.appendChild(el("strong", "", "TYT 2027 Geri Sayım · 19 Haziran 2027 10:15"));
    var sub = el("div", "", "Günlük hedeflerini, kitap ilerlemeni ve deneme analizlerini tek yerden yönet.");
    sub.style.fontSize = "0.84rem"; sub.style.opacity = "0.92";
    left.appendChild(sub);

    var diff = Math.max(0, new Date("2027-06-19T10:15:00+03:00").getTime() - Date.now());
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var cd = el("div", "ap-sh-cd");
    [[d, "Gün"], [h, "Saat"], [m, "Dakika"]].forEach(function (pair) {
      var b = el("div", "ap-sh-cd-box");
      b.appendChild(el("div", "ap-sh-cd-v", pair[0]));
      b.appendChild(el("div", "ap-sh-cd-l", pair[1]));
      cd.appendChild(b);
    });
    ban.appendChild(left);
    ban.appendChild(cd);
    parent.appendChild(ban);
  }

  function renderHome(box) {
    var goals = loadJson(KEYS.goals, { questions: 60, minutes: 180 });
    var logs = loadJson(KEYS.logs, []);
    var today = todayIso();
    var todayLogs = logs.filter(function (l) { return l.date === today; });
    var todayQ = todayLogs.reduce(function (a, b) { return a + (Number(b.questions) || 0); }, 0);
    var todayM = todayLogs.reduce(function (a, b) { return a + (Number(b.minutes) || 0); }, 0);

    var g2 = el("div", "ap-sh-g2");
    var c1 = el("div", "ap-sh-kpi ap-sh-kpi-in");
    c1.appendChild(el("div", "ap-sh-klbl", "GÜNLÜK ÇALIŞMA SÜRESİ"));
    c1.appendChild(el("div", "ap-sh-kval", todayM + " / " + goals.minutes + " dk"));
    var c2 = el("div", "ap-sh-kpi ap-sh-kpi-em");
    c2.appendChild(el("div", "ap-sh-klbl", "GÜNLÜK ÇÖZÜLEN SORU"));
    c2.appendChild(el("div", "ap-sh-kval", todayQ + " / " + goals.questions + " soru"));
    g2.appendChild(c1); g2.appendChild(c2);

    var goalCard = el("div", "ap-sh-card");
    var gh = el("div"); gh.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap";
    gh.appendChild(el("strong", "", "Günlük Hedefler & 7 Günlük Seri"));
    var editGoalBtn = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "Hedefleri Düzenle");
    editGoalBtn.type = "button";
    editGoalBtn.addEventListener("click", function () { state.modal = "goals"; render(); });
    gh.appendChild(editGoalBtn);
    goalCard.appendChild(gh);
    goalCard.appendChild(g2);

    var streak = el("div", "ap-sh-streak");
    for (var i = 6; i >= 0; i--) {
      var dt = new Date(Date.now() - i * 86400000);
      var iso = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
      var has = logs.some(function (l) { return l.date === iso; });
      streak.appendChild(el("div", "ap-sh-sday" + (has ? " on" : ""), String(dt.getDate()).padStart(2, "0") + "." + String(dt.getMonth() + 1).padStart(2, "0")));
    }
    goalCard.appendChild(streak);
    box.appendChild(goalCard);

    var exCard = el("div", "ap-sh-card");
    exCard.appendChild(el("strong", "", "Ekstra Çalışma Ekle"));
    var form = el("div", "ap-sh-g3"); form.style.marginTop = "10px";
    var fBr = el("select", "ap-sh-sel");
    BRANCHES_17.forEach(function (b) { var o = document.createElement("option"); o.value = b; o.textContent = b; fBr.appendChild(o); });
    var fTop = el("input", "ap-sh-in"); fTop.placeholder = "Konu / Kitap";
    var fQ = el("input", "ap-sh-in"); fQ.type = "number"; fQ.min = "0"; fQ.placeholder = "Soru sayısı";
    var fM = el("input", "ap-sh-in"); fM.type = "number"; fM.min = "0"; fM.placeholder = "Süre (dk)";
    var fDt = el("input", "ap-sh-in"); fDt.type = "date"; fDt.value = today;
    var fBtn = el("button", "ap-sh-btn ap-sh-em", "+ Çalışma Ekle"); fBtn.type = "button";
    fBtn.addEventListener("click", function () {
      var qv = Math.max(0, parseInt(fQ.value, 10) || 0);
      var mv = Math.max(0, parseInt(fM.value, 10) || 0);
      if (qv === 0 && mv === 0) { toast("Soru sayısı veya süre girin."); return; }
      var arr = loadJson(KEYS.logs, []);
      arr.unshift({ id: "lg-" + Date.now(), date: fDt.value || today, branch: fBr.value, topic: fTop.value.trim() || "Genel", questions: qv, minutes: mv });
      saveJson(KEYS.logs, arr);
      toast("Çalışma kaydedildi.");
      render();
    });
    form.appendChild(fBr); form.appendChild(fTop); form.appendChild(fQ);
    form.appendChild(fM); form.appendChild(fDt); form.appendChild(fBtn);
    exCard.appendChild(form);
    box.appendChild(exCard);
  }

  function renderSchedule(box) {
    var sched = loadJson(KEYS.schedule, {});
    var card = el("div", "ap-sh-card");
    var hd = el("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px";
    hd.appendChild(el("strong", "", "Haftalık Programım"));
    var btns = el("div", "ap-sh-pills");
    var addB = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "+ Etkinlik Ekle"); addB.type = "button";
    addB.addEventListener("click", function () { state.modal = "sched-add"; render(); });
    var cpB = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "Günü Kopyala"); cpB.type = "button";
    cpB.addEventListener("click", function () { state.modal = "sched-copy"; render(); });
    btns.appendChild(addB); btns.appendChild(cpB); hd.appendChild(btns);
    card.appendChild(hd);

    var grid = el("div", "ap-sh-g3");
    DAYS.forEach(function (day) {
      var dc = el("div", "ap-sh-kpi");
      dc.appendChild(el("strong", "", day));
      var items = Array.isArray(sched[day]) ? sched[day] : [];
      if (items.length === 0) {
        var em = el("div", "", "Planlı etkinlik yok."); em.style.fontSize = "0.8rem"; em.style.color = "#6b7280"; em.style.marginTop = "6px";
        dc.appendChild(em);
      } else {
        items.forEach(function (it, idx) {
          var row = el("div"); row.style.cssText = "display:flex;justify-content:space-between;gap:6px;margin-top:6px;font-size:.82rem";
          row.appendChild(el("span", "", (it.start ? it.start + " " : "") + it.title));
          var rm = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "×"); rm.type = "button"; rm.style.padding = "2px 6px";
          rm.addEventListener("click", function () {
            var cur = loadJson(KEYS.schedule, {});
            cur[day] = (cur[day] || []).filter(function (_x, i) { return i !== idx; });
            saveJson(KEYS.schedule, cur); render();
          });
          row.appendChild(rm); dc.appendChild(row);
        });
      }
      grid.appendChild(dc);
    });
    card.appendChild(grid);
    box.appendChild(card);
  }

  function renderBooks(box) {
    var books = loadJson(KEYS.books, []);
    var pubs = loadJson(KEYS.publishers, DEFAULT_PUBS);

    var addCard = el("div", "ap-sh-card");
    addCard.appendChild(el("strong", "", "Kitaplarım — Kitap Ekle"));
    var g = el("div", "ap-sh-g3"); g.style.marginTop = "10px";
    var bSel = el("select", "ap-sh-sel");
    BRANCHES_17.forEach(function (b) { var o = document.createElement("option"); o.value = b; o.textContent = b; bSel.appendChild(o); });
    var pSel = el("select", "ap-sh-sel");
    pubs.forEach(function (p) { var o = document.createElement("option"); o.value = p; o.textContent = p; pSel.appendChild(o); });
    var customPub = el("input", "ap-sh-in"); customPub.placeholder = "Veya yeni yayınevi adı";
    var bTitle = el("input", "ap-sh-in"); bTitle.placeholder = "Kitap adı (Örn: Soru Bankası)";
    var bPages = el("input", "ap-sh-in"); bPages.type = "number"; bPages.min = "1"; bPages.placeholder = "Toplam test / sayfa";
    var addBtn = el("button", "ap-sh-btn ap-sh-em", "+ Kitaplığıma Ekle"); addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      var pub = customPub.value.trim() || pSel.value;
      if (customPub.value.trim() && pubs.indexOf(pub) === -1) {
        pubs.push(pub); saveJson(KEYS.publishers, pubs);
      }
      var list = loadJson(KEYS.books, []);
      list.unshift({ id: "bk-" + Date.now(), branch: bSel.value, publisher: pub, title: bTitle.value.trim() || (pub + " " + bSel.value), total: Math.max(1, parseInt(bPages.value, 10) || 100), done: 0 });
      saveJson(KEYS.books, list);
      toast("Kitap eklendi."); render();
    });
    g.appendChild(bSel); g.appendChild(pSel); g.appendChild(customPub);
    g.appendChild(bTitle); g.appendChild(bPages); g.appendChild(addBtn);
    addCard.appendChild(g);
    box.appendChild(addCard);

    var progCard = el("div", "ap-sh-card");
    progCard.appendChild(el("strong", "", "Kitap İlerleme (17 Branş)"));
    var pills = el("div", "ap-sh-pills"); pills.style.margin = "10px 0 12px";
    BRANCHES_17.forEach(function (br) {
      var pb = el("button", "ap-sh-pill" + (state.selectedBranch === br ? " on" : ""), br);
      pb.type = "button";
      pb.addEventListener("click", function () { state.selectedBranch = br; render(); });
      pills.appendChild(pb);
    });
    progCard.appendChild(pills);

    var filtered = books.filter(function (bk) { return bk.branch === state.selectedBranch; });
    if (filtered.length === 0) {
      var em = el("div", "", state.selectedBranch + " branşında henüz kitap eklenmemiş."); em.style.color = "#6b7280"; em.style.fontSize = "0.88rem";
      progCard.appendChild(em);
    } else {
      filtered.forEach(function (bk) {
        var pct = Math.min(100, Math.round((bk.done / Math.max(1, bk.total)) * 100));
        var row = el("div", "ap-sh-kpi"); row.style.marginBottom = "8px";
        var top = el("div"); top.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap";
        top.appendChild(el("strong", "", bk.publisher + " · " + bk.title + " (" + bk.done + "/" + bk.total + " · %" + pct + ")"));
        var plus = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "+10 İlerle"); plus.type = "button";
        plus.addEventListener("click", function () {
          var upd = loadJson(KEYS.books, []).map(function (x) { return x.id === bk.id ? Object.assign({}, x, { done: Math.min(x.total, x.done + 10) }) : x; });
          saveJson(KEYS.books, upd); render();
        });
        top.appendChild(plus); row.appendChild(top); progCard.appendChild(row);
      });
    }
    box.appendChild(progCard);
  }

  function renderExams(box) {
    var exams = loadJson(KEYS.exams, []);
    var avg = exams.length ? (exams.reduce(function (a, b) { return a + (Number(b.totalNet) || 0); }, 0) / exams.length).toFixed(2) : "0.00";
    var best = exams.length ? Math.max.apply(null, exams.map(function (e) { return Number(e.totalNet) || 0; })).toFixed(2) : "0.00";

    var k4 = el("div", "ap-sh-g4"); k4.style.marginBottom = "14px";
    [["TOPLAM SINAV", exams.length], ["GENEL NET ORT.", avg], ["EN YÜKSEK NET", best], ["SON SINAV", exams[0] ? exams[0].title : "—"]].forEach(function (k) {
      var c = el("div", "ap-sh-kpi"); c.appendChild(el("div", "ap-sh-klbl", k[0])); c.appendChild(el("div", "ap-sh-kval", k[1])); k4.appendChild(c);
    });
    box.appendChild(k4);

    var card = el("div", "ap-sh-card");
    var hd = el("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px";
    hd.appendChild(el("strong", "", "Sınav Sonuçlarım"));
    var addB = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "+ Yeni Sınav Sonucu Ekle"); addB.type = "button";
    addB.addEventListener("click", function () { state.modal = "exam-add"; render(); });
    hd.appendChild(addB); card.appendChild(hd);

    if (exams.length === 0) {
      var p = el("div", "", "Henüz sınav sonucu eklenmedi."); p.style.color = "#6b7280"; card.appendChild(p);
    } else {
      exams.forEach(function (ex) {
        var r = el("div", "ap-sh-kpi"); r.style.marginBottom = "8px";
        r.appendChild(el("strong", "", ex.type + " · " + ex.title + " (" + ex.date + ") — " + ex.totalNet + " net"));
        card.appendChild(r);
      });
    }
    box.appendChild(card);
  }

  function renderStats(box) {
    var logs = loadJson(KEYS.logs, []);
    var exams = loadJson(KEYS.exams, []);
    var books = loadJson(KEYS.books, []);
    var goals = loadJson(KEYS.goals, { questions: 60, minutes: 180 });

    var karne = el("div", "ap-sh-banner");
    var kl = el("div");
    kl.appendChild(el("strong", "", "Haftalık Karne (Yazdır / PDF)"));
    var ks = el("div", "", "Soru, çalışma süresi ve deneme özetini kırık link olmadan doğrudan yazdır veya PDF kaydet.");
    ks.style.fontSize = "0.84rem"; ks.style.opacity = "0.92";
    kl.appendChild(ks);
    var printBtn = el("button", "ap-sh-btn ap-sh-out", "Haftalık Karneyi Yazdır / PDF");
    printBtn.type = "button";
    printBtn.addEventListener("click", function () { window.print(); });
    karne.appendChild(kl); karne.appendChild(printBtn);
    box.appendChild(karne);

    var tabs = el("div", "ap-sh-pills"); tabs.style.marginBottom = "12px";
    [["soru", "Soru Analizi"], ["konu", "Konu Analizi"], ["odev", "Ödev Analizi"], ["hedef", "Hedef Analizi"], ["sure", "Çalışma Süresi"]].forEach(function (t) {
      var b = el("button", "ap-sh-pill" + (state.statTab === t[0] ? " on" : ""), t[1]);
      b.type = "button";
      b.addEventListener("click", function () { state.statTab = t[0]; render(); });
      tabs.appendChild(b);
    });
    box.appendChild(tabs);

    var card = el("div", "ap-sh-card");
    var totQ = logs.reduce(function (a, b) { return a + (Number(b.questions) || 0); }, 0);
    var totM = logs.reduce(function (a, b) { return a + (Number(b.minutes) || 0); }, 0);
    if (state.statTab === "soru") {
      card.appendChild(el("strong", "", "Soru Analizi"));
      card.appendChild(el("p", "", logs.length ? ("Toplam " + totQ + " soru (" + logs.length + " kayıt).") : "Henüz soru kaydı eklenmedi. Ana Sayfa sekmesinden çalışma ekleyebilirsin."));
    } else if (state.statTab === "konu") {
      card.appendChild(el("strong", "", "Konu Analizi"));
      card.appendChild(el("p", "", books.length ? ("Takip edilen " + books.length + " kitap üzerinden konu ilerlemesi güncel.") : "Konu analizi için önce Kitaplarım sekmesinden kaynak ekleyin."));
    } else if (state.statTab === "odev") {
      card.appendChild(el("strong", "", "Ödev Analizi"));
      card.appendChild(el("p", "", "Tamamlanan ve bekleyen haftalık ödev oranların burada özetlenir; koçun ödev atadığında otomatik güncellenir."));
    } else if (state.statTab === "hedef") {
      card.appendChild(el("strong", "", "Hedef Analizi"));
      card.appendChild(el("p", "", "Günlük hedefin: " + goals.questions + " soru · " + goals.minutes + " dk. Kayıtlı deneme: " + exams.length + "."));
    } else {
      card.appendChild(el("strong", "", "Çalışma Süresi"));
      card.appendChild(el("p", "", logs.length ? ("Toplam kayıtlı çalışma süresi: " + totM + " dakika.") : "Henüz çalışma süresi kaydı bulunmuyor."));
    }
    box.appendChild(card);
  }

  function renderProfile(box) {
    var prof = loadJson(KEYS.profile, {});
    var card = el("div", "ap-sh-card");
    card.appendChild(el("strong", "", "Öğrenci ve Veli İletişim Bilgileri"));
    var g = el("div", "ap-sh-g2"); g.style.marginTop = "12px";
    var fields = [
      ["school", "Okul Adı"],
      ["city", "Şehir / İlçe"],
      ["phone", "Öğrenci Telefon"],
      ["birth", "Doğum Tarihi"],
      ["motherName", "Anne Adı Soyadı"],
      ["motherPhone", "Anne Telefon"],
      ["fatherName", "Baba Adı Soyadı"],
      ["fatherPhone", "Baba Telefon"]
    ];
    var inputs = {};
    fields.forEach(function (f) {
      var wrap = el("div");
      wrap.appendChild(el("label", "ap-sh-lbl", f[1]));
      var inp = el("input", "ap-sh-in");
      inp.type = f[0] === "birth" ? "date" : "text";
      inp.value = String(prof[f[0]] || "");
      inputs[f[0]] = inp;
      wrap.appendChild(inp);
      g.appendChild(wrap);
    });
    card.appendChild(g);
    var sv = el("button", "ap-sh-btn ap-sh-em", "Bilgileri Kaydet"); sv.type = "button"; sv.style.marginTop = "14px";
    sv.addEventListener("click", function () {
      var next = {};
      fields.forEach(function (f) { next[f[0]] = inputs[f[0]].value.trim(); });
      saveJson(KEYS.profile, next);
      toast("Öğrenci ve veli bilgileri kaydedildi.");
    });
    card.appendChild(sv);
    box.appendChild(card);
  }

  function renderModal(root) {
    if (!state.modal) return;
    var bg = el("div", "ap-sh-mbg");
    var m = el("div", "ap-sh-modal");
    bg.appendChild(m);

    if (state.modal === "goals") {
      var g = loadJson(KEYS.goals, { questions: 60, minutes: 180 });
      m.appendChild(el("strong", "", "Günlük Hedefleri Düzenle"));
      var qi = el("input", "ap-sh-in"); qi.type = "number"; qi.value = String(g.questions); qi.style.margin = "10px 0";
      var mi = el("input", "ap-sh-in"); mi.type = "number"; mi.value = String(g.minutes); mi.style.marginBottom = "12px";
      m.appendChild(el("label", "ap-sh-lbl", "Günlük Soru Hedefi")); m.appendChild(qi);
      m.appendChild(el("label", "ap-sh-lbl", "Günlük Süre Hedefi (dk)")); m.appendChild(mi);
      var row = el("div", "ap-sh-pills");
      var cn = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "Vazgeç"); cn.type = "button"; cn.addEventListener("click", function () { state.modal = null; render(); });
      var sv = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "Kaydet"); sv.type = "button";
      sv.addEventListener("click", function () {
        saveJson(KEYS.goals, { questions: Math.max(10, parseInt(qi.value, 10) || 60), minutes: Math.max(15, parseInt(mi.value, 10) || 180) });
        state.modal = null; toast("Hedefler güncellendi."); render();
      });
      row.appendChild(cn); row.appendChild(sv); m.appendChild(row);
    } else if (state.modal === "sched-add") {
      m.appendChild(el("strong", "", "Programa Etkinlik Ekle"));
      var ds = el("select", "ap-sh-sel"); ds.style.margin = "10px 0";
      DAYS.forEach(function (d) { var o = document.createElement("option"); o.value = d; o.textContent = d; ds.appendChild(o); });
      var st = el("input", "ap-sh-in"); st.type = "time"; st.value = "17:00"; st.style.marginBottom = "10px";
      var tt = el("input", "ap-sh-in"); tt.placeholder = "Örn: Paragraf Soru Çözümü"; tt.style.marginBottom = "12px";
      m.appendChild(ds); m.appendChild(st); m.appendChild(tt);
      var r2 = el("div", "ap-sh-pills");
      var c2 = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "Kapat"); c2.type = "button"; c2.addEventListener("click", function () { state.modal = null; render(); });
      var s2 = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "Ekle"); s2.type = "button";
      s2.addEventListener("click", function () {
        if (!tt.value.trim()) return;
        var sc = loadJson(KEYS.schedule, {});
        sc[ds.value] = sc[ds.value] || [];
        sc[ds.value].push({ start: st.value, title: tt.value.trim() });
        saveJson(KEYS.schedule, sc); state.modal = null; toast("Etkinlik eklendi."); render();
      });
      r2.appendChild(c2); r2.appendChild(s2); m.appendChild(r2);
    } else if (state.modal === "sched-copy") {
      m.appendChild(el("strong", "", "Günü Diğer Günlere Kopyala"));
      var src = el("select", "ap-sh-sel"); src.style.margin = "10px 0";
      DAYS.forEach(function (d) { var o = document.createElement("option"); o.value = d; o.textContent = "Kaynak: " + d; src.appendChild(o); });
      m.appendChild(src);
      var checks = {};
      DAYS.forEach(function (d) {
        var lb = el("label"); lb.style.cssText = "display:flex;align-items:center;gap:8px;margin:5px 0;font-size:.86rem";
        var cb = document.createElement("input"); cb.type = "checkbox"; checks[d] = cb;
        lb.appendChild(cb); lb.appendChild(document.createTextNode(d)); m.appendChild(lb);
      });
      var r3 = el("div", "ap-sh-pills"); r3.style.marginTop = "12px";
      var c3 = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "İptal"); c3.type = "button"; c3.addEventListener("click", function () { state.modal = null; render(); });
      var s3 = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "Kopyala"); s3.type = "button";
      s3.addEventListener("click", function () {
        var sc = loadJson(KEYS.schedule, {});
        var items = Array.isArray(sc[src.value]) ? sc[src.value] : [];
        DAYS.forEach(function (d) { if (checks[d].checked && d !== src.value) sc[d] = items.slice(); });
        saveJson(KEYS.schedule, sc); state.modal = null; toast("Program kopyalandı."); render();
      });
      r3.appendChild(c3); r3.appendChild(s3); m.appendChild(r3);
    } else if (state.modal === "exam-add") {
      m.appendChild(el("strong", "", "Yeni Sınav Sonucu Ekle"));
      var tp = el("select", "ap-sh-sel"); tp.style.margin = "10px 0";
      ["TYT", "AYT", "BRANS"].forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = k + " Denemesi"; tp.appendChild(o); });
      var nm = el("input", "ap-sh-in"); nm.placeholder = "Sınav Adı *"; nm.style.marginBottom = "10px";
      var rowsBox = el("div");
      var lessonInputs = {};
      function buildRows() {
        clearNode(rowsBox); lessonInputs = {};
        (EXAM_SCHEMAS[tp.value] || EXAM_SCHEMAS.TYT).forEach(function (l) {
          var row = el("div", "ap-sh-g3"); row.style.marginBottom = "8px";
          row.appendChild(el("span", "", l.name + " (/" + l.max + ")"));
          var di = el("input", "ap-sh-in"); di.type = "number"; di.min = "0"; di.max = String(l.max); di.placeholder = "Doğru";
          var yi = el("input", "ap-sh-in"); yi.type = "number"; yi.min = "0"; yi.max = String(l.max); yi.placeholder = "Yanlış";
          lessonInputs[l.id] = { d: di, y: yi, max: l.max };
          row.appendChild(di); row.appendChild(yi); rowsBox.appendChild(row);
        });
      }
      tp.addEventListener("change", buildRows);
      buildRows();
      m.appendChild(tp); m.appendChild(nm); m.appendChild(rowsBox);
      var r4 = el("div", "ap-sh-pills"); r4.style.marginTop = "12px";
      var c4 = el("button", "ap-sh-btn ap-sh-out ap-sh-sm", "Kapat"); c4.type = "button"; c4.addEventListener("click", function () { state.modal = null; render(); });
      var s4 = el("button", "ap-sh-btn ap-sh-em ap-sh-sm", "Kaydet"); s4.type = "button";
      s4.addEventListener("click", function () {
        var totalNet = 0;
        Object.keys(lessonInputs).forEach(function (id) {
          var o = lessonInputs[id];
          var d = Math.max(0, Math.min(o.max, parseInt(o.d.value, 10) || 0));
          var y = Math.max(0, Math.min(o.max - d, parseInt(o.y.value, 10) || 0));
          totalNet += d - y / 4;
        });
        totalNet = Math.round(totalNet * 100) / 100;
        var arr = loadJson(KEYS.exams, []);
        arr.unshift({ id: "se-" + Date.now(), type: tp.value, title: nm.value.trim() || (tp.value + " Denemesi"), date: todayIso(), totalNet: totalNet });
        saveJson(KEYS.exams, arr); state.modal = null; toast("Sınav kaydedildi (" + totalNet + " net)."); render();
      });
      r4.appendChild(c4); r4.appendChild(s4); m.appendChild(r4);
    }

    root.appendChild(bg);
  }

  function render() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    clearNode(root);
    renderCountdown(root);

    var tabs = el("div", "ap-sh-tabs");
    [
      ["home", "Ana Sayfa & Hedefler"],
      ["schedule", "Programım"],
      ["books", "Kitaplarım & İlerleme"],
      ["exams", "Sınavlarım"],
      ["stats", "İstatistikler (5 Sekme)"],
      ["profile", "Profilim & Veli"]
    ].forEach(function (t) {
      var b = el("button", "ap-sh-tab" + (state.tab === t[0] ? " on" : ""), t[1]);
      b.type = "button";
      b.addEventListener("click", function () { state.tab = t[0]; render(); });
      tabs.appendChild(b);
    });
    root.appendChild(tabs);

    var body = el("div");
    if (state.tab === "home") renderHome(body);
    else if (state.tab === "schedule") renderSchedule(body);
    else if (state.tab === "books") renderBooks(body);
    else if (state.tab === "exams") renderExams(body);
    else if (state.tab === "stats") renderStats(body);
    else renderProfile(body);
    root.appendChild(body);

    renderModal(root);
  }

  function mount() {
    injectStyles();
    if (document.getElementById(ROOT_ID)) return;
    var root = el("section");
    root.id = ROOT_ID;
    var host = document.querySelector("main") || document.body;
    host.appendChild(root);
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
