# AdımPlan Canlı Yayın (Production) Kurulum Kontrol Listesi

Bu rehber, AdımPlan EdTech SaaS platformunun canlı ortama alınması için izlenmesi gereken adımları özetler.

---

## 1. Supabase SQL Editor Göçleri ve RLS Doğrulama

Depodaki `supabase/migrations/` dizininde **33 SQL dosyası** vardır. Önekler `001`–`028` aralığındadır; `010`, `011`, `012` ve `013` öneklerinin her biri iki dosyada kullanılmıştır. Bu nedenle aşağıdaki liste yalnızca envanterdir; sayısal öneke bakarak çalıştırma sırası varsaymayın.

Önce Supabase projenizin uygulanmış migration geçmişini ve mevcut şemasını kontrol edin. Üretim veritabanında migration'ları körlemesine yeniden çalıştırmayın. Dosya adları, daha önce uygulanmış olabilecek veritabanı kayıtlarını bozmamak için değiştirilmemiştir.

1. `001_initial_schema_rls.sql`
2. `002_full_27_modules_rls.sql`
3. `003_workspace_snapshots.sql`
4. `004_security_hardening.sql`
5. `005_role_based_access.sql`
6. `006_private_staff_notes.sql`
7. `007_restrict_staff_lookup.sql`
8. `008_students_without_accounts.sql`
9. `009_full_panels_rls.sql`
10. `010_organization_requests.sql`
11. `010_site_settings_cms.sql`
12. `011_billing_invites_attendance.sql`
13. `011_invitations.sql`
14. `012_coach_student_messages.sql`
15. `012_member_privacy.sql`
16. `013_revoke_anon_function_exec.sql`
17. `013_student_log_grants.sql`
18. `014_workspace_snapshot_owners.sql`
19. `015_kvkk_records.sql`
20. `016_study_task_grants.sql`
21. `017_exam_attempts_students.sql`
22. `018_private_messages.sql`
23. `019_support_contact.sql`
24. `020_site_content.sql`
25. `021_product_foundation.sql`
26. `022_restore_function_grants.sql`
27. `023_parent_column_isolation_and_backup_quota.sql`
28. `024_student_topic_progress.sql`
29. `025_student_goals_resources.sql`
30. `026_session_ledger.sql`
31. `027_session_ledger_delta_sessions.sql`
32. `028_product_feedback.sql`

**Not:** `005_role_based_access.sql` sonrasında `006_private_staff_notes.sql` gelir; her migration dosyasındaki bağımlılık açıklamalarını da kontrol edin. Supabase CLI kullanıyorsanız yinelenen migration önekleri CLI sürümleme gereksinimleriyle çakışabilir; veritabanı geçmişi incelenmeden migration dosyalarını yeniden adlandırmayın.

### RLS (Row Level Security) Doğrulama Adımları
- [x] **Authentication > Policies** veya **Table Editor** üzerinden yeni eklenen tüm tablolarda RLS'in (`Enable RLS`) aktif olduğunu doğrulayın. _13 Aralık 2026: `public` şemasındaki 52 tablonun 52'sinde RLS açık; `anon` rolünün hiçbir tabloda SELECT yetkisi yok._
- [ ] `service_role` anahtarının yalnızca backend sunucusunda kullanıldığından, istemci tarafına sızdırılmadığından emin olun.
- [ ] Koç, öğrenci ve yönetici rolleri için `SELECT / INSERT / UPDATE` politikalarını test kullanıcılarıyla doğrulayın. _Otomatik: `tests/rls/isolation.test.mjs` (835 kontrol) her PR'da çalışır._
- [ ] `021_product_foundation.sql` sonrasında veli hesabının yalnızca kendisine bağlanan öğrencileri okuyabildiğini; başka veli/kurum kayıtlarına erişemediğini test edin.
- [ ] `notifications`, `audit_logs` ve `workspace_snapshot_versions` tablolarında RLS ve rol/grant sınırlarını doğrulayın; yedek RPC'lerinin yalnızca oturum sahibi koç/sahip tarafından çağrıldığını test edin.

---

## 2. Render Backend Ortam Değişkenleri Tablosu

Render Web Service panelindeki **Environment > Environment Variables** bölümüne aşağıdaki değişkenleri ekleyin:

| Değişken Adı | Açıklama | Zorunluluk |
| :--- | :--- | :--- |
| `APP_ENV` | Üretim ortamı; Supabase ayarı eksikse API başlangıcını engeller | `production` olarak zorunlu |
| `SUPABASE_URL` | Supabase proje URL adresi | Zorunlu |
| `SUPABASE_ANON_KEY` | Supabase genel (anon) API anahtarı | Zorunlu |
| `SUPABASE_SERVICE_ROLE_KEY` | İmzalı faturalandırma webhook'unun yalnızca backend'den Supabase RPC çağırması için; frontend'e koymayın | Webhook için zorunlu |
| `RESEND_API_KEY` | Gerçek e-posta gönderimi için Resend anahtarı | Yalnızca gerçek e-posta için |
| `SENTRY_DSN` | Backend hata izleme projesinin DSN değeri | Üretimde önerilir |
| `REDIS_URL` | Birden fazla backend örneği için paylaşılan rate limit deposu | Yatay ölçeklemede gerekli |
| `BILLING_WEBHOOK_SECRET` | Webhook HMAC-SHA256 imzasını doğrular; üretimde yoksa webhook 503 döndürür | Webhook için zorunlu |
| `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` | İsteğe bağlı yorumlayıcı; anahtar yoksa deterministik yorum kullanılır | Gerekli değil |
| `STRIPE_SECRET_KEY` / `IYZICO_API_KEY` | Ödeme sağlayıcısı anahtarları; mevcut bağlı API'de canlı ödeme akışı etkin değil | Gerekli değil |

