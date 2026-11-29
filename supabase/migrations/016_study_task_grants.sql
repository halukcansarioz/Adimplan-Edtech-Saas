-- 016_study_task_grants.sql
-- Koçun verdiği görevler: erişim izinleri. RLS ilkeleri 005 ve 008'de tanımlıdır:
--   owner/coach : kendi kurumundaki görevlerde tam yetki
--   student     : yalnızca kendi görevlerini görür; yalnızca status değiştirebilir
--                 (limit_non_staff_update tetikleyicisi)
-- 001-008 ve 010-015'ten sonra çalıştırın. Birden fazla kez çalıştırılabilir.

-- Görevi veren, istemciden alınmaz; oturumdaki kullanıcıdır.
alter table public.study_tasks alter column coach_id set default auth.uid();

alter table public.study_tasks drop constraint if exists study_tasks_text_limits;
alter table public.study_tasks add constraint study_tasks_text_limits check (
    length(btrim(title)) between 1 and 200
    and length(task_type) between 1 and 40
    and length(meta) <= 500
);

create index if not exists study_tasks_tenant_student_idx
    on public.study_tasks (tenant_id, student_id, created_at desc);

-- Önce her şeyi geri al (TRUNCATE gibi RLS'ten etkilenmeyen yetkiler dahil).
revoke all on public.study_tasks from anon, authenticated;
grant select, delete on public.study_tasks to authenticated;
grant insert (tenant_id, student_id, title, due_date, task_type, meta)
    on public.study_tasks to authenticated;
grant update (title, due_date, task_type, meta, status)
    on public.study_tasks to authenticated;
