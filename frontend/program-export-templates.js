(function () {
  'use strict';

  var STORAGE_KEY = 'adimplan_weekly_program_template';

  var TEMPLATES = [
    {
      id: 'tyt-dengeli',
      title: 'TYT Dengeli Hafta',
      summary: 'Türkçe, Matematik, Fen ve Sosyal derslerini dengeli dağıtan haftalık çalışma planı.',
      days: [
        { day: 'Pazartesi', plan: 'TYT Türkçe Paragraf (40 soru) + TYT Matematik Temel Kavramlar' },
        { day: 'Salı', plan: 'TYT Geometri Üçgenler + Fizik Madde ve Özellikleri' },
        { day: 'Çarşamba', plan: 'TYT Matematik Problemler (30 soru) + Kimya Atomun Yapısı' },
        { day: 'Perşembe', plan: 'TYT Türkçe Dil Bilgisi + Tarih İlk Çağ Uygarlıkları' },
        { day: 'Cuma', plan: 'TYT Biyoloji Hücre + Coğrafya Doğa ve İnsan' },
        { day: 'Cumartesi', plan: 'Genel TYT Denemesi + Detaylı Yanlış Analizi' },
        { day: 'Pazar', plan: 'Haftalık Eksik Konu Tekrarı + Serbest Dinlenme' }
      ]
    },
    {
      id: 'ayt-sayisal',
      title: 'AYT Sayısal Yoğun',
      summary: 'Matematik, Fizik, Kimya ve Biyoloji ağırlıklı yoğun AYT çalışma programı.',
      days: [
        { day: 'Pazartesi', plan: 'AYT Matematik Fonksiyonlar & Polinomlar + AYT Fizik Vektörler' },
        { day: 'Salı', plan: 'AYT Kimya Modern Atom Teorisi + AYT Biyoloji Sinir Sistemi' },
        { day: 'Çarşamba', plan: 'AYT Matematik Trigonometri (45 soru) + AYT Fizik Newton Yasaları' },
        { day: 'Perşembe', plan: 'AYT Kimya Gazlar + AYT Geometri Çember ve Daire' },
        { day: 'Cuma', plan: 'AYT Biyoloji Dolaşım Sistemi + AYT Matematik Logaritma' },
        { day: 'Cumartesi', plan: 'AYT Sayısal Alan Denemesi + Çözüm İncelemesi' },
        { day: 'Pazar', plan: 'Zor Soru Tekrar Defteri + Haftalık Plan Güncelleme' }
      ]
    },
    {
      id: 'son-1-ay',
      title: 'Son 1 Ay Deneme Kampı',
      summary: 'Her gün süreli deneme ve analiz odaklı son düzlük kamp programı.',
      days: [
        { day: 'Pazartesi', plan: 'Sabah TYT Genel Deneme + Öğleden Sonra Branş Telafi' },
        { day: 'Salı', plan: 'Sabah AYT Genel Deneme + Yanlış Soru Defteri Tekrarı' },
        { day: 'Çarşamba', plan: 'Türkçe & Matematik Çift Branş Denemesi + Hız Çalışması' },
        { day: 'Perşembe', plan: 'Sabah TYT Genel Deneme + Fen Bilimleri Hızlı Tekrar' },
        { day: 'Cuma', plan: 'Sabah AYT Genel Deneme + Eksik Kazanım Çözümü' },
        { day: 'Cumartesi', plan: 'Gerçek Sınav Provası (TYT) + Akşam Hafif Tekrar' },
        { day: 'Pazar', plan: 'Gerçek Sınav Provası (AYT) + Zihinsel Dinlenme' }
      ]
    }
  ];

  function injectStyles() {
    if (document.getElementById('adimplan-program-export-styles')) {
      return;
    }
    var style = document.createElement('style');
    style.id = 'adimplan-program-export-styles';
    style.textContent = [
      '.ap-pet-card {',
      '  width: 100%;',
      '  max-width: 100%;',
      '  box-sizing: border-box;',
      '  margin: 0 0 1.25rem 0;',
      '  padding: 1.25rem;',
      '  border-radius: var(--ap-radius-lg, 18px);',
      '  border: 1px solid var(--ap-border, #d6d3d1);',
      '  background: var(--ap-surface, #ffffff);',
      '  color: var(--ap-ink, #1f2937);',
      '  box-shadow: var(--ap-shadow-sm, 0 2px 8px rgba(23, 32, 51, 0.045));',
      '  overflow-x: hidden;',
      '}',
      '.ap-pet-card *, .ap-pet-card *::before, .ap-pet-card *::after {',
      '  box-sizing: border-box;',
      '}',
      '.ap-pet-header {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 0.75rem;',
      '  margin-bottom: 0.875rem;',
      '}',
      '.ap-pet-title {',
      '  margin: 0;',
      '  font-size: 1.125rem;',
      '  font-weight: 700;',
      '  color: var(--ap-ink, #1f2937);',
      '}',
      '.ap-pet-subtitle {',
      '  margin: 0.25rem 0 0 0;',
      '  font-size: 0.875rem;',
      '  color: var(--ap-muted, #4b5563);',
      '}',
      '.ap-pet-templates {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 0.5rem;',
      '  margin-bottom: 1rem;',
      '  max-width: 100%;',
      '}',
      '.ap-pet-tpl-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--ap-border, #d6d3d1);',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  color: var(--ap-ink, #1f2937);',
      '  border-radius: var(--ap-radius-sm, 9px);',
      '  padding: 0.55rem 0.9rem;',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  max-width: 100%;',
      '  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;',
      '}',
      '.ap-pet-tpl-btn:hover, .ap-pet-tpl-btn:focus-visible {',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  outline: 2px solid var(--ap-brand, #0d7a5f);',
      '  outline-offset: 1px;',
      '}',
      '.ap-pet-tpl-btn[aria-pressed="true"] {',
      '  background: var(--ap-brand, #0d7a5f);',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  color: #ffffff;',
      '}',
      '.ap-pet-preview {',
      '  background: var(--ap-surface-2, #f5f5f4);',
      '  border: 1px solid var(--ap-border, #d6d3d1);',
      '  border-radius: var(--ap-radius-md, 13px);',
      '  padding: 0.9rem 1rem;',
      '  margin-bottom: 1rem;',
      '  max-width: 100%;',
      '}',
      '.ap-pet-preview-title {',
      '  margin: 0 0 0.25rem 0;',
      '  font-size: 0.95rem;',
      '  font-weight: 700;',
      '  color: var(--ap-ink, #1f2937);',
      '}',
      '.ap-pet-preview-summary {',
      '  margin: 0 0 0.75rem 0;',
      '  font-size: 0.85rem;',
      '  color: var(--ap-muted, #4b5563);',
      '}',
      '.ap-pet-day-list {',
      '  list-style: none;',
      '  margin: 0;',
      '  padding: 0;',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));',
      '  gap: 0.5rem;',
      '}',
      '.ap-pet-day-item {',
      '  background: var(--ap-surface, #ffffff);',
      '  border: 1px solid var(--ap-border, #d6d3d1);',
      '  border-radius: var(--ap-radius-sm, 9px);',
      '  padding: 0.55rem 0.7rem;',
      '  font-size: 0.825rem;',
      '  line-height: 1.4;',
      '  color: var(--ap-ink, #1f2937);',
      '}',
      '.ap-pet-day-name {',
      '  display: block;',
      '  font-weight: 700;',
      '  color: var(--ap-brand, #0d7a5f);',
      '  margin-bottom: 0.15rem;',
      '}',
      'html.dark .ap-pet-day-name, body.dark .ap-pet-day-name {',
      '  color: #34d399;',
      '}',
      '.ap-pet-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 0.5rem;',
      '  align-items: center;',
      '  max-width: 100%;',
      '}',
      '.ap-pet-action-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--ap-border, #d6d3d1);',
      '  background: var(--ap-surface, #ffffff);',
      '  color: var(--ap-ink, #1f2937);',
      '  border-radius: var(--ap-radius-sm, 9px);',
      '  padding: 0.55rem 0.95rem;',
      '  font-size: 0.875rem;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  max-width: 100%;',
      '}',
      '.ap-pet-action-btn--primary {',
      '  background: var(--ap-brand, #0d7a5f);',
      '  border-color: var(--ap-brand, #0d7a5f);',
      '  color: #ffffff;',
      '}',
      '.ap-pet-action-btn--primary:hover {',
      '  background: var(--ap-brand-hover, #065f46);',
      '}',
      '.ap-pet-action-btn:hover, .ap-pet-action-btn:focus-visible {',
      '  outline: 2px solid var(--ap-brand, #0d7a5f);',
      '  outline-offset: 1px;',
      '}',
      '.ap-pet-status {',
      '  margin: 0.65rem 0 0 0;',
      '  font-size: 0.825rem;',
      '  font-weight: 600;',
      '  color: var(--ap-brand, #0d7a5f);',
      '  min-height: 1.2em;',
      '}',
      'html.dark .ap-pet-status, body.dark .ap-pet-status {',
      '  color: #34d399;',
      '}',
      '@media print {',
      '  .ap-pet-templates, .ap-pet-actions, .ap-pet-status {',
      '    display: none !important;',
      '  }',
      '  .ap-pet-card {',
      '    border: 1px solid #000000;',
      '    box-shadow: none;',
      '  }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function loadSavedTemplateId() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return TEMPLATES[0].id;
      }
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed.id === 'string') {
        return parsed.id;
      }
    } catch (e) {
      // ignore storage errors
    }
    return TEMPLATES[0].id;
  }

  function saveTemplate(template) {
    try {
      var payload = {
        id: template.id,
        title: template.title,
        days: template.days,
        updatedAt: new Date().toISOString()
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // ignore storage errors
    }
  }

  function findTemplate(id) {
    for (var i = 0; i < TEMPLATES.length; i += 1) {
      if (TEMPLATES[i].id === id) {
        return TEMPLATES[i];
      }
    }
    return TEMPLATES[0];
  }

  function formatProgramText(template) {
    var lines = ['AdimPlan Haftalık Program - ' + template.title, template.summary, ''];
    for (var i = 0; i < template.days.length; i += 1) {
      lines.push(template.days[i].day + ': ' + template.days[i].plan);
    }
    return lines.join('\n');
  }

  function init() {
    if (document.getElementById('ap-program-export-templates')) {
      return;
    }

    injectStyles();

    var activeId = loadSavedTemplateId();
    var activeTemplate = findTemplate(activeId);

    var card = document.createElement('section');
    card.id = 'ap-program-export-templates';
    card.className = 'ap-pet-card';
    card.setAttribute('aria-labelledby', 'ap-pet-heading');

    var header = document.createElement('div');
    header.className = 'ap-pet-header';

    var headerText = document.createElement('div');
    var heading = document.createElement('h2');
    heading.id = 'ap-pet-heading';
    heading.className = 'ap-pet-title';
    heading.textContent = 'Hızlı Program Şablonları & Paylaşım';

    var subtitle = document.createElement('p');
    subtitle.className = 'ap-pet-subtitle';
    subtitle.textContent = 'Haftalık programınıza tek tıkla şablon uygulayın, yazdırın veya paylaşın.';

    headerText.appendChild(heading);
    headerText.appendChild(subtitle);
    header.appendChild(headerText);

    var templatesBar = document.createElement('div');
    templatesBar.className = 'ap-pet-templates';
    templatesBar.setAttribute('role', 'group');
    templatesBar.setAttribute('aria-label', 'Hazır haftalık program şablonları');

    var preview = document.createElement('div');
    preview.className = 'ap-pet-preview';
    preview.setAttribute('aria-live', 'polite');

    var actionsBar = document.createElement('div');
    actionsBar.className = 'ap-pet-actions';

    var statusEl = document.createElement('p');
    statusEl.className = 'ap-pet-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    var templateButtons = [];

    function renderPreview(template) {
      while (preview.firstChild) {
        preview.removeChild(preview.firstChild);
      }

      var pTitle = document.createElement('h3');
      pTitle.className = 'ap-pet-preview-title';
      pTitle.textContent = template.title + ' — Önizleme';

      var pSummary = document.createElement('p');
      pSummary.className = 'ap-pet-preview-summary';
      pSummary.textContent = template.summary;

      var list = document.createElement('ul');
      list.className = 'ap-pet-day-list';

      for (var i = 0; i < template.days.length; i += 1) {
        var item = document.createElement('li');
        item.className = 'ap-pet-day-item';

        var dayName = document.createElement('span');
        dayName.className = 'ap-pet-day-name';
        dayName.textContent = template.days[i].day;

        var dayPlan = document.createElement('span');
        dayPlan.textContent = template.days[i].plan;

        item.appendChild(dayName);
        item.appendChild(dayPlan);
        list.appendChild(item);
      }

      preview.appendChild(pTitle);
      preview.appendChild(pSummary);
      preview.appendChild(list);
    }

    function selectTemplate(template, announce) {
      activeTemplate = template;
      saveTemplate(template);
      for (var i = 0; i < templateButtons.length; i += 1) {
        var btn = templateButtons[i];
        btn.setAttribute('aria-pressed', btn.dataset.templateId === template.id ? 'true' : 'false');
      }
      renderPreview(template);
      if (announce) {
        statusEl.textContent = template.title + ' şablonu seçildi ve kaydedildi.';
      }
    }

    for (var i = 0; i < TEMPLATES.length; i += 1) {
      (function (tpl) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ap-pet-tpl-btn';
        btn.dataset.templateId = tpl.id;
        btn.setAttribute('aria-pressed', tpl.id === activeTemplate.id ? 'true' : 'false');
        btn.textContent = tpl.title;
        btn.addEventListener('click', function () {
          selectTemplate(tpl, true);
        });
        templateButtons.push(btn);
        templatesBar.appendChild(btn);
      })(TEMPLATES[i]);
    }

    var printBtn = document.createElement('button');
    printBtn.type = 'button';
    printBtn.className = 'ap-pet-action-btn ap-pet-action-btn--primary';
    printBtn.textContent = 'Yazdır / PDF';
    printBtn.addEventListener('click', function () {
      window.print();
    });

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'ap-pet-action-btn';
    copyBtn.textContent = 'Programı Kopyala';
    copyBtn.addEventListener('click', function () {
      var text = formatProgramText(activeTemplate);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(
          function () {
            statusEl.textContent = 'Program panoya kopyalandı.';
          },
          function () {
            statusEl.textContent = 'Pano erişimi reddedildi.';
          }
        );
      } else {
        statusEl.textContent = 'Tarayıcınız pano kopyalamayı desteklemiyor.';
      }
    });

    var waBtn = document.createElement('button');
    waBtn.type = 'button';
    waBtn.className = 'ap-pet-action-btn';
    waBtn.textContent = 'WhatsApp ile Paylaş';
    waBtn.addEventListener('click', function () {
      var url = 'https://wa.me/?text=' + encodeURIComponent(formatProgramText(activeTemplate));
      window.open(url, '_blank', 'noopener,noreferrer');
    });

    actionsBar.appendChild(printBtn);
    actionsBar.appendChild(copyBtn);
    actionsBar.appendChild(waBtn);

    card.appendChild(header);
    card.appendChild(templatesBar);
    card.appendChild(preview);
    card.appendChild(actionsBar);
    card.appendChild(statusEl);

    renderPreview(activeTemplate);

    var mountTarget =
      document.querySelector('main') ||
      document.getElementById('program-shell') ||
      document.body;

    if (mountTarget.firstChild) {
      mountTarget.insertBefore(card, mountTarget.firstChild);
    } else {
      mountTarget.appendChild(card);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
