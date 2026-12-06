-- 030_student_archive.sql
-- Run after 029_student_resource_owner_access.sql
-- Öğrenciyi silmeden arşive almak için. Arşivdeki öğrenci koç panelindeki seçim
-- listelerinde görünmez; kayıtları (görev, net, konu) korunur. Yeni izin gerekmez:
-- mevcut staff_all politikası güncellemeyi zaten yalnızca kurum personeline verir.

alter table public.students add column if not exists archived_at timestamptz;

create index if not exists students_active_idx on public.students (tenant_id) where archived_at is null;
