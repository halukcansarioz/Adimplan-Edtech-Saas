(function () {
  "use strict";
  var STYLE_ID = "apWrongNbStyles";
  var ROOT_ID = "apStudentWrongNotebook";
  var KEY = "ap_stu_wrong_notebook_v1";

  var SUBJECTS = [
    "TYT Türkçe", "TYT Matematik", "TYT Geometri", "TYT Fizik", "TYT Kimya", "TYT Biyoloji",
    "TYT Tarih", "TYT Coğrafya", "TYT Felsefe", "TYT Din Kültürü ve Ahlak Bilgisi",
    "AYT Matematik", "AYT Geometri", "AYT Fizik", "AYT Kimya", "AYT Biyoloji",
    "AYT Türk Dili ve Edebiyatı", "AYT Tarih-1", "AYT Coğrafya-1", "AYT Tarih-2", "AYT Coğrafya-2",
    "AYT Felsefe Grubu", "AYT Din Kültürü ve Ahlak Bilgisi",
    "YDT İngilizce", "YDT Almanca", "YDT Fransızca", "YDT Arapça", "YDT Rusça"
  ];

  var state = { filter: "Tümü", photoData: "", photoName: "", aiConsent: false, aiSuggestion: null, subject: SUBJECTS[0], topic: "", kind: "Yanlış", note: "" };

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

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      "#" + ROOT_ID + "{max-width:1140px;margin:0 auto 56px;padding:0 16px;color:#1f2937;box-sizing:border-box}" +
      "#" + ROOT_ID + " *{box-sizing:border-box}" +
      ".ap-wn-card{background:#fff;border:1px solid #e7e5e4;border-radius:16px;padding:18px;margin-bottom:14px}" +
      ".ap-wn-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}" +
      ".ap-wn-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}" +
      ".ap-wn-in,.ap-wn-sel{width:100%;padding:9px 11px;border:1px solid #d6d3d1;border-radius:10px;font-size:.88rem;background:#fff;color:#111827}" +
      ".ap-wn-btn{padding:9px 14px;border-radius:10px;border:1px solid transparent;font-size:.86rem;font-weight:700;cursor:pointer}" +
      ".ap-wn-btn:disabled{opacity:.55;cursor:not-allowed}" +
      ".ap-wn-em{background:#0d7a5f;color:#fff}.ap-wn-out{background:#fff;color:#374151;border-color:#d6d3d1}" +
      ".ap-wn-pills{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}" +
      ".ap-wn-pill{padding:5px 11px;border-radius:999px;border:1px solid #e5e7eb;background:#fff;color:#374151;font-size:.78rem;font-weight:600;cursor:pointer}" +
      ".ap-wn-pill.on{background:#0d7a5f;border-color:#0d7a5f;color:#fff}" +
      ".ap-wn-badge{display:inline-flex;padding:2px 8px;border-radius:999px;font-size:.74rem;font-weight:700}" +
      ".ap-wn-b-w{background:#ffe4e6;color:#be123c}.ap-wn-b-b{background:#fef3c7;color:#92400e}.ap-wn-b-ok{background:#d1fae5;color:#065f46}" +
      "@media(max-width:768px){.ap-wn-g3,.ap-wn-g2{grid-template-columns:1fr}}";
    document.head.appendChild(s);
  }

  function resizePhoto(file, cb) {
    if (file.size > 12 * 1024 * 1024) {
      window.alert("Fotoğraf en fazla 12 MB olabilir.");
      return;
    }
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxW = 720;
        var scale = Math.min(1, maxW / Math.max(1, img.width));
        var cv = document.createElement("canvas");
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(rd.result || "");
    };
    rd.readAsDataURL(file);
  }

  function render() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    clearNode(root);

    var items = loadJson(KEY, []);
    var wrongCnt = items.filter(function (x) { return x.kind === "Yanlış" && !x.solved; }).length;
    var blankCnt = items.filter(function (x) { return x.kind === "Boş" && !x.solved; }).length;

    var card = el("div", "ap-wn-card");
    var hd = el("div"); hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px";
    hd.appendChild(el("strong", "", "Yanlış Defterim (Fotoğraf & Konu Takibi)"));
    hd.appendChild(el("span", "ap-wn-badge ap-wn-b-w", wrongCnt + " Yanlış · " + blankCnt + " Boş Bekliyor"));
    card.appendChild(hd);

    var form = el("div", "ap-wn-g3");
    var subSel = el("select", "ap-wn-sel");
    SUBJECTS.forEach(function (s) { var o = document.createElement("option"); o.value = s; o.textContent = s; subSel.appendChild(o); });
    subSel.value = state.subject;
    subSel.addEventListener("change", function () { state.subject = subSel.value; });
    var topIn = el("input", "ap-wn-in"); topIn.placeholder = "Konu (Örn: Türev, Paragraf)"; topIn.value = state.topic;
    topIn.addEventListener("input", function () { state.topic = topIn.value; });
    var kindSel = el("select", "ap-wn-sel");
    ["Yanlış", "Boş"].forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = k; kindSel.appendChild(o); });
    kindSel.value = state.kind;
    kindSel.addEventListener("change", function () { state.kind = kindSel.value; });

    var noteIn = el("input", "ap-wn-in"); noteIn.placeholder = "Neden yanlış yaptım / kısa not"; noteIn.value = state.note;
    noteIn.addEventListener("input", function () { state.note = noteIn.value; });
    var fileIn = document.createElement("input"); fileIn.type = "file"; fileIn.accept = "image/*"; fileIn.style.display = "none";
    var photoBtn = el("button", "ap-wn-btn ap-wn-out", state.photoName ? ("Fotoğraf: " + state.photoName) : "Soru Fotoğrafı Ekle");
    photoBtn.type = "button";
    photoBtn.addEventListener("click", function () { fileIn.click(); });
    fileIn.addEventListener("change", function () {
      var f = fileIn.files && fileIn.files[0]; if (!f) return;
      if (f.size > 12 * 1024 * 1024) { window.alert("Fotoğraf en fazla 12 MB olabilir."); fileIn.value = ""; return; }
      state.photoName = f.name;
      state.aiSuggestion = null;
      state.aiConsent = false;
      resizePhoto(f, function (url) { state.photoData = url; render(); });
    });

    var privacy = el("div");
    privacy.style.cssText = "grid-column:1/-1;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px;color:#475569";
    var consentLabel = document.createElement("label");
    consentLabel.style.cssText = "display:flex;align-items:flex-start;gap:8px;cursor:pointer";
    var consent = document.createElement("input"); consent.type = "checkbox"; consent.checked = state.aiConsent;
    consent.addEventListener("change", function () { state.aiConsent = consent.checked; if (analyzeBtn) analyzeBtn.disabled = !state.photoData || !state.aiConsent; });
    consentLabel.appendChild(consent);
    consentLabel.appendChild(el("span", "", "Fotoğrafın konu tahmini için OpenAI yapay zekâ servisine gönderilmesini onaylıyorum. AdımPlan sunucusunda saklanmaz; analiz önerisini kaydetmeden önce kontrol ederim."));
    privacy.appendChild(consentLabel);
    privacy.appendChild(el("div", "", "Bir fotoğrafta tek soru kullanın. Yanlış/Boş seçimini siz yapın; AI yalnızca ders ve konu önerir, cevap anahtarı veya tüm deneme kâğıdından toplu sonuç çıkarmaz."));
    var analyzeBtn = el("button", "ap-wn-btn ap-wn-out", "Fotoğraftan Konu Öner"); analyzeBtn.type = "button";
    analyzeBtn.disabled = !state.photoData || !state.aiConsent;
    var aiStatus = el("div", ""); aiStatus.setAttribute("role", "status"); aiStatus.style.cssText = "grid-column:1/-1;font-size:12px;color:#475569";
    analyzeBtn.addEventListener("click", async function () {
      if (!state.photoData || !state.aiConsent) return;
      analyzeBtn.disabled = true; aiStatus.textContent = "Fotoğraf inceleniyor…";
      try {
        var config = window.ADIMPLAN_CONFIG || {};
        var apiBase = typeof window.adimplanApiBase === "function" ? window.adimplanApiBase() : (config.apiUrl || "");
        if (!apiBase) throw new Error("AI analiz servisi yapılandırılmamış.");
        var sync = window.AdimplanSync;
        var client = sync && typeof sync.getClient === "function" ? sync.getClient() : null;
        var sessionResult = client && client.auth ? await client.auth.getSession() : null;
        var accessToken = sessionResult && sessionResult.data && sessionResult.data.session && sessionResult.data.session.access_token;
        if (!accessToken) throw new Error("AI analizi için öğrenci hesabınızla giriş yapın.");
        var response = await fetch(String(apiBase).replace(/\/$/, "") + "/api/v1/ai/analyze-wrong-question", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + accessToken },
          body: JSON.stringify({ image_data_url: state.photoData, kind: kindSel.value })
        });
        var data = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Analiz tamamlanamadı.");
        state.aiSuggestion = data;
        if (data.subject) {
          if (!SUBJECTS.includes(data.subject)) { SUBJECTS.push(data.subject); var option = document.createElement("option"); option.value = data.subject; option.textContent = data.subject; subSel.appendChild(option); }
          state.subject = data.subject;
        }
        if (data.topic) state.topic = data.topic;
        if (data.summary) state.note = data.summary;
        render();
      } catch (error) {
        aiStatus.textContent = error.message || "Analiz yapılamadı. Ders ve konuyu kendiniz seçebilirsiniz.";
        analyzeBtn.disabled = !state.photoData || !state.aiConsent;
      }
    });

    var suggestion = el("div", "");
    suggestion.style.cssText = "grid-column:1/-1;font-size:12px;color:#065f46";
    if (state.aiSuggestion) {
      suggestion.textContent = "AI önerisi (kontrol edin): " + (state.aiSuggestion.subject || "Ders belirsiz") + " · " + (state.aiSuggestion.topic || "Konu belirsiz") + (state.aiSuggestion.confidence != null ? " · Güven: %" + Math.round(state.aiSuggestion.confidence * 100) : "") + ". Öneriyi düzenleyip Deftere Ekle'ye basarak kaydedin.";
    }

    var addBtn = el("button", "ap-wn-btn ap-wn-em", "+ Deftere Ekle"); addBtn.type = "button";
    addBtn.addEventListener("click", function () {
      var list = loadJson(KEY, []);
      list.unshift({
        id: "wn-" + Date.now(),
        subject: subSel.value,
        topic: topIn.value.trim() || "Genel Konu",
        kind: kindSel.value,
        note: noteIn.value.trim(),
        photo: state.photoData,
        solved: false,
        date: todayIso()
      });
      saveJson(KEY, list);
      state.photoData = ""; state.photoName = ""; state.aiSuggestion = null; state.aiConsent = false; state.topic = ""; state.note = "";
      render();
    });

    form.appendChild(subSel); form.appendChild(topIn); form.appendChild(kindSel);
    form.appendChild(noteIn); form.appendChild(photoBtn); form.appendChild(addBtn);
    form.appendChild(privacy); form.appendChild(analyzeBtn); form.appendChild(aiStatus); form.appendChild(suggestion);
    card.appendChild(form); card.appendChild(fileIn);

    var counts = {};
    items.filter(function (x) { return !x.solved; }).forEach(function (x) {
      var k = x.subject + " · " + x.topic;
      counts[k] = (counts[k] || 0) + 1;
    });
    var keys = Object.keys(counts);
    if (keys.length > 0) {
      var sum = el("div", "ap-wn-pills");
      keys.slice(0, 8).forEach(function (k) {
        sum.appendChild(el("span", "ap-wn-badge ap-wn-b-b", k + ": " + counts[k]));
      });
      card.appendChild(sum);
    }

    var pills = el("div", "ap-wn-pills");
    ["Tümü", "Yanlış", "Boş", "Çözüldü"].forEach(function (f) {
      var b = el("button", "ap-wn-pill" + (state.filter === f ? " on" : ""), f);
      b.type = "button";
      b.addEventListener("click", function () { state.filter = f; render(); });
      pills.appendChild(b);
    });
    card.appendChild(pills);

    var filtered = items.filter(function (x) {
      if (state.filter === "Çözüldü") return x.solved;
      if (state.filter === "Yanlış" || state.filter === "Boş") return x.kind === state.filter && !x.solved;
      return true;
    });

    if (filtered.length === 0) {
      var em = el("p", "", "Henüz kayıtlı yanlış veya boş soru yok.");
      em.style.color = "#6b7280"; em.style.fontSize = "0.88rem";
      card.appendChild(em);
    } else {
      var grid = el("div", "ap-wn-g2");
      filtered.forEach(function (it) {
        var box = el("div", "ap-wn-card");
        box.style.marginBottom = "0";
        var top = el("div"); top.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap";
        top.appendChild(el("strong", "", it.subject + " · " + it.topic));
        top.appendChild(el("span", "ap-wn-badge " + (it.solved ? "ap-wn-b-ok" : (it.kind === "Yanlış" ? "ap-wn-b-w" : "ap-wn-b-b")), it.solved ? "Çözüldü" : it.kind));
        box.appendChild(top);
        if (it.note) box.appendChild(el("div", "", it.note));
        if (it.photo) {
          var im = document.createElement("img");
          im.src = it.photo; im.alt = it.topic;
          im.style.cssText = "width:100%;max-height:180px;object-fit:contain;border-radius:10px;margin-top:8px;border:1px solid #e7e5e4";
          box.appendChild(im);
        }
        var acts = el("div", "ap-wn-pills");
        var tog = el("button", "ap-wn-btn ap-wn-out", it.solved ? "Tekrar İşaretle" : "Çözüldü İşaretle");
        tog.type = "button";
        tog.addEventListener("click", function () {
          var upd = loadJson(KEY, []).map(function (x) { return x.id === it.id ? Object.assign({}, x, { solved: !x.solved }) : x; });
          saveJson(KEY, upd); render();
        });
        var del = el("button", "ap-wn-btn ap-wn-out", "Sil");
        del.type = "button";
        del.addEventListener("click", function () {
          var upd = loadJson(KEY, []).filter(function (x) { return x.id !== it.id; });
          saveJson(KEY, upd); render();
        });
        acts.appendChild(tog); acts.appendChild(del); box.appendChild(acts);
        grid.appendChild(box);
      });
      card.appendChild(grid);
    }

    root.appendChild(card);
  }

  function mount() {
    injectStyles();
    if (document.getElementById(ROOT_ID)) return;
    var root = el("section");
    root.id = ROOT_ID;
    (document.querySelector("main") || document.body).appendChild(root);
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
