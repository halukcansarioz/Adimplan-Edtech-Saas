-- Süper adminden yönetilen site içeriği (ana sayfa yazıları, gizlenen bölümler,
-- sık sorulan sorular, WhatsApp numarası). Herkes okur; yalnızca platform
-- yöneticisi set_site_content() ile değiştirir. Tabloya doğrudan yazma yoktur.
-- 010_organization_requests.sql içindeki public.is_platform_admin() gerekir.
-- 010_site_settings_cms.sql kullanılmaz; bunun yerini bu dosya alır.
create table if not exists public.site_content (
    id boolean primary key default true check (id),
    content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
    updated_at timestamptz not null default now(),
    updated_by uuid
);

insert into public.site_content (id) values (true) on conflict (id) do nothing;

alter table public.site_content enable row level security;

drop policy if exists "Anyone can read the site content" on public.site_content;
create policy "Anyone can read the site content"
    on public.site_content for select to anon, authenticated using (true);

revoke all on public.site_content from public, anon, authenticated;
grant select (content) on public.site_content to anon, authenticated;

create or replace function public.set_site_content(p_content jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    k text;
    v jsonb;
    item jsonb;
begin
    if not public.is_platform_admin() then
        raise exception 'not_allowed';
    end if;
    if p_content is null or jsonb_typeof(p_content) <> 'object' or octet_length(p_content::text) > 120000 then
        raise exception 'invalid_content';
    end if;
    for k, v in select * from jsonb_each(p_content) loop
        if k = 'texts' then
            if jsonb_typeof(v) <> 'object' then raise exception 'invalid_content'; end if;
            if exists (select 1 from jsonb_each(v) e
                       where e.key !~ '^[A-Za-z0-9]{1,40}$' or jsonb_typeof(e.value) <> 'string'
                          or length(e.value #>> '{}') > 600) then
                raise exception 'invalid_content';
            end if;
        elsif k = 'hidden' then
            if jsonb_typeof(v) <> 'array' then raise exception 'invalid_content'; end if;
            if exists (select 1 from jsonb_array_elements(v) e
                       where jsonb_typeof(e) <> 'string' or (e #>> '{}') not in
                           ('roadmap', 'features', 'corporate', 'solutions', 'quote', 'preview', 'stats', 'pricing', 'faq')) then
                raise exception 'invalid_content';
            end if;
        elsif k = 'faqs' then
            if jsonb_typeof(v) <> 'array' then raise exception 'invalid_content'; end if;
            if jsonb_array_length(v) not between 1 and 30 then raise exception 'invalid_content'; end if;
            for item in select * from jsonb_array_elements(v) loop
                if jsonb_typeof(item) <> 'object'
                   or jsonb_typeof(item -> 'q') is distinct from 'string'
                   or jsonb_typeof(item -> 'a') is distinct from 'string'
                   or length(btrim(item ->> 'q')) not between 1 and 200
                   or length(btrim(item ->> 'a')) not between 1 and 1500 then
                    raise exception 'invalid_content';
                end if;
            end loop;
        elsif k = 'whatsapp' then
            if jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^[1-9][0-9]{9,14}$' then
                raise exception 'invalid_phone';
            end if;
        else
            raise exception 'invalid_content';
        end if;
    end loop;
    update public.site_content
        set content = p_content, updated_at = now(), updated_by = auth.uid()
        where id;
    return p_content;
end;
$$;

revoke all on function public.set_site_content(jsonb) from public, anon;
grant execute on function public.set_site_content(jsonb) to authenticated;
