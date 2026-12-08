-- Kişisel veri tutmayan sayfa sayacı: yalnızca gün + sayfa + rol başına toplam sayı.
-- Kullanıcı kimliği, IP veya çerez saklanmaz. Okuma sadece platform yöneticisine açıktır.
begin;

create table if not exists public.page_view_counts (
    day date not null default current_date,
    path text not null check (char_length(path) between 1 and 200),
    role text not null check (role in ('coach', 'student', 'parent', 'owner', 'visitor')),
    views integer not null default 0 check (views >= 0),
    primary key (day, path, role)
);

alter table public.page_view_counts enable row level security;
revoke all on public.page_view_counts from anon, authenticated;
grant select on public.page_view_counts to authenticated;

drop policy if exists page_view_counts_read_platform_admin on public.page_view_counts;
create policy page_view_counts_read_platform_admin on public.page_view_counts
    for select to authenticated
    using (public.is_platform_admin());

create or replace function public.record_page_view(p_path text, p_role text default 'visitor')
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if p_path is null or p_path !~ '^/[A-Za-z0-9._/-]{0,198}$' then
        return;
    end if;
    if p_role is null or p_role not in ('coach', 'student', 'parent', 'owner', 'visitor') then
        p_role := 'visitor';
    end if;
    insert into public.page_view_counts (day, path, role, views)
    values (current_date, p_path, p_role, 1)
    on conflict (day, path, role) do update set views = public.page_view_counts.views + 1;
end;
$$;

revoke all on function public.record_page_view(text, text) from public;
grant execute on function public.record_page_view(text, text) to anon, authenticated;

commit;
