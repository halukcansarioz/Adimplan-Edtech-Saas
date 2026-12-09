// Koçun verdiği gerçek görevler (public.study_tasks). Koç panelinde atama ve silme,
// öğrenci panelinde görme ve tamamlama. Yetki sunucuda RLS ve sütun izinleriyle
// sınanır; buradaki kontroller yalnızca arayüz içindir.
(function () {
  'use strict';

  var root = document.getElementById('liveTasks');
  if (!root) return;
  var mode = root.getAttribute('data-mode');
  var body = root.querySelector('[data-live-body]');
  var TYPES = ['Konu', 'Soru Çözümü', 'Deneme', 'Tekrar'];
  var COLUMNS = 'id,student_id,title,task_type,meta,due_date,status,created_at';

  var live = window.AdimplanLive;
  var el = live.el, note = live.note, own = live.own, unwrap = live.unwrap,
    connect = live.connect, coachContext = live.coachContext, field = live.field, message = live.message;

  var TEMPLATES = [
    ['Paragraf 20 soru', 'Soru Çözümü'],
    ['Problem 30 soru', 'Soru Çözümü'],
    ['Konu tekrarı', 'Tekrar'],
    ['Deneme çöz', 'Deneme'],
    ['Yanlış defterini gözden geçir', 'Tekrar']
  ];
  var MAX_ROWS = 200;

  function pad2(n) { return String(n).padStart(2, '0'); }
  function isoDay(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }
  // mode: single (seçili tarih ya da tarihsiz), tomorrow, weekdays (5 hafta içi günü), seven (7 gün üst üste).
  // Başlangıç: Son gün alanındaki tarih, yoksa yarın.
  function taskDates(mode, picked) {
    var start = picked ? new Date(picked + 'T00:00:00') : new Date();
    if (!picked) start.setDate(start.getDate() + 1);
    if (mode === 'single') return [picked || null];
    if (mode === 'tomorrow') {
      var t = new Date();
      t.setDate(t.getDate() + 1);
      return [isoDay(t)];
    }
    var out = [];
    var d = new Date(start);
    var guard = 0;
    while (out.length < (mode === 'weekdays' ? 5 : 7) && guard++ < 30) {
      var wd = d.getDay();
      if (mode !== 'weekdays' || (wd !== 0 && wd !== 6)) out.push(isoDay(d));
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  function describe(task) {
    var parts = [task.task_type];
    if (task.due_date) parts.push('Son gün: ' + live.trDate(task.due_date));
    if (task.meta) parts.push(task.meta);
    return parts.join(' · ');
  }

  function isLate(task) {
    if (!task.due_date || task.status === 'completed') return false;
    return task.due_date < live.today();
  }

  function taskText(parent, task) {
    parent.appendChild(el('div', task.title, 'lt-title'));
    var info = el('div', describe(task), 'lt-muted');
    info.style.margin = '2px 0 0';
    if (isLate(task)) {
      info.textContent += ' · Süresi geçti';
      info.className += ' lt-error';
    }
    parent.appendChild(info);
  }

  // ---------- Öğrenci ----------
  async function showStudent() {
    var ctx = await connect('gerçek görevler');
    var records = await live.ownRecordIds(ctx);
    body.textContent = '';
    if (!records.length) {
      note(body, 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.');
      return;
    }
    var tasks = unwrap(await ctx.sb.from('study_tasks').select(COLUMNS)
      .in('student_id', records)
      .order('created_at', { ascending: false }).limit(200));
    // Önce bekleyenler (yakın tarihli üstte), sonra tamamlananlar.
    tasks.sort(function (a, b) {
      return (a.status === 'completed') - (b.status === 'completed') ||
        String(a.due_date || '9999').localeCompare(String(b.due_date || '9999'));
    });
    var summary = note(body, '');
    var count = function () {
      var done = tasks.filter(function (t) { return t.status === 'completed'; }).length;
      summary.textContent = tasks.length ? done + '/' + tasks.length + ' görev tamamlandı.' : 'Koçunuz henüz görev vermedi. Görev geldiğinde burada ve bildirimlerde görünecek.';
    };
    count();
    var status = note(body, '', true);
    status.setAttribute('role', 'status');
    var list = el('ul');
    live.notify(ctx.userId, 'tasks', tasks.filter(function (t) { return t.status !== 'completed'; })
      .map(function (t) { return t.id; }));
    tasks.forEach(function (task) {
      var item = el('li', '', task.status === 'completed' ? 'lt-done' : '');
      var box = el('input');
      box.type = 'checkbox';
      box.id = 'lt-' + task.id;
      box.checked = task.status === 'completed';
      var label = el('label');
      label.htmlFor = box.id;
      taskText(label, task);
     var titleEl = label.firstChild;
     if (titleEl) titleEl.style.textDecoration = box.checked ? 'line-through' : 'none';
      if (live.isNew('tasks', task.id)) live.newBadge(label.firstChild, task.id);
      box.addEventListener('change', async function () {
        var prev = task.status;
        var next = box.checked ? 'completed' : 'pending';
        task.status = next;
        item.className = box.checked ? 'lt-done' : '';
        if (titleEl) titleEl.style.textDecoration = box.checked ? 'line-through' : 'none';
        count();
        box.disabled = true;
        status.textContent = '';
        try {
          var rows = unwrap(await ctx.sb.from('study_tasks').update({ status: next }).eq('id', task.id).select('id'));
          if (!rows.length) throw own('Görev bulunamadı. Listeyi yenileyin.');
          task.status = next;
          live.markSeen('tasks', [task.id]);
          item.className = box.checked ? 'lt-done' : '';
          count();
        } catch (error) {
          task.status = prev;
          box.checked = task.status === 'completed';
          item.className = box.checked ? 'lt-done' : '';
          if (titleEl) titleEl.style.textDecoration = box.checked ? 'line-through' : 'none'; count();
          status.textContent = 'Kaydedilemedi. ' + message(error, 'görev');
        } finally {
          box.disabled = false;
        }
      });
      item.appendChild(box);
      item.appendChild(label);
      list.appendChild(item);
    });
    body.appendChild(list);
  }

  // ---------- Koç ----------
  var selected = '';

  async function showCoach() {
    var ctx = await coachContext('gerçek görevler');
    var tenant = ctx.tenant;
    var students = ctx.students;
    body.textContent = '';
    if (!students.length) {
      live.noStudents(body);
      return;
    }
    if (!students.some(function (s) { return s.id === selected; })) selected = students[0].id;

    var form = el('form', '', 'lt-form');
    var who = field(form, 'Öğrenci', el('select'));
    who.name = 'student';
    students.forEach(function (s) {
      var option = el('option', s.full_name + (s.user_id ? '' : ' (hesabı yok)'));
      option.value = s.id;
      who.appendChild(option);
    });
    who.value = selected;
    var title = field(form, 'Görev', el('input'));
    title.name = 'title';
    title.required = true;
    title.maxLength = 200;
    var type = field(form, 'Tür', el('select'));
    type.name = 'type';
    TYPES.forEach(function (t) { type.appendChild(el('option', t)); });
    var due = field(form, 'Son gün (isteğe bağlı)', el('input'));
    due.name = 'due';
    due.type = 'date';
    var meta = field(form, 'Not (isteğe bağlı)', el('input'));
    meta.name = 'meta';
    meta.maxLength = 500;
    var template = field(form, 'Hazır görev (isteğe bağlı)', el('select'));
    template.name = 'template';
    template.appendChild(el('option', 'Seçin'));
    TEMPLATES.forEach(function (t, i) {
      var option = el('option', t[0]);
      option.value = String(i);
      template.appendChild(option);
    });
    template.addEventListener('change', function () {
      var chosen = TEMPLATES[Number(template.value)];
      if (!chosen) return;
      title.value = chosen[0];
      type.value = chosen[1];
    });
    var repeat = field(form, 'Hızlı tarih', el('select'));
    repeat.name = 'repeat';
    [['single', 'Yalnızca Son gün alanındaki tarih'], ['tomorrow', 'Yarın'],
      ['weekdays', 'Hafta içi 5 gün (Son gün alanından ya da yarından başlar)'],
      ['seven', '7 gün üst üste (Son gün alanından ya da yarından başlar)']].forEach(function (pair) {
      var option = el('option', pair[1]);
      option.value = pair[0];
      repeat.appendChild(option);
    });
    var everyoneLabel = el('label', '', 'lt-inline');
    var everyone = el('input');
    everyone.type = 'checkbox';
    everyone.name = 'everyone';
    everyoneLabel.appendChild(everyone);
    everyoneLabel.appendChild(document.createTextNode(' Listedeki tüm öğrencilere ata'));
    form.appendChild(everyoneLabel);
    var submit = el('button', 'Görevi ata', 'lt-primary');
    submit.type = 'submit';
    form.appendChild(submit);
    body.appendChild(form);

    var warning = note(body, '');
    var status = note(body, '');
    status.setAttribute('role', 'status');
    var list = el('ul');
    body.appendChild(list);
    var request = 0;

    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    async function loadTasks() {
      var current = ++request;
      var student = students.find(function (s) { return s.id === selected; });
      warning.textContent = student.user_id ? '' :
        'Bu öğrenci henüz bir hesaba bağlı değil; görevi kendi panelinde göremez.';
      list.textContent = '';
      try {
        var tasks = unwrap(await ctx.sb.from('study_tasks').select(COLUMNS)
          .eq('tenant_id', tenant).eq('student_id', selected)
          .order('created_at', { ascending: false }).limit(100));
        // Bu sırada başka öğrenci seçildiyse eski yanıt gösterilmez.
        if (current !== request) return;
        if (!tasks.length) list.appendChild(el('li', 'Bu öğrenciye henüz görev verilmedi.'));
        tasks.forEach(function (task) {
          var item = el('li', '', task.status === 'completed' ? 'lt-done' : '');
          var text = el('div');
          taskText(text, task);
          text.appendChild(el('div', task.status === 'completed' ? '✓ Öğrenci tamamladı olarak işaretledi' : 'Bekliyor', 'lt-state'));
          var remove = el('button', 'Sil');
          remove.type = 'button';
          remove.setAttribute('aria-label', 'Sil: ' + task.title);
          remove.addEventListener('click', async function () {
            if (!window.confirm('"' + task.title + '" görevi silinsin mi?')) return;
            remove.disabled = true;
            try {
              var rows = unwrap(await ctx.sb.from('study_tasks').delete().eq('id', task.id).select('id'));
              if (!rows.length) throw own('Görev bulunamadı.');
              say('Görev silindi.');
              await loadTasks();
            } catch (error) {
              remove.disabled = false;
              say('Silinemedi. ' + message(error, 'görev'), true);
            }
          });
          item.appendChild(text);
          item.appendChild(remove);
          list.appendChild(item);
        });
      } catch (error) {
        if (current === request) say(message(error, 'görev'), true);
      }
    }

    who.addEventListener('change', function () {
      selected = who.value;
      say('');
      loadTasks();
    });
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var text = title.value.trim();
      if (!text) { say('Görev metni boş olamaz.', true); return; }
      var days = taskDates(repeat.value, due.value);
      var targets = everyone.checked ? students.map(function (s) { return s.id; }) : [selected];
      if (days.length * targets.length > MAX_ROWS) {
        say('Tek seferde en fazla ' + MAX_ROWS + ' görev oluşturulabilir.', true);
        return;
      }
      if (days.length * targets.length > 1 &&
          !window.confirm(targets.length + ' öğrenciye ' + days.length + ' günlük görev (' + days.length * targets.length + ' kayıt) oluşturulsun mu?')) {
        return;
      }
      submit.disabled = true;
      say('Kaydediliyor...');
      try {
        var rows = [];
        targets.forEach(function (id) {
          days.forEach(function (day) {
            rows.push({
              tenant_id: tenant,
              student_id: id,
              title: text,
              task_type: type.value,
              due_date: day,
              meta: meta.value.trim()
            });
          });
        });
        unwrap(await ctx.sb.from('study_tasks').insert(rows.length === 1 ? rows[0] : rows));
        title.value = '';
        meta.value = '';
        say(rows.length > 1 ? rows.length + ' görev kaydedildi.' : 'Görev kaydedildi.');
        await loadTasks();
      } catch (error) {
        say('Kaydedilemedi. ' + message(error, 'görev'), true);
      } finally {
        submit.disabled = false;
      }
    });
    await loadTasks();
  }

  live.start(root, body, function () { return mode === 'coach' ? showCoach() : showStudent(); }, 'görev');
})();
