// Sağ altta sabit WhatsApp destek düğmesi. Numara site-content.js'ten (süper admin) gelir;
// okunamazsa oradaki varsayılan kullanılır. Yalnızca wa.me bağlantısı açar.
(function () {
  'use strict';
  function hasChatbotWidget() {
    return Boolean(window.__adimplanChatbotMounted || document.querySelector('.ap-fab-wrap'));
  }
  function removeExistingFab() {
    var existing = document.getElementById('apWhatsappFab');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
  }
  if (hasChatbotWidget()) {
    removeExistingFab();
    return;
  }
  if (document.getElementById('apWhatsappFab')) return;
  var link = document.createElement('a');
  link.id = 'apWhatsappFab';
  link.className = 'ap-wa-fab no-print';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'WhatsApp ile yaz');
  link.textContent = 'WhatsApp';

  var style = document.createElement('style');
  style.textContent = '.ap-wa-fab{position:fixed;right:16px;bottom:16px;z-index:40;background:#128c7e;color:#fff;' +
    'font:700 .9rem system-ui,sans-serif;text-decoration:none;padding:12px 16px;border-radius:999px;' +
    'box-shadow:0 4px 14px rgba(0,0,0,.25)}.ap-wa-fab:hover,.ap-wa-fab:focus-visible{background:#0b6b60}' +
    '@media print{.ap-wa-fab{display:none!important}}';

  function apply() {
    if (hasChatbotWidget()) {
      removeExistingFab();
      return;
    }
    var phone = window.AdimplanSite && window.AdimplanSite.whatsapp;
    if (!/^[1-9][0-9]{9,14}$/.test(phone || '')) { link.hidden = true; return; }
    link.hidden = false;
    link.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Merhaba, AdımPlan hakkında bilgi almak istiyorum.');
  }

  // Sohbet/yukarı çık düğmeleri (adimplan-chatbot.js) sağ altta durur; üst üste binmemesi için
  // WhatsApp düğmesi onların hemen üstüne yerleşir. Bu düğmeler geç eklenebildiği için birkaç kez bakılır.
  function place() {
    if (hasChatbotWidget()) {
      removeExistingFab();
      if (style.parentNode) style.parentNode.removeChild(style);
      return;
    }
    var stack = document.querySelector('.ap-fab-wrap');
    var lift = stack ? Math.ceil(stack.getBoundingClientRect().height) + 12 : 0;
    link.style.bottom = (16 + lift) + 'px';
  }

  function mount() {
    if (hasChatbotWidget()) {
      removeExistingFab();
      return;
    }
    document.head.appendChild(style);
    document.body.appendChild(link);
    apply();
    place();
    [400, 1200, 3000].forEach(function (ms) { setTimeout(place, ms); });
    window.addEventListener('resize', place, { passive: true });
    window.addEventListener('scroll', place, { passive: true });
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('adimplan-site-content', apply);
    if (window.AdimplanSite && window.AdimplanSite.ready && window.AdimplanSite.ready.then) {
      window.AdimplanSite.ready.then(apply, apply);
    }
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
(function () {
  'use strict';
  if (document.getElementById('apWhatsappFab')) return;
  var link = document.createElement('a');
  link.id = 'apWhatsappFab';
  link.className = 'ap-wa-fab no-print';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'WhatsApp ile yaz');
  link.textContent = 'WhatsApp';

  var style = document.createElement('style');
  style.textContent = '.ap-wa-fab{position:fixed;right:16px;bottom:16px;z-index:40;background:#128c7e;color:#fff;' +
    'font:700 .9rem system-ui,sans-serif;text-decoration:none;padding:12px 16px;border-radius:999px;' +
    'box-shadow:0 4px 14px rgba(0,0,0,.25)}.ap-wa-fab:hover,.ap-wa-fab:focus-visible{background:#0b6b60}' +
    '@media print{.ap-wa-fab{display:none!important}}';

  function apply() {
    var phone = window.AdimplanSite && window.AdimplanSite.whatsapp;
    if (!/^[1-9][0-9]{9,14}$/.test(phone || '')) { link.hidden = true; return; }
    link.hidden = false;
    link.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Merhaba, AdımPlan hakkında bilgi almak istiyorum.');
  }

  // Sohbet/yukarı çık düğmeleri (adimplan-chatbot.js) sağ altta durur; üst üste binmemesi için
  // WhatsApp düğmesi onların hemen üstüne yerleşir. Bu düğmeler geç eklenebildiği için birkaç kez bakılır.
  function place() {
    var stack = document.querySelector('.ap-fab-wrap');
    var lift = stack ? Math.ceil(stack.getBoundingClientRect().height) + 12 : 0;
    link.style.bottom = (16 + lift) + 'px';
  }

  function mount() {
    document.head.appendChild(style);
    document.body.appendChild(link);
    apply();
    place();
    [400, 1200, 3000].forEach(function (ms) { setTimeout(place, ms); });
    window.addEventListener('resize', place, { passive: true });
    window.addEventListener('scroll', place, { passive: true });
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('adimplan-site-content', apply);
    if (window.AdimplanSite && window.AdimplanSite.ready && window.AdimplanSite.ready.then) {
      window.AdimplanSite.ready.then(apply, apply);
    }
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
