(function () {
  'use strict';

  var TOOLS = [
    { label: 'Puan Hesapla & Net Simülatörü', href: './puan-hesapla.html' },
    { label: 'Deneme Kronometresi', href: './deneme-kronometre.html' },
    { label: 'Flashcard & Aralıklı Tekrar', href: './flashcard.html' },
    { label: 'PDF Sınav Hazırla', href: './sinav-hazirla.html' },
    { label: 'Optik Okuyucu', href: './optical-reader.html' },
    { label: 'Koç Profili & Teklifler', href: './koc-profili.html' },
    { label: 'Ücretsiz Araçlar (LGS / OBP)', href: './araclar.html' },
    { label: 'Kaç Net Gerekir?', href: './kac-net.html' },
    { label: 'YKS / LGS Tercih Robotu', href: './tercih-robotu.html' },
    { label: 'Nefes & Hızlı Okuma (RSVP)', href: './odak-araclari.html' },
    { label: 'Blog & Sınav Rehberleri', href: './blog.html' },
  ];

  function injectStyles() {
    if (document.getElementById('apHomeQuickToolsStyle')) return;
    var style = document.createElement('style');
    style.id = 'apHomeQuickToolsStyle';
    style.textContent = [
      '#apHomeQuickTools {',
      '  box-sizing: border-box;',
      '  width: 100%;',
      '  max-width: 100%;',
      '  background-color: #faf9f6;',
      '  border-top: 1px solid rgba(13, 122, 95, 0.14);',
      '  border-bottom: 1px solid rgba(13, 122, 95, 0.14);',
      '  padding: 16px 16px;',
      '  margin: 0;',
      '  overflow-x: hidden;',
      '}',
      '#apHomeQuickTools *, #apHomeQuickTools *::before, #apHomeQuickTools *::after {',
      '  box-sizing: border-box;',
      '}',
      '.ap-qt-inner {',
      '  max-width: 1160px;',
      '  margin: 0 auto;',
      '}',
      '.ap-qt-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '  margin-bottom: 12px;',
      '}',
      '.ap-qt-title {',
      '  margin: 0;',
      '  font-size: 14px;',
      '  font-weight: 700;',
      '  color: #0d7a5f;',
      '  letter-spacing: 0.01em;',
      '}',
      '.ap-qt-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(auto-fit, minmax(min(100%, 175px), 1fr));',
      '  gap: 10px;',
      '}',
      '.ap-qt-pill {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  text-align: center;',
      '  min-width: 0;',
      '  padding: 10px 12px;',
      '  border-radius: 999px;',
      '  background-color: #ffffff;',
      '  border: 1px solid rgba(13, 122, 95, 0.25);',
      '  color: #0d7a5f;',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  line-height: 1.3;',
      '  text-decoration: none;',
      '  overflow-wrap: break-word;',
      '  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease;',
      '}',
      '.ap-qt-pill:hover, .ap-qt-pill:focus-visible {',
      '  background-color: #0d7a5f;',
      '  border-color: #0d7a5f;',
      '  color: #faf9f6;',
      '  transform: translateY(-1px);',
      '  outline: none;',
      '}',
      '@media (max-width: 480px) {',
      '  #apHomeQuickTools {',
      '    padding: 14px 12px;',
      '  }',
      '  .ap-qt-grid {',
      '    grid-template-columns: repeat(2, minmax(0, 1fr));',
      '    gap: 8px;',
      '  }',
      '  .ap-qt-pill {',
      '    border-radius: 12px;',
      '    padding: 10px 8px;',
      '    font-size: 12px;',
      '  }',
      '}',
    ].join('\n');
    document.head.appendChild(style);
  }

  function mountQuickTools() {
    if (document.getElementById('apHomeQuickTools')) return;
    var hero = document.querySelector('section.hero') || document.querySelector('.hero');
    if (!hero || !hero.parentNode) return;

    injectStyles();

    var section = document.createElement('section');
    section.id = 'apHomeQuickTools';
    section.setAttribute('aria-label', 'Kayıtsız Hemen Kullan — Ücretsiz Araçlar');

    var inner = document.createElement('div');
    inner.className = 'ap-qt-inner';

    var header = document.createElement('div');
    header.className = 'ap-qt-header';

    var title = document.createElement('h2');
    title.className = 'ap-qt-title';
    title.textContent = 'Kayıtsız Hemen Kullan — Ücretsiz Araçlar';
    header.appendChild(title);

    var grid = document.createElement('div');
    grid.className = 'ap-qt-grid';

    for (var i = 0; i < TOOLS.length; i++) {
      var item = TOOLS[i];
      var link = document.createElement('a');
      link.className = 'ap-qt-pill';
      link.href = item.href;
      link.textContent = item.label;
      grid.appendChild(link);
    }

    inner.appendChild(header);
    inner.appendChild(grid);
    section.appendChild(inner);

    hero.parentNode.insertBefore(section, hero.nextSibling);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountQuickTools);
  } else {
    mountQuickTools();
  }
})();
