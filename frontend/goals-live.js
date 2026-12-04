// Koçun gerçek Hedefler ve Kaynaklar takibi (public.student_goals, public.student_resources).
// Yetki sunucuda RLS ile sınanır, buradaki kontroller yalnızca arayüz içindir.
(function () {
  'use strict';

  var root = document.getElementById('liveGoals');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;

  function percent(done, total) {
    var value = Number(total) > 0 ? Math.round(Number(done) * 100 / Number(total)) : 0;
    return Math.max(0, Math.min(100, value));
  }

  function bar(value) {
    var track = el('div');
    track.style.cssText = 'background:#e2e8f0;border-radius:999px;height:8px;margin-top:4px';
    var fill = el('div');
    fill.style.cssText = 'background:#4f46e5;border-radius:999px;height:8px;width:' + value + '%';
    track.appendChild(fill);
    return track;
  }

  async function show() {
    var ctx = await live.coachContext('hedefler ve kaynaklar');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }

    var picker = el('div', '', 'lt-form');
    var who = field(picker, 'Öğrenci', el('select'));
    ctx.students.forEach(function (s) {
      var o = el('option', s.full_name);
      o.value = s.id;
      who.appendChild(o);
    });
    body.appendChild(picker);
    var status = note(body, '');
    status.setAttribute('role', 'status');
    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    var goalsBox = el('div');
    var resBox = el('div');
    body.appendChild(goalsBox);
    body.appendChild(resBox);
    var goals = [];
    var resources = [];
    var request = 0;

    // Bir satırı güncelleyen ortak yardımcı; tenant süzgeci her zaman eklenir.
    async function patch(table, id, values, columns) {
      var rows = unwrap(await ctx.sb.from(table)
        .update(Object.assign({ updated_at: new Date().toISOString() }, values))
        .eq('id', id).eq('tenant_id', ctx.tenant).select(columns));
      if (!rows.length) throw live.own('Kayıt güncellenemedi. Sayfayı yenileyip tekrar deneyin.');
      return rows[0];
    }
    async function remove(table, id) {
      var rows = unwrap(await ctx.sb.from(table).delete().eq('id', id).eq('tenant_id', ctx.tenant).select('id'));
      if (!rows.length) throw live.own('Kayıt bulunamadı.');
    }

    var GOAL_COLS = 'id,title,exam_code,current_value,target_value,due_date';
    var RES_COLS = 'id,title,total_units,done_units';

    function renderGoals() {
      goalsBox.textContent = '';
      goalsBox.appendChild(el('h4', 'Hedefler', 'lt-title'));
      var form = el('form', '', 'lt-form');
      var title = field(form, 'Hedef', el('input'));
      title.name = 'goal-title';
      title.maxLength = 160;
      title.required = true;
      var current = field(form, 'Şu an', el('input'));
      current.name = 'goal-current';
      current.type = 'number';
      current.min = '0';
      current.step = 'any';
      current.value = '0';
      var target = field(form, 'Hedef değer', el('input'));
      target.name = 'goal-target';
      target.type = 'number';
      target.min = '0.01';
      target.step = 'any';
      target.required = true;
      var add = el('button', 'Hedef ekle', 'lt-primary');
      add.type = 'submit';
      form.appendChild(add);
      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        var name = title.value.trim();
        var now = Number(current.value || 0);
        var goal = Number(target.value);
        if (!name) { say('Hedef adı boş olamaz.', true); return; }
        if (!(goal > 0) || !(now >= 0)) { say('Değerler sıfırdan büyük (şu an: sıfır veya büyük) olmalı.', true); return; }
        add.disabled = true;
        say('Kaydediliyor...');
        try {
          var rows = unwrap(await ctx.sb.from('student_goals').insert({
            tenant_id: ctx.tenant, student_id: who.value, title: name, current_value: now, target_value: goal
          }).select(GOAL_COLS));
          goals.push(rows[0]);
          say('Hedef eklendi.');
          renderGoals();
        } catch (error) {
          say('Kaydedilemedi. ' + message(error, 'hedef'), true);
          add.disabled = false;
        }
      });
      goalsBox.appendChild(form);

      var ul = el('ul');
      if (!goals.length) ul.appendChild(el('li', 'Bu öğrenci için hedef yok.'));
      goals.forEach(function (g) {
        var li = el('li');
        var info = el('div');
        info.appendChild(el('div', g.title, 'lt-title'));
        var pct = percent(g.current_value, g.target_value);
        info.appendChild(el('div', 'Şu an ' + g.current_value + ' → hedef ' + g.target_value + ' (%' + pct + ')', 'lt-muted'));
        info.appendChild(bar(pct));
        var input = el('input');
        input.type = 'number';
        input.min = '0';
        input.step = 'any';
        input.value = g.current_value;
        input.setAttribute('aria-label', 'Şu anki değer: ' + g.title);
        var save = el('button', 'Güncelle');
        save.type = 'button';
        save.addEventListener('click', async function () {
          var value = Number(input.value);
          if (!(value >= 0)) { say('Değer sıfır veya büyük olmalı.', true); return; }
          save.disabled = true;
          try {
            var row = await patch('student_goals', g.id, { current_value: value }, GOAL_COLS);
            Object.assign(g, row);
            say('Güncellendi.');
            renderGoals();
          } catch (error) {
            save.disabled = false;
            say('Güncellenemedi. ' + message(error, 'hedef'), true);
          }
        });
        var del = el('button', 'Sil');
        del.type = 'button';
        del.setAttribute('aria-label', 'Sil: ' + g.title);
        del.addEventListener('click', async function () {
          if (!window.confirm('"' + g.title + '" hedefi silinsin mi?')) return;
          del.disabled = true;
          try {
            await remove('student_goals', g.id);
            goals = goals.filter(function (x) { return x.id !== g.id; });
            say('Hedef silindi.');
            renderGoals();
          } catch (error) {
            del.disabled = false;
            say('Silinemedi. ' + message(error, 'hedef'), true);
          }
        });
        li.appendChild(info);
        li.appendChild(input);
        li.appendChild(save);
        li.appendChild(del);
        ul.appendChild(li);
      });
      goalsBox.appendChild(ul);
    }

    function renderResources() {
      resBox.textContent = '';
      resBox.appendChild(el('h4', 'Kaynaklar (kitap / test)', 'lt-title'));
      var form = el('form', '', 'lt-form');
      var title = field(form, 'Kaynak', el('input'));
      title.name = 'res-title';
      title.maxLength = 160;
      title.required = true;
      var total = field(form, 'Toplam sayfa / test', el('input'));
      total.name = 'res-total';
      total.type = 'number';
      total.min = '1';
      total.max = '5000';
      total.step = '1';
      total.required = true;
      var add = el('button', 'Kaynak ekle', 'lt-primary');
      add.type = 'submit';
      form.appendChild(add);
      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        var name = title.value.trim();
        var count = Number(total.value);
        if (!name) { say('Kaynak adı boş olamaz.', true); return; }
        if (!Number.isInteger(count) || count < 1 || count > 5000) { say('Toplam 1 ile 5000 arasında tam sayı olmalı.', true); return; }
        add.disabled = true;
        say('Kaydediliyor...');
        try {
          var rows = unwrap(await ctx.sb.from('student_resources').insert({
            tenant_id: ctx.tenant, student_id: who.value, title: name, total_units: count
          }).select(RES_COLS));
          resources.push(rows[0]);
          say('Kaynak eklendi.');
          renderResources();
        } catch (error) {
          say('Kaydedilemedi. ' + message(error, 'kaynak'), true);
          add.disabled = false;
        }
      });
      resBox.appendChild(form);

      var ul = el('ul');
      if (!resources.length) ul.appendChild(el('li', 'Bu öğrenci için kaynak yok.'));
      resources.forEach(function (r) {
        var li = el('li');
        var info = el('div');
        info.appendChild(el('div', r.title, 'lt-title'));
        var pct = percent(r.done_units, r.total_units);
        info.appendChild(el('div', r.done_units + ' / ' + r.total_units + ' tamamlandı (%' + pct + ')', 'lt-muted'));
        info.appendChild(bar(pct));
        var input = el('input');
        input.type = 'number';
        input.min = '0';
        input.max = String(r.total_units);
        input.step = '1';
        input.value = r.done_units;
        input.setAttribute('aria-label', 'Tamamlanan: ' + r.title);
        var save = el('button', 'Güncelle');
        save.type = 'button';
        save.addEventListener('click', async function () {
          var value = Number(input.value);
          if (!Number.isInteger(value) || value < 0 || value > r.total_units) {
            say('Tamamlanan, 0 ile ' + r.total_units + ' arasında tam sayı olmalı.', true);
            return;
          }
          save.disabled = true;
          try {
            var row = await patch('student_resources', r.id, { done_units: value }, RES_COLS);
            Object.assign(r, row);
            say('Güncellendi.');
            renderResources();
          } catch (error) {
            save.disabled = false;
            say('Güncellenemedi. ' + message(error, 'kaynak'), true);
          }
        });
        var del = el('button', 'Sil');
        del.type = 'button';
        del.setAttribute('aria-label', 'Sil: ' + r.title);
        del.addEventListener('click', async function () {
          if (!window.confirm('"' + r.title + '" kaynağı silinsin mi?')) return;
          del.disabled = true;
          try {
            await remove('student_resources', r.id);
            resources = resources.filter(function (x) { return x.id !== r.id; });
            say('Kaynak silindi.');
            renderResources();
          } catch (error) {
            del.disabled = false;
            say('Silinemedi. ' + message(error, 'kaynak'), true);
          }
        });
        li.appendChild(info);
        li.appendChild(input);
        li.appendChild(save);
        li.appendChild(del);
        ul.appendChild(li);
      });
      resBox.appendChild(ul);
    }

    async function load() {
      var current = ++request;
      say('Yükleniyor...');
      var g = unwrap(await ctx.sb.from('student_goals').select(GOAL_COLS)
        .eq('tenant_id', ctx.tenant).eq('student_id', who.value).order('created_at').limit(200));
      var r = unwrap(await ctx.sb.from('student_resources').select(RES_COLS)
        .eq('tenant_id', ctx.tenant).eq('student_id', who.value).order('created_at').limit(200));
      if (current !== request) return;
      goals = g;
      resources = r;
      say('');
      renderGoals();
      renderResources();
    }

    who.addEventListener('change', function () {
      load().catch(function (error) { say('Yüklenemedi. ' + message(error, 'hedef'), true); });
    });
    await load();
  }

  live.start(root, body, show, 'hedef');
})();
