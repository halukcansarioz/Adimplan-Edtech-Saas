(function () {
  'use strict';

  var MODAL_ID = 'ap-bug-report-modal';
  var FOOTER_ID = 'ap-bug-report-footer';

  function closeModal() {
    var existing = document.getElementById(MODAL_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    document.removeEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      closeModal();
    }
  }

  function buildShareText(data) {
    return [
      'Kategori: ' + data.category,
      'Sayfa: ' + data.page,
      'Ekran: ' + data.screen,
      'İletişim: ' + (data.contact || 'Belirtilmedi'),
      'Açıklama: ' + data.description
    ].join('\n');
  }

  function openAdimplanBugReport() {
    closeModal();

    var overlay = document.createElement('div');
    overlay.id = MODAL_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ap-bug-title');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;';

    var card = document.createElement('div');
    card.style.cssText = 'width:100%;max-width:460px;max-height:92vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:14px;padding:20px;box-sizing:border-box;box-shadow:0 20px 45px rgba(0,0,0,0.22);font-family:system-ui,-apple-system,sans-serif;';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;';

    var title = document.createElement('h2');
    title.id = 'ap-bug-title';
    title.textContent = 'Hata Bildir';
    title.style.cssText = 'margin:0;font-size:18px;font-weight:700;color:#0f172a;';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '\u00d7';
    closeBtn.setAttribute('aria-label', 'Kapat');
    closeBtn.style.cssText = 'border:none;background:#f1f5f9;color:#334155;width:32px;height:32px;border-radius:8px;font-size:20px;line-height:1;cursor:pointer;';
    closeBtn.addEventListener('click', closeModal);

    header.appendChild(title);
    header.appendChild(closeBtn);
    card.appendChild(header);

    var form = document.createElement('form');
    form.style.cssText = 'display:flex;flex-direction:column;gap:12px;';

    var catLabel = document.createElement('label');
    catLabel.textContent = 'Kategori';
    catLabel.style.cssText = 'font-size:13px;font-weight:600;color:#334155;';

    var catSelect = document.createElement('select'); catSelect.setAttribute('aria-label', 'Kategori');
    catSelect.style.cssText = 'width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box;background:#fff;color:#0f172a;';
    ['Görsel / Tasarım', 'Çalışmayan Buton', 'Giriş / Yetki', 'Rapor / Hesaplama', 'Diğer'].forEach(function (opt) {
      var o = document.createElement('option');
      o.value = opt;
      o.textContent = opt;
      catSelect.appendChild(o);
    });

    var descLabel = document.createElement('label');
    descLabel.textContent = 'Hata Açıklaması *';
    descLabel.style.cssText = 'font-size:13px;font-weight:600;color:#334155;';

    var descInput = document.createElement('textarea');
    descInput.required = true; descInput.setAttribute('aria-label', 'Hata Açıklaması');
    descInput.rows = 4;
    descInput.placeholder = 'Karşılaştığınız hatayı kısaca açıklayın...';
    descInput.style.cssText = 'width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box;resize:vertical;font-family:inherit;';

    var contactLabel = document.createElement('label');
    contactLabel.textContent = 'İletişim (E-posta veya Telefon, isteğe bağlı)';
    contactLabel.style.cssText = 'font-size:13px;font-weight:600;color:#334155;';

    var contactInput = document.createElement('input');
    contactInput.type = 'text'; contactInput.setAttribute('aria-label', 'İletişim');
    contactInput.placeholder = 'ornek@eposta.com veya 05xx...';
    contactInput.style.cssText = 'width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box;';

    var metaInfo = document.createElement('div');
    var pagePath = window.location.pathname || '/';
    var screenSize = window.innerWidth + 'x' + window.innerHeight;
    metaInfo.textContent = 'Sayfa: ' + pagePath + ' | Ekran: ' + screenSize;
    metaInfo.style.cssText = 'font-size:12px;color:#64748b;background:#f8fafc;padding:8px 10px;border-radius:8px;';

    var submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.textContent = 'Mesajı Hazırla';
    submitBtn.style.cssText = 'padding:10px 14px;border:none;border-radius:8px;background:#2563eb;color:#ffffff;font-size:14px;font-weight:600;cursor:pointer;';

    var resultBox = document.createElement('div');
    resultBox.style.cssText = 'display:none;flex-direction:column;gap:10px;padding:12px;border-radius:10px;background:#fffbeb;border:1px solid #f59e0b;';

    form.appendChild(catLabel);
    form.appendChild(catSelect);
    form.appendChild(descLabel);
    form.appendChild(descInput);
    form.appendChild(contactLabel);
    form.appendChild(contactInput);
    form.appendChild(metaInfo);
    form.appendChild(submitBtn);
    card.appendChild(form);
    card.appendChild(resultBox);

    overlay.appendChild(card);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(overlay);
    descInput.focus();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var desc = descInput.value.trim();
      if (!desc) {
        descInput.focus();
        return;
      }
      var payload = {
        category: catSelect.value,
        description: desc,
        contact: contactInput.value.trim(),
        page: pagePath,
        screen: screenSize
      };

      // Bildirimleri saklayan bir sunucu yok: mesaj yalnızca hazırlanır, kullanıcı kendisi gönderir.
      while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
      form.style.display = 'none';
      resultBox.style.display = 'flex';

      var msg = document.createElement('div');
      msg.setAttribute('role', 'status');
      msg.textContent = 'Mesajınız hazır, henüz gönderilmedi. Aşağıdaki yollardan birini seçin ve açılan uygulamada gönderin.';
      msg.style.cssText = 'font-size:14px;font-weight:700;color:#78350f;';

      var shareText = buildShareText(payload);
      var linksRow = document.createElement('div');
      linksRow.style.cssText = 'display:flex;flex-flow:row wrap;gap:8px;';
      var waLink = document.createElement('a');
      waLink.href = 'https:' + '//wa.me/' + ((window.AdimplanSite && window.AdimplanSite.whatsapp) || '905394933614') + '?text=' + encodeURIComponent(shareText);
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.textContent = "WhatsApp'ta Aç";
      waLink.style.cssText = 'padding:8px 12px;border-radius:8px;background:#16a34a;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;';
      var mailLink = document.createElement('a');
      mailLink.href = 'mailto:' + ((window.AdimplanSupport && window.AdimplanSupport.email) || 'halukcansarioz19@gmail.com') + '?subject=' + encodeURIComponent('Hata Bildirimi') + '&body=' + encodeURIComponent(shareText);
      mailLink.textContent = 'E-postada Aç';
      mailLink.style.cssText = 'padding:8px 12px;border-radius:8px;background:#0f172a;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;';
      linksRow.appendChild(waLink);
      linksRow.appendChild(mailLink);
      resultBox.appendChild(msg);
      resultBox.appendChild(linksRow);
      saveToAccount(payload, resultBox);
    });
  }

  // Oturum açıksa bildirim hesabınıza bağlı geri bildirim olarak veritabanına da kaydedilir.
  async function saveToAccount(payload, box) {
    try {
      if (localStorage.getItem('ivme_demo') === 'true') return;
      var client = window.AdimplanSync && window.AdimplanSync.getClient && window.AdimplanSync.getClient();
      if (!client) return;
      var session = ((await client.auth.getSession()).data || {}).session;
      if (!session || !session.user) return;
      var text = payload.description +
        (payload.contact ? '\nİletişim: ' + payload.contact : '') +
        '\nEkran: ' + payload.screen;
      var result = await client.from('product_feedback').insert({
        user_id: session.user.id,
        category: 'Hata Bildirimi',
        message: text.slice(0, 4000),
        page_path: String(payload.page || '').slice(0, 200)
      });
      if (result.error) return;
      var saved = document.createElement('div');
      saved.setAttribute('role', 'status');
      saved.id = 'ap-bug-saved';
      saved.textContent = 'Bildiriminiz hesabınıza kaydedildi.';
      saved.style.cssText = 'font-size:13px;font-weight:600;color:#166534;';
      box.appendChild(saved);
    } catch (_error) {
      // Kayıt yapılamazsa paylaşım yolları (WhatsApp, e-posta) yine kullanılabilir.
    }
  }

  function mountFooterBar() {
    if (/login\.html/i.test(location.pathname)) return;
    if (!document.body || document.getElementById(FOOTER_ID)) return;
    var bar = document.createElement('div');
    bar.id = FOOTER_ID;
    bar.style.cssText = 'width:100%;max-width:1200px;margin:16px auto;padding:10px 16px;box-sizing:border-box;display:flex;flex-flow:row wrap;align-items:center;justify-content:center;gap:10px;';
    bar.style.pointerEvents = 'none';
    var label = document.createElement('span');
    label.textContent = 'Bir hata mı gördünüz?';
    label.style.cssText = 'font-size:13px;color:#475569;background:#f1f5f9;padding:4px 10px;border-radius:999px;';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Hata Bildir';
    btn.style.cssText = 'padding:6px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;color:#0f172a;font-size:13px;font-weight:600;cursor:pointer;';
    btn.addEventListener('click', openAdimplanBugReport);
    btn.style.pointerEvents = 'auto';
    bar.appendChild(label);
    bar.appendChild(btn);
    const host = document.querySelector('main .overflow-y-auto') || document.querySelector('footer') || document.querySelector('main'); if (!host) return; host.appendChild(bar);
  }

  var FAB_ID = 'ap-bug-report-fab';
  var FAB_STYLE_ID = 'ap-bug-report-fab-style';

  function mountFloatingBugButton() {
    if (/login\.html/i.test(location.pathname)) return;
    if (!document.body || document.getElementById(FAB_ID)) return;
    if (!document.getElementById(FAB_STYLE_ID)) {
      var style = document.createElement('style');
      style.id = FAB_STYLE_ID;
      style.textContent =
 '#' + FAB_ID + '{position:fixed;left:16px;bottom:16px;z-index:40;max-width:calc(100vw - 32px);box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border:1px solid rgba(255,255,255,0.16);border-radius:9999px;background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;font-size:12px;font-weight:500;line-height:1;box-shadow:0 4px 12px rgba(15,23,42,0.18);cursor:pointer;transition:transform 0.15s ease,box-shadow 0.15s ease,background 0.15s ease,border-color 0.15s ease;}' + '#' + FAB_ID + ':hover{transform:translateY(-1px);background:rgba(15,23,42,0.92);border-color:rgba(129,140,248,0.45);box-shadow:0 6px 16px rgba(15,23,42,0.28);}' + '#' + FAB_ID + ':active{transform:translateY(0);}' + '@media (max-width:480px){#' + FAB_ID + '{width:36px;height:36px;padding:0;left:16px;bottom:16px;}#' + FAB_ID + ' .ap-bug-fab-label{display:none;}}' +
        '@media (min-width:1024px){#appSidebar ~ #' + FAB_ID + '{left:266px;}#sidebar ~ #' + FAB_ID + ',#realSidebar ~ #' + FAB_ID + '{left:284px;}html.ap-real-sidebar-ready #' + FAB_ID + '{left:300px;}}' +
        '@media (max-width:1023px){#appSidebar.open ~ #' + FAB_ID + ',#apRealCoachSidebar.is-open ~ #' + FAB_ID + '{display:none;}}';
      (document.head || document.body).appendChild(style);
    }
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = FAB_ID;
    fab.title = 'Hata Bildir';
    fab.setAttribute('aria-label', 'Hata Bildir');
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var paths = [
      'm8 2 1.88 1.88',
      'M14.12 3.88 16 2',
      'M9 7.13v-1a3.003 3.003 0 1 1 6 0v1',
      'M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6',
      'M12 20v-9',
      'M6.53 9C4.6 8.8 3 7.1 3 5',
      'M6 13H2',
      'M3 21c0-2.1 1.7-3.9 3.8-4',
      'M20.97 5c0 2.1-1.6 3.8-3.5 4',
      'M22 13h-4',
      'M17.2 17c2.1.1 3.8 1.9 3.8 4'
    ];
    for (var i = 0; i < paths.length; i++) {
      var p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', paths[i]);
      svg.appendChild(p);
    }
    var labelSpan = document.createElement('span');
    labelSpan.className = 'ap-bug-fab-label';
    labelSpan.textContent = 'Hata Bildir';
    fab.appendChild(svg);
    fab.appendChild(labelSpan);
    fab.addEventListener('click', function () {
      if (typeof window.openAdimplanBugReport === 'function') {
        window.openAdimplanBugReport();
      } else {
        openAdimplanBugReport();
      }
    });
    document.body.appendChild(fab);
  }

  window.openAdimplanBugReport = openAdimplanBugReport;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountFooterBar);
    document.addEventListener('DOMContentLoaded', mountFloatingBugButton);
  } else {
    mountFooterBar();
    mountFloatingBugButton();
  }
})();
