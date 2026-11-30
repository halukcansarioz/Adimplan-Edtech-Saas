// Supabase istemci ayarı. Publishable key gizli değildir ve tarayıcıda görünür;
// verileri veritabanındaki RLS kuralları korur.
// Buraya ASLA service_role / secret anahtar koymayın.
window.ADIMPLAN_CONFIG = Object.freeze({
  apiUrl: 'https://adimplan-api.onrender.com',
  supabaseUrl: 'https://mkimvsmlxassitajminz.supabase.co',
  supabaseAnonKey: 'sb_publishable_duEqBEFX7FsPnbEq0uo9rg_osJiJp5D'
});
