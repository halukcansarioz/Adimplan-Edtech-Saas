# Yasal metin taslakları (TASLAK — avukat incelemesi olmadan yayınlamayın)

Bu belge hukuki görüş değildir. Yazılımın gerçekte işlediği verilere göre hazırlanmış bir başlangıç taslağıdır.
`[KÖŞELİ]` alanlar sizin doldurmanız gereken bilgilerdir (şirket unvanı, adres, e-posta, vergi no).

## 1. Hangi veriler işleniyor? (koddan çıkarılan liste)
| Veri | Kimin | Nerede | Amaç |
|---|---|---|---|
| Ad, e-posta, parola (özet olarak) | koç, öğrenci, veli | Supabase Auth | Hesap ve giriş |
| Öğrenci adı, hedef, görevler, görüşmeler, deneme sonuçları, yanlış defteri, ruh hâli kayıtları | öğrenci | Supabase (kuruma özel, RLS) | Koçluk hizmeti |
| Veli e-postası ve öğrenci bağlantısı | veli | Supabase | Veli paneli, bildirimler |
| Mesajlar, duyurular, bildirimler | kurum üyeleri | Supabase | Uygulama içi iletişim |
| Sayfa sayacı (gün + sayfa + rol, kişisel veri yok) | ziyaretçi | Supabase | Kullanım ölçümü |
| Tarayıcı depolaması (tercihler, taslaklar, bazı kart verileri) | kullanıcı | Kullanıcının tarayıcısı | Kişisel kolaylıklar |
| Yanlış defteri fotoğrafı (yalnızca kullanıcı onaylarsa) | öğrenci | OpenAI API'ye gönderilir | Konu tahmini |
| Veli e-postası (veli rızasıyla, ileride) | veli | Resend | Haftalık özet e-postası (henüz gönderilmiyor) |

Alt işleyiciler: Supabase (veritabanı/kimlik), Vercel (site), Render (API), Resend (e-posta, ileride), OpenAI (yalnızca onaylı fotoğraf analizi). **Her birinin sunucu konumunu ve veri işleme sözleşmesini doğrulayın.**

## 2. KVKK Aydınlatma Metni (taslak)
**Veri sorumlusu:** [ŞİRKET ÜNVANI], [ADRES], [KEP/E-POSTA].

**İşlenen veriler ve amaçlar:** Hesap oluşturma, koçluk hizmetinin sunulması, görev ve deneme takibi, veli bilgilendirmesi, uygulama içi iletişim, güvenlik ve hizmet kalitesinin ölçülmesi. (Bölüm 1'deki tabloya bakın.)

**Hukuki sebepler:** Sözleşmenin kurulması ve ifası; hukuki yükümlülük; meşru menfaat (güvenlik, kötüye kullanımın önlenmesi); açık rıza (isteğe bağlı e-posta özeti, fotoğraf analizi).

**Aktarım:** Hizmetin sunulması için altyapı sağlayıcılarına (Bölüm 1) aktarılır; yurt dışı aktarım olabilir. [KVKK m.9 dayanağını avukatla belirleyin.]

**Saklama:** Hesap açık olduğu sürece; silme talebinde [SÜRE] içinde silinir veya anonimleştirilir. (Uygulamada "Verilerim" sayfası ve veri talebi akışı mevcuttur.)

**Haklarınız (m.11):** Bilgi alma, düzeltme, silme, itiraz, zararın giderilmesi. Başvuru: [E-POSTA] veya uygulamadaki "Verilerim" sayfası.

**Çocukların verisi:** Öğrenciler reşit olmayabilir; veli onayı ve kurumun sorumluluğu konusunda avukat görüşü alın. [AÇIK RIZA / VELİ ONAYI AKIŞI]

## 3. Gizlilik Politikası (taslak, kısa)
- Verilerinizi satmayız ve reklam amacıyla paylaşmayız. [Doğruysa bırakın.]
- Her kurumun verisi diğer kurumlardan ayrıdır; erişim rol bazlı kurallarla sınırlıdır.
- Veli yalnızca bağladığı öğrencinin özetini görür.
- Fotoğraf analizi yalnızca her seferinde onay verirseniz çalışır.
- E-posta özeti varsayılan olarak kapalıdır; açarsanız istediğiniz zaman kapatabilirsiniz.
- Güvenlik açığı bildirimi: [E-POSTA].

## 4. Çerez / Yerel Depolama Bildirimi (taslak)
Site, oturumu ve tercihlerinizi hatırlamak için tarayıcı depolamasını kullanır (zorunlu/işlevsel). Reklam veya üçüncü taraf takip çerezi kullanılmaz. [Kullanıyorsanız analiz aracını buraya ekleyin; Cloudflare Turnstile eklenirse doğrulama için kullanılacağını yazın.]

## 5. Kullanım Koşulları için başlıklar
Hizmet tanımı • Hesap sorumluluğu • Kurum/koç/öğrenci/veli rolleri • Ücretsiz deneme ve ödeme (14 gün kararı bekliyor) • Kabul edilemez kullanım • Hizmet sürekliliği • Sorumluluk sınırı • Fesih ve veri silme • Uyuşmazlık [YETKİLİ MAHKEME].

## 6. Yayın öncesi yapılacaklar
1. Şirket bilgilerini doldurun. 2. Avukat incelemesi. 3. Sayfaları yayınlayın (`kvkk.html`, `gizlilik.html`, `cerez.html`) ve kayıt formunda onay kutusu + sürüm numarası (`record_consent` zaten var). 4. Alt işleyici sözleşmelerini doğrulayın.
