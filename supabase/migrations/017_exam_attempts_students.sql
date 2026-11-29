-- 017_exam_attempts_students.sql
-- Deneme netleri. Denemeler artık profile değil kurumun öğrenci kaydına
-- (public.students, bkz. 008) bağlanır; hesabı olmayan öğrenciye de girilebilir.
--   owner/coach : kendi kurumundaki denemeleri görür, ekler, siler
--   student     : yalnızca kendi denemelerini görür
-- 001-008 ve 010-016'dan sonra çalıştırın. Birden fazla kez çalıştırılabilir.

-- Eski biçimde (profil kimliğiyle) satır varsa sessizce bozmak yerine dur.
do $$
begin
    if exists (
        select 1 from (
            select student_id, tenant_id from public.exam_attempts
            union all
            select student_id, tenant_id from public.exam_topic_stats
        ) r
        where not exists (
            select 1 from public.students s where s.id = r.student_id and s.tenant_id = r.tenant_id
        )
    ) then
        raise exception 'exam rows reference profiles; migrate them to public.students first';
    end if;
end $$;

alter table public.exam_attempts drop constraint if exists exam_attempts_student_id_fkey;
alter table public.exam_attempts drop constraint if exists exam_attempts_student_record_fkey;
alter table public.exam_attempts add constraint exam_attempts_student_record_fkey
    foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade;

alter table public.exam_topic_stats drop constraint if exists exam_topic_stats_student_id_fkey;
alter table public.exam_topic_stats drop constraint if exists exam_topic_stats_student_record_fkey;
alter table public.exam_topic_stats add constraint exam_topic_stats_student_record_fkey
    foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade;

drop policy if exists student_read_own on public.exam_attempts;
create policy student_read_own on public.exam_attempts for select
    using (public.is_own_student(tenant_id, student_id));
drop policy if exists student_read_own on public.exam_topic_stats;
create policy student_read_own on public.exam_topic_stats for select
    using (public.is_own_student(tenant_id, student_id));

-- Farklı sınavların netleri karşılaştırılamaz.
alter table public.exam_attempts add column if not exists exam_type text not null default 'TYT';
alter table public.exam_attempts drop constraint if exists exam_attempts_value_limits;
alter table public.exam_attempts add constraint exam_attempts_value_limits check (
    exam_type in ('TYT', 'AYT', 'LGS', 'Diğer')
    and length(btrim(exam_name)) between 1 and 120
    and total_net between -100 and 200
    and exam_date between date '2000-01-01' and date '2100-12-31'
);

create index if not exists exam_attempts_tenant_student_idx
    on public.exam_attempts (tenant_id, student_id, exam_date desc);

-- Önce her şeyi geri al (TRUNCATE gibi RLS'ten etkilenmeyen yetkiler dahil).
revoke all on public.exam_attempts, public.exam_topic_stats, public.student_topic_heatmap
    from anon, authenticated;
grant select, delete on public.exam_attempts to authenticated;
grant insert (tenant_id, student_id, exam_name, exam_type, exam_date, total_net)
    on public.exam_attempts to authenticated;
