# Değişiklik Günlüğü (Changelog)

Bu dosya **İvme Akademi — Adımplan EdTech SaaS** projesindeki önemli sürüm değişikliklerini içerir.

## Hız: CDN ön bağlantısı

- Supabase kütüphanesini jsDelivr'den yükleyen 9 sayfaya `preconnect` eklendi; bağlantı daha erken kurulur, giriş ve panel açılışı hızlanır. Davranış değişmedi. SW v222.
## Yeni: hedef net veritabanında (koç görür)

- Öğrencinin hedef neti artık `student_exam_targets` tablosunda saklanır (migration 043, **henüz canlıya uygulanmadı**); koç, deneme kartında öğrencinin hedefini ve kalan neti görür. Tablo yoksa hedef eskisi gibi cihazda saklanır. Öğrenci kendi hedefini yazar, personel ve bağlı veli okur. SW v223.

## Yeni: öğrenci hedef neti

- Öğrenci panelindeki deneme kartında her sınav türü için hedef net girilir; son netle fark ve ilerleme çubuğu görünür. Hedef yalnızca öğrencinin cihazında saklanır, sunucuya yazılmaz. İngilizce çeviri var. SW v221.

## Yeni: veli panelinde net gelişim grafiği

- Veli panelinde her öğrenci kartında son 12 denemenin net değişimi çizgi grafikle gösterilir (en az 2 deneme gerekir). Mevcut yetkilerle çalışır: veri yalnızca velinin bağlı olduğu öğrenciler için gelir, veritabanı değişikliği yok. Erişilebilir özet metni ve İngilizce çeviri var. SW v220.

## İngilizce: fiyat sayfası SSS

- Fiyat sayfasındaki SSS cevapları ve deneme süresi açıklamaları, ana sayfadaki alıntı ve araçlar sayfası açıklaması İngilizceye çevrildi. SW v219.

## İngilizce: araç sayfaları çevirisi

- İngilizce modda Türkçe kalan 169 arayüz metni çevrildi: flashcard, optik okuyucu, sınav hazırla, kurum başvurusu, kronometre, koç profili, kaç net, odak araçları, blog, puan hesapla, program, tercih robotu ve ana sayfa kurum özellikleri. SW v218.

## Düzeltme: tablet genişliğinde fiyat sayfası

- 768 px (tablet dikey) genişlikte fiyat sayfası üst menüsü ve "14 Gün Ücretsiz Dene" düğmesi ekran dışına taşıyordu; üst menü artık 1024 px ve üstünde görünüyor. SW v217.

## Düzeltme: küçük telefonlarda optik okuyucu

- 320 px genişlikte optik okuyucu başlığı ve düğmeleri (EN, Uygula, Ekle, şık düğmeleri) ekran dışına taşıyordu; satıra sarılacak şekilde düzeltildi. SW v216.

## Düzeltme: karanlık mod (telefon)

- Öğrenci panelinin telefon görünümünde karanlık modda soluk kalan bağlantılar (Program, Puan Hesapla, Kronometre, Flashcard, Ana uygulama, Verilerim) okunur renge alındı. SW v215.

## Düzeltme: karanlık mod

- Karanlık tema seçilince tanıtım, fiyat ve araç sayfalarında başlıklar koyu zeminde koyu yazıyla görünmez oluyordu; karanlık tema artık yalnızca tam desteklenen panellerde (öğrenci, veli, koç, uygulama, admin) uygulanıyor.
- Öğrenci ve koç panelinde karanlık modda soluk kalan başlıklar, hedef göstergeleri ve gün kutuları düzeltildi. SW v214.

## Erişilebilirlik: renk kontrastı

- Masaüstü axe taramasında yetersiz kontrast bulunan yerler düzeltildi: öğrenci menü başlıkları, koç paneli yan menü (marka alt yazısı, Ana Sayfa düğmesi, avatar), program sayfası (YÖNETİM, bölüm başlıkları, Süre, Görev Ekle). SW v213.

## Erişilebilirlik: klavye odak halkası

- 12 ana sayfada Tab taraması yapıldı; eski uygulama ekranında (app.html) üst çubuktaki öğrenci seçimi ve düğmelerde odak halkası görünmüyordu, beyaz halka eklendi. SW v212.

## Yeni: "Ana içeriğe geç" bağlantısı (erişilebilirlik)

- Tüm sayfalarda Tab ile ilk odak "Ana içeriğe geç" bağlantısına gelir; Enter ana içeriğe atlar (klavye ve ekran okuyucu kullanıcıları için). Normalde gizlidir. SW v211.

## Görünüm: koç paneli kart başlıkları

- Koç panelindeki 12 kart başlığından gereksiz "(gerçek kayıtlar)" eki kaldırıldı; İngilizce çeviriler güncellendi. SW v210.

## Görünüm: 404 sayfası

- 404 sayfası site temasıyla uyumlu açık renkli tasarıma alındı (düz gri kart yerine beyaz kart, renk geçişli 404). SW v209.

## Görünüm: koç paneli üst çubuğu

- Başlık kendi satırına alındı, bağlantılar altında toplandı; telefonda menü düğmesi başlığın üstüne binmiyor. SW v208.

## Düzeltme: süper admin mobil menü

- Süper admin panelinde telefonda menü şeridi ekran boyu boş yer kaplıyordu; yalnızca geniş ekranda tam yükseklik olacak şekilde düzeltildi. SW v207.

## Düzeltme: küçük görünüm pürüzleri

- Veli raporunda EN butonu koyu başlığa uyumlu yarı saydam stile alındı; Verilerim sayfasında kartın köşesine binmesi giderildi. SW v206.

## Düzeltme: görünüm incelemesi

- Koç profili sayfasındaki "Book a Consultation" kartı Türkçeleştirildi (İngilizce modda çevirisi var).
- Optik okuyucu, kronometre, koç profili ve program sayfalarında EN butonu üst çubuğa alındı (tek başına satır / kart üstüne taşma giderildi).
- Veli panelinde devam özeti notu artık yalnızca gerçek kayıt varken sarı uyarı renginde. SW v205.

## Görünüm: tanıtım sayfaları ve koç paneli kartları

- 5 tanıtım sayfası (dershane otomasyonu, koç yazılımı, koçluk programı, öğrenci ve veli takip) ortak `landing-polish.css` ile yenilendi: yapışkan şeffaf üst çubuk, büyük başlık, onay işaretli madde kartları, düzgün SSS kutuları; EN butonu üst çubuğun içine alındı.
- Koç paneli canlı kartları: ok işareti, hover ve açık durum vurgusu. SW v204.

## Yeni: seri paylaşım görseli ve veli geçmiş görüşmeleri

- Öğrenci panelinde "Seriyi Paylaş": çalışma serisi ve odak süresiyle 1080×1080 görsel (ad/kişisel veri yok); telefonda paylaşım menüsü, olmazsa PNG indirme.
- Veli paneli: son 120 günün görüşmeleri; 7 günden eski olanlar ayrı "Geçmiş görüşmeler" kartında (koçun özel notları gösterilmez).
- Koç "Bugün Dikkat" kartı zaten mevcuttu; değişiklik yok. SW v203.

## Düzeltme: ana sayfa başlık sırası

- Ana sayfa altbilgi başlıkları h4 yerine h3 yapıldı (Lighthouse başlık sırası uyarısı). SW v202.

