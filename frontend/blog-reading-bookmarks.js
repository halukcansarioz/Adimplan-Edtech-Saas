(function () {
  "use strict";

  var STORAGE_KEY = "adimplan_blog_bookmarks";
  var STYLE_ID = "ap-blog-reading-bookmarks-styles";
  var BAR_ID = "apStudyGuidesBar";
  var EMPTY_ID = "apStudyGuidesEmpty";

  var state = {
    query: "",
    view: "all" // "all" | "saved"
  };

  function loadBookmarks() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveBookmarks(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (err) {
      // Ignore storage quota or private mode errors
    }
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\u00c0-\u024f]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function getCardId(card, index) {
    var titleEl = card.querySelector("h2, h3");
    var title = titleEl ? titleEl.textContent.trim() : "";
    return title ? slugify(title) : "guide-" + index;
  }

  function estimateReadingMinutes(card) {
    var titleEl = card.querySelector("h2, h3");
    var summaryEl = card.querySelector("p");
    var combined =
      (titleEl ? titleEl.textContent : "") +
      " " +
      (summaryEl ? summaryEl.textContent : "");
    var words = combined.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(words / 25));
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".ap-sg-bar,",
      ".ap-sg-bar *,",
      ".ap-sg-card-meta,",
      ".ap-sg-card-meta * {",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
      ".ap-sg-bar {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  width: 100%;",
      "  margin: 0 0 20px 0;",
      "  padding: 14px 16px;",
      "  border-radius: 12px;",
      "  background: var(--ap-surface, var(--bg-surface, #ffffff));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  border: 1px solid var(--ap-border, var(--border-color, #d1d5db));",
      "}",
      ".ap-sg-header {",
      "  display: flex;",
      "  align-items: center;",
      "  gap: 8px;",
      "  flex: 1 1 220px;",
      "}",
      ".ap-sg-title {",
      "  margin: 0;",
      "  font-size: 1rem;",
      "  font-weight: 700;",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "}",
      ".ap-sg-controls {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  gap: 10px;",
      "  flex: 2 1 320px;",
      "  justify-content: flex-end;",
      "}",
      ".ap-sg-search-wrap {",
      "  flex: 1 1 200px;",
      "  min-width: 0;",
      "}",
      ".ap-sg-search {",
      "  width: 100%;",
      "  padding: 8px 12px;",
      "  border-radius: 8px;",
      "  border: 1px solid var(--ap-border, var(--border-color, #9ca3af));",
      "  background: var(--ap-bg, var(--bg-primary, #f9fafb));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  font-size: 0.925rem;",
      "}",
      ".ap-sg-search::placeholder {",
      "  color: var(--ap-muted, var(--text-secondary, #4b5563));",
      "  opacity: 1;",
      "}",
      ".ap-sg-tabs {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "}",
      ".ap-sg-tab,",
      ".ap-sg-bookmark-btn {",
      "  cursor: pointer;",
      "  border-radius: 8px;",
      "  font-size: 0.875rem;",
      "  font-weight: 600;",
      "  padding: 8px 12px;",
      "  border: 1px solid var(--ap-border, var(--border-color, #9ca3af));",
      "  background: var(--ap-bg, var(--bg-primary, #f3f4f6));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;",
      "}",
      ".ap-sg-tab[aria-pressed='true'],",
      ".ap-sg-bookmark-btn[aria-pressed='true'] {",
      "  background: var(--ap-accent, #047857);",
      "  color: #ffffff;",
      "  border-color: var(--ap-accent, #047857);",
      "}",
      ".ap-sg-tab:focus-visible,",
      ".ap-sg-bookmark-btn:focus-visible,",
      ".ap-sg-search:focus-visible {",
      "  outline: 2px solid var(--ap-accent, #047857);",
      "  outline-offset: 2px;",
      "}",
      ".ap-sg-card-meta {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  width: 100%;",
      "  margin-top: 10px;",
      "  padding-top: 10px;",
      "  border-top: 1px solid var(--ap-border, var(--border-color, #e5e7eb));",
      "}",
      ".ap-sg-read-time {",
      "  display: inline-block;",
      "  font-size: 0.8125rem;",
      "  font-weight: 600;",
      "  padding: 4px 8px;",
      "  border-radius: 6px;",
      "  background: var(--ap-badge-bg, #ecfdf5);",
      "  color: var(--ap-badge-text, #065f46);",
      "}",
      ".ap-sg-empty {",
      "  width: 100%;",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "  padding: 20px;",
      "  margin: 12px 0;",
      "  border-radius: 12px;",
      "  text-align: center;",
      "  font-size: 0.95rem;",
      "  background: var(--ap-surface, var(--bg-surface, #ffffff));",
      "  color: var(--ap-text, var(--text-primary, #111827));",
      "  border: 1px dashed var(--ap-border, var(--border-color, #9ca3af));",
      "}",
      "@media (prefers-color-scheme: dark) {",
      "  .ap-sg-bar,",
      "  .ap-sg-empty {",
      "    background: var(--ap-surface, var(--bg-surface, #1f2937));",
      "    color: var(--ap-text, var(--text-primary, #f9fafb));",
      "    border-color: var(--ap-border, var(--border-color, #4b5563));",
      "  }",
      "  .ap-sg-title {",
      "    color: var(--ap-text, var(--text-primary, #f9fafb));",
      "  }",
      "  .ap-sg-search,",
      "  .ap-sg-tab,",
      "  .ap-sg-bookmark-btn {",
      "    background: var(--ap-bg, var(--bg-primary, #111827));",
      "    color: var(--ap-text, var(--text-primary, #f9fafb));",
      "    border-color: var(--ap-border, var(--border-color, #6b7280));",
      "  }",
      "  .ap-sg-search::placeholder {",
      "    color: var(--ap-muted, var(--text-secondary, #d1d5db));",
      "  }",
      "  .ap-sg-read-time {",
      "    background: var(--ap-badge-bg, #064e3b);",
      "    color: var(--ap-badge-text, #a7f3d0);",
      "  }",
      "}",
      "[data-theme='dark'] .ap-sg-bar,",
      "[data-theme='dark'] .ap-sg-empty,",
      ".dark .ap-sg-bar,",
      ".dark .ap-sg-empty {",
      "  background: var(--ap-surface, var(--bg-surface, #1f2937));",
      "  color: var(--ap-text, var(--text-primary, #f9fafb));",
      "  border-color: var(--ap-border, var(--border-color, #4b5563));",
      "}",
      "[data-theme='dark'] .ap-sg-title,",
      ".dark .ap-sg-title {",
      "  color: var(--ap-text, var(--text-primary, #f9fafb));",
      "}",
      "[data-theme='dark'] .ap-sg-search,",
      "[data-theme='dark'] .ap-sg-tab,",
      "[data-theme='dark'] .ap-sg-bookmark-btn,",
      ".dark .ap-sg-search,",
      ".dark .ap-sg-tab,",
      ".dark .ap-sg-bookmark-btn {",
      "  background: var(--ap-bg, var(--bg-primary, #111827));",
      "  color: var(--ap-text, var(--text-primary, #f9fafb));",
      "  border-color: var(--ap-border, var(--border-color, #6b7280));",
      "}",
      "[data-theme='dark'] .ap-sg-search::placeholder,",
      ".dark .ap-sg-search::placeholder {",
      "  color: var(--ap-muted, var(--text-secondary, #d1d5db));",
      "}",
      "[data-theme='dark'] .ap-sg-read-time,",
      ".dark .ap-sg-read-time {",
      "  background: var(--ap-badge-bg, #064e3b);",
      "  color: var(--ap-badge-text, #a7f3d0);",
      "}"
    ].join("\n");

    document.head.appendChild(style);
  }

  function createBar(onStateChange) {
    if (document.getElementById(BAR_ID)) {
      return document.getElementById(BAR_ID);
    }

    var bar = document.createElement("section");
    bar.id = BAR_ID;
    bar.className = "ap-sg-bar";
    bar.setAttribute("aria-label", "Çalışma rehberleri filtresi ve yer işaretleri");

    var header = document.createElement("div");
    header.className = "ap-sg-header";

    var heading = document.createElement("h2");
    heading.className = "ap-sg-title";
    heading.textContent = "Çalışma Rehberleri Filtresi ve Yer İşaretleri";
    header.appendChild(heading);

    var controls = document.createElement("div");
    controls.className = "ap-sg-controls";

    var searchWrap = document.createElement("div");
    searchWrap.className = "ap-sg-search-wrap";

    var searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.id = "apStudyGuidesSearch";
    searchInput.className = "ap-sg-search";
    searchInput.placeholder = "Rehberleri başlık veya özete göre filtrele...";
    searchInput.setAttribute("aria-label", "Rehberleri başlık veya özete göre filtrele");
    searchInput.addEventListener("input", function (event) {
      state.query = event.target.value.trim().toLowerCase();
      onStateChange();
    });
    searchWrap.appendChild(searchInput);

    var tabs = document.createElement("div");
    tabs.className = "ap-sg-tabs";
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Rehber görünümü");

    var allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "ap-sg-tab";
    allBtn.textContent = "Tüm Rehberler";
    allBtn.setAttribute("aria-pressed", "true");

    var savedBtn = document.createElement("button");
    savedBtn.type = "button";
    savedBtn.className = "ap-sg-tab";
    savedBtn.textContent = "Kayıtlı Yer İşaretleri";
    savedBtn.setAttribute("aria-pressed", "false");

    allBtn.addEventListener("click", function () {
      state.view = "all";
      allBtn.setAttribute("aria-pressed", "true");
      savedBtn.setAttribute("aria-pressed", "false");
      onStateChange();
    });

    savedBtn.addEventListener("click", function () {
      state.view = "saved";
      allBtn.setAttribute("aria-pressed", "false");
      savedBtn.setAttribute("aria-pressed", "true");
      onStateChange();
    });

    tabs.appendChild(allBtn);
    tabs.appendChild(savedBtn);

    controls.appendChild(searchWrap);
    controls.appendChild(tabs);

    bar.appendChild(header);
    bar.appendChild(controls);

    return bar;
  }

  function enhanceCards(grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("article.ap-card"));
    var bookmarks = loadBookmarks();

    cards.forEach(function (card, index) {
      var id = getCardId(card, index);
      card.dataset.sgId = id;

      var existingMeta = card.querySelector(".ap-sg-card-meta");
      if (!existingMeta) {
        var meta = document.createElement("div");
        meta.className = "ap-sg-card-meta";

        var readTime = document.createElement("span");
        readTime.className = "ap-sg-read-time";
        readTime.textContent = estimateReadingMinutes(card) + " dk okuma";

        var bookmarkBtn = document.createElement("button");
        bookmarkBtn.type = "button";
        bookmarkBtn.className = "ap-sg-bookmark-btn";

        var isSaved = bookmarks.indexOf(id) !== -1;
        bookmarkBtn.setAttribute("aria-pressed", isSaved ? "true" : "false");
        bookmarkBtn.textContent = isSaved ? "Kaydedildi" : "Kaydet";

        bookmarkBtn.addEventListener("click", function () {
          var current = loadBookmarks();
          var pos = current.indexOf(id);
          var nowSaved;
          if (pos === -1) {
            current.push(id);
            nowSaved = true;
          } else {
            current.splice(pos, 1);
            nowSaved = false;
          }
          saveBookmarks(current);
          bookmarkBtn.setAttribute("aria-pressed", nowSaved ? "true" : "false");
          bookmarkBtn.textContent = nowSaved ? "Kaydedildi" : "Kaydet";

          if (state.view === "saved") {
            applyFilters(grid);
          }
        });

        meta.appendChild(readTime);
        meta.appendChild(bookmarkBtn);
        card.appendChild(meta);
      } else {
        var btn = existingMeta.querySelector(".ap-sg-bookmark-btn");
        if (btn) {
          var saved = bookmarks.indexOf(id) !== -1;
          btn.setAttribute("aria-pressed", saved ? "true" : "false");
          btn.textContent = saved ? "Kaydedildi" : "Kaydet";
        }
      }
    });
  }

  function applyFilters(grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll("article.ap-card"));
    var bookmarks = loadBookmarks();
    var visibleCount = 0;

    cards.forEach(function (card, index) {
      var id = card.dataset.sgId || getCardId(card, index);
      var titleEl = card.querySelector("h2, h3");
      var summaryEl = card.querySelector("p");
      var searchable = (
        (titleEl ? titleEl.textContent : "") +
        " " +
        (summaryEl ? summaryEl.textContent : "")
      ).toLowerCase();

      var matchesQuery = !state.query || searchable.indexOf(state.query) !== -1;
      var matchesView = state.view === "all" || bookmarks.indexOf(id) !== -1;
      var shouldShow = matchesQuery && matchesView;

      card.hidden = !shouldShow;
      card.style.display = shouldShow ? "" : "none";
      if (shouldShow) {
        visibleCount += 1;
      }
    });

    var emptyEl = document.getElementById(EMPTY_ID);
    if (visibleCount === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement("div");
        emptyEl.id = EMPTY_ID;
        emptyEl.className = "ap-sg-empty";
        emptyEl.setAttribute("role", "status");
        grid.parentNode.insertBefore(emptyEl, grid.nextSibling);
      }
      emptyEl.textContent =
        state.view === "saved"
          ? "Filtrene uyan kayıtlı yer işareti yok."
          : "Aramana uyan rehber bulunamadı.";
      emptyEl.hidden = false;
    } else if (emptyEl) {
      emptyEl.hidden = true;
    }
  }

  function init() {
    var grid = document.getElementById("blogGrid");
    if (!grid || !grid.parentNode) return;

    injectStyles();

    var bar = createBar(function () {
      applyFilters(grid);
    });
    if (!document.getElementById(BAR_ID)) {
      grid.parentNode.insertBefore(bar, grid);
    }

    enhanceCards(grid);
    applyFilters(grid);

    var observer = new window.MutationObserver(function () {
      enhanceCards(grid);
      applyFilters(grid);
    });
    observer.observe(grid, { childList: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
