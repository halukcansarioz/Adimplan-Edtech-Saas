# Güvenlik ve performans yol haritası

Son inceleme: 9 Aralık 2026 (Supabase danışman raporları + kod taraması). Acil bir açık bulunmadı.

## Yapıldı
- RLS kurallarında `auth.uid()` / `auth.role()` çağrıları `(select ...)` içine alındı (`037_rls_initplan_policies.sql`, 26 kural). Kuralların anlamı değişmedi.

- Dependabot açıldı; bağımlılık güncellemeleri PR olarak geliyor (Python 3.13 ve paket sürümleri #297–#303 ile güncellendi).

- 53 yabancı anahtara indeks eklendi ve `exam_catalog` okuma izni verildi (`038_fk_indexes_and_exam_catalog_grant.sql`).

- Davet önizlemesi (`039`), kurum duyuruları (`040`), veli e-posta rızası (`041`) ve haftalık veli özeti (`042`) eklendi ve canlı veritabanına uygulandı. Hepsi yalnızca fonksiyonlarla yazılır; tablolara doğrudan yazma yoktur ve RLS testleriyle (835 kontrol) sınanır.

## Sizin yapacaklarınız (panelden)
1. Supabase → Authentication → sızdırılmış şifre korumasını aç. **Bu seçenek Pro plan gerektirir; Pro'ya geçildiğinde açılacak.** O zamana kadar şifre uzunluğu Authentication ayarlarından 10–12 karaktere çıkarılabilir.
2. ~~GitHub → Settings → Code security → Dependabot alerts ve security updates'i aç.~~ **Yapıldı** (Dependabot sürüm güncelleme PR'ları gelmeye başladı).
3. Supabase → Authentication → "Confirm email" açık olsun (veli bağlantısı için gerekli).

## Sırada (ayrı inceleme ister)
- **Birden çok izinli kural (186 uyarı):** özellikle `book_progress`, `daily_mood_logs`, `mistake_vault`, `pomodoro_sessions`, `daily_question_logs`, `study_tasks`. Aynı tablo/işlem için birden çok kural her satırda ayrı hesaplanır. Kuralları birleştirmek erişim anlamını değiştirebileceği için her tablo ayrı test edilerek yapılmalı (RLS testleri bunun güvencesidir).
- **Kullanılmayan indeksler (16):** gerçek trafik oluştuktan sonra tekrar bakılmalı, şimdi silinmemeli.

## İçerik güvenlik politikası (CSP)
`vercel.json` içindeki politika şu an yalnızca raporlama modunda ve `unsafe-inline` / `unsafe-eval` izni veriyor; yani engellemiyor. Zorunlu moda geçiş planı:
1. Sayfalardaki satır içi `<script>` ve `onclick=` kullanımları dış dosyaya taşınır (çoğu sayfada var, büyük iş).
2. `unsafe-eval` kullanan kütüphaneler tespit edilir (Tailwind CDN yok; derlenmiş CSS kullanılıyor).
3. Önce `Content-Security-Policy-Report-Only` ile sıkılaştırılmış politika bir süre izlenir, sonra `Content-Security-Policy` olarak zorunlu yapılır.
Acele edilirse siteyi bozma riski yüksektir; küçük adımlarla ilerlenmeli.

## Bilinçli bırakılanlar
- `parent_*_view` görünümleri "security definer" olarak işaretlenir; tanımları yalnızca bağlı velinin öğrencisini döndürür ve `security_barrier` açıktır. Tasarım gereği.
- Giriş yapmış kullanıcıların çağırabildiği 32 `security definer` fonksiyonun çoğu bilinçli (davet kabul, veri talebi vb.); içlerinde kendi yetki kontrolleri var.