## Düzeltme: eski çalışma alanı (app.html) İngilizce modu

- app.html'de İngilizce modda Türkçe kalan yaklaşık 190 metin (menü, düğme, başlık, hesaplayıcı, rozet, bildirim) çevrildi; test eklendi. SW v201.

## Düzeltme: masaüstü dil butonu, yüzen buton, koç paneli kısayolları

- Araçlar/blog/tercih robotu/kaç net sayfalarında EN/TR butonu menünün içine alındı.
- Telefonda WhatsApp yüzen butonu küçültüldü.
- Koç panelinde 12 kartın üstüne "Bölüme git" kısayol şeridi ve "Tümünü kapat" eklendi. SW v200.

## Düzeltme: dil butonu mobil yerleşimi

- Telefonda EN/TR butonu başlık altında büyük ve sola yaslı duruyordu; artık küçük ve sağa yaslı. SW v198.

## Düzeltme: puan hesaplama mobil düzeni

- Puan hesaplama sayfasında telefonda Doğru/Yanlış kutuları düzensiz diziliyordu; ders adı tam satıra alındı, kutular yan yana. SW v197.

## [Düzeltme: arayüz taraması]
- **Veli paneli:** Sayfanın en üstünde ham `/head>` yazısı görünüyordu (bozuk etiket); düzeltildi. Telefonda başlıktaki düğmeler taşıyordu; satıra sarılıyor.
- **Veli paneli, "Haftalık Gelişim" kartı:** Gerçek veride, veri çıkarılamayınca örnek rakamlar ("+4,25 net artış", "%86 tamamlandı") "Canlı Portal Verisi" etiketiyle gösteriliyordu. Artık çıkarılamayan her alan "Henüz … verisi yok" der; yeni test bunu doğrular.
- **Kurum başvurusu:** Hazırlık kontrol listesi Türkçe sayfada İngilizceydi; Türkçeleştirildi (İngilizce modda çevirisi var).
- **Verilerim:** E-posta yoksa "undefined hesabının kayıtları" yazıyordu; düzeltildi.

## [Yeni: duyuru okunma sayısı]
- Koç panelindeki duyuru listesinde her duyurunun yanında "3 kişiden 1'i okudu" bilgisi (`1/3 okundu`) görünür. Yeni migration gerekmez; kurum personelinin bildirimleri okuma izni zaten vardı.

## [Yeni: İngilizce arayüz, 3. tur]
- İngilizce modda tarama yapıldı: koç panelinde çevrilmeden kalan metin 124'ten 26'ya indi (kalanlar örnek veri). ~240 yeni çeviri, duyuru satırları, gün kısaltmaları ve "hesabı yok" gibi biçimli metinler için kalıplar.
- `app.html` içindeki eski demo çalışma alanının büyük bölümü hâlâ yalnızca Türkçe (örnek veri ağırlıklı).

## [Düzeltme: erişilebilirlik taraması]
- 11 sayfada renk kontrastı ve etiket sorunları düzeltildi (WhatsApp düğmesi, blog sekmeleri, 404 metni, ana sayfa sekme grupları, ilerleme çubuğu adı vb.). Açık renkli üst çubuğu olan sayfalarda dil düğmesi (EN/TR) görünmez kalıyordu; düzeltildi.
- Bu sayfalar artık erişilebilirlik (axe) ve taşma testlerinde. `flashcard.html` ve `sinav-hazirla.html` içindeki iki düğme-rolü alanının erişilebilir adı artık görünen metinden gelir.

## [Yeni: haftalık veli özeti (uygulama içi)]
- Koç panelinde "Haftalık özeti velilere gönder": bağlı velilere son 7 günün görev özeti uygulama içi bildirim olarak gider; aynı hafta ikinci kez gönderilmez. E-posta gönderilmez (ücretsiz çözüm).
- **Veritabanı:** `042_weekly_parent_digest.sql` (`send_weekly_parent_digest`; yalnızca kurum personeli, yalnızca kendi kurumu).

## [Yeni: veli e-posta rızası]
- Veli panelinde "Haftalık e-posta özeti" anahtarı (varsayılan kapalı). Şimdilik yalnızca tercih saklanır; e-posta gönderimi henüz yok.
- **Veritabanı:** `041_parent_email_prefs.sql` (`parent_email_prefs`, `set_parent_digest_pref`; yalnızca doğrulanmış e-posta tercih verebilir).

## [Yeni: gerçek kurum duyuruları]
- Koç panelinde "Duyurular (gerçek kayıtlar)": kurum sahibi ve koçlar öğrencilere, velilere veya ikisine duyuru yayınlar; hesabı bağlı kişilere uygulama içi bildirim olarak gider. Yayınlanan duyuru geri çekilebilir (okunmamış bildirimler silinir). Günde en çok 10 duyuru.
- **Veritabanı:** `040_announcements.sql` (`institution_announcements`, `publish_announcement`, `retract_announcement`; yetki, sınır ve hedef kitle sunucuda sınanır). Eski duyuru çubuğu tablosuna dokunulmaz.

## [Yeni: İngilizce arayüz, yedek güvenliği ve toplu özellikler]
- **İngilizce arayüz:** sayı içeren cümleler için kalıp (regex) desteği ve yaklaşık 700 yeni çeviri; giriş, fiyat, ana sayfa, öğrenci, koç ve veli panelleri ile yeni kartlar kapsandı.
- **Yedek merkezi güvenliği:** "Kişisel Veri ve Çalışma Yedek Merkezi" parola özetlerini, yönetici parolasını ve anahtarları yedeğe artık koymaz (testle doğrulanır).
- **Yeni kartlar:** hedef net takibi, çalışma serisi, haftalık veli içgörüsü, risk radarı, bildirim merkezi, kronometre analizi, optik geçmiş dışa aktarma, flashcard istatistikleri, maliyet hesaplayıcı, blog yer işaretleri ve daha fazlası. Kartların çoğu veriyi yalnızca tarayıcıda tutar.
- **Bağımlılıklar:** Dependabot açıldı; fastapi, pydantic, uvicorn ve Python 3.13 güncellendi.
- **Belgeler:** `docs/en/` altında İngilizce sürümler eklendi.

## [Yeni: ölçüm, anket, ilk adımlar ve erişilebilirlik]
- **Erişilebilirlik testi (axe) ve yerleşim kuralları:** `tests/test_ui_quality.py`; kritik/ciddi erişilebilirlik hatası, yatay taşma, adsız düğme ve üst üste binen sabit düğme CI'da denetlenir.
- **Ekran puanı ve SUS anketi:** "Bu ekran işinize yaradı mı?" (1–5) ve 10 soruluk kısa kullanılabilirlik anketi; sonuçlar `product_feedback` tablosuna yazılır.
- **Kişisel veri tutmayan sayfa sayacı:** `036_page_view_counts.sql` (yalnızca gün + sayfa + rol sayısı; okuma sadece platform yöneticisi).
- **İlk adımların listesi:** koç ve öğrenci panelinde ilerleme çubuklu başlangıç kontrol listesi.
- **Veli paneli:** düz Türkçe haftalık özet cümlesi, gecikme işareti. **Koç:** haftalık özetten veliye WhatsApp ile gönder / metni kopyala; deneme adı önerisi ile hızlı net girişi.
- **Performans:** `038_fk_indexes_and_exam_catalog_grant.sql` — 53 yabancı anahtara indeks (yalnızca indeks eklenir) ve `exam_catalog` okuma izni.
- **Performans:** `037_rls_initplan_policies.sql` — RLS kurallarında `auth.uid()` sorgu başına bir kez hesaplanır (anlam değişmez).

