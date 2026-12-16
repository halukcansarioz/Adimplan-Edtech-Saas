-- Öğrencinin sınav türü başına hedef neti (TYT/AYT/LGS/Diğer).
-- Öğrenci kendi hedefini yazar; kurum personeli okur; bağlı veli okur.

begin;

create table if not exists public.student_exam_targets (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    exam_type text not null check (exam_type in ('TYT', 'AYT', 'LGS', 'Diğer')),
    target_net numeric(6, 2) not null check (target_net > 0 and target_net <= 200),
    updated_at timestamptz not null default now(),
    constraint student_exam_targets_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade,
    constraint student_exam_targets_one_per_type unique (tenant_id, student_id, exam_type)
);

alter table public.student_exam_targets enable row level security;

drop policy if exists staff_read on public.student_exam_targets;
create policy staff_read on public.student_exam_targets for select
    using (public.is_tenant_staff(tenant_id));

drop policy if exists own_all on public.student_exam_targets;
create policy own_all on public.student_exam_targets for all
    using (public.is_own_student(tenant_id, student_id))
    with check (public.is_own_student(tenant_id, student_id));

drop policy if exists parent_read on public.student_exam_targets;
create policy parent_read on public.student_exam_targets for select
    using (exists (
        select 1 from public.students s
        where s.id = student_exam_targets.student_id
          and s.tenant_id = student_exam_targets.tenant_id
          and public.is_parent_of_user(s.tenant_id, s.user_id)
    ));

revoke all on public.student_exam_targets from anon, authenticated;
grant select, insert, update, delete on public.student_exam_targets to authenticated;

commit;
