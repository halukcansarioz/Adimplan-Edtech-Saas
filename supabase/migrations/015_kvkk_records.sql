-- 015_kvkk_records.sql
-- Onay kayıtları ve kişisel veri talepleri. 014'ten sonra çalıştırın.
-- Tekrar çalıştırmak güvenlidir. Tablolara doğrudan erişim yoktur.
-- 010'daki public.is_platform_admin() fonksiyonunu kullanır.

create table if not exists public.consent_records (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    version text not null,
    -- Tarayıcının bildirdiği onay anı; kanıt değeri olan zaman recorded_at'tir.
    claimed_accepted_at timestamptz,
    recorded_at timestamptz not null default now(),
    unique (user_id, version)
);

-- Hesap silinince talep kaydı kimliksiz olarak kalır.
create table if not exists public.data_requests (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete set null,
    type text not null check (type in ('access', 'correction', 'delete')),
    details text,
    status text not null default 'pending'
        check (status in ('pending', 'completed', 'rejected', 'cancelled')),
    created_at timestamptz not null default now(),
    resolved_at timestamptz,
    resolved_by uuid references auth.users(id) on delete set null,
    resolution_note text
);

create unique index if not exists data_requests_one_pending
    on public.data_requests (user_id, type) where status = 'pending';

alter table public.consent_records enable row level security;
alter table public.data_requests enable row level security;
revoke all on public.consent_records, public.data_requests from anon, authenticated;

create or replace function public.record_consent(p_version text, p_claimed_at timestamptz default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if auth.uid() is null then
        raise exception 'not_signed_in';
    end if;
    if p_version is null or p_version !~ '^[a-z0-9._-]{1,40}$' then
        raise exception 'invalid_version';
    end if;
    -- Hesap başına sınır: istemci sınırsız sürüm adı yazamasın.
    if (select count(*) from public.consent_records c where c.user_id = auth.uid()) >= 50 then
        return;
    end if;
    insert into public.consent_records (user_id, version, claimed_accepted_at)
    values (auth.uid(), p_version, case when p_claimed_at <= now() then p_claimed_at end)
    on conflict (user_id, version) do nothing;
end;
$$;

create or replace function public.my_consents()
returns table (version text, recorded_at timestamptz)
language sql security definer stable set search_path = ''
as $$
    select c.version, c.recorded_at from public.consent_records c
    where c.user_id = auth.uid() order by c.recorded_at desc;
$$;

create or replace function public.create_data_request(p_type text, p_details text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if auth.uid() is null then
        raise exception 'not_signed_in';
    end if;
    if p_type is null or p_type not in ('access', 'correction', 'delete') then
        raise exception 'invalid_type';
    end if;
    if char_length(coalesce(p_details, '')) > 1000 then
        raise exception 'too_long';
    end if;
    if (select count(*) from public.data_requests r
        where r.user_id = auth.uid() and r.created_at > now() - interval '1 day') >= 10 then
        raise exception 'too_many_requests';
    end if;
    begin
        insert into public.data_requests (user_id, type, details)
        values (auth.uid(), p_type, nullif(btrim(p_details), ''));
    exception when unique_violation then
        raise exception 'already_pending';
    end;
end;
$$;

create or replace function public.my_data_requests()
returns table (id uuid, type text, status text, created_at timestamptz, resolution_note text)
language sql security definer stable set search_path = ''
as $$
    select r.id, r.type, r.status, r.created_at, r.resolution_note
    from public.data_requests r where r.user_id = auth.uid() order by r.created_at desc limit 50;
$$;

create or replace function public.cancel_data_request(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    update public.data_requests r set status = 'cancelled', resolved_at = now()
        where r.id = p_id and r.user_id = auth.uid() and r.status = 'pending';
    if not found then
        raise exception 'not_allowed';
    end if;
end;
$$;

create or replace function public.list_data_requests()
returns table (id uuid, user_id uuid, email text, type text, details text, created_at timestamptz)
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
    if not public.is_platform_admin() then
        raise exception 'not_allowed';
    end if;
    return query
        select r.id, r.user_id, u.email::text, r.type, r.details, r.created_at
        from public.data_requests r left join auth.users u on u.id = r.user_id
        where r.status = 'pending' order by r.created_at;
end;
$$;

-- Yalnızca talebin sonucunu kaydeder; veri silme veya düzeltme elle yapılır.
create or replace function public.resolve_data_request(p_id uuid, p_status text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if not public.is_platform_admin() then
        raise exception 'not_allowed';
    end if;
    if p_status is null or p_status not in ('completed', 'rejected') then
        raise exception 'invalid_status';
    end if;
    if p_status = 'rejected' and coalesce(btrim(p_note), '') = '' then
        raise exception 'note_required';
    end if;
    update public.data_requests r
        set status = p_status, resolved_at = now(), resolved_by = auth.uid(),
            resolution_note = nullif(left(btrim(p_note), 1000), ''),
            details = case when r.type = 'delete' and p_status = 'completed' then null else r.details end
        where r.id = p_id and r.status = 'pending';
    if not found then
        raise exception 'not_found';
    end if;
end;
$$;

do $$
declare f text;
begin
    foreach f in array array[
        'record_consent(text, timestamptz)', 'my_consents()', 'create_data_request(text, text)',
        'my_data_requests()', 'cancel_data_request(uuid)', 'list_data_requests()',
        'resolve_data_request(uuid, text, text)'
    ] loop
        execute format('revoke all on function public.%s from public, anon', f);
        execute format('grant execute on function public.%s to authenticated', f);
    end loop;
end $$;
