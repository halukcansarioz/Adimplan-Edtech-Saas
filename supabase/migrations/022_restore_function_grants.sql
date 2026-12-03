-- 013'ün ilk sürümü, giriş yapmış herkese public şemasındaki bütün fonksiyonları açıyordu.
-- can_invite yalnızca davet fonksiyonlarının içinden çağrılır (011_invitations.sql).
-- Tekrar çalıştırılması güvenlidir.
revoke all on function public.can_invite(uuid, uuid, text) from public, anon, authenticated;
