/**
 * Scroll Reading Progress Bar
 * Displays a fixed 3px reading progress indicator at the top of the viewport.
 */
(function () {
  "use strict";

  if (window.__apReadingProgressBarLoaded) return;
  window.__apReadingProgressBarLoaded = true;

  var BAR_ID = "ap-reading-progress";
  var STYLE_ID = "ap-reading-progress-styles";
  var bar = null;
  var ticking = false;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#" + BAR_ID + " {",
      "  position: fixed;",
      "  top: 0;",
      "  left: 0;",
      "  width: 0%;",
      "  height: 3px;",
      "  z-index: 9990;",
      "  pointer-events: none;",
      "  background: var(--ap-brand, #2563eb);",
      "  opacity: 0;",
      "  transition: width 80ms linear, opacity 150ms ease;",
      "}",
      "#" + BAR_ID + ".is-visible {",
      "  opacity: 1;",
      "}",
      "html.dark #" + BAR_ID + ",",
      "body.dark #" + BAR_ID + " {",
      "  background: #60a5fa;",
      "}",
      "@media (prefers-reduced-motion: reduce) {",
      "  #" + BAR_ID + " {",
      "    transition: none;",
      "  }",
      "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureBar() {
    if (bar && document.body && document.body.contains(bar)) return bar;
    var existing = document.getElementById(BAR_ID);
    if (existing) {
      bar = existing;
      return bar;
    }
    if (!document.body) return null;

    bar = document.createElement("div");
    bar.id = BAR_ID;
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Reading progress");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", "0");
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    return bar;
  }

  function updateProgress() {
    var el = ensureBar();
    if (!el) return;

    var docEl = document.documentElement;
    var scrollHeight = Math.max(
      docEl ? docEl.scrollHeight : 0,
      document.body ? document.body.scrollHeight : 0
    );
    var viewportHeight = window.innerHeight || (docEl ? docEl.clientHeight : 0);
    var maxScroll = scrollHeight - viewportHeight;

    // Hide progress bar when the page is not scrollable
    if (maxScroll <= 0) {
      el.classList.remove("is-visible");
      el.setAttribute("aria-hidden", "true");
      el.style.width = "0%";
      el.setAttribute("aria-valuenow", "0");
      return;
    }

    var scrollTop =
      window.pageYOffset !== undefined
        ? window.pageYOffset
        : docEl
          ? docEl.scrollTop
          : 0;
    var ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
    var percent = Math.round(ratio * 100);

    el.classList.add("is-visible");
    el.setAttribute("aria-hidden", "false");
    el.style.width = (ratio * 100).toFixed(2) + "%";
    el.setAttribute("aria-valuenow", String(percent));
  }

  function scheduleUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateProgress();
    });
  }

  function init() {
    injectStyles();
    ensureBar();
    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
