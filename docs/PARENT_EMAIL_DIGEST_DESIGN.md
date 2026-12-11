# Haftalık veli e-posta özeti — tasarım önerisi (kod yok)

Durum: karar bekliyor. Bu belge yalnızca seçenekleri ve açık soruları toplar.

## Mevcut durum
- `POST /api/notify/parent-email` (Resend) var; koç, veli raporu sayfasından elle tetikler. Hız sınırı: 5 istek.
- Haftalık özet cümlesi velinin panelinde gösteriliyor; e-postayla kendiliğinden gitmiyor.

## Ne gerekir
1. **Zamanlayıcı:** haftada bir çalışan görev. Seçenekler: Render Cron Job (ücretli), GitHub Actions `schedule` (ücretsiz, ama sunucuya gizli anahtar vermek gerekir), Supabase `pg_cron` + Edge Function.
2. **Veri erişimi:** özet, öğrenci verisini okur. Bu, RLS'yi aşan bir anahtar ister (service role). Anahtar yalnızca zamanlanan görevde durmalı, tarayıcıya ve repoya girmemeli.
3. **Onay (rıza):** velinin e-posta almayı kabul etmesi gerekir. Öneri: veli panelinde "Haftalık özeti e-postayla al" anahtarı (varsayılan kapalı) + her e-postada tek tıkla çıkış bağlantısı. Yeni tablo: `parent_email_prefs(tenant_id, parent_email, enabled, updated_at)`.
4. **Gönderen alan adı:** Resend'de doğrulanmış alan adı gerekir (`adimplio.com` sahipliği açık madde).
5. **Güvenlik/gizlilik:** e-posta yalnızca doğrulanmış veli bağlantısına gider; içerik kısa özet olmalı (not/ödeme ayrıntısı yok); gönderim kaydı tutulur, aynı hafta iki kez gönderilmez (`dedupe_key`).

## Önerilen küçük ilk adım
Yalnızca rıza anahtarı + tablo + önizleme ("bu hafta şu özet gidecekti") yapılır, gönderim kapalı kalır. Sonra alan adı ve zamanlayıcı kararı verilince gönderim açılır.

## Senden gereken kararlar
- Alan adı hangisi? (`adimplio.com` sahipliği)
- Zamanlayıcı hangisi? (ücretsiz GitHub Actions / ücretli Render cron)
- Rıza varsayılanı "kapalı" mı kalsın? (önerilir)
