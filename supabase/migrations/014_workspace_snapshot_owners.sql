-- 014_workspace_snapshot_owners.sql
-- Bulut yedeği yalnızca giriş yapmış koç ve kurum sahiplerine açıktır; her yedek
-- onu oluşturan hesaba aittir. 013'ten sonra çalıştırın. Tekrar çalıştırmak güvenlidir.
-- Sahibi olmayan eski satırlar silinmez ama artık uygulamadan okunamaz.

alter table public.workspace_snapshots
    add column if not exists owner_id uuid references auth.users(id) on delete cascade;

create or replace function public.push_workspace_snapshot(p_workspace_key text, p_payload jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if not exists (select 1 from public.memberships m
                   where m.user_id = auth.uid() and m.role in ('owner', 'coach')) then
        raise exception 'not_allowed';
    end if;
    if p_workspace_key is null or length(p_workspace_key) < 24 then
        raise exception 'workspace key must be at least 24 characters';
    end if;
    if p_payload is null or pg_column_size(p_payload) > 5 * 1024 * 1024 then
        raise exception 'payload is missing or too large';
    end if;
    if not exists (select 1 from public.workspace_snapshots s where s.workspace_key = p_workspace_key)
       and (select count(*) from public.workspace_snapshots s where s.owner_id = auth.uid()) >= 5 then
        raise exception 'too_many_snapshots';
    end if;
    insert into public.workspace_snapshots as s (workspace_key, payload, updated_at, owner_id)
    values (p_workspace_key, p_payload, now(), auth.uid())
    on conflict (workspace_key)
    do update set payload = excluded.payload, updated_at = excluded.updated_at
        where s.owner_id = auth.uid();
    if not found then
        raise exception 'not_allowed';
    end if;
end;
$$;

create or replace function public.pull_workspace_snapshot(p_workspace_key text)
returns table (payload jsonb, updated_at timestamptz)
language sql
security definer
stable
set search_path = ''
as $$
    select s.payload, s.updated_at
    from public.workspace_snapshots s
    where s.workspace_key = p_workspace_key
      and s.owner_id = auth.uid()
      and exists (select 1 from public.memberships m
                  where m.user_id = auth.uid() and m.role in ('owner', 'coach'));
$$;

revoke all on function public.push_workspace_snapshot(text, jsonb) from public, anon;
revoke all on function public.pull_workspace_snapshot(text) from public, anon;
grant execute on function public.push_workspace_snapshot(text, jsonb) to authenticated;
grant execute on function public.pull_workspace_snapshot(text) to authenticated;
