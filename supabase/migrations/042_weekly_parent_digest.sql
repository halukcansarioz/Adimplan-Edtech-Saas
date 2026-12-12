-- 042_weekly_parent_digest.sql
-- Haftalık veli özeti: koç tek tıkla, bağlı velilere uygulama içi bildirim gönderir (e-posta yok).
-- Özet sunucuda hesaplanır; aynı öğrenci/veli için aynı hafta ikinci kez gönderilmez.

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
                                     'session_cancelled', 'announcement', 'weekly_digest'));
end $$;

create or replace function public.send_weekly_parent_digest(p_tenant_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_week text := to_char(now() at time zone 'Europe/Istanbul', 'IYYY-IW');
    v_today date := (now() at time zone 'Europe/Istanbul')::date;
    v_count integer := 0;
    v_part integer;
    r record;
begin
    if auth.uid() is null or not public.is_tenant_staff(p_tenant_id) then
        raise exception 'not_allowed';
    end if;

    for r in
        select s.id as student_id, s.full_name,
               count(t.*) filter (where t.due_date between v_today - 6 and v_today) as due_n,
               count(t.*) filter (where t.due_date between v_today - 6 and v_today
                                  and t.status = 'completed') as done_n,
               count(t.*) filter (where t.due_date < v_today and t.status <> 'completed') as late_n
        from public.students s
        left join public.study_tasks t on t.student_id = s.id and t.tenant_id = s.tenant_id
        where s.tenant_id = p_tenant_id and s.archived_at is null
          and exists (select 1 from public.parent_student_links l
                      where l.student_id = s.id and l.tenant_id = s.tenant_id)
        group by s.id, s.full_name
    loop
        insert into public.notifications (
            tenant_id, recipient_email, student_id, notification_type, title, body, dedupe_key)
        select p_tenant_id, l.parent_email, r.student_id, 'weekly_digest',
               left(r.full_name || ' için haftalık özet', 120),
               case when r.due_n = 0
                    then 'Bu hafta teslim tarihi gelen görev yoktu.'
                    else 'Bu hafta ' || r.due_n || ' görevden ' || r.done_n || ' tanesi tamamlandı.'
               end ||
               case when r.late_n > 0 then ' Geciken görev sayısı: ' || r.late_n || '.' else '' end,
               'digest:' || v_week || ':' || r.student_id::text || ':' || md5(lower(l.parent_email))
        from public.parent_student_links l
        where l.tenant_id = p_tenant_id and l.student_id = r.student_id
        on conflict (dedupe_key) do nothing;
        get diagnostics v_part = row_count;
        v_count := v_count + v_part;
    end loop;
    return v_count;
end;
$$;

revoke all on function public.send_weekly_parent_digest(uuid) from public, anon;
grant execute on function public.send_weekly_parent_digest(uuid) to authenticated;
