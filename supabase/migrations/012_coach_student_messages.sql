create table if not exists public.coach_student_messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  student_id uuid not null,
  sender_role text not null check (sender_role in ('coach', 'student', 'admin')),
  sender_name text not null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_csm_tenant_student on public.coach_student_messages(tenant_id, student_id, created_at desc);

alter table public.coach_student_messages enable row level security;

create policy "staff_manage_coach_student_messages" on public.coach_student_messages for all using (public.is_tenant_staff(tenant_id)) with check (public.is_tenant_staff(tenant_id));
