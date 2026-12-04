// Koçun gerçek Konu Takibi: seçili öğrencinin konu tamamlama durumu (public.student_topic_progress).
// Konu listesi exam_subjects/exam_topics'ten gelir; koç özel konu da ekleyebilir.
// Yetki sunucuda RLS ile sınanır, buradaki kontroller yalnızca arayüz içindir.
(function () {
  'use strict';

  var root = document.getElementById('liveTopics');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;
  var CONFLICT = 'tenant_id,student_id,exam_code,subject,topic';

  function key(examCode, subject, topic) {
    return [examCode, subject, topic].join('\u0001');
  }

  async function show() {
    var ctx = await live.coachContext('konu takibi');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }

    var catalog = unwrap(await ctx.sb.from('exam_subjects')
      .select('name,exam_type,exam_topics(name,order_index)').order('exam_type').order('name').limit(200));

    var picker = el('div', '', 'lt-form');
    var select = field(picker, 'Öğrenci', el('select'));
    ctx.students.forEach(function (s) {
      var o = el('option', s.full_name);
      o.value = s.id;
      select.appendChild(o);
    });
    var filter = field(picker, 'Göster', el('select'));
    [['all', 'Tümü'], ['done', 'Tamamlanan'], ['todo', 'Tamamlanmayan']].forEach(function (pair) {
      var o = el('option', pair[1]);
      o.value = pair[0];
      filter.appendChild(o);
    });
    body.appendChild(picker);

    var summary = note(body, '');
    var status = note(body, '');
    status.setAttribute('role', 'status');
    var listBox = el('div');
    body.appendChild(listBox);

    var addForm = el('form', '', 'lt-form');
    var addSubject = field(addForm, 'Özel konu: Ders', el('input'));
    addSubject.maxLength = 80;
    addSubject.required = true;
    var addTopic = field(addForm, 'Konu adı', el('input'));
    addTopic.maxLength = 160;
    addTopic.required = true;
    var addBtn = el('button', 'Özel konu ekle', 'lt-primary');
    addBtn.type = 'submit';
    addForm.appendChild(addBtn);
    body.appendChild(addForm);

    var rows = [];
    var done = {};

    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    function groups() {
      var map = {};
      var order = [];
      function add(examCode, subject, topic, custom) {
        var gk = examCode + '\u0001' + subject;
        if (!map[gk]) { map[gk] = { examCode: examCode, subject: subject, topics: [] }; order.push(gk); }
        var g = map[gk];
        if (!g.topics.some(function (t) { return t.name === topic; })) g.topics.push({ name: topic, custom: custom });
      }
      catalog.forEach(function (s) {
        (s.exam_topics || []).slice().sort(function (a, b) { return a.order_index - b.order_index; })
          .forEach(function (t) { add(s.exam_type, s.name, t.name, false); });
      });
      rows.forEach(function (r) { if (r.is_custom) add(r.exam_code, r.subject, r.topic, true); });
      return order.map(function (k) { return map[k]; });
    }

    function render() {
      var all = groups();
      var total = 0, finished = 0;
      all.forEach(function (g) {
        g.topics.forEach(function (t) {
          total++;
          if (done[key(g.examCode, g.subject, t.name)]) finished++;
        });
      });
      summary.textContent = total
        ? finished + ' / ' + total + ' konu tamamlandı (%' + Math.round(finished * 100 / total) + ').'
        : 'Bu öğrenci için konu listesi boş.';
      listBox.textContent = '';
      all.forEach(function (g) {
        var shown = g.topics.filter(function (t) {
          var isDone = Boolean(done[key(g.examCode, g.subject, t.name)]);
          return filter.value === 'all' || (filter.value === 'done') === isDone;
        });
        if (!shown.length) return;
        var box = el('details');
        box.open = true;
        box.appendChild(el('summary', g.examCode + ' · ' + g.subject));
        var ul = el('ul');
        shown.forEach(function (t) {
          var li = el('li');
          var label = el('label');
          var cb = el('input');
          cb.type = 'checkbox';
          cb.checked = Boolean(done[key(g.examCode, g.subject, t.name)]);
          cb.setAttribute('data-topic', t.name);
          cb.addEventListener('change', function () { toggle(g, t, cb); });
          label.appendChild(cb);
          label.appendChild(document.createTextNode(' ' + t.name + (t.custom ? ' (özel)' : '')));
          li.appendChild(label);
          ul.appendChild(li);
        });
        box.appendChild(ul);
        listBox.appendChild(box);
      });
    }

    async function toggle(group, topic, cb) {
      var checked = cb.checked;
      cb.disabled = true;
      say('Kaydediliyor...');
      try {
        var saved = unwrap(await ctx.sb.from('student_topic_progress').upsert({
          tenant_id: ctx.tenant, student_id: select.value, exam_code: group.examCode,
          subject: group.subject, topic: topic.name, completed: checked,
          completed_at: checked ? new Date().toISOString() : null, is_custom: topic.custom,
          updated_at: new Date().toISOString()
        }, { onConflict: CONFLICT }).select('id,exam_code,subject,topic,completed,is_custom'));
        if (!saved.length) throw live.own('Kayıt güncellenemedi. Sayfayı yenileyip tekrar deneyin.');
        done[key(group.examCode, group.subject, topic.name)] = checked;
        say('Kaydedildi.');
        render();
      } catch (error) {
        cb.checked = !checked;
        cb.disabled = false;
        say('Kaydedilemedi. ' + message(error, 'konu'), true);
      }
    }

    async function load() {
      say('Yükleniyor...');
      rows = unwrap(await ctx.sb.from('student_topic_progress')
        .select('id,exam_code,subject,topic,completed,is_custom')
        .eq('tenant_id', ctx.tenant).eq('student_id', select.value).limit(5000));
      done = {};
      rows.forEach(function (r) { if (r.completed) done[key(r.exam_code, r.subject, r.topic)] = true; });
      say('');
      render();
    }

    select.addEventListener('change', function () {
      load().catch(function (error) { say('Yüklenemedi. ' + message(error, 'konu'), true); });
    });
    filter.addEventListener('change', render);

    addForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      var subject = addSubject.value.trim();
      var topic = addTopic.value.trim();
      if (!subject || !topic) { say('Ders ve konu adı boş olamaz.', true); return; }
      addBtn.disabled = true;
      say('Kaydediliyor...');
      try {
        var saved = unwrap(await ctx.sb.from('student_topic_progress').upsert({
          tenant_id: ctx.tenant, student_id: select.value, exam_code: 'Özel', subject: subject, topic: topic,
          completed: false, is_custom: true, updated_at: new Date().toISOString()
        }, { onConflict: CONFLICT }).select('id,exam_code,subject,topic,completed,is_custom'));
        if (!saved.length) throw live.own('Konu eklenemedi. Sayfayı yenileyip tekrar deneyin.');
        rows = rows.filter(function (r) { return r.id !== saved[0].id; });
        rows.push(saved[0]);
        addSubject.value = '';
        addTopic.value = '';
        say('Konu eklendi.');
        render();
      } catch (error) {
        say('Kaydedilemedi. ' + message(error, 'konu'), true);
      } finally {
        addBtn.disabled = false;
      }
    });

    await load();
  }

  live.start(root, body, show, 'konu');
})();
