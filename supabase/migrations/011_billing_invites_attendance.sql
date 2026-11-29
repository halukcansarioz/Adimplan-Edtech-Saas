create table if not exists public.subscriptions (
  tenant_id uuid primary key,
  plan_code text,
  student_limit int,
  trial_ends_at timestamptz,
  status text,
  provider_ref text,
  updated_at timestamptz default now()
);

alter table public.subscriptions enable row level security;

drop policy if exists "subscriptions_tenant_isolation" on public.subscriptions;
create policy "subscriptions_tenant_isolation"
  on public.subscriptions
  for all
  using (public.is_tenant_staff(tenant_id))
  with check (public.is_tenant_staff(tenant_id));

create table if not exists public.student_invites (
  token text primary key,
  tenant_id uuid,
  coach_id uuid,
  student_name text,
  exam_type text,
  expires_at timestamptz,
  used_at timestamptz
);

alter table public.student_invites enable row level security;

drop policy if exists "student_invites_tenant_isolation" on public.student_invites;
create policy "student_invites_tenant_isolation"
  on public.student_invites
  for all
  using (public.is_tenant_staff(tenant_id))
  with check (public.is_tenant_staff(tenant_id));

create table if not exists public.attendance_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  student_id uuid,
  coach_id uuid,
  attendance_date date,
  status text,
  note text
);

alter table public.attendance_logs enable row level security;

drop policy if exists "attendance_logs_tenant_isolation" on public.attendance_logs;
create policy "attendance_logs_tenant_isolation"
  on public.attendance_logs
  for all
  using (public.is_tenant_staff(tenant_id))
  with check (public.is_tenant_staff(tenant_id));,
  status text,
  provider_ref text,
  updated_at timestamptz default now()
);

alter table public.subscriptions enable row level security;

drop policy if exists "subscriptions_tenant_isolation" on public.subscriptions;
create policy "subscriptions_tenant_isolation"
  on public.subscriptions
  for all
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  with check (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

create table if not exists public.student_invites (
  token text primary key,
  tenant_id uuid,
  coach_id uuid,
  student_name text,
  exam_type text,
  expires_at timestamptz,
  used_at timestamptz
);

alter table public.student_invites enable row level security;

drop policy if exists "student_invites_tenant_isolation" on public.student_invites;
create policy "student_invites_tenant_isolation"
  on public.student_invites
  for all
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  with check (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

create table if not exists public.attendance_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  student_id uuid,
  coach_id uuid,
  attendance_date date,
  status text,
  note text
);

alter table public.attendance_logs enable row level security;

drop policy if exists "attendance_logs_tenant_isolation" on public.attendance_logs;
create policy "attendance_logs_tenant_isolation"
  on public.attendance_logs
  for all
  using (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid)
  with check (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
