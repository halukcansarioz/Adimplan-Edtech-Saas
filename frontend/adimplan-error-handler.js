(function () {
  "use strict";

  function showError(message) {
    if (!message) return;
    let toast = document.getElementById("adimplan-error-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "adimplan-error-toast";
      toast.setAttribute("role", "alert");
      toast.style.cssText =
        "position:fixed;right:16px;bottom:16px;z-index:9999;max-width:min(420px,calc(100vw - 32px));padding:12px 16px;border-radius:12px;background:#7f1d1d;color:#fff;box-shadow:0 12px 32px rgba(15,23,42,.25);font-size:14px";
      document.body.appendChild(toast);
    }
    toast.textContent = "Beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyin.";
  }

  window.addEventListener("error", function (event) {
    console.error("[Adimplan]", event.error || event.message);
    showError(event.message);
  });

  window.addEventListener("unhandledrejection", function (event) {
    console.error("[Adimplan]", event.reason);
    showError(event.reason && event.reason.message);
  });

  function improveAccessibility() {
    document.querySelectorAll("img:not([alt])").forEach(function (image) {
      image.setAttribute("alt", "");
    });

    document.querySelectorAll("input,select,textarea").forEach(function (control) {
      if (
        control.getAttribute("aria-label") ||
        control.getAttribute("aria-labelledby") ||
        control.type === "hidden"
      ) {
        return;
      }
      if (control.id && document.querySelector('label[for="' + CSS.escape(control.id) + '"]')) {
        return;
      }

      const label =
        control.getAttribute("placeholder") ||
        control.getAttribute("name") ||
        (control.type === "search" ? "Arama" : "") ||
        control.id ||
        "Form alanı";
      control.setAttribute("aria-label", label);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", improveAccessibility);
  } else {
    improveAccessibility();
  }

  if (document.body) {
    new MutationObserver(improveAccessibility).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
})();
