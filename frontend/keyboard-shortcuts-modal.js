(function () {
  "use strict";

  if (window.__apKeyboardShortcutsLoaded) return;
  window.__apKeyboardShortcutsLoaded = true;

  var OVERLAY_ID = "apKeyboardShortcutsOverlay";
  var STYLE_ID = "apKeyboardShortcutsStyles";
  var TITLE_ID = "apKeyboardShortcutsTitle";

  var SHORTCUTS = [
    { keys: "Ctrl+K / Cmd+K", description: "Open Quick Command Palette" },
    { keys: "ArrowUp / ArrowDown", description: "Navigate palette results" },
    { keys: "Enter", description: "Open selected item" },
    { keys: "Escape", description: "Close open modal or drawer" },
    { keys: "?", description: "Show this shortcuts guide" }
  ];

  var QUICK_JUMPS = [
    { label: "Home", href: "./index.html" },
    { label: "Tools", href: "./araclar.html" },
    { label: "Student Portal", href: "./student.html" },
    { label: "Coach Dashboard", href: "./coach-panel.html" }
  ];

  var isOpen = false;
  var previousFocus = null;
  var overlayEl = null;
  var closeBtnEl = null;

  function isEditableTarget(target) {
    if (!target || !target.tagName) return false;
    var tag = target.tagName.toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (target.isContentEditable) return true;
    if (target.closest && target.closest("[contenteditable='true'], [contenteditable='']")) {
      return true;
    }
    return false;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + OVERLAY_ID + " {",
      "  --ap-ks-bg: var(--bg-surface, #ffffff);",
      "  --ap-ks-text: var(--text-primary, #0f172a);",
      "  --ap-ks-muted: var(--text-secondary, #475569);",
      "  --ap-ks-border: var(--border-color, #cbd5e1);",
      "  --ap-ks-kbd-bg: var(--bg-subtle, #f1f5f9);",
      "  --ap-ks-link-bg: var(--bg-muted, #f8fafc);",
      "  --ap-ks-link-hover: var(--bg-hover, #e2e8f0);",
      "  --ap-ks-focus: var(--accent-primary, #4f46e5);",
      "  position: fixed;",
      "  inset: 0;",
      "  z-index: 99998;",
      "  display: none;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 24px 12px;",
      "  background-color: rgba(15, 23, 42, 0.62);",
      "  backdrop-filter: blur(4px);",
      "  -webkit-backdrop-filter: blur(4px);",
      "  box-sizing: border-box;",
      "}",
      "html.dark #" + OVERLAY_ID + ",",
      "body.dark #" + OVERLAY_ID + " {",
      "  --ap-ks-bg: var(--bg-surface, #0f172a);",
      "  --ap-ks-text: var(--text-primary, #f8fafc);",
      "  --ap-ks-muted: var(--text-secondary, #cbd5e1);",
      "  --ap-ks-border: var(--border-color, #334155);",
      "  --ap-ks-kbd-bg: var(--bg-subtle, #1e293b);",
      "  --ap-ks-link-bg: var(--bg-muted, #1e293b);",
      "  --ap-ks-link-hover: var(--bg-hover, #334155);",
      "  --ap-ks-focus: var(--accent-primary, #818cf8);",
      "}",
      "#" + OVERLAY_ID + "[data-open='true'] {",
      "  display: flex;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-dialog {",
      "  width: 540px;",
      "  max-width: calc(100vw - 24px);",
      "  max-height: calc(100vh - 48px);",
      "  background-color: var(--ap-ks-bg);",
      "  color: var(--ap-ks-text);",
      "  border: 1px solid var(--ap-ks-border);",
      "  border-radius: 14px;",
      "  box-shadow: 0 24px 48px -12px rgba(15, 23, 42, 0.32);",
      "  display: flex;",
      "  flex-direction: column;",
      "  overflow: hidden;",
      "  box-sizing: border-box;",
      "  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-header {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  padding: 14px 18px;",
      "  border-bottom: 1px solid var(--ap-ks-border);",
      "  box-sizing: border-box;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-title {",
      "  margin: 0;",
      "  font-size: 1.05rem;",
      "  font-weight: 700;",
      "  color: var(--ap-ks-text);",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-close {",
      "  appearance: none;",
      "  background-color: var(--ap-ks-kbd-bg);",
      "  color: var(--ap-ks-text);",
      "  border: 1px solid var(--ap-ks-border);",
      "  border-radius: 8px;",
      "  padding: 5px 12px;",
      "  font-size: 0.85rem;",
      "  font-weight: 600;",
      "  cursor: pointer;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-close:hover {",
      "  background-color: var(--ap-ks-link-hover);",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-close:focus-visible,",
      "#" + OVERLAY_ID + " .ap-ks-jump-link:focus-visible {",
      "  outline: 2px solid var(--ap-ks-focus);",
      "  outline-offset: 2px;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-body {",
      "  padding: 16px 18px 18px;",
      "  overflow-y: auto;",
      "  box-sizing: border-box;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-list {",
      "  list-style: none;",
      "  margin: 0;",
      "  padding: 0;",
      "  display: flex;",
      "  flex-direction: column;",
      "  gap: 10px;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-item {",
      "  display: flex;",
      "  align-items: center;",
      "  justify-content: space-between;",
      "  gap: 12px;",
      "  flex-wrap: wrap;",
      "  padding: 8px 0;",
      "  border-bottom: 1px solid var(--ap-ks-border);",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-item:last-child {",
      "  border-bottom: none;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-desc {",
      "  font-size: 0.92rem;",
      "  color: var(--ap-ks-text);",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-kbd {",
      "  display: inline-block;",
      "  padding: 4px 8px;",
      "  font-size: 0.8rem;",
      "  font-weight: 600;",
      "  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;",
      "  background-color: var(--ap-ks-kbd-bg);",
      "  color: var(--ap-ks-text);",
      "  border: 1px solid var(--ap-ks-border);",
      "  border-radius: 6px;",
      "  white-space: nowrap;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-section-title {",
      "  margin: 16px 0 10px;",
      "  font-size: 0.85rem;",
      "  font-weight: 700;",
      "  text-transform: uppercase;",
      "  letter-spacing: 0.04em;",
      "  color: var(--ap-ks-muted);",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-jump-grid {",
      "  display: grid;",
      "  grid-template-columns: repeat(2, minmax(0, 1fr));",
      "  gap: 8px;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-jump-link {",
      "  display: inline-flex;",
      "  align-items: center;",
      "  justify-content: center;",
      "  padding: 9px 12px;",
      "  background-color: var(--ap-ks-link-bg);",
      "  color: var(--ap-ks-text);",
      "  border: 1px solid var(--ap-ks-border);",
      "  border-radius: 8px;",
      "  font-size: 0.88rem;",
      "  font-weight: 600;",
      "  text-decoration: none;",
      "  box-sizing: border-box;",
      "}",
      "#" + OVERLAY_ID + " .ap-ks-jump-link:hover {",
      "  background-color: var(--ap-ks-link-hover);",
      "}",
      "@media (max-width: 480px) {",
      "  #" + OVERLAY_ID + " .ap-ks-jump-grid {",
      "    grid-template-columns: 1fr;",
      "  }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function buildModal() {
    if (overlayEl) return;
    injectStyles();

    overlayEl = document.createElement("div");
    overlayEl.id = OVERLAY_ID;
    overlayEl.setAttribute("data-open", "false");

    var dialog = document.createElement("div");
    dialog.className = "ap-ks-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", TITLE_ID);

    var header = document.createElement("div");
    header.className = "ap-ks-header";

    var title = document.createElement("h2");
    title.id = TITLE_ID;
    title.className = "ap-ks-title";
    title.textContent = "Keyboard Shortcuts";

    closeBtnEl = document.createElement("button");
    closeBtnEl.type = "button";
    closeBtnEl.className = "ap-ks-close";
    closeBtnEl.textContent = "Close";
    closeBtnEl.addEventListener("click", closeModal);

    header.appendChild(title);
    header.appendChild(closeBtnEl);

    var body = document.createElement("div");
    body.className = "ap-ks-body";

    var list = document.createElement("ul");
    list.className = "ap-ks-list";

    for (var i = 0; i < SHORTCUTS.length; i++) {
      var sc = SHORTCUTS[i];
      var li = document.createElement("li");
      li.className = "ap-ks-item";

      var desc = document.createElement("span");
      desc.className = "ap-ks-desc";
      desc.textContent = sc.description;

      var kbd = document.createElement("kbd");
      kbd.className = "ap-ks-kbd";
      kbd.textContent = sc.keys;

      li.appendChild(desc);
      li.appendChild(kbd);
      list.appendChild(li);
    }

    var jumpHeading = document.createElement("h3");
    jumpHeading.className = "ap-ks-section-title";
    jumpHeading.textContent = "Quick Jump";

    var jumpGrid = document.createElement("div");
    jumpGrid.className = "ap-ks-jump-grid";

    for (var j = 0; j < QUICK_JUMPS.length; j++) {
      var item = QUICK_JUMPS[j];
      var link = document.createElement("a");
      link.className = "ap-ks-jump-link";
      link.href = item.href;
      link.textContent = item.label;
      jumpGrid.appendChild(link);
    }

    body.appendChild(list);
    body.appendChild(jumpHeading);
    body.appendChild(jumpGrid);

    dialog.appendChild(header);
    dialog.appendChild(body);
    overlayEl.appendChild(dialog);

    overlayEl.addEventListener("click", function (e) {
      if (e.target === overlayEl) {
        closeModal();
      }
    });

    document.body.appendChild(overlayEl);
  }

  function openModal() {
    if (!document.body) return;
    buildModal();
    previousFocus = document.activeElement;
    isOpen = true;
    overlayEl.setAttribute("data-open", "true");
    if (closeBtnEl && typeof closeBtnEl.focus === "function") {
      closeBtnEl.focus();
    }
  }

  function closeModal() {
    if (!overlayEl || !isOpen) return;
    isOpen = false;
    overlayEl.setAttribute("data-open", "false");
    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  function onGlobalKeyDown(e) {
    if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isEditableTarget(e.target)) return;

    if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
      e.preventDefault();
      if (isOpen) {
        closeModal();
      } else {
        openModal();
      }
    }
  }

  document.addEventListener("keydown", onGlobalKeyDown);
})();
