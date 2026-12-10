(function () {
  "use strict";

  var SRS_STORAGE_KEY = "adimplan_flashcard_srs";
  var CARDS_STORAGE_KEY = "adimplan_flashcards_v1";
  var SECTION_ID = "fc-srs-stats-card";
  var STYLE_ID = "fc-srs-stats-styles";

  function todayYmd() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function addDaysYmd(days) {
    var dt = new Date();
    dt.setHours(0, 0, 0, 0);
    dt.setDate(dt.getDate() + days);
    var y = dt.getFullYear();
    var m = String(dt.getMonth() + 1).padStart(2, "0");
    var d = String(dt.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function loadSrs() {
    try {
      var raw = localStorage.getItem(SRS_STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch (_err) {
      return {};
    }
  }

  function saveSrs(data) {
    try {
      localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(data));
    } catch (_err) {
      // ignore storage quota errors
    }
  }

  function getActiveCardKey() {
    var cardEl = document.getElementById("fc-card-text");
    var currentText = cardEl ? (cardEl.textContent || "").trim() : "";
    try {
      var rawCards = localStorage.getItem(CARDS_STORAGE_KEY);
      if (rawCards) {
        var cards = JSON.parse(rawCards);
        if (Array.isArray(cards) && cards.length > 0) {
          for (var i = 0; i < cards.length; i++) {
            var c = cards[i];
            if (
              c &&
              (String(c.front || "").trim() === currentText ||
                String(c.back || "").trim() === currentText)
            ) {
              return String(c.id || "card-" + i);
            }
          }
        }
      }
    } catch (_err) {
      // fallback below
    }
    if (currentText) {
      return "card-" + currentText.slice(0, 48);
    }
    return "card-" + Date.now();
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + SECTION_ID + " {",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "  margin: 16px auto 0;",
      "  padding: 20px;",
      "  background: var(--fc-surface, var(--surface, #ffffff));",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "  border: 1px solid var(--fc-border, var(--border, #e2dfd7));",
      "  border-radius: var(--fc-radius, 16px);",
      "  box-shadow: var(--fc-shadow, 0 10px 30px rgba(13, 122, 95, 0.08));",
      "}",
      "#" + SECTION_ID + " *, #" + SECTION_ID + " *::before, #" + SECTION_ID + " *::after {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".fc-srs-header {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  margin-bottom: 14px;",
      "}",
      ".fc-srs-title {",
      "  margin: 0;",
      "  font-size: 1.05rem;",
      "  font-weight: 700;",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "}",
      ".fc-srs-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));",
      "  gap: 10px;",
      "  margin-bottom: 16px;",
      "}",
      ".fc-srs-stat {",
      "  padding: 12px;",
      "  border-radius: 12px;",
      "  background: var(--fc-surface-soft, var(--surface-soft, #f3f1eb));",
      "  border: 1px solid var(--fc-border, var(--border, #e2dfd7));",
      "  min-width: 0;",
      "}",
      ".fc-srs-stat-label {",
      "  display: block;",
      "  font-size: 0.8rem;",
      "  font-weight: 600;",
      "  color: var(--fc-muted, var(--muted, #4b5561));",
      "  margin-bottom: 4px;",
      "}",
      ".fc-srs-stat-value {",
      "  display: block;",
      "  font-size: 1.25rem;",
      "  font-weight: 800;",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "}",
      ".fc-srs-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 10px;",
      "  align-items: center;",
      "}",
      ".fc-srs-btn {",
      "  appearance: none;",
      "  border-radius: 10px;",
      "  padding: 10px 14px;",
      "  font-size: 0.9rem;",
      "  font-weight: 700;",
      "  cursor: pointer;",
      "  border: 1px solid transparent;",
      "  transition: opacity 0.15s ease;",
      "}",
      ".fc-srs-btn:focus-visible {",
      "  outline: 2px solid var(--fc-emerald, #0d7a5f);",
      "  outline-offset: 2px;",
      "}",
      ".fc-srs-btn-repeat {",
      "  background: var(--fc-danger-soft, #fee2e2);",
      "  color: var(--fc-danger, #991b1b);",
      "  border-color: var(--fc-danger, #b91c1c);",
      "}",
      ".fc-srs-btn-medium {",
      "  background: var(--fc-warn-soft, #fef3c7);",
      "  color: var(--fc-warn, #92400e);",
      "  border-color: var(--fc-warn, #b45309);",
      "}",
      ".fc-srs-btn-easy {",
      "  background: var(--fc-emerald, #0d7a5f);",
      "  color: #ffffff;",
      "  border-color: var(--fc-emerald-dark, #095c47);",
      "}",
      ".fc-srs-btn-reset {",
      "  background: var(--fc-surface-soft, var(--surface-soft, #f3f1eb));",
      "  color: var(--fc-ink, var(--text, #18221f));",
      "  border-color: var(--fc-border, var(--border, #e2dfd7));",
      "}",
      ".fc-srs-status {",
      "  margin: 12px 0 0;",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  color: var(--fc-muted, var(--muted, #4b5561));",
      "  min-height: 1.2em;",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function init() {
    if (document.getElementById(SECTION_ID)) return;
    injectStyles();

    var section = document.createElement("section");
    section.id = SECTION_ID;
    section.className = "fc-panel";
    section.setAttribute("aria-labelledby", "fc-srs-stats-title");

    var header = document.createElement("div");
    header.className = "fc-srs-header";

    var title = document.createElement("h2");
    title.id = "fc-srs-stats-title";
    title.className = "fc-srs-title";
    title.textContent = "Aralıklı Tekrar & Zorluk İstatistikleri";

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "fc-srs-btn fc-srs-btn-reset";
    resetBtn.textContent = "Özet Sıfırla";

    header.appendChild(title);
    header.appendChild(resetBtn);

    var grid = document.createElement("div");
    grid.className = "fc-srs-grid";

    function createStatBox(labelText) {
      var box = document.createElement("div");
      box.className = "fc-srs-stat";
      var label = document.createElement("span");
      label.className = "fc-srs-stat-label";
      label.textContent = labelText;
      var value = document.createElement("span");
      value.className = "fc-srs-stat-value";
      value.textContent = "0";
      box.appendChild(label);
      box.appendChild(value);
      grid.appendChild(box);
      return value;
    }

    var dueTodayVal = createStatBox("Bugün Tekrarı Gelen");
    var repeatVal = createStatBox("Tekrar Et (1 Gün)");
    var mediumVal = createStatBox("Orta (3 Gün)");
    var easyVal = createStatBox("Kolay (7 Gün)");

    var actions = document.createElement("div");
    actions.className = "fc-srs-actions";

    var repeatBtn = document.createElement("button");
    repeatBtn.type = "button";
    repeatBtn.className = "fc-srs-btn fc-srs-btn-repeat";
    repeatBtn.textContent = "Tekrar Et (1 Gün)";

    var mediumBtn = document.createElement("button");
    mediumBtn.type = "button";
    mediumBtn.className = "fc-srs-btn fc-srs-btn-medium";
    mediumBtn.textContent = "Orta (3 Gün)";

    var easyBtn = document.createElement("button");
    easyBtn.type = "button";
    easyBtn.className = "fc-srs-btn fc-srs-btn-easy";
    easyBtn.textContent = "Kolay (7 Gün)";

    actions.appendChild(repeatBtn);
    actions.appendChild(mediumBtn);
    actions.appendChild(easyBtn);

    var statusEl = document.createElement("p");
    statusEl.className = "fc-srs-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    function render(message) {
      var srs = loadSrs();
      var today = todayYmd();
      var keys = Object.keys(srs);
      var dueCount = 0;
      var repeatCount = 0;
      var mediumCount = 0;
      var easyCount = 0;

      for (var i = 0; i < keys.length; i++) {
        var entry = srs[keys[i]];
        if (!entry || typeof entry !== "object") continue;
        if (entry.nextReviewDate && entry.nextReviewDate <= today) {
          dueCount++;
        }
        if (entry.rating === "repeat") repeatCount++;
        else if (entry.rating === "medium") mediumCount++;
        else if (entry.rating === "easy") easyCount++;
      }

      dueTodayVal.textContent = String(dueCount);
      repeatVal.textContent = String(repeatCount);
      mediumVal.textContent = String(mediumCount);
      easyVal.textContent = String(easyCount);

      if (typeof message === "string") {
        statusEl.textContent = message;
      } else {
        statusEl.textContent =
          "Toplam değerlendirilen kart: " +
          String(repeatCount + mediumCount + easyCount);
      }
    }

    function rateCard(rating, days, label) {
      var srs = loadSrs();
      var cardKey = getActiveCardKey();
      var nextDate = addDaysYmd(days);
      srs[cardKey] = {
        rating: rating,
        intervalDays: days,
        nextReviewDate: nextDate,
        updatedAt: Date.now(),
      };
      saveSrs(srs);
      render(label + " kaydedildi. Sonraki tekrar: " + nextDate);
    }

    repeatBtn.addEventListener("click", function () {
      rateCard("repeat", 1, "Tekrar Et (1 Gün)");
    });
    mediumBtn.addEventListener("click", function () {
      rateCard("medium", 3, "Orta (3 Gün)");
    });
    easyBtn.addEventListener("click", function () {
      rateCard("easy", 7, "Kolay (7 Gün)");
    });
    resetBtn.addEventListener("click", function () {
      try {
        localStorage.removeItem(SRS_STORAGE_KEY);
      } catch (_err) {
        saveSrs({});
      }
      render("Aralıklı tekrar özeti sıfırlandı.");
    });

    section.appendChild(header);
    section.appendChild(grid);
    section.appendChild(actions);
    section.appendChild(statusEl);

    var mainEl = document.querySelector("main") || document.body;
    mainEl.appendChild(section);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
