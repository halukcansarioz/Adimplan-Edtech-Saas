-- Durable billing, parent access, notifications, analytics, audit, and backup history.
-- Run after 020_site_content.sql. Safe to run more than once.

alter table public.subscriptions
    add column if not exists provider_ref text,
    add column if not exists billing_provider text,
    add column if not exists current_period_start timestamptz,
    add column if not exists current_period_end timestamptz,
    add column if not exists canceled_at timestamptz;

create table if not exists public.billing_events (
    id uuid primary key default gen_random_uuid(),
    provider text not null check (length(provider) between 1 and 32),
    provider_event_id text not null check (length(provider_event_id) between 1 and 200),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    event_type text not null,
    payload_sha256 text not null check (payload_sha256 ~ '^[0-9a-f]{64}$'),
    processed_at timestamptz not null default now(),
    unique (provider, provider_event_id)
);

alter table public.billing_events enable row level security;
revoke all on public.billing_events from anon, authenticated;
grant all on public.billing_events to service_role;
revoke all on public.subscriptions from anon, authenticated;
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;

create or replace function public.apply_billing_event(
    p_provider text,
    p_provider_event_id text,
    p_tenant_id uuid,
    p_event_type text,
    p_plan_code text,
    p_status text,
    p_student_limit integer,
    p_provider_ref text,
    p_payload_sha256 text,
    p_period_start timestamptz default null,
    p_period_end timestamptz default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
    inserted_count integer;
begin
    if auth.role() is distinct from 'service_role' then
        raise exception 'service_role_required';
    end if;
    if p_tenant_id is null or p_student_limit is null or p_student_limit < 0
       or p_plan_code is null or p_status is null or p_event_type is null
       or p_provider is null or length(p_provider) not between 1 and 32
       or p_provider_event_id is null or length(p_provider_event_id) not between 1 and 200
       or p_payload_sha256 is null or p_payload_sha256 !~ '^[0-9a-f]{64}$' then
        raise exception 'invalid_billing_event';
    end if;

    insert into public.billing_events (provider, provider_event_id, tenant_id, event_type, payload_sha256)
    values (lower(p_provider), p_provider_event_id, p_tenant_id, p_event_type, p_payload_sha256)
    on conflict (provider, provider_event_id) do nothing;
    get diagnostics inserted_count = row_count;

    if inserted_count = 0 then
        return 'duplicate';
    end if;

    insert into public.subscriptions (
        tenant_id, plan_code, student_limit, status, provider_ref, billing_provider,
        current_period_start, current_period_end, canceled_at, updated_at
    )
    values (
        p_tenant_id, p_plan_code, p_student_limit, p_status, p_provider_ref, lower(p_provider),
        p_period_start, p_period_end,
        case when p_status in ('canceled', 'cancelled', 'expired') then now() else null end,
        now()
    )
    on conflict (tenant_id) do update set
        plan_code = excluded.plan_code,
        student_limit = excluded.student_limit,
        status = excluded.status,
        provider_ref = excluded.provider_ref,
        billing_provider = excluded.billing_provider,
        current_period_start = excluded.current_period_start,
        current_period_end = excluded.current_period_end,
        canceled_at = excluded.canceled_at,
        updated_at = now();

    return 'applied';
end;
$$;

revoke all on function public.apply_billing_event(
    text, text, uuid, text, text, text, integer, text, text, timestamptz, timestamptz
) from public, anon, authenticated;
grant execute on function public.apply_billing_event(
    text, text, uuid, text, text, text, integer, text, text, timestamptz, timestamptz
) to service_role;

create table if not exists public.parent_student_links (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    parent_email text not null check (
        parent_email = lower(btrim(parent_email))
        and position('@' in parent_email) > 1
    ),
    relationship text not null default 'Veli' check (length(btrim(relationship)) between 1 and 40),
    created_by uuid references auth.users(id) on delete set null default auth.uid(),
    created_at timestamptz not null default now(),
    foreign key (student_id, tenant_id) references public.students(id, tenant_id) on delete cascade,
    unique (tenant_id, student_id, parent_email)
);

create index if not exists parent_student_links_email_idx
    on public.parent_student_links (lower(parent_email), tenant_id);

alter table public.parent_student_links enable row level security;
revoke all on public.parent_student_links from anon, authenticated;
grant select, insert, delete on public.parent_student_links to authenticated;

create or replace function public.is_verified_parent_email(target_email text)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
    select exists (
        select 1
        from auth.users u
        where u.id = auth.uid()
          and u.email_confirmed_at is not null
          and lower(u.email) = lower(btrim(target_email))
    );
$$;

create or replace function public.is_parent_of_student(target_tenant_id uuid, target_student_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
    select exists (
        select 1
        from public.parent_student_links l
        where l.tenant_id = target_tenant_id
          and l.student_id = target_student_id
          and public.is_verified_parent_email(l.parent_email)
    );
$$;

create or replace function public.is_parent_of_user(target_tenant_id uuid, target_user_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
    select exists (
        select 1
        from public.students s
        join public.parent_student_links l
          on l.tenant_id = s.tenant_id and l.student_id = s.id
        where s.tenant_id = target_tenant_id
          and s.user_id = target_user_id
          and public.is_verified_parent_email(l.parent_email)
    );
$$;

revoke all on function public.is_verified_parent_email(text) from public, anon;
revoke all on function public.is_parent_of_student(uuid, uuid) from public, anon;
revoke all on function public.is_parent_of_user(uuid, uuid) from public, anon;
grant execute on function public.is_verified_parent_email(text) to authenticated;
grant execute on function public.is_parent_of_student(uuid, uuid) to authenticated;
grant execute on function public.is_parent_of_user(uuid, uuid) to authenticated;

drop policy if exists parent_read_link on public.parent_student_links;
create policy parent_read_link on public.parent_student_links
    for select using (
        public.is_tenant_staff(tenant_id)
        or public.is_verified_parent_email(parent_email)
    );
drop policy if exists staff_manage_parent_link on public.parent_student_links;
create policy staff_manage_parent_link on public.parent_student_links
    for all using (public.is_tenant_staff(tenant_id))
    with check (public.is_tenant_staff(tenant_id));

drop policy if exists parent_read_linked_student on public.students;
create policy parent_read_linked_student on public.students
    for select using (public.is_parent_of_student(tenant_id, id));

drop policy if exists parent_read_linked_study_tasks on public.study_tasks;
create policy parent_read_linked_study_tasks on public.study_tasks
    for select using (public.is_parent_of_student(tenant_id, student_id));

drop policy if exists parent_read_linked_exam_attempts on public.exam_attempts;
create policy parent_read_linked_exam_attempts on public.exam_attempts
    for select using (public.is_parent_of_user(tenant_id, student_id));

drop policy if exists parent_read_linked_exam_topic_stats on public.exam_topic_stats;
create policy parent_read_linked_exam_topic_stats on public.exam_topic_stats
    for select using (public.is_parent_of_user(tenant_id, student_id));

drop policy if exists parent_read_linked_pomodoro on public.pomodoro_sessions;
create policy parent_read_linked_pomodoro on public.pomodoro_sessions
    for select using (public.is_parent_of_user(tenant_id, student_id));

drop policy if exists parent_read_linked_questions on public.daily_question_logs;
create policy parent_read_linked_questions on public.daily_question_logs
    for select using (public.is_parent_of_user(tenant_id, student_id));

drop policy if exists parent_read_linked_curriculum on public.student_curriculum_progress;
create policy parent_read_linked_curriculum on public.student_curriculum_progress
    for select using (public.is_parent_of_user(tenant_id, student_id));

drop policy if exists parent_read_linked_sessions on public.coaching_sessions;
create policy parent_read_linked_sessions on public.coaching_sessions
    for select using (public.is_parent_of_user(tenant_id, student_id));

do $$
begin
    if to_regclass('public.weekly_tasks') is not null then
        execute 'drop policy if exists parent_read_linked_weekly_tasks on public.weekly_tasks';
        execute 'create policy parent_read_linked_weekly_tasks on public.weekly_tasks
            for select using (public.is_parent_of_user(tenant_id, student_id))';
    end if;
    if to_regclass('public.weekly_parent_reports') is not null then
        execute 'drop policy if exists parent_read_linked_reports on public.weekly_parent_reports';
        execute 'create policy parent_read_linked_reports on public.weekly_parent_reports
            for select using (public.is_parent_of_user(tenant_id, student_id))';
    end if;
end;
$$;

create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    recipient_user_id uuid references auth.users(id) on delete cascade,
    recipient_email text,
    student_id uuid references public.students(id) on delete cascade,
    notification_type text not null check (notification_type in ('task_assigned', 'session_scheduled', 'session_updated', 'session_cancelled')),
    title text not null,
    body text not null default '',
    dedupe_key text not null unique,
    read_at timestamptz,
    created_at timestamptz not null default now(),
    check (recipient_user_id is not null or recipient_email is not null)
);

create index if not exists notifications_user_created_idx
    on public.notifications (recipient_user_id, created_at desc);
create index if not exists notifications_email_created_idx
    on public.notifications (lower(recipient_email), created_at desc);

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

drop policy if exists notification_recipient_read on public.notifications;
create policy notification_recipient_read on public.notifications
    for select using (
        recipient_user_id = auth.uid()
        or (public.is_verified_parent_email(recipient_email)
            and public.is_parent_of_student(tenant_id, student_id))
        or public.is_tenant_staff(tenant_id)
    );
drop policy if exists notification_recipient_read_update on public.notifications;
create policy notification_recipient_read_update on public.notifications
    for update using (
        recipient_user_id = auth.uid()
        or (public.is_verified_parent_email(recipient_email)
            and public.is_parent_of_student(tenant_id, student_id))
    )
    with check (
        recipient_user_id = auth.uid()
        or (public.is_verified_parent_email(recipient_email)
            and public.is_parent_of_student(tenant_id, student_id))
    );

create or replace function public.notify_task_assigned()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    student_user uuid;
begin
    select s.user_id into student_user
    from public.students s
    where s.id = new.student_id and s.tenant_id = new.tenant_id;

    if student_user is not null then
        insert into public.notifications (
            tenant_id, recipient_user_id, student_id, notification_type, title, body, dedupe_key
        ) values (
            new.tenant_id, student_user, new.student_id, 'task_assigned',
            'Yeni çalışma görevi', new.title, 'task:' || new.id::text || ':student:' || student_user::text
        ) on conflict (dedupe_key) do nothing;
    end if;

    insert into public.notifications (
        tenant_id, recipient_email, student_id, notification_type, title, body, dedupe_key
    )
    select new.tenant_id, l.parent_email, new.student_id, 'task_assigned',
           'Yeni çalışma görevi', new.title,
           'task:' || new.id::text || ':parent:' || md5(lower(l.parent_email))
    from public.parent_student_links l
    where l.tenant_id = new.tenant_id and l.student_id = new.student_id
    on conflict (dedupe_key) do nothing;
    return new;
end;
$$;

create or replace function public.notify_session_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    student_record public.students%rowtype;
    event_key text;
begin
    select s.* into student_record
    from public.students s
    where s.tenant_id = new.tenant_id and s.user_id = new.student_id
    limit 1;
    if not found then
        return new;
    end if;

    event_key := 'session:' || new.id::text || ':' || new.status || ':' || new.scheduled_at::text;
    insert into public.notifications (
        tenant_id, recipient_user_id, student_id, notification_type, title, body, dedupe_key
    ) values (
        new.tenant_id, new.student_id, student_record.id,
        case when tg_op = 'INSERT' then 'session_scheduled'
             when new.status = 'cancelled' then 'session_cancelled'
             else 'session_updated' end,
        case when tg_op = 'INSERT' then 'Yeni koçluk görüşmesi'
             when new.status = 'cancelled' then 'Koçluk görüşmesi iptal edildi'
             else 'Koçluk görüşmesi güncellendi' end,
        new.title || ' · ' || to_char(new.scheduled_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') || ' UTC',
        event_key || ':student'
    ) on conflict (dedupe_key) do nothing;

    insert into public.notifications (
        tenant_id, recipient_email, student_id, notification_type, title, body, dedupe_key
    )
    select new.tenant_id, l.parent_email, student_record.id,
           case when tg_op = 'INSERT' then 'session_scheduled'
                when new.status = 'cancelled' then 'session_cancelled'
                else 'session_updated' end,
           case when tg_op = 'INSERT' then 'Yeni koçluk görüşmesi'
                when new.status = 'cancelled' then 'Koçluk görüşmesi iptal edildi'
                else 'Koçluk görüşmesi güncellendi' end,
           new.title || ' · ' || to_char(new.scheduled_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') || ' UTC',
           event_key || ':parent:' || md5(lower(l.parent_email))
    from public.parent_student_links l
    where l.tenant_id = new.tenant_id and l.student_id = student_record.id
    on conflict (dedupe_key) do nothing;
    return new;
end;
$$;

revoke all on function public.notify_task_assigned() from public, anon, authenticated;
revoke all on function public.notify_session_change() from public, anon, authenticated;

drop trigger if exists study_task_notifications on public.study_tasks;
create trigger study_task_notifications
    after insert on public.study_tasks
    for each row execute function public.notify_task_assigned();

drop trigger if exists coaching_session_notifications on public.coaching_sessions;
create trigger coaching_session_notifications
    after insert or update of scheduled_at, status on public.coaching_sessions
    for each row execute function public.notify_session_change();

create or replace view public.student_learning_analytics
with (security_invoker = true)
as
with task_metrics as (
    select tenant_id, student_id, count(*)::integer as task_total,
           count(*) filter (where status = 'completed')::integer as task_completed
    from public.study_tasks
    group by tenant_id, student_id
),
exam_ranked as (
    select tenant_id, student_id, total_net, exam_date,
           row_number() over (partition by tenant_id, student_id order by exam_date desc, created_at desc) as rn
    from public.exam_attempts
),
topic_metrics as (
    select tenant_id, student_id, round(avg(mastery_percent)::numeric, 1) as average_mastery
    from public.student_curriculum_progress
    group by tenant_id, student_id
),
question_metrics as (
    select tenant_id, student_id,
           sum(correct_count + wrong_count + blank_count)::integer as questions_last_7_days
    from public.daily_question_logs
    where log_date >= current_date - 6
    group by tenant_id, student_id
)
select
    s.tenant_id,
    s.id as student_id,
    s.user_id,
    s.full_name,
    coalesce(tm.task_total, 0) as task_total,
    coalesce(tm.task_completed, 0) as task_completed,
    case when coalesce(tm.task_total, 0) = 0 then null
         else round(tm.task_completed * 100.0 / tm.task_total, 1) end as task_completion_percent,
    latest.total_net as latest_net,
    latest.exam_date as latest_exam_date,
    previous.total_net as previous_net,
    case when latest.total_net is null or previous.total_net is null then null
         else round(latest.total_net - previous.total_net, 2) end as net_change,
    coalesce(qm.questions_last_7_days, 0) as questions_last_7_days,
    topm.average_mastery,
    least(100,
        (case when tm.task_total > 0 and tm.task_completed * 100.0 / tm.task_total < 50 then 40 else 0 end)
        + (case when latest.exam_date is null or latest.exam_date < current_date - 30 then 20 else 0 end)
        + (case when topm.average_mastery is not null and topm.average_mastery < 40 then 25 else 0 end)
        + (case when coalesce(qm.questions_last_7_days, 0) < 20 then 15 else 0 end)
    )::integer as risk_score,
    case
        when (
            (case when tm.task_total > 0 and tm.task_completed * 100.0 / tm.task_total < 50 then 40 else 0 end)
            + (case when latest.exam_date is null or latest.exam_date < current_date - 30 then 20 else 0 end)
            + (case when topm.average_mastery is not null and topm.average_mastery < 40 then 25 else 0 end)
            + (case when coalesce(qm.questions_last_7_days, 0) < 20 then 15 else 0 end)
        ) >= 60 then 'high'
        when (
            (case when tm.task_total > 0 and tm.task_completed * 100.0 / tm.task_total < 50 then 40 else 0 end)
            + (case when latest.exam_date is null or latest.exam_date < current_date - 30 then 20 else 0 end)
            + (case when topm.average_mastery is not null and topm.average_mastery < 40 then 25 else 0 end)
            + (case when coalesce(qm.questions_last_7_days, 0) < 20 then 15 else 0 end)
        ) >= 30 then 'medium'
        else 'low'
    end as risk_level
from public.students s
left join task_metrics tm on tm.tenant_id = s.tenant_id and tm.student_id = s.id
left join exam_ranked latest on latest.tenant_id = s.tenant_id and latest.student_id = s.user_id and latest.rn = 1
left join exam_ranked previous on previous.tenant_id = s.tenant_id and previous.student_id = s.user_id and previous.rn = 2
left join topic_metrics topm on topm.tenant_id = s.tenant_id and topm.student_id = s.user_id
left join question_metrics qm on qm.tenant_id = s.tenant_id and qm.student_id = s.user_id;

grant select on public.student_learning_analytics to authenticated;

create table if not exists public.audit_logs (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    actor_id uuid,
    actor_role text,
    action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
    entity_table text not null,
    entity_id text,
    changed_fields text[] not null default '{}',
    created_at timestamptz not null default now()
);

create index if not exists audit_logs_tenant_created_idx
    on public.audit_logs (tenant_id, created_at desc);

alter table public.audit_logs enable row level security;
revoke all on public.audit_logs from anon, authenticated;
grant select on public.audit_logs to authenticated;

drop policy if exists tenant_staff_read_audit on public.audit_logs;
create policy tenant_staff_read_audit on public.audit_logs
    for select using (public.is_tenant_staff(tenant_id));

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    old_row jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
    new_row jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
    row_data jsonb;
    tenant uuid;
    entity text;
    fields text[];
begin
    row_data := case when tg_op = 'DELETE' then old_row else new_row end;
    tenant := nullif(row_data ->> 'tenant_id', '')::uuid;
    entity := coalesce(new_row ->> 'id', old_row ->> 'id');
    select coalesce(array_agg(k order by k), '{}'::text[]) into fields
    from (
        select coalesce(n.key, o.key) as k
        from jsonb_each(new_row) n
        full join jsonb_each(old_row) o using (key)
        where n.value is distinct from o.value
    ) changed;

    -- Kurum silinirken alt kayıtlar da silinir; artık var olmayan kuruma kayıt eklenmez.
    if tenant is not null and exists (select 1 from public.tenants t where t.id = tenant) then
        insert into public.audit_logs (
            tenant_id, actor_id, actor_role, action, entity_table, entity_id, changed_fields
        ) values (
            tenant, auth.uid(), auth.role(), tg_op, tg_table_name, entity, fields
        );
    end if;
    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end;
$$;

revoke all on function public.write_audit_log() from public, anon, authenticated;

drop trigger if exists audit_subscriptions on public.subscriptions;
create trigger audit_subscriptions after insert or update or delete on public.subscriptions
    for each row execute function public.write_audit_log();
drop trigger if exists audit_parent_student_links on public.parent_student_links;
create trigger audit_parent_student_links after insert or update or delete on public.parent_student_links
    for each row execute function public.write_audit_log();
drop trigger if exists audit_study_tasks on public.study_tasks;
create trigger audit_study_tasks after insert or update or delete on public.study_tasks
    for each row execute function public.write_audit_log();
drop trigger if exists audit_coaching_sessions on public.coaching_sessions;
create trigger audit_coaching_sessions after insert or update or delete on public.coaching_sessions
    for each row execute function public.write_audit_log();
drop trigger if exists audit_exam_attempts on public.exam_attempts;
create trigger audit_exam_attempts after insert or update or delete on public.exam_attempts
    for each row execute function public.write_audit_log();

create table if not exists public.workspace_snapshot_versions (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null references auth.users(id) on delete cascade,
    workspace_key text not null,
    payload jsonb not null,
    created_at timestamptz not null default now()
);

create index if not exists workspace_snapshot_versions_owner_key_idx
    on public.workspace_snapshot_versions (owner_id, workspace_key, created_at desc);

alter table public.workspace_snapshot_versions enable row level security;
revoke all on public.workspace_snapshot_versions from anon, authenticated;

create or replace function public.push_workspace_snapshot(p_workspace_key text, p_payload jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if not exists (
        select 1 from public.memberships m
        where m.user_id = auth.uid() and m.role in ('owner', 'coach')
    ) then
        raise exception 'not_allowed';
    end if;
    if p_workspace_key is null or length(p_workspace_key) < 24 then
        raise exception 'workspace key must be at least 24 characters';
    end if;
    if p_payload is null or pg_column_size(p_payload) > 5 * 1024 * 1024 then
        raise exception 'payload is missing or too large';
    end if;
    if not exists (
        select 1 from public.workspace_snapshots s
        where s.workspace_key = p_workspace_key and s.owner_id = auth.uid()
    ) and (select count(*) from public.workspace_snapshots s where s.owner_id = auth.uid()) >= 5 then
        raise exception 'too_many_snapshots';
    end if;

    insert into public.workspace_snapshots as s (workspace_key, payload, updated_at, owner_id)
    values (p_workspace_key, p_payload, now(), auth.uid())
    on conflict (workspace_key)
    do update set payload = excluded.payload, updated_at = now()
      where s.owner_id = auth.uid();
    if not found then
        raise exception 'not_allowed';
    end if;

    insert into public.workspace_snapshot_versions (owner_id, workspace_key, payload)
    values (auth.uid(), p_workspace_key, p_payload);
    delete from public.workspace_snapshot_versions v
    where v.owner_id = auth.uid()
      and v.workspace_key = p_workspace_key
      and v.id not in (
          select recent.id from public.workspace_snapshot_versions recent
          where recent.owner_id = auth.uid() and recent.workspace_key = p_workspace_key
          order by recent.created_at desc
          limit 10
      );
end;
$$;

create or replace function public.list_workspace_snapshot_versions(p_workspace_key text)
returns table (id uuid, created_at timestamptz, size_bytes integer)
language sql
security definer
stable
set search_path = ''
as $$
    select v.id, v.created_at, pg_column_size(v.payload)::integer
    from public.workspace_snapshot_versions v
    where v.workspace_key = p_workspace_key
      and v.owner_id = auth.uid()
      and exists (
          select 1 from public.memberships m
          where m.user_id = auth.uid() and m.role in ('owner', 'coach')
      )
    order by v.created_at desc
    limit 10;
$$;

create or replace function public.restore_workspace_snapshot(p_workspace_key text, p_version_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    previous_payload jsonb;
    selected_payload jsonb;
begin
    if not exists (
        select 1 from public.memberships m
        where m.user_id = auth.uid() and m.role in ('owner', 'coach')
    ) then
        raise exception 'not_allowed';
    end if;
    select v.payload into selected_payload
    from public.workspace_snapshot_versions v
    where v.id = p_version_id and v.workspace_key = p_workspace_key and v.owner_id = auth.uid();
    if not found then
        raise exception 'snapshot_not_found';
    end if;

    select s.payload into previous_payload
    from public.workspace_snapshots s
    where s.workspace_key = p_workspace_key and s.owner_id = auth.uid();
    if found then
        insert into public.workspace_snapshot_versions (owner_id, workspace_key, payload)
        values (auth.uid(), p_workspace_key, previous_payload);
        delete from public.workspace_snapshot_versions v
        where v.owner_id = auth.uid()
          and v.workspace_key = p_workspace_key
          and v.id not in (
              select recent.id from public.workspace_snapshot_versions recent
              where recent.owner_id = auth.uid() and recent.workspace_key = p_workspace_key
              order by recent.created_at desc
              limit 10
          );
    end if;

    update public.workspace_snapshots
    set payload = selected_payload, updated_at = now()
    where workspace_key = p_workspace_key and owner_id = auth.uid();
    if not found then
        raise exception 'snapshot_not_found';
    end if;
    return selected_payload;
end;
$$;

revoke all on function public.list_workspace_snapshot_versions(text) from public, anon;
revoke all on function public.restore_workspace_snapshot(text, uuid) from public, anon;
grant execute on function public.list_workspace_snapshot_versions(text) to authenticated;
grant execute on function public.restore_workspace_snapshot(text, uuid) to authenticated;
