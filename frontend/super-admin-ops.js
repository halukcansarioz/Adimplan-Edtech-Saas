(function () {
  'use strict';

  var AUDIT_KEY = 'adimplan_sa_audit_v1';
  var ANNOUNCE_KEY = 'adimplan_sa_announcements_v1';
  var FLAGS_KEY = 'adimplan_sa_feature_flags_v1';
  var CHECK_KEY = 'adimplan_sa_security_checks_v1';
  var SUB_KEY = 'ivme_saas_subs_v1';

  var NEW_TABS = ['health', 'audit', 'broadcast', 'tools', 'analytics'];

  var DEFAULT_FLAGS = [
    { id: 'score_calc', label: 'Puan Hesaplay\u0131c\u0131 (YKS/LGS)', desc: '/puan-hesapla.html arac\u0131 (TYT, AYT SAY/EA/S\u00d6Z, LGS)', enabled: true },
    { id: 'pomodoro_audio', label: 'Web Audio Pomodoro Sayac\u0131', desc: '\u00d6\u011frenci paneli 25/5 ve 50/10 zamanlay\u0131c\u0131', enabled: true },
    { id: 'program_dnd', label: 'Program S\u00fcr\u00fckle-B\u0131rak', desc: 'Haftal\u0131k programda g\u00fcnler aras\u0131 g\u00f6rev ta\u015f\u0131ma', enabled: true },
    { id: 'optical_csv', label: 'Optik CSV Okuyucu', desc: 'Toplu optik s\u0131nav CSV ayr\u0131\u015ft\u0131rma ve analiz', enabled: true },
    { id: 'parent_views', label: 'Veli G\u00fcvenli G\u00f6r\u00fcn\u00fcmleri (023)', desc: 'security_barrier g\u00f6r\u00fcn\u00fcmleri ile s\u00fctun izolasyonu', enabled: true },
    { id: 'maintenance_banner', label: 'Bak\u0131m Modu Uyar\u0131 Band\u0131', desc: 'Planl\u0131 bak\u0131m s\u0131ras\u0131nda \u00fcst bilgi band\u0131 g\u00f6ster', enabled: false }
  ];

  var SECURITY_CHECKLIST = [
    { id: 'mig_021', label: '021_product_foundation.sql uyguland\u0131 (faturaland\u0131rma, veli, bildirim, audit)' },
    { id: 'mig_022', label: '022_restore_function_grants.sql uyguland\u0131 (can_invite izni kapat\u0131ld\u0131)' },
    { id: 'mig_023', label: '023_parent_column_isolation_and_backup_quota.sql uyguland\u0131 (veli views + 25 MB kota)' },
    { id: 'confirm_email', label: 'Supabase Auth "Confirm email" ayar\u0131 aktif' },
    { id: 'service_role', label: 'SUPABASE_SERVICE_ROLE_KEY yaln\u0131zca arka u\u00e7 sunucusunda tan\u0131ml\u0131' },
    { id: 'webhook_secret', label: 'BILLING_WEBHOOK_SECRET canl\u0131 ortamda tan\u0131ml\u0131 ve do\u011fruland\u0131' }
  ];

  var PLAN_PRICES = {
    mini: { name: 'Mini (5 \u00d6\u011frenci)', monthly: 700, limit: 5 },
    baslangic: { name: 'Ba\u015flang\u0131\u00e7 (15 \u00d6\u011frenci)', monthly: 1200, limit: 15 },
    orta: { name: 'Orta (25 \u00d6\u011frenci)', monthly: 1800, limit: 25 },
    profesyonel: { name: 'Profesyonel (60 \u00d6\u011frenci)', monthly: 3000, limit: 60 }
  };

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showMsg(id, text, isErr) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.style.color = isErr ? '#dc2626' : '#059669';
  }

  function logAudit(category, detail) {
    var items = readJson(AUDIT_KEY, []);
    items.unshift({
      id: 'aud_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      at: new Date().toISOString(),
      category: category,
      detail: detail
    });
    if (items.length > 200) items = items.slice(0, 200);
    writeJson(AUDIT_KEY, items);
    renderAudit();
  }

  function storageUsageKb() {
    var total = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k) continue;
        total += k.length + (localStorage.getItem(k) || '').length;
      }
    } catch (e) {}
    return ((total * 2) / 1024).toFixed(1);
  }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // ---- Tab wiring ----
  function syncTabs(activeTab) {
    document.querySelectorAll('section[id^="tab-"]').forEach(function (sec) {
      var name = sec.id.replace('tab-', '');
      sec.classList.toggle('hidden', name !== activeTab);
    });
    document.querySelectorAll('.nav-btn[data-tab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === activeTab);
    });
    if (activeTab === 'health') {
      renderChecklist();
      renderPwaStatus();
    } else if (activeTab === 'audit') {
      renderAudit();
      renderSecurityDiagnostics();
    } else if (activeTab === 'broadcast') {
      renderAnnouncements();
      renderFlags();
    } else if (activeTab === 'tools') {
      calcSimulator(); } else if (activeTab === 'analytics') { renderAnalytics();
    }
  }

  function bindNavTabs() {
    document.querySelectorAll('.nav-btn[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-tab');
        if (NEW_TABS.indexOf(tab) !== -1) {
          syncTabs(tab);
        } else {
          NEW_TABS.forEach(function (nt) {
            var s = document.getElementById('tab-' + nt);
            if (s) s.classList.add('hidden');
          });
        }
      });
    });
  }

  // ---- 1. Health & Infrastructure ----
  async function pingBackend() {
    var statusEl = document.getElementById('saHealthStatus');
    var capsEl = document.getElementById('saCapsBadges');
    if (!statusEl) return;
    statusEl.textContent = 'Kontrol ediliyor...';
    var t0 = performance.now();
    try {
      var res = await fetch('/health', { cache: 'no-store' });
      var ms = Math.round(performance.now() - t0);
      var data = await res.json().catch(function () { return {}; });
      if (res.ok) {
        statusEl.innerHTML = '<strong style="color:#059669">\u00c7al\u0131\u015f\u0131yor (HTTP ' + res.status + ')</strong> \u2022 Yan\u0131t: ' + ms + ' ms' + (data.version ? ' \u2022 S\u00fcr\u00fcm: ' + esc(data.version) : '');
      } else {
        statusEl.innerHTML = '<strong style="color:#dc2626">Uyar\u0131 (HTTP ' + res.status + ')</strong> \u2022 Yan\u0131t: ' + ms + ' ms';
      }
      logAudit('Sistem', 'Backend /health kontrol\u00fc: HTTP ' + res.status + ' (' + ms + ' ms)');
    } catch (e) {
      statusEl.innerHTML = '<strong style="color:#d97706">Eri\u015filemedi (Yerel/Statik \u00d6nizleme)</strong>';
    }

    if (capsEl) {
      try {
        var cRes = await fetch('/api/v1/system/capabilities', { cache: 'no-store' });
        if (cRes.ok) {
          var cData = await cRes.json();
          var exams = (cData.exam_groups || cData.exams || []);
          var mods = (cData.modules || cData.active_modules || []);
          capsEl.innerHTML =
            '<div style="margin-bottom:6px"><strong>S\u0131nav Gruplar\u0131 (' + exams.length + '):</strong> ' + (exams.length ? exams.map(esc).join(', ') : '-') + '</div>' +
            '<div><strong>Aktif Mod\u00fcller (' + mods.length + '):</strong> ' + (mods.length ? mods.map(esc).join(', ') : '-') + '</div>';
        }
      } catch (e) {}
    }
  }

  async function renderPwaStatus() {
    var el = document.getElementById('saPwaStatus');
    if (!el) return;
    var swText = ('serviceWorker' in navigator) ? 'Destekleniyor' : 'Desteklenmiyor';
    var cacheNames = [];
    if ('caches' in window) {
      try { cacheNames = await caches.keys(); } catch (e) {}
    }
    el.innerHTML =
      '<div><strong>Service Worker:</strong> ' + esc(swText) + '</div>' +
      '<div><strong>Aktif \u00d6nbellekler:</strong> ' + (cacheNames.length ? cacheNames.map(esc).join(', ') : 'Kay\u0131tl\u0131 \u00f6nbellek yok') + '</div>' +
      '<div><strong>Yerel Depolama Kullan\u0131m\u0131:</strong> ' + storageUsageKb() + ' KB</div>';
  }

  function renderChecklist() {
    var host = document.getElementById('saSecurityChecklist');
    if (!host) return;
    var saved = readJson(CHECK_KEY, {});
    var done = 0;
    host.innerHTML = SECURITY_CHECKLIST.map(function (item) {
      var checked = Boolean(saved[item.id]);
      if (checked) done += 1;
      return '<label style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #e2e8f0;cursor:pointer">' +
        '<input type="checkbox" data-check-id="' + esc(item.id) + '"' + (checked ? ' checked' : '') + ' style="margin-top:3px">' +
        '<span style="font-size:13px">' + esc(item.label) + '</span></label>';
    }).join('');
    var summary = document.getElementById('saChecklistSummary');
    if (summary) summary.textContent = done + ' / ' + SECURITY_CHECKLIST.length + ' tamamland\u0131';
    host.querySelectorAll('input[data-check-id]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var cur = readJson(CHECK_KEY, {});
        cur[cb.getAttribute('data-check-id')] = cb.checked;
        writeJson(CHECK_KEY, cur);
        logAudit('G\u00fcvenlik', 'Kontrol maddesi g\u00fcncellendi: ' + cb.getAttribute('data-check-id') + ' = ' + (cb.checked ? 'Tamam' : 'A\u00e7\u0131k'));
        renderChecklist();
      });
    });
  }

  // ---- 2. Audit & Security Center ----
  function renderSecurityDiagnostics() {
    var el = document.getElementById('saSecDiag');
    if (!el) return;
    var isHttps = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    var hasClip = Boolean(navigator.clipboard && navigator.clipboard.writeText);
    el.innerHTML =
      '<div><strong>Protokol G\u00fcvenli\u011fi:</strong> ' + (isHttps ? 'G\u00fcvenli (' + esc(location.protocol) + ')' : 'HTTPS d\u0131\u015f\u0131 (' + esc(location.protocol) + ')') + '</div>' +
      '<div><strong>Pano API:</strong> ' + (hasClip ? 'Haz\u0131r' : 'K\u0131s\u0131tl\u0131') + '</div>' +
      '<div><strong>Yerel Depolama:</strong> ' + storageUsageKb() + ' KB kullan\u0131l\u0131yor</div>' +
      '<div><strong>Kay\u0131tl\u0131 G\u00fcnl\u00fck:</strong> ' + readJson(AUDIT_KEY, []).length + ' i\u015flem</div>';
  }

  function renderAudit() {
    var body = document.getElementById('saAuditBody');
    if (!body) return;
    var q = ((document.getElementById('saAuditSearch') || {}).value || '').trim().toLowerCase();
    var cat = ((document.getElementById('saAuditCat') || {}).value || '').trim();
    var items = readJson(AUDIT_KEY, []).filter(function (it) {
      if (cat && it.category !== cat) return false;
      if (q && (it.detail + ' ' + it.category).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (!items.length) {
      body.innerHTML = '<tr><td colspan="3" style="text-align:center;color:#64748b">Hen\u00fcz denetim kayd\u0131 yok.</td></tr>';
      return;
    }
    body.innerHTML = items.slice(0, 100).map(function (it) {
      var ts = it.at ? new Date(it.at).toLocaleString('tr-TR') : '-';
      return '<tr><td style="white-space:nowrap">' + esc(ts) + '</td><td><strong>' + esc(it.category) + '</strong></td><td>' + esc(it.detail) + '</td></tr>';
    }).join('');
  }

  // ---- 3. Broadcast & Feature Flags ----
  function renderAnnouncements() {
    var listEl = document.getElementById('saAnnList');
    var prevEl = document.getElementById('saAnnPreview');
    if (!listEl) return;
    var items = readJson(ANNOUNCE_KEY, []);
    var active = items.find(function (a) { return a.active; });
    if (prevEl) {
      if (active) {
        var colors = { info: '#1e293b', warning: '#1e293b', maintenance: '#1e293b', feature: '#1e293b' };
        var borders = { info: '#3b82f6', warning: '#f59e0b', maintenance: '#ef4444', feature: '#10b981' };
        prevEl.style.background = colors[active.level] || '#1e293b'; prevEl.style.color = '#e2e8f0'; prevEl.style.border = '1px solid #334155';
        prevEl.style.borderLeft = '4px solid ' + (borders[active.level] || '#3b82f6');
        prevEl.innerHTML = '<strong>' + esc(active.title) + '</strong> (' + esc(active.audience) + '): ' + esc(active.message);
      } else {
        prevEl.style.background = '#1e293b'; prevEl.style.color = '#e2e8f0'; prevEl.style.border = '1px solid #334155';
        prevEl.style.borderLeft = '4px solid #94a3b8';
        prevEl.textContent = 'Aktif platform duyurusu bulunmuyor.';
      }
    }
    if (!items.length) {
      listEl.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#64748b">Kay\u0131tl\u0131 duyuru yok.</td></tr>';
      return;
    }
    listEl.innerHTML = items.map(function (a) {
      return '<tr>' +
        '<td><strong>' + esc(a.title) + '</strong><div style="font-size:12px;color:#64748b">' + esc(a.message) + '</div></td>' +
        '<td>' + esc(a.level) + '</td>' +
        '<td>' + esc(a.audience) + '</td>' +
        '<td>' + (a.active ? '<span style="color:#059669;font-weight:600">Aktif</span>' : '<span style="color:#64748b">Pasif</span>') + '</td>' +
        '<td style="white-space:nowrap">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-ann-toggle="' + esc(a.id) + '">' + (a.active ? 'Durdur' : 'Yay\u0131nla') + '</button> ' +
          '<button type="button" class="btn btn-ghost btn-sm" data-ann-del="' + esc(a.id) + '">Sil</button>' +
        '</td></tr>';
    }).join('');
    listEl.querySelectorAll('[data-ann-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-ann-toggle');
        var cur = readJson(ANNOUNCE_KEY, []).map(function (x) {
          if (x.id === id) x.active = !x.active;
          return x;
        });
        writeJson(ANNOUNCE_KEY, cur);
        logAudit('Duyuru', 'Duyuru durumu de\u011fi\u015ftirildi (' + id + ')');
        renderAnnouncements();
      });
    });
    listEl.querySelectorAll('[data-ann-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-ann-del');
        var cur = readJson(ANNOUNCE_KEY, []).filter(function (x) { return x.id !== id; });
        writeJson(ANNOUNCE_KEY, cur);
        logAudit('Duyuru', 'Duyuru silindi (' + id + ')');
        renderAnnouncements();
      });
    });
  }

  function renderFlags() {
    var host = document.getElementById('saFlagsList');
    if (!host) return;
    var saved = readJson(FLAGS_KEY, null);
    var map = {};
    DEFAULT_FLAGS.forEach(function (f) { map[f.id] = f.enabled; });
    if (saved && typeof saved === 'object') {
      Object.keys(saved).forEach(function (k) { map[k] = Boolean(saved[k]); });
    }
    host.innerHTML = DEFAULT_FLAGS.map(function (f) {
      var on = Boolean(map[f.id]);
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #334155;flex-wrap:wrap">' +
        '<div><div style="font-weight:600;font-size:14px">' + esc(f.label) + '</div><div style="font-size:12px;color:#64748b">' + esc(f.desc) + '</div></div>' +
        '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px">' +
          '<input type="checkbox" data-flag-id="' + esc(f.id) + '"' + (on ? ' checked' : '') + '>' +
          '<span>' + (on ? 'A\u00e7\u0131k' : 'Kapal\u0131') + '</span>' +
        '</label></div>';
    }).join('');
    host.querySelectorAll('input[data-flag-id]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var fid = cb.getAttribute('data-flag-id');
        map[fid] = cb.checked;
        writeJson(FLAGS_KEY, map);
        logAudit('\u00d6zellik Bayra\u011f\u0131', fid + ' -> ' + (cb.checked ? 'A\u00e7\u0131k' : 'Kapal\u0131'));
        renderFlags();
      });
    });
  }

  // ---- 4. Backup & Revenue Simulator ----
  function calcSimulator() {
    var planEl = document.getElementById('saSimPlan');
    var orgsEl = document.getElementById('saSimOrgs');
    var yearlyEl = document.getElementById('saSimYearly');
    var outEl = document.getElementById('saSimOutput');
    if (!planEl || !orgsEl || !outEl) return;
    var plan = PLAN_PRICES[planEl.value] || PLAN_PRICES.baslangic;
    var orgs = Math.max(1, parseInt(orgsEl.value, 10) || 1);
    var isYearly = Boolean(yearlyEl && yearlyEl.checked);
    var unitMonthly = plan.monthly;
    var mrrNet = unitMonthly * orgs;
    var mrrKdv = mrrNet * 0.20;
    var mrrGross = mrrNet + mrrKdv;
    var arrGross = mrrGross * 12;
    var capacity = orgs * plan.limit;
    outEl.innerHTML =
      '<div><strong>Ayl\u0131k Net (KDV Hari\u00e7):</strong> \u20ba' + Math.round(mrrNet).toLocaleString('tr-TR') + '</div>' +
      '<div><strong>KDV (%20):</strong> \u20ba' + Math.round(mrrKdv).toLocaleString('tr-TR') + '</div>' +
      '<div><strong>Ayl\u0131k Br\u00fct MRR:</strong> <strong style="color:#059669">\u20ba' + Math.round(mrrGross).toLocaleString('tr-TR') + '</strong></div>' +
      '<div><strong>Y\u0131ll\u0131k Br\u00fct ARR:</strong> \u20ba' + Math.round(arrGross).toLocaleString('tr-TR') + '</div>' +
      '<div><strong>Toplam \u00d6\u011frenci Kapasitesi:</strong> ' + capacity.toLocaleString('tr-TR') + ' \u00f6\u011frenci</div>';
  }

  function exportFullBackup() {
    var bundle = {
      exported_at: new Date().toISOString(),
      schema_version: 1,
      subscriptions: readJson(SUB_KEY, []),
      announcements: readJson(ANNOUNCE_KEY, []),
      feature_flags: readJson(FLAGS_KEY, {}),
      security_checklist: readJson(CHECK_KEY, {}),
      audit_log: readJson(AUDIT_KEY, [])
    };
    downloadFile('adimplan-super-admin-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(bundle, null, 2), 'application/json');
    logAudit('Yedekleme', 'Tam yap\u0131land\u0131rma yede\u011fi JSON olarak indirildi');
    showMsg('saBackupMsg', 'Yedek dosyas\u0131 indirildi.', false);
  }

  function importFullBackup(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object') throw new Error('Ge\u00e7ersiz JSON');
        if (Array.isArray(parsed.subscriptions)) writeJson(SUB_KEY, parsed.subscriptions);
        if (Array.isArray(parsed.announcements)) writeJson(ANNOUNCE_KEY, parsed.announcements);
        if (parsed.feature_flags && typeof parsed.feature_flags === 'object') writeJson(FLAGS_KEY, parsed.feature_flags);
        if (parsed.security_checklist && typeof parsed.security_checklist === 'object') writeJson(CHECK_KEY, parsed.security_checklist);
        logAudit('Yedekleme', 'Yap\u0131land\u0131rma yede\u011fi i\u00e7e aktar\u0131ld\u0131 (' + file.name + ')');
        showMsg('saBackupMsg', 'Yedek ba\u015far\u0131yla y\u00fcklendi. Aboneliklerin yenilenmesi i\u00e7in sayfay\u0131 yenileyebilirsiniz.', false);
        renderAnnouncements();
        renderFlags();
        renderChecklist();
      } catch (e) {
        showMsg('saBackupMsg', 'Ge\u00e7ersiz yedek dosyas\u0131: ' + e.message, true);
      }
    };
    reader.readAsText(file);
  }

  function hookExistingForms() {
    var addForm = document.getElementById('addForm');
    if (addForm) addForm.addEventListener('submit', function () { logAudit('Abonelik', 'Yeni abone/kurum kayd\u0131 g\u00f6nderildi'); });
    var csvBtn = document.getElementById('csvBtn');
    if (csvBtn) csvBtn.addEventListener('click', function () { logAudit('Abonelik', 'Abonelikler CSV olarak d\u0131\u015fa aktar\u0131ld\u0131'); });
    var contentSave = document.getElementById('contentSave');
    if (contentSave) contentSave.addEventListener('click', function () { logAudit('CMS', 'Site i\u00e7eri\u011fi kaydetme tetiklendi'); });
    var supportSave = document.getElementById('supportSave');
    if (supportSave) supportSave.addEventListener('click', function () { logAudit('Destek', 'Destek e-postas\u0131 g\u00fcncellemesi tetiklendi'); });
  }

  function bindControls() {
    var pingBtn = document.getElementById('saPingBtn');
    if (pingBtn) pingBtn.addEventListener('click', pingBackend);

    var clearCacheBtn = document.getElementById('saClearCacheBtn');
    if (clearCacheBtn) {
      clearCacheBtn.addEventListener('click', async function () {
        if ('caches' in window) {
          var names = await caches.keys();
          await Promise.all(names.map(function (n) { return caches.delete(n); }));
        }
        logAudit('Sistem', 'Taray\u0131c\u0131 PWA \u00f6nbelle\u011fi temizlendi');
        renderPwaStatus();
      });
    }

    var auditSearch = document.getElementById('saAuditSearch');
    if (auditSearch) auditSearch.addEventListener('input', renderAudit);
    var auditCat = document.getElementById('saAuditCat');
    if (auditCat) auditCat.addEventListener('change', renderAudit);
    var auditExport = document.getElementById('saAuditExport');
    if (auditExport) {
      auditExport.addEventListener('click', function () {
        downloadFile('adimplan-audit-log.json', JSON.stringify(readJson(AUDIT_KEY, []), null, 2), 'application/json');
      });
    }
    var auditClear = document.getElementById('saAuditClear');
    if (auditClear) {
      auditClear.addEventListener('click', function () {
        writeJson(AUDIT_KEY, []);
        renderAudit();
        renderSecurityDiagnostics();
      });
    }

    var annForm = document.getElementById('saAnnForm');
    if (annForm) {
      annForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var title = (document.getElementById('saAnnTitle').value || '').trim();
        var msg = (document.getElementById('saAnnMsg').value || '').trim();
        var level = document.getElementById('saAnnLevel').value || 'info';
        var audience = document.getElementById('saAnnAudience').value || 'T\u00fcm\u00fc';
        if (!title || !msg) {
          showMsg('saAnnStatus', 'Ba\u015fl\u0131k ve mesaj zorunludur.', true);
          return;
        }
        var items = readJson(ANNOUNCE_KEY, []);
        items.unshift({
          id: 'ann_' + Date.now(),
          title: title,
          message: msg,
          level: level,
          audience: audience,
          active: true,
          created_at: new Date().toISOString()
        });
        writeJson(ANNOUNCE_KEY, items);
        annForm.reset();
        logAudit('Duyuru', 'Yeni duyuru yay\u0131nland\u0131: ' + title);
        showMsg('saAnnStatus', 'Duyuru yay\u0131nland\u0131.', false);
        renderAnnouncements();
      });
    }

    var flagsExport = document.getElementById('saFlagsExport');
    if (flagsExport) {
      flagsExport.addEventListener('click', function () {
        downloadFile('adimplan-feature-flags.json', JSON.stringify(readJson(FLAGS_KEY, {}), null, 2), 'application/json');
      });
    }

    ['saSimPlan', 'saSimOrgs', 'saSimYearly'].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) {
        node.addEventListener('input', calcSimulator);
        node.addEventListener('change', calcSimulator);
      }
    });

    var exportBtn = document.getElementById('saBackupExport');
    if (exportBtn) exportBtn.addEventListener('click', exportFullBackup);
    var importInput = document.getElementById('saBackupImport');
    if (importInput) {
      importInput.addEventListener('change', function () {
        if (importInput.files && importInput.files[0]) importFullBackup(importInput.files[0]);
      });
    } var ar = document.getElementById('saAnalyticsRefresh'); if (ar) ar.addEventListener('click', renderAnalytics); var ae = document.getElementById('saApiEndpoint'); var ap = document.getElementById('saApiPayload'); if (ae && ap) { ae.addEventListener('change', function () { ap.value = API_SAMPLE_PAYLOADS[ae.value] || ''; }); ap.value = API_SAMPLE_PAYLOADS[ae.value] || ''; } var arb = document.getElementById('saApiRunBtn'); if (arb) arb.addEventListener('click', runApiConsole);
  } var API_SAMPLE_PAYLOADS = { 'GET /health': '', 'GET /api/v1/system/capabilities': '', 'POST /api/billing/quote': JSON.stringify({ plan: 'pro', billing_cycle: 'monthly', org_count: 1, student_count: 150 }, null, 2), 'POST /api/v1/billing/check-quota': JSON.stringify({ org_id: 'demo-org', resource: 'students', requested: 25 }, null, 2) }; function renderAnalytics() { var kpisEl = document.getElementById('saAnalyticsKpis'); var barsEl = document.getElementById('saAnalyticsBars'); if (!kpisEl || !barsEl) return; var subs = readJson(SUB_KEY, []); if (!Array.isArray(subs) || !subs.length) { kpisEl.innerHTML = '<p class="muted">Hen\u00fcz kay\u0131tl\u0131 kurum aboneli\u011fi yok. Abonelik eklendik\u00e7e canl\u0131 analitik burada hesaplan\u0131r.</p>'; barsEl.innerHTML = '<p class="muted">G\u00f6sterilecek plan geliri verisi bulunamad\u0131.</p>'; return; } var totalOrgs = subs.length; var paidOrgs = 0; var totalRev = 0; var totalStudents = 0; var planTotals = {}; subs.forEach(function (s) { var plan = (s && s.plan ? String(s.plan) : 'free').toLowerCase(); var price = Number(s && (s.monthly_price != null ? s.monthly_price : (s.price != null ? s.price : (PLAN_PRICES && PLAN_PRICES[plan] ? PLAN_PRICES[plan] : 0)))) || 0; var students = Number(s && (s.students != null ? s.students : (s.student_count != null ? s.student_count : (s.max_students != null ? s.max_students : 0)))) || 0; if (price > 0) paidOrgs += 1; totalRev += price; totalStudents += students; planTotals[plan] = (planTotals[plan] || 0) + price; }); var paidRate = totalOrgs ? Math.round((paidOrgs / totalOrgs) * 100) : 0; var arpa = totalOrgs ? Math.round(totalRev / totalOrgs) : 0; kpisEl.innerHTML = '<div class="kpi-card"><div class="kpi-label">Toplam Kurum</div><div class="kpi-value">' + totalOrgs + '</div></div><div class="kpi-card"><div class="kpi-label">\u00dccretli Oran</div><div class="kpi-value">%' + paidRate + '</div></div><div class="kpi-card"><div class="kpi-label">ARPA (Kurum Ba\u015f\u0131)</div><div class="kpi-value">\u20ba' + arpa.toLocaleString('tr-TR') + '</div></div><div class="kpi-card"><div class="kpi-label">Toplam \u00d6\u011frenci</div><div class="kpi-value">' + totalStudents.toLocaleString('tr-TR') + '</div></div>'; var maxBar = Math.max.apply(null, Object.keys(planTotals).map(function (k) { return planTotals[k]; }).concat([1])); barsEl.innerHTML = Object.keys(planTotals).map(function (plan) { var val = planTotals[plan]; var pct = Math.round((val / maxBar) * 100); return '<div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;"><strong>' + esc(plan.toUpperCase()) + '</strong><span>\u20ba' + val.toLocaleString('tr-TR') + '</span></div><div style="height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#2563eb;border-radius:999px;"></div></div></div>'; }).join(''); } function runApiConsole() { var sel = document.getElementById('saApiEndpoint'); var payloadEl = document.getElementById('saApiPayload'); var metaEl = document.getElementById('saApiMeta'); var outEl = document.getElementById('saApiOutput'); if (!sel || !metaEl || !outEl) return; var val = sel.value || 'GET /health'; var parts = val.split(' '); var method = parts[0]; var path = parts.slice(1).join(' '); var opts = { method: method, headers: { 'Content-Type': 'application/json' }, cache: 'no-store' }; if (method !== 'GET' && payloadEl && payloadEl.value.trim()) { try { JSON.parse(payloadEl.value); opts.body = payloadEl.value; } catch (e) { metaEl.textContent = 'Ge\u00e7ersiz JSON g\u00f6vdesi'; outEl.textContent = String(e && e.message ? e.message : e); return; } } var t0 = performance.now(); metaEl.textContent = '\u0130stek g\u00f6nderiliyor...'; fetch(path, opts).then(function (res) { var ms = Math.round(performance.now() - t0); metaEl.textContent = 'Durum: ' + res.status + ' ' + res.statusText + ' \u2022 S\u00fcre: ' + ms + ' ms'; return res.text(); }).then(function (txt) { try { outEl.textContent = JSON.stringify(JSON.parse(txt), null, 2); } catch (e) { outEl.textContent = txt || '(bo\u015f yan\u0131t)'; } }).catch(function (err) { var ms = Math.round(performance.now() - t0); metaEl.textContent = 'Hata \u2022 S\u00fcre: ' + ms + ' ms'; outEl.textContent = String(err && err.message ? err.message : err); }); }
  function mountUi() { var navBtn = document.querySelector('.nav-btn[data-tab="cms"]') || document.querySelector('.nav-btn[data-tab]'); if (navBtn && navBtn.parentElement) { [['health', 'Sistem Sa\u011fl\u0131\u011f\u0131'], ['audit', 'Denetim & G\u00fcvenlik'], ['broadcast', 'Duyurular & Bayraklar'], ['tools', 'Yedek & Ara\u00e7lar', ['analytics', 'Analitik & API Testi']]].forEach(function (t) { if (!document.querySelector('.nav-btn[data-tab="' + t[0] + '"]')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'nav-btn'; b.setAttribute('data-tab', t[0]); b.textContent = t[1]; navBtn.parentElement.appendChild(b); } }); } var cms = document.getElementById('tab-cms'); if (!cms || document.getElementById('tab-health')) return; var html = '<section id="tab-health" class="hidden space-y-6"><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><div class="flex flex-wrap items-center justify-between gap-3 mb-4"><h2 class="text-xl font-black text-slate-900">Sistem Sa\u011fl\u0131\u011f\u0131</h2><div class="flex" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><button id="saPingBtn" type="button" class="btn-secondary">API Kontrol Et</button><button id="saClearCacheBtn" type="button" class="btn-secondary">SW & \u00d6nbellek Temizle</button></div></div><div id="saHealthStatus" class="mb-3"></div><div id="saCapsBadges" class="flex flex-wrap gap-2 mb-3"></div><div id="saPwaStatus" class="text-xs text-slate-600"></div></div><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><div class="flex items-center justify-between mb-3"><h3 class="text-lg font-bold text-slate-900">G\u00fcvenlik Kontrol Listesi</h3><span id="saChecklistSummary" class="text-xs font-bold text-slate-600"></span></div><div id="saSecurityChecklist" class="space-y-2"></div></div></section><section id="tab-audit" class="hidden space-y-6"><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><h2 class="text-xl font-black text-slate-900 mb-3">G\u00fcvenlik Tan\u0131lama</h2><div id="saSecDiag"></div></div><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><div class="flex flex-wrap items-center justify-between gap-3 mb-4"><h2 class="text-xl font-black text-slate-900">Denetim Kay\u0131tlar\u0131</h2><div class="flex" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><input id="saAuditSearch" type="text" placeholder="Ara..." class="input-field"><select id="saAuditCat" class="input-field"><option value="">T\u00fcm\u00fc</option><option value="auth">Auth</option><option value="org">Kurum</option><option value="plan">Plan</option><option value="cms">CMS</option><option value="broadcast">Duyuru</option><option value="backup">Yedek</option><option value="system">Sistem</option></select><button id="saAuditExport" type="button" class="btn-secondary">CSV \u0130ndir</button><button id="saAuditClear" type="button" class="btn-secondary">Temizle</button></div></div><div class="overflow-x-auto"><table class="w-full text-left"><thead><tr><th>Zaman</th><th>Kategori</th><th>Detay</th></tr></thead><tbody id="saAuditBody"></tbody></table></div></div></section><section id="tab-broadcast" class="hidden space-y-6"><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><h2 class="text-xl font-black text-slate-900 mb-4">Duyurular</h2><form id="saAnnForm" class="space-y-3 mb-4"><input id="saAnnTitle" type="text" placeholder="Ba\u015fl\u0131k" class="input-field w-full"><textarea id="saAnnMsg" placeholder="Mesaj" class="input-field w-full"></textarea><div class="flex" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><select id="saAnnLevel" class="input-field"><option value="info">Bilgi</option><option value="warning">Uyar\u0131</option><option value="maintenance">Bak\u0131m</option><option value="feature">Yeni \u00d6zellik</option></select><select id="saAnnAudience" class="input-field"><option value="all">T\u00fcm\u00fc</option><option value="admin">Y\u00f6neticiler</option><option value="coach">Ko\u00e7lar</option><option value="student">\u00d6\u011frenciler</option></select><button type="submit" class="btn-primary">Yay\u0131nla</button></div><div id="saAnnStatus" class="text-xs"></div></form><div id="saAnnPreview" class="mb-4" style="background:#1e293b;border:1px solid #334155;color:#e2e8f0;padding:12px 16px;border-radius:10px;"></div><div class="overflow-x-auto"><table class="w-full text-left"><thead><tr><th>Duyuru</th><th>Seviye</th><th>Hedef</th><th>Durum</th><th>\u0130\u015flem</th></tr></thead><tbody id="saAnnList"></tbody></table></div></div><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><div class="flex items-center justify-between mb-3"><h3 class="text-lg font-bold text-slate-900">\u00d6zellik Bayraklar\u0131</h3><button id="saFlagsExport" type="button" class="btn-secondary">JSON \u0130ndir</button></div><div id="saFlagsList" class="space-y-2" style="background:#1e293b;border:1px solid #334155;color:#e2e8f0;padding:12px 16px;border-radius:12px;"></div></div></section><section id="tab-tools" class="hidden space-y-6"><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><h2 class="text-xl font-black text-slate-900 mb-4">Gelir & Kapasite Sim\u00fclat\u00f6r\u00fc</h2><div class="flex mb-4" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><select id="saSimPlan" class="input-field"><option value="baslangic">Ba\u015flang\u0131\u00e7</option><option value="orta">Orta</option><option value="profesyonel">Profesyonel</option></select><input id="saSimOrgs" type="number" min="1" value="10" class="input-field"><label class="flex items-center gap-2 text-sm"><input id="saSimYearly" type="checkbox"> Y\u0131ll\u0131k (12 Ay)</label></div><div id="saSimOutput"></div></div><div class="card" style="background:#111827;border:1px solid #1f2937;padding:20px;border-radius:16px;margin-bottom:16px;"><h2 class="text-xl font-black text-slate-900 mb-4">Yedekleme & Geri Y\u00fckleme</h2><div class="flex" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><button id="saBackupExport" type="button" class="btn-primary">Tam Yedek \u0130ndir</button><input id="saBackupImport" type="file" accept=".json,application/json" class="text-sm"><div id="saBackupMsg" class="text-xs"></div></div></div></section><section id="tab-analytics" class="tab-content hidden"><div class="grid gap-6"><div class="card p-5 space-y-4"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-lg font-bold text-slate-900">Canl\u0131 Abonelik & Gelir Analiti\u011fi</h2><p class="text-xs text-slate-500">Yerel abonelik kay\u0131tlar\u0131ndan canl\u0131 kurum, \u00fccretli oran ve ARPA hesaplamas\u0131.</p></div><button type="button" id="saAnalyticsRefresh" class="btn-secondary text-xs px-3 py-1.5">Yenile</button></div><div id="saAnalyticsKpis" class="grid grid-cols-2 sm:grid-cols-4 gap-3"></div><div id="saAnalyticsBars" class="space-y-2 pt-2"></div></div><div class="card p-5 space-y-4"><div><h2 class="text-lg font-bold text-slate-900">Arka U\u00e7 API Test Konsolu</h2><p class="text-xs text-slate-500">Canl\u0131 u\u00e7 noktalara JSON istekleri g\u00f6nderip yan\u0131t ve gecikme s\u00fcresini inceleyin.</p></div><div class="grid gap-3"><select id="saApiEndpoint" class="input text-sm"><option value="GET /health">GET /health</option><option value="GET /api/v1/system/capabilities">GET /api/v1/system/capabilities</option><option value="POST /api/billing/quote">POST /api/billing/quote</option><option value="POST /api/v1/billing/check-quota">POST /api/v1/billing/check-quota</option></select><textarea id="saApiPayload" rows="5" class="input font-mono text-xs" placeholder="POST istekleri i\u00e7in JSON g\u00f6vdesi..."></textarea><div class="flex flex-wrap items-center justify-between gap-3"><button type="button" id="saApiRunBtn" class="btn-primary text-xs px-4 py-2">\u0130ste\u011fi G\u00f6nder</button><div id="saApiMeta" class="text-xs text-slate-500"></div></div><pre id="saApiOutput" style="overflow-x:auto;max-width:100%;" class="p-3 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono whitespace-pre"></pre></div></div></div></section>'; cms.insertAdjacentHTML('afterend', html); }
  function init() { mountUi();
    bindNavTabs();
    bindControls();
    hookExistingForms();
    renderChecklist();
    renderAudit();
    renderAnnouncements();
    renderFlags();
    calcSimulator();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
