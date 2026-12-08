// Kısa kullanılabilirlik anketi (SUS, 10 soru). Sonuç 0-100 puana çevrilip product_feedback'e
// 'Genel Görüş' olarak yazılır. Yalnızca oturum açmış gerçek hesaplarda görünür.
(function () {
  'use strict';
  var BTN_ID = 'ap-sus-open';
  var MODAL_ID = 'ap-sus-modal';
  var QUESTIONS = [
    'Bu uygulamayı sık kullanmak isterim.',
    'Uygulamayı gereğinden karmaşık buldum.',
    'Uygulamanın kullanımı kolaydı.',
    'Uygulamayı kullanmak için teknik destek almam gerekir.',
    'Uygulamadaki özellikler iyi bir bütün oluşturuyor.',
    'Uygulamada tutarsızlıklar çok fazlaydı.',
    'Çoğu kişinin bu uygulamayı çabuk öğreneceğini düşünüyorum.',
    'Uygulamayı kullanmayı çok zahmetli buldum.',
    'Uygulamayı kullanırken kendime güvendim.',
    'Uygulamayı kullanmadan önce çok şey öğrenmem gerekti.'
  ];

  function score(answers) {
    var sum = 0;
    for (var i = 0; i < 10; i++) {
      sum += i % 2 === 0 ? answers[i] - 1 : 5 - answers[i];
    }
    return Math.round(sum * 2.5 * 10) / 10;
  }

  async function getCtx() {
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

  function openModal(ctx) {
    if (document.getElementById(MODAL_ID)) return;
    var overlay = document.createElement('div');
    overlay.id = MODAL_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'ap-sus-title');
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:2000;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:16px;';
    var card = document.createElement('form');
    card.style.cssText =
      'background:#fff;color:#0f172a;border-radius:16px;max-width:560px;width:100%;max-height:90vh;overflow:auto;padding:20px;box-sizing:border-box;font-size:14px;';
    var title = document.createElement('h2');
    title.id = 'ap-sus-title';
    title.textContent = 'Kullanılabilirlik anketi';
    title.style.cssText = 'margin:0 0 4px;font-size:18px;font-weight:700;';
    var hint = document.createElement('p');
    hint.textContent = 'Her cümle için 1 (hiç katılmıyorum) ile 5 (tamamen katılıyorum) arasında seçin.';
    hint.style.cssText = 'margin:0 0 14px;color:#475569;';
    card.appendChild(title);
    card.appendChild(hint);

    QUESTIONS.forEach(function (q, i) {
      var fs = document.createElement('fieldset');
      fs.style.cssText = 'border:0;margin:0 0 12px;padding:0;';
      var lg = document.createElement('legend');
      lg.textContent = i + 1 + '. ' + q;
      lg.style.cssText = 'font-weight:600;margin-bottom:6px;';
      fs.appendChild(lg);
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
      for (var n = 1; n <= 5; n++) {
        var lab = document.createElement('label');
        lab.style.cssText =
          'display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:44px;min-height:44px;border:1px solid #94a3b8;border-radius:10px;cursor:pointer;padding:0 8px;';
        var inp = document.createElement('input');
        inp.type = 'radio';
        inp.name = 'sus' + i;
        inp.value = String(n);
        lab.appendChild(inp);
        lab.appendChild(document.createTextNode(String(n)));
        row.appendChild(lab);
      }
      fs.appendChild(row);
      card.appendChild(fs);
    });

    var msg = document.createElement('p');
    msg.setAttribute('role', 'status');
    msg.style.cssText = 'margin:8px 0;font-weight:600;color:#b91c1c;';
    card.appendChild(msg);
    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;';
    var cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Vazgeç';
    cancel.style.cssText = 'min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #94a3b8;background:#fff;color:#0f172a;font-weight:600;cursor:pointer;';
    cancel.addEventListener('click', function () {
      overlay.remove();
    });
    var submit = document.createElement('button');
    submit.type = 'submit';
    submit.textContent = 'Gönder';
    submit.style.cssText = 'min-height:44px;padding:0 18px;border-radius:10px;border:0;background:#0f766e;color:#fff;font-weight:700;cursor:pointer;';
    actions.appendChild(cancel);
    actions.appendChild(submit);
    card.appendChild(actions);

    card.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var answers = [];
      for (var i = 0; i < 10; i++) {
        var picked = card.querySelector('input[name=sus' + i + ']:checked');
        if (!picked) {
          msg.style.color = '#b91c1c';
          msg.textContent = 'Lütfen 10 sorunun hepsini cevaplayın.';
          return;
        }
        answers.push(Number(picked.value));
      }
      submit.disabled = true;
      var total = score(answers);
      try {
        var res = await ctx.client.from('product_feedback').insert({
          user_id: ctx.user.id,
          category: 'Genel Görüş',
          message: ('SUS: ' + total + '/100 | cevaplar: ' + answers.join(',')).slice(0, 4000),
          page_path: String(location.pathname).slice(0, 200)
        });
        if (res && res.error) throw res.error;
        msg.style.color = '#166534';
        msg.textContent = 'Teşekkürler! Anketiniz kaydedildi.';
        card.querySelectorAll('fieldset').forEach(function (f) {
          f.style.display = 'none';
        });
        actions.style.display = 'none';
        setTimeout(function () {
          overlay.remove();
        }, 1800);
      } catch (_e) {
        submit.disabled = false;
        msg.style.color = '#b91c1c';
        msg.textContent = 'Kaydedilemedi, daha sonra tekrar deneyin.';
      }
    });

    overlay.appendChild(card);
    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') overlay.remove();
    });
    document.body.appendChild(overlay);
    var first = card.querySelector('input');
    if (first) first.focus();
  }

  async function init() {
    if (document.getElementById(BTN_ID)) return;
    var ctx = await getCtx();
    if (!ctx || document.getElementById(BTN_ID)) return;
    var btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.textContent = 'Kısa anketi doldur';
    btn.style.cssText =
      'display:block;margin:8px auto 16px;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #94a3b8;background:#fff;color:#0f172a;font-weight:600;font-size:14px;cursor:pointer;';
    btn.addEventListener('click', function () {
      openModal(ctx);
    });
    (document.querySelector('main') || document.body).appendChild(btn);
  }

  window.AdimplanSus = { init: init, score: score };
  setTimeout(init, 1000);
})();
