(function () {
  if (window.__adimplanChatbotMounted) return;
  window.__adimplanChatbotMounted = true;
  // Numara süper admin panelinden değişebildiği için her kullanımda yeniden okunur.
  function whatsappNumber() { return (window.AdimplanSite && window.AdimplanSite.whatsapp) || '905394933614'; }
  const WHATSAPP_DEFAULT_MSG = 'Merhaba, AdımPlan hakkında bilgi almak istiyorum.';
  function getWhatsAppUrl(msg){ return 'https://wa.me/' + whatsappNumber() + '?text=' + encodeURIComponent(msg || WHATSAPP_DEFAULT_MSG); }
  
  var style = document.createElement('style');
  style.textContent =
    '.ap-fab-wrap{position:fixed;right:20px;bottom:20px;z-index:950;display:flex;flex-direction:column;align-items:center;gap:10px;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
    '.ap-top-btn{width:44px;height:44px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:#fff;color:#075E54;font-size:20px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.16);display:none;align-items:center;justify-content:center;transition:transform .2s,opacity .2s}' +
    '.ap-top-btn.ap-show{display:flex}' +
    '.ap-top-btn:hover{transform:translateY(-2px)}' +
    '.ap-chat-btn{width:56px;height:56px;border-radius:50%;border:none;background:#25D366;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 6px 20px rgba(37,211,102,.4);display:flex;align-items:center;justify-content:center;transition:transform .2s}' +
    '.ap-chat-btn:hover{transform:scale(1.06)}' +
    '.ap-chat-win{position:fixed;right:20px;bottom:88px;width:350px;max-width:calc(100vw - 32px);height:480px;max-height:calc(100vh - 120px);background:#ECE5DD;border-radius:16px;box-shadow:0 12px 36px rgba(0,0,0,.22);z-index:960;display:none;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
    '.ap-chat-win.ap-open{display:flex}' +
    '.ap-chat-head{background:#075E54;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between}' +
    '.ap-chat-title{font-size:15px;font-weight:700;margin:0}' +
    '.ap-chat-sub{font-size:11px;opacity:.85;margin-top:2px}' +
    '.ap-chat-close{background:transparent;border:none;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:6px}' +
    '.ap-chat-close:hover{background:rgba(255,255,255,.15)}' +
    '.ap-chat-body{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}' +
    '.ap-msg{max-width:85%;padding:8px 11px;border-radius:10px;font-size:13px;line-height:1.45;word-wrap:break-word;box-shadow:0 1px 2px rgba(0,0,0,.08)}' +
    '.ap-msg-bot{align-self:flex-start;background:#FFFFFF;color:#1f2937;border-top-left-radius:2px}' +
    '.ap-msg-user{align-self:flex-end;background:#DCF8C6;color:#111827;border-top-right-radius:2px}' +
    '.ap-msg-links{margin-top:6px;display:flex;flex-wrap:wrap;gap:6px}' +
    '.ap-msg-link{display:inline-block;font-size:12px;color:#075E54;font-weight:600;text-decoration:underline}' +
    '.ap-quick{display:flex;flex-wrap:wrap;gap:6px;padding:6px 12px 8px;background:#ECE5DD}' +
    '.ap-qbtn{background:#fff;border:1px solid #cbd5e1;color:#075E54;border-radius:16px;padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer}' +
    '.ap-qbtn:hover{background:#f0fdf4;border-color:#25D366}' +
      '.ap-wa-link{display:block;width:100%;text-align:center;background:#25D366;color:#fff;text-decoration:none;border-radius:16px;padding:7px 12px;font-size:12px;font-weight:700}' +
    '.ap-wa-bar{padding:6px 10px;background:#ECE5DD;border-top:1px solid #ddd;display:flex;justify-content:center}' +
    '.ap-chat-foot{display:flex;gap:8px;padding:10px;background:#f0f0f0;border-top:1px solid #ddd}' +
    '.ap-chat-in{flex:1;border:1px solid #ccc;border-radius:20px;padding:8px 14px;font-size:13px;outline:none;background:#fff}' +
    '.ap-chat-send{border:none;border-radius:20px;background:#075E54;color:#fff;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer}';
  document.head.appendChild(style);

  var wrap = document.createElement('div');
  wrap.className = 'ap-fab-wrap';

  var topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'ap-top-btn';
  topBtn.setAttribute('aria-label', 'Yukari Cik');
  topBtn.title = 'Yukari Cik';
  topBtn.textContent = '\u2191';

  var chatBtn = document.createElement('button');
  chatBtn.type = 'button';
  chatBtn.className = 'ap-chat-btn';
  chatBtn.setAttribute('aria-label', 'AdimPlan Asistan');
  chatBtn.title = 'AdimPlan Asistan';
  chatBtn.textContent = '\uD83D\uDCAC';

  wrap.appendChild(topBtn);
  wrap.appendChild(chatBtn);
  document.body.appendChild(wrap);

  var win = document.createElement('div');
  win.className = 'ap-chat-win';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'AdimPlan Asistan');

  var head = document.createElement('div');
  head.className = 'ap-chat-head';
  var headInfo = document.createElement('div');
  var title = document.createElement('div');
  title.className = 'ap-chat-title';
  title.textContent = 'Ad\u0131mPlan Asistan';
  var sub = document.createElement('div');
  sub.className = 'ap-chat-sub';
  sub.textContent = 'Size nas\u0131l yard\u0131mc\u0131 olabiliriz?';
  headInfo.appendChild(title);
  headInfo.appendChild(sub);

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'ap-chat-close';
  closeBtn.setAttribute('aria-label', 'Sohbeti kapat');
  closeBtn.textContent = '\u00D7';
  head.appendChild(headInfo);
  head.appendChild(closeBtn);

  var body = document.createElement('div');
  body.className = 'ap-chat-body';

  var quick = document.createElement('div');
  quick.className = 'ap-quick';

  var foot = document.createElement('div');
  foot.className = 'ap-chat-foot';
  var input = document.createElement('input');
  input.type = 'text';
  input.className = 'ap-chat-in';
  input.placeholder = 'Mesaj\u0131n\u0131z\u0131 yaz\u0131n...'; input.setAttribute('aria-label', 'Sohbet mesaj\u0131');
  var sendBtn = document.createElement('button');
  sendBtn.type = 'button';
  sendBtn.className = 'ap-chat-send';
  sendBtn.textContent = 'G\u00F6nder';
  foot.appendChild(input);
  foot.appendChild(sendBtn);
  var waBar = document.createElement('div');
  waBar.className = 'ap-wa-bar';
  var waLink = document.createElement('a');
  waLink.className = 'ap-wa-link';
  waLink.href = getWhatsAppUrl();
  waLink.setAttribute('data-whatsapp-link', '');
  waLink.target = '_blank';
  waLink.rel = 'noopener noreferrer';
  waLink.textContent = "WhatsApp'tan Canlı Yaz";
  waBar.appendChild(waLink);
    waBar.style.cssText = 'display:flex;flex-flow:row wrap;align-items:center;justify-content:center;gap:8px;';
    var bugBtn = document.createElement('button');
    bugBtn.type = 'button';
    bugBtn.textContent = 'Hata Bildir';
    bugBtn.style.cssText = 'border:1px solid #cbd5e1;border-radius:16px;background:#ffffff;color:#0f172a;padding:4px 10px;font-size:12px;font-weight:600;cursor:pointer;';
    bugBtn.addEventListener('click', function () {
      if (window.openAdimplanBugReport) window.openAdimplanBugReport();
    });
    waBar.appendChild(bugBtn);
  
  win.appendChild(head);
  win.appendChild(body);
  win.appendChild(quick);
  win.appendChild(waBar);
  win.appendChild(foot);
  document.body.appendChild(win);

  function addMessage(sender, text, links) {
    var msg = document.createElement('div');
    msg.className = 'ap-msg ' + (sender === 'user' ? 'ap-msg-user' : 'ap-msg-bot');
    var p = document.createElement('div');
    p.textContent = text;
    msg.appendChild(p);
    if (links && links.length) {
      var lwrap = document.createElement('div');
      lwrap.className = 'ap-msg-links';
      links.forEach(function (item) {
        var a = document.createElement('a');
        a.className = 'ap-msg-link';
        a.href = item.href;
        a.textContent = item.label;
        if (item.href && item.href.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        lwrap.appendChild(a);
      });
      msg.appendChild(lwrap);
    }
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  // Adres süper admin panelinden değişebildiği için yanıt anında okunur.
  function supportEmail() {
    return ((window.AdimplanSupport && window.AdimplanSupport.email) || 'halukcansarioz19@gmail.com');
  }

  function getReply(raw) {
    var q = (raw || '').toLowerCase();
    if (q.indexOf('fiyat') !== -1 || q.indexOf('deneme') !== -1 || q.indexOf('\u00FCcret') !== -1 || q.indexOf('paket') !== -1 || q.indexOf('demo') !== -1) {
      return {
        text: 'Ad\u0131mPlan Akademi paketlerini 14 g\u00FCn \u00FCcretsiz deneyebilirsiniz. Bireysel ko\u00E7luk ve kurumlara \u00F6zel esnek planlar\u0131m\u0131z mevcuttur. 14 g\u00FCn \u00FCcretsiz deneme; Mini 700\u20BA (0\u20135 \u00F6\u011Frenci), Ba\u015Flang\u0131\u00E7 1.200\u20BA (0\u201315), Orta 1.800\u20BA (0\u201325), Profesyonel 3.000\u20BA (0\u201360) ve Kurumsal (S\u0131n\u0131rs\u0131z).',
        links: [{ label: 'Fiyatlar\u0131 G\u00F6r', href: '#fiyatlar' }, { label: 'Kurum Ba\u015Fvurusu', href: 'kurum-basvuru.html' }]
      };
    }
    if (q.indexOf('nas\u0131l') !== -1 || q.indexOf('ba\u015Fla') !== -1 || q.indexOf('kay\u0131t') !== -1 || q.indexOf('giri\u015F') !== -1) {
      return {
        text: 'Hemen hesap olu\u015Fturarak veya mevcut hesab\u0131n\u0131zla giri\u015F yaparak dakikalarda ko\u00E7luk s\u00FCre\u00E7lerinizi y\u00F6netmeye ba\u015Flayabilirsiniz.',
        links: [{ label: 'Giri\u015F / Kay\u0131t', href: 'login.html' }, { label: 'Ko\u00E7 Uygulamas\u0131', href: 'app.html' }]
      };
    }
    if (q.indexOf('yks') !== -1 || q.indexOf('lgs') !== -1 || q.indexOf('kpss') !== -1 || q.indexOf('panel') !== -1 || q.indexOf('\u00F6zellik') !== -1 || q.indexOf('ko\u00E7') !== -1 || q.indexOf('\u00F6\u011Frenci') !== -1) {
      return {
        text: 'YKS, LGS ve KPSS i\u00E7in haftal\u0131k ders program\u0131, soru/deneme net takibi, ko\u00E7 paneli ve \u00F6\u011Frenci uygulamas\u0131 tek platformda sunulur.',
        links: [{ label: 'Ko\u00E7 Uygulamas\u0131', href: 'app.html' }, { label: '\u00D6\u011Frenci Paneli', href: 'student.html' }]
      };
    }
    if (q.indexOf('veli') !== -1 || q.indexOf('rapor') !== -1 || q.indexOf('optik') !== -1) {
      return {
        text: 'Optik okuyucu ile deneme sonu\u00E7lar\u0131n\u0131 h\u0131zla tarayabilir, geli\u015Fim grafiklerini ve veli raporlar\u0131n\u0131 tek t\u0131kla payla\u015Fabilirsiniz.',
        links: [{ label: '\u00D6zellikleri \u0130ncele', href: '#ozellikler' }]
      };
    }
    if (q.indexOf('ileti\u015Fim') !== -1 || q.indexOf('destek') !== -1 || q.indexOf('mail') !== -1 || q.indexOf('eposta') !== -1) {
      return {
        text: 'Destek ekibimize ' + supportEmail() + ' adresinden ula\u015Fabilir veya kurum ba\u015Fvuru formunu doldurabilirsiniz.',
        links: [{ label: "WhatsApp'tan Canlı Yaz", href: getWhatsAppUrl() },  { label: supportEmail(), href: 'mailto:' + supportEmail() }, { label: 'Kurum Ba\u015Fvurusu', href: 'kurum-basvuru.html' }]
      };
    }
    return {
      text: 'Sorunuz i\u00E7in te\u015Fekk\u00FCrler! Fiyatlar, 14 g\u00FCn deneme, YKS/LGS/KPSS \u00F6zellikleri, optik okuyucu ve veli raporu hakk\u0131nda bilgi alabilir veya ' + supportEmail() + ' adresine yazabilirsiniz.',
      links: [{ label: 'Giri\u015F Yap', href: 'login.html' }, { label: supportEmail(), href: 'mailto:' + supportEmail() }]
    };
  }

  function handleQuery(text) {
    var clean = (text || '').trim();
    if (!clean) return;
    addMessage('user', clean);
    var res = getReply(clean);
    addMessage('bot', res.text, res.links);
  }

  var quickQuestions = [
    'Fiyatlar & 14 G\u00FCn Deneme',
    'Nas\u0131l Ba\u015Flar\u0131m?',
    'YKS / LGS / KPSS \u00D6zellikleri',
    'Veli Raporu & Optik',
    '\u0130leti\u015Fim'
  ];
  quickQuestions.forEach(function (label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ap-qbtn';
    b.textContent = label;
    b.addEventListener('click', function () {
      handleQuery(label);
    });
    quick.appendChild(b);
  });

  addMessage('bot', 'Merhaba! Ad\u0131mPlan Asistan\u2019a ho\u015F geldiniz. A\u015Fa\u011F\u0131daki h\u0131zl\u0131 sorulardan birini se\u00E7ebilir veya mesaj\u0131n\u0131z\u0131 yazabilirsiniz.');

  function toggleChat(forceOpen) {
    var open = typeof forceOpen === 'boolean' ? forceOpen : !win.classList.contains('ap-open');
    if (open) {
      win.classList.add('ap-open');
      input.focus();
    } else {
      win.classList.remove('ap-open');
    }
  }

  chatBtn.addEventListener('click', function () {
    toggleChat();
  });
  closeBtn.addEventListener('click', function () {
    toggleChat(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && win.classList.contains('ap-open')) {
      toggleChat(false);
    }
  });
  sendBtn.addEventListener('click', function () {
    var val = input.value;
    input.value = '';
    handleQuery(val);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      var val = input.value;
      input.value = '';
      handleQuery(val);
    }
  });

  function onScroll() {
    if (window.scrollY > 260) {
      topBtn.classList.add('ap-show');
    } else {
      topBtn.classList.remove('ap-show');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
