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
