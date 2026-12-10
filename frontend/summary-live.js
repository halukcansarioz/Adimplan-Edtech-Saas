// Koçun gerçek Haftalık Özet kartı: tüm aktif öğrenciler için son 7 günün görev durumu, son deneme neti,
// hedef ilerlemesi ve dikkat gerektiren durumlar gerçek kayıtlardan hesaplanır. Salt okunur; yetki RLS ile
// sunucuda sınanır. Yalnızca girilmiş verilere dayanır, tahmin üretilmez.
(function () {
  'use strict';

  var root = document.getElementById('liveSummary');
  if (!root) return;
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap;

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(date) { return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return iso(d);
  }
  function round(value) { return Math.round(value * 100) / 100; }
  function dayDiff(from, to) {
    return Math.round((new Date(to + 'T00:00:00') - new Date(from + 'T00:00:00')) / 86400000);
  }

  // Saf hesap: bir öğrencinin özeti.
  function summarize(tasks, exams, goals, todayStr) {
    var weekStart = daysAgo(6);
    var week = tasks.filter(function (t) { return t.due_date && t.due_date >= weekStart && t.due_date <= todayStr; });
    var weekDone = week.filter(function (t) { return t.status === 'completed'; }).length;
    var overdue = tasks.filter(function (t) { return t.status !== 'completed' && t.due_date && t.due_date < todayStr; }).length;
    var sorted = exams.slice().sort(function (a, b) {
      return String(a.exam_date).localeCompare(String(b.exam_date)) || String(a.created_at || '').localeCompare(String(b.created_at || ''));
    });
    var last = sorted.length ? sorted[sorted.length - 1] : null;
    var prev = sorted.length > 1 ? sorted[sorted.length - 2] : null;
    var progress = goals
      .filter(function (g) { return Number(g.target_value) > 0; })
      .map(function (g) { return Math.min(100, Number(g.current_value || 0) * 100 / Number(g.target_value)); });
    return {
      weekTotal: week.length,
      weekDone: weekDone,
      overdue: overdue,
      lastNet: last ? Number(last.total_net) : null,
      netChange: last && prev ? round(Number(last.total_net) - Number(prev.total_net)) : null,
      daysSinceExam: last && last.exam_date ? dayDiff(String(last.exam_date).slice(0, 10), todayStr) : null,
      goalCount: progress.length,
      goalAverage: progress.length ? Math.round(progress.reduce(function (a, b) { return a + b; }, 0) / progress.length) : null
    };
  }

  function flags(s) {
    var out = [];
    if (s.overdue >= 1) out.push(s.overdue + ' gecikmiş görev');
    if (s.weekTotal === 0) out.push('Bu hafta görev yok');
    if (s.daysSinceExam === null) out.push('Henüz deneme yok');
    else if (s.daysSinceExam > 14) out.push(s.daysSinceExam + ' gündür deneme yok');
    if (s.netChange !== null && s.netChange < 0) out.push('Son net düştü');
    return out;
  }

  // Veliye gönderilecek düz Türkçe özet metni (yalnızca girilmiş verilere dayanır).
  function parentMessage(name, s) {
    var lines = ['Merhaba, ' + name + ' için bu haftanın özeti:'];
    lines.push(s.weekTotal
      ? '• Görevler: ' + s.weekTotal + ' görevden ' + s.weekDone + ' tanesi tamamlandı.'
      : '• Bu hafta verilmiş görev yok.');
    if (s.overdue) lines.push('• Geciken görev sayısı: ' + s.overdue + '.');
    if (s.lastNet !== null) {
      lines.push('• Son deneme neti: ' + String(s.lastNet).replace('.', ',') +
        (s.netChange === null ? '' : ' (önceki denemeye göre ' + (s.netChange > 0 ? '+' : '') + String(s.netChange).replace('.', ',') + ')') + '.');
    }
    if (s.goalAverage !== null) lines.push('• Hedef ilerlemesi: %' + s.goalAverage + '.');
    lines.push('Sorularınız için bana yazabilirsiniz.');
    return lines.join('\n');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_e) {
      return false;
    }
  }

  async function show() {
    var ctx = await live.coachContext('haftalık özet');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }
    var ids = ctx.students.map(function (s) { return s.id; });
    var results = await Promise.all([
      ctx.sb.from('study_tasks').select('student_id,status,due_date')
        .eq('tenant_id', ctx.tenant).gte('due_date', daysAgo(60)).limit(5000),
      ctx.sb.from('exam_attempts').select('student_id,exam_date,total_net,created_at')
        .eq('tenant_id', ctx.tenant).order('exam_date', { ascending: false }).limit(5000),
      ctx.sb.from('student_goals').select('student_id,current_value,target_value')
        .eq('tenant_id', ctx.tenant).limit(5000)
    ]);
    var tasks = unwrap(results[0]), exams = unwrap(results[1]), goals = unwrap(results[2]);
    var todayStr = live.today();
    var rows = ctx.students.map(function (student) {
      var mine = function (list) { return list.filter(function (r) { return r.student_id === student.id; }); };
      var s = summarize(mine(tasks), mine(exams), mine(goals), todayStr);
      return { student: student, s: s, flags: flags(s) };
    });
    rows.sort(function (a, b) { return b.flags.length - a.flags.length || a.student.full_name.localeCompare(b.student.full_name, 'tr'); });

    var attention = rows.filter(function (r) { return r.flags.length; }).length;
    note(body, ids.length + ' aktif öğrenci · ' + (attention ? attention + ' öğrenci dikkat gerektiriyor' : 'dikkat gerektiren öğrenci yok') +
      ' · Son 7 gün (' + live.trDate(daysAgo(6)) + ' – ' + live.trDate(todayStr) + ')');
    var list = el('ul');
    rows.forEach(function (r) {
      var item = el('li');
      var info = el('div');
      info.appendChild(el('div', r.student.full_name, 'lt-title'));
      var s = r.s;
      var parts = [];
      parts.push('Görev: ' + s.weekDone + '/' + s.weekTotal + ' tamamlandı');
      parts.push(s.lastNet === null ? 'Deneme: kayıt yok'
        : 'Son net: ' + String(s.lastNet).replace('.', ',') +
          (s.netChange === null ? '' : ' (' + (s.netChange > 0 ? '+' : '') + String(s.netChange).replace('.', ',') + ')'));
      parts.push(s.goalAverage === null ? 'Hedef: girilmemiş' : 'Hedef ilerlemesi: %' + s.goalAverage);
      info.appendChild(el('div', parts.join(' · '), 'lt-muted'));
      if (r.flags.length) {
        var warn = el('div', '⚠ ' + r.flags.join(' · '), 'lt-muted lt-error');
        warn.setAttribute('data-flags', '');
        info.appendChild(warn);
      }
      item.appendChild(info);
      var actions = el('div');
      actions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
      var text = parentMessage(r.student.full_name, s);
      var wa = el('a', 'WhatsApp ile veliye gönder', 'lt-primary');
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(text);
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.setAttribute('data-parent-wa', '');
      wa.style.cssText = 'text-decoration:none;display:inline-flex;align-items:center;min-height:44px;';
      var copy = el('button', 'Metni kopyala', 'lt-primary');
      copy.type = 'button';
      copy.setAttribute('data-parent-copy', '');
      var status = el('span', '', 'lt-muted');
      status.setAttribute('role', 'status');
      copy.addEventListener('click', async function () {
        status.textContent = (await copyText(text)) ? 'Kopyalandı.' : 'Kopyalanamadı; WhatsApp bağlantısını kullanın.';
      });
      actions.appendChild(wa);
      actions.appendChild(copy);
      actions.appendChild(status);
      item.appendChild(actions);
      list.appendChild(item);
    });
    body.appendChild(list);
  }

  // Aynı kurallar "Bugün" kartında da kullanılır.
  window.AdimplanSummary = { summarize: summarize, flags: flags };

  live.start(root, body, show, 'haftalık özet');
})();
