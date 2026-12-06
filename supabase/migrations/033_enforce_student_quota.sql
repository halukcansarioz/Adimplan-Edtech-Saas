-- 033_enforce_student_quota.sql
-- Run after 032_student_private_note_extra_work.sql (numara çakışırsa sıradaki boş numarayı kullanın)
-- Plan öğrenci kontenjanını veritabanında zorlar: kurumun subscriptions kaydı varsa ve
-- student_limit doluysa, aktif (arşivde olmayan) öğrenci sayısı limite ulaştığında yeni öğrenci
-- eklenemez. Önceden yalnızca arayüz/arka uç hesaplıyordu; doğrudan API çağrısı limiti aşabiliyordu.
--
-- Bilinçli karar: subscriptions kaydı OLMAYAN kurumlar (örn. deneme dönemi) sınırlanmaz.
-- Deneme politikası (kaç öğrenci, kaç gün) netleşince o kurumlar için kayıt açılarak
-- sınır uygulanır. Bu migration bugün hiçbir kurumun davranışını değiştirmez.
-- service_role (sunucu) çağrıları sınırlanmaz.

begin;

create or replace function public.enforce_student_quota()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    plan_limit integer;
    active_count integer;
begin
    if auth.role() = 'service_role' then
        return new;
    end if;

    select s.student_limit into plan_limit
    from public.subscriptions s
    where s.tenant_id = new.tenant_id;

    if plan_limit is null then
        return new;
    end if;

    -- archived_at sütunu varsa arşivdekiler sayılmaz (jsonb ile sütun yokken de çalışır).
    select count(*) into active_count
    from public.students st
    where st.tenant_id = new.tenant_id
      and (to_jsonb(st) ->> 'archived_at') is null;

    if active_count >= plan_limit then
        raise exception 'student_quota_exceeded'
            using errcode = 'P0001',
                  hint = 'Plan öğrenci kontenjanı doldu.';
    end if;
    return new;
end;
$$;

revoke all on function public.enforce_student_quota() from public, anon, authenticated;

drop trigger if exists enforce_student_quota on public.students;
create trigger enforce_student_quota
    before insert on public.students
    for each row execute function public.enforce_student_quota();

commit;
