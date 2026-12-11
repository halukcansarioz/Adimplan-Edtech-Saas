(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_exam_builder_drafts";
  var CARD_ID = "examBuilderTemplatesCard";
  var STYLE_ID = "examBuilderTemplatesStyles";

  var PRESETS = [
    {
      id: "tyt-mini",
      label: "TYT Mini Deneme (40 Soru)",
      title: "TYT Mini Deneme",
      count: 40,
      easy: 30,
      medium: 50,
      hard: 20,
    },
    {
      id: "ayt-mat",
      label: "AYT Matematik Tarama (20 Soru)",
      title: "AYT Matematik Tarama",
      count: 20,
      easy: 20,
      medium: 50,
      hard: 30,
    },
    {
      id: "lgs-hiz",
      label: "LGS Hız Testi (20 Soru)",
      title: "LGS Hız Testi",
      count: 20,
      easy: 40,
      medium: 45,
      hard: 15,
    },
  ];

  function clamp(num, min, max) {
    if (!Number.isFinite(num)) {
      return min;
    }
    return Math.min(max, Math.max(min, num));
  }

  function calculateEstimatedMinutes(count, easy, medium, hard) {
    var totalPct = easy + medium + hard;
    if (count <= 0 || totalPct <= 0) {
      return 0;
    }
    var eWeight = easy / totalPct;
    var mWeight = medium / totalPct;
    var hWeight = hard / totalPct;
    var avgMinutesPerQuestion = eWeight * 1.0 + mWeight * 1.5 + hWeight * 2.25;
    return Math.max(1, Math.round(count * avgMinutesPerQuestion));
  }

  function loadDrafts() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveDrafts(drafts) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch (e) {
      // Storage quota or privacy mode fallback
    }
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          onDone(true);
        })
        .catch(function () {
          fallbackCopy(text, onDone);
        });
      return;
    }
    fallbackCopy(text, onDone);
  }

  function fallbackCopy(text, onDone) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      onDone(Boolean(ok));
    } catch (e) {
      onDone(false);
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "#" +
      CARD_ID +
      " {" +
      "  box-sizing: border-box;" +
      "  max-width: 100%;" +
      "  width: 100%;" +
      "  margin: 16px auto;" +
      "  padding: 20px;" +
      "  border-radius: 14px;" +
      "  background: var(--surface-card, #ffffff);" +
      "  color: var(--ink, #1c2421);" +
      "  border: 1px solid var(--border, #dfe5e2);" +
      "  font-family: inherit;" +
      "  overflow-wrap: anywhere;" +
      "}" +
      "#" +
      CARD_ID +
      " *, #" +
      CARD_ID +
      " *::before, #" +
      CARD_ID +
      " *::after { box-sizing: border-box; }" +
      "#" +
      CARD_ID +
      " .ebt-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 14px; }" +
      "#" +
      CARD_ID +
      " .ebt-title { margin: 0; font-size: 1.125rem; font-weight: 700; color: var(--ink, #1c2421); }" +
      "#" +
      CARD_ID +
      " .ebt-subtitle { margin: 4px 0 0; font-size: 0.875rem; color: var(--muted, #5b6762); }" +
      "#" +
      CARD_ID +
      " .ebt-presets { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }" +
      "#" +
      CARD_ID +
      " .ebt-preset-btn {" +
      "  max-width: 100%;" +
      "  padding: 8px 12px;" +
      "  border-radius: 8px;" +
      "  border: 1px solid var(--emerald, #0d7a5f);" +
      "  background: var(--emerald-soft, #e6f4ef);" +
      "  color: var(--emerald-dark, #095c47);" +
      "  font-size: 0.875rem;" +
      "  font-weight: 600;" +
      "  cursor: pointer;" +
      "  text-align: left;" +
      "}" +
      "#" +
      CARD_ID +
      " .ebt-preset-btn:hover { filter: brightness(0.96); }" +
      "#" +
      CARD_ID +
      " .ebt-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 14px; }" +
      "#" +
      CARD_ID +
      " .ebt-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }" +
      "#" +
      CARD_ID +
      " .ebt-label { font-size: 0.8125rem; font-weight: 600; color: var(--ink, #1c2421); }" +
      "#" +
      CARD_ID +
      " .ebt-input {" +
      "  width: 100%; max-width: 100%; min-width: 0;" +
      "  padding: 8px 10px;" +
      "  border-radius: 8px;" +
      "  border: 1px solid var(--border, #dfe5e2);" +
      "  background: var(--bg-ivory, #faf9f6);" +
      "  color: var(--ink, #1c2421);" +
      "  font-size: 0.9375rem;" +
      "}" +
      "#" +
      CARD_ID +
      " .ebt-summary {" +
      "  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;" +
      "  padding: 12px 14px; border-radius: 10px;" +
      "  background: var(--bg-ivory, #faf9f6); border: 1px solid var(--border, #dfe5e2); margin-bottom: 14px;" +
      "}" +
      "#" +
      CARD_ID +
      " .ebt-duration { font-size: 1rem; font-weight: 700; color: var(--emerald-dark, #095c47); }" +
      "#" +
      CARD_ID +
      " .ebt-breakdown { font-size: 0.85rem; color: var(--muted, #5b6762); }" +
      "#" +
      CARD_ID +
      " .ebt-warning { font-size: 0.8125rem; font-weight: 600; color: var(--danger, #b91c1c); margin-bottom: 10px; }" +
      "#" +
      CARD_ID +
      " .ebt-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 16px; }" +
      "#" +
      CARD_ID +
      " .ebt-primary-btn {" +
      "  padding: 9px 16px; border-radius: 8px; border: 1px solid transparent;" +
      "  background: var(--emerald, #0d7a5f); color: #ffffff;" +
      "  font-size: 0.875rem; font-weight: 600; cursor: pointer;" +
      "}" +
      "#" +
      CARD_ID +
      " .ebt-primary-btn:hover { background: var(--emerald-dark, #095c47); }" +
      "#" +
      CARD_ID +
      " .ebt-status { font-size: 0.85rem; font-weight: 600; color: var(--emerald-dark, #095c47); }" +
      "#" +
      CARD_ID +
      " .ebt-drafts-title { margin: 0 0 8px; font-size: 0.9375rem; font-weight: 700; color: var(--ink, #1c2421); }" +
      "#" +
      CARD_ID +
      " .ebt-drafts-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }" +
      "#" +
      CARD_ID +
      " .ebt-draft-item {" +
      "  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;" +
      "  padding: 10px 12px; border-radius: 8px;" +
      "  border: 1px solid var(--border, #dfe5e2); background: var(--bg-ivory, #faf9f6);" +
      "}" +
      "#" +
      CARD_ID +
      " .ebt-draft-info { font-size: 0.85rem; color: var(--ink, #1c2421); min-width: 0; flex: 1 1 200px; }" +
      "#" +
      CARD_ID +
      " .ebt-draft-btns { display: flex; flex-wrap: wrap; gap: 6px; }" +
      "#" +
      CARD_ID +
      " .ebt-copy-btn, #" +
      CARD_ID +
      " .ebt-del-btn {" +
      "  padding: 6px 10px; border-radius: 6px; font-size: 0.8125rem; font-weight: 600; cursor: pointer;" +
      "}" +
      "#" +
      CARD_ID +
      " .ebt-copy-btn { background: var(--surface-card, #ffffff); color: var(--ink, #1c2421); border: 1px solid var(--border, #dfe5e2); }" +
      "#" +
      CARD_ID +
      " .ebt-del-btn { background: var(--danger-soft, #fef2f2); color: var(--danger, #b91c1c); border: 1px solid var(--danger, #b91c1c); }";
    document.head.appendChild(style);
  }

  function buildCard() {
    if (document.getElementById(CARD_ID)) {
      return;
    }

    injectStyles();

    var card = document.createElement("section");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "ebtCardTitle");

    var header = document.createElement("div");
    header.className = "ebt-header";
    var titleWrap = document.createElement("div");
    var titleEl = document.createElement("h2");
    titleEl.id = "ebtCardTitle";
    titleEl.className = "ebt-title";
    titleEl.textContent = "Hazır Sınav Şablonları & Süre/Zorluk Dağılımı";
    var subEl = document.createElement("p");
    subEl.className = "ebt-subtitle";
    subEl.textContent =
      "Tek tıkla hazır şablon uygulayın, soru sayısı ve zorluk dağılımına göre tahmini süreyi hesaplayın.";
    titleWrap.appendChild(titleEl);
    titleWrap.appendChild(subEl);
    header.appendChild(titleWrap);
    card.appendChild(header);

    var presetRow = document.createElement("div");
    presetRow.className = "ebt-presets";
    presetRow.setAttribute("role", "group");
    presetRow.setAttribute("aria-label", "Hazır sınav şablonları");

    var grid = document.createElement("div");
    grid.className = "ebt-grid";

    function makeField(id, labelText, type, value, min, max) {
      var wrap = document.createElement("div");
      wrap.className = "ebt-field";
      var label = document.createElement("label");
      label.className = "ebt-label";
      label.setAttribute("for", id);
      label.textContent = labelText;
      var input = document.createElement("input");
      input.id = id;
      input.className = "ebt-input";
      input.type = type;
      input.value = String(value);
      if (min !== undefined) {
        input.min = String(min);
      }
      if (max !== undefined) {
        input.max = String(max);
      }
      wrap.appendChild(label);
      wrap.appendChild(input);
      grid.appendChild(wrap);
      return input;
    }

    var titleInput = makeField("ebtTemplateTitle", "Şablon Başlığı", "text", "TYT Mini Deneme");
    var countInput = makeField("ebtQuestionCount", "Soru Sayısı", "number", 40, 1, 200);
    var easyInput = makeField("ebtEasyPct", "Kolay (%)", "number", 30, 0, 100);
    var medInput = makeField("ebtMediumPct", "Orta (%)", "number", 50, 0, 100);
    var hardInput = makeField("ebtHardPct", "Zor (%)", "number", 20, 0, 100);

    var warningEl = document.createElement("div");
    warningEl.className = "ebt-warning";
    warningEl.hidden = true;

    var summary = document.createElement("div");
    summary.className = "ebt-summary";
    var durationEl = document.createElement("div");
    durationEl.className = "ebt-duration";
    durationEl.setAttribute("aria-live", "polite");
    var breakdownEl = document.createElement("div");
    breakdownEl.className = "ebt-breakdown";
    summary.appendChild(durationEl);
    summary.appendChild(breakdownEl);

    var actions = document.createElement("div");
    actions.className = "ebt-actions";
    var saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "ebt-primary-btn";
    saveBtn.textContent = "Taslağı Kaydet";
    var statusEl = document.createElement("span");
    statusEl.className = "ebt-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    actions.appendChild(saveBtn);
    actions.appendChild(statusEl);

    var draftsHeading = document.createElement("h3");
    draftsHeading.className = "ebt-drafts-title";
    draftsHeading.textContent = "Kayıtlı Sınav Taslakları";
    var draftsList = document.createElement("ul");
    draftsList.className = "ebt-drafts-list";

    function readState() {
      var title = (titleInput.value || "").trim() || "İsimsiz Sınav Taslağı";
      var count = clamp(parseInt(countInput.value, 10), 1, 200);
      var easy = clamp(parseInt(easyInput.value, 10), 0, 100);
      var medium = clamp(parseInt(medInput.value, 10), 0, 100);
      var hard = clamp(parseInt(hardInput.value, 10), 0, 100);
      var minutes = calculateEstimatedMinutes(count, easy, medium, hard);
      return {
        title: title,
        count: count,
        easy: easy,
        medium: medium,
        hard: hard,
        minutes: minutes,
      };
    }

    function updateCalculation() {
      var s = readState();
      var pctSum = s.easy + s.medium + s.hard;
      if (pctSum !== 100) {
        warningEl.hidden = false;
        warningEl.textContent =
          "Zorluk dağılımı toplamı %" +
          pctSum +
          " (önerilen: %100). Süre orantılı olarak hesaplandı.";
      } else {
        warningEl.hidden = true;
        warningEl.textContent = "";
      }
      durationEl.textContent = "Tahmini Süre: " + s.minutes + " dk";
      if (pctSum > 0) {
        var eQ = Math.round((s.count * s.easy) / pctSum);
        var mQ = Math.round((s.count * s.medium) / pctSum);
        var hQ = Math.max(0, s.count - eQ - mQ);
        breakdownEl.textContent =
          s.count + " Soru • Kolay: " + eQ + " | Orta: " + mQ + " | Zor: " + hQ;
      } else {
        breakdownEl.textContent = s.count + " Soru • Dağılım giriniz";
      }
    }

    function renderDrafts() {
      while (draftsList.firstChild) {
        draftsList.removeChild(draftsList.firstChild);
      }
      var drafts = loadDrafts();
      if (drafts.length === 0) {
        var emptyItem = document.createElement("li");
        emptyItem.className = "ebt-draft-item";
        var emptyText = document.createElement("span");
        emptyText.className = "ebt-draft-info";
        emptyText.textContent = "Henüz kayıtlı taslak yok.";
        emptyItem.appendChild(emptyText);
        draftsList.appendChild(emptyItem);
        return;
      }

      drafts.forEach(function (draft, idx) {
        var li = document.createElement("li");
        li.className = "ebt-draft-item";

        var summaryText =
          draft.title +
          " | " +
          draft.count +
          " Soru | Kolay %" +
          draft.easy +
          " / Orta %" +
          draft.medium +
          " / Zor %" +
          draft.hard +
          " | Tahmini Süre: " +
          draft.minutes +
          " dk";

        var info = document.createElement("span");
        info.className = "ebt-draft-info";
        info.textContent = summaryText;

        var btns = document.createElement("div");
        btns.className = "ebt-draft-btns";

        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "ebt-copy-btn";
        copyBtn.textContent = "Taslağı Kopyala";
        copyBtn.addEventListener("click", function () {
          copyText(summaryText, function (ok) {
            statusEl.textContent = ok
              ? "Taslak panoya kopyalandı."
              : "Panoya kopyalama başarısız oldu.";
          });
        });

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "ebt-del-btn";
        delBtn.textContent = "Sil";
        delBtn.addEventListener("click", function () {
          var current = loadDrafts();
          current.splice(idx, 1);
          saveDrafts(current);
          renderDrafts();
          statusEl.textContent = "Taslak silindi.";
        });

        btns.appendChild(copyBtn);
        btns.appendChild(delBtn);
        li.appendChild(info);
        li.appendChild(btns);
        draftsList.appendChild(li);
      });
    }

    PRESETS.forEach(function (preset) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ebt-preset-btn";
      btn.textContent = preset.label;
      btn.addEventListener("click", function () {
        titleInput.value = preset.title;
        countInput.value = String(preset.count);
        easyInput.value = String(preset.easy);
        medInput.value = String(preset.medium);
        hardInput.value = String(preset.hard);
        var examTitleInput = document.getElementById("examTitleInput");
        if (examTitleInput) {
          examTitleInput.value = preset.title;
          examTitleInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
        updateCalculation();
        statusEl.textContent = preset.label + " şablonu uygulandı.";
      });
      presetRow.appendChild(btn);
    });

    [titleInput, countInput, easyInput, medInput, hardInput].forEach(function (input) {
      input.addEventListener("input", updateCalculation);
    });

    saveBtn.addEventListener("click", function () {
      var s = readState();
      var drafts = loadDrafts();
      drafts.unshift({
        id: "draft-" + Date.now(),
        title: s.title,
        count: s.count,
        easy: s.easy,
        medium: s.medium,
        hard: s.hard,
        minutes: s.minutes,
        createdAt: new Date().toISOString(),
      });
      saveDrafts(drafts.slice(0, 20));
      renderDrafts();
      statusEl.textContent = "Taslak kaydedildi.";
    });

    card.appendChild(presetRow);
    card.appendChild(grid);
    card.appendChild(warningEl);
    card.appendChild(summary);
    card.appendChild(actions);
    card.appendChild(draftsHeading);
    card.appendChild(draftsList);

    var target =
      document.querySelector("main") ||
      document.querySelector(".workspace") ||
      document.querySelector(".app-shell") ||
      document.body;
    target.appendChild(card);

    updateCalculation();
    renderDrafts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildCard);
  } else {
    buildCard();
  }
})();
