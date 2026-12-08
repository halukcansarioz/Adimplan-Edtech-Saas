-- 035_student_delete_only_when_archived.sql
-- Öğrencinin kalıcı silinmesi (KVKK silme talebi) yalnızca arşivdeki kayıtlar için yapılabilir.
-- Uygulama kullanıcılarının (authenticated) aktif bir öğrenciyi yanlışlıkla silmesini veritabanı engeller.
-- Bağlı görev, deneme, hedef, not vb. kayıtlar mevcut ON DELETE CASCADE kurallarıyla birlikte silinir.
begin;

create or replace function public.guard_student_hard_delete()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if auth.role() = 'authenticated' and old.archived_at is null then
        raise exception 'student_not_archived'
            using errcode = 'P0001',
                  hint = 'Önce öğrenciyi arşivleyin, sonra kalıcı silin.';
    end if;
    return old;
end;
$$;

revoke all on function public.guard_student_hard_delete() from public, anon, authenticated;

drop trigger if exists students_guard_hard_delete on public.students;
create trigger students_guard_hard_delete
    before delete on public.students
    for each row execute function public.guard_student_hard_delete();

commit;
