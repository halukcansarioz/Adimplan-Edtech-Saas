(function () {
  "use strict";

  function mountInviteShare() {
    var linkBox = document.getElementById("linkBox");
    var inviteInput = document.getElementById("inviteLink");
    if (!linkBox || !inviteInput || document.getElementById("apInviteShareTools")) return;

    var wrap = document.createElement("div");
    wrap.id = "apInviteShareTools";
    wrap.style.cssText = "margin-top:14px;padding-top:14px;border-top:1px solid #e5e7eb;display:flex;flex-wrap:wrap;gap:14px;align-items:center";

    var actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-direction:column;gap:8px;flex:1 1 200px";

    var waBtn = document.createElement("a");
    waBtn.id = "apInviteWaBtn";
    waBtn.target = "_blank";
    waBtn.rel = "noopener noreferrer";
    waBtn.textContent = "WhatsApp ile Davet G\u00f6nder";
    waBtn.style.cssText = "display:inline-flex;align-items:center;justify-content:center;padding:9px 14px;border-radius:10px;background:#0d7a5f;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none";

    var qrNote = document.createElement("div");
    qrNote.style.cssText = "font-size:12px;color:#475569;line-height:1.45";
    qrNote.textContent = "\u00d6\u011frenci veya ko\u00e7 telefon kameras\u0131yla QR kodu okutarak do\u011frudan davet sayfas\u0131na ula\u015fabilir.";

    actions.appendChild(waBtn);
    actions.appendChild(qrNote);

    var qrBox = document.createElement("div");
    qrBox.style.cssText = "padding:8px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;display:flex;align-items:center;justify-content:center;min-width:132px;min-height:132px";
    var qrImg = document.createElement("img");
    qrImg.id = "apInviteQrImg";
    qrImg.alt = "Davet QR Kodu";
    qrImg.width = 120;
    qrImg.height = 120;
    qrImg.hidden = true; qrImg.style.cssText = "display:none;border-radius:6px";
    qrBox.appendChild(qrImg);

    wrap.appendChild(actions);
    wrap.appendChild(qrBox);
    linkBox.appendChild(wrap);

    function sync() {
      var url = (inviteInput.value || "").trim();
      if (!url) {
        wrap.style.display = "none"; qrImg.hidden = true; qrImg.style.display = "none"; qrImg.removeAttribute("src");
        return;
      }
      wrap.style.display = "flex";
      var text = "Ad\u0131mPlan davet ba\u011flant\u0131n\u0131z haz\u0131r: " + url;
      waBtn.href = "https://wa.me/?text=" + encodeURIComponent(text);
      qrImg.setAttribute("src", "https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=" + encodeURIComponent(url)); qrImg.hidden = false; qrImg.style.display = "block";
    }

    var obs = new MutationObserver(sync);
    obs.observe(linkBox, { attributes: true, attributeFilter: ["class"] });
    inviteInput.addEventListener("input", sync);
    setInterval(function () {
      if (!linkBox.classList.contains("hidden") && inviteInput.value && !qrImg.src) sync();
    }, 600);
    sync();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountInviteShare);
  } else {
    mountInviteShare();
  }
})();
