// Süper admin "Site İçeriği" düzenleyicisi. Alan listesi ve varsayılan yazılar
// doğrudan ana sayfadan okunur; kayıt set_site_content() ile veritabanına yapılır.
(function () {
  'use strict';

  var ERRORS = {
    not_allowed: 'Bu işlem için yetkiniz yok.',
    invalid_content: 'İçerik kabul edilmedi. Alan uzunluklarını kontrol edin.',
    invalid_phone: 'WhatsApp numarası geçersiz.'
  };
  var $ = function (id) { return document.getElementById(id); };
  var defaults = null;
  var dirty = false;
  var ready = false;
  var request = 0;

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function say(message) { $('contentMsg').textContent = message; }

  function setReady(value) {
    ready = value;
    $('contentSave').disabled = !value;
    $('contentReset').disabled = !value;
    $('contentFields').disabled = !value;
  }

  function readDefaults(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var texts = Array.prototype.map.call(doc.querySelectorAll('[data-cms-key]'), function (el) {
      var key = el.getAttribute('data-cms-key');
      return { key: key, label: el.getAttribute('data-cms-label') || key, value: el.textContent.trim() };
    });
    var faqs = JSON.parse(doc.getElementById('faq-defaults').textContent);
    if (!texts.length || !faqs.length) throw new Error('defaults');
    return { texts: texts, faqs: faqs };
  }

  function addFaqRow(faq) {
    var row = make('div', 'faq-row');
    row.style.cssText = 'border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:10px';
    var q = make('input', 'input faq-row-q');
    q.maxLength = 200;
    q.value = faq.q;
    q.placeholder = 'Soru';
    q.setAttribute('aria-label', 'Soru');
    var a = make('textarea', 'textarea faq-row-a');
    a.maxLength = 1500;
    a.rows = 3;
    a.value = faq.a;
    a.placeholder = 'Cevap';
    a.setAttribute('aria-label', 'Cevap');
    a.style.marginTop = '8px';
    var remove = make('button', 'btn btn-rose btn-sm', 'Soruyu sil');
    remove.type = 'button';
    remove.style.marginTop = '8px';
    remove.addEventListener('click', function () { row.remove(); dirty = true; });
    row.appendChild(q);
    row.appendChild(a);
    row.appendChild(remove);
    $('contentFaqs').appendChild(row);
    return q;
  }

  function fill(content) {
    var textBox = $('contentTexts');
    textBox.textContent = '';
    defaults.texts.forEach(function (item) {
      var field = make('div', 'field');
      var label = make('label', '', item.label);
      label.setAttribute('for', 'c-' + item.key);
      var input = make(item.value.length > 70 ? 'textarea' : 'input', item.value.length > 70 ? 'textarea' : 'input');
      input.id = 'c-' + item.key;
      input.maxLength = 600;
      if (item.value.length > 70) input.rows = 4;
      input.value = content.texts[item.key] || item.value;
      field.appendChild(label);
      field.appendChild(input);
      textBox.appendChild(field);
    });

    var sectionBox = $('contentSections');
    sectionBox.textContent = '';
    Object.keys(AdimplanSite.sections).forEach(function (name) {
      var label = make('label');
      label.style.cssText = 'display:inline-flex;gap:6px;align-items:center;margin:0 16px 8px 0;font-size:13px';
      var box = make('input');
      box.type = 'checkbox';
      box.id = 's-' + name;
      box.checked = content.hidden.indexOf(name) === -1;
      label.appendChild(box);
      label.appendChild(document.createTextNode(AdimplanSite.sections[name].label));
      sectionBox.appendChild(label);
    });

    $('contentFaqs').textContent = '';
    (content.faqs || defaults.faqs).forEach(addFaqRow);
    $('contentWhatsapp').value = content.whatsapp || AdimplanSite.defaultWhatsapp;
  }

  function normalizePhone(value) {
    var digits = value.replace(/[\s()+.-]/g, '');
    if (digits.indexOf('00') === 0) digits = digits.slice(2);
    if (/^0\d{10}$/.test(digits)) digits = '9' + digits;
    if (/^5\d{9}$/.test(digits)) digits = '90' + digits;
    return /^[1-9]\d{9,14}$/.test(digits) ? digits : null;
  }

  // Yalnızca varsayılandan farklı olanlar kaydedilir; ana sayfadaki bir yazı
  // ileride kodda değişirse, elle değiştirilmemiş alanlar yeni hâlini gösterir.
  function collect() {
    var content = {};
    var texts = {};
    defaults.texts.forEach(function (item) {
      var value = $('c-' + item.key).value.trim();
      if (value && value !== item.value) texts[item.key] = value;
    });
    if (Object.keys(texts).length) content.texts = texts;

    var hidden = Object.keys(AdimplanSite.sections).filter(function (name) { return !$('s-' + name).checked; });
    if (hidden.length) content.hidden = hidden;

    var faqs = [];
    var rows = $('contentFaqs').querySelectorAll('.faq-row');
    for (var i = 0; i < rows.length; i += 1) {
      var q = rows[i].querySelector('.faq-row-q').value.trim();
      var a = rows[i].querySelector('.faq-row-a').value.trim();
      if (!q && !a) continue;
      if (!q || !a) throw new Error('Her sorunun hem sorusunu hem cevabını yazın.');
      faqs.push({ q: q, a: a });
    }
    if (!faqs.length) throw new Error('En az bir soru bırakın veya Sık Sorulan Sorular bölümünü gizleyin.');
    if (faqs.length > 30) throw new Error('En fazla 30 soru eklenebilir.');
    if (JSON.stringify(faqs) !== JSON.stringify(defaults.faqs.map(function (f) { return { q: f.q, a: f.a }; }))) {
      content.faqs = faqs;
    }

    var phone = normalizePhone($('contentWhatsapp').value.trim());
    if (!phone) throw new Error('WhatsApp numarasını ülke koduyla yazın. Örnek: 905xxxxxxxxx');
    if (phone !== AdimplanSite.defaultWhatsapp) content.whatsapp = phone;
    return content;
  }

  function load() {
    var mine = ++request;
    setReady(false);
    say('Yükleniyor…');
    var page = fetch('./index.html', { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('index ' + res.status);
      return res.text();
    }).then(readDefaults);
    // Kayıtlı içerik okunamazsa Kaydet kapalı kalır; üzerine boş içerik yazılmaz.
    return Promise.all([page, AdimplanSite.refresh()]).then(function (result) {
      if (mine !== request) return;
      defaults = result[0];
      fill(result[1]);
      dirty = false;
      setReady(true);
      say('');
    }).catch(function () {
      if (mine !== request) return;
      say('Kayıtlı içerik okunamadı. Bağlantınızı ve veritabanı kurulumunu kontrol edip sekmeyi yeniden açın.');
    });
  }

  function init() {
    var form = $('contentForm');
    if (!form) return;
    form.addEventListener('input', function () { dirty = true; });

    $('contentAddFaq').addEventListener('click', function () {
      dirty = true;
      addFaqRow({ q: '', a: '' }).focus();
    });

    $('contentReset').addEventListener('click', function () {
      if (!ready) return;
      fill(AdimplanSite.normalize({}));
      dirty = true;
      say('Varsayılanlar forma getirildi. Yayınlamak için Kaydet\'e basın.');
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!ready || $('contentSave').disabled) return;
      var content;
      try { content = collect(); } catch (error) { say(error.message); return; }
      $('contentSave').disabled = true;
      say('Kaydediliyor…');
      AdminAuth.rpc('platform', 'set_site_content', { p_content: content }).then(function (saved) {
        fill(AdimplanSite.apply(saved));
        dirty = false;
        say('Kaydedildi. Ziyaretçiler sayfayı açtığında veya yenilediğinde görür.');
      }).catch(function (error) {
        var message = error && error.message ? error.message : '';
        say(ERRORS[message] || (/^(Oturum|Sunucuya)/.test(message) ? message : 'Kaydedilemedi. Daha sonra tekrar deneyin.'));
      }).then(function () {
        $('contentSave').disabled = !ready;
      });
    });
  }

  // Kaydedilmemiş değişiklik varsa sekmeye dönünce form yeniden yüklenmez.
  window.AdminContent = {
    open: function () { if (!ready || !dirty) load(); }
  };

  init();
})();