## [Yeni: plan kontenjanı veritabanında]
- Öğrenci kontenjanı artık veritabanında zorlanır (`033_enforce_student_quota.sql`, `students` üzerinde ekleme öncesi tetikleyici): kurumun `subscriptions` kaydı ve `student_limit` değeri varsa, arşivde olmayan öğrenci sayısı limite ulaşınca yeni öğrenci eklenemez; panel "Planınızın öğrenci kontenjanı doldu..." mesajı gösterir. **Kaydı olmayan (deneme) kurumlar sınırlanmaz**; bugün hiçbir kurumun davranışı değişmez. service_role sınırlanmaz. RLS ve arayüz testleri eklendi. PWA `adimplan-pwa-v153`.

## [Yeni: gerçek yanlış analizi]
- Koç paneline "Yanlış Analizi (gerçek kayıtlar)" bölümü eklendi: öğrenci için konu bazlı çözülen/yanlış/boş soru girişi; genel hata oranı, hata oranına göre zayıf konular, derse göre özet, kayıt silme. Yalnızca girilen kayıtlar kullanılır; 10'dan az soruda oran güvenilmez uyarısı verilir.
- **Veritabanı:** yeni `031_student_wrong_entries.sql` (RLS: personel yazar, öğrenci yalnızca kendi satırını okur, veli ve başka kurum göremez). Canlıya onayla uygulanır. RLS ve arayüz testleri eklendi. PWA `adimplan-pwa-v148`.
## [Yeni: koç iş akışı]
- **Toplu görev atama:** görev formuna hazır görev şablonları, hızlı tarih (yarın, hafta içi 5 gün, 7 gün üst üste) ve "listedeki tüm öğrencilere ata" eklendi; tek seferde en fazla 200 kayıt, onay sorulur.
- **Öğrenci arşivleme:** "Öğrenciler" kartında Arşivle / Arşivden çıkar; arşivdeki öğrenci diğer bölümlerin seçim listelerinden çıkar, kayıtları silinmez. **Veritabanı:** `030_student_archive.sql` (`students.archived_at`). Migration, bu sürümden ÖNCE canlıya uygulanmalıdır. PWA `adimplan-pwa-v147`.
- Şifre üretici eklenmedi: koçun öğrenci hesabı oluşturması sunucu yönetici anahtarı gerektirir; öğrenci bunun yerine davet bağlantısıyla kendi hesabını açar.
## [Yeni: çözüm sayfaları ve WhatsApp düğmesi]
- 5 yeni çözüm sayfası eklendi (öğrenci takip sistemi, eğitim koçu yazılımı, koçluk programı, dershane otomasyonu, veli takip sistemi); yalnızca var olan özellikleri anlatır. Site haritasına ve ana sayfa alt bölümüne bağlandı.
- Sağ altta sabit WhatsApp düğmesi (`whatsapp-fab.js`): numara süper admin "Site İçeriği"nden yönetilir. PWA `adimplan-pwa-v146`.

## [Yeni: öğrenci kişisel notu ve ekstra çalışma]
- Öğrenci paneline "Kişisel Notum" (en çok 2000 karakter; koç, kurum yöneticisi ve veli dahil kimse okuyamaz) ve "Ekstra Çalışmalarım" (koç ödevi dışındaki ders/kitap/konu/soru/süre kaydı) eklendi. Koç "Analiz ve Rapor" kartında yalnızca ekstra çalışma özetini görür.
- **Veritabanı:** yeni `032_student_private_note_extra_work.sql` (`student_private_notes`: yalnızca öğrencinin kendisi; `student_extra_work`: öğrenci yazar, personel okur). Canlıya onayla uygulanır. RLS ve arayüz testleri eklendi. PWA `adimplan-pwa-v152`.

## [Yeni: gerçek analiz ve rapor]
- Koç paneline "Analiz ve Rapor (gerçek kayıtlar)" bölümü eklendi: öğrenci seçimi, deneme analitiği (sayı, ortalama, en yüksek, son net ve değişim, net grafiği, sınav türüne göre ortalama), son 30 gün görev tamamlama, konu/hedef/kaynak özeti, veriye dayalı uyarılar ve yazdır/PDF. Salt okunur; mevcut tablolar ve RLS kullanılır, veritabanı değişikliği yok. Yanlış analizi için gerekli konu bazlı yanlış verisi henüz girilmediğinden eklenmedi. Testi eklendi. PWA `adimplan-pwa-v138`.

## [Yeni: gerçek hedefler ve kaynaklar]
- Koç paneline "Hedefler ve Kaynaklar (gerçek kayıtlar)" bölümü eklendi: öğrenci bazında hedef (şu an/hedef değer, ilerleme çubuğu) ve kaynak (kitap/test, tamamlanan/toplam) ekleme, güncelleme, silme. Hesabı olmayan öğrencilerde de çalışır.
- **Veritabanı:** yeni `025_student_goals_resources.sql` (`student_goals`, `student_resources`; RLS: personel yazar, öğrenci yalnızca kendi satırını okur, veli ve başka kurum göremez). Canlı veritabanına onayla uygulanır. RLS ve arayüz testleri eklendi. PWA `adimplan-pwa-v137`.

## [Yeni: gerçek haftalık program]
- Koç paneline "Haftalık / Günlük Program (gerçek kayıtlar)" bölümü eklendi: öğrenci seçimi, 7 günlük hafta ızgarası (tamamlanma sayısı), hafta ileri/geri, gün ayrıntısı ve o güne hızlı görev ekleme. Mevcut `study_tasks` tablosu ve RLS kullanılır; veritabanı değişikliği yok. Testi eklendi. PWA `adimplan-pwa-v136`.

## [Yeni: gerçek konu takibi]
- Koç paneline "Konu Takibi (gerçek kayıtlar)" bölümü eklendi: öğrenci seçip konu tamamlama işaretleme, Tümü/Tamamlanan/Tamamlanmayan süzgeci, özel konu ekleme. Hesabı olmayan öğrencilerde de çalışır.
- **Veritabanı:** yeni `024_student_topic_progress.sql` (tablo `student_topic_progress`, RLS: personel yazar, öğrenci yalnızca kendi satırını okur, veli ve başka kurum göremez). Canlı veritabanına onayla uygulanır. RLS ve arayüz testleri eklendi. PWA `adimplan-pwa-v135`.

## [Yeni: gerçek öğrenci listesi]
- Koç paneline "Öğrenciler (gerçek kayıtlar)" bölümü eklendi: öğrenci ekleme (ad, hedef) ve düzenleme, hesap bağlı/yok durumu. Mevcut `students` tablosu ve RLS kullanılır; veritabanı değişikliği yok. Testler eklendi. PWA `adimplan-pwa-v123`.

