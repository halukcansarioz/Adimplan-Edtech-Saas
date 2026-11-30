// Koç–öğrenci mesajları (public.messages, bkz. 018). Mesaj ancak veritabanı
// kabul ettikten sonra listede görünür. Kimin kime yazabileceği ve kimin
// okuyabileceği sunucuda RLS ve sütun izinleriyle sınanır.
(function () {
  'use strict';

  var root = document.getElementById('liveMessages');
  if (!root) return;
  var mode = root.getAttribute('data-mode');
  var body = root.querySelector('[data-live-body]');
  var summaryLabel = root.querySelector('[data-live-count]');
  var COLUMNS = 'id,tenant_id,sender_id,recipient_id,body,read_at,created_at';

  var live = window.AdimplanLive;
  var el = live.el, note = live.note, own = live.own, unwrap = live.unwrap,
    field = live.field, message = live.message;

  var selected = '';
  var drafts = {};

  function keyOf(tenant, user) { return tenant + '|' + user; }

  function when(value) {
    if (!value) return '';
    return new Date(value).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
  }

  // Koç için hesabı bağlı öğrenciler.
  async function coachContacts() {
    var ctx = await live.coachContext('gerçek mesajlar');
    ctx.contacts = ctx.students.filter(function (s) { return s.user_id && s.user_id !== ctx.userId; })
      .map(function (s) {
        return { tenant: ctx.tenant, id: s.user_id, name: s.full_name };
      });
    ctx.empty = 'Hesabı bağlı öğrenciniz yok. Mesajlaşmak için öğrencinin davetinizi kabul etmesi gerekir.';
    return ctx;
  }

  // Öğrenci için bağlı olduğu kurumların sahip ve koçları.
  async function studentContacts() {
    var ctx = await live.connect('gerçek mesajlar');
    ctx.contacts = [];
    ctx.empty = 'Hesabınız henüz bir koça bağlı değil. Koçunuzdan davet bağlantısı isteyin.';
    var tenants = unwrap(await ctx.sb.from('students').select('tenant_id').eq('user_id', ctx.userId))
      .map(function (r) { return r.tenant_id; });
    if (!tenants.length) return ctx;
    var staff = unwrap(await ctx.sb.from('memberships').select('tenant_id,user_id,role')
      .in('tenant_id', tenants).in('role', ['owner', 'coach']))
      .filter(function (m) { return m.user_id !== ctx.userId; });
    if (!staff.length) return ctx;
    var names = {};
    unwrap(await ctx.sb.from('profiles').select('id,full_name')
      .in('id', staff.map(function (m) { return m.user_id; })))
      .forEach(function (p) { names[p.id] = p.full_name; });
    ctx.contacts = staff.map(function (m) {
      var role = m.role === 'owner' ? 'Kurum sahibi' : 'Koç';
      return { tenant: m.tenant_id, id: m.user_id, name: (names[m.user_id] || 'Adsız') + ' (' + role + ')' };
    });
    return ctx;
  }

  async function show() {
    var ctx = await (mode === 'coach' ? coachContacts() : studentContacts());
    body.textContent = '';
    if (!ctx.contacts.length) {
      note(body, ctx.empty);
      return;
    }

    var tenants = ctx.contacts.map(function (c) { return c.tenant; });
    var unread = unwrap(await ctx.sb.from('messages').select(COLUMNS)
      .eq('recipient_id', ctx.userId).in('tenant_id', tenants)
      .order('created_at', { ascending: false }).limit(500))
      .filter(function (m) { return !m.read_at; });
    var pending = {};
    unread.forEach(function (m) {
      var key = keyOf(m.tenant_id, m.sender_id);
      (pending[key] = pending[key] || []).push(m.id);
    });

    var form = el('form', '', 'lt-form');
    var who = field(form, mode === 'coach' ? 'Öğrenci' : 'Kime', el('select'));
    who.name = 'contact';
    var placeholder = el('option', 'Seçin');
    placeholder.value = '';
    who.appendChild(placeholder);
    var options = {};
    ctx.contacts.forEach(function (c) {
      var key = keyOf(c.tenant, c.id);
      var option = el('option');
      option.value = key;
      options[key] = { option: option, contact: c };
      who.appendChild(option);
    });
    if (!options[selected]) selected = '';

    function count() {
      var total = 0;
      Object.keys(options).forEach(function (key) {
        var number = (pending[key] || []).length;
        total += number;
        options[key].option.textContent = options[key].contact.name + (number ? ' (' + number + ' yeni)' : '');
      });
      if (summaryLabel) summaryLabel.textContent = total ? ' (' + total + ' yeni)' : '';
    }
    count();
    who.value = selected;

    var list = el('ul');
    var text = el('textarea');
    text.name = 'text';
    text.rows = 2;
    text.maxLength = 2000;
    text.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:14px;font-weight:400';
    var textLabel = el('label', 'Mesaj');
    textLabel.style.flexBasis = '100%';
    textLabel.appendChild(text);
    form.appendChild(textLabel);
    var submit = el('button', 'Gönder', 'lt-primary');
    submit.type = 'submit';
    form.appendChild(submit);

    body.appendChild(form);
    var status = note(body, '');
    status.setAttribute('role', 'status');
    body.appendChild(list);
    var request = 0;
    var sending = false;

    if (mode === 'student') {
      live.notify(ctx.userId, 'messages', unread.filter(function (m) {
        return options[keyOf(m.tenant_id, m.sender_id)];
      }).map(function (m) { return m.id; }));
    }

    function say(value, isError) {
      status.textContent = value;
      status.className = 'lt-muted' + (isError ? ' lt-error' : '');
    }

    function controls() {
      text.disabled = !selected;
      submit.disabled = !selected || sending;
    }

    async function markRead(key, rows) {
      var ids = rows.filter(function (m) { return m.recipient_id === ctx.userId && !m.read_at; })
        .map(function (m) { return m.id; });
      if (!ids.length) return;
      var response = await ctx.sb.from('messages').update({ read_at: new Date().toISOString() }).in('id', ids);
      // Okundu bilgisi yazılamazsa mesaj yeni görünmeye devam eder.
      if (response.error) return;
      pending[key] = (pending[key] || []).filter(function (id) { return ids.indexOf(id) === -1; });
      live.markSeen('messages', ids);
      count();
    }

    async function loadThread() {
      var current = ++request;
      var key = selected;
      list.textContent = '';
      if (!key) {
        list.appendChild(el('li', 'Yazışmayı görmek için bir kişi seçin.'));
        return;
      }
      var contact = options[key].contact;
      var pair = [ctx.userId, contact.id];
      try {
        // Kendine mesaj yazılamadığından bu süzgeç yalnızca iki kişinin yazışmasını verir.
        var rows = unwrap(await ctx.sb.from('messages').select(COLUMNS)
          .eq('tenant_id', contact.tenant).in('sender_id', pair).in('recipient_id', pair)
          .order('created_at', { ascending: false }).limit(100));
        if (current !== request) return;
        list.textContent = '';
        if (!rows.length) list.appendChild(el('li', 'Henüz mesaj yok.'));
        rows.slice().reverse().forEach(function (m) {
          var mine = m.sender_id === ctx.userId;
          var item = el('li');
          var box = el('div');
          var head = el('div', (mine ? 'Siz' : contact.name) + (m.created_at ? ' · ' + when(m.created_at) : ''), 'lt-title');
          if (!mine && !m.read_at) head.appendChild(el('span', 'Yeni', 'lt-new'));
          if (mine) head.appendChild(el('span', m.read_at ? ' · Okundu' : '', 'lt-muted'));
          var content = el('div', m.body);
          content.style.whiteSpace = 'pre-wrap';
          box.appendChild(head);
          box.appendChild(content);
          item.appendChild(box);
          list.appendChild(item);
        });
        list.scrollTop = list.scrollHeight;
        await markRead(key, rows);
      } catch (error) {
        if (current === request) say(message(error, 'mesajlaşma'), true);
      }
    }

    who.addEventListener('change', function () {
      drafts[selected] = text.value;
      selected = who.value;
      text.value = drafts[selected] || '';
      say('');
      controls();
      loadThread();
    });
    text.addEventListener('input', function () { drafts[selected] = text.value; });
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var key = selected;
      var value = text.value.trim();
      if (!key || sending) return;
      if (!value) { say('Mesaj boş olamaz.', true); return; }
      var contact = options[key].contact;
      sending = true;
      controls();
      say('Gönderiliyor...');
      try {
        var response = await ctx.sb.from('messages').insert({
          tenant_id: contact.tenant, sender_id: ctx.userId, recipient_id: contact.id, body: value
        });
        if (response.error) throw response.error;
        drafts[key] = '';
        if (selected === key) text.value = '';
        say('Mesaj gönderildi.');
        if (selected === key) await loadThread();
      } catch (error) {
        // Yazılan metin kutuda kalır; mesaj gönderilmiş gibi gösterilmez.
        say('Mesaj gönderilemedi. ' + message(error, 'mesajlaşma'), true);
      } finally {
        sending = false;
        controls();
      }
    });

    text.value = drafts[selected] || '';
    controls();
    await loadThread();
  }

  live.start(root, body, show, 'mesajlaşma');
})();
