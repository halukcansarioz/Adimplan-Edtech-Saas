(function () {
  "use strict";

  var ROWS = [
    ["Ayl\u0131k \u00dccret (KDV Dahil)", "700 \u20ba", "1.200 \u20ba", "1.800 \u20ba", "3.000 \u20ba", "Size \u00d6zel"],
    ["\u00d6\u011frenci Limiti", "0\u20135", "0\u201315", "0\u201325", "0\u201360", "S\u0131n\u0131rs\u0131z"],
    ["Haftal\u0131k & G\u00fcnl\u00fck Program", "\u2713", "\u2713", "\u2713", "\u2713", "\u2713"],
    ["S\u00fcr\u00fckle-B\u0131rak Program", "\u2713", "\u2713", "\u2713", "\u2713", "\u2713"],
    ["Deneme & Soru Analizi (8 S\u0131nav)", "\u2713", "\u2713", "\u2713", "\u2713", "\u2713"],
    ["Pomodoro, H\u0131zl\u0131 Okuma & 1 dk Nefes", "\u2713", "\u2713", "\u2713", "\u2713", "\u2713"],
    ["Yanl\u0131\u015f Kasas\u0131 & Kaynak Takibi", "\u2713", "\u2713", "\u2713", "\u2713", "\u2713"],
    ["Veli Haftal\u0131k Raporu & Veli Portal\u0131", "\u2713", "\u2713", "\u2713", "\u2713", "\u2713"],
    ["Toplu G\u00f6rev Atama", "\u2014", "\u2014", "\u2713", "\u2713", "\u2713"],
    ["Konu Zay\u0131fl\u0131k Is\u0131 Haritas\u0131", "\u2014", "\u2014", "\u2713", "\u2713", "\u2713"],
    ["Kural Tabanl\u0131 Program Tasla\u011f\u0131", "\u2014", "\u2014", "\u2713", "\u2713", "\u2713"],
    ["Hareketli Duyuru \u015eeridi", "\u2014", "\u2014", "\u2713", "\u2713", "\u2713"],
    ["\u00d6ncelikli Destek & Geli\u015fmi\u015f Raporlar", "\u2014", "\u2014", "\u00d6ncelikli", "\u2713 + Telefon", "\u2713 + \u00d6zel"],
    ["\u00d6zel Marka, \u00c7ok \u00d6\u011fretmen & Optik CSV", "\u2014", "\u2014", "\u2014", "\u2014", "\u2713"]
  ];

  function mountMatrix() {
    if (document.getElementById("apPlanMatrixSection")) return;
    var target = document.getElementById("karsilastirma") || document.querySelector("main") || document.body;
    var sec = document.createElement("section");
    sec.id = "apPlanMatrixSection";
    sec.style.cssText = "max-width:1120px;margin:28px auto;padding:0 16px;box-sizing:border-box";

    var card = document.createElement("div");
    card.className = "card";
    card.style.cssText = "background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;padding:20px;max-width:100%;box-sizing:border-box";

    var head = document.createElement("div");
    head.style.cssText = "margin-bottom:14px";
    head.innerHTML =
      '<h2 style="margin:0 0 4px 0;font-size:20px;font-weight:700;color:#0f172a">Paket \u00d6zellik Kar\u015f\u0131la\u015ft\u0131rma Matrisi</h2>' +
      '<p style="margin:0;font-size:13px;color:#475569">T\u00fcm paketlerde 14 g\u00fcn \u00fccretsiz deneme ve kredi karts\u0131z ba\u015flang\u0131\u00e7 dahildir.</p>';

    var wrap = document.createElement("div");
    wrap.className = "table-wrap";
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Paket özellik tablosu");
    wrap.style.cssText = "overflow-x:auto;max-width:100%";

    var table = document.createElement("table");
    table.style.cssText = "width:100%;border-collapse:collapse;font-size:13px;min-width:620px";

    var thead =
      "<thead><tr style=\"background:#faf9f6;border-bottom:2px solid #e5e7eb\">" +
      "<th style=\"text-align:left;padding:10px 12px;color:#0f172a\">\u00d6zellik</th>" +
      "<th style=\"text-align:center;padding:10px 8px;color:#0f172a\">Mini</th>" +
      "<th style=\"text-align:center;padding:10px 8px;color:#0f172a\">Ba\u015flang\u0131\u00e7</th>" +
      "<th style=\"text-align:center;padding:10px 8px;color:#0d7a5f;background:#ecfdf5\">Orta (En Pop\u00fcler)</th>" +
      "<th style=\"text-align:center;padding:10px 8px;color:#0f172a\">Profesyonel</th>" +
      "<th style=\"text-align:center;padding:10px 8px;color:#0f172a\">Kurumsal</th>" +
      "</tr></thead>";

    var bodyRows = ROWS.map(function (r) {
      var cells = r.slice(1).map(function (val, idx) {
        var isPop = idx === 2;
        var color = val === "\u2713" ? "#0d7a5f" : (val === "\u2014" ? "#94a3b8" : "#0f172a");
        var weight = val === "\u2713" || idx === 2 ? "600" : "500";
        var bg = isPop ? "background:#f6fefb;" : "";
        return "<td style=\"text-align:center;padding:9px 8px;color:" + color + ";font-weight:" + weight + ";" + bg + "\">" + val + "</td>";
      }).join("");
      return "<tr style=\"border-bottom:1px solid #f1f5f9\"><td style=\"padding:9px 12px;font-weight:600;color:#1e293b\">" + r[0] + "</td>" + cells + "</tr>";
    }).join("");

    table.innerHTML = thead + "<tbody>" + bodyRows + "</tbody>";
    wrap.appendChild(table);
    card.appendChild(head);
    card.appendChild(wrap);
    sec.appendChild(card);

    if (target === document.body) {
      document.body.appendChild(sec);
    } else if (target.parentNode) {
      target.parentNode.insertBefore(sec, target);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountMatrix);
  } else {
    mountMatrix();
  }
})();