## [v3.7.0 — Öğrenci Paneli Araçları & CSS Senkronizasyonu] (`adimplan-pwa-v120`)
- **Öğrenci Paneli (`student-tools-plus.js`):** Günlük kalıcı 5 kademeli ruh hali seçici, 200×200 `<canvas>` profil fotoğrafı yükleme, Pomodoro 13 derslik (TYT+AYT) seçici ve tek tıkla "Durdur ve Kaydet", Haftalık Program `< Önceki / Sonraki >` hafta geçişi, Soru Takibi Süre (dk) + 13 renkli ders hapı ve toplam soruya göre dinamik `SEVİYE N` rozeti eklendi.
- **Tailwind CSS:** `frontend/tw-program.css` içindeki `.flex-shrink` sınıfı senkronize edilerek `Backend CI / tailwind-css` kontrolü yeşile döndürüldü.

## [Yeni: koç paneli kenar çubuğu]
- Koç panelinin (örnek/demo görünüm) kenar çubuğu çizgi ikonlar, açılır-kapanır gruplar (seçim hatırlanır), etkin sayfa işareti ve profil avatarıyla yenilendi. Test eklendi. PWA `adimplan-pwa-v122`.

## [Yeni: ana sayfa bölümleri]
- Ana sayfaya "Kimler İçin" (koç/öğrenci/veli), "Ücretsiz Araçlar" (puan hesaplayıcı, optik okuyucu; hesap gerekmez) ve sayfa sonu çağrı bölümü eklendi. Test eklendi. PWA `adimplan-pwa-v120`.

## [v3.4.0 — Birleşik Tasarım, Yönetim Panelleri ve Güvenlik]
- **Tasarım Sistemi:** 18 HTML sayfasında `adimplan-design-system.css` + `adimplan-motion.css` uyumu sağlandı.
- **Yönetim Panelleri:** Süper Admin için 5 yeni kontrol/analitik/API sekmesi; Kurum Admin için tablo arama/risk filtresi ve toplu aidat tahakkuku eklendi.
- **Öğrenci, Koç ve Araçlar:** Öğrenci ve Koç paneli hedef/seri araçları (mobilde yan menü düğmesi dahil), Puan Hesaplayıcı AYT SÖZ + kopyala/sıfırla, Optik Okuyucu örnek CSV şablonları ve durum bildirimi eklendi.
- **Güvenlik ve Doğrulama:** Arka uç güvenlik başlıkları, `X-Forwarded-For` proxy rate limit, `optical_parser` DoS/CSV enjeksiyon koruması ve `v17`/`v25` doğrulama sertleştirmeleri uygulandı. PWA `adimplan-pwa-v113`.

## [Düzeltme: dayanaksız yıllık indirim ifadesi]
- Paket talebi kartı ve yönetici faturalama ekranındaki "Yıllık (%20 İndirim)" ifadesi ve indirim hesabı kaldırıldı; yıllık ödeme seçeneği indirimsiz (aylık x 12) gösteriliyor. Test eklendi. Program sayfasının derlenmiş Tailwind CSS'i güncellendi (CI uyarısı giderildi). PWA `adimplan-pwa-v121`.

## [İyileştirme: app.html betikleri ayrıldı]
- `app.html` içindeki 6 büyük betik (toplam ~127 KB) olduğu gibi ayrı dosyalara taşındı: app-core, app-curriculum, app-charts, app-home, app-session, app-reports (.js). Sıra ve davranış aynı; dosya 223 KB'tan 95 KB'a indi. Çevrimdışı önbelleğe eklendi. PWA `adimplan-pwa-v104`.

## [İyileştirme: API adresi tek yerden]
- API adresi yalnızca `config.js`'te tutuluyor (`adimplanApiBase()`); koç mesajlaşma, veli raporu, uygulama, yönetici ve süper yönetici sayfaları buradan okuyor. Tarayıcıdaki `ivme_api_url` kaydı artık yalnızca localhost'ta geçerli; böylece giriş bilgisi taşıyan istekler başka bir adrese yönlendirilemez. Test eklendi. PWA `adimplan-pwa-v103`.

## [Yeni: fiyatlar süper yöneticiden]
- Ana sayfa ve fiyatlandırma sayfasındaki Mini/Başlangıç/Orta/Profesyonel fiyatları süper yönetici "Site İçeriği" ekranından değiştirilebiliyor (yalnızca gösterim; ödeme alınmaz). Yazılar düz metin olarak gösterilir. Veritabanı değişikliği gerekmedi. Test eklendi. PWA `adimplan-pwa-v102`.

## [Düzeltme: program sayfasında örnek veri]
- Program sayfası gerçek hesaplarda örnek öğrenci ve örnek görevlerle değil, boş başlıyor; örnek veri yalnızca demo hesapta. Test eklendi. PWA `adimplan-pwa-v101`.

## [Düzeltme: gerçek hesapta örnek öğrenci]
- Uygulama sayfası (app.html) gerçek hesaplarda örnek öğrenci (Zeynep Kaya) yerine boş bir "İlk Öğrenci" kaydıyla başlıyor; örnek veri yalnızca demo hesapta. Test eklendi. PWA `adimplan-pwa-v100`.

## [Düzeltme: süper yönetici hata kutusu]
- Hata bildirimleri kutusu artık siteye göreli adres yerine yapılandırılmış API adresine, oturum bilgisiyle istek atıyor; yetki yoksa açık mesaj gösteriyor. Test eklendi. PWA `adimplan-pwa-v99`.

## [Düzeltme: sınav yorumu etiketi]
- `/api/v1/ai/exam-commentary` yanıtı, AI anahtarı tanımlı olsa bile artık `mode: deterministic` döner; yorum her zaman sabit şablondan üretilir. Test eklendi.

## [Düzeltme: yapay zekâ ifadeleri]
- Ürün gerçek bir yapay zekâ servisi kullanmıyor; fiyat sayfası, ana sayfa sık sorulan sorular, öğrenci/koç panelleri ve program ekranındaki "AI / yapay zekâ" ifadeleri, işleyişi doğru anlatan karşılıklarıyla değiştirildi (kural tabanlı, otomatik taslak). Bu ifadelerin geri gelmemesi için test eklendi. PWA `adimplan-pwa-v97`.

## [Düzeltme: veli görünümleri]
- Veli görünümleri, projenin varsayılan izinlerinden bağımsız olarak yalnızca okunabilir.
- Veli analiz özeti `parent_learning_summary()` ile geliyor; risk puanı ve düzeyi veliye verilmiyor ve gösterilmiyor. PWA `adimplan-pwa-v96`.

## [Güvenlik ve Yedekleme Kotası]
- Veli rolünün hassas sütunlara doğrudan erişimi `security_barrier` görünümlerle (`parent_students_view`, `parent_study_tasks_view`, `parent_coaching_sessions_view`) kısıtlandı ve `frontend/parent-portal.js` sorguları bu görünümlere taşındı.
- Yedekleme sürüm geçmişi anahtar başına 5 sürüm ve kullanıcı başına toplam 25 MB ile sınırlandırıldı. PWA `adimplan-pwa-v94`.

## [Düzeltme: program sayfası]
- Telefonda yan menü artık üst şeride dönüşüyor; program tam genişlikte görünüyor.
- Gerçek hesapta uydurma görüşme hatırlatması, sabit deneme süresi bandı ve bildirim noktası gizlendi. Sol bilgide sabit bir isim yerine oturum açan kullanıcının adı yazıyor. PWA `adimplan-pwa-v93`.

