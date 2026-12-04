-- 024_student_topic_progress.sql
-- Run after 023_parent_column_isolation_and_backup_quota.sql
-- Koçun, hesabı olmayanlar dahil her öğrenci (public.students) için konu tamamlama
-- işaretlemesi. Eski student_curriculum_progress profiles(id)'ye bağlı olduğundan
-- hesabı olmayan öğrenciyi tutamaz; bu tablo students kaydına bağlıdır.
-- Yazma yalnızca kurum personeli; öğrenci yalnızca kendi satırlarını okur; veli erişimi yok.

begin;

create table if not exists public.student_topic_progress (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    exam_code text not null default 'YKS' check (char_length(exam_code) between 1 and 20),
    subject text not null check (char_length(btrim(subject)) between 1 and 80),
    topic text not null check (char_length(btrim(topic)) between 1 and 160),
    completed boolean not null default false,
    completed_at timestamptz,
    is_custom boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint student_topic_progress_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade,
    constraint student_topic_progress_unique unique (tenant_id, student_id, exam_code, subject, topic)
);

create index if not exists student_topic_progress_student_idx
    on public.student_topic_progress (tenant_id, student_id);

alter table public.student_topic_progress enable row level security;

drop policy if exists staff_all on public.student_topic_progress;
create policy staff_all on public.student_topic_progress for all
    using (public.is_tenant_staff(tenant_id))
    with check (public.is_tenant_staff(tenant_id));

drop policy if exists student_read_own on public.student_topic_progress;
create policy student_read_own on public.student_topic_progress for select
    using (public.is_own_student(tenant_id, student_id));

revoke all on public.student_topic_progress from anon, authenticated;
grant select, insert, update, delete on public.student_topic_progress to authenticated;

commit;
