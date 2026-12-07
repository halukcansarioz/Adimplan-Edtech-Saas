(function () {
  "use strict";

  var YKS_PRESETS = [
    { id: "tip", name: "T\u0131p Fak\u00fcltesi (SAY)", track: "SAY", score: 515, tyt: [34, 15, 34, 17], ayt: [34, 12, 11, 11] },
    { id: "dis", name: "Di\u015f Hekimli\u011fi (SAY)", track: "SAY", score: 490, tyt: [32, 14, 31, 15], ayt: [30, 10, 10, 10] },
    { id: "ceng", name: "Bilgisayar M\u00fchendisli\u011fi (SAY)", track: "SAY", score: 475, tyt: [31, 13, 30, 15], ayt: [29, 9, 9, 9] },
    { id: "hukuk", name: "Hukuk Fak\u00fcltesi (EA)", track: "EA", score: 455, tyt: [33, 16, 26, 9], ayt: [26, 20, 8, 5] },
    { id: "psikoloji", name: "Psikoloji / PDR (EA)", track: "EA", score: 420, tyt: [30, 14, 21, 7], ayt: [20, 18, 7, 4] },
    { id: "soz", name: "\u00d6zel E\u011fitim / \u0130leti\u015fim (S\u00d6Z)", track: "SOZ", score: 410, tyt: [31, 16, 14, 6], ayt: [20, 8, 5, 9] }
  ];

  var LGS_PRESETS = [
    { id: "fen", name: "Fen Lisesi (%1\u2013%3 Dilim)", score: 465, nets: { tr: 18, mat: 17, fen: 18, ink: 9, din: 9, ing: 9 } },
    { id: "anadolu", name: "Nitelikli Anadolu Lisesi (%5\u2013%10)", score: 425, nets: { tr: 16, mat: 13, fen: 16, ink: 9, din: 9, ing: 8 } },
    { id: "proje", name: "Proje Okulu (%12\u2013%18)", score: 385, nets: { tr: 15, mat: 10, fen: 14, ink: 8, din: 8, ing: 7 } }
  ];

  function mountSimulator() {
    var tabsHost = document.getElementById("calc-tabs");
    var panelYks = document.getElementById("panel-yks");
    var panelLgs = document.getElementById("panel-lgs");
    if (!tabsHost || !panelYks || !panelLgs || document.getElementById("panel-sim")) return;

    var tabBtn = document.createElement("button");
    tabBtn.type = "button";
    tabBtn.className = "ap-tab";
    tabBtn.setAttribute("data-tab", "sim");
    tabBtn.textContent = "Hedef Net Sim\u00fclat\u00f6r\u00fc";
    tabsHost.appendChild(tabBtn);

    var panel = document.createElement("div");
    panel.id = "panel-sim";
    panel.className = "ap-hidden";
    panel.innerHTML =
      '<section class="ap-card">' +
        '<div class="ap-sec-title"><span>\u00dcniversite &amp; Lise Hedef Net Sim\u00fclat\u00f6r\u00fc</span><span class="ap-rule">\u00d6rnek senaryo</span></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px">' +
          '<select id="apSimExam" class="ap-input" aria-label="S\u0131nav t\u00fcr\u00fc" style="max-width:160px"><option value="yks">YKS (\u00dcniversite)</option><option value="lgs">LGS (Lise)</option></select>' +
          '<select id="apSimPreset" class="ap-input" aria-label="Hedef program" style="flex:1 1 220px"></select>' +
          '<input id="apSimObp" type="number" min="50" max="100" step="0.5" value="88" class="ap-input" style="width:110px" title="OBP (50-100)" aria-label="Orta\u00f6\u011fretim ba\u015far\u0131 puan\u0131">' +
        '</div>' +
        '<div id="apSimResult" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px"></div>' +
        '<p class="ap-note">Bu ekrandaki b\u00f6l\u00fcm puanlar\u0131 ve netler sabit \u00f6rnek senaryolard\u0131r; Y\u00d6K Atlas verisi veya yerle\u015fme garantisi de\u011fildir. G\u00fcncel program verisini <a href="https://yokatlas.yok.gov.tr/netler.php" target="_blank" rel="noopener noreferrer">Y\u00d6K Atlas Net Sihirbaz\u0131</a> \u00fczerinden kontrol edin.</p>' +
      "</section>";

    panelLgs.parentNode.insertBefore(panel, panelLgs.nextSibling);

    var examSel = document.getElementById("apSimExam");
    var presetSel = document.getElementById("apSimPreset");
    var obpIn = document.getElementById("apSimObp");
    var out = document.getElementById("apSimResult");

    function populatePresets() {
      var list = examSel.value === "lgs" ? LGS_PRESETS : YKS_PRESETS;
      presetSel.innerHTML = list.map(function (p) {
        return '<option value="' + p.id + '">' + p.name + " (~" + p.score + " Puan)</option>";
      }).join("");
      obpIn.style.display = examSel.value === "lgs" ? "none" : "";
      render();
    }

    function box(lbl, val, sub) {
      return '<div class="ap-score-box"><div class="ap-score-lbl">' + lbl + '</div><div class="ap-score-val" style="font-size:22px">' + val + '</div><div class="ap-score-sub">' + sub + "</div></div>";
    }

    function render() {
      if (examSel.value === "lgs") {
        var p = LGS_PRESETS.find(function (x) { return x.id === presetSel.value; }) || LGS_PRESETS[0];
        var n = p.nets;
        var tot = n.tr + n.mat + n.fen + n.ink + n.din + n.ing;
        out.innerHTML =
          box("Hedef LGS Puan\u0131", p.score + "+", "Toplam ~" + tot + " / 90 Net") +
          box("T\u00fcrk\u00e7e / Mat / Fen", n.tr + " / " + n.mat + " / " + n.fen, "20'ser soru \u00fczerinden") +
          box("\u0130nk / Din / \u0130ng", n.ink + " / " + n.din + " / " + n.ing, "10'ar soru \u00fczerinden");
        return;
      }
      var y = YKS_PRESETS.find(function (x) { return x.id === presetSel.value; }) || YKS_PRESETS[0];
      var obp = Math.max(50, Math.min(100, parseFloat(obpIn.value) || 88));
      var obpDiff = (88 - obp) * 0.6;
      var adjFactor = 1 + (obpDiff / 350);
      var tytTot = Math.min(118, Math.round((y.tyt[0] + y.tyt[1] + y.tyt[2] + y.tyt[3]) * adjFactor));
      var aytTot = Math.min(78, Math.round((y.ayt[0] + y.ayt[1] + y.ayt[2] + y.ayt[3]) * adjFactor));
      out.innerHTML =
        box("Hedef " + y.track + " Puan\u0131", y.score + "+", "OBP Katk\u0131s\u0131: +" + (obp * 0.6).toFixed(1)) +
        box("Gereken TYT Neti", "~" + tytTot + " Net", "TR " + y.tyt[0] + " \u2022 MAT " + y.tyt[2] + " \u2022 SOS " + y.tyt[1] + " \u2022 FEN " + y.tyt[3]) +
        box("Gereken AYT Neti", "~" + aytTot + " Net", y.track + " alan testleri toplam\u0131");
    }

    examSel.addEventListener("change", populatePresets);
    presetSel.addEventListener("change", render);
    obpIn.addEventListener("input", render);

    tabsHost.querySelectorAll(".ap-tab").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-tab");
        tabsHost.querySelectorAll(".ap-tab").forEach(function (x) { x.classList.toggle("active", x === b); });
        panelYks.classList.toggle("ap-hidden", t !== "yks");
        panelLgs.classList.toggle("ap-hidden", t !== "lgs");
        panel.classList.toggle("ap-hidden", t !== "sim");
      });
    });

    populatePresets();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSimulator);
  } else {
    mountSimulator();
  }
})();
