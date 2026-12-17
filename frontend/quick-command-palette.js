(function () {
  "use strict";

  if (window.__apQuickCommandPaletteLoaded) return;
  window.__apQuickCommandPaletteLoaded = true;

  var OVERLAY_ID = "apQuickCommandPaletteOverlay";
  var STYLE_ID = "apQuickCommandPaletteStyles";
  var LIST_ID = "apQuickCommandPaletteList";

  var COMMANDS = [
    {
      id: "action-toggle-theme",
      title: "Toggle Dark / Light Theme",
      subtitle: "Switch between dark and light appearance",
      category: "Action",
      keywords: "theme dark light mode appearance toggle",
      action: toggleTheme
    },
    {
      id: "action-copy-url",
      title: "Copy Current Page URL",
      subtitle: "Copy the active page link to your clipboard",
      category: "Action",
      keywords: "copy url link share clipboard address",
      action: copyCurrentUrl
    },
    {
      id: "nav-home",
      title: "Home",
      subtitle: "Go to the main landing page",
      category: "Page",
      keywords: "home landing index start",
      href: "./index.html"
    },
    {
      id: "nav-app",
      title: "App Dashboard",
      subtitle: "Open the main workspace",
      category: "Page",
      keywords: "app dashboard workspace main",
      href: "./app.html"
    },
    {
      id: "nav-student",
      title: "Student Hub",
      subtitle: "Open student study and progress view",
      category: "Page",
      keywords: "student hub study tasks streak",
      href: "./student.html"
    },
    {
      id: "nav-coach",
      title: "Coach Panel",
      subtitle: "Open coach management workspace",
      category: "Page",
      keywords: "coach panel mentor students",
      href: "./coach-panel.html"
    },
    {
      id: "nav-parent-portal",
      title: "Parent Portal",
      subtitle: "Open parent tracking portal",
      category: "Page",
      keywords: "parent portal family",
      href: "./parent-portal.html"
    },
    {
      id: "nav-parent-report",
      title: "Parent Report",
      subtitle: "View weekly parent progress report",
      category: "Page",
      keywords: "parent report weekly insights",
      href: "./parent-report.html"
    },
    {
      id: "nav-program",
      title: "Weekly Program",
      subtitle: "Open weekly study schedule planner",
      category: "Page",
      keywords: "program schedule weekly planner",
      href: "./program.html"
    },
    {
      id: "nav-tools",
      title: "All Tools",
      subtitle: "Browse all study and exam tools",
      category: "Tool",
      keywords: "tools araclar utilities",
      href: "./araclar.html"
    },
    {
      id: "nav-net",
      title: "Net Score Simulator",
      subtitle: "Calculate and simulate net exam scores",
      category: "Tool",
      keywords: "net score simulator kac net",
      href: "./kac-net.html"
    },
    {
      id: "nav-score",
      title: "Score Calculator",
      subtitle: "Estimate exam ranking and total score",
      category: "Tool",
      keywords: "score calculator puan hesapla",
      href: "./puan-hesapla.html"
    },
    {
      id: "nav-pref",
      title: "Preference Robot",
      subtitle: "Explore university and program preferences",
      category: "Tool",
      keywords: "preference robot tercih university",
      href: "./tercih-robotu.html"
    },
    {
      id: "nav-optical",
      title: "Optical Reader",
      subtitle: "Scan and review optical answer sheets",
      category: "Tool",
      keywords: "optical reader scan sheet",
      href: "./optical-reader.html"
    },
    {
      id: "nav-timer",
      title: "Exam Timer",
      subtitle: "Time practice exams and review pacing",
      category: "Tool",
      keywords: "exam timer stopwatch kronometre",
      href: "./deneme-kronometre.html"
    },
    {
      id: "nav-flashcard",
      title: "Flashcards",
      subtitle: "Review spaced-repetition flashcards",
      category: "Tool",
      keywords: "flashcard srs memory cards",
      href: "./flashcard.html"
    },
    {
      id: "nav-focus",
      title: "Focus Tools",
      subtitle: "Pomodoro and focus session tracker",
      category: "Tool",
      keywords: "focus pomodoro timer odak",
      href: "./odak-araclari.html"
    },
    {
      id: "nav-exam-builder",
      title: "Exam Builder",
      subtitle: "Create custom practice exams",
      category: "Tool",
      keywords: "exam builder sinav hazirla",
      href: "./sinav-hazirla.html"
    },
    {
      id: "nav-pricing",
      title: "Pricing",
      subtitle: "Compare plans and pricing",
      category: "Page",
      keywords: "pricing plans subscription",
      href: "./pricing.html"
    },
    {
      id: "nav-blog",
      title: "Blog",
      subtitle: "Read guides and study articles",
      category: "Page",
      keywords: "blog articles guides",
      href: "./blog.html"
    },
    {
      id: "nav-data",
      title: "My Data",
      subtitle: "Manage backups and exported data",
      category: "Page",
      keywords: "data backup export verilerim",
      href: "./verilerim.html"
    },
    {
      id: "nav-admin",
      title: "Admin Panel",
      subtitle: "Open institution administration",
      category: "Page",
      keywords: "admin management institution",
      href: "./admin.html"
    },
    {
      id: "nav-login",
      title: "Sign In",
      subtitle: "Go to account login page",
      category: "Page",
      keywords: "login sign in auth",
      href: "./login.html"
    }
  ];

  var isOpen = false;
  var activeIndex = 0;
  var filteredCommands = COMMANDS.slice();
  var previousFocus = null;

  var overlayEl = null;
  var inputEl = null;
  var listEl = null;
  var statusEl = null;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + OVERLAY_ID + " {",
      "  position: fixed;",
      "  inset: 0;",
      "  z-index: 99999;",
      "  display: none;",
      "  align-items: flex-start;",
      "  justify-content: center;",
      "  padding: 64px 12px 16px;",
      "  background-color: rgba(15, 23, 42, 0.58);",
      "  backdrop-filter: blur(4px);",
      "  -webkit-backdrop-filter: blur(4px);",
      "  box-sizing: border-box;",
      "}",
      "#" + OVERLAY_ID + "[data-open='true'] {",
      "  display: flex;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-dialog {",
      "  width: 560px;",
      "  max-width: calc(100vw - 24px);",
      "  max-height: calc(100vh - 88px);",
      "  background-color: #ffffff;",
      "  color: #0f172a;",
      "  border: 1px solid #cbd5e1;",
      "  border-radius: 14px;",
      "  box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.28);",
      "  display: flex;",
      "  flex-direction: column;",
      "  overflow: hidden;",
      "  box-sizing: border-box;",
      "  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-dialog,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-dialog {",
      "  background-color: #0f172a;",
      "  color: #f8fafc;",
      "  border-color: #334155;",
      "  box-shadow: 0 24px 48px -12px rgba(2, 6, 23, 0.72);",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-header {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  padding: 12px 14px 8px;",
      "  border-bottom: 1px solid #e2e8f0;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-header,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-header {",
      "  border-bottom-color: #334155;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-title {",
      "  margin: 0;",
      "  font-size: 0.95rem;",
      "  font-weight: 700;",
      "  color: #0f172a;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-title,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-title {",
      "  color: #f8fafc;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-close {",
      "  appearance: none;",
      "  background-color: #f1f5f9;",
      "  color: #1e293b;",
      "  border: 1px solid #cbd5e1;",
      "  border-radius: 8px;",
      "  padding: 4px 10px;",
      "  font-size: 0.78rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-close,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-close {",
      "  background-color: #1e293b;",
      "  color: #f1f5f9;",
      "  border-color: #475569;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-search-wrap {",
      "  padding: 10px 14px;",
      "  border-bottom: 1px solid #e2e8f0;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-search-wrap,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-search-wrap {",
      "  border-bottom-color: #334155;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-input {",
      "  width: 100%;",
      "  box-sizing: border-box;",
      "  padding: 10px 12px;",
      "  font-size: 0.95rem;",
      "  background-color: #f8fafc;",
      "  color: #0f172a;",
      "  border: 1px solid #cbd5e1;",
      "  border-radius: 10px;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-input::placeholder {",
      "  color: #475569;",
      "  opacity: 1;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-input,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-input {",
      "  background-color: #1e293b;",
      "  color: #f8fafc;",
      "  border-color: #475569;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-input::placeholder,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-input::placeholder {",
      "  color: #cbd5e1;",
      "  opacity: 1;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-list {",
      "  list-style: none;",
      "  margin: 0;",
      "  padding: 8px;",
      "  overflow-y: auto;",
      "  flex: 1 1 auto;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-item {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 10px;",
      "  padding: 10px 12px;",
      "  border-radius: 10px;",
      "  cursor: pointer;",
      "  color: #0f172a;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-item,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-item {",
      "  color: #f8fafc;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-item[aria-selected='true'] {",
      "  background-color: #e0e7ff;",
      "  color: #1e1b4b;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-item[aria-selected='true'],",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-item[aria-selected='true'] {",
      "  background-color: #312e81;",
      "  color: #ffffff;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-item-main {",
      "  display: flex;",
      "  flex-direction: column;",
      "  min-width: 0;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-item-title {",
      "  font-size: 0.92rem;",
      "  font-weight: 600;",
      "  overflow: hidden;",
      "  text-overflow: ellipsis;",
      "  white-space: nowrap;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-item-sub {",
      "  font-size: 0.78rem;",
      "  color: #475569;",
      "  overflow: hidden;",
      "  text-overflow: ellipsis;",
      "  white-space: nowrap;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-item-sub,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-item-sub {",
      "  color: #cbd5e1;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-item[aria-selected='true'] .ap-qcp-item-sub {",
      "  color: #312e81;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-item[aria-selected='true'] .ap-qcp-item-sub,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-item[aria-selected='true'] .ap-qcp-item-sub {",
      "  color: #e0e7ff;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-badge {",
      "  flex-shrink: 0;",
      "  font-size: 0.72rem;",
      "  font-weight: 600;",
      "  padding: 2px 8px;",
      "  border-radius: 999px;",
      "  background-color: #f1f5f9;",
      "  color: #1e293b;",
      "  border: 1px solid #cbd5e1;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-badge,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-badge {",
      "  background-color: #1e293b;",
      "  color: #f1f5f9;",
      "  border-color: #475569;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-empty {",
      "  padding: 18px 12px;",
      "  text-align: center;",
      "  font-size: 0.88rem;",
      "  color: #475569;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-empty,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-empty {",
      "  color: #cbd5e1;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-footer {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 8px;",
      "  flex-wrap: wrap;",
      "  padding: 8px 14px;",
      "  border-top: 1px solid #e2e8f0;",
      "  font-size: 0.76rem;",
      "  color: #475569;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-footer,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-footer {",
      "  border-top-color: #334155;",
      "  color: #cbd5e1;",
      "}",
      "#" + OVERLAY_ID + " .ap-qcp-status {",
      "  font-weight: 600;",
      "  color: #1e1b4b;",
      "}",
      "html.dark #" + OVERLAY_ID + " .ap-qcp-status,",
      "body.dark #" + OVERLAY_ID + " .ap-qcp-status {",
      "  color: #e0e7ff;",
      "}",
      "@media (max-width: 480px) {",
      "  #" + OVERLAY_ID + " { padding-top: 20px; }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function setStatus(message) {
    if (statusEl) {
      statusEl.textContent = message || "";
    }
  }

  function toggleTheme() {
    var root = document.documentElement;
    var isDark = !root.classList.contains("dark");
    root.classList.toggle("dark", isDark);
    if (document.body) {
      document.body.classList.toggle("dark", isDark);
    }
    try {
      localStorage.setItem("adimplan_theme", isDark ? "dark" : "light");
    } catch (e) {}
    setStatus(isDark ? "Switched to Dark theme." : "Switched to Light theme.");
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      setStatus("Current page URL copied to clipboard.");
    } catch (e) {
      setStatus("Unable to copy URL in this browser.");
    }
    document.body.removeChild(area);
  }

  function copyCurrentUrl() {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () {
          setStatus("Current page URL copied to clipboard.");
        },
        function () {
          fallbackCopy(url);
        }
      );
    } else {
      fallbackCopy(url);
    }
  }

  function runCommand(cmd) {
    if (!cmd) return;
    if (typeof cmd.action === "function") {
      cmd.action();
      return;
    }
    if (cmd.href) {
      closePalette();
      window.location.href = cmd.href;
    }
  }

  function filterCommands(query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) {
      filteredCommands = COMMANDS.slice();
    } else {
      filteredCommands = COMMANDS.filter(function (cmd) {
        var haystack = (
          cmd.title +
          " " +
          cmd.subtitle +
          " " +
          cmd.category +
          " " +
          (cmd.keywords || "")
        ).toLowerCase();
        return haystack.indexOf(q) !== -1;
      });
    }
    activeIndex = 0;
    renderList();
  }

  function updateActiveSelection() {
    if (!listEl) return;
    var items = listEl.querySelectorAll(".ap-qcp-item");
    for (var i = 0; i < items.length; i++) {
      var selected = i === activeIndex;
      items[i].setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) {
        inputEl.setAttribute("aria-activedescendant", items[i].id);
        if (typeof items[i].scrollIntoView === "function") {
          items[i].scrollIntoView({ block: "nearest" });
        }
      }
    }
    if (items.length === 0) {
      inputEl.removeAttribute("aria-activedescendant");
    }
  }

  function renderList() {
    if (!listEl) return;
    while (listEl.firstChild) {
      listEl.removeChild(listEl.firstChild);
    }

    if (filteredCommands.length === 0) {
      var empty = document.createElement("li");
      empty.className = "ap-qcp-empty";
      empty.textContent = "No matching pages, tools, or actions found.";
      listEl.appendChild(empty);
      inputEl.removeAttribute("aria-activedescendant");
      return;
    }

    for (var i = 0; i < filteredCommands.length; i++) {
      (function (idx, cmd) {
        var li = document.createElement("li");
        li.id = "apQuickCmdItem-" + idx;
        li.className = "ap-qcp-item";
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");

        var main = document.createElement("div");
        main.className = "ap-qcp-item-main";

        var title = document.createElement("span");
        title.className = "ap-qcp-item-title";
        title.textContent = cmd.title;

        var sub = document.createElement("span");
        sub.className = "ap-qcp-item-sub";
        sub.textContent = cmd.subtitle;

        main.appendChild(title);
        main.appendChild(sub);

        var badge = document.createElement("span");
        badge.className = "ap-qcp-badge";
        badge.textContent = cmd.category;

        li.appendChild(main);
        li.appendChild(badge);

        li.addEventListener("mouseenter", function () {
          activeIndex = idx;
          updateActiveSelection();
        });

        li.addEventListener("click", function () {
          runCommand(cmd);
        });

        listEl.appendChild(li);
      })(i, filteredCommands[i]);
    }

    updateActiveSelection();
  }

  function buildModal() {
    if (overlayEl) return;
    injectStyles();

    overlayEl = document.createElement("div");
    overlayEl.id = OVERLAY_ID;
    overlayEl.setAttribute("data-open", "false");

    var dialog = document.createElement("div");
    dialog.className = "ap-qcp-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Quick Command Palette");

    var header = document.createElement("div");
    header.className = "ap-qcp-header";

    var title = document.createElement("h2");
    title.className = "ap-qcp-title";
    title.textContent = "Quick Command Palette";

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ap-qcp-close";
    closeBtn.setAttribute("aria-label", "Close Quick Command Palette");
    closeBtn.textContent = "Esc";
    closeBtn.addEventListener("click", closePalette);

    header.appendChild(title);
    header.appendChild(closeBtn);

    var searchWrap = document.createElement("div");
    searchWrap.className = "ap-qcp-search-wrap";

    inputEl = document.createElement("input");
    inputEl.type = "text";
    inputEl.className = "ap-qcp-input";
    inputEl.placeholder = "Search pages, tools, or actions...";
    inputEl.setAttribute("aria-label", "Search Quick Command Palette");
    inputEl.setAttribute("role", "combobox");
    inputEl.setAttribute("aria-autocomplete", "list");
    inputEl.setAttribute("aria-expanded", "true");
    inputEl.setAttribute("aria-controls", LIST_ID);

    inputEl.addEventListener("input", function () {
      filterCommands(inputEl.value);
    });

    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          activeIndex = (activeIndex + 1) % filteredCommands.length;
          updateActiveSelection();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
          updateActiveSelection();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredCommands[activeIndex]) {
          runCommand(filteredCommands[activeIndex]);
        }
      }
    });

    searchWrap.appendChild(inputEl);

    listEl = document.createElement("ul");
    listEl.id = LIST_ID;
    listEl.className = "ap-qcp-list";
    listEl.setAttribute("role", "listbox");
    listEl.setAttribute("aria-label", "Command palette results");

    var footer = document.createElement("div");
    footer.className = "ap-qcp-footer";

    var hint = document.createElement("span");
    hint.textContent = "Use Up/Down arrows to navigate, Enter to select, Esc to close";

    statusEl = document.createElement("span");
    statusEl.className = "ap-qcp-status";
    statusEl.setAttribute("aria-live", "polite");

    footer.appendChild(hint);
    footer.appendChild(statusEl);

    dialog.appendChild(header);
    dialog.appendChild(searchWrap);
    dialog.appendChild(listEl);
    dialog.appendChild(footer);

    overlayEl.appendChild(dialog);

    overlayEl.addEventListener("click", function (e) {
      if (e.target === overlayEl) {
        closePalette();
      }
    });

    document.body.appendChild(overlayEl);
    renderList();
  }

  function openPalette() {
    if (!document.body) return;
    buildModal();
    previousFocus = document.activeElement;
    isOpen = true;
    overlayEl.setAttribute("data-open", "true");
    inputEl.value = "";
    setStatus("");
    filterCommands("");
    inputEl.focus();
  }

  function closePalette() {
    if (!overlayEl || !isOpen) return;
    isOpen = false;
    overlayEl.setAttribute("data-open", "false");
    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  function onGlobalKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (isOpen) {
        closePalette();
      } else {
        openPalette();
      }
      return;
    }

    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      closePalette();
    }
  }

  document.addEventListener("keydown", onGlobalKeyDown);
})();
