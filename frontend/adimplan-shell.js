(function () {
  "use strict";
  var STYLE_ID = "apSharedShellStyles";


  function injectGlobalPolish() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = [ 
      "html, body { background-color: #faf9f6; color: #1f2937; overflow-x: hidden;  -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;}",
      "html.dark, body.dark { background-color: #0b1120; color: #f1f5f9; }",
      "html.dark .live-card h2, html.dark #adimplan-v32-study-bank > h3, html.dark #ap-v33-pomodoro h3 { color: #0f172a !important; }",
      "html.dark .rs-title, html.dark #liveJump > span, html.dark small { color: #94a3b8 !important; }",
      "html.dark .ap-gt-subj-pct, html.dark .ap-gt-remaining-val, html.dark .ap-gt-badge, html.dark .is-today, html.dark .text-emerald-700.font-extrabold, html.dark .text-\\[\\#0d7a5f\\].font-extrabold { color: #34d399 !important; }",
      "html.dark .bg-\\[\\#faf9f6\\] { background-color: #1e293b; }",
      "html.dark .btn-primary { background: #4f46e5; color: #ffffff; }",
      "html.dark a.text-\\[\\#0d7a5f\\][data-real-only], html.dark #stuQuickTimerLink, html.dark #stuQuickFlashcardLink { color: #34d399 !important; }",
      "html.dark .rs-dup.text-indigo-700, html.dark .text-brand-600.text-lg > span { color: #a5b4fc !important; }",
       "body { padding-bottom: 80px; }", "h1, h2, h3 { line-height: 1.24; letter-spacing: -0.02em; }", "html:not(.dark) header.sticky, html:not(.dark) nav.sticky, html:not(.dark) .sticky-top, html:not(.dark) header[class*='sticky'], html:not(.dark) nav[class*='sticky'] { background-color: rgba(255, 255, 255, 0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom-color: rgba(15, 23, 42, 0.08); }",
      ".card, .ap-card, .gate-card, .plan-card, .pricing-card, .panel, .box, .stat-card, .kpi-card { border-radius: 16px !important; border-color: rgba(15, 23, 42, 0.08); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -4px rgba(15, 23, 42, 0.06); transition: box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.28s cubic-bezier(0.22, 1, 0.36, 1), transform 0.28s cubic-bezier(0.22, 1, 0.36, 1); }",
      ".card:hover, .ap-card:hover, .gate-card:hover, .plan-card:hover, .pricing-card:hover, .panel:hover, .stat-card:hover, .kpi-card:hover { border-color: rgba(79, 70, 229, 0.22); box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05), 0 14px 32px -6px rgba(15, 23, 42, 0.1); }",
      "html.dark .card, html.dark .ap-card, html.dark .gate-card, html.dark .plan-card, html.dark .pricing-card, html.dark .panel, html.dark .stat-card, html.dark .kpi-card, body.dark .card, body.dark .ap-card, body.dark .gate-card, body.dark .plan-card, body.dark .pricing-card, body.dark .panel, body.dark .stat-card, body.dark .kpi-card { border-color: rgba(148, 163, 184, 0.16); box-shadow: 0 1px 2px rgba(2, 6, 23, 0.32), 0 10px 28px -4px rgba(2, 6, 23, 0.45); }",
      "html.dark .card:hover, html.dark .ap-card:hover, html.dark .gate-card:hover, html.dark .plan-card:hover, html.dark .pricing-card:hover, html.dark .panel:hover, html.dark .stat-card:hover, html.dark .kpi-card:hover, body.dark .card:hover, body.dark .ap-card:hover, body.dark .gate-card:hover, body.dark .plan-card:hover, body.dark .pricing-card:hover, body.dark .panel:hover, body.dark .stat-card:hover, body.dark .kpi-card:hover { border-color: rgba(129, 140, 248, 0.28); box-shadow: 0 4px 10px rgba(2, 6, 23, 0.4), 0 16px 36px -6px rgba(2, 6, 23, 0.55); }",
      "input:not([type='checkbox']):not([type='radio']):not([type='range']), select, textarea { border-radius: 10px; transition: border-color 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s cubic-bezier(0.22, 1, 0.36, 1); border-color: rgba(15, 23, 42, 0.12); }", "html.dark input:not([type='checkbox']):not([type='radio']):not([type='range']), html.dark select, html.dark textarea { border-color: rgba(148, 163, 184, 0.22); }",
      "input:not([type='checkbox']):not([type='radio']):not([type='range']):focus, input:not([type='checkbox']):not([type='radio']):not([type='range']):focus-visible, select:focus, select:focus-visible, textarea:focus, textarea:focus-visible { outline: none; border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14); }",
      "button, .btn, .ap-btn, input[type='submit'] { border-radius: 10px; font-weight: 600; transition: background-color 0.18s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.18s cubic-bezier(0.22, 1, 0.36, 1), color 0.18s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.18s cubic-bezier(0.22, 1, 0.36, 1), transform 0.14s cubic-bezier(0.22, 1, 0.36, 1); }",
      "button:active:not(:disabled), .btn:active:not(:disabled), .ap-btn:active:not(:disabled), input[type='submit']:active:not(:disabled) { transform: scale(0.985); }",
      "button:focus-visible, a:focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }",
      "table { border-collapse: collapse; font-variant-numeric: tabular-nums; }",
      "table th { font-size: 0.76rem; letter-spacing: 0.04em; text-transform: uppercase; color: #4b5563; font-weight: 700; }",
      "table thead th { background-color: #f5f5f4; }",
      "table thead th:first-child { border-top-left-radius: 10px; border-bottom-left-radius: 10px; }",
      "table thead th:last-child { border-top-right-radius: 10px; border-bottom-right-radius: 10px; }",
      "table td, table th { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }",
      "table tbody tr { transition: background-color 0.16s ease; }",
      "table tbody tr:hover { background-color: rgba(79, 70, 229, 0.03); }",
      "::selection { background-color: rgba(79, 70, 229, 0.18); color: inherit; }",
      "::-webkit-scrollbar { width: 8px; height: 8px; }",
      "::-webkit-scrollbar-track { background: transparent; }",
      "::-webkit-scrollbar-thumb { background: rgba(100, 116, 139, 0.35); border-radius: 999px; border: 2px solid transparent; background-clip: content-box; }",
      "::-webkit-scrollbar-thumb:hover { background: rgba(79, 70, 229, 0.55); border: 2px solid transparent; background-clip: content-box; }",
      "@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }",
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
  // Karanlık tema yalnızca tam desteklenen panellerde uygulanır; tanıtım ve araç sayfaları
  // açık temaya göre tasarlandığı için orada karanlık sınıfı başlıkları okunmaz yapıyordu.
  var DARK_PAGES = /(^|\/)(student|parent-portal|app|admin|coach-panel)\.html$/i;
  function syncTheme() {
    try { if (!DARK_PAGES.test((window.location && window.location.pathname) || '')) return; if (localStorage.getItem('adimplan_theme') === 'dark') {
      document.documentElement.classList.add('dark'); if (document.body) document.body.classList.add('dark');
      } } catch (e) {} }
  function ensureMotionAssets() {
    if (!document.querySelector('link[href*="adimplan-motion.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = './adimplan-motion.css'; document.head.appendChild(l); }
      if (!window.__apMotionLoaded && !document.querySelector('script[src*="adimplan-motion.js"]')) { var sc = document.createElement('script'); sc.src = './adimplan-motion.js'; sc.defer = true; document.head.appendChild(sc); } }
   function ensureNotificationCenter() {
    var p = (window.location && window.location.pathname) || "";
    if (!/(student|parent-portal|app|admin)\.html$/i.test(p)) return;
    if (!window.__apNotifCenterLoaded && !document.querySelector('script[src*="notification-center.js"]')) {
      var sc = document.createElement('script'); sc.src = './notification-center.js'; document.head.appendChild(sc);
    }
   }
  function ensureQuickCommandPalette() {
    if (!window.__apQuickCommandPaletteLoaded && !document.querySelector('script[src*="quick-command-palette.js"]')) {
      var sc = document.createElement("script");
      sc.src = "./quick-command-palette.js";
      sc.defer = true;
      document.head.appendChild(sc);
    }
  }
  function ensureKeyboardShortcuts() {
    if (!window.__apKeyboardShortcutsLoaded && !document.querySelector('script[src*="keyboard-shortcuts-modal.js"]')) {
      var sc = document.createElement("script");
      sc.src = "./keyboard-shortcuts-modal.js";
      sc.defer = true;
      document.head.appendChild(sc);
    }
  } function ensureReadingProgressBar() { if (!window.__apReadingProgressBarLoaded && !document.querySelector('script[src*="reading-progress-bar.js"]')) { var sc = document.createElement("script"); sc.src = "./reading-progress-bar.js"; sc.defer = true; document.head.appendChild(sc); } }
  function init() {
    injectGlobalPolish();
    enhanceEmptyTables(); syncTheme(); ensureMotionAssets(); ensureNotificationCenter(); ensureQuickCommandPalette(); ensureKeyboardShortcuts(); ensureReadingProgressBar();
  }syncTheme(); ensureMotionAssets();


  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("resize", enhanceEmptyTables);
})();