- [ ] Tüm değişkenler girildikten sonra **Manual Deploy > Deploy latest commit** ile servisi yeniden başlatın.
- [ ] `/health` veya `/docs` uç noktasının `200 OK` döndürdüğünü doğrulayın.
- [ ] `SENTRY_DSN` ayarlıysa test hatasının Sentry projesinde göründüğünü; değilse sunucu loglarının erişilebilir olduğunu doğrulayın.
- [ ] Birden fazla backend örneği çalışıyorsa `REDIS_URL` bağlantısını ve paylaşılan rate limit davranışını doğrulayın.

---

## 3. Vercel Dağıtım, Önbellek ve PWA Kontrolü

- [ ] **Vercel Dashboard** üzerinden `main` dalının hatasız derlenip yayınlandığını kontrol edin.
- [ ] **Environment / Rewrites** ayarlarının Render backend URL'sine doğru yönlendirildiğini doğrulayın.
- [ ] Tarayıcıda **Application > Service Workers** sekmesinden güncel `CACHE_NAME` sürümünün (`frontend/sw.js` içindeki `adimplan-pwa-vNNN`) aktifleştiğini kontrol edin.
- [ ] Eski önbelleğin temizlendiğini görmek için gizli pencerede sert yenileme (`Ctrl+Shift+R` / `Cmd+Shift+R`) yapın.
- [ ] PWA `manifest.json` ve ikonların hatasız yüklendiğini doğrulayın.

---

## 4. Canlı Smoke Test Listesi

- [ ] **Giriş & Kayıt:** Öğrenci ve koç hesaplarıyla giriş/çıkış işlemlerinin çalıştığını doğrulayın.
- [ ] **Ana uygulama (`app.html`):** Koç hesabıyla girişte İşletme & Kurum > Canlı Öğrenci Yönetimi bölümünün açıldığını; bağlı öğrencilerin, görevlerin, deneme netlerinin ve mesajların Supabase üzerinden yüklendiğini doğrulayın. `/coach-panel.html` adresi ana uygulamaya yönlenmelidir.
- [ ] **Öğrenci Paneli (`app.html`):** Haftalık görevlerin görüntülendiğini ve mobil (`390px`) görünümde yatay taşma olmadığını doğrulayın.
- [ ] **Mesajlaşma & Yoklama:** Koç-öğrenci mesaj gönderimi ve yoklama kaydının Supabase'e yazıldığını kontrol edin.
- [ ] **Ödeme & Webhook:** Canlı ödeme sağlayıcısı entegrasyonu henüz etkin değildir. Webhook imzası `BILLING_WEBHOOK_SECRET` ile doğrulanmadıkça abonelik durumu kaydedilmez; bunu ödeme alınmış gibi kullanıcıya göstermeyin.
- [ ] **Veli Portalı:** Koç panelinden test öğrencisine veli e-postası bağlayın; e-postası doğrulanmış veli hesabıyla oturum açıp yalnızca bağlı öğrencinin görev, analiz, görüşme ve bildirimlerini doğrulayın.
- [ ] **Takvim & Bildirim:** Koç olarak ileri tarihli görüşme planlayın, öğrenci ve veli bildirimini doğrulayın, görüşmeyi iptal edin ve güncel durumun panelde kaldığını kontrol edin.
- [ ] **Yedek Geçmişi:** Birden fazla yedek oluşturun; son 10 sürümün listelendiğini ve seçili sürümün açık onaydan sonra geri yüklendiğini doğrulayın.
- [ ] **Geri yükleme tatbikatı:** Yedeği üretim dışı bir Supabase projesine yükleyin; RLS’i, oturum açmayı ve temel koç/öğrenci iş akışlarını doğrulayın. Yedeğin oluşması, geri yüklemenin başarılı olduğunu tek başına kanıtlamaz.
- [ ] **Audit Log:** Abonelik, veli bağlantısı, görev, görüşme ve deneme değişikliklerinin kurum yöneticisi denetim günlüğünde göründüğünü doğrulayın.
- [ ] **Ürün geri bildirimi:** `028_product_feedback.sql` uygulandıktan sonra oturum açmış kullanıcının geri bildiriminin `product_feedback` tablosuna kaydedildiğini, başka kullanıcının okuyamadığını ve platform yöneticisinin inceleyebildiğini doğrulayın; demo geri bildirimi yalnızca tarayıcıda kalmalıdır.
- [ ] **E-posta Bildirimi:** Resend üzerinden davet veya sistem e-postasının ulaştığını doğrulayın.