## [Düzeltme: program taslağı ve rozetler]
- “Yapay Zekâ Haftalık Program Üretici” adı “Haftalık Program Taslağı” oldu. Kutu, programın sabit kurallarla oluşturulduğunu ve yapay zekâ kullanılmadığını söylüyor.
- XP/rozet kartı yanlışlıkla Pomodoro geçmiş kutusuna ekleniyordu. Artık yalnızca demo modunda, öğrenci panelinin ana bölümünde görünüyor ve örnek olduğunu belirtiyor. PWA `adimplan-pwa-v87`.

## [Düzeltme: paket talebi]
- Fiyat sayfasındaki ödeme kutusu artık referans kodu üretmiyor ve ödeme oturumu açılmış gibi göstermiyor. Kutu yalnızca WhatsApp talep mesajı hazırlıyor, ödeme alınmadığını söylüyor. Aylık/Yıllık düğmeleri, etkiledikleri kutunun içine taşındı. PWA `adimplan-pwa-v86`.

## [Site içeriği yönetimi]
- Süper admindeki **Site İçeriği** sekmesi artık veritabanına kaydediyor ve değişiklikler tüm ziyaretçilere görünüyor: ana sayfa yazıları, bölümleri gösterme/gizleme, sık sorulan sorular ve WhatsApp numarası. Yalnızca platform yöneticisi değiştirebilir. Canlıda `020_site_content.sql` uygulanmalıdır.
- Yalnızca yöneticinin tarayıcısına kaydeden eski düzenleyici ve `cms-cloud.js` kaldırıldı. Eski tarayıcı kaydı silinmez ama artık uygulanmaz. PWA `adimplan-pwa-v85`.

## [Destek e-postası ayarı]
- Destek adresi artık süper admin panelindeki **Destek E-postası** sekmesinden değiştiriliyor. Adres ana sayfada, destek sohbetinde, Hata Bildir penceresinde ve Verilerim sayfasında kullanılıyor. Varsayılan adres `halukcansarioz19@gmail.com`. Canlıda `019_support_contact.sql` uygulanmalıdır. PWA `adimplan-pwa-v79`.

## [Örnek veriler ve çerez bildirimi]
- Koç ve öğrenci panellerinde örnek veriler artık yalnızca demo modunda görünüyor. Gerçek hesapta gerçek bölümler (görevler, deneme netleri, mesajlar ve araç çubuğu) kalıyor. Öğrenci panelinde örnek bölümlerin içindeki yerel araçlar da (ör. OBP hesaplama, hızlı okuma) gerçek hesapta gizli. Tarayıcıdaki yerel kayıtlar silinmiyor.
- Ana sayfada **Hata Bildir** düğmesi artık çerez bildirimindeki **Anladım** düğmesini kapatmıyor. PWA `adimplan-pwa-v78`.

## [Düzeltme: Hata Bildir]
- **Hata Bildir** artık sunucuya ulaşmayan bildirimi alınmış gibi göstermiyor ve takip numarası uydurmuyor. Mesajı hazırlayıp WhatsApp veya e-posta ile kullanıcının göndermesini istiyor.
- Verilerim sayfasındaki indirme düğmesi, dosyada yalnızca onay ve talep kayıtlarının bulunduğunu söylüyor. PWA `adimplan-pwa-v77`.

## [v2.8.0]
### Yenilikler
- **Koç–öğrenci mesajları:** Koç hesabı bağlı öğrencisiyle, öğrenci kendi kurumunun sahip ve koçlarıyla yazışır. Uygulamada yazışmayı yalnızca iki taraf görür; mesajlar değiştirilemez ve silinemez. Gönderilemeyen mesaj gönderilmiş gibi görünmez. Yeni mesajlar sayfa açılınca veya **Yenile** ile gelir (anlık bildirim yoktur). Canlıda `018_private_messages.sql` uygulanmalıdır. PWA `adimplan-pwa-v61`.

## [v2.7.4]
### Düzeltmeler
- Sunucu yeniden yayınlanabiliyor: `v25_routes` eksik `httpx` paketi yüzünden açılışı durduruyordu. Kimlik denetimi olmayan bu uçlar şimdilik uygulamaya bağlanmıyor.
- Koç-öğrenci mesajlaşma, paket yönetimi ve dışa aktarma paneli sayfalardan kaldırıldı. Panel, kaydedilmeyen mesajı gönderilmiş, seçilen paketi etkin gösteriyordu. PWA `adimplan-pwa-v60`.
- CI artık sunucunun yalnızca yayın paketleriyle açıldığını da denetliyor.

## [v2.5.0]
### Yenilikler
- **Koç-Öğrenci Mesajlaşma:** RLS destekli mesajlaşma altyapısı (`012_coach_student_messages.sql`) ve `backend/v25_routes.py` uç noktaları eklendi.
- **Abonelik & Paket Yönetim Ekranı:** Paket ve abonelik yönetimi arayüzü eklendi.
 - **Otomatik Excel/CSV & PDF Dışa Aktarma:** Rapor ve verilerin otomatik Excel/CSV ve PDF olarak dışa aktarılması eklendi.
  ## [v2.7.3]
### Düzeltmeler
- Dar telefon ekranlarında ana sayfanın üstündeki "Ücretsiz Başla" düğmesi artık sağdan kesilmiyor; tek satırda kalıyor. 480 pikselden dar ekranda "AKADEMİ" alt yazısı gizlenir. PWA `adimplan-pwa-v53`.

## [v2.7.2]
### Düzeltmeler
- Ana sayfada görünen `meta name="description"` yazısı ve yönetici sayfalarındaki bozuk kapanış etiketleri düzeltildi. `admin.html` içindeki bozuk `admin-enterprise.js` bağlantısı kaldırıldı (dosya bu hata yüzünden zaten yüklenmiyordu ve uydurma kayıtlar içeriyor).
- Süper admin artık uydurma abone ve gelir göstermez; eski sürümün tarayıcıya yazdığı örnekler silinir.
- Ana uygulamaya "Örnek veri" uyarısı, ana sayfa görsellerine "temsili" notu eklendi. PWA `adimplan-pwa-v52`.

## [v2.7.1]
### Düzeltmeler
- Haftalık veli raporu gönderim ucu artık hiçbir şey göndermeden "dispatched" bildirmez; `not_implemented` döner ve zamanlanmış iş uyarı yazar. Otomatik gönderim henüz yoktur.
- "AI Plan Öner" düğmesi sunucuya hiç ulaşmıyordu (adres, oturum bilgisi ve alanlar eksik). Yeni adı **Plan Taslağı**: koç konuları ve süreyi girer; hazır şablon olduğu ve sunucuda mı tarayıcıda mı hazırlandığı yazılır. API adresi `config.js` içindedir. PWA `adimplan-pwa-v51`.

## [v2.7.0]
### Yenilikler
- **Site içi bildirim:** Öğrenci panelinde bekleyen yeni görevler ve yeni deneme netleri üstte sayılır, listede "Yeni" etiketiyle gösterilir; "Gördüm" ile kapatılır. Görüldü bilgisi yalnızca o tarayıcıda tutulur. Anlık (push) veya e-posta bildirimi değildir. Veritabanı değişikliği yoktur. PWA `adimplan-pwa-v50`.

