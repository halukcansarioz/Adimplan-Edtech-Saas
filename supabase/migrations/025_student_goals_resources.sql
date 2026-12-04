-- 025_student_goals_resources.sql
-- Run after 024_student_topic_progress.sql
-- Koçun, hesabı olmayanlar dahil her öğrenci (public.students) için hedef ve kaynak
-- (kitap/test) takibi. Yazma yalnızca kurum personeli; öğrenci yalnızca kendi satırlarını
-- okur; veli ve başka kurum göremez.

begin;

create table if not exists public.student_goals (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    title text not null check (char_length(btrim(title)) between 1 and 160),
    exam_code text not null default '' check (char_length(exam_code) <= 20),
    current_value numeric(10, 2) not null default 0 check (current_value >= 0),
    target_value numeric(10, 2) not null check (target_value > 0),
    due_date date,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint student_goals_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade
);

create index if not exists student_goals_student_idx on public.student_goals (tenant_id, student_id);

create table if not exists public.student_resources (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    title text not null check (char_length(btrim(title)) between 1 and 160),
    total_units integer not null check (total_units between 1 and 5000),
    done_units integer not null default 0 check (done_units >= 0),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint student_resources_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade,
    constraint student_resources_done_within_total check (done_units <= total_units)
);

create index if not exists student_resources_student_idx on public.student_resources (tenant_id, student_id);

do $$
declare
    t text;
begin
    foreach t in array array['student_goals', 'student_resources'] loop
        execute format('alter table public.%I enable row level security', t);
        execute format('drop policy if exists staff_all on public.%I', t);
        execute format('create policy staff_all on public.%I for all using (public.is_tenant_staff(tenant_id)) with check (public.is_tenant_staff(tenant_id))', t);
        execute format('drop policy if exists student_read_own on public.%I', t);
        execute format('create policy student_read_own on public.%I for select using (public.is_own_student(tenant_id, student_id))', t);
        execute format('revoke all on public.%I from anon, authenticated', t);
        execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    end loop;
end;
$$;

commit;
