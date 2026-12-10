// "Bugün" kartı. Öğrenci: bugünkü ve geciken görevler, sıradaki görüşme, haftalık ilerleme.
// Koç: bugün dikkat gerektiren öğrenciler (haftalık özetin kurallarıyla). Salt okunur; yetki RLS ile sunucuda sınanır.
(function () {
  'use strict';

  var root = document.getElementById('liveToday');
  if (!root) return;
  var mode = root.getAttribute('data-mode');
  var body = root.querySelector('[data-live-body]');
  var live = window.AdimplanLive;
  var el = live.el, note = live.note, unwrap = live.unwrap;

  function pad(n) { return String(n).padStart(2, '0'); }
  function shift(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function link(text, href) {
    var a = el('a', text);
    a.href = href;
    a.style.cssText = 'color:#4f46e5;font-weight:700;text-decoration:underline;';
    return a;
  }

  // ---------- Öğrenci ----------
  async function showStudent() {
    var ctx = await live.connect('bugünkü görevler');
    var records = await live.ownRecordIds(ctx);
    body.textContent = '';
    if (!records.length) {
      note(body, 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.');
      return;
    }
    var todayStr = live.today();
    var results = await Promise.all([
      ctx.sb.from('study_tasks').select('id,title,due_date,status').in('student_id', records)
        .gte('due_date', shift(-30)).limit(500),
      ctx.sb.from('coaching_sessions').select('title,scheduled_at,status').eq('student_id', ctx.userId)
        .gte('scheduled_at', new Date().toISOString()).order('scheduled_at', { ascending: true }).limit(5)
    ]);
    var tasks = unwrap(results[0]);
    var sessions = unwrap(results[1]).filter(function (s) { return String(s.status || '').toLowerCase() !== 'cancelled'; });
    var open = tasks.filter(function (t) { return t.status !== 'completed'; });
    var dueToday = open.filter(function (t) { return t.due_date === todayStr; });
    var late = open.filter(function (t) { return t.due_date && t.due_date < todayStr; });
    var weekStart = shift(-6);
    var week = tasks.filter(function (t) { return t.due_date && t.due_date >= weekStart && t.due_date <= todayStr; });
    var weekDone = week.filter(function (t) { return t.status === 'completed'; }).length;

    var headline = dueToday.length
      ? 'Bugün ' + dueToday.length + ' görevin var.'
      : (late.length ? 'Bugün için yeni görevin yok, ama geciken görevlerin var.' : 'Bugün için görevin yok. İyi iş!');
    var strong = el('p', headline);
    strong.style.cssText = 'font-weight:700;font-size:1.05rem;margin:4px 0 8px;';
    strong.setAttribute('data-today-headline', '');
    body.appendChild(strong);

    var shown = dueToday.concat(late).slice(0, 5);
    if (shown.length) {
      var list = el('ul');
      shown.forEach(function (t) {
        var item = el('li');
        var info = el('div');
        info.appendChild(el('div', t.title, 'lt-title'));
        var isLate = t.due_date && t.due_date < todayStr;
        var meta = el('div', isLate ? 'Gecikti · son gün ' + live.trDate(t.due_date) : 'Bugün son gün', 'lt-muted' + (isLate ? ' lt-error' : ''));
        info.appendChild(meta);
        item.appendChild(info);
        list.appendChild(item);
      });
      body.appendChild(list);
      body.appendChild(link('Tüm görevlere git', '#liveTasks'));
    }
    var extra = [];
    if (sessions.length) {
      var when = new Date(sessions[0].scheduled_at);
      extra.push('Sıradaki görüşme: ' + when.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }));
    } else {
      extra.push('Planlanmış görüşme yok.');
    }
    extra.push(week.length ? 'Bu hafta ' + week.length + ' görevden ' + weekDone + ' tanesini tamamladın.' : 'Bu hafta verilmiş görev yok.');
    var meta2 = note(body, extra.join(' · '));
    meta2.setAttribute('data-today-extra', '');
  }

  // ---------- Koç ----------
  async function showCoach() {
    var ctx = await live.coachContext('bugün dikkat listesi');
    body.textContent = '';
    if (!ctx.students.length) { live.noStudents(body); return; }
    var rules = window.AdimplanSummary;
    if (!rules) { note(body, 'Haftalık özet yüklenemedi.', true); return; }
    var results = await Promise.all([
      ctx.sb.from('study_tasks').select('student_id,status,due_date').eq('tenant_id', ctx.tenant)
        .gte('due_date', shift(-60)).limit(5000),
      ctx.sb.from('exam_attempts').select('student_id,exam_date,total_net,created_at').eq('tenant_id', ctx.tenant)
        .order('exam_date', { ascending: false }).limit(5000),
      ctx.sb.from('student_goals').select('student_id,current_value,target_value').eq('tenant_id', ctx.tenant).limit(5000)
    ]);
    var tasks = unwrap(results[0]), exams = unwrap(results[1]), goals = unwrap(results[2]);
    var todayStr = live.today();
    var flagged = [];
    ctx.students.forEach(function (student) {
      var mine = function (list) { return list.filter(function (r) { return r.student_id === student.id; }); };
      var s = rules.summarize(mine(tasks), mine(exams), mine(goals), todayStr);
      var flags = rules.flags(s);
      if (flags.length) flagged.push({ student: student, flags: flags });
    });
    flagged.sort(function (a, b) { return b.flags.length - a.flags.length || a.student.full_name.localeCompare(b.student.full_name, 'tr'); });
    var headline = el('p', flagged.length ? flagged.length + ' öğrenci bugün dikkat bekliyor.' : 'Bugün dikkat gerektiren öğrenci yok ✓');
    headline.style.cssText = 'font-weight:700;font-size:1.05rem;margin:4px 0 8px;';
    headline.setAttribute('data-today-headline', '');
    body.appendChild(headline);
    if (flagged.length) {
      var list = el('ul');
      flagged.slice(0, 5).forEach(function (r) {
        var item = el('li');
        var info = el('div');
        info.appendChild(el('div', r.student.full_name, 'lt-title'));
        info.appendChild(el('div', '⚠ ' + r.flags.join(' · '), 'lt-muted lt-error'));
        item.appendChild(info);
        list.appendChild(item);
      });
      body.appendChild(list);
      var more = link(flagged.length > 5 ? 'Tüm özeti aç (' + (flagged.length - 5) + ' öğrenci daha)' : 'Haftalık özeti aç', '#liveSummary');
      more.addEventListener('click', function () {
        var summary = document.getElementById('liveSummary');
        if (summary) summary.open = true;
      });
      body.appendChild(more);
    }
  }

  live.start(root, body, function () { return mode === 'coach' ? showCoach() : showStudent(); }, 'bugün');
})();