## [v2.6.0]
### Yenilikler
- **Haftalık Veli Özeti:** Koç panelindeki rapor listesi artık gerçek görev tamamlama sayısını (son günü bu 7 günde olanlar) ve bu haftaki deneme netlerini (her türün en yenisi) de içerir. Hesabı olmayan öğrenci için de rapor açılır. Veritabanı değişikliği yoktur. PWA `adimplan-pwa-v49`.
### Düzeltmeler
- Soru veya odak kaydı olmayan öğrencinin raporunda "0 soru" yazılmaz; alan gösterilmez.

## [v2.5.0]
### Yenilikler
- **Gerçek deneme netleri:** Koç, "Deneme Netleri" bölümünden TYT, AYT, LGS veya diğer deneme neti girer ve siler; öğrenci "Deneme Netlerim" bölümünde tür bazında liste, değişim ve grafik görür. `017_exam_attempts_students.sql` gerekir.
- Görev ve deneme bölümlerinin ortak kodu `live-common.js` dosyasında. PWA `adimplan-pwa-v45`.
### Güvenlik
- Deneme tablosu hesabı olmayan öğrencileri de kabul eder (`students` kaydına bağlı). Yalnızca gerekli izinler verilir; öğrenci kendi netini yalnızca okur. Metin, tür, net ve tarih sınırları eklendi.

## [v2.4.0]
### Yenilikler
- **Gerçek görevler:** Koç, koç panelindeki "Öğrenci Görevleri" bölümünden görev atar ve siler; öğrenci "Koçumun Görevleri" bölümünde görür ve tamamlar. `016_study_task_grants.sql` gerekir.
- Girişten sonra kuruma bağlı öğrenci öğrenci paneline, koç ve kurum sahibi koç paneline gider. İki panelde ana uygulama ve "Verilerim" bağlantıları var.
### Düzeltmeler
- Koç panelindeki "Çıkış" artık oturumu kapatır; öğrenci paneline çıkış düğmesi eklendi. PWA `adimplan-pwa-v44`.
### Güvenlik
- Görev tablosunda yalnızca gerekli sütun izinleri verilir; görevi veren kişi sunucuda belirlenir, metin uzunlukları sınırlanır.

## [v2.3.2]
### Güvenlik
- Plan önerisi, veli rapor özeti ve seans kaydı uçları artık giriş anahtarını Supabase ile doğrular ve koç veya kurum sahibi üyeliği arar. Önceden herhangi bir metin kabul ediliyordu.
- Seans kayıtlarında `SUPABASE_SERVICE_ROLE_KEY` kullanılmaz; istekler kullanıcının kendi oturumuyla yapılır. Bellekteki kayıtlar kullanıcıya göre ayrılır.
- Davet oluşturma yalnızca ilgili kurumun koçu veya sahibi içindir; herkese açık davet sorgusu iç kimlikleri döndürmez ve süresi dolan daveti reddeder.
- İmzasız ödeme bildirimi saklanmaz.

### Düzeltmeler
- Kimseyi bağlamayan "Öğrenci Davet Linki Üret" kutusu, görüşme saatinden bağımsız hatırlatıcı ve girişteki davet bandı kaldırıldı; koç panelinde `davet.html` bağlantısı var. PWA `adimplan-pwa-v43`.

## [v2.3.1]
### Düzeltmeler
- Koç paneli: uydurma bildirim listesi, hiçbir bildirim göndermeyen hatırlatıcı ayarı, sabit isim ve tarihle taslak üreten "Şimdi Oluştur" düğmesi ve mesaj göndermeden "iletildi" diyen toplu mesaj düğmesi kaldırıldı.
- Haftalık rapor ekranlarındaki "Gönder" düğmesi "Gönderildi olarak işaretle" oldu; ekranlar mesaj göndermez.
- Öğrenci paneli: net çizgi grafiği tüm denemeleri gösterir ve 100 üstü netleri düzleştirmez.
- Ana uygulama veli raporu: "Haftalık" ifadesi ve sabit kurum adı kaldırıldı; ruh hali yalnızca seçildiyse yazılır.
- Giriş sayfasının altında görünen bozuk `</html>` yazısı düzeltildi. PWA `adimplan-pwa-v42`.

