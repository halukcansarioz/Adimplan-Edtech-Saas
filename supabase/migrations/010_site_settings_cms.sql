-- 010_site_settings_cms.sql
-- Cloud CMS settings table with RLS for landing_cms

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read landing_cms" on public.site_settings;
create policy "Public can read landing_cms"
  on public.site_settings
  for select
  to anon, authenticated
  using (key = 'landing_cms');

drop policy if exists "Super admin can insert site_settings" on public.site_settings;
create policy "Super admin can insert site_settings"
  on public.site_settings
  for insert
  to authenticated, service_role
  with check (
    auth.role() = 'service_role'
    or (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    or coalesce((auth.jwt() -> 'app_metadata' ->> 'platform_admin')::boolean, false)
  );

drop policy if exists "Super admin can update site_settings" on public.site_settings;
create policy "Super admin can update site_settings"
  on public.site_settings
  for update
  to authenticated, service_role
  using (
    auth.role() = 'service_role'
    or (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    or coalesce((auth.jwt() -> 'app_metadata' ->> 'platform_admin')::boolean, false)
  )
  with check (
    auth.role() = 'service_role'
    or (auth.jwt() -> 'app_metadata' ->> 'role') = 'super_admin'
    or coalesce((auth.jwt() -> 'app_metadata' ->> 'platform_admin')::boolean, false)
  );
