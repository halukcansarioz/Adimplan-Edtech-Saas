// "Bu ekran işinize yaradı mı?" — 1-5 puan. Sadece oturum açmış gerçek hesaplarda görünür;
// puan product_feedback tablosuna 'Genel Görüş' olarak yazılır. Aynı ekran için günde bir kez sorar.
(function () {
  'use strict';
  var BOX_ID = 'ap-screen-rating';

  function pageKey() {
    var d = new Date();
    var day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    return 'ap_rating_' + location.pathname + '_' + day;
  }

  function alreadyRated() {
    try {
      return localStorage.getItem(pageKey()) === '1';
    } catch (_e) {
      return false;
    }
  }

  function markRated() {
    try {
      localStorage.setItem(pageKey(), '1');
    } catch (_e) {
      // yoksay
    }
  }

  async function getSession() {
    try {
      if (localStorage.getItem('ivme_demo') === 'true') return null;
      var client = window.AdimplanSync && window.AdimplanSync.getClient && window.AdimplanSync.getClient();
      if (!client) return null;
      var session = ((await client.auth.getSession()).data || {}).session;
      return session && session.user ? { client: client, user: session.user } : null;
    } catch (_e) {
      return null;
    }
  }

  function render(ctx) {
    var box = document.createElement('section');
    box.id = BOX_ID;
    box.setAttribute('aria-label', 'Ekran geri bildirimi');
    box.style.cssText =
      'max-width:1200px;margin:16px auto;padding:12px 16px;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;background:#f1f5f9;border-radius:14px;color:#334155;font-size:14px;max-width:calc(100vw - 32px);';
    var label = document.createElement('span');
    label.id = 'ap-screen-rating-label';
    label.textContent = 'Bu ekran işinize yaradı mı?';
    label.style.fontWeight = '600';
    box.appendChild(label);

    var group = document.createElement('div');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-labelledby', 'ap-screen-rating-label');
    group.style.cssText = 'display:flex;gap:6px;';
    box.appendChild(group);

    var status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.style.cssText = 'font-weight:600;color:#166534;';
    box.appendChild(status);

    for (var n = 1; n <= 5; n++) {
      (function (score) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-score', String(score));
        b.setAttribute('aria-label', score + ' puan');
        b.textContent = String(score);
        b.style.cssText =
          'min-width:44px;min-height:44px;border-radius:10px;border:1px solid #94a3b8;background:#ffffff;color:#0f172a;font-weight:700;font-size:15px;cursor:pointer;';
        b.addEventListener('click', async function () {
          var buttons = group.querySelectorAll('button');
          buttons.forEach(function (x) {
            x.disabled = true;
          });
          try {
            var res = await ctx.client.from('product_feedback').insert({
              user_id: ctx.user.id,
              category: 'Genel Görüş',
              message: 'Puan: ' + score + '/5',
              page_path: String(location.pathname).slice(0, 200)
            });
            if (res && res.error) throw res.error;
            markRated();
            group.style.display = 'none';
            label.style.display = 'none';
            status.textContent = 'Teşekkürler! Puanınız kaydedildi.';
          } catch (_e) {
            status.style.color = '#b91c1c';
            status.textContent = 'Kaydedilemedi, daha sonra tekrar deneyin.';
            buttons.forEach(function (x) {
              x.disabled = false;
            });
          }
        });
        group.appendChild(b);
      })(n);
    }

    (document.querySelector('main') || document.body).appendChild(box);
  }

  async function init() {
    if (document.getElementById(BOX_ID) || alreadyRated()) return;
    var ctx = await getSession();
    if (!ctx || document.getElementById(BOX_ID)) return;
    render(ctx);
  }

  window.AdimplanScreenRating = { init: init };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(init, 800);
    });
  } else {
    setTimeout(init, 800);
  }
})();
