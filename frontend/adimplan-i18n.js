(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_lang';
  var DICT = {
    'Hedefler ve Kaynaklar': 'Goals and Resources',
    'Analiz ve Rapor': 'Analysis and Report',
    'Haftalık ve Günlük Program': 'Weekly and Daily Schedule',
    'Kişisel Notum': 'My Private Note',
    'Ekstra Çalışma': 'Extra Study',
    'Koçumla Mesajlar': 'Messages with My Coach',
    'Takvim ve Bildirimler': 'Calendar and Notifications',
    'Görevlerim': 'My Tasks',
    'Panelim': 'My Panel',
    'Araçlar': 'Tools',
    'Hesap': 'Account',
    'Menü': 'Menu',
    'Öğrencim': 'My Student',
    'Kaç Net': 'Net Calculator',
    'Puan Hesapla': 'Score Calculator',
    'Kronometre': 'Stopwatch',
    'Odak Araçları': 'Focus Tools',
    'Yenile': 'Refresh',
    'Öğrenci Görevleri (gerçek kayıtlar)': 'Student Tasks (live records)',
    'Öğrenciler (gerçek kayıtlar)': 'Students (live records)',
    'Bekliyor': 'Pending',
    'Öğrenci': 'Student',
    'Görev': 'Task',
    'Tür': 'Type',
    'Not (isteğe bağlı)': 'Note (optional)',
    'Son gün (isteğe bağlı)': 'Due date (optional)',
    'Hazır görev (isteğe bağlı)': 'Task template (optional)',
    'Görevi ata': 'Assign task',
    'Listedeki tüm öğrencilere ata': 'Assign to all listed students',
    'Arşivdekileri göster': 'Show archived',
    'Arşivden çıkar': 'Restore from archive',
    'Arşivle': 'Archive',
    'Kalıcı sil': 'Delete permanently',
    'Vazgeç': 'Cancel',
    'Hesabı bağlı': 'Account linked',
    'Hesabı yok': 'No account',
    'Hedef ekle': 'Add goal',
    'Kaynak ekle': 'Add resource',
    'Hedef değer': 'Target value',
    'Görev yok': 'No tasks',
    'Deneme sayısı': 'Number of exams',
    'En yüksek net': 'Highest net',
    'Deneme çöz': 'Take a practice exam',
    'Derse göre': 'By subject',
    'Rapor Özeti': 'Report Summary',
    'Raporu yazdır / PDF': 'Print report / PDF',
    'Konu adı': 'Topic name',
    'Soru sayısı': 'Question count',
    'Soru Çözümü': 'Question Practice',
    'Konu tekrarı': 'Topic review',
    'Çözülen soru': 'Solved questions',
    'Özel konu ekle': 'Add custom topic',
    'Çalışmayı ekle': 'Add study entry',
    'Kaydı ekle': 'Add entry',
    'Öğrenci ekle': 'Add student',
    'Hızlı tarih': 'Quick date',
    'Bu güne hızlı görev': 'Quick task for this day',
    'Yanlış defterini gözden geçir': 'Review your wrong-answer notebook',
    'Bu kayıt silinsin mi?': 'Delete this record?',
    '‹ Önceki hafta': '‹ Previous week',
    'Ekle': 'Add',
    'Silmeyi onaylamak için öğrencinin adı': "Student's name to confirm deletion",
    'Yalnızca Son gün alanındaki tarih': 'Only the date in the Due date field',
    '✓ Öğrenci tamamladı olarak işaretledi': '✓ Student marked it as completed',
    'Bildiriminiz hesabınıza kaydedildi.': 'Your report was saved to your account.',
        "14 Gün Ücretsiz Deneme · Kurulum Gerektirmez": "14-Day Free Trial · No Setup Required",
      "Koçluğunu büyütmenin en zarif yolu.": "The most elegant way to grow your coaching.",
  "Koçluğunu büyütmenin": "The most elegant way",
  "en zarif yolu.": "to grow your coaching.",
  "14 Gün Ücretsiz Deneme": "14-Day Free Trial",
  "Kurulum Gerektirmez": "No Setup Required",
    "Öğrenci takibi, haftalık ders programı, deneme net analizi ve veli raporlamasını tek çatı altında toplayan yeni nesil eğitim koçluğu platformu.": "A next-generation education coaching platform that brings student tracking, weekly study schedules, practice exam net analysis, and parent reporting under one roof.",
    'Özellikler': 'Features',
    'Fiyatlandırma': 'Pricing',
    'Fiyatlar': 'Pricing',
    'Kurumsal': 'Enterprise',
    'Yol Haritası': 'Roadmap',
    'Çözümler': 'Solutions',
    'SSS': 'FAQ',
    'İletişim': 'Contact',
    'Giriş': 'Sign In',
    'Giriş Yap': 'Sign In',
    'Ücretsiz Başla': 'Start Free',
    '14 Gün Ücretsiz Başla': 'Start 14-Day Free Trial',
    '14 Gün Ücretsiz Dene': 'Try 14 Days Free',
    'Özellikleri İncele': 'Explore Features',
    'Adimplan · Koç Paneli': 'Adimplan · Coach Panel',
    'Adimplan · Öğrenci Paneli': 'Adimplan · Student Panel',
    'Koç veya öğrenci davet et': 'Invite a coach or student',
    'Ana uygulama': 'Main app',
    'Verilerim': 'My data',
    'Paket Talebi': 'Plan Request',
    'Bu ekranda ödeme alınmaz. Paketinizi seçip talebinizi WhatsApp üzerinden gönderin.': 'No payment is taken on this screen. Choose your plan and send your request on WhatsApp.',
    'Talebiniz, açılan WhatsApp ekranında mesajı gönderdiğinizde bize ulaşır.': 'Your request reaches us once you send the message in WhatsApp.',
    "WhatsApp'ta Talep Mesajını Aç": 'Open Request Message in WhatsApp',
    'Haftalık Program Taslağı': 'Weekly Schedule Draft',
    'Seçimlerinize göre sabit kurallarla oluşturulur; yapay zekâ kullanılmaz.': 'Built from your choices using fixed rules; no AI is used.',
    'Taslak Oluştur': 'Create Draft',
    'Örnek gösterim: sayfadaki işaretli kutuları sayar. Gerçek görev kayıtlarına bağlı değildir ve kaydedilmez.': 'Sample view: it counts the ticked boxes on this page. It is not linked to real task records and is not saved.',
    'Paket Seçimi': 'Choose Plan',
    'Hesaplanan Tutar': 'Calculated Amount',
    'Koç Paneli': 'Coach Panel',
    'Program Oluşturucu': 'Schedule Builder',
    'Öğrenci Paneli': 'Student Panel',
    'Optik Okuyucu': 'Optical Scanner',
    'Veli Raporu': 'Parent Report',
    'Yönetici Paneli': 'Admin Panel',
    'Süper Admin': 'Super Admin',
    'Başlangıç': 'Starter',
    'Orta': 'Growth',
    'Profesyonel': 'Professional',
    'En Popüler': 'Most Popular',
    'Size Özel Teklif': 'Custom Quote',
    'Planı Seç': 'Select Plan',
    'Hemen Başla': 'Get Started',
    'Sınırsız Öğrenci': 'Unlimited Students',
    '0–5 Öğrenci': '0–5 Students',
    '0–15 Öğrenci': '0–15 Students',
    '0–25 Öğrenci': '0–25 Students',
    '0–60 Öğrenci': '0–60 Students',
    'Ana Sayfa': 'Home',
    'Haftalık Program': 'Weekly Schedule',
    'Günlük Program': 'Daily Schedule',
    'Görüşmeler': 'Meetings',
    'Öğrenciler': 'Students',
    'Konu Takibi': 'Topic Tracking',
    'Hedefler': 'Goals',
    'Hedeflerim': 'My Goals',
    'Kaynaklar': 'Resources',
    'Kaynak Kütüphanem': 'My Resource Library',
    'Deneme Analitiği': 'Exam Analytics',
    'Deneme Netlerim': 'My Exam Scores',
    'Yanlış Analizi': 'Mistake Analysis',
    'Fotoğraftan Optik': 'Optical Scan from Photo',
    'Genel Raporlar': 'General Reports',
    'Haftalık Raporlar': 'Weekly Reports',
    'Ödeme Takibi': 'Payment Tracking',
    'Mesajlar': 'Messages',
    'Profil': 'Profile',
    'Çıkış': 'Sign Out',
    'Çıkış Yap': 'Sign Out',
    'Çıkış yap': 'Sign out',
    'E-posta': 'Email',
    'Şifre': 'Password',
    'Gönder': 'Send',
    'Kaydet': 'Save',
    'İptal': 'Cancel',
    'Sil': 'Delete',
    'Düzenle': 'Edit',
    'Aktif': 'Active',
    'Geçmiş': 'History',
    'Tamamla': 'Complete',
    '+ İlerlet': '+ Advance',
    '- Azalt': '- Decrease',
    '+ Yeni Hedef': '+ New Goal',
    '+ Görev Ekle': '+ Add Task',
    'Kayıt Olmadan Canlı Demoyu Dene': 'Try Live Demo Without Sign Up',
    '← Ana Sayfaya Dön': '← Back to Home',
    'Panele dön': 'Back to panel',
    'Hata Bildir': 'Report a Bug',
    'Bir hata mı gördünüz?': 'Spotted a bug?',
    'Kısa anketi doldur': 'Take the short survey',
    'Kullanılabilirlik anketi': 'Usability survey',
    'Lütfen 10 sorunun hepsini cevaplayın.': 'Please answer all 10 questions.',
    'Teşekkürler! Anketiniz kaydedildi.': 'Thanks! Your survey was saved.',
    'İlk adımların': 'Your first steps',
    'Gizle': 'Hide',
    'Koçuna bağlan': 'Connect to your coach',
    'İlk görevini tamamla': 'Complete your first task',
    'Deneme netini ekle': 'Add an exam net',
    'İlk öğrencini ekle': 'Add your first student',
    'İlk görevi ata': 'Assign the first task',
    'Bir öğrenciyi hesabına bağla (davet)': 'Connect a student to their account (invite)',
    'Bugün': 'Today',
    'Bugün Dikkat (gerçek kayıtlar)': 'Needs attention today (live records)',
    'Bugün için görevin yok. İyi iş!': 'No tasks for today. Nice work!',
    'Tüm görevlere git': 'Go to all tasks',
    'Bugün son gün': 'Due today',
    'Bugün dikkat gerektiren öğrenci yok ✓': 'No students need attention today ✓',
    'Haftalık özeti aç': 'Open the weekly summary',
    'Planlanmış görüşme yok.': 'No session scheduled.',
    'Bu ekran işinize yaradı mı?': 'Was this screen useful to you?',
    'Teşekkürler! Puanınız kaydedildi.': 'Thanks! Your rating was saved.',
    'Kaydedilemedi, daha sonra tekrar deneyin.': 'Could not save, please try again later.',
    'AdımPlan Asistan': 'AdımPlan Assistant',
    "WhatsApp'tan Canlı Yaz": 'Chat Live on WhatsApp',
    'Fiyatlar & 14 Gün Deneme': 'Pricing & 14-Day Trial',
    'Nasıl Başlarım?': 'How Do I Start?',
    'Mesajı Hazırla': 'Prepare Message',
    'Mesajınız hazır, henüz gönderilmedi. Aşağıdaki yollardan birini seçin ve açılan uygulamada gönderin.': 'Your message is ready but has not been sent yet. Choose one of the options below and send it in the app that opens.',
    "WhatsApp'ta Aç": 'Open in WhatsApp',
    'E-postada Aç': 'Open in Email',
    'Onay ve Talep Kayıtlarımı İndir (JSON)': 'Download My Consent and Request Records (JSON)',
    'Veri Silme Talebi Oluştur': 'Request Data Deletion',
    'Kapat': 'Close',
    'Tamam': 'OK',
    'Ara': 'Search',
    'Yükleniyor...': 'Loading...',
    'Aylık': 'Monthly',
    'Yıllık': 'Yearly',
    'Ücretsiz': 'Free',
    "Hesap Açılışı": "Account Setup",
    "Öğrenci Daveti": "Student Invite",
"Deneme & Analiz": "Exams & Analytics",
"5 Adımda Profesyonel Koçluk Operasyonu": "Professional Coaching Operations in 5 Steps",
"Ücretsiz tam erişim denemesi": "Free full-access trial",
"aylık": "/ mo",
"/ ay": "/ mo",
"KDV dahil": "VAT included",
"Kategori": "Category",
"Hata Açıklaması": "Bug Description",
"Görsel / Tasarım": "Visual / Design",
"Çalışmayan Buton": "Broken Button",
"Giriş / Yetki": "Login / Access",
"Rapor / Hesaplama": "Report / Calculation",
"Diğer": "Other",
"Hızlı İşlemler": "Quick Actions",
"Özet": "Overview",
"Bildirimler": "Notifications",
"Ayarlar": "Settings",
"Görevler": "Tasks",
"İstatistikler": "Statistics",
"Yaklaşan Görüşmeler": "Upcoming Meetings",
"Son Aktiviteler": "Recent Activities"
  };

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  var origTextMap = new WeakMap();
  var origAttrMap = new WeakMap();
  var observer = null;
  var debounceTimer = null;
  var isApplying = false;

  function getLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'tr';
    } catch (e) {
      return 'tr';
    }
  }

  function isSkippedNode(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    while (el) {
      if (SKIP_TAGS[el.tagName] || el.id === 'ap-lang-switch') {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  function translateTextNode(node, lang) {
    if (isSkippedNode(node)) return;
    if (!origTextMap.has(node)) {
      origTextMap.set(node, node.nodeValue);
    }
    var orig = origTextMap.get(node);
    if (lang === 'tr') {
      if (node.nodeValue !== orig) node.nodeValue = orig;
      return;
    }
    var trimmed = orig.replace(/\s+/g, ' ').trim();
    if (trimmed && Object.prototype.hasOwnProperty.call(DICT, trimmed)) {
      var idx = orig.indexOf(trimmed);
      var nextVal = idx === -1 ? orig.match(/^\s*/)[0] + DICT[trimmed] + orig.match(/\s*$/)[0] : orig.slice(0, idx) + DICT[trimmed] + orig.slice(idx + trimmed.length);
      if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
    }
  }

  function translateAttributes(el, lang) {
    if (!el || el.nodeType !== 1 || isSkippedNode(el)) return;
    var record = origAttrMap.get(el);
    if (!record) {
      record = {};
      origAttrMap.set(el, record);
    }
    for (var i = 0; i < ATTRS.length; i++) {
      var attr = ATTRS[i];
      if (!el.hasAttribute(attr)) continue;
      if (!Object.prototype.hasOwnProperty.call(record, attr)) {
        record[attr] = el.getAttribute(attr);
      }
      var orig = record[attr];
      if (lang === 'tr') {
        if (el.getAttribute(attr) !== orig) el.setAttribute(attr, orig);
      } else {
        var trimmed = orig ? orig.trim() : '';
        if (trimmed && Object.prototype.hasOwnProperty.call(DICT, trimmed)) {
          var nextAttr = DICT[trimmed];
          if (el.getAttribute(attr) !== nextAttr) el.setAttribute(attr, nextAttr);
        }
      }
    }
  }

  function walkAndTranslate(root, lang) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var current = walker.currentNode;
    while (current) {
      if (current.nodeType === 3) {
        translateTextNode(current, lang);
      } else if (current.nodeType === 1) {
        translateAttributes(current, lang);
      }
      current = walker.nextNode();
    }
  }

  function syncObserver(lang) {
    if (lang === 'en') {
      if (!observer && typeof MutationObserver !== 'undefined' && document.body) {
        observer = new MutationObserver(function () {
          if (isApplying) return;
          if (debounceTimer) clearTimeout(debounceTimer);
          debounceTimer = setTimeout(function () {
            if (getLang() === 'en') apply('en');
          }, 80);
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    } else if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function updateButton(lang) {
    var btn = document.getElementById('ap-lang-switch');
    if (btn) {
      btn.textContent = lang === 'en' ? 'TR' : 'EN';
    }
  }

  function ensureStyle() {
    if (document.getElementById('ap-i18n-style')) return;
    var style = document.createElement('style');
    style.id = 'ap-i18n-style';
    style.textContent =
      '#ap-lang-switch{display:inline-flex;align-items:center;justify-content:center;height:38px;padding:0 13px;border-radius:10px;font-size:13px;font-weight:700;letter-spacing:0.04em;cursor:pointer;border:1px solid #e2e8f0;background:#ffffff;color:#0f172a;line-height:1.2;white-space:nowrap;flex-shrink:0;transition:transform 0.15s ease,background-color 0.15s ease,border-color 0.15s ease;}' + '#ap-lang-switch:hover{background:#f8fafc;border-color:#cbd5e1;transform:translateY(-1px);}' + 'html.dark #ap-lang-switch,body.dark #ap-lang-switch{background:#1e293b;border-color:#334155;color:#f8fafc;}' + 'html.dark #ap-lang-switch:hover,body.dark #ap-lang-switch:hover{background:#334155;border-color:#475569;}' + 'header.topbar #ap-lang-switch{background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.28);color:#ffffff;}' + 'header.topbar #ap-lang-switch:hover{background:rgba(255,255,255,0.24);border-color:rgba(255,255,255,0.45);}' +'.student-top-actions #ap-lang-switch,.parent-top-actions #ap-lang-switch{height:32px;padding:0 10px;border-radius:8px;font-size:12px;}' + '.parent-top-actions #ap-lang-switch{background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.28);color:#ffffff;}' + '.parent-top-actions #ap-lang-switch:hover{background:rgba(255,255,255,0.24);border-color:rgba(255,255,255,0.45);}' + 'html.dark .parent-top-actions #ap-lang-switch,body.dark .parent-top-actions #ap-lang-switch{background:#1e293b;border-color:#334155;color:#f8fafc;}' + 'html.dark .parent-top-actions #ap-lang-switch:hover,body.dark .parent-top-actions #ap-lang-switch:hover{background:#334155;border-color:#475569;}';
    (document.head || document.documentElement).appendChild(style);
  }

  function mountSwitcher() {
    if (!document.body) return;
    ensureStyle();
    var btn = document.getElementById('ap-lang-switch');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'ap-lang-switch';
      btn.type = 'button';
      btn.setAttribute('title', 'Dil / Language');
      btn.addEventListener('click', function () {
        setLang(getLang() === 'en' ? 'tr' : 'en');
      });
      var host =
        document.querySelector('.navbar .nav-actions') ||
        document.querySelector('.navbar') ||
      document.querySelector('.topbar .top-controls') ||
      document.querySelector('header .top-controls') ||
        document.querySelector('.student-top-actions') || document.querySelector('.parent-top-actions') || 
        document.querySelector('header');
      if (host) {
        host.appendChild(btn);
      } else if (window.location.pathname.indexOf('login.html') === -1) {
        btn.style.position = 'fixed';
        btn.style.top = '12px';
        btn.style.right = '12px';
        btn.style.zIndex = '960';
        document.body.appendChild(btn);
      } else {
        return;
      }
    }
    updateButton(getLang());
  }

  function apply(targetLang) {
    var lang = targetLang === 'en' ? 'en' : targetLang === 'tr' ? 'tr' : getLang();
    isApplying = true;
    try {
      document.documentElement.lang = lang;
      if (document.body) {
        walkAndTranslate(document.body, lang);
      }
      updateButton(lang);
      syncObserver(lang);
    } finally {
      isApplying = false;
    }
  }

  function setLang(nextLang) {
    var lang = nextLang === 'en' ? 'en' : 'tr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
    apply(lang);
  }

  function init() {
    mountSwitcher();
    apply(getLang());
  }

  window.AdimplanI18n = {
    getLang: getLang,
    setLang: setLang,
    apply: apply
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
