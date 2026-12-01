// Sitede gösterilen destek e-posta adresi. Süper admin panelinden değiştirilir
// (support_settings tablosu). Okunamazsa aşağıdaki varsayılan adres gösterilir.
// Proje adresi admin-auth.js'teki gibi bilerek sabittir; publishable key gizli değildir.
(function () {
  'use strict';
  if (window.AdimplanSupport) return;

  var URL_ = 'https://mkimvsmlxassitajminz.supabase.co';
  var KEY = 'sb_publishable_duEqBEFX7FsPnbEq0uo9rg_osJiJp5D';
  // Yalnızca düz adres kabul edilir; mailto bağlantısına ek alan sokulamaz.
  var PATTERN = /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

  var support = { email: 'halukcansarioz19@gmail.com' };

  support.isValid = function (value) {
    return typeof value === 'string' && value.length <= 254 && PATTERN.test(value);
  };

  support.apply = function () {
    document.querySelectorAll('[data-support-email]').forEach(function (el) {
      el.textContent = support.email;
    });
    document.querySelectorAll('[data-support-mailto]').forEach(function (el) {
      var href = el.getAttribute('href') || '';
      var query = href.indexOf('?') === -1 ? '' : href.slice(href.indexOf('?'));
      el.setAttribute('href', 'mailto:' + support.email + query);
    });
  };

  support.refresh = function () {
    return fetch(URL_ + '/rest/v1/support_settings?select=email&limit=1', {
      headers: { apikey: KEY }, cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) throw new Error('support_settings ' + res.status);
      return res.json();
    }).then(function (rows) {
      var email = rows && rows[0] && rows[0].email;
      if (!support.isValid(email)) throw new Error('support_settings empty');
      support.email = email;
      support.apply();
      return email;
    });
  };

  window.AdimplanSupport = support;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', support.apply, { once: true });
  } else {
    support.apply();
  }
  support.ready = support.refresh().catch(function () { return support.email; });
})();
