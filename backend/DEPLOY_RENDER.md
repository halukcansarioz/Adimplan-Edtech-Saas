# API'yi Render'a kurma

1. Render panelinde **New > Blueprint** ile bu depoyu seçin. `render.yaml` iki servis
   tanımlar: `adimplan-api` (API) ve `adimplan-web` (statik site). Ön yüz Vercel'de
   yayınlanıyorsa `adimplan-web` gerekmez; yalnızca API istiyorsanız Blueprint yerine
   **New > Web Service** (Docker, Dockerfile yolu `./backend/Dockerfile`, sağlık yolu
   `/health`) kullanın ve aşağıdaki değişkenleri elle girin.
2. Değişkenler:
   - `APP_ENV=production`: üretimde zorunludur. Bu modda `SUPABASE_URL` veya
     `SUPABASE_ANON_KEY` eksikse API başlangıcı başarısız olur; istemciden gelen
     rol başlığıyla demo yetkilendirmesine düşmez. `render.yaml` bu değeri ayarlar.
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`: değerleri `render.yaml` içindedir.
   - `SUPABASE_SERVICE_ROLE_KEY`: yalnızca kalıcı faturalandırma webhook'u açılacaksa
     backend ortamına ekleyin; bu anahtarı frontend'e veya depoya kesinlikle koymayın.
   - `BILLING_WEBHOOK_SECRET`: webhook imza anahtarı. Üretimde anahtar yoksa webhook
     `503` döndürür; imzasız olaylar hiçbir zaman aboneliğe yazılmaz.
   - `RESEND_API_KEY`: yalnızca gerçek e-posta gönderilecekse, panelden girin.
   - `RESEND_FROM_EMAIL`: Resend'de doğrulanmış alan adınıza ait gönderen adresi.
     Doğrulanmamış bir alan adından gönderim reddedilir.
   - `OPENAI_API_KEY`: yanlış defteri fotoğraflarından konu önerisi özelliği için isteğe bağlıdır.
     Render paneline gizli değişken olarak ekleyin; frontend'e veya depoya koymayın. Boşken
     AI analiz uç noktası kapalı kalır. İstek görseli AdımPlan API'sinde saklanmaz.
   - `OPENAI_VISION_MODEL`: isteğe bağlı model seçimi; varsayılan `gpt-4.1-mini`.
   - `ALLOWED_ORIGINS`: ön yüz farklı bir alan adındaysa o adresleri virgülle yazın
     (varsayılan listenin yerine geçer).
3. Kontrol: `https://<servis-adresi>/health` yanıt vermelidir.
4. Ön yüz API adresini şu an yalnızca tarayıcı ayarından okur: yönetici panelindeki
   API adresi alanına girilen değer sadece o tarayıcıda geçerlidir.

Kalıcı faturalandırma için hedef Supabase projesinde `021_product_foundation.sql`
migration'ını mevcut migration geçmişi ve tablo şemasıyla karşılaştırdıktan sonra
uygulayın. Webhook ham istek gövdesinin HMAC-SHA256 imzasını `X-Webhook-Signature`
başlığında (hex veya `sha256=` önekiyle) bekler; olay gövdesi `tenant_id` (UUID),
`event_id`, `plan_code` ve `status` alanlarını içermelidir. Uç nokta abonelik durumunu
kalıcı kaydeder ve sağlayıcı olay kimliğine göre tekrarları eler; ödeme sağlayıcısına
özel checkout, imza adaptörü veya müşteri tahsilatı oluşturmaz.

Öğrencilerin kaynaklarını koçlarıyla paylaşabilmesi için hedef Supabase projesinde
`029_student_resource_owner_access.sql` migration'ını da uygulayın. Bu migration öğrenciye
yalnızca kendi kaynak kayıtlarında ekleme, güncelleme ve silme izni verir.

Ücretsiz planda servis boşta kalınca uyuyabilir; ilk istek gecikebilir.
