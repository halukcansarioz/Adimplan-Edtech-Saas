-- Sitede gösterilen destek e-posta adresi. Herkes okur; yalnızca platform
-- yöneticisi set_support_email() ile değiştirir. Tabloya doğrudan yazma yoktur.
-- 010_organization_requests.sql içindeki public.is_platform_admin() gerekir.
create table if not exists public.support_settings (
    id boolean primary key default true check (id),
    email text not null check (
        length(email) <= 254
        and email ~ '^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$'
    ),
    updated_at timestamptz not null default now(),
    updated_by uuid
);

insert into public.support_settings (email) values ('halukcansarioz19@gmail.com')
on conflict (id) do nothing;

alter table public.support_settings enable row level security;

drop policy if exists "Anyone can read the support address" on public.support_settings;
create policy "Anyone can read the support address"
    on public.support_settings for select to anon, authenticated using (true);

revoke all on public.support_settings from public, anon, authenticated;
grant select (email) on public.support_settings to anon, authenticated;

create or replace function public.set_support_email(p_email text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_email text := btrim(coalesce(p_email, ''));
begin
    if not public.is_platform_admin() then
        raise exception 'not_allowed';
    end if;
    if length(v_email) > 254
       or v_email !~ '^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$' then
        raise exception 'invalid_email';
    end if;
    update public.support_settings
        set email = v_email, updated_at = now(), updated_by = auth.uid()
        where id;
    return v_email;
end;
$$;

revoke all on function public.set_support_email(text) from public, anon;
grant execute on function public.set_support_email(text) to authenticated;
