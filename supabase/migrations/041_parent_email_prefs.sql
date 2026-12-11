-- 041_parent_email_prefs.sql
-- Velinin haftalık e-posta özetine rızası. Varsayılan KAPALI; satır yoksa rıza yoktur.
-- Şimdilik yalnızca tercih saklanır, e-posta gönderimi yapılmaz (bkz. docs/PARENT_EMAIL_DIGEST_DESIGN.md).
-- Tabloya doğrudan yazma yoktur; yalnızca set_parent_digest_pref fonksiyonuyla, doğrulanmış e-postayla.

create table if not exists public.parent_email_prefs (
    user_id uuid primary key references auth.users(id) on delete cascade,
    email text not null,
    weekly_digest boolean not null default false,
    updated_at timestamptz not null default now()
);

alter table public.parent_email_prefs enable row level security;
revoke all on public.parent_email_prefs from anon, authenticated;
grant select on public.parent_email_prefs to authenticated;

drop policy if exists parent_email_prefs_own_read on public.parent_email_prefs;
create policy parent_email_prefs_own_read on public.parent_email_prefs
    for select using (user_id = (select auth.uid()));

create or replace function public.set_parent_digest_pref(p_enabled boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_email text;
begin
    if auth.uid() is null or p_enabled is null then
        raise exception 'not_allowed';
    end if;
    select lower(btrim(u.email)) into v_email
    from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null;
    if v_email is null or v_email = '' then
        raise exception 'not_allowed';
    end if;
    insert into public.parent_email_prefs (user_id, email, weekly_digest, updated_at)
        values (auth.uid(), v_email, p_enabled, now())
    on conflict (user_id) do update
        set email = excluded.email, weekly_digest = excluded.weekly_digest, updated_at = now();
end;
$$;

revoke all on function public.set_parent_digest_pref(boolean) from public, anon;
grant execute on function public.set_parent_digest_pref(boolean) to authenticated;
