-- 023_parent_column_isolation_and_backup_quota.sql
-- Run after 022_restore_function_grants.sql
-- 1. Restrict parent role from reading sensitive columns (students.risk, study_tasks.meta,
--    coaching_sessions.meeting_url, daily_question_logs.notes) by replacing direct table
--    select policies with column-scoped security_barrier views.
-- 2. Enforce per-owner total snapshot version quota (max 5 versions/key, max 25 MB total/owner).

begin;

drop policy if exists parent_read_linked_student on public.students;
drop policy if exists parent_read_linked_study_tasks on public.study_tasks;
drop policy if exists parent_read_linked_questions on public.daily_question_logs;
drop policy if exists parent_read_linked_sessions on public.coaching_sessions;

create or replace view public.parent_students_view
with (security_barrier = true)
as
select
  s.id,
  s.tenant_id,
  s.user_id,
  s.full_name,
  s.goal
from public.students s
where public.is_parent_of_student(s.tenant_id, s.id);

create or replace view public.parent_study_tasks_view
with (security_barrier = true)
as
select
  t.id,
  t.tenant_id,
  t.student_id,
  t.title,
  t.status,
  t.due_date,
  t.task_type
from public.study_tasks t
where public.is_parent_of_student(t.tenant_id, t.student_id);

create or replace view public.parent_coaching_sessions_view
with (security_barrier = true)
as
select
  cs.id,
  cs.tenant_id,
  cs.student_id,
  cs.title,
  cs.scheduled_at,
  cs.duration_minutes,
  cs.status
from public.coaching_sessions cs
where public.is_parent_of_user(cs.tenant_id, cs.student_id);

-- Bu görünümler sahibinin yetkisiyle çalışır (RLS uygulanmaz) ve tek tablolu oldukları
-- için yazılabilir. Projenin varsayılan izinleri ne olursa olsun yalnızca okunmalıdır.
revoke all on public.parent_students_view from public, anon, authenticated;
revoke all on public.parent_study_tasks_view from public, anon, authenticated;
revoke all on public.parent_coaching_sessions_view from public, anon, authenticated;

grant select on public.parent_students_view to authenticated;
grant select on public.parent_study_tasks_view to authenticated;
grant select on public.parent_coaching_sessions_view to authenticated;

-- Veli artık ana tabloları okuyamadığı için student_learning_analytics ona boş döner.
-- Özet bu fonksiyonla, risk puanı ve risk düzeyi olmadan verilir.
create or replace function public.parent_learning_summary()
returns table (
  student_id uuid,
  full_name text,
  task_total integer,
  task_completed integer,
  task_completion_percent numeric,
  latest_net numeric,
  latest_exam_date date,
  net_change numeric,
  questions_last_7_days integer,
  average_mastery numeric
)
language sql
security definer
stable
set search_path = ''
as $$
  select a.student_id, a.full_name, a.task_total, a.task_completed, a.task_completion_percent::numeric,
    a.latest_net::numeric, a.latest_exam_date::date, a.net_change::numeric,
    a.questions_last_7_days, a.average_mastery::numeric
  from public.student_learning_analytics a
  where public.is_parent_of_student(a.tenant_id, a.student_id);
$$;

revoke all on function public.parent_learning_summary() from public, anon, authenticated;
grant execute on function public.parent_learning_summary() to authenticated;

create or replace function public.prune_workspace_snapshot_versions(p_owner_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_versions_per_key constant integer := 5;
  max_owner_bytes constant bigint := 25 * 1024 * 1024;
  current_bytes bigint;
  oldest_id uuid;
begin
  delete from public.workspace_snapshot_versions v
  where v.owner_id = p_owner_id
    and v.id not in (
      select ranked.id
      from (
        select
          sv.id,
          row_number() over (
            partition by sv.workspace_key
            order by sv.created_at desc, sv.id desc
          ) as rn
        from public.workspace_snapshot_versions sv
        where sv.owner_id = p_owner_id
      ) ranked
      where ranked.rn <= max_versions_per_key
    );

  loop
    select coalesce(sum(pg_column_size(v.payload)::bigint), 0)
    into current_bytes
    from public.workspace_snapshot_versions v
    where v.owner_id = p_owner_id;

    exit when current_bytes <= max_owner_bytes;

    select ranked.id
    into oldest_id
    from (
      select
        sv.id,
        sv.created_at,
        row_number() over (
          partition by sv.workspace_key
          order by sv.created_at desc, sv.id desc
        ) as rn
      from public.workspace_snapshot_versions sv
      where sv.owner_id = p_owner_id
    ) ranked
    where ranked.rn > 1
    order by ranked.created_at asc, ranked.id asc
    limit 1;

    exit when oldest_id is null;

    delete from public.workspace_snapshot_versions where id = oldest_id;
  end loop;
end;
$$;

revoke all on function public.prune_workspace_snapshot_versions(uuid) from public, anon, authenticated;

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

  perform public.prune_workspace_snapshot_versions(auth.uid());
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
  limit 5;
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
    perform public.prune_workspace_snapshot_versions(auth.uid());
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

revoke all on function public.push_workspace_snapshot(text, jsonb) from public, anon;
revoke all on function public.list_workspace_snapshot_versions(text) from public, anon;
revoke all on function public.restore_workspace_snapshot(text, uuid) from public, anon;

grant execute on function public.push_workspace_snapshot(text, jsonb) to authenticated;
grant execute on function public.list_workspace_snapshot_versions(text) to authenticated;
grant execute on function public.restore_workspace_snapshot(text, uuid) to authenticated;

commit;
