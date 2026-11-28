# Yönetici hesapları

Yönetici panellerinde varsayılan şifre veya demo girişi yoktur.

## 1. Kullanıcı oluştur
Supabase panelinde **Authentication > Users > Add user** ile e-posta ve güçlü bir
şifre girin ("Auto Confirm User" işaretli). Şifreyi kimseyle paylaşmayın.

## 2. Yetki ver (SQL Editor)
Aşağıdaki iki yerde `EPOSTA` yerine kendi adresinizi yazın.

Süper admin paneli (`/super-admin.html`):

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"platform_admin": true}'
where email = 'EPOSTA';
```

Kurum paneli (`/admin.html`) için kullanıcı bir kurumun sahibi (`owner`) olmalı:

```sql
with u as (
  select id, email from auth.users where email = 'EPOSTA'
), p as (
  insert into public.profiles (id, full_name)
  select id, email from u
  on conflict (id) do update set full_name = public.profiles.full_name
  returning id
), t as (
  insert into public.tenants (name, slug)
  values ('Adimplan', 'adimplan')
  on conflict (slug) do update set name = public.tenants.name
  returning id
)
insert into public.memberships (tenant_id, user_id, role)
select t.id, p.id, 'owner' from t, p;
```

Yetkiyi geri almak için ilgili `memberships` satırını silin veya
`platform_admin` alanını kaldırın.

## Kurum başvuruları

`migrations/010_organization_requests.sql` uygulandıktan sonra koçlar
`/kurum-basvuru.html` sayfasından başvurur. Başvurular `/super-admin.html`
içindeki **Kurum Başvuruları** sekmesinden onaylanır; bunun için hesabınızda
`platform_admin` yetkisi bulunmalıdır (yukarıdaki 2. adım). Onay, kurumu
oluşturur ve başvuranı `owner` yapar.

## Davetler

`migrations/011_invitations.sql` uygulandıktan sonra kurum sahibi ve koçlar
`/davet.html` sayfasından davet bağlantısı oluşturur. Bağlantı otomatik e-posta
ile gönderilmez; elle iletilir. Yalnızca yazılan e-postanın doğrulanmış hesabı
kabul edebilir, 7 gün geçerlidir ve tek kullanımlıktır.

## Veri talepleri (015)

Talepler süper yönetici panelindeki "Veri Talepleri" sekmesinde görünür. Panel
yalnızca sonucu kaydeder. Süre, saklama yükümlülükleri ve ret gerekçeleri için
hukuk danışmanına başvurun. İşlemden önce talep sahibinin kimliğinden emin olun.

**Silme talebinde kontrol listesi.** Yalnızca hesabı silmek yeterli değildir:

1. Kullanıcı kimliğini ve e-postasını not edin.
2. Kurum sahibiyse kurumun sahipsiz kalmaması için önce ne olacağına karar verin.
3. `students` satırları hesap silinince **ad bilgisiyle kalır** (yalnızca `user_id`
   boşalır). Hesabı silmeden önce `user_id` ile bulup silin.
4. `invitations` tablosundaki e-posta adresini silin.
5. Koçların bulut yedekleri (`workspace_snapshots.payload`) ve tarayıcılarındaki
   yerel veriler öğrenci bilgisi içerebilir; ilgili koçlardan silmelerini isteyin.
6. Supabase Authentication ekranından kullanıcıyı silin. Bağlı kayıtlar silinir;
   talep kaydı kimliksiz olarak kalır, onay kayıtları silinir.
7. Veritabanı yedekleri, e-posta sağlayıcısı kayıtları ve daha önce gönderilmiş
   raporlar için saklama sürelerinizi uygulayın.
8. Talebi panelde "Tamamlandı" olarak kaydedin.
