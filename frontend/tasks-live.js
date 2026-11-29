// Koçun verdiği gerçek görevler (public.study_tasks). Koç panelinde atama ve silme,
// öğrenci panelinde görme ve tamamlama. Yetki sunucuda RLS ve sütun izinleriyle
// sınanır; buradaki kontroller yalnızca arayüz içindir.
(function () {
  'use strict';

  var root = document.getElementById('liveTasks');
  if (!root) return;
  var mode = root.getAttribute('data-mode');
  var body = root.querySelector('[data-tasks-body]');
  var TYPES = ['Konu', 'Soru Çözümü', 'Deneme', 'Tekrar'];
  var COLUMNS = 'id,student_id,title,task_type,meta,due_date,status,created_at';

  var style = document.createElement('style');
  style.textContent =
    '#liveTasks{border:1px solid #c7d2fe;border-radius:16px;background:#fff;padding:14px 16px;color:#0f172a;font-size:14px}' +
    '#liveTasks summary{cursor:pointer;font-weight:800}' +
    '#liveTasks h2{margin:0;font-size:16px;font-weight:800}' +
    '#liveTasks .lt-muted{color:#475569;font-size:13px;margin:8px 0}' +
    '#liveTasks .lt-form{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}' +
    '#liveTasks .lt-form label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;flex:1 1 160px;min-width:0}' +
    '#liveTasks input:not([type=checkbox]),#liveTasks select{border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:14px;background:#fff;width:100%;box-sizing:border-box;font-weight:400}' +
    '#liveTasks button{border:1px solid #cbd5e1;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700;background:#fff;cursor:pointer}' +
    '#liveTasks button.lt-primary{background:#4f46e5;border-color:#4f46e5;color:#fff;align-self:flex-end}' +
    '#liveTasks button:disabled{opacity:.5;cursor:default}' +
    '#liveTasks ul{list-style:none;margin:8px 0 0;padding:0;max-height:320px;overflow-y:auto}' +
    '#liveTasks li{display:flex;gap:10px;align-items:flex-start;border-top:1px solid #e2e8f0;padding:10px 0}' +
    '#liveTasks li>div,#liveTasks li>label{flex:1;min-width:0;overflow-wrap:anywhere}' +
    '#liveTasks li.lt-done .lt-title{text-decoration:line-through;color:#64748b}' +
    '#liveTasks .lt-title{font-weight:700}' +
    '#liveTasks input[type=checkbox]{width:20px;height:20px;margin-top:2px;flex:none}' +
    '#liveTasks .lt-error{color:#b91c1c}';
  document.head.appendChild(style);

  function el(tag, text, className) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function note(parent, text, isError) {
    var p = el('p', text, 'lt-muted' + (isError ? ' lt-error' : ''));
    parent.appendChild(p);
    return p;
  }

  // Sunucu hata metni gösterilmez; yalnızca anlaşılır Türkçe karşılığı.
  function message(error) {
    if (error && error.own) return error.message;
    if (error && error.code === '42501') return 'Bu işlem için yetkiniz yok veya görev özelliği henüz etkinleştirilmedi.';
    return 'İşlem tamamlanamadı. Bağlantınızı kontrol edip tekrar deneyin.';
  }

  function own(text) {
    var error = new Error(text);
    error.own = true;
    return error;
  }

  function unwrap(response) {
    if (response.error) throw response.error;
    return response.data;
  }

  function describe(task) {
    var parts = [task.task_type];
    if (task.due_date) parts.push('Son gün: ' + task.due_date.split('-').reverse().join('.'));
    if (task.meta) parts.push(task.meta);
    return parts.join(' · ');
  }

  function isLate(task) {
    if (!task.due_date || task.status === 'completed') return false;
    var now = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return task.due_date < now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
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

  async function connect() {
    if (localStorage.getItem('ivme_demo') === 'true') {
      throw own('Demo modunda gerçek görevler gösterilmez.');
    }
    var sb = window.AdimplanSync && window.AdimplanSync.getClient();
    var session = sb && (await sb.auth.getSession()).data.session;
    if (!session) throw own('Gerçek görevler için hesabınızla yeniden giriş yapın.');
    return { sb: sb, userId: session.user.id };
  }

  // ---------- Öğrenci ----------
  async function showStudent() {
    var ctx = await connect();
    // Kendi öğrenci kayıtları açıkça süzülür: aynı hesap başka kurumda koç olabilir.
    var records = unwrap(await ctx.sb.from('students').select('id').eq('user_id', ctx.userId));
    body.textContent = '';
    if (!records.length) {
      note(body, 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.');
      return;
    }
    var tasks = unwrap(await ctx.sb.from('study_tasks').select(COLUMNS)
      .in('student_id', records.map(function (r) { return r.id; }))
      .order('created_at', { ascending: false }).limit(200));
    // Önce bekleyenler (yakın tarihli üstte), sonra tamamlananlar.
    tasks.sort(function (a, b) {
      return (a.status === 'completed') - (b.status === 'completed') ||
        String(a.due_date || '9999').localeCompare(String(b.due_date || '9999'));
    });
    var summary = note(body, '');
    var count = function () {
      var done = tasks.filter(function (t) { return t.status === 'completed'; }).length;
      summary.textContent = tasks.length ? done + '/' + tasks.length + ' görev tamamlandı.' : 'Koçunuz henüz görev vermedi.';
    };
    count();
    var status = note(body, '', true);
    status.setAttribute('role', 'status');
    var list = el('ul');
    tasks.forEach(function (task) {
      var item = el('li', '', task.status === 'completed' ? 'lt-done' : '');
      var box = el('input');
      box.type = 'checkbox';
      box.id = 'lt-' + task.id;
      box.checked = task.status === 'completed';
      var label = el('label');
      label.htmlFor = box.id;
      taskText(label, task);
      box.addEventListener('change', async function () {
        var next = box.checked ? 'completed' : 'pending';
        box.disabled = true;
        status.textContent = '';
        try {
          var rows = unwrap(await ctx.sb.from('study_tasks').update({ status: next }).eq('id', task.id).select('id'));
          if (!rows.length) throw own('Görev bulunamadı. Listeyi yenileyin.');
          task.status = next;
          item.className = box.checked ? 'lt-done' : '';
          count();
        } catch (error) {
          box.checked = task.status === 'completed';
          status.textContent = 'Kaydedilemedi. ' + message(error);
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

  function field(form, text, control) {
    var label = el('label', text);
    label.appendChild(control);
    form.appendChild(label);
    return control;
  }

  async function showCoach() {
    var ctx = await connect();
    var member = unwrap(await ctx.sb.from('memberships').select('tenant_id')
      .eq('user_id', ctx.userId).in('role', ['owner', 'coach']).limit(1));
    if (!member.length) throw own('Hesabınız bir kuruma koç veya sahip olarak bağlı değil.');
    var tenant = member[0].tenant_id;
    var students = unwrap(await ctx.sb.from('students').select('id,user_id,full_name')
      .eq('tenant_id', tenant).order('full_name').limit(1000));
    body.textContent = '';
    if (!students.length) {
      note(body, 'Kurumunuzda henüz öğrenci yok.');
      var invite = el('a', 'Öğrenci davet et');
      invite.href = './davet.html';
      invite.style.cssText = 'color:#4f46e5;font-weight:700';
      body.appendChild(invite);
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
              say('Silinemedi. ' + message(error), true);
            }
          });
          item.appendChild(text);
          item.appendChild(remove);
          list.appendChild(item);
        });
      } catch (error) {
        if (current === request) say(message(error), true);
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
      submit.disabled = true;
      say('Kaydediliyor...');
      try {
        unwrap(await ctx.sb.from('study_tasks').insert({
          tenant_id: tenant,
          student_id: selected,
          title: text,
          task_type: type.value,
          due_date: due.value || null,
          meta: meta.value.trim()
        }));
        title.value = '';
        meta.value = '';
        say('Görev kaydedildi.');
        await loadTasks();
      } catch (error) {
        say('Kaydedilemedi. ' + message(error), true);
      } finally {
        submit.disabled = false;
      }
    });
    await loadTasks();
  }

  var loading = false;
  async function load() {
    if (loading) return;
    loading = true;
    try {
      await (mode === 'coach' ? showCoach() : showStudent());
    } catch (error) {
      body.textContent = '';
      note(body, message(error), !error.own);
    } finally {
      loading = false;
    }
  }

  root.querySelector('[data-tasks-refresh]').addEventListener('click', load);
  load();
})();