## [v2.3.0]
### Yenilikler ve İyileştirmeler
- **Abonelik Kotası, Webhook, AI Deneme Yorumu ve Davet API (PR #72):** `011_billing_invites_attendance.sql` migrasyonu ve `public.is_tenant_staff` RLS testleri, `backend/v23_routes.py` abonelik kotası, deneme kilidi, HMAC billing webhook, AI deneme yorumu ve davet token API uçları eklendi.
- **Kurumsal CSV/Yoklama, Koç Davet/Bildirim ve PWA v41 (PR #73):** `frontend/admin-enterprise.js` ile toplu CSV aktarımı ve yoklama, `frontend/coach-reminders-invites.js` ile davet linki, 30 dk Notification API bildirimi ve `?invite=` karşılama ile `adimplan-pwa-v41` servis çalışanı güncellemesi eklendi.
  - 
## [v2.2.0]

### Yenilikler ve İyileştirmeler
- **Veli E-posta Gönderici (PR #67):** Haftalık onaylanmış veli raporlarının e-posta ile gönderimi eklendi.
- **Ana Sayfa Görsel Düzeltmeleri (PR #68):** Ana sayfa düzeni ve görsel tutarlılık iyileştirmeleri yapıldı.
- **Süper Admin Tam Metin CMS (PR #69):** Süper Admin paneline tam metin içerik yönetim sistemi (CMS) desteği eklendi.
- **Supabase Bulut CMS (PR #70):** 010_site_settings_cms.sql migrasyonu, cms-cloud.js entegrasyonu ve adimplan-pwa-v40 servis çalışanı güncellemesi eklendi.
- **Yetki/Kalıcılık ve Pazar 15:00 Cron (PR #71):** v17_routes.py yetki/kalıcılık iyileştirmeleri, get_system_capabilities() uyumluluğu ve her Pazar 12:00 UTC (15:00 TR) çalışan weekly-parent-reports.yml iş akışı eklendi.
- 
## [v2.1.1]

### Güvenlik ve Altyapı
- **CodeQL Güvenlik Düzeltmeleri (PR #55):** CodeQL #1 ve #5 güvenlik uyarıları giderildi ve iş akışı `CodeQL Action v4` sürümüne yükseltildi.
- **Yönlendirme ve Dokümantasyon (PR #55):** `/reset-password` rewrite kuralı eklendi ve `README.md` hizalandı.
- **Veritabanı Migrasyonu:** Çift `006_` önek çakışmasını gidermek için `supabase/migrations/006_full_panels_rls.sql` dosyası `009_full_panels_rls.sql` olarak yeniden adlandırıldı.
- **Docker Compose:** `backend` servisine opsiyonel `.env` yüklemesi ve `SUPABASE_URL`/`SUPABASE_ANON_KEY` ortam değişkenleri eklendi; `8080` portunda `frontend/` statik önizleme servisi (`python:3.11-slim`) tanımlandı.
  
## [v2.9.0]

### Değişiklikler
- Tailwind artık CDN'den tarayıcıda derlenmiyor; sayfa başına derlenmiş `frontend/tw-*.css` kullanılıyor (`tools/tailwind`, CI güncelliği denetler). Service worker önbelleği `adimplan-pwa-v38` oldu.

## [v2.8.1]

### Düzeltmeler
- Sitedeki doğrulanamayan veya yanlış gizlilik ve güvenlik ifadeleri (KVKK uyumu, 30 günde yedekler dahil silme, hassas verinin tarayıcıya yazılmaması, performans çerezleri) kaldırıldı veya düzeltildi. Metinler hukuki incelemeden geçmedi. Service worker önbelleği `adimplan-pwa-v37` oldu.

## [v2.8.0]

### Eklenenler
- Sunucuda onay kaydı ve `verilerim.html` üzerinden bilgi, düzeltme ve silme talebi; süper yöneticide "Veri Talepleri" sekmesi (`015_kvkk_records.sql`, elle uygulanmalıdır). Service worker önbelleği `adimplan-pwa-v36` oldu.

## [v2.7.0]

### Güvenlik
- Bulut yedeği yalnızca giriş yapmış, kuruma bağlı koç ve kurum sahiplerine açık; her yedek oluşturan hesaba ait, hesap başına en fazla 5 anahtar (`014_workspace_snapshot_owners.sql`, elle uygulanmalıdır). Service worker önbelleği `adimplan-pwa-v35` oldu.

## [v2.6.0]

### Düzeltmeler
- Veli raporu eksik alanları artık örnek değerlerle doldurmuyor; verisi olmayan alan gizleniyor. Parametresiz açılan rapor "ÖRNEK RAPOR" olarak işaretleniyor.
- Koç panelindeki, sabit sayılarla rapor üreten "Veli Raporu Üret" düğmesi kaldırıldı.

### Eklenenler
- Koç panelinde son 7 günün veritabanındaki soru ve Pomodoro kayıtları ile bunlardan veli raporu.
- Koç, öğrenci ve program ekranlarında "Örnek veri" uyarısı. Service worker önbelleği `adimplan-pwa-v34` oldu.

## [v2.5.1]

### Düzeltmeler
- Öğrenci hızlı araçlarındaki Pomodoro ve soru kayıtları sayfa yenilenince kaybolmuyor; veritabanına yazılıyor, gönderilemezse tarayıcıda bekliyor (`013_student_log_grants.sql`, elle uygulanmalıdır). Service worker önbelleği `adimplan-pwa-v33` oldu.

## [v2.5.0]

### Güvenlik
- Öğrenciler artık birbirinin üyelik ve profil kaydını göremez (`012_member_privacy.sql`, elle uygulanmalıdır).
- Üyelik kaydı olan kullanıcının panel rolü kayıt formundan değil üyelikten gelir. Service worker önbelleği `adimplan-pwa-v32` oldu.
- Kurum ve öğrenci izolasyonu testi (`tests/rls`) CI'a eklendi.

## [v2.4.1]

### Düzeltmeler
- "Dershane Kurumu" rolü artık "Bireysel Koç" olarak görünmüyor. Kuruma bağlı olmayan dershane hesabı girişte kurum başvurusu sayfasına yönlendirilir.
- Service worker önbelleği `adimplan-pwa-v31` oldu.

## [v2.4.0]

### Eklenenler
- **Koç ve Öğrenci Daveti:** `davet.html` ve `011_invitations.sql`. Veritabanı güncellemesi elle uygulanmalıdır. Service worker önbelleği `adimplan-pwa-v30` oldu.

## [v2.3.0]

### Eklenenler
- **Onaylı Kurum Başvurusu:** `kurum-basvuru.html`, süper admin panelinde onay ekranı ve `010_organization_requests.sql`. Veritabanı güncellemesi elle uygulanmalıdır. Service worker önbelleği `adimplan-pwa-v29` oldu.

## [v2.2.3]

### Düzeltmeler
- **Giriş ve Kayıt Uyarıları:** Giriş, kayıt ve şifre sıfırlama isteğindeki Supabase hataları Türkçe gösteriliyor. Service worker önbelleği `adimplan-pwa-v28` oldu.

## [v2.2.2]

### Düzeltmeler
- **Şifre Yenileme Uyarıları:** Şifre güncelleme hataları Türkçe gösteriliyor. Service worker önbelleği `adimplan-pwa-v27` oldu.

## [v2.2.1]

### Düzeltmeler
- **Öğrenci Paneli Yerleşimi:** Dosyanın sonuna kaymış `<main>` etiketi yerine alındı; içerik artık ana alanda. Hızlı araç çubuğu küçültülebiliyor ve sayfa sonunda içeriği kapatmıyor. Service worker önbelleği `adimplan-pwa-v26` oldu.

## [v2.2.0]

### Eklenenler
- **Google ile Giriş:** Giriş sayfasına "Google ile devam et" düğmesi eklendi. İlk girişte rol seçimi ve KVKK onayı zorunludur. Düğme yalnızca Supabase'de Google sağlayıcısı açıkken görünür. Kurulum: `supabase/GOOGLE_LOGIN_SETUP.md`. Service worker önbelleği `adimplan-pwa-v25` oldu.

## [v2.1.1]

### Düzeltmeler
- **Veli E-postası:** Resend isteğine `User-Agent` başlığı eklendi (başlıksız istekler 403 / 1010 ile reddediliyor). Boş `RESEND_FROM_EMAIL` artık varsayılan göndericiye düşüyor.
- **Şifre Sıfırlama:** Giriş sayfasındaki ikinci (`prompt`) sıfırlama akışı kaldırıldı; `login.html` ve `auth-callback.js` tek Supabase istemcisi kullanıyor.
- **E-posta Kurulumu:** `supabase/EMAIL_SETUP.md` eklendi (yönlendirme adresleri ve özel SMTP). Service worker önbelleği `adimplan-pwa-v24` oldu.

## [v2.1.0]

### Eklenenler ve İyileştirmeler
- **Animasyonlar ve SVG İllüstrasyonlar (PR #45):** Ana sayfa ve ürün bölümleri için akıcı animasyonlar ve özel SVG illüstrasyonları eklendi.
- **SSS Bölümü (PR #46):** Sıkça Sorulan Sorular bölümü 12 kapsamlı soru-cevap ile güncellendi.
- **3B Perspektifli Katmanlı Görsel Vitrinler (PR #47):** Ürün arayüzlerini öne çıkaran 3B perspektifli katmanlı görsel vitrinler eklendi.
- **SEO, Open Graph ve Site Haritası:** `frontend/index.html` için Türkçe SEO meta açıklaması, canonical bağlantı, Open Graph / Twitter Card etiketleri eklendi; `frontend/sitemap.xml` tüm v2 sayfaları ve `2026-11-27` tarihiyle güncellendi.

## [v2.0.0]

### Eklenenler ve İyileştirmeler
- **Etkileşimli Optik Okuyucu:** `frontend/optical-reader.html` ile etkileşimli optik baloncuk ızgarası, CSV toplu içe/dışa aktarım, otomatik D/Y/B + net analizi ve veli raporu kısayolu eklendi.
- **PWA Güncellemesi:** Service worker önbellek sürümü `adimplan-pwa-v23` olarak güncellendi.
- **Playwright E2E Testleri:** `test_optical_reader_loads_and_scores` E2E testi eklendi.
## [v1.9.0]

### Eklenenler ve İyileştirmeler
- **Paylaşılabilir Haftalık Veli Raporu:** `parent-report.html` ile URL parametreleri üzerinden paylaşılabilir haftalık veli raporu sayfası eklendi.
- **Koç Paneli Tek Tıkla Rapor Bağlantısı:** `frontend/coach-live-hooks.js` içindeki **Veli Raporu Üret** modalına `URLSearchParams` ile oluşturulan **Paylaşılabilir Raporu Aç** bağlantısı eklendi.
- **PWA Güncellemesi:** Service worker önbellek sürümü `adimplan-pwa-v22` olarak güncellendi.
- **Playwright E2E Testleri:** `parent-report.html` ve koç modalı rapor bağlantısı için yeni E2E testleri eklendi.
## [v1.8.1]

### Eklenenler ve İyileştirmeler
- **E-posta Doğrulama ve Auth Yönlendirme:** `emailRedirectTo`, PKCE (`code`) ve OTP (`token_hash`) doğrulama akışları eklendi.
- **Şifre Sıfırlama Modalı:** `auth-callback.js` ile sayfa içi şifre sıfırlama modalı ve hata/bilgi uyarı banner'ı desteği eklendi.
- **Vercel Auth Rewrite Kuralları:** `vercel.json` yapılandırmasına auth callback yönlendirme/rewrite kuralları eklendi.
- **PWA Güncellemesi:** Service worker önbellek sürümü `adimplan-pwa-v21` olarak güncellendi.
- **Playwright E2E Testleri:** `tests/test_frontend_e2e.py` dosyasına `auth-callback` PKCE yönlendirme ve hata uyarısı E2E testleri eklendi.

## [v1.8.0]

### Eklenenler ve İyileştirmeler
- **Canlı Senkronizasyon ve Hook'lar:** `supabase-sync.js`, `coach-live-hooks.js` ve `student-live-hooks.js` entegrasyonları eklendi.
- **PWA Güncellemesi:** Service worker önbellek sürümü `adimplan-pwa-v20` olarak güncellendi.
- **Yeni Okuma ve Yetenek Uç Noktaları:** Yeni okuma (API reads) ve capabilities uç noktaları eklendi.

## [v1.7.0]

### Eklenenler ve İyileştirmeler
- **Yeni Ön Panel ve Rotalar:** Yeni ön panel arayüzü ve `v17_routes.py` API rotaları eklendi.
- **Veritabanı Migrasyonu:** `006_full_panels_rls.sql` tam panel RLS veritabanı migrasyonu eklendi.
- **Docker Compose Kurulumu:** Yerel geliştirme ve çalıştırma için `docker-compose.yml` yapılandırması eklendi.

## [v1.6.0]
### Eklenenler ve İyileştirmeler
- **Yeni Sayfalar ve PWA Önbellekleme:** `program.html`, `student.html`, `coach-panel.html` ve `pricing.html` sayfaları eklendi; `index.html` navigasyon bağlantıları güncellendi ve `frontend/sw.js` önbellek listesine eklendi.
- **Playwright E2E Testleri:** Yeni sayfalar ve kullanıcı akışları için yeni Playwright E2E testi eklendi.
- **Kimlik Doğrulama ve Güvenlik İyileştirmeleri:** Kimlik doğrulama akışları geliştirildi; CodeQL statik analiz ve Dependabot bağımlılık güvenliği iyileştirmeleri uygulandı.
## [v1.5.0]

### Eklenenler ve İyileştirmeler
- **Kimlik Doğrulama ve Rol Bazlı Yetkilendirme (PR #2):** Gerçek giriş doğrulaması, rol bazlı yetki kontrolleri ve `005_role_based_access.sql` veritabanı migrasyonu eklendi.
- **Bağımlılık Sabitleme, Redis ve CI/E2E Güncellemeleri (PR #3):** Üretim bağımlılıkları sabitlendi ve geliştirme bağımlılıkları `requirements-dev.txt` dosyasına ayrıldı; opsiyonel Redis tabanlı rate-limit ve önbellek desteği eklendi; Playwright E2E testleri, CI Node 24 güncellemesi ve `README.md` dokümantasyon güncellemesi yapıldı.
- **Docker Güvenlik Sertleştirmesi:** `backend/Dockerfile` dosyasına non-root `appuser` kullanıcısı (`USER appuser`) ve `/health` uç noktasını doğrulayan Python tabanlı `HEALTHCHECK` yönergesi eklendi.

## [v1.4.0]

### Eklenenler
- **Günler Arası Sürükle-Bırak Haftalık Takvim:** `frontend/app.html` (`#tab-0`) üzerindeki 7 günlük `.week-grid` tablosunda her gün sütunu sürükle-bırak hedefi (`ondragover`, `ondrop`) haline getirildi; görev kartları sürüklenebilir (`draggable="true"`) ve karta tıklanarak tamamlandı işaretlenebilir yapıldı, gün değişiklikleri anında `localStorage`'a kaydedilir.
- **Playwright E2E Kapsamı:** `tests/test_frontend_e2e.py` dosyasına `test_weekly_grid_view_toggle` testi eklenerek `#btnViewGrid` ile 7 sütunlu tablonun görünürlüğü ve `390px` mobil ekranda yatay taşma olmadığı doğrulandı (17/17 E2E).

## [v1.3.0]

### Eklenenler
- **7 Günlük Haftalık Tablo Görünümü:** `frontend/app.html` içinde `#btnViewGrid` / `#btnViewList` geçişiyle Pazartesi'den Pazar'a 7 sütunlu `.week-grid` haftalık program tablosu eklendi.
- **Web Audio Pomodoro Zil Sesi:** Pomodoro zamanlayıcısı tamamlandığında Web Audio API tabanlı bildirim zil sesi eklendi.

## [v1.2.0]

### Eklenenler
- **Kurumsal Marka & Favicon:** `frontend/favicon.svg` (İvme Akademi indigo `#4f46e5` → `#6366f1` rozet ve beyaz `İA` logosu) oluşturuldu; `index.html`, `login.html`, `app.html` ve `admin.html` sayfalarına eklendi.
- **Güvenlik ve Şeffaflık Dokümantasyonu:** `SECURITY.md` (KVKK bildirim e-postası, PostgreSQL RLS izolasyonu, rate limiting, 30 dk oturum kilidi, güvenlik başlıkları) ve `CHANGELOG.md` eklendi.
- **Vercel & Güvenlik Başlıkları:** `vercel.json` üzerinde `cleanUrls` ve HTTP güvenlik başlıkları yapılandırıldı.
- **Uçtan Uca Testler (E2E):** GitHub Actions CI iş akışına 16/16 Playwright senaryosunu çalıştıran `frontend-e2e` işi eklendi.

## [v1.1.0]

### Eklenenler
- **Çok-Kiracılı (Multi-Tenant) & RLS Altyapısı:** Supabase/PostgreSQL üzerinde kiracı izolasyonu ve veritabanı migrasyonları (`daily_mood_logs` dahil) tamamlandı.
- **Faturalandırma ve Veli Bildirimleri:** `/api/billing/quote` ve `/api/notify/parent-email` uç noktaları ile kapsamlı backend testleri eklendi.
- **Arayüz İyileştirmeleri:** `login.html`, `app.html` ve `admin.html` için tipografi ve yönetim paneli modernizasyonu yapıldı.

## [v1.0.0]

### Eklenenler
- **İlk Sürüm (MVP):** FastAPI tabanlı analitik ve koçluk backend servisi, öğrenci takip arayüzü, davet/kayıt akışı ve temel CI (`test`) iş akışı yayına alındı.
