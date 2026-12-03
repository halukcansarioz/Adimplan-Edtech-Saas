// Süper adminden yönetilen site içeriği: ana sayfa yazıları, gizlenen bölümler,
// sık sorulan sorular ve WhatsApp numarası (site_content tablosu).
// Okunamazsa sayfadaki varsayılanlar (veya son okunan kopya) gösterilir.
// Yazılar yalnızca textContent ile yerleştirilir; HTML çalıştırılmaz.
(function () {
  'use strict';
  if (window.AdimplanSite) return;

  var URL_ = 'https://mkimvsmlxassitajminz.supabase.co';
  var KEY = 'sb_publishable_duEqBEFX7FsPnbEq0uo9rg_osJiJp5D';
  var CACHE = 'adimplan_site_content_v1';
  var DEFAULT_WHATSAPP = '905394933614';
  var PHONE = /^[1-9][0-9]{9,14}$/;
  var SECTIONS = {
    roadmap: { id: 'yol-haritasi', label: 'Yol Haritası' },
    features: { id: 'ozellikler', label: 'Özellikler' },
    corporate: { id: 'kurumsal', label: 'Kurumsal' },
    solutions: { id: 'cozumler', label: 'Çözümler' },
    quote: { id: 'alinti', label: 'Alıntı' },
    preview: { id: 'urun-goruntusu', label: 'Ürün Görüntüsü' },
    stats: { id: 'rakamlarla', label: 'Rakamlarla' },
    pricing: { id: 'fiyatlar', label: 'Fiyatlar' },
    faq: { id: 'sss', label: 'Sık Sorulan Sorular' }
  };

  var site = {
    texts: {},
    whatsapp: DEFAULT_WHATSAPP,
    defaultWhatsapp: DEFAULT_WHATSAPP,
    sections: SECTIONS
  };

  function isObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function isText(value) {
    return typeof value === 'string' && value.trim() !== '';
  }

  site.normalize = function (raw) {
    var out = { texts: {}, hidden: [], faqs: null, whatsapp: null };
    if (!isObject(raw)) return out;
    if (isObject(raw.texts)) {
      Object.keys(raw.texts).forEach(function (key) {
        if (isText(raw.texts[key])) out.texts[key] = raw.texts[key];
      });
    }
    if (Array.isArray(raw.hidden)) {
      out.hidden = raw.hidden.filter(function (name) {
        return Object.prototype.hasOwnProperty.call(SECTIONS, name);
      });
    }
    if (Array.isArray(raw.faqs)) {
      var faqs = raw.faqs.filter(function (f) { return isObject(f) && isText(f.q) && isText(f.a); });
      if (faqs.length) out.faqs = faqs;
    }
    if (typeof raw.whatsapp === 'string' && PHONE.test(raw.whatsapp)) out.whatsapp = raw.whatsapp;
    return out;
  };

  // Sayfadaki ilk yazılar, dil düğmesi veya kayıtlı içerik değiştirmeden önce saklanır.
  var defaults = new Map();
  function landing() {
    return Boolean(document.body) && document.body.getAttribute('data-cms-page') === 'landing';
  }
  function remember() {
    if (!landing()) return;
    document.querySelectorAll('[data-cms-key]').forEach(function (el) {
      if (!defaults.has(el)) defaults.set(el, el.textContent);
    });
  }

  var faqSignature = 'null';
  function applyLanding(content) {
    remember();
    defaults.forEach(function (original, el) {
      var key = el.getAttribute('data-cms-key');
      var value = Object.prototype.hasOwnProperty.call(content.texts, key) ? content.texts[key] : null;
      var applied = el.getAttribute('data-cms-set');
      // Değişmeyen yazıya dokunulmaz; aksi halde İngilizce çeviri geri alınırdı.
      if (value !== null && value !== applied) {
        el.textContent = value;
        el.setAttribute('data-cms-set', value);
      } else if (value === null && applied !== null) {
        el.textContent = original;
        el.removeAttribute('data-cms-set');
      }
    });
    Object.keys(SECTIONS).forEach(function (name) {
      var id = SECTIONS[name].id;
      var display = content.hidden.indexOf(name) === -1 ? '' : 'none';
      document.querySelectorAll('#' + id + ', .nav-links a[href="#' + id + '"], .hero a[href="#' + id + '"]')
        .forEach(function (el) { el.style.display = display; });
    });
    var signature = JSON.stringify(content.faqs);
    if (signature !== faqSignature && typeof window.AdimplanRenderFaqs === 'function') {
      window.AdimplanRenderFaqs(content.faqs);
      faqSignature = signature;
    }
  }

  var current = site.normalize(null);
  function applyLinks() {
    document.querySelectorAll('[data-whatsapp-link]').forEach(function (el) {
      var href = el.getAttribute('href') || '';
      var query = href.indexOf('?') === -1 ? '' : href.slice(href.indexOf('?'));
      el.setAttribute('href', 'https://wa.me/' + site.whatsapp + query);
    });
  }

  site.apply = function (content) {
    current = site.normalize(content);
    site.whatsapp = current.whatsapp || DEFAULT_WHATSAPP;
    site.texts = current.texts;
    if (landing()) applyLanding(current);
    applyLinks();
    try { window.dispatchEvent(new CustomEvent('adimplan-site-content')); } catch (e) {}
    return current;
  };

  site.refresh = function () {
    return fetch(URL_ + '/rest/v1/site_content?select=content&limit=1', {
      headers: { apikey: KEY }, cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) throw new Error('site_content ' + res.status);
      return res.json();
    }).then(function (rows) {
      if (!rows || !rows[0] || !isObject(rows[0].content)) throw new Error('site_content empty');
      var content = site.apply(rows[0].content);
      try { localStorage.setItem(CACHE, JSON.stringify(content)); } catch (e) {}
      return content;
    });
  };

  window.AdimplanSite = site;

  function start() {
    remember();
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE)); } catch (e) {}
    if (cached) site.apply(cached);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
  site.ready = site.refresh().catch(function () { return current; });
})();
