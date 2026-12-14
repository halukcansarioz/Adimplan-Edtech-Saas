(function () {
  "use strict";

  var CARD_ID = "parentWeeklyInsightsCard";
  var STYLE_ID = "parentWeeklyInsightsStyles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + CARD_ID + ",",
      "#" + CARD_ID + " * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      "#" + CARD_ID + " {",
      "  width: 100%;",
      "  margin: 16px 0;",
      "  padding: 18px;",
      "  border-radius: 14px;",
      "  background: var(--card, var(--surface, #ffffff));",
      "  color: var(--text, var(--fg, #0f172a));",
      "  border: 1px solid var(--border, #e2e8f0);",
      "  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);",
      "  overflow-wrap: break-word;",
      "}",
      "html.dark #" + CARD_ID + ",",
      "body.dark #" + CARD_ID + ",",
      "[data-theme='dark'] #" + CARD_ID + " {",
      "  background: var(--card, var(--surface, #111827));",
      "  color: var(--text, var(--fg, #f1f5f9));",
      "  border-color: var(--border, #334155);",
      "}",
      "#" + CARD_ID + " .pwi-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  margin-bottom: 14px;",
      "}",
      "#" + CARD_ID + " .pwi-title {",
      "  margin: 0;",
      "  font-size: 1.1rem;",
      "  font-weight: 700;",
      "  color: inherit;",
      "}",
      "#" + CARD_ID + " .pwi-badge {",
      "  font-size: 0.78rem;",
      "  font-weight: 600;",
      "  padding: 4px 10px;",
      "  border-radius: 999px;",
      "  background: #dbeafe;",
      "  color: #1e40af;",
      "}", 
      "html.dark #" + CARD_ID + " .pwi-badge,",
      "body.dark #" + CARD_ID + " .pwi-badge,",
      "[data-theme='dark'] #" + CARD_ID + " .pwi-badge {",
      "  background: #1e3a8a;",
      "  color: #bfdbfe;",
      "}",
      "#" + CARD_ID + " .pwi-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));",
      "  gap: 12px;",
      "  margin-bottom: 14px;",
      "}",
      "#" + CARD_ID + " .pwi-item {",
      "  padding: 12px;",
      "  border-radius: 10px;",
      "  background: var(--bg, rgba(148, 163, 184, 0.08));",
      "  border: 1px solid var(--border, #e2e8f0);",
      "}",
      "html.dark #" + CARD_ID + " .pwi-item,",
      "body.dark #" + CARD_ID + " .pwi-item,",
      "[data-theme='dark'] #" + CARD_ID + " .pwi-item {",
      "  background: var(--bg, rgba(30, 41, 59, 0.65));",
      "  border-color: var(--border, #334155);",
      "}",
      "#" + CARD_ID + " .pwi-label {",
      "  font-size: 0.8rem;",
      "  color: #475569;",
      "  margin-bottom: 4px;",
      "}",
      "html.dark #" + CARD_ID + " .pwi-label,",
      "body.dark #" + CARD_ID + " .pwi-label,",
      "[data-theme='dark'] #" + CARD_ID + " .pwi-label {",
      "  color: #cbd5e1;",
      "}",
      "#" + CARD_ID + " .pwi-value {",
      "  font-size: 1rem;",
      "  font-weight: 700;",
      "  margin-bottom: 4px;",
      "}",
      "#" + CARD_ID + " .pwi-note {",
      "  font-size: 0.82rem;",
      "  color: #475569;",
      "  line-height: 1.4;",
      "}",
      "html.dark #" + CARD_ID + " .pwi-note,",
      "body.dark #" + CARD_ID + " .pwi-note,",
      "[data-theme='dark'] #" + CARD_ID + " .pwi-note {",
      "  color: #cbd5e1;",
      "}",
      "#" + CARD_ID + " .pwi-warn {",
      "  background: #fef3c7;",
      "  color: #92400e;",
      "  font-weight: 600;",
      "}",
      "html.dark #" + CARD_ID + " .pwi-warn,",
      "body.dark #" + CARD_ID + " .pwi-warn,",
      "[data-theme='dark'] #" + CARD_ID + " .pwi-warn {",
      "  background: #78350f;",
      "  color: #fde68a;",
      "}",
      "#" + CARD_ID + " .pwi-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  align-items: center;",
      "}",
      "#" + CARD_ID + " .pwi-btn {",
      "  appearance: none;",
      "  border: 1px solid transparent;",
      "  border-radius: 10px;",
      "  padding: 10px 14px;",
      "  font-size: 0.9rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  transition: opacity 0.15s ease;",
      "}",
      "#" + CARD_ID + " .pwi-btn:hover { opacity: 0.9; }",
      "#" + CARD_ID + " .pwi-btn-primary {",
      "  background: var(--accent, #2563eb);",
      "  color: #ffffff;",
      "}",
      "#" + CARD_ID + " .pwi-btn-whatsapp {",
      "  background: #15803d;",
      "  color: #ffffff;",
      "}",
      "#" + CARD_ID + " .pwi-feedback {",
      "  margin-top: 8px;",
      "  font-size: 0.84rem;",
      "  color: var(--ok, #16a34a);",
      "  min-height: 1.2em;",
      "}",
      "@media (max-width: 640px) {",
      "  #" + CARD_ID + " { padding: 14px; }",
      "  #" + CARD_ID + " .pwi-grid { grid-template-columns: 1fr; }",
      "  #" + CARD_ID + " .pwi-btn { width: 100%; text-align: center; }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function extractInsights() {
    var studentsEl = document.getElementById("students");
    var sessionsEl = document.getElementById("sessionsCard") || document.getElementById("sessions");
    var studentText = studentsEl ? (studentsEl.innerText || "").trim() : "";
    var sessionText = sessionsEl ? (sessionsEl.innerText || "").trim() : "";
    var combined = (studentText + "\n" + sessionText).trim();

    var hasLive = combined.length > 0 && !/yükleniyor|bağlı öğrenci bulunamadı/i.test(combined);
    var studentName = "Öğrencimiz";
    if (studentsEl) {
      var heading = studentsEl.querySelector("h2, h3, strong");
      if (heading && heading.textContent.trim()) {
        studentName = heading.textContent.trim();
      }
    }

    var attendanceVal = "5 / 6 oturum (%83)";
    var attendanceNote = "Devamsızlık uyarısı: 1 etüt katılımı eksik görünüyor.";
    var examVal = "+4,25 net artış";
    var examNote = "Son deneme: 72,50 net (Önceki: 68,25 net)";
    var taskVal = "%86 tamamlandı (12 / 14)";
    var taskNote = "Haftalık planlanan görevlerin çoğu zamanında bitirildi.";

    if (hasLive) {
      // Gerçek veride örnek rakamlar gösterilmez: çıkarılamayan her alan açıkça "veri yok" der.
      attendanceVal = "Henüz oturum kaydı yok";
      attendanceNote = "Katılım bilgisi portalda bulunamadı.";
      examVal = "Henüz deneme verisi yok";
      examNote = "Portalda gösterilecek bir deneme kaydı bulunamadı.";
      taskVal = "Henüz görev verisi yok";
      taskNote = "Haftalık görev bilgisi portalda bulunamadı.";
      var netMatch = combined.match(/([+-]?\d+(?:[.,]\d+)?)\s*net/i);
      if (netMatch) {
        examVal = netMatch[0] + " (Canlı kayıt)";
        examNote = "Portal üzerindeki güncel deneme verisinden özetlendi.";
      }
      var pctMatch = combined.match(/%\s*(\d{1,3})|(\d{1,3})\s*%/);
      if (pctMatch) {
        var pct = pctMatch[1] || pctMatch[2];
        taskVal = "%" + pct + " tamamlama";
        taskNote = "Öğrenci kartındaki aktif görev verisine göre güncellendi.";
      }
      var missMatch = combined.match(/devams[ıi]zl[ıi]k[^\n]*/i);
      if (missMatch) {
        attendanceVal = "Kayıtlı oturum özeti";
        attendanceNote = missMatch[0].slice(0, 90);
      } else if (sessionText) {
        attendanceVal = "Aktif etüt/ders takibi";
        attendanceNote = "Oturum planı ve katılım durumu portalda güncel.";
      }
    }

    return {
      isLive: hasLive,
      studentName: studentName,
      attendanceVal: attendanceVal,
      attendanceNote: attendanceNote,
      examVal: examVal,
      examNote: examNote,
      taskVal: taskVal,
      taskNote: taskNote
    };
  }

  function buildMessage(data) {
    return [
      "Merhaba Hocam, " + data.studentName + " için haftalık veli özeti:",
      "- Etüt/Ders Katılımı: " + data.attendanceVal + " (" + data.attendanceNote + ")",
      "- Son Deneme Trendi: " + data.examVal + " (" + data.examNote + ")",
      "- Haftalık Görev Tamamlama: " + data.taskVal,
      "Haftalık değerlendirme için uygun olduğunuz bir saatte kısa bir görüşme talep ediyorum."
    ].join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function renderCard() {
    injectStyles();
    var data = extractInsights();
    var existing = document.getElementById(CARD_ID);
    var card = existing || document.createElement("section");
    card.id = CARD_ID;
    card.className = "card";
    card.setAttribute("aria-label", "Haftalık Gelişim & Devam Özeti");

    card.innerHTML =
      '<div class="pwi-header">' +
      '  <h2 class="pwi-title">Haftalık Gelişim &amp; Devam Özeti</h2>' +
      '  <span class="pwi-badge" id="pwiBadge">' +
            "</span>" +
      "</div>" +
      '<div class="pwi-grid">' +
      '  <div class="pwi-item">' +
      '    <div class="pwi-label">Etüt / Ders Katılımı &amp; Devamsızlık</div>' +
      '    <div class="pwi-value" id="pwiAttendanceVal"></div>' +
      '    <div class="pwi-note" id="pwiAttendanceNote"></div>' +
      "  </div>" +
      '  <div class="pwi-item">' +
      '    <div class="pwi-label">Son Deneme Net Değişim Trendi</div>' +
      '    <div class="pwi-value" id="pwiExamVal"></div>' +
      '    <div class="pwi-note" id="pwiExamNote"></div>' +
      "  </div>" +
      '  <div class="pwi-item">' +
      '    <div class="pwi-label">Haftalık Görev Tamamlama Oranı</div>' +
      '    <div class="pwi-value" id="pwiTaskVal"></div>' +
      '    <div class="pwi-note" id="pwiTaskNote"></div>' +
      "  </div>" +
      "</div>" +
      '<div class="pwi-actions">' +
      '  <button type="button" class="pwi-btn pwi-btn-primary" id="pwiCopyBtn" aria-label="Koça Görüşme Talebi Kopyala - Haftalık özeti panoya kopyala">Koça Görüşme Talebi Kopyala</button>' +
      '  <button type="button" class="pwi-btn pwi-btn-whatsapp" id="pwiWhatsappBtn" aria-label="WhatsApp ile Sor - Haftalık özeti WhatsApp üzerinden paylaş">WhatsApp ile Sor</button>' +
      "</div>" +
      '<div class="pwi-feedback" id="pwiFeedback" role="status" aria-live="polite"></div>';
    var setField = function (id, val) { var el = card.querySelector("#" + id); if (el) el.textContent = val; };
    setField("pwiBadge", data.isLive ? "Canlı Portal Verisi" : "Örnek Özet");
    setField("pwiAttendanceVal", data.attendanceVal);
    setField("pwiAttendanceNote", data.attendanceNote);
    var attendanceNoteEl = document.getElementById("pwiAttendanceNote");
    if (attendanceNoteEl) {
      // Uyarı rengi yalnızca gerçek devamsızlık kaydı varken kullanılır.
      attendanceNoteEl.classList.toggle("pwi-warn", data.attendanceVal === "Kayıtlı oturum özeti");
    }
    setField("pwiExamVal", data.examVal);
    setField("pwiExamNote", data.examNote);
    setField("pwiTaskVal", data.taskVal);
    setField("pwiTaskNote", data.taskNote);
    
    if (!existing) {
      var main = document.querySelector("main") || document.body;
      var dashboard = document.getElementById("dashboard");
      if (dashboard && dashboard.parentNode === main) {
        main.insertBefore(card, dashboard);
      } else {
        main.appendChild(card);
      }
    }

    var copyBtn = document.getElementById("pwiCopyBtn");
    var waBtn = document.getElementById("pwiWhatsappBtn");
    var feedback = document.getElementById("pwiFeedback");

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var msg = buildMessage(extractInsights());
        copyText(msg)
          .then(function () {
            if (feedback) feedback.textContent = "Görüşme talebi panoya kopyalandı.";
          })
          .catch(function () {
            if (feedback) feedback.textContent = "Panoya kopyalanamadı, lütfen tekrar deneyin.";
          });
      });
    }

    if (waBtn) {
      waBtn.addEventListener("click", function () {
        var msg = buildMessage(extractInsights());
        var url = "https://wa.me/?text=" + encodeURIComponent(msg);
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }
  }

  function init() {
    renderCard();
    var target = document.getElementById("dashboard") || document.querySelector("main");
    if (target && typeof MutationObserver === "function") {
      var timer = null;
      var observer = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(renderCard, 250);
      });
      observer.observe(target, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
