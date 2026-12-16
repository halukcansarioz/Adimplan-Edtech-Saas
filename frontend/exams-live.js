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

  // Hedef net: veritabanı (student_exam_targets) varsa orada, yoksa bu cihazda saklanır.
  var targets = {};
  var targetCtx = null;
  function targetKey(type) { return 'adimplan_target_net_' + type; }
  function readTarget(type) {
    if (targets[type] > 0) return Number(targets[type]);
    if (mode !== 'student') return null;
    try {
      var v = Number(localStorage.getItem(targetKey(type)));
      return v > 0 ? v : null;
    } catch (e) { return null; }
  }
  function saveLocal(type, value) {
    try {
      if (value > 0) localStorage.setItem(targetKey(type), String(value));
      else localStorage.removeItem(targetKey(type));
    } catch (e) { /* depolama kapalıysa hedef kaydedilmez */ }
  }
  async function loadTargets(sb, studentId) {
    targets = {};
    try {
      unwrap(await sb.from('student_exam_targets').select('exam_type,target_net').eq('student_id', studentId))
        .forEach(function (r) { targets[r.exam_type] = Number(r.target_net); });
      return true;
    } catch (e) { return false; }
  }
  async function saveTarget(type, value) {
    if (targetCtx) {
      try {
        if (value > 0) {
          unwrap(await targetCtx.sb.from('student_exam_targets').upsert({
            tenant_id: targetCtx.tenant, student_id: targetCtx.studentId, exam_type: type,
            target_net: value, updated_at: new Date().toISOString()
          }, { onConflict: 'tenant_id,student_id,exam_type' }).select('exam_type'));
          targets[type] = value;
        } else {
          unwrap(await targetCtx.sb.from('student_exam_targets').delete()
            .eq('student_id', targetCtx.studentId).eq('exam_type', type).select('exam_type'));
          delete targets[type];
        }
        return;
      } catch (e) { /* tablo yoksa ya da yazılamazsa cihazda saklanır */ }
    }
    saveLocal(type, value);
  }

  function targetBox(type, latestNet, redraw) {
    var box = el('div', null, 'exam-target');
    box.style.cssText = 'border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;margin:8px 0';
    var target = readTarget(type);
    var line = el('div', '', 'lt-title');
    var gap = target === null ? null : Math.round((target - Number(latestNet)) * 100) / 100;
    if (target === null) line.textContent = '🎯 Hedef netin yok. Bir hedef koy, farkı burada gör.';
    else if (gap <= 0) line.textContent = '🎯 Hedef ' + formatNet(target) + ' net · Hedefe ulaştın! (+' + formatNet(-gap) + ')';
    else line.textContent = '🎯 Hedef ' + formatNet(target) + ' net · Hedefe ' + formatNet(gap) + ' net kaldı';
    box.appendChild(line);
    if (target !== null) {
      var bar = el('div');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      var percent = Math.max(0, Math.min(100, Math.round(Number(latestNet) * 100 / target)));
      bar.setAttribute('aria-valuenow', String(percent));
      bar.setAttribute('aria-label', 'Hedefe ilerleme');
      bar.style.cssText = 'height:8px;border-radius:6px;background:#e2e8f0;margin:6px 0;overflow:hidden';
      var fill = el('div');
      fill.style.cssText = 'height:100%;background:#4f46e5;width:' + percent + '%';
      bar.appendChild(fill);
      box.appendChild(bar);
    }
    var form = el('form');
    form.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center';
    var label = el('label', 'Hedef net (' + type + ')', 'lt-muted');
    var input = el('input');
    input.type = 'number';
    input.min = '0';
    input.step = '0.25';
    input.name = 'targetNet';
    input.inputMode = 'decimal';
    input.style.cssText = 'width:96px;min-width:0';
    if (target !== null) input.value = String(target);
    label.appendChild(input);
    var save = el('button', 'Kaydet');
    save.type = 'submit';
    form.appendChild(label);
    form.appendChild(save);
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      await saveTarget(type, Number(String(input.value).replace(',', '.')));
      redraw();
    });
    box.appendChild(form);
    return box;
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
      if (mode === 'student') content.appendChild(targetBox(select.value, latest.total_net, draw));
      else if (readTarget(select.value) !== null) {
        var goal = readTarget(select.value);
        var left = Math.round((goal - Number(latest.total_net)) * 100) / 100;
        note(content, '🎯 Öğrencinin hedefi: ' + formatNet(goal) + ' net · ' + (left <= 0 ? 'hedefe ulaştı' : 'hedefe ' + formatNet(left) + ' net kaldı'));
      }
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
    targetCtx = null;
    try {
      var mine = unwrap(await ctx.sb.from('students').select('id,tenant_id').eq('user_id', ctx.userId));
      if (mine.length && await loadTargets(ctx.sb, mine[0].id)) targetCtx = { sb: ctx.sb, tenant: mine[0].tenant_id, studentId: mine[0].id };
    } catch (e) { targetCtx = null; }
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
        targetCtx = null;
        await loadTargets(ctx.sb, selected);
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
