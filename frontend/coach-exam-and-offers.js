(function () {
  "use strict";
  var STYLE_ID = "apCoachExtStyles";
  var ROOT_ID = "apCoachExtView";
  var KEYS = {
    exams: "ap_coach_wizard_exams_v1",
    reviews: "ap_coach_student_reviews_v1",
    offers: "ap_coach_incoming_offers_v1"
  };

  var state = {
    tab: "exams",
    wizardStep: 1,
    draft: {
      title: "",
      pdfUrl: "",
      category: "TYT",
      kind: "Online Sınav",
      total: 40,
      choices: 5,
      duration: 60,
      penalty: true,
      instantResult: true,
      answers: []
    }
  };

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
    var old = document.getElementById("apExtToast");
    if (old) old.remove();
    var t = el("div", "ap-ext-toast", msg);
    t.id = "apExtToast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
    window.setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      "body.ap-coach-ext-active main > :not(#" + ROOT_ID + "):not(#apRealCoachSidebar):not(#apRcBackdrop):not(#apRcMobileBar){display:none!important}" +
      "#" + ROOT_ID + "{max-width:1140px;margin:0 auto;padding:24px 20px 64px;color:#1f2937;box-sizing:border-box}" +
      "#" + ROOT_ID + " *{box-sizing:border-box}" +
      ".ap-ext-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}" +
      ".ap-ext-title{margin:0;font-size:1.38rem;font-weight:800;color:#111827}" +
      ".ap-ext-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}" +
      ".ap-ext-tab{padding:8px 14px;border-radius:999px;border:1px solid #d6d3d1;background:#fff;color:#374151;font-size:.86rem;font-weight:700;cursor:pointer}" +
      ".ap-ext-tab.on{background:#0d7a5f;border-color:#0d7a5f;color:#fff}" +
      ".ap-ext-card{background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:18px;margin-bottom:14px}" +
      ".ap-ext-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}" +
      ".ap-ext-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}" +
      ".ap-ext-in,.ap-ext-sel,.ap-ext-ta{width:100%;padding:9px 11px;border:1px solid #d6d3d1;border-radius:10px;font-size:.88rem;background:#fff;color:#111827;font-family:inherit}" +
      ".ap-ext-lbl{display:block;font-size:.8rem;font-weight:700;color:#374151;margin-bottom:5px}" +
      ".ap-ext-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px;border-radius:10px;border:1px solid transparent;font-size:.86rem;font-weight:700;cursor:pointer}" +
      ".ap-ext-em{background:#0d7a5f;color:#fff}.ap-ext-out{background:#fff;color:#374151;border-color:#d6d3d1}.ap-ext-sm{padding:6px 11px;font-size:.8rem;border-radius:8px}" +
      ".ap-ext-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin:12px 0}" +
      ".ap-ext-cell{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:6px 8px;border:1px solid #e5e7eb;border-radius:8px;background:#faf9f6;font-size:.8rem}" +
      ".ap-ext-badge{display:inline-flex;padding:2px 9px;border-radius:999px;font-size:.74rem;font-weight:700;background:#d1fae5;color:#065f46}" +
      ".ap-ext-toast{position:fixed;right:18px;bottom:18px;z-index:10030;background:#064e3b;color:#fff;padding:11px 16px;border-radius:10px;font-size:.86rem;font-weight:600}" +
      "@media(max-width:768px){.ap-ext-g2,.ap-ext-g3{grid-template-columns:1fr}}";
    document.head.appendChild(s);
  }

  function ensureRoot() {
    injectStyles();
    var r = document.getElementById(ROOT_ID);
    if (!r) {
      r = el("section");
      r.id = ROOT_ID;
      r.setAttribute("data-ap-coach-view", "ext");
      r.hidden = true;
      r.style.display = "none";
      (document.querySelector("main") || document.body).appendChild(r);
    }
    return r;
  }

  function hideSelf() {
    document.body.classList.remove("ap-coach-ext-active");
    var r = document.getElementById(ROOT_ID);
    if (r) { r.hidden = true; r.style.display = "none"; }
  }

  function openExt(tabName) {
    if (!isRealAccount()) return;
    state.tab = tabName || "exams";
    ["apCoachHomeDashboard", "apCoachSectionView", "apCoachViewsBundle", "apCoachAnalyticsView", "apCoachOpsView", "apCoachStudentDetailView"].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) { n.hidden = true; n.style.display = "none"; }
    });
    document.body.classList.add("ap-coach-ext-active");
    var r = ensureRoot();
    r.hidden = false;
    r.style.display = "block";
    window.dispatchEvent(new CustomEvent("ap:coach-view-change", { detail: { owner: "ext", view: state.tab } }));
    render();
  }

  function renderExamWizard(box) {
    var d = state.draft;
    var card = el("div", "ap-ext-card");
    card.appendChild(el("strong", "", state.wizardStep === 1 ? "Sınav Sihirbazı — 1. Sınav Bilgileri" : "Sınav Sihirbazı — 2. Cevap Anahtarı"));

    if (state.wizardStep === 1) {
      var g2 = el("div", "ap-ext-g2"); g2.style.marginTop = "12px";
      var f1 = el("div"); f1.appendChild(el("label", "ap-ext-lbl", "Sınav Adı *"));
      var i1 = el("input", "ap-ext-in"); i1.placeholder = "Örn: TYT Genel Deneme #5"; i1.value = d.title;
      i1.addEventListener("input", function () { d.title = i1.value; }); f1.appendChild(i1);

      var f2 = el("div"); f2.appendChild(el("label", "ap-ext-lbl", "Sınav PDF Linki (Drive, ops.)"));
      var i2 = el("input", "ap-ext-in"); i2.placeholder = "https://..."; i2.value = d.pdfUrl;
      i2.addEventListener("input", function () { d.pdfUrl = i2.value; }); f2.appendChild(i2);
      g2.appendChild(f1); g2.appendChild(f2); card.appendChild(g2);

      var g3 = el("div", "ap-ext-g3"); g3.style.marginTop = "10px";
      var f3 = el("div"); f3.appendChild(el("label", "ap-ext-lbl", "Kategori"));
      var s3 = el("select", "ap-ext-sel");
      ["TYT", "LGS Sözel", "LGS Sayısal", "AYT SAY", "AYT EA", "AYT SÖZ", "AYT DİL", "Diğer"].forEach(function (c) {
        var o = document.createElement("option"); o.value = c; o.textContent = c; if (c === d.category) o.selected = true; s3.appendChild(o);
      });
      s3.addEventListener("change", function () { d.category = s3.value; }); f3.appendChild(s3);

      var f4 = el("div"); f4.appendChild(el("label", "ap-ext-lbl", "Toplam Soru"));
      var i4 = el("input", "ap-ext-in"); i4.type = "number"; i4.min = "5"; i4.max = "120"; i4.value = String(d.total);
      i4.addEventListener("input", function () { d.total = Math.max(5, Math.min(120, parseInt(i4.value, 10) || 40)); }); f4.appendChild(i4);

      var f5 = el("div"); f5.appendChild(el("label", "ap-ext-lbl", "Süre (dk)"));
      var i5 = el("input", "ap-ext-in"); i5.type = "number"; i5.min = "5"; i5.max = "240"; i5.value = String(d.duration);
      i5.addEventListener("input", function () { d.duration = Math.max(5, Math.min(240, parseInt(i5.value, 10) || 60)); }); f5.appendChild(i5);
      g3.appendChild(f3); g3.appendChild(f4); g3.appendChild(f5); card.appendChild(g3);

      var sw = el("div", "ap-ext-g2"); sw.style.marginTop = "12px";
      var l1 = el("label"); l1.style.cssText = "display:flex;align-items:center;gap:8px;font-size:.86rem";
      var c1 = document.createElement("input"); c1.type = "checkbox"; c1.checked = d.penalty;
      c1.addEventListener("change", function () { d.penalty = c1.checked; });
      l1.appendChild(c1); l1.appendChild(document.createTextNode("Yanlışlar doğruları götürsün"));

      var l2 = el("label"); l2.style.cssText = "display:flex;align-items:center;gap:8px;font-size:.86rem";
      var c2 = document.createElement("input"); c2.type = "checkbox"; c2.checked = d.instantResult;
      c2.addEventListener("change", function () { d.instantResult = c2.checked; });
      l2.appendChild(c2); l2.appendChild(document.createTextNode("Sonuç öğrenciye hemen görünsün"));
      sw.appendChild(l1); sw.appendChild(l2); card.appendChild(sw);

      var nxt = el("button", "ap-ext-btn ap-ext-em", "Sınavı Oluştur & Cevap Anahtarına Geç →");
      nxt.type = "button"; nxt.style.marginTop = "14px";
      nxt.addEventListener("click", function () {
        if (!d.title.trim()) { toast("Sınav adı girin."); return; }
        d.answers = [];
        for (var i = 0; i < d.total; i++) d.answers.push("A");
        state.wizardStep = 2; render();
      });
      card.appendChild(nxt);
    } else {
      var grid = el("div", "ap-ext-grid");
      var opts = d.choices === 4 ? ["A", "B", "C", "D"] : ["A", "B", "C", "D", "E"];
      d.answers.forEach(function (val, idx) {
        var cell = el("div", "ap-ext-cell");
        cell.appendChild(el("span", "", (idx + 1) + "."));
        var sel = el("select", "ap-ext-sel"); sel.style.width = "58px"; sel.style.padding = "3px";
        opts.forEach(function (ch) {
          var o = document.createElement("option"); o.value = ch; o.textContent = ch; if (ch === val) o.selected = true; sel.appendChild(o);
        });
        sel.addEventListener("change", function () { d.answers[idx] = sel.value; });
        cell.appendChild(sel); grid.appendChild(cell);
      });
      card.appendChild(grid);
      var acts = el("div", "ap-ext-tabs");
      var back = el("button", "ap-ext-btn ap-ext-out ap-ext-sm", "← Geri"); back.type = "button";
      back.addEventListener("click", function () { state.wizardStep = 1; render(); });
      var save = el("button", "ap-ext-btn ap-ext-em ap-ext-sm", "Sınavı Kaydet"); save.type = "button";
      save.addEventListener("click", function () {
        var list = loadJson(KEYS.exams, []);
        list.unshift({
          id: "wx-" + Date.now(),
          title: d.title.trim(),
          category: d.category,
          total: d.total,
          duration: d.duration,
          penalty: d.penalty,
          instantResult: d.instantResult,
          answers: d.answers.slice(),
          date: todayIso()
        });
        saveJson(KEYS.exams, list);
        d.title = ""; state.wizardStep = 1; toast("Sınav ve cevap anahtarı kaydedildi."); render();
      });
      acts.appendChild(back); acts.appendChild(save); card.appendChild(acts);
    }
    box.appendChild(card);

    var saved = loadJson(KEYS.exams, []);
    var listCard = el("div", "ap-ext-card");
    listCard.appendChild(el("strong", "", "Kayıtlı Sınavlarım (" + saved.length + ")"));
    if (saved.length === 0) {
      listCard.appendChild(el("p", "", "Henüz sınav oluşturulmadı."));
    } else {
      saved.forEach(function (ex) {
        var p = el("p", "", ex.title + " · " + ex.category + " · " + ex.total + " soru · " + ex.duration + " dk (" + ex.date + ")");
        listCard.appendChild(p);
      });
    }
    box.appendChild(listCard);
  }

  function renderReviews(box) {
    var list = loadJson(KEYS.reviews, []);
    var c1 = el("div", "ap-ext-card");
    c1.appendChild(el("strong", "", "Öğrenci Yorumları (1. Gönder → 2. Öğrenci Yazar → 3. Onay + Yayın)"));
    var g = el("div", "ap-ext-g3"); g.style.marginTop = "10px";
    var nm = el("input", "ap-ext-in"); nm.placeholder = "Öğrenci / Veli adı";
    var tx = el("input", "ap-ext-in"); tx.placeholder = "Yorum metni";
    var add = el("button", "ap-ext-btn ap-ext-em", "+ Yorum Ekle"); add.type = "button";
    add.addEventListener("click", function () {
      if (!nm.value.trim() || !tx.value.trim()) { toast("Ad ve yorum metnini girin."); return; }
      var arr = loadJson(KEYS.reviews, []);
      arr.unshift({ id: "rv-" + Date.now(), author: nm.value.trim(), text: tx.value.trim(), published: false, date: todayIso() });
      saveJson(KEYS.reviews, arr); toast("Yorum onay listesine eklendi."); render();
    });
    g.appendChild(nm); g.appendChild(tx); g.appendChild(add); c1.appendChild(g);
    box.appendChild(c1);

    var c2 = el("div", "ap-ext-card");
    if (list.length === 0) {
      c2.appendChild(el("p", "", "Henüz öğrenci yorumu yok."));
    } else {
      list.forEach(function (rv) {
        var row = el("div"); row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f1f5f9;flex-wrap:wrap";
        var left = el("div");
        left.appendChild(el("strong", "", rv.author + " · " + rv.date));
        left.appendChild(el("div", "", rv.text));
        var btn = el("button", "ap-ext-btn " + (rv.published ? "ap-ext-out" : "ap-ext-em") + " ap-ext-sm", rv.published ? "Yayından Kaldır" : "Profilde Yayınla");
        btn.type = "button";
        btn.addEventListener("click", function () {
          var upd = loadJson(KEYS.reviews, []).map(function (x) { return x.id === rv.id ? Object.assign({}, x, { published: !x.published }) : x; });
          saveJson(KEYS.reviews, upd); render();
        });
        row.appendChild(left); row.appendChild(btn); c2.appendChild(row);
      });
    }
    box.appendChild(c2);
  }

  function renderOffers(box) {
    var list = loadJson(KEYS.offers, []);
    var c1 = el("div", "ap-ext-card");
    c1.appendChild(el("strong", "", "Gelen Teklifler & Öğrenci Talepleri"));
    var g = el("div", "ap-ext-g3"); g.style.marginTop = "10px";
    var nm = el("input", "ap-ext-in"); nm.placeholder = "Veli / Öğrenci adı";
    var nt = el("input", "ap-ext-in"); nt.placeholder = "Hedef sınav / not (Örn: 12. Sınıf YKS)";
    var add = el("button", "ap-ext-btn ap-ext-em", "+ Talep Kaydet"); add.type = "button";
    add.addEventListener("click", function () {
      if (!nm.value.trim()) { toast("İsim girin."); return; }
      var arr = loadJson(KEYS.offers, []);
      arr.unshift({ id: "of-" + Date.now(), name: nm.value.trim(), note: nt.value.trim() || "Koçluk talebi", status: "Yeni", date: todayIso() });
      saveJson(KEYS.offers, arr); toast("Talep kaydedildi."); render();
    });
    g.appendChild(nm); g.appendChild(nt); g.appendChild(add); c1.appendChild(g);
    box.appendChild(c1);

    var c2 = el("div", "ap-ext-card");
    if (list.length === 0) {
      c2.appendChild(el("p", "", "Henüz gelen teklif kaydı yok."));
    } else {
      list.forEach(function (of) {
        var row = el("div"); row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f1f5f9;flex-wrap:wrap";
        var left = el("div");
        left.appendChild(el("strong", "", of.name + " · " + of.date));
        left.appendChild(el("div", "", of.note));
        var sel = el("select", "ap-ext-sel"); sel.style.width = "140px";
        ["Yeni", "Görüşüldü", "Kayıt Oldu", "Arşiv"].forEach(function (st) {
          var o = document.createElement("option"); o.value = st; o.textContent = st; if (st === of.status) o.selected = true; sel.appendChild(o);
        });
        sel.addEventListener("change", function () {
          var upd = loadJson(KEYS.offers, []).map(function (x) { return x.id === of.id ? Object.assign({}, x, { status: sel.value }) : x; });
          saveJson(KEYS.offers, upd); toast("Talep durumu güncellendi.");
        });
        row.appendChild(left); row.appendChild(sel); c2.appendChild(row);
      });
    }
    box.appendChild(c2);
  }

  function render() {
    var r = ensureRoot();
    clearNode(r);
    var hd = el("div", "ap-ext-head");
    hd.appendChild(el("h1", "ap-ext-title", "Sınav Sihirbazı, Yorumlar & Teklifler"));
    var back = el("button", "ap-ext-btn ap-ext-out ap-ext-sm", "← Ana Sayfaya Dön"); back.type = "button";
    back.addEventListener("click", function () {
      hideSelf();
      var home = document.getElementById("apCoachHomeDashboard");
      if (home) { home.hidden = false; home.style.display = "block"; }
    });
    hd.appendChild(back); r.appendChild(hd);

    var tabs = el("div", "ap-ext-tabs");
    [["exams", "Sınav Sihirbazı"], ["reviews", "Öğrenci Yorumları"], ["offers", "Gelen Teklifler"]].forEach(function (t) {
      var b = el("button", "ap-ext-tab" + (state.tab === t[0] ? " on" : ""), t[1]);
      b.type = "button"; b.addEventListener("click", function () { state.tab = t[0]; render(); });
      tabs.appendChild(b);
    });
    r.appendChild(tabs);

    var body = el("div");
    if (state.tab === "exams") renderExamWizard(body);
    else if (state.tab === "reviews") renderReviews(body);
    else renderOffers(body);
    r.appendChild(body);
  }

  window.apCoachExt = { open: openExt };
  window.addEventListener("ap:coach-view-change", function (ev) {
    if (!ev.detail || ev.detail.owner !== "ext") hideSelf();
  });
})();
