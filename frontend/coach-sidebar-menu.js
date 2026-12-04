(function () {
  "use strict";

  var SIDEBAR_ID = "apRealCoachSidebar";
  var TOGGLE_ID = "apRealSidebarToggle";
  var BACKDROP_ID = "apRealSidebarBackdrop";
  var STYLE_ID = "apRealCoachSidebarStyles";
  var SECTION_PANEL_ID = "apCoachSectionPanel";
  var SVG_NS = "http://www.w3.org/2000/svg";

  var GROUPS = [
    {
      id: "program",
      title: "Program",
      icon: "calendar",
      defaultOpen: true,
      items: [
        { label: "Haftalık Program", href: "./program.html" },
        { label: "Günlük Program", href: "#liveTasks" },
        { label: "Görüşmeler", href: "#apCoachSessionNotes" },
      ],
    },
    {
      id: "students",
      title: "Öğrenci Takibi",
      icon: "users",
      defaultOpen: true,
      items: [
        { label: "Öğrenciler", href: "#liveTasks" },
        { label: "Konu Takibi", href: "#view-topics" },
        { label: "Hedefler", href: "#apCoachGoalTracker" },
        { label: "Kaynaklar", href: "#view-resources" },
        { label: "Kaynak Kütüphanem", href: "#view-library" },
      ],
    },
    {
      id: "analytics",
      title: "Analiz & Rapor",
      icon: "chart",
      defaultOpen: false,
      items: [
        { label: "Deneme Analitiği", href: "#liveExams" },
        { label: "Yanlış Analizi", href: "#view-mistakes" },
        { label: "Fotoğraftan Optik", href: "./optical-reader.html" },
        { label: "Genel Raporlar", href: "#liveExams" },
        { label: "Haftalık Raporlar", href: "#apCoachSessionNotes" },
      ],
    },
    {
      id: "business",
      title: "İşletme",
      icon: "briefcase",
      defaultOpen: false,
      items: [
        { label: "Ödeme Takibi", href: "./admin.html" },
        { label: "Yenilikler", href: "#view-changelog" },
        { label: "Profil", href: "./koc-profili.html" },
      ],
    },
  ];

  var SECTION_SUMMARIES = {
    "#liveTasks": {
      title: "Günlük Program & Öğrenciler",
      desc: "Aktif öğrenci görevleri, günlük çalışma planı ve tamamlanma durumu.",
    },
    "#apCoachSessionNotes": {
      title: "Görüşmeler & Haftalık Raporlar",
      desc: "Koçluk görüşme notları, veli özetleri ve haftalık ilerleme raporları.",
    },
    "#view-topics": {
      title: "Konu Takibi",
      desc: "Ders bazlı konu tamamlama yüzdeleri ve eksik kazanım listesi.",
    },
    "#apCoachGoalTracker": {
      title: "Hedefler",
      desc: "Öğrenci haftalık net hedefleri ve deneme baraj takibi.",
    },
    "#view-resources": {
      title: "Kaynaklar",
      desc: "Öğrencilere atanan kitap, fasikül ve soru bankası kaynakları.",
    },
    "#view-library": {
      title: "Kaynak Kütüphanem",
      desc: "Kişisel PDF, deneme arşivi ve çalışma föyleri koleksiyonu.",
    },
    "#liveExams": {
      title: "Deneme Analitiği & Genel Raporlar",
      desc: "TYT/AYT deneme net trendleri, ders dağılımları ve kurum geneli özet.",
    },
    "#view-mistakes": {
      title: "Yanlış Analizi",
      desc: "Sık hata yapılan konu başlıkları ve tekrar önerileri.",
    },
    "#view-changelog": {
      title: "Yenilikler",
      desc: "AdımPlan platform güncellemeleri ve yeni koçluk araçları.",
    },
  };

  function isElementVisible(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      el.offsetParent !== null
    );
  }

  function isRealAccountActive() {
    if (document.documentElement.classList.contains("real-account")) {
      return true;
    }
    var liveTasks = document.getElementById("liveTasks");
    var liveExams = document.getElementById("liveExams");
    var livePanel =
      document.getElementById("liveCoachPanel") ||
      document.getElementById("realAccountPanel");
    return (
      isElementVisible(liveTasks) ||
      isElementVisible(liveExams) ||
      isElementVisible(livePanel)
    );
  }

  function createSvgIcon(name, size, strokeColor) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", String(size || 18));
    svg.setAttribute("height", String(size || 18));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", strokeColor || "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    function addPath(d) {
      var p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    }

    if (name === "cap") {
      addPath("M22 10v6M2 10l10-5 10 5-10 5z");
      addPath("M6 12v5c3 3 9 3 12 0v-5");
    } else if (name === "bell") {
      addPath("M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9");
      addPath("M13.73 21a2 2 0 0 1-3.46 0");
    } else if (name === "home") {
      addPath("M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z");
      addPath("M9 22V12h6v10");
    } else if (name === "calendar") {
      addPath("M8 2v4M16 2v4M3 10h18");
      var rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", "3");
      rect.setAttribute("y", "4");
      rect.setAttribute("width", "18");
      rect.setAttribute("height", "18");
      rect.setAttribute("rx", "2");
      svg.appendChild(rect);
    } else if (name === "users") {
      addPath("M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2");
      var c1 = document.createElementNS(SVG_NS, "circle");
      c1.setAttribute("cx", "9");
      c1.setAttribute("cy", "7");
      c1.setAttribute("r", "4");
      svg.appendChild(c1);
      addPath("M23 21v-2a4 4 0 0 0-3-3.87");
      addPath("M16 3.13a4 4 0 0 1 0 7.75");
    } else if (name === "chart") {
      addPath("M18 20V10M12 20V4M6 20v-6");
    } else if (name === "briefcase") {
      var r2 = document.createElementNS(SVG_NS, "rect");
      r2.setAttribute("x", "2");
      r2.setAttribute("y", "7");
      r2.setAttribute("width", "20");
      r2.setAttribute("height", "14");
      r2.setAttribute("rx", "2");
      svg.appendChild(r2);
      addPath("M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16");
    } else if (name === "chevron") {
      addPath("M6 9l6 6 6-6");
    } else if (name === "logout") {
      addPath("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4");
      addPath("M16 17l5-5-5-5M21 12H9");
    } else if (name === "menu") {
      addPath("M3 12h18M3 6h18M3 18h18");
    }

    return svg;
  }

  function resolveUserName() {
    var selectors = [
      "[data-user-name]",
      "#coachName",
      "#userFullName",
      ".coach-name",
      ".user-name",
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el && el.textContent && el.textContent.trim()) {
        return el.textContent.trim();
      }
    }
    try {
      var rawUser =
        window.localStorage.getItem("adimplan_user") ||
        window.localStorage.getItem("user");
      if (rawUser) {
        var parsed = JSON.parse(rawUser);
        if (parsed && (parsed.fullName || parsed.name)) {
          return String(parsed.fullName || parsed.name).trim();
        }
      }
    } catch (_err) {
      // Ignore storage parse errors
    }
    return "Koç Hesabı";
  }

  function computeInitials(fullName) {
    var parts = String(fullName || "K")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return "K";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "html.ap-real-sidebar-ready, html.ap-real-sidebar-ready body { overflow-x: hidden; }",
      "#" + SIDEBAR_ID + " { position: fixed; top: 16px; left: 16px; width: 268px; max-width: calc(100vw - 24px); max-height: calc(100vh - 32px); background: #ffffff; border: 1px solid #e5e7eb; border-radius: 18px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08); display: flex; flex-direction: column; z-index: 920; box-sizing: border-box; font-family: inherit; color: #111827; }",
      "#" + SIDEBAR_ID + " * { box-sizing: border-box; }",
      ".ap-rc-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 14px 10px; gap: 10px; position: relative; }",
      ".ap-rc-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }",
      ".ap-rc-logo { width: 38px; height: 38px; border-radius: 10px; background: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".ap-rc-brand-text { display: flex; flex-direction: column; min-width: 0; }",
      ".ap-rc-brand-title { font-size: 15px; font-weight: 700; color: #111827; line-height: 1.2; }",
      ".ap-rc-brand-sub { font-size: 10px; font-weight: 700; letter-spacing: 0.08em; color: #059669; margin-top: 2px; }",
      ".ap-rc-bell-btn { width: 34px; height: 34px; border-radius: 10px; border: 1px solid #e5e7eb; background: #ffffff; color: #4b5563; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }",
      ".ap-rc-bell-btn:hover { background: #ecfdf5; color: #059669; border-color: #a7f3d0; }",
      ".ap-rc-notif-popover { position: absolute; top: 56px; right: 12px; width: 228px; max-width: calc(100vw - 40px); background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; box-shadow: 0 12px 24px rgba(15, 23, 42, 0.12); padding: 10px 12px; z-index: 940; display: none; }",
      ".ap-rc-notif-popover.is-open { display: block; }",
      ".ap-rc-notif-title { font-size: 12px; font-weight: 700; color: #111827; margin-bottom: 6px; }",
      ".ap-rc-notif-item { font-size: 12px; color: #4b5563; padding: 6px 0; border-top: 1px solid #f3f4f6; line-height: 1.4; }",
      ".ap-rc-home-wrap { padding: 4px 14px 10px; }",
      ".ap-rc-home-btn { width: 100%; border: none; border-radius: 9999px; background: #059669; color: #ffffff; font-size: 13.5px; font-weight: 600; padding: 10px 14px; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; transition: background 0.15s ease; }",
      ".ap-rc-home-btn:hover { background: #047857; }",
      ".ap-rc-scroll { flex: 1; overflow-y: auto; padding: 4px 12px 10px; display: flex; flex-direction: column; gap: 6px; }",
      ".ap-rc-group-btn { width: 100%; border: none; background: transparent; padding: 7px 6px; border-radius: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: pointer; text-align: left; }",
      ".ap-rc-group-btn:hover { background: #f9fafb; }",
      ".ap-rc-group-left { display: flex; align-items: center; gap: 9px; min-width: 0; }",
      ".ap-rc-group-icon { width: 28px; height: 28px; border-radius: 8px; background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".ap-rc-group-title { font-size: 13px; font-weight: 700; color: #1f2937; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".ap-rc-chevron { color: #6b7280; transition: transform 0.2s ease; flex-shrink: 0; }",
      ".ap-rc-group.is-open .ap-rc-chevron { transform: rotate(180deg); }",
      ".ap-rc-sublist { display: none; flex-direction: column; gap: 2px; margin: 2px 0 6px 19px; padding-left: 12px; border-left: 1px solid #e5e7eb; }",
      ".ap-rc-group.is-open .ap-rc-sublist { display: flex; }",
      ".ap-rc-item { display: block; width: 100%; text-align: left; border: none; background: transparent; border-radius: 8px; padding: 7px 10px; font-size: 13px; font-weight: 500; color: #4b5563; text-decoration: none; cursor: pointer; transition: background 0.15s ease, color 0.15s ease; }",
      ".ap-rc-item:hover { background: #f3f4f6; color: #111827; }",
      ".ap-rc-item.is-active { background: #ecfdf5; color: #059669; font-weight: 600; }",
      ".ap-rc-footer { border-top: 1px solid #e5e7eb; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".ap-rc-profile-link { display: flex; align-items: center; gap: 9px; text-decoration: none; min-width: 0; flex: 1; }",
      ".ap-rc-avatar { width: 34px; height: 34px; border-radius: 9999px; background: #ecfdf5; color: #059669; font-size: 12.5px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }",
      ".ap-rc-user-meta { display: flex; flex-direction: column; min-width: 0; }",
      ".ap-rc-user-name { font-size: 13px; font-weight: 600; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
      ".ap-rc-user-sub { font-size: 11px; color: #6b7280; }",
      ".ap-rc-logout-btn { width: 32px; height: 32px; border-radius: 8px; border: 1px solid #e5e7eb; background: #ffffff; color: #6b7280; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; }",
      ".ap-rc-logout-btn:hover { background: #fef2f2; color: #dc2626; border-color: #fecaca; }",
      "#" + TOGGLE_ID + " { display: none; position: fixed; top: 12px; left: 12px; z-index: 930; width: 40px; height: 40px; border-radius: 12px; border: 1px solid #e5e7eb; background: #ffffff; color: #059669; box-shadow: 0 4px 14px rgba(15, 23, 42, 0.1); align-items: center; justify-content: center; cursor: pointer; }",
      "#" + BACKDROP_ID + " { display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.35); z-index: 910; }",
      "#" + BACKDROP_ID + ".is-open { display: block; }",
      "#" + SECTION_PANEL_ID + " { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px; padding: 18px 20px; margin: 16px 0; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04); }",
      ".ap-rc-panel-title { font-size: 16px; font-weight: 700; color: #111827; margin: 0 0 6px; }",
      ".ap-rc-panel-desc { font-size: 13.5px; color: #4b5563; margin: 0; line-height: 1.5; }",
      "@media (min-width: 1024px) { html.ap-real-sidebar-ready body { padding-left: 300px; box-sizing: border-box; } }",
      "@media (max-width: 1023px) { #" + TOGGLE_ID + " { display: flex; } #" + SIDEBAR_ID + " { transform: translateX(-115%); transition: transform 0.25s ease; } #" + SIDEBAR_ID + ".is-open { transform: translateX(0); } }",
    ].join("\n");
    document.head.appendChild(style);
  }

  function showSectionSummary(href, label) {
    var target = null;
    if (href && href.charAt(0) === "#") {
      target = document.querySelector(href);
    }
    if (target && isElementVisible(target)) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    var panel = document.getElementById(SECTION_PANEL_ID);
    if (!panel) {
      panel = document.createElement("section");
      panel.id = SECTION_PANEL_ID;
      var host =
        document.querySelector("main") ||
        document.getElementById("liveTasks")?.parentElement ||
        document.body;
      host.insertBefore(panel, host.firstChild);
    }

    while (panel.firstChild) {
      panel.removeChild(panel.firstChild);
    }

    var info = SECTION_SUMMARIES[href] || {
      title: label || "Bölüm Özeti",
      desc: "Seçilen modül özeti görüntüleniyor.",
    };

    var h = document.createElement("h3");
    h.className = "ap-rc-panel-title";
    h.textContent = info.title;

    var p = document.createElement("p");
    p.className = "ap-rc-panel-desc";
    p.textContent = info.desc;

    panel.appendChild(h);
    panel.appendChild(p);
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function buildSidebar() {
    if (document.getElementById(SIDEBAR_ID)) return;

    injectStyles();
    document.documentElement.classList.add("ap-real-sidebar-ready");

    var backdrop = document.createElement("div");
    backdrop.id = BACKDROP_ID;

    var toggleBtn = document.createElement("button");
    toggleBtn.id = TOGGLE_ID;
    toggleBtn.type = "button";
    toggleBtn.setAttribute("aria-label", "Menüyü Aç veya Kapat");
    toggleBtn.appendChild(createSvgIcon("menu", 20, "#059669"));

    var aside = document.createElement("aside");
    aside.id = SIDEBAR_ID;
    aside.setAttribute("aria-label", "AdımPlan Yönetim Menüsü");

    function closeDrawer() {
      aside.classList.remove("is-open");
      backdrop.classList.remove("is-open");
    }

    toggleBtn.addEventListener("click", function () {
      var nextOpen = !aside.classList.contains("is-open");
      aside.classList.toggle("is-open", nextOpen);
      backdrop.classList.toggle("is-open", nextOpen);
    });
    backdrop.addEventListener("click", closeDrawer);

    // Header
    var header = document.createElement("div");
    header.className = "ap-rc-header";

    var brand = document.createElement("div");
    brand.className = "ap-rc-brand";

    var logoBox = document.createElement("div");
    logoBox.className = "ap-rc-logo";
    logoBox.appendChild(createSvgIcon("cap", 20, "#ffffff"));

    var brandText = document.createElement("div");
    brandText.className = "ap-rc-brand-text";

    var brandTitle = document.createElement("span");
    brandTitle.className = "ap-rc-brand-title";
    brandTitle.textContent = "AdımPlan";

    var brandSub = document.createElement("span");
    brandSub.className = "ap-rc-brand-sub";
    brandSub.textContent = "YÖNETİM";

    brandText.appendChild(brandTitle);
    brandText.appendChild(brandSub);
    brand.appendChild(logoBox);
    brand.appendChild(brandText);

    var bellBtn = document.createElement("button");
    bellBtn.type = "button";
    bellBtn.className = "ap-rc-bell-btn";
    bellBtn.setAttribute("aria-label", "Bildirimler");
    bellBtn.appendChild(createSvgIcon("bell", 17, "currentColor"));

    var notifPopover = document.createElement("div");
    notifPopover.className = "ap-rc-notif-popover";

    var notifTitle = document.createElement("div");
    notifTitle.className = "ap-rc-notif-title";
    notifTitle.textContent = "Bildirimler";

    var notifItem1 = document.createElement("div");
    notifItem1.className = "ap-rc-notif-item";
    notifItem1.textContent = "Bugünkü koçluk görevleri ve deneme analizleri güncel.";

    notifPopover.appendChild(notifTitle);
    notifPopover.appendChild(notifItem1);

    bellBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      notifPopover.classList.toggle("is-open");
    });

    document.addEventListener("click", function (e) {
      if (!notifPopover.contains(e.target) && e.target !== bellBtn) {
        notifPopover.classList.remove("is-open");
      }
    });

    header.appendChild(brand);
    header.appendChild(bellBtn);
    header.appendChild(notifPopover);
    aside.appendChild(header);

    // Home button
    var homeWrap = document.createElement("div");
    homeWrap.className = "ap-rc-home-wrap";

    var homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "ap-rc-home-btn";
    homeBtn.appendChild(createSvgIcon("home", 16, "#ffffff"));
    var homeLabel = document.createElement("span");
    homeLabel.textContent = "Ana Sayfa";
    homeBtn.appendChild(homeLabel);

    var allItemEls = [];

    function setActiveItem(targetEl) {
      for (var i = 0; i < allItemEls.length; i++) {
        allItemEls[i].classList.remove("is-active");
      }
      if (targetEl) {
        targetEl.classList.add("is-active");
      }
    }

    homeBtn.addEventListener("click", function () {
      setActiveItem(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
      closeDrawer();
    });

    homeWrap.appendChild(homeBtn);
    aside.appendChild(homeWrap);

    // Accordion groups
    var scrollArea = document.createElement("nav");
    scrollArea.className = "ap-rc-scroll";
    scrollArea.setAttribute("aria-label", "Koç Paneli Bölümleri");

    for (var g = 0; g < GROUPS.length; g++) {
      (function (group) {
        var groupEl = document.createElement("div");
        groupEl.className = "ap-rc-group" + (group.defaultOpen ? " is-open" : "");

        var groupBtn = document.createElement("button");
        groupBtn.type = "button";
        groupBtn.className = "ap-rc-group-btn";
        groupBtn.setAttribute("aria-expanded", group.defaultOpen ? "true" : "false");

        var groupLeft = document.createElement("div");
        groupLeft.className = "ap-rc-group-left";

        var iconWrap = document.createElement("span");
        iconWrap.className = "ap-rc-group-icon";
        iconWrap.appendChild(createSvgIcon(group.icon, 16, "#059669"));

        var titleSpan = document.createElement("span");
        titleSpan.className = "ap-rc-group-title";
        titleSpan.textContent = group.title;

        groupLeft.appendChild(iconWrap);
        groupLeft.appendChild(titleSpan);

        var chevronWrap = document.createElement("span");
        chevronWrap.className = "ap-rc-chevron";
        chevronWrap.appendChild(createSvgIcon("chevron", 16, "currentColor"));

        groupBtn.appendChild(groupLeft);
        groupBtn.appendChild(chevronWrap);

        var subList = document.createElement("div");
        subList.className = "ap-rc-sublist";

        groupBtn.addEventListener("click", function () {
          var isOpen = groupEl.classList.toggle("is-open");
          groupBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        for (var j = 0; j < group.items.length; j++) {
          (function (item) {
            var link = document.createElement("a");
            link.className = "ap-rc-item";
            link.href = item.href;
            link.textContent = item.label;

            link.addEventListener("click", function (ev) {
              setActiveItem(link);
              if (item.href && item.href.charAt(0) === "#") {
                ev.preventDefault();
                showSectionSummary(item.href, item.label);
                closeDrawer();
              } else {
                closeDrawer();
              }
            });

            allItemEls.push(link);
            subList.appendChild(link);
          })(group.items[j]);
        }

        groupEl.appendChild(groupBtn);
        groupEl.appendChild(subList);
        scrollArea.appendChild(groupEl);
      })(GROUPS[g]);
    }

    aside.appendChild(scrollArea);

    // Footer profile row
    var footer = document.createElement("div");
    footer.className = "ap-rc-footer";

    var fullName = resolveUserName();
    var initials = computeInitials(fullName);

    var profileLink = document.createElement("a");
    profileLink.className = "ap-rc-profile-link";
    profileLink.href = "./koc-profili.html";

    var avatar = document.createElement("span");
    avatar.className = "ap-rc-avatar";
    avatar.textContent = initials;

    var userMeta = document.createElement("div");
    userMeta.className = "ap-rc-user-meta";

    var nameEl = document.createElement("span");
    nameEl.className = "ap-rc-user-name";
    nameEl.textContent = fullName;

    var subEl = document.createElement("span");
    subEl.className = "ap-rc-user-sub";
    subEl.textContent = "Profil ve ayarlar";

    userMeta.appendChild(nameEl);
    userMeta.appendChild(subEl);
    profileLink.appendChild(avatar);
    profileLink.appendChild(userMeta);

    var logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.className = "ap-rc-logout-btn";
    logoutBtn.setAttribute("aria-label", "Oturumu Kapat");
    logoutBtn.title = "Oturumu Kapat";
    logoutBtn.appendChild(createSvgIcon("logout", 16, "currentColor"));

    logoutBtn.addEventListener("click", function () {
      var existingLogout = document.querySelector("[data-logout]");
      if (existingLogout) {
        existingLogout.click();
      }
    });

    footer.appendChild(profileLink);
    footer.appendChild(logoutBtn);
    aside.appendChild(footer);

    document.body.appendChild(backdrop);
    document.body.appendChild(toggleBtn);
    document.body.appendChild(aside);
  }

  function tryMount() {
    if (isRealAccountActive()) {
      buildSidebar();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tryMount);
  } else {
    tryMount();
  }

  var observer = new MutationObserver(function () {
    if (!document.getElementById(SIDEBAR_ID) && isRealAccountActive()) {
      buildSidebar();
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
    childList: true,
    subtree: true,
  });
})();
