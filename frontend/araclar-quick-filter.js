(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_favorite_tools";

  function loadFavorites() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(function (id) { return typeof id === "string"; }) : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      /* ignore storage quota errors */
    }
  }

  function injectStyles() {
    if (document.getElementById("ap-qf-styles")) return;
    var style = document.createElement("style");
    style.id = "ap-qf-styles";
    style.textContent = [
      ".ap-qf-bar, .ap-qf-bar * { box-sizing: border-box; max-width: 100%; }",
      ".ap-qf-bar { background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 14px 16px; margin: 0 0 18px; width: 100%; font-family: var(--ap-font-sans, system-ui, sans-serif); }",
      ".ap-qf-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }",
      ".ap-qf-title { margin: 0; font-size: 0.98rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-qf-controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; width: 100%; }",
      ".ap-qf-input { flex: 1 1 220px; min-width: 0; width: 100%; padding: 9px 12px; border-radius: var(--ap-radius-sm, 9px); border: 1px solid var(--ap-border, #e7e5e4); background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); font-size: 0.92rem; }",
      ".ap-qf-input::placeholder { color: var(--ap-muted, #6b7280); opacity: 1; }",
      ".ap-qf-input:focus { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 2px; }",
      ".ap-qf-modes { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".ap-qf-mode-btn { padding: 8px 14px; border-radius: var(--ap-radius-sm, 9px); border: 1px solid var(--ap-border, #e7e5e4); background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); font-size: 0.88rem; font-weight: 600; cursor: pointer; }",
      ".ap-qf-mode-btn[aria-pressed='true'] { background: var(--ap-brand, #0d7a5f); color: #ffffff; border-color: var(--ap-brand, #0d7a5f); }",
      ".ap-qf-mode-btn:focus-visible, .ap-qf-fav-btn:focus-visible { outline: 2px solid var(--ap-brand, #0d7a5f); outline-offset: 2px; }",
      ".ap-qf-status { margin: 10px 0 0; font-size: 0.86rem; color: var(--ap-muted, #6b7280); }",
      ".ap-qf-status:empty { display: none; }",
      ".ap-qf-card-bar { display: flex; justify-content: flex-end; margin-bottom: 10px; max-width: 100%; box-sizing: border-box; }",
      ".ap-qf-fav-btn { padding: 6px 12px; border-radius: var(--ap-radius-sm, 9px); border: 1px solid var(--ap-border, #e7e5e4); background: var(--ap-surface-2, #f5f5f4); color: var(--ap-ink, #1f2937); font-size: 0.82rem; font-weight: 600; cursor: pointer; max-width: 100%; box-sizing: border-box; }",
      ".ap-qf-fav-btn[aria-pressed='true'] { background: var(--ap-brand, #0d7a5f); color: #ffffff; border-color: var(--ap-brand, #0d7a5f); }",
      ".ap-qf-panel-visible { display: block !important; }",
      ".ap-qf-hidden { display: none !important; }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function getToolId(panel, card, index) {
    if (card.dataset.toolId) return card.dataset.toolId;
    if (panel && panel.id) return panel.id;
    var heading = card.querySelector("h2, h3");
    if (heading && heading.textContent) {
      return heading.textContent.trim().toLowerCase().replace(/\s+/g, "-");
    }
    return "tool-" + index;
  }

  function getCardSearchText(card) {
    var titleEl = card.querySelector("h2, h3, .ap-card-title");
    var descEl = card.querySelector("p, .ap-sub");
    var title = titleEl ? titleEl.textContent : "";
    var desc = descEl ? descEl.textContent : "";
    return (title + " " + desc + " " + card.textContent).toLocaleLowerCase("tr-TR");
  }

  function init() {
    var wrap = document.querySelector(".ap-wrap");
    if (!wrap) return;
    if (document.getElementById("apQuickFilterBar")) return;

    injectStyles();

    var tabsEl = document.getElementById("toolTabs");
    var panels = Array.prototype.slice.call(wrap.querySelectorAll(".ap-panel"));
    var tabButtons = tabsEl ? Array.prototype.slice.call(tabsEl.querySelectorAll(".ap-tab")) : [];
    var favorites = loadFavorites();
    var currentMode = "all";

    var bar = document.createElement("section");
    bar.id = "apQuickFilterBar";
    bar.className = "ap-qf-bar";
    bar.setAttribute("aria-label", "Hızlı Araç Arama ve Favoriler");

    var head = document.createElement("div");
    head.className = "ap-qf-head";

    var title = document.createElement("h2");
    title.className = "ap-qf-title";
    title.textContent = "Hızlı Araç Arama & Favoriler";
    head.appendChild(title);

    var modes = document.createElement("div");
    modes.className = "ap-qf-modes";

    var allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "ap-qf-mode-btn";
    allBtn.setAttribute("aria-pressed", "true");
    allBtn.textContent = "Tümü";

    var favTabBtn = document.createElement("button");
    favTabBtn.type = "button";
    favTabBtn.className = "ap-qf-mode-btn";
    favTabBtn.setAttribute("aria-pressed", "false");
    favTabBtn.textContent = "Favoriler";

    modes.appendChild(allBtn);
    modes.appendChild(favTabBtn);
    head.appendChild(modes);
    bar.appendChild(head);

    var controls = document.createElement("div");
    controls.className = "ap-qf-controls";

    var searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "ap-qf-input";
    searchInput.placeholder = "Araç adı veya açıklama ara...";
    searchInput.setAttribute("aria-label", "Hızlı araç arama");
    controls.appendChild(searchInput);
    bar.appendChild(controls);

    var statusEl = document.createElement("p");
    statusEl.className = "ap-qf-status";
    statusEl.setAttribute("role", "status");
    bar.appendChild(statusEl);

    if (tabsEl && tabsEl.parentNode === wrap) {
      wrap.insertBefore(bar, tabsEl);
    } else {
      wrap.insertBefore(bar, wrap.firstChild);
    }

    var items = [];
    panels.forEach(function (panel, idx) {
      var cards = Array.prototype.slice.call(panel.querySelectorAll(".ap-card"));
      if (cards.length === 0) return;
      var card = cards[0];
      var toolId = getToolId(panel, card, idx);
      var tabKey = panel.id ? panel.id.replace(/^panel-/, "") : "";
      var tabBtn = tabButtons.find(function (b) { return b.dataset.tab === tabKey; }) || null;

      var cardBar = document.createElement("div");
      cardBar.className = "ap-qf-card-bar";

      var favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = "ap-qf-fav-btn";

      function syncFavBtn() {
        var isFav = favorites.indexOf(toolId) !== -1;
        favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
        favBtn.textContent = isFav ? "Favoriden Çıkar" : "Favoriye Ekle";
      }

      syncFavBtn();
      favBtn.addEventListener("click", function () {
        var pos = favorites.indexOf(toolId);
        if (pos === -1) {
          favorites.push(toolId);
        } else {
          favorites.splice(pos, 1);
        }
        saveFavorites(favorites);
        syncFavBtn();
        applyFilter();
      });

      cardBar.appendChild(favBtn);
      card.insertBefore(cardBar, card.firstChild);

      items.push({
        toolId: toolId,
        panel: panel,
        card: card,
        tabBtn: tabBtn,
        searchText: getCardSearchText(card)
      });
    });

    function applyFilter() {
      var query = searchInput.value.trim().toLocaleLowerCase("tr-TR");
      var filtering = query.length > 0 || currentMode === "favorites";
      var matchCount = 0;

      items.forEach(function (item) {
        var matchesQuery = !query || item.searchText.indexOf(query) !== -1;
        var matchesMode = currentMode === "all" || favorites.indexOf(item.toolId) !== -1;
        var visible = matchesQuery && matchesMode;

        if (!filtering) {
          item.panel.classList.remove("ap-qf-panel-visible", "ap-qf-hidden");
          if (item.tabBtn) item.tabBtn.classList.remove("ap-qf-hidden");
        } else if (visible) {
          matchCount += 1;
          item.panel.classList.add("ap-qf-panel-visible");
          item.panel.classList.remove("ap-qf-hidden");
          if (item.tabBtn) item.tabBtn.classList.remove("ap-qf-hidden");
        } else {
          item.panel.classList.remove("ap-qf-panel-visible");
          item.panel.classList.add("ap-qf-hidden");
          if (item.tabBtn) item.tabBtn.classList.add("ap-qf-hidden");
        }
      });

      if (!filtering) {
        statusEl.textContent = "";
      } else if (matchCount === 0) {
        statusEl.textContent =
          currentMode === "favorites" && favorites.length === 0
            ? "Henüz favori araç eklenmedi."
            : "Arama kriterine uygun araç bulunamadı.";
      } else {
        statusEl.textContent = matchCount + " araç gösteriliyor.";
      }
    }

    allBtn.addEventListener("click", function () {
      currentMode = "all";
      allBtn.setAttribute("aria-pressed", "true");
      favTabBtn.setAttribute("aria-pressed", "false");
      applyFilter();
    });

    favTabBtn.addEventListener("click", function () {
      currentMode = "favorites";
      allBtn.setAttribute("aria-pressed", "false");
      favTabBtn.setAttribute("aria-pressed", "true");
      applyFilter();
    });

    searchInput.addEventListener("input", applyFilter);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
