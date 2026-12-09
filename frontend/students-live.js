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
    var COLS = 'id,user_id,full_name,goal,archived_at';
    var students = unwrap(await ctx.sb.from('students').select(COLS)
      .eq('tenant_id', ctx.tenant).order('full_name').limit(1000));
    var showArchived = false;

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

    var toggleLabel = el('label', '', 'lt-inline');
    var toggle = el('input');
    toggle.type = 'checkbox';
    toggle.name = 'show-archived';
    toggleLabel.appendChild(toggle);
    toggleLabel.appendChild(document.createTextNode(' Arşivdekileri göster'));
    toggle.addEventListener('change', function () { showArchived = toggle.checked; render(); });
    body.insertBefore(toggleLabel, list);

    async function setArchived(student, archived) {
      var stamp = new Date().toISOString();
      try {
        var rows = unwrap(await ctx.sb.from('students')
          .update({ archived_at: archived ? stamp : null, updated_at: stamp })
          .eq('id', student.id).eq('tenant_id', ctx.tenant).select(COLS));
        if (!rows.length) throw live.own('Kayıt güncellenemedi. Sayfayı yenileyip tekrar deneyin.');
        student.archived_at = rows[0].archived_at;
        say(archived ? 'Öğrenci arşive alındı; diğer bölümlerdeki seçim listelerinden çıkar.' : 'Öğrenci arşivden çıkarıldı.');
        render();
      } catch (error) {
        say('Güncellenemedi. ' + message(error, 'öğrenci'), true);
      }
    }

    async function removeForever(student) {
      try {
        var rows = unwrap(await ctx.sb.from('students').delete()
          .eq('id', student.id).eq('tenant_id', ctx.tenant).select('id'));
        if (!rows.length) throw live.own('Kayıt silinemedi. Sayfayı yenileyip tekrar deneyin.');
        students = students.filter(function (s) { return s.id !== student.id; });
        say('Öğrenci ve bağlı tüm kayıtları kalıcı olarak silindi.');
        render();
      } catch (error) {
        say('Silinemedi. ' + (String(error && error.message).indexOf('student_not_archived') > -1
          ? 'Önce öğrenciyi arşivleyin.' : message(error, 'öğrenci')), true);
      }
    }

    function confirmForever(item, student) {
      item.textContent = '';
      var box = el('div', '');
      box.style.flex = '1 1 100%';
      box.appendChild(el('div', '"' + student.full_name + '" kalıcı olarak silinsin mi?', 'lt-title'));
      box.appendChild(el('p', 'Öğrencinin görevleri, denemeleri, hedefleri, notları ve tüm kayıtları geri alınamaz şekilde silinir. Onaylamak için öğrencinin adını aynen yazın.', 'lt-muted'));
      var typed = el('input');
      typed.type = 'text';
      typed.setAttribute('aria-label', 'Silmeyi onaylamak için öğrencinin adı');
      typed.autocomplete = 'off';
      var go = el('button', 'Kalıcı sil', 'lt-danger');
      go.type = 'button';
      go.disabled = true;
      var cancel = el('button', 'Vazgeç');
      cancel.type = 'button';
      typed.addEventListener('input', function () {
        go.disabled = typed.value.trim() !== student.full_name.trim();
      });
      go.addEventListener('click', function () { go.disabled = true; removeForever(student); });
      cancel.addEventListener('click', render);
      var row = el('div', '', 'lt-form');
      row.appendChild(typed);
      row.appendChild(go);
      row.appendChild(cancel);
      box.appendChild(row);
      item.appendChild(box);
      typed.focus();
    }

    function render() {
      var active = students.filter(function (s) { return !s.archived_at; });
      var archivedCount = students.length - active.length;
      summary.textContent = active.length
        ? active.length + ' öğrenci' + (archivedCount ? ' (+' + archivedCount + ' arşivde)' : '') +
          '. Hesabı olmayan öğrenciye görev verebilirsiniz; öğrenci kendi panelini görmek için davet bağlantısıyla hesap açmalıdır.'
        : (archivedCount ? 'Aktif öğrenci yok (' + archivedCount + ' arşivde).' : 'Henüz öğrenci eklemediniz. İlk adım: ad yazıp "Öğrenci ekle" düğmesine basın.');
      list.textContent = '';
      students.filter(function (s) { return showArchived || !s.archived_at; }).forEach(function (student) {
        var item = el('li');
        var info = el('div');
        info.appendChild(el('div', student.full_name + (student.archived_at ? ' (arşivde)' : ''), 'lt-title'));
        var meta = [];
        if (student.goal) meta.push('Hedef: ' + student.goal);
        meta.push(student.user_id ? 'Hesabı bağlı' : 'Hesabı yok');
        info.appendChild(el('div', meta.join(' · '), 'lt-muted'));
        var edit = el('button', 'Düzenle');
        edit.type = 'button';
        edit.addEventListener('click', function () { editRow(item, student); });
        var archive = el('button', student.archived_at ? 'Arşivden çıkar' : 'Arşivle');
        archive.type = 'button';
        archive.addEventListener('click', function () {
          if (!student.archived_at && !window.confirm('"' + student.full_name + '" arşive alınsın mı? Kayıtları silinmez.')) return;
          setArchived(student, !student.archived_at);
        });
        item.appendChild(info);
        item.appendChild(edit);
        item.appendChild(archive);
        if (student.archived_at) {
          var forever = el('button', 'Kalıcı sil', 'lt-danger');
          forever.type = 'button';
          forever.addEventListener('click', function () { confirmForever(item, student); });
          item.appendChild(forever);
        }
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
            .eq('id', student.id).eq('tenant_id', ctx.tenant).select(COLS));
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
          .select(COLS));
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
