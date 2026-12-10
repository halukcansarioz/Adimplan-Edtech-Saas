(function () {
  "use strict";

  var SCORE_KEY = "adimplan_last_calculated_score";
  var FAV_KEY = "adimplan_pref_favorites";

  function injectStyles() {
    if (document.getElementById("ap-score-bridge-styles")) return;
    var style = document.createElement("style");
    style.id = "ap-score-bridge-styles";
    style.textContent = [
      ".ap-bridge-card, .ap-bridge-bar, .ap-fav-panel {",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "  background: var(--ap-surface, #ffffff);",
      "  color: var(--ap-ink, #1f2937);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  border-radius: var(--ap-radius-lg, 14px);",
      "  padding: 16px 18px;",
      "  margin: 16px 0;",
      "  box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.06));",
      "  font-family: var(--ap-font-sans, inherit);",
      "  overflow-wrap: anywhere;",
      "}",
      ".ap-bridge-row {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  max-width: 100%;",
      "}",
      ".ap-bridge-info {",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 4px;",
      "  min-width: 0;",
      "  flex: 1 1 220px;",
      "}",
      ".ap-bridge-title {",
      "  font-size: 15px;",
      "  font-weight: 700;",
      "  color: var(--ap-ink, #1f2937);",
      "  margin: 0;",
      "}",
      ".ap-bridge-meta {",
      "  font-size: 13px;",
      "  color: var(--ap-muted, #6b7280);",
      "  margin: 0;",
      "  line-height: 1.45;",
      "}",
      ".ap-bridge-actions {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 8px;",
      "  max-width: 100%;",
      "}",
      ".ap-bridge-btn {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  gap: 6px;",
      "  padding: 9px 14px;",
      "  border-radius: var(--ap-radius-md, 10px);",
      "  border: 1px solid transparent;",
      "  background: var(--ap-brand, #0d7a5f);",
      "  color: #ffffff;",
      "  font-size: 13px;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "  text-decoration: none;",
      "}",
      ".ap-bridge-btn:hover {",
      "  background: var(--ap-brand-hover, #065f46);",
      "}",
      ".ap-bridge-btn-outline {",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  border-color: var(--ap-border, #e7e5e4);",
      "}",
      ".ap-bridge-btn-outline:hover {",
      "  background: var(--ap-brand-soft, #ecfdf5);",
      "  border-color: var(--ap-brand, #0d7a5f);",
      "}",
      ".ap-fav-form {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "  margin-top: 12px;",
      "  max-width: 100%;",
      "}",
      ".ap-fav-input {",
      "  flex: 1 1 200px;",
      "  min-width: 0;",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "  padding: 8px 12px;",
      "  border-radius: var(--ap-radius-md, 10px);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  color: var(--ap-ink, #1f2937);",
      "  font-size: 13px;",
      "}",
      ".ap-fav-list {",
      "  list-style: none;",
      "  padding: 0;",
      "  margin: 12px 0 0 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 8px;",
      "  max-width: 100%;",
      "}",
      ".ap-fav-item {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  padding: 8px 12px;",
      "  border-radius: var(--ap-radius-md, 10px);",
      "  background: var(--ap-surface-2, #f5f5f4);",
      "  border: 1px solid var(--ap-border, #e7e5e4);",
      "  font-size: 13px;",
      "  max-width: 100%;",
      "  box-sizing: border-box;",
      "}",
      ".ap-fav-item-text {",
      "  min-width: 0;",
      "  flex: 1 1 180px;",
      "  overflow-wrap: anywhere;",
      "}",
      ".ap-fav-add-inline {",
      "  margin-top: 8px;",
      "  padding: 6px 10px;",
      "  font-size: 12px;",
      "}",
      ".ap-bridge-status {",
      "  font-size: 12px;",
      "  color: var(--ap-brand, #0d7a5f);",
      "  font-weight: 600;",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function parseNumber(text) {
    if (!text) return null;
    var cleaned = String(text).replace(/\./g, "").replace(",", ".");
    var match = cleaned.match(/\d+(\.\d+)?/);
    if (!match) return null;
    var val = parseFloat(match[0]);
    return isNaN(val) ? null : val;
  }

  function extractRank(text) {
    if (!text) return null;
    var match = String(text).match(/(\d[\d.]*)/);
    if (!match) return null;
    var digits = match[1].replace(/\./g, "");
    var num = parseInt(digits, 10);
    return isNaN(num) || num <= 0 ? null : num;
  }

  function initScorePage() {
    var panelYks = document.getElementById("panel-yks");
    var panelLgs = document.getElementById("panel-lgs");
    if (!panelYks && !panelLgs) return;

    injectStyles();

    function readAndSaveScore() {
      var activeTab = document.querySelector("#calc-tabs .ap-tab.active");
      var tabType = activeTab ? activeTab.getAttribute("data-tab") : "";
      if (!tabType) {
        tabType =
          panelLgs && !panelLgs.classList.contains("ap-hidden") ? "lgs" : "yks";
      }

      var payload = {
        exam: tabType === "lgs" ? "LGS" : "YKS",
        field: tabType === "lgs" ? "LGS" : "SAY",
        score: null,
        rank: null,
        scores: {},
        rankText: "",
        updatedAt: new Date().toISOString()
      };

      if (tabType === "lgs" && panelLgs) {
        var lgsValEl = panelLgs.querySelector(".ap-score-val");
        var lgsSubEl = panelLgs.querySelector(".ap-score-sub");
        var lgsScore = parseNumber(lgsValEl ? lgsValEl.textContent : "");
        payload.score = lgsScore;
        payload.scores.LGS = lgsScore;
        payload.rankText = lgsSubEl ? lgsSubEl.textContent.trim() : "";
        payload.rank = extractRank(payload.rankText);
      } else if (panelYks) {
        var vals = panelYks.querySelectorAll(".ap-score-val");
        var subs = panelYks.querySelectorAll(".ap-score-sub");
        var keys = ["TYT", "SAY", "EA", "SOZ"];
        var bestField = "SAY";
        var bestScore = 0;

        for (var i = 0; i < vals.length && i < keys.length; i++) {
          var s = parseNumber(vals[i].textContent);
          payload.scores[keys[i]] = s;
          if (i > 0 && s !== null && s > bestScore) {
            bestScore = s;
            bestField = keys[i] === "SOZ" ? "SÖZ" : keys[i];
          }
        }
        payload.field = bestField;
        payload.score = bestScore || payload.scores.TYT || null;

        var subIndex =
          bestField === "EA" ? 2 : bestField === "SÖZ" ? 3 : 1;
        var chosenSub = subs[subIndex] || subs[0];
        payload.rankText = chosenSub ? chosenSub.textContent.trim() : "";
        payload.rank = extractRank(payload.rankText);
      }

      try {
        localStorage.setItem(SCORE_KEY, JSON.stringify(payload));
      } catch (e) {
        /* ignore storage quota errors */
      }
      return payload;
    }

    var timer = null;
    function scheduleSave() {
      clearTimeout(timer);
      timer = setTimeout(readAndSaveScore, 150);
    }

    ["input", "change", "click"].forEach(function (evtName) {
      document.addEventListener(evtName, scheduleSave);
    });

    if (!document.getElementById("ap-score-transfer-card")) {
      var card = document.createElement("section");
      card.id = "ap-score-transfer-card";
      card.className = "ap-bridge-card";

      var row = document.createElement("div");
      row.className = "ap-bridge-row";

      var info = document.createElement("div");
      info.className = "ap-bridge-info";

      var title = document.createElement("h3");
      title.className = "ap-bridge-title";
      title.textContent = "Tercih Robotuna Akıllı Aktarım";

      var meta = document.createElement("p");
      meta.className = "ap-bridge-meta";
      meta.textContent =
        "Hesaplanan son puan ve sıralama bilginizi kaydedip Tercih Robotu filtrelerine otomatik aktarın.";

      info.appendChild(title);
      info.appendChild(meta);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "ap-transfer-score-btn";
      btn.className = "ap-bridge-btn";
      btn.textContent = "Puanımı Tercih Robotuna Aktar";
      btn.addEventListener("click", function () {
        readAndSaveScore();
        window.location.href = "./tercih-robotu.html";
      });

      row.appendChild(info);
      row.appendChild(btn);
      card.appendChild(row);

      var container =
        (panelYks && panelYks.parentElement) ||
        document.querySelector(".ap-main") ||
        document.querySelector(".ap-wrap") ||
        document.body;
      container.appendChild(card);
    }

    readAndSaveScore();
  }

  function loadFavorites() {
    var list = safeParse(localStorage.getItem(FAV_KEY), []);
    return Array.isArray(list) ? list : [];
  }

  function saveFavorites(list) {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(list));
    } catch (e) {
      /* ignore storage errors */
    }
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          onDone(true);
        })
        .catch(function () {
          fallbackCopy(text, onDone);
        });
    } else {
      fallbackCopy(text, onDone);
    }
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

  function initPrefPage() {
    var progResults = document.getElementById("progResults");
    var rankInput = document.getElementById("rankInput");
    if (!progResults && !rankInput) return;

    injectStyles();

    var savedScore = safeParse(localStorage.getItem(SCORE_KEY), null);
    var anchor =
      (rankInput && rankInput.closest(".ap-card, section, div")) ||
      progResults ||
      document.querySelector(".ap-main") ||
      document.body;

    if (!document.getElementById("ap-last-score-bar")) {
      var bar = document.createElement("section");
      bar.id = "ap-last-score-bar";
      bar.className = "ap-bridge-bar";

      var row = document.createElement("div");
      row.className = "ap-bridge-row";

      var info = document.createElement("div");
      info.className = "ap-bridge-info";

      var title = document.createElement("h3");
      title.className = "ap-bridge-title";
      title.textContent = "Son Hesaplanan Puanın";

      var meta = document.createElement("p");
      meta.className = "ap-bridge-meta";

      var actions = document.createElement("div");
      actions.className = "ap-bridge-actions";

      if (savedScore && (savedScore.score !== null || savedScore.rank !== null)) {
        var parts = [savedScore.exam || "YKS"];
        if (savedScore.exam === "LGS") {
          if (savedScore.score !== null) {
            parts.push("Puan: " + savedScore.score);
          }
        } else if (savedScore.scores) {
          ["TYT", "SAY", "EA", "SOZ"].forEach(function (k) {
            var val = savedScore.scores[k];
            if (val !== null && val !== undefined) {
              var label = k === "SOZ" ? "SÖZ" : k;
              parts.push(label + ": " + val);
            }
          });
        }
        if (savedScore.rank) {
          parts.push("Tahmini Sıra: " + savedScore.rank.toLocaleString("tr-TR"));
        } else if (savedScore.rankText) {
          parts.push(savedScore.rankText);
        }
        meta.textContent = parts.join(" • ");

        var applyBtn = document.createElement("button");
        applyBtn.type = "button";
        applyBtn.id = "ap-apply-score-filter";
        applyBtn.className = "ap-bridge-btn";
        applyBtn.textContent = "Filtreye Uygula";

        var statusSpan = document.createElement("span");
        statusSpan.className = "ap-bridge-status";

        applyBtn.addEventListener("click", function () {
          var examSelect = document.getElementById("examMode");
          var fieldSelect = document.getElementById("fieldFilter");
          var rInput = document.getElementById("rankInput");

          if (examSelect && savedScore.exam) {
            examSelect.value = savedScore.exam;
            examSelect.dispatchEvent(new Event("change", { bubbles: true }));
          }
          if (fieldSelect && savedScore.field) {
            fieldSelect.value = savedScore.field;
            fieldSelect.dispatchEvent(new Event("change", { bubbles: true }));
          }
          if (rInput && savedScore.rank) {
            rInput.value = String(savedScore.rank);
            rInput.dispatchEvent(new Event("input", { bubbles: true }));
            rInput.dispatchEvent(new Event("change", { bubbles: true }));
          }
          statusSpan.textContent = "Filtrelere uygulandı";
          setTimeout(function () {
            statusSpan.textContent = "";
          }, 2500);
        });

        actions.appendChild(applyBtn);
        actions.appendChild(statusSpan);
      } else {
        meta.textContent =
          "Henüz kaydedilmiş bir puan bulunamadı. Puan Hesapla sayfasından puanınızı hesaplayıp aktarabilirsiniz.";
        var goCalc = document.createElement("a");
        goCalc.href = "./puan-hesapla.html";
        goCalc.className = "ap-bridge-btn ap-bridge-btn-outline";
        goCalc.textContent = "Puan Hesapla'ya Git";
        actions.appendChild(goCalc);
      }

      info.appendChild(title);
      info.appendChild(meta);
      row.appendChild(info);
      row.appendChild(actions);
      bar.appendChild(row);

      if (anchor && anchor.parentElement) {
        anchor.parentElement.insertBefore(bar, anchor);
      }
    }

    if (!document.getElementById("ap-fav-pref-panel")) {
      var panel = document.createElement("section");
      panel.id = "ap-fav-pref-panel";
      panel.className = "ap-fav-panel";

      var headerRow = document.createElement("div");
      headerRow.className = "ap-bridge-row";

      var headerInfo = document.createElement("div");
      headerInfo.className = "ap-bridge-info";

      var favTitle = document.createElement("h3");
      favTitle.className = "ap-bridge-title";
      favTitle.textContent = "Favori Tercih Listem";

      var favMeta = document.createElement("p");
      favMeta.className = "ap-bridge-meta";
      favMeta.textContent =
        "Hedef bölümlerinizi kaydedin, düzenleyin ve tek tıkla panoya kopyalayın.";

      headerInfo.appendChild(favTitle);
      headerInfo.appendChild(favMeta);

      var favActions = document.createElement("div");
      favActions.className = "ap-bridge-actions";

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.id = "ap-fav-copy-btn";
      copyBtn.className = "ap-bridge-btn";
      copyBtn.textContent = "Panoya Kopyala";

      var clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.id = "ap-fav-clear-btn";
      clearBtn.className = "ap-bridge-btn ap-bridge-btn-outline";
      clearBtn.textContent = "Listeyi Temizle";

      var copyStatus = document.createElement("span");
      copyStatus.className = "ap-bridge-status";

      favActions.appendChild(copyBtn);
      favActions.appendChild(clearBtn);
      favActions.appendChild(copyStatus);

      headerRow.appendChild(headerInfo);
      headerRow.appendChild(favActions);

      var form = document.createElement("form");
      form.className = "ap-fav-form";

      var input = document.createElement("input");
      input.type = "text";
      input.id = "ap-fav-input";
      input.className = "ap-fav-input";
      input.placeholder = "Örn: İTÜ Bilgisayar Mühendisliği";
      input.setAttribute("aria-label", "Hedef bölüm adı");

      var addBtn = document.createElement("button");
      addBtn.type = "submit";
      addBtn.className = "ap-bridge-btn";
      addBtn.textContent = "Favorilere Ekle";

      form.appendChild(input);
      form.appendChild(addBtn);

      var ul = document.createElement("ul");
      ul.id = "ap-fav-list";
      ul.className = "ap-fav-list";

      function renderFavorites() {
        var items = loadFavorites();
        ul.innerHTML = "";
        if (items.length === 0) {
          var empty = document.createElement("li");
          empty.className = "ap-bridge-meta";
          empty.textContent = "Henüz favori bölüm eklenmedi.";
          ul.appendChild(empty);
          return;
        }
        items.forEach(function (item, idx) {
          var li = document.createElement("li");
          li.className = "ap-fav-item";

          var span = document.createElement("span");
          span.className = "ap-fav-item-text";
          span.textContent = idx + 1 + ". " + item;

          var rmBtn = document.createElement("button");
          rmBtn.type = "button";
          rmBtn.className = "ap-bridge-btn ap-bridge-btn-outline";
          rmBtn.textContent = "Kaldır";
          rmBtn.addEventListener("click", function () {
            var current = loadFavorites();
            current.splice(idx, 1);
            saveFavorites(current);
            renderFavorites();
          });

          li.appendChild(span);
          li.appendChild(rmBtn);
          ul.appendChild(li);
        });
      }

      function addFavoriteItem(label) {
        var clean = String(label || "").trim();
        if (!clean) return;
        var items = loadFavorites();
        if (items.indexOf(clean) === -1) {
          items.push(clean);
          saveFavorites(items);
          renderFavorites();
        }
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        addFavoriteItem(input.value);
        input.value = "";
      });

      copyBtn.addEventListener("click", function () {
        var items = loadFavorites();
        if (items.length === 0) {
          copyStatus.textContent = "Liste boş";
          setTimeout(function () {
            copyStatus.textContent = "";
          }, 2000);
          return;
        }
        var text = items
          .map(function (it, i) {
            return i + 1 + ". " + it;
          })
          .join("\n");
        copyText(text, function (ok) {
          copyStatus.textContent = ok ? "Panoya kopyalandı" : "Kopyalanamadı";
          setTimeout(function () {
            copyStatus.textContent = "";
          }, 2500);
        });
      });

      clearBtn.addEventListener("click", function () {
        saveFavorites([]);
        renderFavorites();
      });

      panel.appendChild(headerRow);
      panel.appendChild(form);
      panel.appendChild(ul);

      if (anchor && anchor.parentElement) {
        anchor.parentElement.insertBefore(panel, anchor.nextSibling);
      }

      renderFavorites();

      if (progResults) {
        function enhanceResultCards() {
          var cards = progResults.children;
          for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            if (card.querySelector(".ap-fav-add-inline")) continue;
            var heading = card.querySelector("h3, h4, strong, .ap-prog-name");
            var deptName = heading ? heading.textContent.trim() : "";
            if (!deptName) continue;

            var inlineBtn = document.createElement("button");
            inlineBtn.type = "button";
            inlineBtn.className =
              "ap-bridge-btn ap-bridge-btn-outline ap-fav-add-inline";
            inlineBtn.textContent = "+ Favorilere Ekle";
            (function (name) {
              inlineBtn.addEventListener("click", function () {
                addFavoriteItem(name);
              });
            })(deptName);
            card.appendChild(inlineBtn);
          }
        }

        enhanceResultCards();
        var observer = new MutationObserver(enhanceResultCards);
        observer.observe(progResults, { childList: true });
      }
    }
  }

  function init() {
    initScorePage();
    initPrefPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
