(function () {
  'use strict';

  var CARD_ID = 'super-admin-health-monitor';
  var STYLE_ID = 'super-admin-health-styles';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#' + CARD_ID + ' {',
      '  box-sizing: border-box;',
      '  max-width: 100%;',
      '  width: 100%;',
      '  margin: 16px 0;',
      '  padding: 18px;',
      '  border-radius: var(--radius, 12px);',
      '  background: var(--surface, #111827);',
      '  border: 1px solid var(--border, rgba(148, 163, 184, 0.16));',
      '  color: var(--text, #f8fafc);',
      '  font-family: inherit;',
      '}',
      '#' + CARD_ID + ' *, #' + CARD_ID + ' *::before, #' + CARD_ID + ' *::after {',
      '  box-sizing: border-box;',
      '}',
      '.sah-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 14px;',
      '}',
      '.sah-title {',
      '  margin: 0;',
      '  font-size: 1.05rem;',
      '  font-weight: 600;',
      '  color: var(--text, #f8fafc);',
      '}',
      '.sah-btn {',
      '  padding: 8px 14px;',
      '  border-radius: 8px;',
      '  border: 1px solid rgba(99, 102, 241, 0.4);',
      '  background: var(--indigo, #4f46e5);',
      '  color: #ffffff;',
      '  font-size: 0.875rem;',
      '  font-weight: 500;',
      '  cursor: pointer;',
      '}',
      '.sah-btn:hover { background: var(--indigo-hover, #4338ca); }',
      '.sah-btn:disabled { opacity: 0.6; cursor: not-allowed; }',
      '.sah-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));',
      '  gap: 12px;',
      '  max-width: 100%;',
      '}',
      '.sah-item {',
      '  padding: 12px;',
      '  border-radius: 10px;',
      '  background: var(--surface-2, #1e293b);',
      '  border: 1px solid var(--border, rgba(148, 163, 184, 0.16));',
      '  min-width: 0;',
      '  overflow-wrap: break-word;',
      '}',
      '.sah-label {',
      '  font-size: 0.75rem;',
      '  color: var(--muted, #94a3b8);',
      '  margin-bottom: 6px;',
      '}',
      '.sah-value {',
      '  font-size: 0.95rem;',
      '  font-weight: 600;',
      '  color: var(--text, #f8fafc);',
      '}',
      '.sah-badge {',
      '  display: inline-block;',
      '  padding: 3px 10px;',
      '  border-radius: 999px;',
      '  font-size: 0.8rem;',
      '  font-weight: 600;',
      '}',
      '.sah-ok { background: rgba(16, 185, 129, 0.16); color: var(--emerald, #10b981); }',
      '.sah-slow { background: rgba(245, 158, 11, 0.16); color: var(--amber, #f59e0b); }',
      '.sah-err { background: rgba(244, 63, 94, 0.16); color: var(--rose, #f43f5e); }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function getApiBase() {
    if (typeof window.adimplanApiBase === 'function') {
      return String(window.adimplanApiBase() || '').replace(/\/+$/, '');
    }
    return '';
  }

  function getStorageSummary() {
    try {
      var lsCount = window.localStorage ? window.localStorage.length : 0;
      var ssCount = window.sessionStorage ? window.sessionStorage.length : 0;
      var hasToken = false;
      if (window.localStorage) {
        for (var i = 0; i < lsCount; i++) {
          var k = window.localStorage.key(i) || '';
          if (/token|session|auth|user/i.test(k)) {
            hasToken = true;
            break;
          }
        }
      }
      return (hasToken ? 'Aktif Oturum' : 'Oturum Yok') + ' (LS: ' + lsCount + ', SS: ' + ssCount + ')';
    } catch (e) {
      return 'Erişilemiyor';
    }
  }

  function checkServiceWorker(el) {
    if (!('serviceWorker' in navigator)) {
      el.textContent = 'Desteklenmiyor';
      return;
    }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) {
        el.textContent = 'Kayıtlı Değil';
      } else if (navigator.serviceWorker.controller || reg.active) {
        el.textContent = 'Aktif';
      } else {
        el.textContent = 'Kayıtlı (Beklemede)';
      }
    }).catch(function () {
      el.textContent = 'Bilinmiyor';
    });
  }

  function createCard() {
    if (document.getElementById(CARD_ID)) return;
    injectStyles();

    var card = document.createElement('section');
    card.id = CARD_ID;
    card.setAttribute('aria-labelledby', 'sah-heading');

    var header = document.createElement('div');
    header.className = 'sah-header';

    var title = document.createElement('h2');
    title.id = 'sah-heading';
    title.className = 'sah-title';
    title.textContent = 'Canlı Sistem & API Sağlık Monitörü';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sah-btn';
    btn.textContent = 'Yeniden Ölç';

    header.appendChild(title);
    header.appendChild(btn);

    var grid = document.createElement('div');
    grid.className = 'sah-grid';
    grid.setAttribute('aria-live', 'polite');

    function makeItem(labelText) {
      var item = document.createElement('div');
      item.className = 'sah-item';
      var lbl = document.createElement('div');
      lbl.className = 'sah-label';
      lbl.textContent = labelText;
      var val = document.createElement('div');
      val.className = 'sah-value';
      val.textContent = 'Ölçülüyor...';
      item.appendChild(lbl);
      item.appendChild(val);
      grid.appendChild(item);
      return val;
    }

    var statusVal = makeItem('API Durumu');
    var latencyVal = makeItem('Yanıt Süresi');
    var timeVal = makeItem('Son Kontrol');
    var swVal = makeItem('Service Worker');
    var storageVal = makeItem('Oturum & Depolama');

    card.appendChild(header);
    card.appendChild(grid);

    var target = document.querySelector('main, .main, .container, #mainContent') || document.body;
    target.appendChild(card);

    function measure() {
      btn.disabled = true;
      checkServiceWorker(swVal);
      storageVal.textContent = getStorageSummary();

      var url = getApiBase() + '/health';
      var start = performance.now();

      fetch(url, { method: 'GET', cache: 'no-store' })
        .then(function (res) {
          var ms = Math.round(performance.now() - start);
          latencyVal.textContent = ms + ' ms';
          timeVal.textContent = new Date().toLocaleTimeString('tr-TR');

          var badge = document.createElement('span');
          badge.className = 'sah-badge';
          if (res.ok && ms < 1000) {
            badge.className += ' sah-ok';
            badge.textContent = 'Sağlıklı (' + res.status + ')';
          } else if (res.ok) {
            badge.className += ' sah-slow';
            badge.textContent = 'Yavaş (' + res.status + ')';
          } else {
            badge.className += ' sah-err';
            badge.textContent = 'Erişilemiyor (' + res.status + ')';
          }
          statusVal.innerHTML = '';
          statusVal.appendChild(badge);
        })
        .catch(function () {
          var ms = Math.round(performance.now() - start);
          latencyVal.textContent = ms + ' ms';
          timeVal.textContent = new Date().toLocaleTimeString('tr-TR');
          var badge = document.createElement('span');
          badge.className = 'sah-badge sah-err';
          badge.textContent = 'Erişilemiyor';
          statusVal.innerHTML = '';
          statusVal.appendChild(badge);
        })
        .finally(function () {
          btn.disabled = false;
        });
    }

    btn.addEventListener('click', measure);
    measure();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createCard);
  } else {
    createCard();
  }
})();
