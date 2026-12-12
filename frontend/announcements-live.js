// Kurum duyuruları (public.institution_announcements, bkz. 040). Duyuru, sunucu kabul
// ettikten sonra listede görünür; hedef kitleye uygulama içi bildirim olarak ulaşır.
// Kimin yayınlayabildiği, günlük sınır ve hedef kitle sunucuda sınanır.
(function () {
  'use strict';

  var root = document.getElementById('liveAnnouncements');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var summaryLabel = root.querySelector('[data-live-count]');

  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field;

  var AUDIENCES = { all: 'Öğrenciler ve veliler', students: 'Yalnızca öğrenciler', parents: 'Yalnızca veliler' };
  var COLUMNS = 'id,author_id,title,body,audience,recipient_count,created_at,retracted_at';

  function when(value) {
    return new Date(value).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
  }

  // Sunucu hata metni gösterilmez; yalnızca anlaşılır Türkçe karşılığı.
  function explain(error) {
    var text = String((error && error.message) || '');
    if (text.indexOf('too_many_announcements') > -1) return 'Bugün en çok 10 duyuru yayınlanabilir. Yarın tekrar deneyin.';
    if (text.indexOf('invalid_text') > -1) return 'Başlık 1–120, metin 1–1000 karakter olmalı.';
    if (text.indexOf('not_allowed') > -1) return 'Bu işlem için yetkiniz yok.';
    return live.message(error, 'duyurular');
  }

  async function show() {
    var ctx = await live.coachContext('gerçek duyurular');
    body.textContent = '';

    var form = el('form', null, 'lt-form');
    var audience = document.createElement('select');
    Object.keys(AUDIENCES).forEach(function (key) {
      var option = el('option', AUDIENCES[key]);
      option.value = key;
      audience.appendChild(option);
    });
    field(form, 'Kime', audience);
    var title = document.createElement('input');
    title.maxLength = 120;
    title.required = true;
    field(form, 'Başlık', title);
    var text = document.createElement('textarea');
    text.rows = 3;
    text.maxLength = 1000;
    text.required = true;
    field(form, 'Duyuru metni', text);
    var send = el('button', 'Yayınla', 'lt-primary');
    send.type = 'submit';
    form.appendChild(send);
    body.appendChild(form);

    // Haftalık veli özeti: uygulama içi bildirim; e-posta gönderilmez.
    var digest = el('div');
    digest.appendChild(el('strong', 'Haftalık veli özeti'));
    note(digest, 'Bağlı velilere, son 7 günün görev özetini uygulama içi bildirim olarak gönderir. Aynı hafta ikinci kez gönderilmez; e-posta gitmez.');
    var digestButton = el('button', 'Haftalık özeti velilere gönder');
    digestButton.type = 'button';
    digest.appendChild(digestButton);
    var digestStatus = note(digest, '');
    body.appendChild(digest);
    digestButton.addEventListener('click', async function () {
      digestButton.disabled = true;
      digestStatus.className = 'lt-muted';
      digestStatus.textContent = 'Gönderiliyor...';
      try {
        var result = await ctx.sb.rpc('send_weekly_parent_digest', { p_tenant_id: ctx.tenant });
        if (result.error) throw result.error;
        var sent = Number(result.data) || 0;
        digestStatus.textContent = sent
          ? sent + ' veliye haftalık özet gönderildi.'
          : 'Gönderilecek yeni özet yok (bu hafta zaten gönderildi ya da bağlı veli yok).';
      } catch (error) {
        digestStatus.className = 'lt-muted lt-error';
        digestStatus.textContent = 'Özet gönderilemedi. ' + explain(error);
      } finally {
        digestButton.disabled = false;
      }
    });

    var status = note(body, 'Duyuru, hesabı bağlı öğrencilere ve velilere uygulama içi bildirim olarak gider.');
    var list = el('ul');
    body.appendChild(list);

    function say(msg, isError) {
      status.textContent = msg;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    async function load() {
      var rows = unwrap(await ctx.sb.from('institution_announcements').select(COLUMNS)
        .eq('tenant_id', ctx.tenant).order('created_at', { ascending: false }).limit(20));
      // Okunma sayısı: duyuru bildirimlerinin dedupe_key'i "ann:<duyuru id>:..." biçimindedir.
      var reads = {};
      try {
        var notes = unwrap(await ctx.sb.from('notifications').select('dedupe_key,read_at')
          .eq('tenant_id', ctx.tenant).eq('notification_type', 'announcement').limit(5000));
        notes.forEach(function (n) {
          var id = String(n.dedupe_key || '').split(':')[1];
          if (!id) return;
          reads[id] = reads[id] || { total: 0, read: 0 };
          reads[id].total += 1;
          if (n.read_at) reads[id].read += 1;
        });
      } catch (error) {
        reads = null; // Okunma bilgisi alınamazsa satırlar yine de gösterilir.
      }
      list.textContent = '';
      summaryLabel.textContent = rows.length ? ' (' + rows.length + ')' : '';
      if (!rows.length) {
        list.appendChild(el('li', 'Henüz duyuru yayınlanmadı.'));
        return;
      }
      rows.forEach(function (row) {
        var li = el('li');
        if (row.retracted_at) li.className = 'lt-done';
        var info = el('div');
        info.appendChild(el('div', row.title, 'lt-title'));
        info.appendChild(el('div', row.body, 'lt-muted'));
        var meta = AUDIENCES[row.audience] + ' · ' + row.recipient_count + ' bildirim · ' + when(row.created_at) +
          (row.retracted_at ? ' · geri çekildi' : '');
        var stat = reads && !row.retracted_at && reads[row.id];
        if (stat) meta += ' · ' + stat.read + '/' + stat.total + ' okundu';
        info.appendChild(el('div', meta, 'lt-muted'));
        li.appendChild(info);
        if (!row.retracted_at) {
          var withdraw = el('button', 'Geri çek', 'lt-danger');
          withdraw.type = 'button';
          withdraw.addEventListener('click', async function () {
            withdraw.disabled = true;
            try {
              var response = await ctx.sb.rpc('retract_announcement', { p_id: row.id });
              if (response.error) throw response.error;
              say('Duyuru geri çekildi; okunmamış bildirimler silindi.');
              await load();
            } catch (error) {
              withdraw.disabled = false;
              say(explain(error), true);
            }
          });
          li.appendChild(withdraw);
        }
        list.appendChild(li);
      });
    }

    var sending = false;
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (sending) return;
      var t = title.value.trim();
      var b = text.value.trim();
      if (!t || !b) { say('Başlık ve duyuru metni boş olamaz.', true); return; }
      sending = true;
      send.disabled = true;
      say('Yayınlanıyor...');
      try {
        var response = await ctx.sb.rpc('publish_announcement', {
          p_tenant_id: ctx.tenant, p_title: t, p_body: b, p_audience: audience.value
        });
        if (response.error) throw response.error;
        title.value = '';
        text.value = '';
        say('Duyuru yayınlandı.');
        await load();
      } catch (error) {
        // Yazılan metin kutuda kalır; yayınlanmış gibi gösterilmez.
        say('Duyuru yayınlanamadı. ' + explain(error), true);
      } finally {
        sending = false;
        send.disabled = false;
      }
    });

    await load();
  }

  live.start(root, body, show, 'duyurular');
})();
