(function () {
  'use strict';
  if (window.__adimplanCmdkInit) return;
  window.__adimplanCmdkInit = true;

  var overlay = null;
  var inputEl = null;
  var listEl = null;
  var activeIndex = 0;
  var filtered = [];

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/\u00e7/g, 'c')
      .replace(/\u011f/g, 'g')
      .replace(/\u0131/g, 'i')
      .replace(/\u00f6/g, 'o')
      .replace(/\u015f/g, 's')
      .replace(/\u00fc/g, 'u');
  }

  function go(path) {
    closeModal();
    window.location.href = path;
  }

  var COMMANDS = [
    {
      id: 'home',
      title: 'Ana Sayfa',
      group: 'Gezinti',
      keywords: 'ana sayfa home giris',
      run: function () { go('/index.html'); }
    },
    {
      id: 'coach',
      title: 'Ko\u00e7 Paneli',
      group: 'Gezinti',
      keywords: 'koc paneli egitmen coach',
      run: function () { go('/coach-panel.html'); }
    },
    {
      id: 'student',
      title: '\u00d6\u011frenci Paneli',
      group: 'Gezinti',
      keywords: 'ogrenci paneli student',
      run: function () { go('/student.html'); }
    },
    {
      id: 'program',
      title: 'Program Olu\u015fturucu',
      group: 'Ara\u00e7lar',
      keywords: 'program olusturucu ders plani',
      run: function () { go('/program.html'); }
    },
    {
      id: 'optical',
      title: 'Optik Okuyucu',
      group: 'Ara\u00e7lar',
      keywords: 'optik okuyucu sinav tarama',
      run: function () { go('/optical-reader.html'); }
    },
    { id: 'score-calc', title: 'Puan Hesaplay\u0131c\u0131 (YKS / LGS)', group: 'Ara\u00e7lar', keywords: 'puan hesaplayici yks lgs tyt ayt obp net', run: function () { go('/puan-hesapla.html'); } },
    {
      id: 'parent',
      title: 'Veli Raporu',
      group: 'Raporlar',
      keywords: 'veli raporu parent report',
      run: function () { go('/parent-report.html'); }
    },
    {
      id: 'pricing',
      title: 'Fiyatland\u0131rma',
      group: 'Hesap',
      keywords: 'fiyatlandirma paket plan odeme',
      run: function () { go('/pricing.html'); }
    },
    {
      id: 'admin',
      title: 'Y\u00f6netici Paneli',
      group: 'Y\u00f6netim',
      keywords: 'yonetici admin panel',
      run: function () { go('/admin.html'); }
    },
    {
      id: 'kvkk',
      title: 'Verilerim (KVKK)',
      group: 'Hesap',
      keywords: 'verilerim kvkk gizlilik',
      run: function () { go('/verilerim.html'); }
    },
    {
      id: 'i18n',
      title: 'Dil De\u011fi\u015ftir (TR / EN)',
      group: 'Eylem',
      keywords: 'dil degistir language tr en i18n',
      run: function () {
        closeModal();
        var api = window.AdimplanI18n;
        if (api && typeof api.toggle === 'function') {
          api.toggle();
        } else if (api && typeof api.setLang === 'function') {
          var cur = typeof api.getLang === 'function' ? api.getLang() : 'tr';
          api.setLang(cur === 'tr' ? 'en' : 'tr');
        }
      }
    },
    {
      id: 'bug',
      title: 'Hata Bildir',
      group: 'Destek',
      keywords: 'hata bildir bug report destek',
      run: function () {
        closeModal();
        if (typeof window.openAdimplanBugReport === 'function') {
          window.openAdimplanBugReport();
        }
      }
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp Canl\u0131 Destek',
      group: 'Destek',
      keywords: 'whatsapp canli destek yardim',
      run: function () {
        closeModal();
        var waLink = document.querySelector('a[href*="wa.me"], a[href*="whatsapp"]');
        if (waLink) {
          waLink.click();
        } else {
          window.location.href = '/index.html#destek';
        }
      }
    }
  ];

  function renderList() {
    if (!listEl) return;
    while (listEl.firstChild) {
      listEl.removeChild(listEl.firstChild);
    }
    if (filtered.length === 0) {
      var empty = document.createElement('div');
      empty.textContent = 'Sonu\u00e7 bulunamad\u0131.';
      empty.style.cssText = 'padding:18px 16px;color:#94a3b8;font-size:14px;text-align:center;';
      listEl.appendChild(empty);
      return;
    }
    if (activeIndex >= filtered.length) activeIndex = 0;
    if (activeIndex < 0) activeIndex = filtered.length - 1;

    filtered.forEach(function (cmd, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-cmdk-idx', String(idx));
      var isActive = idx === activeIndex;
      btn.style.cssText =
        'width:100%;display:flex;align-items:center;justify-content:space-between;' +
        'padding:10px 14px;border:none;border-radius:8px;cursor:pointer;text-align:left;' +
        'font-family:inherit;font-size:14px;transition:background 120ms ease;' +
        (isActive ? 'background:#eef2ff;color:#1e1b4b;font-weight:600;' : 'background:transparent;color:#0f172a;font-weight:500;');

      var left = document.createElement('span');
      left.textContent = cmd.title;

      var right = document.createElement('span');
      right.textContent = cmd.group;
      right.style.cssText = 'font-size:12px;color:#64748b;margin-left:12px;';

      btn.appendChild(left);
      btn.appendChild(right);
      btn.addEventListener('mouseenter', function () {
        activeIndex = idx;
        renderList();
      });
      btn.addEventListener('click', function () {
        cmd.run();
      });
      listEl.appendChild(btn);
    });
  }

  function applyFilter() {
    var q = norm(inputEl ? inputEl.value : '').trim();
    if (!q) {
      filtered = COMMANDS.slice();
    } else {
      filtered = COMMANDS.filter(function (c) {
        return norm(c.title + ' ' + c.keywords + ' ' + c.group).indexOf(q) !== -1;
      });
    }
    activeIndex = 0;
    renderList();
  }

  function ensureModal() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'adimplan-cmdk-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.55);' +
      'display:none;align-items:flex-start;justify-content:center;padding-top:12vh;backdrop-filter:blur(4px);';

    var box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.style.cssText =
      'width:min(560px,92vw);background:#ffffff;border-radius:14px;' +
      'box-shadow:0 24px 60px rgba(15,23,42,0.28);border:1px solid #e2e8f0;overflow:hidden;' +
      'font-family:system-ui,-apple-system,sans-serif;';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;padding:12px 16px;border-bottom:1px solid #e2e8f0;gap:10px;';

    inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.placeholder = 'Komut veya sayfa ara... (Esc kapat\u0131r)';
    inputEl.style.cssText =
      'flex:1;border:none;background:transparent;font-size:15px;color:#0f172a;font-family:inherit;box-shadow:none;';
    inputEl.addEventListener('input', applyFilter);

    var escBadge = document.createElement('button');
    escBadge.type = 'button';
    escBadge.textContent = 'ESC';
    escBadge.style.cssText =
      'font-size:11px;padding:3px 7px;border-radius:6px;border:1px solid #cbd5e1;' +
      'background:#f8fafc;color:#475569;cursor:pointer;';
    escBadge.addEventListener('click', closeModal);

    header.appendChild(inputEl);
    header.appendChild(escBadge);

    listEl = document.createElement('div');
    listEl.style.cssText = 'max-height:340px;overflow-y:auto;padding:8px;';

    box.appendChild(header);
    box.appendChild(listEl);
    overlay.appendChild(box);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });

    document.body.appendChild(overlay);
  }

  function openModal() {
    ensureModal();
    overlay.style.display = 'flex';
    inputEl.value = '';
    applyFilter();
    setTimeout(function () {
      if (inputEl) inputEl.focus();
    }, 10);
  }

  function closeModal() {
    if (overlay) {
      overlay.style.display = 'none';
    }
  }

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay && overlay.style.display === 'flex') {
        closeModal();
      } else {
        openModal();
      }
      return;
    }

    if (!overlay || overlay.style.display !== 'flex') return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) {
        activeIndex = (activeIndex + 1) % filtered.length;
        renderList();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) {
        activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
        renderList();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[activeIndex]) {
        filtered[activeIndex].run();
      }
    }
  });
})();
