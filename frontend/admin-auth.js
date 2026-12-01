// Yönetici panellerinin girişi (Supabase Auth).
// Proje adresi bilerek koda sabitlendi: localStorage'dan okunsaydı başka bir
// projedeki hesapla bu kapıdan geçilebilirdi. Publishable key gizli değildir;
// verileri veritabanındaki RLS kuralları korur. Buraya asla service_role
// anahtarı koymayın.
// Not: bu statik bir sayfadır. Bu kapı arayüze girişi denetler; sunucudaki
// verilerin güvenliği yine RLS'e dayanır. Yetki kurulumu: supabase/ADMIN_SETUP.md
(function () {
  'use strict';
  const URL_ = 'https://mkimvsmlxassitajminz.supabase.co';
  const KEY = 'sb_publishable_duEqBEFX7FsPnbEq0uo9rg_osJiJp5D';
  const storeKey = (kind) => 'adimplan_auth_' + kind;

  async function call(path, options, token) {
    const headers = { apikey: KEY, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    try {
      return await fetch(URL_ + path, Object.assign({ headers }, options));
    } catch (e) {
      throw new Error('Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.');
    }
  }

  // Kullanıcı ve rol her seferinde sunucudan okunur; tarayıcıdaki bilgiye güvenilmez.
  async function authorize(kind, token) {
    const userRes = await call('/auth/v1/user', {}, token);
    if (!userRes.ok) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const user = await userRes.json();
    let allowed = false;
    if (kind === 'platform') {
      allowed = !!(user.app_metadata && user.app_metadata.platform_admin === true);
    } else if (kind === 'owner' && user.id) {
      const res = await call(
        '/rest/v1/memberships?select=id&role=eq.owner&limit=1&user_id=eq.' + encodeURIComponent(user.id),
        {}, token);
      if (!res.ok) throw new Error('Yetki kontrol edilemedi. Daha sonra tekrar deneyin.');
      const rows = await res.json();
      allowed = Array.isArray(rows) && rows.length > 0;
    }
    if (!allowed) throw new Error('Bu hesabın bu panele erişim yetkisi yok.');
    return { email: user.email || '' };
  }

  async function login(kind, email, password) {
    if (!email || !password) throw new Error('E-posta ve şifre girin.');
    const res = await call('/auth/v1/token?grant_type=password', {
      method: 'POST', body: JSON.stringify({ email, password })
    });
    if (res.status === 429) throw new Error('Çok fazla deneme. Biraz bekleyin.');
    if (!res.ok) throw new Error('E-posta veya şifre hatalı.');
    const token = (await res.json()).access_token;
    const user = await authorize(kind, token);
    sessionStorage.setItem(storeKey(kind), token);
    return user;
  }

  // Sayfa yenilendiğinde: geçerli ve yetkili bir oturum yoksa null döner.
  async function restore(kind) {
    const token = sessionStorage.getItem(storeKey(kind));
    if (!token) return null;
    try {
      return await authorize(kind, token);
    } catch (e) {
      sessionStorage.removeItem(storeKey(kind));
      return null;
    }
  }

  function logout(kind) {
    const token = sessionStorage.getItem(storeKey(kind));
    sessionStorage.removeItem(storeKey(kind));
    if (token) call('/auth/v1/logout?scope=local', { method: 'POST' }, token).catch(() => {});
  }

  // Yetki her çağrıda veritabanında yeniden denetlenir; burada yalnızca oturum eklenir.
  async function rpc(kind, name, args) {
    const token = sessionStorage.getItem(storeKey(kind));
    if (!token) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const res = await call('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args || {}) }, token);
    if (res.status === 401) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error((data && data.message) || 'İşlem tamamlanamadı.');
    return data;
  }

  async function auditLogs(kind, limit) {
    const token = sessionStorage.getItem(storeKey(kind));
    if (!token) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const userResponse = await call('/auth/v1/user', {}, token);
    if (!userResponse.ok) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const user = await userResponse.json();
    const membershipResponse = await call(
      '/rest/v1/memberships?select=tenant_id&role=eq.owner&limit=1&user_id=eq.' + encodeURIComponent(user.id),
      {}, token);
    if (!membershipResponse.ok) throw new Error('Kurum yetkisi kontrol edilemedi.');
    const memberships = await membershipResponse.json();
    if (!Array.isArray(memberships) || !memberships.length) throw new Error('Kurum sahibi yetkisi gerekli.');
    const size = Math.min(100, Math.max(1, Number(limit) || 30));
    const path = '/rest/v1/audit_logs?select=created_at,actor_role,action,entity_table,entity_id,changed_fields' +
      '&tenant_id=eq.' + encodeURIComponent(memberships[0].tenant_id) +
      '&order=created_at.desc&limit=' + size;
    const response = await call(path, {}, token);
    if (!response.ok) throw new Error('Denetim kayıtları yüklenemedi. Migration ve erişim yetkisini kontrol edin.');
    return response.json();
  }

  async function subscriptionStatus(kind) {
    const token = sessionStorage.getItem(storeKey(kind));
    if (!token) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const userResponse = await call('/auth/v1/user', {}, token);
    if (!userResponse.ok) throw new Error('Oturum süresi doldu. Tekrar giriş yapın.');
    const user = await userResponse.json();
    const membershipResponse = await call(
      '/rest/v1/memberships?select=tenant_id&role=eq.owner&limit=1&user_id=eq.' + encodeURIComponent(user.id),
      {}, token);
    if (!membershipResponse.ok) throw new Error('Kurum yetkisi kontrol edilemedi.');
    const memberships = await membershipResponse.json();
    if (!Array.isArray(memberships) || !memberships.length) throw new Error('Kurum sahibi yetkisi gerekli.');
    const path = '/rest/v1/subscriptions?select=plan_code,student_limit,status,billing_provider,current_period_end,updated_at' +
      '&tenant_id=eq.' + encodeURIComponent(memberships[0].tenant_id) + '&limit=1';
    const response = await call(path, {}, token);
    if (!response.ok) throw new Error('Sunucu aboneliği okunamadı. Migration ve erişim yetkisini kontrol edin.');
    const rows = await response.json();
    return Array.isArray(rows) ? rows[0] || null : null;
  }

  function setupAdminExtras() {
    const status = document.getElementById('sbStatus');
    const app = document.getElementById('appShell');
    const fullAudit = document.getElementById('fullAudit');
    const billingSummary = document.getElementById('billingSummary');
    if (!status || !app || !fullAudit || !billingSummary) return;

    const tools = document.createElement('div');
    tools.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px';
    const historySelect = document.createElement('select');
    historySelect.setAttribute('aria-label', 'Yedek geçmişi');
    historySelect.style.cssText = 'max-width:360px;min-width:220px';
    const refresh = document.createElement('button');
    refresh.type = 'button';
    refresh.className = 'btn';
    refresh.textContent = 'Geçmişi Yenile';
    const restoreButton = document.createElement('button');
    restoreButton.type = 'button';
    restoreButton.className = 'btn btn-primary';
    restoreButton.textContent = 'Seçili Yedeği Geri Yükle';
    tools.appendChild(historySelect);
    tools.appendChild(refresh);
    tools.appendChild(restoreButton);
    status.parentNode.appendChild(tools);
    const serverBilling = document.createElement('div');
    serverBilling.style.cssText = 'margin-top:12px;padding:12px;border:1px solid var(--bd);border-radius:10px;font-size:13px';
    serverBilling.textContent = 'Sunucu aboneliği yükleniyor...';
    billingSummary.parentNode.insertBefore(serverBilling, billingSummary.nextSibling);

    async function loadVersions() {
      const workspaceKey = localStorage.getItem('ivme_workspace_key') || '';
      if (workspaceKey.length < 24) throw new Error('Önce Çalışma Alanı anahtarını ayarlayıp yedek oluşturun.');
      const rows = await rpc('owner', 'list_workspace_snapshot_versions', { p_workspace_key: workspaceKey });
      if (!Array.isArray(rows)) throw new Error('Yedek geçmişi okunamadı.');
      historySelect.textContent = '';
      rows.forEach(function (version) {
        const option = document.createElement('option');
        option.value = version.id;
        option.textContent = new Date(version.created_at).toLocaleString('tr-TR') +
          ' · ' + Math.ceil(Number(version.size_bytes || 0) / 1024) + ' KB';
        historySelect.appendChild(option);
      });
      if (!rows.length) throw new Error('Bu çalışma alanı için yedek geçmişi bulunamadı.');
    }

    refresh.addEventListener('click', async function () {
      refresh.disabled = true;
      try {
        await loadVersions();
        status.textContent = 'Son 10 bulut yedeği listelendi.';
      } catch (error) {
        status.textContent = error.message || 'Yedek geçmişi yüklenemedi.';
      } finally {
        refresh.disabled = false;
      }
    });

    restoreButton.addEventListener('click', async function () {
      const versionId = historySelect.value;
      const workspaceKey = localStorage.getItem('ivme_workspace_key') || '';
      if (!versionId) {
        status.textContent = 'Geri yüklemek için önce bir yedek seçin.';
        return;
      }
      if (!window.confirm('Seçili yedek çalışma alanındaki mevcut verinin yerine yüklensin mi? Mevcut sürüm ayrıca geçmişe kaydedilir.')) return;
      restoreButton.disabled = true;
      try {
        await rpc('owner', 'restore_workspace_snapshot', {
          p_workspace_key: workspaceKey,
          p_version_id: versionId
        });
        if (typeof window.pullSupabase !== 'function') throw new Error('Yerel geri yükleme işlemi kullanılamıyor.');
        await window.pullSupabase();
      } catch (error) {
        status.textContent = error.message || 'Yedek geri yüklenemedi.';
      } finally {
        restoreButton.disabled = false;
      }
    });

    async function refreshAudit() {
      try {
        const entries = await auditLogs('owner', 50);
        fullAudit.textContent = '';
        if (!entries.length) {
          fullAudit.textContent = 'Henüz sunucu denetim kaydı yok.';
          return;
        }
        entries.forEach(function (entry) {
          const row = document.createElement('div');
          row.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--bd);font-size:13px';
          const action = document.createElement('strong');
          action.textContent = entry.action + ' · ' + entry.entity_table;
          const details = document.createElement('span');
          details.textContent = ' — ' + (entry.entity_id || '') + ' · ' +
            (Array.isArray(entry.changed_fields) ? entry.changed_fields.join(', ') : '') +
            ' · ' + (entry.actor_role || 'system') +
            ' · ' + new Date(entry.created_at).toLocaleString('tr-TR');
          row.appendChild(action);
          row.appendChild(details);
          fullAudit.appendChild(row);
        });
      } catch (error) {
        fullAudit.textContent = error.message || 'Sunucu denetim kayıtları yüklenemedi.';
      }
    }

    async function refreshSubscription() {
      try {
        const subscription = await subscriptionStatus('owner');
        serverBilling.textContent = subscription
          ? 'Kalıcı abonelik: ' + (subscription.plan_code || 'plan belirtilmemiş') +
            ' · ' + (subscription.status || 'durum belirtilmemiş') +
            ' · ' + (subscription.student_limit == null ? 'kota belirtilmemiş' : subscription.student_limit + ' öğrenci') +
            (subscription.current_period_end ? ' · dönem sonu ' + new Date(subscription.current_period_end).toLocaleDateString('tr-TR') : '')
          : 'Sunucuda henüz doğrulanmış abonelik kaydı yok.';
      } catch (error) {
        serverBilling.textContent = error.message || 'Sunucu aboneliği yüklenemedi.';
      }
    }

    let wasVisible = !app.classList.contains('hidden');
    const observer = new MutationObserver(function () {
      const isVisible = !app.classList.contains('hidden');
      if (isVisible && !wasVisible) {
        refreshAudit();
        refreshSubscription();
      }
      wasVisible = isVisible;
    });
    observer.observe(app, { attributes: true, attributeFilter: ['class'] });
    if (wasVisible) {
      refreshAudit();
      refreshSubscription();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAdminExtras);
  } else {
    setupAdminExtras();
  }

  // Eski sürümün düz metin yönetici şifresini tarayıcıdan sil.
  localStorage.removeItem('ivme_admin_pass');

  window.AdminAuth = { login, restore, logout, rpc, auditLogs, subscriptionStatus };
})();
