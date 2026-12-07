(function () {
  'use strict';

  var DISMISS_KEY = 'adimplan_pwa_dismissed';
  var BANNER_ID = 'adimplan-pwa-install-banner';
  var deferredPrompt = null;

  function isLoginPage() {
    try {
      var path = (window.location && window.location.pathname) || '';
      return /\/login\.html$/i.test(path) || path === 'login.html';
    } catch (e) {
      return false;
    }
  }

  function isDismissed() {
    try {
      return window.localStorage.getItem(DISMISS_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setDismissed() {
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch (e) {
      // ignore storage errors
    }
  }

  function removeBanner() {
    var existing = document.getElementById(BANNER_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (document.body && document.body.dataset && document.body.dataset.pwaPrevPb !== undefined) {
      document.body.style.paddingBottom = document.body.dataset.pwaPrevPb;
      delete document.body.dataset.pwaPrevPb;
    }
  }

  function getLabel() {
    try {
      var lang = ((document.documentElement && document.documentElement.lang) || '').toLowerCase();
      if (lang.indexOf('en') === 0) {
        return 'Install Ad\u0131mPlan App';
      }
    } catch (e) {
      // ignore
    }
    return "Ad\u0131mPlan'\u0131 Uygulama Olarak Y\u00fckle";
  }

  function showBanner() {
    if (!deferredPrompt || isDismissed() || isLoginPage()) {
      return;
    }
    if (document.getElementById(BANNER_ID) || !document.body) {
      return;
    }

    var bar = document.createElement('div');
    bar.id = BANNER_ID;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', getLabel());
    Object.assign(bar.style, {
      position: 'fixed',
      bottom: '16px',
      maxWidth: 'calc(100vw - 32px)',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '9999',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 14px',
      borderRadius: '9999px',
      backgroundColor: '#0f172a',
      color: '#ffffff',
      boxShadow: '0 10px 25px rgba(15, 23, 42, 0.25)',
      fontSize: '13px',
      fontWeight: '600',
      maxWidth: 'calc(100vw - 24px)',
      whiteSpace: 'nowrap'
    });

    var installBtn = document.createElement('button');
    installBtn.type = 'button';
    installBtn.textContent = getLabel();
    Object.assign(installBtn.style, {
      background: 'transparent',
      border: 'none',
      color: '#ffffff',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '600',
      padding: '2px 4px'
    });

    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) {
        removeBanner();
        return;
      }
      var promptEvent = deferredPrompt;
      deferredPrompt = null;
      promptEvent.prompt();
      if (promptEvent.userChoice && typeof promptEvent.userChoice.then === 'function') {
        promptEvent.userChoice.then(function () {
          removeBanner();
        }).catch(function () {
          removeBanner();
        });
      } else {
        removeBanner();
      }
    });

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '\u00d7';
    closeBtn.setAttribute('aria-label', 'Kapat');
    Object.assign(closeBtn.style, {
      background: 'rgba(255, 255, 255, 0.16)',
      border: 'none',
      borderRadius: '9999px',
      color: '#ffffff',
      cursor: 'pointer',
      width: '22px',
      height: '22px',
      lineHeight: '20px',
      textAlign: 'center',
      fontSize: '15px',
      padding: '0'
    });

    closeBtn.addEventListener('click', function () {
      setDismissed();
      deferredPrompt = null;
      removeBanner();
    });

    bar.appendChild(installBtn);
    bar.appendChild(closeBtn);
    document.body.appendChild(bar);
    if (document.body.dataset && document.body.dataset.pwaPrevPb === undefined) {
      document.body.dataset.pwaPrevPb = document.body.style.paddingBottom || '';
    }
    if ((parseFloat(window.getComputedStyle(document.body).paddingBottom) || 0) < 64) {
      document.body.style.paddingBottom = '64px';
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    if (isDismissed() || isLoginPage()) {
      return;
    }
    event.preventDefault();
    deferredPrompt = event;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner, { once: true });
    } else {
      showBanner();
    }
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    removeBanner();
  });
})();
