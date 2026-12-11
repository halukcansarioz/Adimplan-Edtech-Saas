-- 040_announcements.sql (tablo: institution_announcements)
-- Kurum duyuruları: koç veya kurum sahibi yazar; hesabı bağlı öğrencilere ve bağlı velilere
-- uygulama içi bildirim olarak ulaşır. Mevcut notifications tablosu kullanılır.
-- Tekrar çalıştırmak güvenlidir. Tabloya doğrudan yazma yoktur, yalnızca fonksiyonlarla.

-- 1. Bildirim türü listesine 'announcement' eklenir (mevcut kayıtlara dokunmaz).
do $$
declare
    c record;
begin
    for c in
        select con.conname
        from pg_constraint con
        join pg_attribute a on a.attrelid = con.conrelid and a.attnum = any (con.conkey)
        where con.conrelid = 'public.notifications'::regclass
          and con.contype = 'c' and a.attname = 'notification_type'
    loop
        execute format('alter table public.notifications drop constraint %I', c.conname);
    end loop;
    alter table public.notifications add constraint notifications_notification_type_check
        check (notification_type in ('task_assigned', 'session_scheduled', 'session_updated',
                                     'session_cancelled', 'announcement'));
end $$;

-- 2. Duyuru kaydı. (Mevcut public.announcements tablosu hareketli duyuru şeridi içindir; ona dokunulmaz.)
create table if not exists public.institution_announcements (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    author_id uuid not null references auth.users(id) on delete cascade,
    title text not null check (char_length(title) between 1 and 120),
    body text not null check (char_length(body) between 1 and 1000),
    audience text not null check (audience in ('students', 'parents', 'all')),
    recipient_count integer not null default 0,
    created_at timestamptz not null default now(),
    retracted_at timestamptz
);

create index if not exists institution_announcements_tenant_created_idx
    on public.institution_announcements (tenant_id, created_at desc);
create index if not exists institution_announcements_author_idx
    on public.institution_announcements (author_id);

alter table public.institution_announcements enable row level security;
revoke all on public.institution_announcements from anon, authenticated;
grant select on public.institution_announcements to authenticated;

drop policy if exists institution_announcements_staff_read on public.institution_announcements;
create policy institution_announcements_staff_read on public.institution_announcements
    for select using ((select public.is_tenant_staff(tenant_id)));

-- 3. Yayınlama: yetki kontrolü, sınır ve bildirim dağıtımı tek işlemde.
create or replace function public.publish_announcement(
    p_tenant_id uuid, p_title text, p_body text, p_audience text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_title text := btrim(coalesce(p_title, ''));
    v_body text := btrim(coalesce(p_body, ''));
    v_id uuid;
    v_count integer := 0;
    v_part integer;
begin
    if auth.uid() is null or not public.is_tenant_staff(p_tenant_id) then
        raise exception 'not_allowed';
    end if;
    if p_audience is null or p_audience not in ('students', 'parents', 'all') then
        raise exception 'invalid_audience';
    end if;
    if char_length(v_title) < 1 or char_length(v_title) > 120
       or char_length(v_body) < 1 or char_length(v_body) > 1000 then
        raise exception 'invalid_text';
    end if;
    -- Aynı kurumda eşzamanlı yayınlar sırayla işlenir; günde en çok 10 duyuru.
    perform pg_advisory_xact_lock(hashtext('announce:' || p_tenant_id::text));
    if (select count(*) from public.institution_announcements a
        where a.tenant_id = p_tenant_id and a.created_at > now() - interval '24 hours') >= 10 then
        raise exception 'too_many_announcements';
    end if;

    insert into public.institution_announcements (tenant_id, author_id, title, body, audience)
        values (p_tenant_id, auth.uid(), v_title, v_body, p_audience)
        returning id into v_id;

    if p_audience in ('students', 'all') then
        insert into public.notifications (
            tenant_id, recipient_user_id, student_id, notification_type, title, body, dedupe_key)
        select s.tenant_id, s.user_id, s.id, 'announcement', v_title, v_body,
               'ann:' || v_id::text || ':student:' || s.id::text
        from public.students s
        where s.tenant_id = p_tenant_id and s.user_id is not null and s.archived_at is null
        on conflict (dedupe_key) do nothing;
        get diagnostics v_part = row_count;
        v_count := v_count + v_part;
    end if;

    if p_audience in ('parents', 'all') then
        insert into public.notifications (
            tenant_id, recipient_email, student_id, notification_type, title, body, dedupe_key)
        select l.tenant_id, l.parent_email, l.student_id, 'announcement', v_title, v_body,
               'ann:' || v_id::text || ':parent:' || l.student_id::text || ':' || md5(lower(l.parent_email))
        from public.parent_student_links l
        join public.students s on s.id = l.student_id and s.tenant_id = l.tenant_id
        where l.tenant_id = p_tenant_id and s.archived_at is null
        on conflict (dedupe_key) do nothing;
        get diagnostics v_part = row_count;
        v_count := v_count + v_part;
    end if;

    update public.institution_announcements set recipient_count = v_count where id = v_id;
    return v_id;
end;
$$;

-- 4. Geri çekme: yazan kişi veya kurum sahibi; okunmamış bildirimler silinir.
create or replace function public.retract_announcement(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_row public.institution_announcements%rowtype;
begin
    select * into v_row from public.institution_announcements a where a.id = p_id for update;
    if not found or v_row.retracted_at is not null
       or auth.uid() is null
       or not (v_row.author_id = auth.uid() or public.is_tenant_owner(v_row.tenant_id)) then
        raise exception 'not_allowed';
    end if;
    update public.institution_announcements set retracted_at = now() where id = p_id;
    delete from public.notifications n
        where n.notification_type = 'announcement' and n.read_at is null
          and n.dedupe_key like 'ann:' || p_id::text || ':%';
end;
$$;

revoke all on function public.publish_announcement(uuid, text, text, text) from public, anon;
revoke all on function public.retract_announcement(uuid) from public, anon;
grant execute on function public.publish_announcement(uuid, text, text, text) to authenticated;
grant execute on function public.retract_announcement(uuid) to authenticated;
