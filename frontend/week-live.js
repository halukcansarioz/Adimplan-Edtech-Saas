// Koçun gerçek Haftalık/Günlük Program görünümü: seçili öğrencinin görevleri (public.study_tasks)
// son güne göre 7 günlük bir hafta içinde gösterilir; güne tıklayınca gün ayrıntısı açılır ve
// o güne hızlı görev eklenir. Yetki sunucuda RLS ile sınanır, buradaki kontroller yalnızca arayüz içindir.
(function () {
  'use strict';

  var root = document.getElementById('liveWeek');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;
  var DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  var COLUMNS = 'id,student_id,title,task_type,meta,due_date,status';

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(date) { return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
  function parse(day) {
    var p = day.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(day, n) {
    var d = parse(day);
    d.setDate(d.getDate() + n);
    return iso(d);
  }
  function monday(day) {
    var d = parse(day);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return iso(d);
  }

  async function show() {
    var ctx = await live.coachContext('haftalık program');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }

    var weekStart = monday(live.today());
    var selectedDay = live.today();
    var tasks = [];
    var request = 0;

    var picker = el('div', '', 'lt-form');
    var who = field(picker, 'Öğrenci', el('select'));
    ctx.students.forEach(function (s) {
      var o = el('option', s.full_name + (s.user_id ? '' : ' (hesabı yok)'));
      o.value = s.id;
      who.appendChild(o);
    });
    body.appendChild(picker);

    var nav = el('div', '', 'lt-form');
    var prev = el('button', '‹ Önceki hafta');
    prev.type = 'button';
    var label = el('strong', '');
    label.setAttribute('data-week-label', '');
    var next = el('button', 'Sonraki hafta ›');
    next.type = 'button';
    var thisWeek = el('button', 'Bu hafta');
    thisWeek.type = 'button';
    [prev, label, next, thisWeek].forEach(function (n) { nav.appendChild(n); });
    body.appendChild(nav);

    var grid = el('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin:8px 0';
    body.appendChild(grid);
    var detail = el('div');
    body.appendChild(detail);
    var status = note(body, '');
    status.setAttribute('role', 'status');

    function say(text, isError) {
      status.textContent = text;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    function dayTasks(day) {
      return tasks.filter(function (t) { return t.due_date === day; });
    }

    function render() {
      label.textContent = live.trDate(weekStart) + ' – ' + live.trDate(addDays(weekStart, 6));
      grid.textContent = '';
      DAYS.forEach(function (name, i) {
        var day = addDays(weekStart, i);
        var list = dayTasks(day);
        var done = list.filter(function (t) { return t.status === 'completed'; }).length;
        var cell = el('button', '');
        cell.type = 'button';
        cell.setAttribute('data-day', day);
        cell.setAttribute('aria-pressed', day === selectedDay ? 'true' : 'false');
        cell.style.cssText = 'text-align:left;padding:8px;border:1px solid ' +
          (day === selectedDay ? '#4f46e5' : '#cbd5e1') + ';border-radius:8px;background:' +
          (day === live.today() ? '#eef2ff' : 'transparent') + ';color:inherit';
        cell.appendChild(el('div', name + ' ' + live.trDate(day).slice(0, 5), 'lt-title'));
        cell.appendChild(el('div', list.length ? done + '/' + list.length + ' tamam' : 'Görev yok', 'lt-muted'));
        cell.addEventListener('click', function () { selectedDay = day; render(); });
        grid.appendChild(cell);
      });
      renderDetail();
    }

    function renderDetail() {
      detail.textContent = '';
      detail.appendChild(el('div', 'Gün ayrıntısı: ' + live.trDate(selectedDay), 'lt-title'));
      var list = dayTasks(selectedDay);
      var ul = el('ul');
      if (!list.length) ul.appendChild(el('li', 'Bu güne görev verilmemiş.'));
      list.forEach(function (t) {
        var li = el('li', (t.status === 'completed' ? '✓ ' : '') + t.title + ' · ' + t.task_type +
          (t.meta ? ' · ' + t.meta : ''), t.status === 'completed' ? 'lt-done' : '');
        ul.appendChild(li);
      });
      detail.appendChild(ul);

      var form = el('form', '', 'lt-form');
      var title = field(form, 'Bu güne hızlı görev', el('input'));
      title.name = 'quick';
      title.maxLength = 200;
      title.required = true;
      var add = el('button', 'Ekle', 'lt-primary');
      add.type = 'submit';
      form.appendChild(add);
      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        var text = title.value.trim();
        if (!text) { say('Görev metni boş olamaz.', true); return; }
        add.disabled = true;
        say('Kaydediliyor...');
        try {
          var rows = unwrap(await ctx.sb.from('study_tasks').insert({
            tenant_id: ctx.tenant, student_id: who.value, title: text, task_type: 'Konu',
            due_date: selectedDay, meta: ''
          }).select(COLUMNS));
          tasks.push(rows[0]);
          say('Görev eklendi.');
          render();
        } catch (error) {
          say('Kaydedilemedi. ' + message(error, 'görev'), true);
          add.disabled = false;
        }
      });
      detail.appendChild(form);
    }

    async function load() {
      var current = ++request;
      say('Yükleniyor...');
      var rows = unwrap(await ctx.sb.from('study_tasks').select(COLUMNS)
        .eq('tenant_id', ctx.tenant).eq('student_id', who.value)
        .gte('due_date', weekStart).lte('due_date', addDays(weekStart, 6)).limit(500));
      if (current !== request) return;
      tasks = rows;
      say('');
      render();
    }

    function reload() {
      load().catch(function (error) { say('Yüklenemedi. ' + message(error, 'görev'), true); });
    }

    who.addEventListener('change', reload);
    prev.addEventListener('click', function () {
      weekStart = addDays(weekStart, -7); selectedDay = weekStart; reload();
    });
    next.addEventListener('click', function () {
      weekStart = addDays(weekStart, 7); selectedDay = weekStart; reload();
    });
    thisWeek.addEventListener('click', function () {
      weekStart = monday(live.today()); selectedDay = live.today(); reload();
    });

    await load();
  }

  live.start(root, body, show, 'haftalık program');
})();
