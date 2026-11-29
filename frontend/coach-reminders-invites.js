(function () {
  'use strict';

  function el(tag, css, text) {
    var node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function initLoginInviteBanner() {
    var params = new URLSearchParams(window.location.search || '');
    var invite = (params.get('invite') || '').trim();
    if (!invite) return;
    if (document.getElementById('adimplanInviteBanner')) return;

    var target = document.getElementById('loginForm') || document.getElementById('registerForm');
    if (!target || !target.parentNode) return;

    var banner = el(
      'div',
      'margin:0 0 14px 0;padding:10px 14px;border-radius:10px;background:#ecfdf5;border:1px solid #10b981;color:#065f46;font-size:13px;font-weight:600;line-height:1.45;font-family:system-ui,-apple-system,sans-serif;',
      'Koç davetiyle katılıyorsunuz — kaydınızı tamamlayarak doğrudan koçunuza bağlanın.'
    );
    banner.id = 'adimplanInviteBanner';
    target.parentNode.insertBefore(banner, target);
  }

  function initCoachTools() {
    if (!document.body || document.getElementById('adimplanCoachToolsBar')) return;

    var bar = el(
      'div',
      'position:static;margin:16px 0;display:flex;flex-direction:column;gap:8px;max-width:340px;background:#0f172a;color:#f8fafc;padding:12px 14px;border-radius:12px;box-shadow:0 10px 25px rgba(15,23,42,0.28);font-family:system-ui,-apple-system,sans-serif;font-size:13px;'
    );
    bar.id = 'adimplanCoachToolsBar';

    var title = el('div', 'font-weight:700;font-size:13px;', 'Koç Hızlı Araçları');
    var btnRow = el('div', 'display:flex;gap:8px;flex-wrap:wrap;');
    var inviteBtn = el('button', 'background:#2563eb;color:#fff;border:none;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;', 'Öğrenci Davet Linki Üret');
    var remindBtn = el('button', 'background:#7c3aed;color:#fff;border:none;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;', '30 Dk Görüşme Hatırlatıcı');
    btnRow.appendChild(inviteBtn);
    btnRow.appendChild(remindBtn);

    var linkWrap = el('div', 'display:none;gap:6px;align-items:center;margin-top:4px;');
    var linkInput = el('input', 'flex:1;min-width:0;padding:6px 8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#f8fafc;font-size:11px;');
    linkInput.readOnly = true;
    var copyBtn = el('button', 'background:#059669;color:#fff;border:none;border-radius:6px;padding:6px 9px;font-size:11px;font-weight:600;cursor:pointer;', 'Kopyala');
    linkWrap.appendChild(linkInput);
    linkWrap.appendChild(copyBtn);

    var statusText = el('div', 'font-size:11px;color:#94a3b8;display:none;', '');

    bar.appendChild(title);
    bar.appendChild(btnRow);
    bar.appendChild(linkWrap);
    bar.appendChild(statusText);
    (document.querySelector('main') || document.body).appendChild(bar);

    var reminderTimer = null;

    inviteBtn.addEventListener('click', function () {
      var code = 'KOC-' + Date.now().toString(36).toUpperCase();
      var url = window.location.origin + '/login.html?invite=' + encodeURIComponent(code);
      linkInput.value = url;
      linkWrap.style.display = 'flex';
      statusText.style.display = 'block';
      statusText.textContent = 'Davet bağlantısı üretildi.';
    });

    copyBtn.addEventListener('click', function () {
      if (!linkInput.value) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(linkInput.value).then(function () {
          statusText.style.display = 'block';
          statusText.textContent = 'Davet bağlantısı panoya kopyalandı.';
        }).catch(function () {
          linkInput.select();
          statusText.style.display = 'block';
          statusText.textContent = 'Bağlantı seçildi (Ctrl+C ile kopyalayın).';
        });
      } else {
        linkInput.select();
        statusText.style.display = 'block';
        statusText.textContent = 'Bağlantı seçildi (Ctrl+C ile kopyalayın).';
      }
    });

    remindBtn.addEventListener('click', function () {
      if (typeof Notification === 'undefined') {
        statusText.style.display = 'block';
        statusText.textContent = 'Tarayıcı bildirimleri desteklenmiyor.';
        return;
      }
      Notification.requestPermission().then(function (permission) {
        if (permission !== 'granted') {
          statusText.style.display = 'block';
          statusText.textContent = 'Bildirim izni verilmedi.';
          return;
        }
        if (reminderTimer) clearTimeout(reminderTimer);
        reminderTimer = setTimeout(function () {
          new Notification('AdımPlan Görüşme Hatırlatıcı', {
            body: '30 dakikalık görüşme hatırlatıcısı: Öğrenci koçluk görüşmeniz yaklaşıyor.'
          });
        }, 30 * 60 * 1000);
        statusText.style.display = 'block';
        statusText.textContent = '30 dk görüşme hatırlatıcısı kuruldu.';
      });
    });
  }

  function init() {
    var path = (window.location.pathname || '').toLowerCase();
    if (path.indexOf('login') !== -1 || document.getElementById('loginForm') || document.getElementById('registerForm')) {
      initLoginInviteBanner();
      return;
    }
    if (path.indexOf('coach-panel') !== -1) {
      initCoachTools();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
