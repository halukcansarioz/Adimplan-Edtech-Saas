# AdımPlan Canlı Yayın (Production) Kurulum Kontrol Listesi

Bu rehber, AdımPlan EdTech SaaS platformunun canlı ortama alınması için izlenmesi gereken adımları özetler.

---

## 1. Supabase SQL Editor Göçleri ve RLS Doğrulama

Supabase projenizde **SQL Editor** ekranını açın ve aşağıdaki göç dosyalarını sırayla çalıştırın:

1. `010_site_settings_cms.sql` — Site ayarları ve CMS içerik tablolarını oluşturur.
2. `011_billing_invites_attendance.sql` — Faturalandırma, davet kodları ve yoklama/katılım tablolarını ekler.
3. `012_coach_student_messages.sql` — Koç-öğrenci mesajlaşma altyapısını kurar.

### RLS (Row Level Security) Doğrulama Adımları
- [ ] **Authentication > Policies** veya **Table Editor** üzerinden yeni eklenen tüm tablolarda RLS'in (`Enable RLS`) aktif olduğunu doğrulayın.
- [ ] `service_role` anahtarının yalnızca backend sunucusunda kullanıldığından, istemci tarafına sızdırılmadığından emin olun.
- [ ] Koç, öğrenci ve yönetici rolleri için `SELECT / INSERT / UPDATE` politikalarını test kullanıcılarıyla doğrulayın.

---

## 2. Render Backend Ortam Değişkenleri Tablosu

Render Web Service panelindeki **Environment > Environment Variables** bölümüne aşağıdaki değişkenleri ekleyin:

| Değişken Adı | Açıklama | Zorunluluk |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Supabase proje URL adresi | Zorunlu |
| `SUPABASE_ANON_KEY` | Supabase genel (anon) API anahtarı | Zorunlu |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase yönetici (service role) anahtarı (gizli tutulmalıdır) | Zorunlu |
| `RESEND_API_KEY` | E-posta gönderimleri için Resend API anahtarı | Zorunlu |
| `BILLING_WEBHOOK_SECRET` | Ödeme webhook imzalarını doğrulamak için gizli anahtar | Zorunlu |
| `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` | Yapay zekâ koçluk ve analiz özellikleri için LLM API anahtarı | En az biri zorunlu |
| `STRIPE_SECRET_KEY` / `IYZICO_API_KEY` | Ödeme altyapısı (Stripe veya İyzico) gizli API anahtarı | Ödeme sağlayıcısına göre zorunlu |

- [ ] Tüm değişkenler girildikten sonra **Manual Deploy > Deploy latest commit** ile servisi yeniden başlatın.
- [ ] `/health` veya `/docs` uç noktasının `200 OK` döndürdüğünü doğrulayın.

---

## 3. Vercel Dağıtım, Önbellek ve PWA Kontrolü

- [ ] **Vercel Dashboard** üzerinden `main` dalının hatasız derlenip yayınlandığını kontrol edin.
- [ ] **Environment / Rewrites** ayarlarının Render backend URL'sine doğru yönlendirildiğini doğrulayın.
- [ ] Tarayıcıda **Application > Service Workers** sekmesinden güncel `CACHE_NAME` sürümünün (`adimplan-pwa-v84`) aktifleştiğini kontrol edin.
- [ ] Eski önbelleğin temizlendiğini görmek için gizli pencerede sert yenileme (`Ctrl+Shift+R` / `Cmd+Shift+R`) yapın.
- [ ] PWA `manifest.json` ve ikonların hatasız yüklendiğini doğrulayın.

---

## 4. Canlı Smoke Test Listesi

- [ ] **Giriş & Kayıt:** Öğrenci ve koç hesaplarıyla giriş/çıkış işlemlerinin çalıştığını doğrulayın.
- [ ] **Koç Paneli (`coach-panel.html`):** Sayfa sonunda v31 analitik sekmesinin yüklendiğini, Deneme Karşılaştırma SVG grafiğinin çizildiğini, Veli WhatsApp mesajının oluşturulduğunu ve Toplu PDF Karne yazdırma önizlemesinin açıldığını test edin.
- [ ] **Öğrenci Paneli (`app.html`):** Haftalık görevlerin görüntülendiğini ve mobil (`390px`) görünümde yatay taşma olmadığını doğrulayın.
- [ ] **Mesajlaşma & Yoklama:** Koç-öğrenci mesaj gönderimi ve yoklama kaydının Supabase'e yazıldığını kontrol edin.
- [ ] **Ödeme & Webhook:** Test ödemesi veya abonelik durum güncellemesinin `BILLING_WEBHOOK_SECRET` doğrulamasından geçtiğini kontrol edin.
- [ ] **E-posta Bildirimi:** Resend üzerinden davet veya sistem e-postasının ulaştığını doğrulayın.
