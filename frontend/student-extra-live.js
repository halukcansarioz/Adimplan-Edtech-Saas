// Öğrenci paneli: (1) yalnızca öğrencinin gördüğü kişisel not (public.student_private_notes),
// (2) koç ödevi dışındaki ekstra çalışma kaydı (public.student_extra_work).
// Not, koç dahil kimseye gösterilmez; erişim sunucuda RLS ile sınanır.
(function () {
  'use strict';

  var noteRoot = document.getElementById('liveNote');
  var extraRoot = document.getElementById('liveExtra');
  var live = window.AdimplanLive;
  if (!live || (!noteRoot && !extraRoot)) return;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;
  var NOTE_MAX = 2000;

  async function ownRecord(ctx) {
    var rows = unwrap(await ctx.sb.from('students').select('id,tenant_id').eq('user_id', ctx.userId).limit(1));
    return rows[0] || null;
  }

  async function showNote() {
    var body = noteRoot.querySelector('[data-live-body]');
    var ctx = await live.connect('kişisel not');
    var record = await ownRecord(ctx);
    body.textContent = '';
    if (!record) {
      note(body, 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.');
      return;
    }
    var rows = unwrap(await ctx.sb.from('student_private_notes').select('id,body')
      .eq('student_id', record.id).eq('tenant_id', record.tenant_id).limit(1));
    var form = el('form', '', 'lt-form');
    var area = field(form, 'Notum', el('textarea'));
    area.name = 'private-note';
    area.rows = 6;
    area.maxLength = NOTE_MAX;
    area.value = rows[0] ? rows[0].body : '';
    var counter = el('div', '', 'lt-muted');
    function count() { counter.textContent = area.value.length + ' / ' + NOTE_MAX + ' karakter'; }
    count();
    area.addEventListener('input', count);
    var save = el('button', 'Kaydet', 'lt-primary');
    save.type = 'submit';
    form.appendChild(counter);
    form.appendChild(save);
    var status = note(body, '');
    status.setAttribute('role', 'status');
    body.appendChild(form);
    body.appendChild(status);
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (area.value.length > NOTE_MAX) { status.textContent = 'Not en fazla ' + NOTE_MAX + ' karakter olabilir.'; return; }
      save.disabled = true;
      status.textContent = 'Kaydediliyor...';
      status.className = 'lt-muted';
      try {
        var saved = unwrap(await ctx.sb.from('student_private_notes').upsert({
          tenant_id: record.tenant_id, student_id: record.id, body: area.value, updated_at: new Date().toISOString()
        }, { onConflict: 'tenant_id,student_id' }).select('id'));
        if (!saved.length) throw live.own('Not kaydedilemedi. Sayfayı yenileyip tekrar deneyin.');
        status.textContent = 'Kaydedildi.';
      } catch (error) {
        status.textContent = 'Kaydedilemedi. ' + message(error, 'not');
        status.className = 'lt-muted lt-error';
      } finally {
        save.disabled = false;
      }
    });
  }

  async function showExtra() {
    var body = extraRoot.querySelector('[data-live-body]');
    var ctx = await live.connect('ekstra çalışma');
    var record = await ownRecord(ctx);
    body.textContent = '';
    if (!record) {
      note(body, 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.');
      return;
    }
    var COLS = 'id,work_date,subject,book,topic,question_count,minutes';
    var items = unwrap(await ctx.sb.from('student_extra_work').select(COLS)
      .eq('student_id', record.id).eq('tenant_id', record.tenant_id)
      .order('work_date', { ascending: false }).limit(100));

    var form = el('form', '', 'lt-form');
    var subject = field(form, 'Ders', el('input'));
    subject.name = 'extra-subject';
    subject.maxLength = 80;
    subject.required = true;
    var book = field(form, 'Kitap (isteğe bağlı)', el('input'));
    book.name = 'extra-book';
    book.maxLength = 160;
    var topic = field(form, 'Konu (isteğe bağlı)', el('input'));
    topic.name = 'extra-topic';
    topic.maxLength = 160;
    var questions = field(form, 'Soru sayısı', el('input'));
    questions.name = 'extra-questions';
    questions.type = 'number';
    questions.min = '0';
    questions.max = '2000';
    questions.value = '0';
    var minutes = field(form, 'Süre (dk)', el('input'));
    minutes.name = 'extra-minutes';
    minutes.type = 'number';
    minutes.min = '0';
    minutes.max = '1440';
    minutes.value = '0';
    var day = field(form, 'Tarih', el('input'));
    day.name = 'extra-day';
    day.type = 'date';
    day.value = live.today();
    day.max = live.today();
    var add = el('button', 'Çalışmayı ekle', 'lt-primary');
    add.type = 'submit';
    form.appendChild(add);
    body.appendChild(form);
    var status = note(body, '');
    status.setAttribute('role', 'status');
    var summary = note(body, '');
    var list = el('ul');
    body.appendChild(list);

    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    function render() {
      var q = items.reduce(function (a, i) { return a + i.question_count; }, 0);
      var m = items.reduce(function (a, i) { return a + i.minutes; }, 0);
      summary.textContent = items.length
        ? 'Toplam ' + items.length + ' kayıt: ' + q + ' soru, ' + m + ' dakika.'
        : 'Henüz ekstra çalışma kaydetmediniz.';
      list.textContent = '';
      items.forEach(function (i) {
        var li = el('li');
        var parts = [live.trDate(i.work_date), i.subject];
        if (i.book) parts.push(i.book);
        if (i.topic) parts.push(i.topic);
        parts.push(i.question_count + ' soru', i.minutes + ' dk');
        li.appendChild(el('div', parts.join(' · ')));
        var del = el('button', 'Sil');
        del.type = 'button';
        del.setAttribute('aria-label', 'Sil: ' + i.subject);
        del.addEventListener('click', async function () {
          if (!window.confirm('Bu kayıt silinsin mi?')) return;
          del.disabled = true;
          try {
            var rows = unwrap(await ctx.sb.from('student_extra_work').delete()
              .eq('id', i.id).eq('tenant_id', record.tenant_id).select('id'));
            if (!rows.length) throw live.own('Kayıt bulunamadı.');
            items = items.filter(function (x) { return x.id !== i.id; });
            say('Kayıt silindi.');
            render();
          } catch (error) {
            del.disabled = false;
            say('Silinemedi. ' + message(error, 'kayıt'), true);
          }
        });
        li.appendChild(del);
        list.appendChild(li);
      });
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var s = subject.value.trim();
      var q = Number(questions.value || 0), m = Number(minutes.value || 0);
      if (!s) { say('Ders boş olamaz.', true); return; }
      if (!Number.isInteger(q) || !Number.isInteger(m) || q < 0 || m < 0 || q > 2000 || m > 1440) {
        say('Soru (0–2000) ve süre (0–1440 dk) tam sayı olmalı.', true);
        return;
      }
      if (q === 0 && m === 0) { say('Soru sayısı ya da süreden en az biri girilmeli.', true); return; }
      add.disabled = true;
      say('Kaydediliyor...');
      try {
        var rows = unwrap(await ctx.sb.from('student_extra_work').insert({
          tenant_id: record.tenant_id, student_id: record.id, work_date: day.value || live.today(),
          subject: s, book: book.value.trim(), topic: topic.value.trim(), question_count: q, minutes: m
        }).select(COLS));
        items.unshift(rows[0]);
        subject.value = '';
        book.value = '';
        topic.value = '';
        questions.value = '0';
        minutes.value = '0';
        say('Kaydedildi.');
        render();
      } catch (error) {
        say('Kaydedilemedi. ' + message(error, 'kayıt'), true);
      } finally {
        add.disabled = false;
      }
    });

    render();
  }

  if (noteRoot) live.start(noteRoot, noteRoot.querySelector('[data-live-body]'), showNote, 'not');
  if (extraRoot) live.start(extraRoot, extraRoot.querySelector('[data-live-body]'), showExtra, 'ekstra çalışma');
})();
