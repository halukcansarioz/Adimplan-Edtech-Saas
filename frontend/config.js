// Supabase istemci ayarı. Publishable key gizli değildir ve tarayıcıda görünür;
// verileri veritabanındaki RLS kuralları korur.
// Buraya ASLA service_role / secret anahtar koymayın.
window.ADIMPLAN_CONFIG = Object.freeze({
  apiUrl: 'https://adimplan-api.onrender.com',
  supabaseUrl: 'https://mkimvsmlxassitajminz.supabase.co',
  supabaseAnonKey: 'sb_publishable_duEqBEFX7FsPnbEq0uo9rg_osJiJp5D'
});

// API adresi tek yerden okunur. Giriş bilgisi (token) taşıyan istekler bu adrese gider;
// bu yüzden tarayıcıdaki ivme_api_url kaydı yalnızca yerel geliştirmede (localhost) geçerlidir.
window.adimplanApiBase = function () {
  var base = window.ADIMPLAN_CONFIG.apiUrl;
  try {
    var host = location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      var override = localStorage.getItem('ivme_api_url');
      if (override && /^https?:\/\//i.test(override.trim())) base = override.trim();
    }
  } catch (e) {}
  return String(base).trim().replace(/\/+$/, '');
};

window.adimplanGetAccessToken = async function () {
  try {
    var cfg = window.ADIMPLAN_CONFIG || {};
    var sb = window.__adimplanAuthClient;
    if (!sb && window.supabase && typeof window.supabase.createClient === 'function') {
      sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      window.__adimplanAuthClient = sb;
    }
    if (sb && sb.auth && typeof sb.auth.getSession === 'function') {
      var result = await sb.auth.getSession();
      var token = result && result.data && result.data.session &&
        result.data.session.access_token;
      if (token) return token;
    }
  } catch (e) {}

  try {
    var keys = Object.keys(localStorage).filter(function (key) {
      return /^sb-.+-auth-token$/.test(key);
    });
    for (var i = 0; i < keys.length; i += 1) {
      var parsed = JSON.parse(localStorage.getItem(keys[i]) || 'null');
      var token = parsed && (parsed.access_token || (parsed.currentSession && parsed.currentSession.access_token));
      if (token) return token;
    }
  } catch (e) {}
  return '';
};
