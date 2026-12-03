(function () {
  "use strict";

  var ANNOUNCE_KEY = "adimplan_announcements";
  var FLAGS_KEY = "adimplan_feature_flags";
  var DISMISS_PREFIX = "adimplan_ann_dismissed_";

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function currentPage() {
    var path = (window.location && window.location.pathname) || "";
    var parts = path.split("/");
    return (parts[parts.length - 1] || "index.html").toLowerCase();
  }

  function matchesAudience(audience, page) {
    if (!audience || audience === "T\u00fcm\u00fc") return true;
    if (audience === "Ko\u00e7lar")
      return page.indexOf("coach") !== -1 || page === "app.html";
    if (audience === "\u00d6\u011frenciler")
      return (
        page.indexOf("student") !== -1 ||
        page.indexOf("program") !== -1 ||
        page.indexOf("puan-hesapla") !== -1
      );
    return true;
  }

  function renderBanner(item) {
    if (!item || !item.id || document.getElementById("adimplan-announcement"))
      return;
    try {
      if (sessionStorage.getItem(DISMISS_PREFIX + item.id) === "1") return;
    } catch (e) {}

    var palette = {
      info: { bg: "#ecfdf5", fg: "#065f46", border: "#a7f3d0" },
      warning: { bg: "#fffbeb", fg: "#92400e", border: "#fde68a" },
      maintenance: { bg: "#fef2f2", fg: "#991b1b", border: "#fecaca" },
    };
    var p = palette[item.level] || palette.info;

    var bar = document.createElement("div");
    bar.id = "adimplan-announcement";
    bar.setAttribute("role", "status");
    bar.style.cssText =
      "display:flex;align-items:center;justify-content:space-between;" +
      "gap:12px;padding:10px 16px;font-size:13px;line-height:1.4;" +
      "border-bottom:1px solid " +
      p.border +
      ";background:" +
      p.bg +
      ";color:" +
      p.fg +
      ";max-width:100%;box-sizing:border-box;flex-wrap:wrap";

    var text = document.createElement("div");
    text.style.cssText = "flex:1 1 220px;min-width:0;word-break:break-word";
    var strong = document.createElement("strong");
    strong.textContent = (item.title || "Duyuru") + ": ";
    var span = document.createElement("span");
    span.textContent = item.message || "";
    text.appendChild(strong);
    text.appendChild(span);

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "\u2715";
    closeBtn.setAttribute("aria-label", "Duyuruyu kapat");
    closeBtn.style.cssText =
      "border:none;background:transparent;color:inherit;" +
      "font-size:14px;font-weight:700;cursor:pointer;" +
      "padding:2px 6px;border-radius:6px";
    closeBtn.addEventListener("click", function () {
      try {
        sessionStorage.setItem(DISMISS_PREFIX + item.id, "1");
      } catch (e) {}
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    });

    bar.appendChild(text);
    bar.appendChild(closeBtn);
    if (document.body.firstChild) {
      document.body.insertBefore(bar, document.body.firstChild);
    } else {
      document.body.appendChild(bar);
    }
  }

  function init() {
    var page = currentPage();
    var flags = readJson(FLAGS_KEY, {});
    if (flags && flags.maintenance_banner === true) {
      renderBanner({
        id: "maintenance_flag",
        title: "Planl\u0131 Bak\u0131m",
        message:
          "Sistemde k\u0131sa s\u00fcreli bak\u0131m " +
          "\u00e7al\u0131\u015fmas\u0131 yap\u0131lmaktad\u0131r.",
        level: "maintenance",
      });
      return;
    }
    var list = readJson(ANNOUNCE_KEY, []);
    if (!Array.isArray(list)) return;
    var active = list.find(function (a) {
      return a && a.active && matchesAudience(a.audience, page);
    });
    if (active) renderBanner(active);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
