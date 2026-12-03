// Koçun gerçek öğrenci listesi (public.students). Ekleme ve düzenleme; yetki sunucuda
// RLS ile sınanır, buradaki kontroller yalnızca arayüz içindir.
(function () {
  'use strict';

  var root = document.getElementById('liveStudents');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;

  function validName(value) {
    var text = String(value || '').trim();
    return text.length >= 2 && text.length <= 120 ? text : '';
  }

  async function show() {
    var ctx = await live.coachContext('öğrenci listesi');
    body.textContent = '';
    var students = ctx.students.slice();

    var form = el('form', '', 'lt-form');
    var name = field(form, 'Ad Soyad', el('input'));
    name.name = 'name';
    name.required = true;
    name.maxLength = 120;
    var goal = field(form, 'Hedef (isteğe bağlı)', el('input'));
    goal.name = 'goal';
    goal.maxLength = 200;
    var submit = el('button', 'Öğrenci ekle', 'lt-primary');
    submit.type = 'submit';
    form.appendChild(submit);
    body.appendChild(form);

    var summary = note(body, '');
    var status = note(body, '');
    status.setAttribute('role', 'status');
    var list = el('ul');
    body.appendChild(list);

    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    function render() {
      summary.textContent = students.length
        ? students.length + ' öğrenci. Hesabı olmayan öğrenciye görev verebilirsiniz; öğrenci kendi panelini görmek için davet bağlantısıyla hesap açmalıdır.'
        : 'Henüz öğrenci eklemediniz.';
      list.textContent = '';
      students.forEach(function (student) {
        var item = el('li');
        var info = el('div');
        info.appendChild(el('div', student.full_name, 'lt-title'));
        var meta = [];
        if (student.goal) meta.push('Hedef: ' + student.goal);
        meta.push(student.user_id ? 'Hesabı bağlı' : 'Hesabı yok');
        info.appendChild(el('div', meta.join(' · '), 'lt-muted'));
        var edit = el('button', 'Düzenle');
        edit.type = 'button';
        edit.addEventListener('click', function () { editRow(item, student); });
        item.appendChild(info);
        item.appendChild(edit);
        list.appendChild(item);
      });
    }

    function editRow(item, student) {
      item.textContent = '';
      var rowForm = el('form', '', 'lt-form');
      rowForm.style.margin = '0';
      rowForm.style.flex = '1';
      var n = field(rowForm, 'Ad Soyad', el('input'));
      n.value = student.full_name;
      n.maxLength = 120;
      n.required = true;
      var g = field(rowForm, 'Hedef', el('input'));
      g.value = student.goal || '';
      g.maxLength = 200;
      var save = el('button', 'Kaydet', 'lt-primary');
      save.type = 'submit';
      var cancel = el('button', 'Vazgeç');
      cancel.type = 'button';
      cancel.addEventListener('click', render);
      rowForm.appendChild(save);
      rowForm.appendChild(cancel);
      item.appendChild(rowForm);
      n.focus();
      rowForm.addEventListener('submit', async function (event) {
        event.preventDefault();
        var fullName = validName(n.value);
        if (!fullName) { say('Ad Soyad en az 2 harf olmalı.', true); return; }
        save.disabled = true;
        say('Kaydediliyor...');
        try {
          var rows = unwrap(await ctx.sb.from('students')
            .update({ full_name: fullName, goal: g.value.trim(), updated_at: new Date().toISOString() })
            .eq('id', student.id).eq('tenant_id', ctx.tenant).select('id,user_id,full_name,goal'));
          if (!rows.length) throw live.own('Kayıt güncellenemedi. Sayfayı yenileyip tekrar deneyin.');
          student.full_name = rows[0].full_name;
          student.goal = rows[0].goal;
          say('Kaydedildi.');
          students.sort(function (a, b) { return a.full_name.localeCompare(b.full_name, 'tr'); });
          render();
        } catch (error) {
          say('Kaydedilemedi. ' + message(error, 'öğrenci'), true);
          save.disabled = false;
        }
      });
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var fullName = validName(name.value);
      if (!fullName) { say('Ad Soyad en az 2 harf olmalı.', true); return; }
      submit.disabled = true;
      say('Kaydediliyor...');
      try {
        var rows = unwrap(await ctx.sb.from('students')
          .insert({ tenant_id: ctx.tenant, full_name: fullName, goal: goal.value.trim() })
          .select('id,user_id,full_name,goal'));
        students.push(rows[0]);
        students.sort(function (a, b) { return a.full_name.localeCompare(b.full_name, 'tr'); });
        name.value = '';
        goal.value = '';
        say('Öğrenci eklendi.');
        render();
      } catch (error) {
        say('Kaydedilemedi. ' + message(error, 'öğrenci'), true);
      } finally {
        submit.disabled = false;
      }
    });

    render();
  }

  live.start(root, body, show, 'öğrenci');
})();
