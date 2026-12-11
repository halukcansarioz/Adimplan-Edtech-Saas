(function () {
  "use strict";

  var CARD_ID = "personal-data-backup-center";
  var STYLE_ID = "personal-data-backup-center-styles";
  var STORAGE_PREFIXES = ["adimplan_", "ivme_"];
  // Parola özeti, yönetici parolası ve anahtar içeren kayıtlar yedeğe asla girmez
  // (uygulamanın kendi yedekleme kodundaki BACKUP_SECRET_KEYS ile aynı liste + genel desen).
  var SECRET_KEYS = ["ivme_admin_pass", "ivme_accounts", "ivme_supabase_anon_key", "ivme_workspace_key"];
  var SECRET_PATTERN = /(pass|secret|token|apikey|api_key|anon_key|workspace_key|accounts|salt|hash)/i;

  function isSecretKey(key) {
    return SECRET_KEYS.indexOf(key.toLowerCase()) !== -1 || SECRET_PATTERN.test(key);
  }

  var CATEGORIES = [
    {
      id: "study",
      label: "Çalışma Planları ve Oturumlar",
      patterns: ["study", "plan", "session", "schedule", "pomodoro", "task"],
    },
    {
      id: "progress",
      label: "İlerleme, Denemeler ve Analiz",
      patterns: ["progress", "exam", "score", "analytics", "stats", "goal"],
    },
    {
      id: "profile",
      label: "Profil ve Tercihler",
      patterns: ["user", "profile", "theme", "setting", "lang", "pref", "auth"],
    },
    {
      id: "other",
      label: "Diğer Yerel Kayıtlar",
      patterns: [],
    },
  ];

  function getByteLength(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str).length;
    }
    return str.length * 2;
  }

  function formatKB(bytes) {
    return (bytes / 1024).toFixed(2) + " KB";
  }

  function classifyKey(key) {
    var lower = key.toLowerCase();
    for (var i = 0; i < CATEGORIES.length - 1; i++) {
      var cat = CATEGORIES[i];
      for (var j = 0; j < cat.patterns.length; j++) {
        if (lower.indexOf(cat.patterns[j]) !== -1) {
          return cat.id;
        }
      }
    }
    return "other";
  }

  function collectLocalBackupData() {
    var summaryMap = {};
    for (var i = 0; i < CATEGORIES.length; i++) {
      summaryMap[CATEGORIES[i].id] = {
        id: CATEGORIES[i].id,
        label: CATEGORIES[i].label,
        count: 0,
        bytes: 0,
      };
    }

    var records = {};
    var totalCount = 0;
    var totalBytes = 0;
    var storageError = null;

    try {
      for (var k = 0; k < window.localStorage.length; k++) {
        var key = window.localStorage.key(k);
        if (!key) continue;

        var lowerKey = key.toLowerCase();
        var matchesPrefix = false;
        for (var p = 0; p < STORAGE_PREFIXES.length; p++) {
          if (lowerKey.indexOf(STORAGE_PREFIXES[p]) === 0) {
            matchesPrefix = true;
            break;
          }
        }
        if (!matchesPrefix) continue;
        if (isSecretKey(key)) continue;

        var rawValue = window.localStorage.getItem(key);
        var valueStr = rawValue === null ? "" : rawValue;
        var entryBytes = getByteLength(key) + getByteLength(valueStr);
        var categoryId = classifyKey(key);

        summaryMap[categoryId].count += 1;
        summaryMap[categoryId].bytes += entryBytes;
        totalCount += 1;
        totalBytes += entryBytes;

        try {
          records[key] = JSON.parse(valueStr);
        } catch (_err) {
          records[key] = valueStr;
        }
      }
    } catch (err) {
      storageError = err && err.message ? err.message : "Yerel depolamaya erişilemedi.";
    }

    var categories = [];
    for (var c = 0; c < CATEGORIES.length; c++) {
      categories.push(summaryMap[CATEGORIES[c].id]);
    }

    return {
      categories: categories,
      records: records,
      totalCount: totalCount,
      totalBytes: totalBytes,
      storageError: storageError,
    };
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent =
      "#" +
      CARD_ID +
      " {" +
      "  width: 100%;" +
      "  max-width: 440px;" +
      "  box-sizing: border-box;" +
      "  background: var(--ap-surface, #ffffff);" +
      "  color: var(--ap-ink, #1f2937);" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  border-radius: var(--ap-radius-lg, 18px);" +
      "  box-shadow: var(--ap-shadow-md, 0 8px 24px rgba(15, 23, 42, 0.08));" +
      "  padding: 24px;" +
      "  font-family: var(--ap-font-sans, 'Inter', system-ui, -apple-system, sans-serif);" +
      "  overflow-wrap: anywhere;" +
      "}" +
      "#" +
      CARD_ID +
      " *, #" +
      CARD_ID +
      " *::before, #" +
      CARD_ID +
      " *::after {" +
      "  box-sizing: border-box;" +
      "  max-width: 100%;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-header {" +
      "  margin-bottom: 14px;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-title {" +
      "  margin: 0 0 6px 0;" +
      "  font-size: 1.125rem;" +
      "  font-weight: 700;" +
      "  line-height: 1.3;" +
      "  color: var(--ap-ink, #1f2937);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-subtitle {" +
      "  margin: 0;" +
      "  font-size: 0.875rem;" +
      "  line-height: 1.45;" +
      "  color: var(--ap-muted, #4b5563);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-list {" +
      "  list-style: none;" +
      "  margin: 0 0 14px 0;" +
      "  padding: 0;" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  gap: 8px;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-item {" +
      "  display: flex;" +
      "  justify-content: space-between;" +
      "  align-items: center;" +
      "  gap: 12px;" +
      "  padding: 10px 12px;" +
      "  border-radius: var(--ap-radius-sm, 9px);" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  background: var(--ap-surface-2, #f5f5f4);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-item-label {" +
      "  font-size: 0.875rem;" +
      "  font-weight: 600;" +
      "  color: var(--ap-ink, #1f2937);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-item-meta {" +
      "  font-size: 0.8125rem;" +
      "  font-family: var(--ap-font-mono, ui-monospace, monospace);" +
      "  color: var(--ap-ink, #1f2937);" +
      "  white-space: nowrap;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-total {" +
      "  display: flex;" +
      "  justify-content: space-between;" +
      "  align-items: center;" +
      "  gap: 12px;" +
      "  padding: 10px 12px;" +
      "  margin-bottom: 16px;" +
      "  border-radius: var(--ap-radius-sm, 9px);" +
      "  background: var(--ap-brand-soft, #ecfdf5);" +
      "  border: 1px solid var(--ap-border, #e7e5e4);" +
      "  font-size: 0.875rem;" +
      "  font-weight: 600;" +
      "  color: var(--ap-ink, #1f2937);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-actions {" +
      "  display: flex;" +
      "  flex-wrap: wrap;" +
      "  gap: 10px;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-btn {" +
      "  flex: 1 1 160px;" +
      "  min-height: 40px;" +
      "  padding: 10px 14px;" +
      "  border-radius: var(--ap-radius-sm, 9px);" +
      "  font-size: 0.875rem;" +
      "  font-weight: 600;" +
      "  font-family: inherit;" +
      "  cursor: pointer;" +
      "  text-align: center;" +
      "  transition: background-color 0.15s ease, border-color 0.15s ease;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-btn-primary {" +
      "  background: var(--ap-brand, #0d7a5f);" +
      "  color: #ffffff;" +
      "  border: 1px solid var(--ap-brand, #0d7a5f);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-btn-primary:hover {" +
      "  background: var(--ap-brand-hover, #065f46);" +
      "  border-color: var(--ap-brand-hover, #065f46);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-btn-secondary {" +
      "  background: var(--ap-surface, #ffffff);" +
      "  color: var(--ap-ink, #1f2937);" +
      "  border: 1px solid var(--ap-border, #cbd5e1);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-btn-secondary:hover {" +
      "  background: var(--ap-surface-2, #f5f5f4);" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-btn:focus-visible {" +
      "  outline: 2px solid var(--ap-brand, #0d7a5f);" +
      "  outline-offset: 2px;" +
      "}" +
      "#" +
      CARD_ID +
      " .dbc-status {" +
      "  margin: 12px 0 0 0;" +
      "  min-height: 1.25em;" +
      "  font-size: 0.8125rem;" +
      "  color: var(--ap-muted, #4b5563);" +
      "}" +
      "@media (max-width: 480px) {" +
      "  #" +
      CARD_ID +
      " {" +
      "    padding: 18px;" +
      "  }" +
      "  #" +
      CARD_ID +
      " .dbc-item {" +
      "    flex-direction: column;" +
      "    align-items: flex-start;" +
      "    gap: 4px;" +
      "  }" +
      "}";

    document.head.appendChild(style);
  }

  function renderSummary(listEl, totalEl, statusEl, customStatus) {
    var snapshot = collectLocalBackupData();

    while (listEl.firstChild) {
      listEl.removeChild(listEl.firstChild);
    }

    for (var i = 0; i < snapshot.categories.length; i++) {
      var cat = snapshot.categories[i];
      var item = document.createElement("li");
      item.className = "dbc-item";

      var labelSpan = document.createElement("span");
      labelSpan.className = "dbc-item-label";
      labelSpan.textContent = cat.label;

      var metaSpan = document.createElement("span");
      metaSpan.className = "dbc-item-meta";
      var recordWord = cat.count === 1 ? "record" : "records";
      metaSpan.textContent = cat.count + " " + recordWord + " · " + formatKB(cat.bytes);

      item.appendChild(labelSpan);
      item.appendChild(metaSpan);
      listEl.appendChild(item);
    }

    var totalWord = snapshot.totalCount === 1 ? "record" : "records";
    totalEl.textContent = "";

    var totalLabel = document.createElement("span");
    totalLabel.textContent = "Toplam Yerel Veri";

    var totalMeta = document.createElement("span");
    totalMeta.textContent = snapshot.totalCount + " " + totalWord + " · " + formatKB(snapshot.totalBytes);

    totalEl.appendChild(totalLabel);
    totalEl.appendChild(totalMeta);

    if (snapshot.storageError) {
      statusEl.textContent = snapshot.storageError;
    } else if (customStatus) {
      statusEl.textContent = customStatus;
    } else if (snapshot.totalCount === 0) {
      statusEl.textContent = "Bu tarayıcıda yedeklenecek yerel kayıt bulunamadı.";
    } else {
      statusEl.textContent = "Özet güncel.";
    }

    return snapshot;
  }

  function downloadBackupJson(statusEl) {
    var snapshot = collectLocalBackupData();
    var now = new Date();
    var dateStamp = now.toISOString().slice(0, 10);

    var categorySummary = [];
    for (var i = 0; i < snapshot.categories.length; i++) {
      var cat = snapshot.categories[i];
      categorySummary.push({
        id: cat.id,
        label: cat.label,
        recordCount: cat.count,
        approximateSizeKB: Number((cat.bytes / 1024).toFixed(2)),
      });
    }

    var payload = {
      exportedAt: now.toISOString(),
      source: "Adimplan Personal Data & Study Backup Center",
      prefixes: STORAGE_PREFIXES,
      totalRecords: snapshot.totalCount,
      approximateTotalSizeKB: Number((snapshot.totalBytes / 1024).toFixed(2)),
      categories: categorySummary,
      data: snapshot.records,
    };

    var jsonText = JSON.stringify(payload, null, 2);
    var blob = new Blob([jsonText], { type: "application/json" });
    var objectUrl = URL.createObjectURL(blob);

    var link = document.createElement("a");
    link.href = objectUrl;
    link.download = "adimplan-study-backup-" + dateStamp + ".json";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(function () {
      URL.revokeObjectURL(objectUrl);
    }, 1000);

    var recordWord = "kayıt";
    statusEl.textContent =
      "Yedek indirildi (" + snapshot.totalCount + " " + recordWord + ", " + formatKB(snapshot.totalBytes) + ").";
  }

  function initBackupCenter() {
    if (document.getElementById(CARD_ID)) return;

    injectStyles();

    var section = document.createElement("section");
    section.id = CARD_ID;
    section.setAttribute("aria-labelledby", "dbc-heading");

    var header = document.createElement("div");
    header.className = "dbc-header";

    var heading = document.createElement("h2");
    heading.id = "dbc-heading";
    heading.className = "dbc-title";
    heading.textContent = "Kişisel Veri ve Çalışma Yedek Merkezi";

    var subtitle = document.createElement("p");
    subtitle.className = "dbc-subtitle";
    subtitle.textContent =
      "Bu tarayıcıdaki yerel kayıtlarını kategoriye göre gör ve JSON yedeği indir. Parola ve oturum bilgileri yedeğe girmez.";

    header.appendChild(heading);
    header.appendChild(subtitle);

    var listEl = document.createElement("ul");
    listEl.className = "dbc-list";

    var totalEl = document.createElement("div");
    totalEl.className = "dbc-total";

    var actionsEl = document.createElement("div");
    actionsEl.className = "dbc-actions";

    var downloadBtn = document.createElement("button");
    downloadBtn.type = "button";
    downloadBtn.className = "dbc-btn dbc-btn-primary";
    downloadBtn.textContent = "Yedeği İndir (JSON)";

    var refreshBtn = document.createElement("button");
    refreshBtn.type = "button";
    refreshBtn.className = "dbc-btn dbc-btn-secondary";
    refreshBtn.textContent = "Özeti Yenile";

    actionsEl.appendChild(downloadBtn);
    actionsEl.appendChild(refreshBtn);

    var statusEl = document.createElement("p");
    statusEl.className = "dbc-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");

    downloadBtn.addEventListener("click", function () {
      downloadBackupJson(statusEl);
    });

    refreshBtn.addEventListener("click", function () {
      renderSummary(listEl, totalEl, statusEl, "Özet yenilendi: " + new Date().toLocaleTimeString() + ".");
    });

    section.appendChild(header);
    section.appendChild(listEl);
    section.appendChild(totalEl);
    section.appendChild(actionsEl);
    section.appendChild(statusEl);

    var mainCard = document.querySelector("main.card") || document.querySelector("main");
    if (mainCard && mainCard.parentNode) {
      mainCard.parentNode.insertBefore(section, mainCard.nextSibling);
    } else {
      document.body.appendChild(section);
    }

    renderSummary(listEl, totalEl, statusEl);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBackupCenter);
  } else {
    initBackupCenter();
  }
})();
