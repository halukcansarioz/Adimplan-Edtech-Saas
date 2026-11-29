(function () {
  'use strict';

  var CMS_STORAGE_KEY = 'ivme_landing_cms_v1';
  var CMS_MAP = {
    sec2Title: '#ozellikler h2.sec-title',
    sec2Desc: '#ozellikler .sec-sub',
    sec3Title: '#kurumsal h2.sec-title',
    sec3Desc: '#kurumsal .sec-sub',
    solTitle: '#cozumler h2.sec-title',
    solDesc: '#cozumler .sec-sub',
    quoteText: '.quote-band blockquote',
    sec4Title: '#urun-goruntusu h2.sec-title',
    sec5Title: '#rakamlarla h2.sec-title',
    pricingTitle: '#fiyatlar h2.sec-title',
    pricingDesc: '#fiyatlar .sec-sub',
    faqTitle: '#sss h2.sec-title',
    footerDesc: 'footer .footer-grid > div:first-child p',
    footerCopyright: 'footer .footer-bottom span:first-child'
  };

  var PRICING_PLANS = [
    { key: 'mini', label: 'Mini' },
    { key: 'baslangic', label: 'Başlangıç' },
    { key: 'orta', label: 'Orta' },
    { key: 'profesyonel', label: 'Profesyonel' }
  ];

  function getConfig() {
    var cfg = window.ADIMPLAN_CONFIG;
    if (!cfg || !cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
    return {
      url: String(cfg.supabaseUrl).replace(/\/+$/, ''),
      anonKey: String(cfg.supabaseAnonKey)
    };
  }

  function readLocalFallback() {
    try {
      var raw = window.localStorage.getItem(CMS_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_e) {
      return null;
    }
  }

  function setTextSafe(el, value) {
    if (!el || typeof value !== 'string') return;
    var trimmed = value.trim();
    if (!trimmed) return;
    el.textContent = trimmed;
  }

  function applyPricingOverrides(overrides) {
    if (!overrides || typeof overrides !== 'object') return;
    var root = document.getElementById('fiyatlar') || document;
    var cards = root.querySelectorAll('.plan-card, .price-card, .pricing-card, [data-plan]');
    if (!cards.length) {
      cards = root.querySelectorAll('article, .card, > div > div > div');
    }
    var normalized = {};
    Object.keys(overrides).forEach(function (k) {
      normalized[k.toLowerCase()] = overrides[k];
    });
    cards.forEach(function (card) {
      var titleEl = card.querySelector('h3, .plan-name, .price-title, [data-plan-name]');
      if (!titleEl) return;
      var titleText = (titleEl.textContent || '').trim().toLowerCase();
      var val = null;
      PRICING_PLANS.forEach(function (plan) {
        if (titleText.indexOf(plan.key) !== -1 || titleText.indexOf(plan.label.toLowerCase()) !== -1) {
          val = normalized[plan.key] || normalized[plan.label.toLowerCase()] || null;
        }
      });
      if (!val) return;
      var priceEl = card.querySelector('.plan-price, .price-amount, .price-val, [data-plan-price]');
      if (!priceEl) {
        var candidates = card.querySelectorAll('div, span, p, strong');
        for (var i = 0; i < candidates.length; i += 1) {
          var t = (candidates[i].textContent || '').trim();
          if (t && (t.indexOf('₺') !== -1 || /\d/.test(t)) && candidates[i].children.length === 0) {
            priceEl = candidates[i];
            break;
          }
        }
      }
      setTextSafe(priceEl, String(val));
    });
  }

  function applyFaqOverrides(faqOverrides) {
    if (!faqOverrides) return;
    var items = document.querySelectorAll('.faq-list .faq-item, #sss .faq-item');
    if (!items.length) return;
    items.forEach(function (item, idx) {
      var entry = Array.isArray(faqOverrides) ? faqOverrides[idx] : faqOverrides[String(idx)];
      if (!entry || typeof entry !== 'object') return;
      var qText = entry.q || entry.question;
      var aText = entry.a || entry.answer;
      if (qText) {
        var qEl = item.querySelector('.faq-q');
        if (qEl) {
          var qSpan = qEl.querySelector('span');
          setTextSafe(qSpan || qEl, String(qText));
        }
      }
      if (aText) {
        var aEl = item.querySelector('.faq-a');
        setTextSafe(aEl, String(aText));
      }
    });
  }

  function applyCms(cms) {
    if (!cms || typeof cms !== 'object') return;

    document.querySelectorAll('[data-cms-key]').forEach(function (el) {
      var key = el.getAttribute('data-cms-key');
      if (key && typeof cms[key] === 'string') {
        setTextSafe(el, cms[key]);
      }
    });

    Object.keys(CMS_MAP).forEach(function (key) {
      if (typeof cms[key] !== 'string') return;
      var el = document.querySelector(CMS_MAP[key]);
      setTextSafe(el, cms[key]);
    });

    if (Array.isArray(cms.customSelectors)) {
      cms.customSelectors.forEach(function (rule) {
        if (!rule || !rule.selector || typeof rule.text !== 'string') return;
        try {
          document.querySelectorAll(String(rule.selector)).forEach(function (el) {
            setTextSafe(el, rule.text);
          });
        } catch (_e) {
          // Ignore invalid selector
        }
      });
    }

    if (cms.pricingOverrides) {
      applyPricingOverrides(cms.pricingOverrides);
    }
    if (cms.faqOverrides) {
      applyFaqOverrides(cms.faqOverrides);
    }
  }

  function fetchCloudCms() {
    var cfg = getConfig();
    if (!cfg) {
      return Promise.resolve(readLocalFallback());
    }
    var endpoint = cfg.url + '/rest/v1/site_settings?key=eq.landing_cms&select=value';
    return fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + cfg.anonKey,
        Accept: 'application/json'
      }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (rows) {
        if (Array.isArray(rows) && rows[0] && rows[0].value && typeof rows[0].value === 'object') {
          return rows[0].value;
        }
        return readLocalFallback();
      })
      .catch(function () {
        return readLocalFallback();
      });
  }

  function getActiveAccessToken() {
    try {
      var platformToken = window.sessionStorage.getItem('adimplan_auth_platform');
      if (platformToken && platformToken.trim()) return platformToken.trim();
      for (var i = 0; i < window.localStorage.length; i += 1) {
        var k = window.localStorage.key(i);
        if (k && k.indexOf('sb-') === 0 && k.indexOf('-auth-token') !== -1) {
          var raw = window.localStorage.getItem(k);
          if (!raw) continue;
          var parsed = JSON.parse(raw);
          if (parsed && parsed.access_token) return String(parsed.access_token);
        }
      }
    } catch (_e) {
      return null;
    }
    return null;
  }

  function updateCloudStatus(msg, isError) {
    var el = document.getElementById('cmsCloudStatus');
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? '#b91c1c' : '#15803d';
  }

  function saveCloudCms(cmsObj) {
    var cfg = getConfig();
    var token = getActiveAccessToken();
    if (!cfg || !token) {
      var msg = !cfg
        ? 'Supabase yapılandırması bulunamadı; yalnızca yerel kayıt yapıldı.'
        : 'Aktif Supabase oturumu yok; yalnızca yerel kayıt yapıldı.';
      updateCloudStatus(msg, false);
      return Promise.resolve({ ok: false, reason: 'no_session_or_config', message: msg });
    }
    var endpoint = cfg.url + '/rest/v1/site_settings?on_conflict=key';
    return fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation'
      },
      body: JSON.stringify({
        key: 'landing_cms',
        value: cmsObj || {},
        updated_at: new Date().toISOString()
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        updateCloudStatus('Bulut CMS (Supabase) başarıyla güncellendi.', false);
        return { ok: true };
      })
      .catch(function (err) {
        var errMsg = 'Bulut CMS kaydı başarısız: ' + (err && err.message ? err.message : 'Bilinmeyen hata');
        updateCloudStatus(errMsg, true);
        return { ok: false, error: errMsg };
      });
  }

  function setupSuperAdminForm() {
    var form = document.getElementById('cmsForm');
    if (!form) return;

    var existing = readLocalFallback() || {};
    var pricing = (existing && existing.pricingOverrides) || {};

    var wrapper = document.createElement('div');
    wrapper.id = 'cmsPricingOverridesBox';
    wrapper.style.marginTop = '16px';
    wrapper.style.paddingTop = '14px';
    wrapper.style.borderTop = '1px solid #e2e8f0';

    var heading = document.createElement('h4');
    heading.textContent = 'Paket Fiyat Metinleri (Hızlı Düzenleme)';
    heading.style.fontSize = '14px';
    heading.style.fontWeight = '600';
    heading.style.marginBottom = '10px';
    wrapper.appendChild(heading);

    var grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(180px, 1fr))';
    grid.style.gap = '10px';

    PRICING_PLANS.forEach(function (plan) {
      var field = document.createElement('div');
      field.style.display = 'flex';
      field.style.flexDirection = 'column';
      field.style.gap = '4px';

      var label = document.createElement('label');
      label.setAttribute('for', 'c-price-' + plan.key);
      label.textContent = plan.label + ' Fiyat Metni';
      label.style.fontSize = '12px';
      label.style.fontWeight = '500';

      var input = document.createElement('input');
      input.type = 'text';
      input.id = 'c-price-' + plan.key;
      input.placeholder = plan.label + ' paket fiyatı';
      input.value = typeof pricing[plan.key] === 'string' ? pricing[plan.key] : '';
      input.style.padding = '8px 10px';
      input.style.border = '1px solid #cbd5e1';
      input.style.borderRadius = '8px';
      input.style.fontSize = '13px';

      field.appendChild(label);
      field.appendChild(input);
      grid.appendChild(field);
    });

    wrapper.appendChild(grid);

    var statusEl = document.createElement('p');
    statusEl.id = 'cmsCloudStatus';
    statusEl.style.fontSize = '12px';
    statusEl.style.marginTop = '10px';
    statusEl.textContent = 'Bulut CMS durumu: hazır.';
    wrapper.appendChild(statusEl);

    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.parentNode === form) {
      form.insertBefore(wrapper, submitBtn);
    } else {
      form.appendChild(wrapper);
    }

    fetchCloudCms().then(function (cloudData) {
      if (!cloudData || !cloudData.pricingOverrides) return;
      PRICING_PLANS.forEach(function (plan) {
        var inp = document.getElementById('c-price-' + plan.key);
        if (inp && !inp.value && typeof cloudData.pricingOverrides[plan.key] === 'string') {
          inp.value = cloudData.pricingOverrides[plan.key];
        }
      });
    });

    form.addEventListener('submit', function () {
      var current = readLocalFallback() || {};
      var nextPricing = {};
      PRICING_PLANS.forEach(function (plan) {
        var inp = document.getElementById('c-price-' + plan.key);
        if (inp && inp.value.trim()) {
          nextPricing[plan.key] = inp.value.trim();
        }
      });
      current.pricingOverrides = nextPricing;
      saveCloudCms(current);
    });
  }

  window.AdimplanCloudCMS = {
    save: saveCloudCms,
    load: fetchCloudCms,
    apply: applyCms
  };

  function init() {
    if (document.getElementById('cmsForm')) {
      setupSuperAdminForm();
      return;
    }
    fetchCloudCms().then(function (cms) {
      if (cms) applyCms(cms);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
