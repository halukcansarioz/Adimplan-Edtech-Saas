// Koçun gerçek Analiz ve Rapor kartı: seçili öğrencinin deneme netleri, görev tamamlama,
// konu, hedef ve kaynak ilerlemesi gerçek kayıtlardan hesaplanır. Salt okunur; yetki sunucuda
// RLS ile sınanır. Hesaplar yalnızca girilmiş verilere dayanır, tahmin üretilmez.
(function () {
  'use strict';

  var root = document.getElementById('liveAnalysis');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap, field = live.field, message = live.message;
  var SVG = 'http://www.w3.org/2000/svg';

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(date) { return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return iso(d);
  }
  function round(value) { return Math.round(value * 100) / 100; }
  function pct(done, total) { return total > 0 ? Math.round(done * 100 / total) : null; }

  // Saf hesap: deneme listesinden özet (tarihe göre artan sıralı döner).
  function examStats(exams) {
    var sorted = exams.slice().sort(function (a, b) {
      return String(a.exam_date).localeCompare(String(b.exam_date)) || String(a.created_at || '').localeCompare(String(b.created_at || ''));
    });
    var nets = sorted.map(function (e) { return Number(e.total_net); });
    var count = nets.length;
    var sum = nets.reduce(function (a, b) { return a + b; }, 0);
    var last = count ? nets[count - 1] : null;
    var prev = count > 1 ? nets[count - 2] : null;
    var recent = nets.slice(-3);
    var recentAvg = recent.length ? recent.reduce(function (a, b) { return a + b; }, 0) / recent.length : null;
    return {
      sorted: sorted,
      count: count,
      average: count ? round(sum / count) : null,
      best: count ? Math.max.apply(null, nets) : null,
      last: last,
      change: last !== null && prev !== null ? round(last - prev) : null,
      recentAverage: recentAvg === null ? null : round(recentAvg)
    };
  }

  function card(parent, title, value, sub) {
    var box = el('div');
    box.style.cssText = 'border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px';
    box.appendChild(el('div', title, 'lt-muted'));
    var strong = el('div', value, 'lt-title');
    strong.style.fontSize = '1.25rem';
    box.appendChild(strong);
    if (sub) box.appendChild(el('div', sub, 'lt-muted'));
    parent.appendChild(box);
    return box;
  }

  function trendChart(sorted) {
    var width = 320, height = 120, padX = 24, padY = 14;
    var nets = sorted.map(function (e) { return Number(e.total_net); });
    var min = Math.min.apply(null, nets), max = Math.max.apply(null, nets);
    var span = max - min || 1;
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Deneme net grafiği: ' + nets.map(function (n) { return n; }).join(', '));
    svg.style.cssText = 'width:100%;max-width:480px;height:auto';
    var points = nets.map(function (n, i) {
      var x = nets.length === 1 ? width / 2 : padX + i * (width - 2 * padX) / (nets.length - 1);
      var y = height - padY - (n - min) * (height - 2 * padY) / span;
      return [x, y];
    });
    var line = document.createElementNS(SVG, 'polyline');
    line.setAttribute('points', points.map(function (p) { return p.join(','); }).join(' '));
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', '#4f46e5');
    line.setAttribute('stroke-width', '2');
    svg.appendChild(line);
    points.forEach(function (p, i) {
      var dot = document.createElementNS(SVG, 'circle');
      dot.setAttribute('cx', p[0]);
      dot.setAttribute('cy', p[1]);
      dot.setAttribute('r', '3.5');
      dot.setAttribute('fill', '#4f46e5');
      var tip = document.createElementNS(SVG, 'title');
      tip.textContent = live.trDate(sorted[i].exam_date) + ' · ' + sorted[i].exam_name + ': ' + nets[i];
      dot.appendChild(tip);
      svg.appendChild(dot);
    });
    return svg;
  }

  async function show() {
    var ctx = await live.coachContext('analiz ve rapor');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }

    var picker = el('div', '', 'lt-form');
    var who = field(picker, 'Öğrenci', el('select'));
    ctx.students.forEach(function (s) {
      var o = el('option', s.full_name);
      o.value = s.id;
      who.appendChild(o);
    });
    picker.className += ' no-print';
    body.appendChild(picker);
    var status = note(body, '');
    status.setAttribute('role', 'status');
    var out = el('div');
    body.appendChild(out);
    var request = 0;

    async function fetchRows(table, columns, extra) {
      var q = ctx.sb.from(table).select(columns).eq('tenant_id', ctx.tenant).eq('student_id', who.value);
      if (extra) q = extra(q);
      return unwrap(await q.limit(1000));
    }

    function render(data) {
      out.textContent = '';
      var s = examStats(data.exams);

      out.appendChild(el('h4', 'Deneme Analitiği', 'lt-title'));
      if (!s.count) {
        out.appendChild(note(out, 'Bu öğrenci için henüz deneme neti girilmemiş. Netleri "Deneme Netleri" bölümünden girin.'));
      } else {
        var grid = el('div');
        grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:6px 0';
        card(grid, 'Deneme sayısı', String(s.count));
        card(grid, 'Ortalama net', String(s.average));
        card(grid, 'En yüksek net', String(s.best));
        card(grid, 'Son net', String(s.last),
          s.change === null ? '' : (s.change > 0 ? '+' : '') + s.change + ' önceki denemeye göre');
        if (s.count >= 3) card(grid, 'Son 3 ort.', String(s.recentAverage));
        out.appendChild(grid);
        out.appendChild(trendChart(s.sorted));
        var table = el('ul');
        s.sorted.slice(-10).reverse().forEach(function (e) {
          table.appendChild(el('li', live.trDate(e.exam_date) + ' · ' + e.exam_type + ' · ' + e.exam_name + ' · ' + e.total_net + ' net'));
        });
        out.appendChild(table);
        var types = {};
        s.sorted.forEach(function (e) { (types[e.exam_type] = types[e.exam_type] || []).push(e); });
        var typeKeys = Object.keys(types);
        if (typeKeys.length > 1) {
          out.appendChild(el('div', 'Sınav türüne göre ortalama (türler birbiriyle karşılaştırılmaz)', 'lt-muted'));
          var tl = el('ul');
          typeKeys.forEach(function (k) {
            tl.appendChild(el('li', k + ': ' + examStats(types[k]).average + ' (' + types[k].length + ' deneme)'));
          });
          out.appendChild(tl);
        }
      }

      out.appendChild(el('h4', 'Rapor Özeti', 'lt-title'));
      var tasks = data.tasks;
      var done = tasks.filter(function (t) { return t.status === 'completed'; }).length;
      var late = tasks.filter(function (t) { return t.status !== 'completed' && t.due_date && t.due_date < live.today(); }).length;
      var topicsDone = data.topics.filter(function (t) { return t.completed; }).length;
      var lines = [];
      lines.push('Son 30 gün görevleri: ' + (tasks.length ? done + '/' + tasks.length + ' tamamlandı (%' + pct(done, tasks.length) + ')' : 'görev verilmemiş') +
        (late ? ', ' + late + ' tanesi gecikmiş' : ''));
      lines.push('Konu takibi: ' + (data.topics.length ? topicsDone + '/' + data.topics.length + ' işaretli konu tamamlandı' : 'henüz işaretlenmiş konu yok'));
      lines.push('Hedefler: ' + (data.goals.length ? data.goals.map(function (g) {
        return g.title + ' %' + Math.min(100, pct(Number(g.current_value), Number(g.target_value)));
      }).join(', ') : 'hedef girilmemiş'));
      lines.push('Kaynaklar: ' + (data.resources.length ? data.resources.map(function (r) {
        return r.title + ' %' + pct(r.done_units, r.total_units);
      }).join(', ') : 'kaynak girilmemiş'));
      var extraQ = data.extra.reduce(function (a, r) { return a + Number(r.question_count); }, 0);
      var extraM = data.extra.reduce(function (a, r) { return a + Number(r.minutes); }, 0);
      lines.push('Son 30 gün ekstra çalışma (öğrencinin kendi kaydı): ' + (data.extra.length
        ? data.extra.length + ' kayıt, ' + extraQ + ' soru, ' + extraM + ' dakika' : 'kayıt yok'));
      var list = el('ul');
      lines.forEach(function (t) { list.appendChild(el('li', t)); });
      out.appendChild(list);

      // Koça kısa, veriye dayalı uyarılar (tahmin değil; yalnızca girilmiş kayıtlar).
      var alerts = [];
      if (tasks.length && pct(done, tasks.length) < 50) alerts.push('Son 30 günde görevlerin yarısından azı tamamlanmış.');
      if (late > 0) alerts.push(late + ' görevin son günü geçmiş.');
      if (s.change !== null && s.change < 0) alerts.push('Son deneme neti öncekinden ' + Math.abs(s.change) + ' düşük.');
      if (s.count && s.sorted[s.count - 1].exam_date < daysAgo(30)) alerts.push('Son deneme 30 günden eski.');
      out.appendChild(el('div', 'Dikkat edilecekler', 'lt-title'));
      var al = el('ul');
      if (!alerts.length) al.appendChild(el('li', 'Girilen kayıtlara göre uyarı yok.'));
      alerts.forEach(function (t) { al.appendChild(el('li', '⚠ ' + t)); });
      out.appendChild(al);

      var print = el('button', 'Raporu yazdır / PDF', 'no-print');
      print.type = 'button';
      print.addEventListener('click', function () { window.print(); });
      out.appendChild(print);
    }

    async function load() {
      var current = ++request;
      status.textContent = 'Yükleniyor...';
      status.className = 'lt-muted';
      var from = daysAgo(30);
      var results = await Promise.all([
        fetchRows('exam_attempts', 'id,exam_name,exam_type,exam_date,total_net,created_at'),
        fetchRows('study_tasks', 'id,status,due_date', function (q) { return q.gte('due_date', from); }),
        fetchRows('student_topic_progress', 'id,completed'),
        fetchRows('student_goals', 'id,title,current_value,target_value'),
        fetchRows('student_resources', 'id,title,total_units,done_units'),
        // Ekstra çalışma tablosu yoksa ya da okunamazsa rapor yine açılır.
        fetchRows('student_extra_work', 'id,question_count,minutes', function (q) { return q.gte('work_date', from); })
          .catch(function () { return []; })
      ]);
      if (current !== request) return;
      status.textContent = '';
      render({ exams: results[0], tasks: results[1], topics: results[2], goals: results[3], resources: results[4], extra: results[5] });
    }

    who.addEventListener('change', function () {
      load().catch(function (error) {
        status.textContent = 'Yüklenemedi. ' + message(error, 'analiz');
        status.className = 'lt-muted lt-error';
      });
    });
    await load();
  }

  live.start(root, body, show, 'analiz');
})();
