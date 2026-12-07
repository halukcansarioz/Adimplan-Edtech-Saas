(function () {
  "use strict";
  var STYLE_ID = "apSharedShellStyles";

  function injectGlobalPolish() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [
      "html, body { background-color: #faf9f6; color: #1f2937; overflow-x: hidden; }",
      "html.dark, body.dark { background-color: #0b1120; color: #f1f5f9; }",
     "body { padding-bottom: 80px; }",
      ".card, .ap-card, .panel, .box, .stat-card, .kpi-card { border-radius: 16px !important; border-color: #e7e5e4; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); transition: box-shadow 0.18s ease, border-color 0.18s ease, transform 0.14s ease; }",
      ".card:hover, .ap-card:hover, .stat-card:hover { box-shadow: 0 10px 24px rgba(15, 23, 42, 0.07); }",
      "button, .btn, .ap-btn, input[type='submit'] { border-radius: 10px; font-weight: 600; transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease; }",
      "button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #0d7a5f; outline-offset: 2px; }",
      "table { border-collapse: collapse; }",
      "table th { font-size: 0.76rem; letter-spacing: 0.04em; text-transform: uppercase; color: #6b7280; font-weight: 700; }",
      "table td, table th { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }",
      "::-webkit-scrollbar { width: 8px; height: 8px; }",
      "::-webkit-scrollbar-track { background: transparent; }",
      "::-webkit-scrollbar-thumb { background: rgba(107, 114, 128, 0.35); border-radius: 999px; }",
      "::-webkit-scrollbar-thumb:hover { background: rgba(13, 122, 95, 0.6); }",
      "@media (max-width: 768px) { .card, .ap-card { border-radius: 14px !important; } }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function enhanceEmptyTables() {
    var tables = document.querySelectorAll("table");
    for (var i = 0; i < tables.length; i++) {
      var tbl = tables[i];
      if (!tbl.parentElement) continue;
      if (tbl.parentElement.style && tbl.parentElement.style.overflowX) continue;
      if (tbl.scrollWidth > tbl.parentElement.clientWidth) {
        tbl.parentElement.style.overflowX = "auto";
      }
    }
  }

  function init() {
    injectGlobalPolish();
    enhanceEmptyTables();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("resize", enhanceEmptyTables);
})();
