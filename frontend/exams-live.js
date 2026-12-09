// Gerçek deneme netleri (public.exam_attempts). Koç panelinde giriş ve silme,
// öğrenci panelinde yalnızca görme. Farklı sınav türleri ayrı grafikte gösterilir.
(function () {
  'use strict';

  var root = document.getElementById('liveExams');
  if (!root) return;
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, field = live.field, own = live.own, unwrap = live.unwrap;
  var mode = root.getAttribute('data-mode');
  var body = root.querySelector('[data-live-body]');
  var TYPES = ['TYT', 'AYT', 'LGS', 'Diğer'];
  var COLUMNS = 'id,student_id,exam_name,exam_type,exam_date,total_net,created_at';
  var SVG = 'http://www.w3.org/2000/svg';
  var selected = '';
  var chosenType = '';

  function say(node, text, isError) {
    node.textContent = text;
    node.className = 'lt-muted' + (isError ? ' lt-error' : '');
  }

  function formatNet(value) {
    return Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  }

  // En yeni üstte; aynı günde son girilen önce.
  function newestFirst(a, b) {
    return b.exam_date.localeCompare(a.exam_date) || String(b.created_at || '').localeCompare(String(a.created_at || ''));
  }

  async function fetchExams(sb, studentIds) {
    var rows = unwrap(await sb.from('exam_attempts').select(COLUMNS)
      .in('student_id', studentIds).order('exam_date', { ascending: false }).limit(200));
    return rows.sort(newestFirst);
  }

  function svg(name, attributes, text) {
    var node = document.createElementNS(SVG, name);
    Object.keys(attributes).forEach(function (key) { node.setAttribute(key, attributes[key]); });
    if (text) node.textContent = text;
    return node;
  }

  // Eskiden yeniye net çizgisi. Ölçek görünen en düşük ve en yüksek nete göre belirlenir.
  function chart(exams, type) {
    var points = exams.slice().reverse();
    var nets = points.map(function (e) { return Number(e.total_net); });
    var low = Math.min.apply(null, nets);
    var high = Math.max.apply(null, nets);
    var span = high - low || 1;
    var xy = nets.map(function (net, i) {
      var x = 20 + i * 280 / (nets.length - 1);
      var y = high === low ? 60 : 100 - (net - low) / span * 80;
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    var picture = svg('svg', {
      viewBox: '0 0 320 120', 'class': 'lt-chart', role: 'img',
      'aria-label': type + ' net grafiği: ilk ' + formatNet(nets[0]) + ', son ' + formatNet(nets[nets.length - 1])
    });
    picture.appendChild(svg('polyline', {
      points: xy.map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: '#4f46e5', 'stroke-width': '2.5'
    }));
    xy.forEach(function (p, i) {
      var dot = svg('circle', { cx: p[0], cy: p[1], r: '3.5', fill: '#4f46e5' });
      dot.appendChild(svg('title', {}, points[i].exam_name + ' (' + live.trDate(points[i].exam_date) + '): ' + formatNet(nets[i]) + ' net'));
      picture.appendChild(dot);
    });
    picture.appendChild(svg('text', { x: '2', y: '12', 'font-size': '9', fill: '#475569' }, 'En yüksek ' + formatNet(high)));
    picture.appendChild(svg('text', { x: '2', y: '117', 'font-size': '9', fill: '#475569' }, 'En düşük ' + formatNet(low)));
    return picture;
  }

  // Tür seçici, o türün grafiği ve listesi. onDelete verilirse her satırda "Sil" olur.
  function showExams(target, exams, emptyText, onDelete) {
    target.textContent = '';
    if (!exams.length) {
      note(target, emptyText);
      return;
    }
    var types = TYPES.filter(function (t) { return exams.some(function (e) { return e.exam_type === t; }); });
    var type = types.indexOf(chosenType) > -1 ? chosenType : exams[0].exam_type;
    var filter = el('label', 'Sınav türü', 'lt-filter');
    var select = el('select');
    select.name = 'filter';
    types.forEach(function (t) {
      var option = el('option', t);
      option.value = t;
      // Seçili olmayan türdeki yeni net de fark edilsin.
      if (exams.some(function (e) { return e.exam_type === t && live.isNew('exams', e.id); })) {
        option.textContent = t + ' (yeni)';
        option.setAttribute('data-new', '');
      }
      select.appendChild(option);
    });
    select.value = type;
    filter.appendChild(select);
    filter.style.maxWidth = '220px';
    target.appendChild(filter);
    var content = el('div');
    target.appendChild(content);

    function draw() {
      content.textContent = '';
      var shown = exams.filter(function (e) { return e.exam_type === select.value; });
      var latest = shown[0];
      var summary = shown.length + ' deneme · Son net: ' + formatNet(latest.total_net);
      if (shown.length > 1) {
        var change = Number(latest.total_net) - Number(shown[1].total_net);
        summary += ' (önceki denemeye göre ' + (change > 0 ? '+' : '') + formatNet(change) + ')';
      }
      note(content, summary);
      if (shown.length > 1) content.appendChild(chart(shown, select.value));
      var list = el('ul');
      shown.forEach(function (exam) {
        var item = el('li');
        var text = el('div');
        var heading = el('div', exam.exam_name + ': ' + formatNet(exam.total_net) + ' net', 'lt-title');
        if (live.isNew('exams', exam.id)) live.newBadge(heading, exam.id);
        text.appendChild(heading);
        var info = el('div', exam.exam_type + ' · ' + live.trDate(exam.exam_date), 'lt-muted');
        info.style.margin = '2px 0 0';
        text.appendChild(info);
        item.appendChild(text);
        if (onDelete) {
          var remove = el('button', 'Sil');
          remove.type = 'button';
          remove.setAttribute('aria-label', 'Sil: ' + exam.exam_name);
          remove.addEventListener('click', function () { onDelete(exam, remove); });
          item.appendChild(remove);
        }
        list.appendChild(item);
      });
      content.appendChild(list);
    }

    select.addEventListener('change', function () {
      chosenType = select.value;
      draw();
    });
    draw();
  }

  async function showStudent() {
    var ctx = await live.connect('gerçek deneme netleri');
    var records = await live.ownRecordIds(ctx);
    var exams = records.length ? await fetchExams(ctx.sb, records) : [];
    body.textContent = '';
    if (!records.length) {
      note(body, 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.');
      return;
    }
    var area = el('div');
    body.appendChild(area);
    live.notify(ctx.userId, 'exams', exams.map(function (e) { return e.id; }));
    showExams(area, exams, 'Koçunuz henüz deneme neti girmedi.', null, function (exam, button) { addReviewTask(ctx, exam, button); });
  }

  // Hızlı giriş: son denemenin adı sayıyla bitiyorsa bir sonraki adı önerir ("TYT Deneme 5" -> "TYT Deneme 6").
  function suggestName(exams) {
    if (!exams.length) return '';
    var match = /^(.*?)(\d+)\s*$/.exec(String(exams[0].exam_name || '').trim());
    if (!match) return '';
    return (match[1] + (Number(match[2]) + 1)).slice(0, 120);
  }

  async function showCoach() {
    var ctx = await live.coachContext('gerçek deneme netleri');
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
    var name = field(form, 'Deneme adı', el('input'));
    name.name = 'name';
    name.required = true;
    name.maxLength = 120;
    var nameTouched = false;
    name.addEventListener('input', function () { nameTouched = true; });
    var type = field(form, 'Tür', el('select'));
    type.name = 'type';
    TYPES.forEach(function (t) { type.appendChild(el('option', t)); });
    var day = field(form, 'Tarih', el('input'));
    day.name = 'date';
    day.type = 'date';
    day.required = true;
    day.value = live.today();
    day.min = '2000-01-01';
    day.max = '2100-12-31';
    var net = field(form, 'Toplam net', el('input'));
    net.name = 'net';
    net.type = 'number';
    net.required = true;
    net.step = '0.01';
    net.min = '-100';
    net.max = '200';
    var submit = el('button', 'Neti kaydet', 'lt-primary');
    submit.type = 'submit';
    form.appendChild(submit);
    body.appendChild(form);

    var status = note(body, '');
    status.setAttribute('role', 'status');
    var area = el('div');
    body.appendChild(area);
    var request = 0;

    async function remove(exam, button) {
      if (!window.confirm('"' + exam.exam_name + '" denemesi silinsin mi?')) return;
      button.disabled = true;
      try {
        var rows = unwrap(await ctx.sb.from('exam_attempts').delete().eq('id', exam.id).select('id'));
        if (!rows.length) throw own('Deneme bulunamadı.');
        say(status, 'Deneme silindi.');
        await loadExams();
      } catch (error) {
        button.disabled = false;
        say(status, 'Silinemedi. ' + live.message(error, 'deneme'), true);
      }
    }

    async function loadExams() {
      var current = ++request;
      area.textContent = '';
      try {
        var exams = await fetchExams(ctx.sb, [selected]);
        // Bu sırada başka öğrenci seçildiyse eski yanıt gösterilmez.
        if (current !== request) return;
        showExams(area, exams, 'Bu öğrenciye henüz deneme neti girilmedi.', remove, function (exam, button) { addReviewTask(ctx, exam, button); });
        if (!nameTouched && exams.length) {
          name.value = suggestName(exams);
          if (TYPES.indexOf(exams[0].exam_type) > -1) type.value = exams[0].exam_type;
        }
      } catch (error) {
        if (current === request) say(status, live.message(error, 'deneme'), true);
      }
    }

    who.addEventListener('change', function () {
      selected = who.value;
      chosenType = '';
      if (!nameTouched) name.value = '';
      say(status, '');
      loadExams();
    });
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var title = name.value.trim();
      var value = Number(net.value);
      if (!title) { say(status, 'Deneme adı boş olamaz.', true); return; }
      if (net.value === '' || !isFinite(value) || value < -100 || value > 200) {
        say(status, 'Net -100 ile 200 arasında bir sayı olmalıdır.', true);
        return;
      }
      submit.disabled = true;
      say(status, 'Kaydediliyor...');
      try {
        unwrap(await ctx.sb.from('exam_attempts').insert({
          tenant_id: ctx.tenant,
          student_id: selected,
          exam_name: title,
          exam_type: type.value,
          exam_date: day.value,
          total_net: Math.round(value * 100) / 100
        }));
        name.value = '';
        nameTouched = false;
        net.value = '';
        chosenType = type.value;
        say(status, 'Deneme kaydedildi.');
        await loadExams();
        net.focus();
      } catch (error) {
        say(status, 'Kaydedilemedi. ' + live.message(error, 'deneme'), true);
      } finally {
        submit.disabled = false;
      }
    });
    await loadExams();
  }

  live.start(root, body, function () { return mode === 'coach' ? showCoach() : showStudent(); }, 'deneme');
})();
