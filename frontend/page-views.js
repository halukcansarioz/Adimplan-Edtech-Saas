// Kişisel veri tutmayan sayfa sayacı: yalnızca sayfa yolu ve rol türü gönderilir.
// Oturum başına her sayfa bir kez sayılır; demo hesapta ve hata durumunda sessizce çalışmaz.
(function () {
  'use strict';

  function roleKind() {
    try {
      var user = JSON.parse(localStorage.getItem('ivme_user') || 'null');
      var role = String((user && user.role) || '').toLowerCase();
      if (role.indexOf('veli') !== -1) return 'parent';
      if (role.indexOf('öğrenci') !== -1 || role.indexOf('ogrenci') !== -1) return 'student';
      if (role.indexOf('kurum') !== -1 || role.indexOf('sahip') !== -1) return 'owner';
      if (role.indexOf('koç') !== -1 || role.indexOf('koc') !== -1) return 'coach';
    } catch (_e) {
      // yoksay
    }
    return 'visitor';
  }

  async function count() {
    try {
      if (localStorage.getItem('ivme_demo') === 'true') return;
      var key = 'ap_pv_' + location.pathname;
      if (sessionStorage.getItem(key) === '1') return;
      var client = window.AdimplanSync && window.AdimplanSync.getClient && window.AdimplanSync.getClient();
      if (!client || !client.rpc) return;
      sessionStorage.setItem(key, '1');
      await client.rpc('record_page_view', { p_path: location.pathname.slice(0, 200), p_role: roleKind() });
    } catch (_e) {
      // Sayaç hiçbir zaman sayfayı bozmamalı.
    }
  }

  window.AdimplanPageViews = { count: count };
  setTimeout(count, 1500);
})();
