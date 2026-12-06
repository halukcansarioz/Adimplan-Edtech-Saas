// Koçun gerçek Yanlış Analizi: konu bazlı çözülen/yanlış/boş soru girişi
// (public.student_wrong_entries) ve bu kayıtlardan hesaplanan zayıf konu ve hata oranı.
// Yalnızca girilen kayıtlar kullanılır; tahmin üretilmez. Yetki sunucuda RLS ile sınanır.
(function () {
  'use strict';

  var root = document.getElementById('liveWrong');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;
  var COLS = 'id,entry_date,subject,topic,solved_count,wrong_count,blank_count';

  function rate(wrong, solved) {
    return solved > 0 ? Math.round(wrong * 100 / solved) : 0;
  }

  // Saf hesap: konu ve ders bazında toplamlar, hata oranına göre sıralı.
  function aggregate(entries) {
    var topics = {}, subjects = {};
    entries.forEach(function (e) {
      var tk = e.subject + '\u0001' + e.topic;
      var t = topics[tk] = topics[tk] || { subject: e.subject, topic: e.topic, solved: 0, wrong: 0, blank: 0 };
      var s = subjects[e.subject] = subjects[e.subject] || { subject: e.subject, solved: 0, wrong: 0, blank: 0 };
      [t, s].forEach(function (x) {
        x.solved += Number(e.solved_count);
        x.wrong += Number(e.wrong_count);
        x.blank += Number(e.blank_count);
      });
    });
    function sorted(map) {
      return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
        return rate(b.wrong, b.solved) - rate(a.wrong, a.solved) || b.wrong - a.wrong;
      });
    }
    return { topics: sorted(topics), subjects: sorted(subjects) };
  }

  async function show() {
    var ctx = await live.coachContext('yanlış analizi');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }

    var subjectNames = [];
    try {
      subjectNames = unwrap(await ctx.sb.from('exam_subjects').select('name').limit(200))
        .map(function (r) { return r.name; });
    } catch (error) { subjectNames = []; }

    var picker = el('div', '', 'lt-form');
    var who = field(picker, 'Öğrenci', el('select'));
    ctx.students.forEach(function (s) {
      var o = el('option', s.full_name);
      o.value = s.id;
      who.appendChild(o);
    });
    body.appendChild(picker);

    var form = el('form', '', 'lt-form');
    var subject = field(form, 'Ders', el('input'));
    subject.name = 'subject';
    subject.maxLength = 80;
    subject.required = true;
    var listId = 'wrongSubjects';
    subject.setAttribute('list', listId);
    var dl = el('datalist');
    dl.id = listId;
    subjectNames.forEach(function (n) { var o = el('option'); o.value = n; dl.appendChild(o); });
    form.appendChild(dl);
    var topic = field(form, 'Konu', el('input'));
    topic.name = 'topic';
    topic.maxLength = 160;
    topic.required = true;
    function num(label, name, min, max, value) {
      var input = field(form, label, el('input'));
      input.name = name;
      input.type = 'number';
      input.min = String(min);
      input.max = String(max);
      input.step = '1';
      input.value = value;
      return input;
    }
    var solved = num('Çözülen soru', 'solved', 1, 1000, '');
    solved.required = true;
    var wrong = num('Yanlış', 'wrong', 0, 1000, '0');
    var blank = num('Boş', 'blank', 0, 1000, '0');
    var day = field(form, 'Tarih', el('input'));
    day.name = 'day';
    day.type = 'date';
    day.value = live.today();
    day.max = live.today();
    var add = el('button', 'Kaydı ekle', 'lt-primary');
    add.type = 'submit';
    form.appendChild(add);
    body.appendChild(form);

    var status = note(body, '');
    status.setAttribute('role', 'status');
    var out = el('div');
    body.appendChild(out);
    var entries = [];
    var request = 0;

    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    function render() {
      out.textContent = '';
      if (!entries.length) {
        out.appendChild(note(out, 'Bu öğrenci için henüz yanlış kaydı girilmemiş.'));
        return;
      }
      var agg = aggregate(entries);
      var totals = agg.subjects.reduce(function (a, s) {
        return { solved: a.solved + s.solved, wrong: a.wrong + s.wrong, blank: a.blank + s.blank };
      }, { solved: 0, wrong: 0, blank: 0 });
      out.appendChild(el('div', 'Toplam: ' + totals.solved + ' soru, ' + totals.wrong + ' yanlış, ' + totals.blank +
        ' boş. Genel hata oranı %' + rate(totals.wrong, totals.solved) + '.', 'lt-title'));

      out.appendChild(el('h4', 'Zayıf konular (hata oranına göre)', 'lt-title'));
      var weak = el('ol');
      agg.topics.slice(0, 5).forEach(function (t) {
        weak.appendChild(el('li', t.subject + ' · ' + t.topic + ': %' + rate(t.wrong, t.solved) +
          ' hata (' + t.wrong + ' yanlış / ' + t.solved + ' soru)'));
      });
      out.appendChild(weak);
      if (agg.topics.some(function (t) { return t.solved < 10; })) {
        out.appendChild(note(out, 'Not: 10\'dan az soru çözülen konularda oran güvenilir değildir.'));
      }

      out.appendChild(el('h4', 'Derse göre', 'lt-title'));
      var bySubject = el('ul');
      agg.subjects.forEach(function (s) {
        bySubject.appendChild(el('li', s.subject + ': %' + rate(s.wrong, s.solved) + ' hata (' + s.wrong + ' / ' + s.solved + ')'));
      });
      out.appendChild(bySubject);

      out.appendChild(el('h4', 'Kayıtlar', 'lt-title'));
      var list = el('ul');
      entries.slice().sort(function (a, b) { return String(b.entry_date).localeCompare(String(a.entry_date)); })
        .slice(0, 30).forEach(function (e) {
          var li = el('li');
          li.appendChild(el('div', live.trDate(e.entry_date) + ' · ' + e.subject + ' · ' + e.topic + ' · ' +
            e.solved_count + ' soru, ' + e.wrong_count + ' yanlış, ' + e.blank_count + ' boş'));
          var del = el('button', 'Sil');
          del.type = 'button';
          del.setAttribute('aria-label', 'Sil: ' + e.topic);
          del.addEventListener('click', async function () {
            if (!window.confirm('Bu kayıt silinsin mi?')) return;
            del.disabled = true;
            try {
              var rows = unwrap(await ctx.sb.from('student_wrong_entries').delete()
                .eq('id', e.id).eq('tenant_id', ctx.tenant).select('id'));
              if (!rows.length) throw live.own('Kayıt bulunamadı.');
              entries = entries.filter(function (x) { return x.id !== e.id; });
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
      out.appendChild(list);
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var s = subject.value.trim(), t = topic.value.trim();
      var total = Number(solved.value), w = Number(wrong.value || 0), b = Number(blank.value || 0);
      if (!s || !t) { say('Ders ve konu boş olamaz.', true); return; }
      if (![total, w, b].every(Number.isInteger) || total < 1 || total > 1000 || w < 0 || b < 0) {
        say('Soru sayıları tam sayı olmalı (çözülen 1–1000).', true);
        return;
      }
      if (w + b > total) { say('Yanlış ile boş toplamı çözülen soruyu aşamaz.', true); return; }
      add.disabled = true;
      say('Kaydediliyor...');
      try {
        var rows = unwrap(await ctx.sb.from('student_wrong_entries').insert({
          tenant_id: ctx.tenant, student_id: who.value, entry_date: day.value || live.today(),
          subject: s, topic: t, solved_count: total, wrong_count: w, blank_count: b
        }).select(COLS));
        entries.push(rows[0]);
        topic.value = '';
        solved.value = '';
        wrong.value = '0';
        blank.value = '0';
        say('Kayıt eklendi.');
        render();
      } catch (error) {
        say('Kaydedilemedi. ' + message(error, 'kayıt'), true);
      } finally {
        add.disabled = false;
      }
    });

    async function load() {
      var current = ++request;
      say('Yükleniyor...');
      var rows = unwrap(await ctx.sb.from('student_wrong_entries').select(COLS)
        .eq('tenant_id', ctx.tenant).eq('student_id', who.value).limit(2000));
      if (current !== request) return;
      entries = rows;
      say('');
      render();
    }

    who.addEventListener('change', function () {
      load().catch(function (error) { say('Yüklenemedi. ' + message(error, 'kayıt'), true); });
    });
    await load();
  }

  live.start(root, body, show, 'yanlış analizi');
})();
