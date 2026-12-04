-- Persist signed-in product feedback while allowing users to read only their own entries.
begin;

create table if not exists public.product_feedback (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    category text not null check (category in ('Hata Bildirimi', 'Özellik İsteği', 'Genel Görüş')),
    message text not null check (char_length(btrim(message)) between 1 and 4000),
    page_path text not null default '' check (char_length(page_path) <= 200),
    status text not null default 'open' check (status in ('open', 'reviewed', 'closed')),
    created_at timestamptz not null default now()
);

create index if not exists product_feedback_user_created_idx
    on public.product_feedback (user_id, created_at desc);

alter table public.product_feedback enable row level security;
revoke all on public.product_feedback from anon, authenticated;
grant select, insert on public.product_feedback to authenticated;

drop policy if exists product_feedback_insert_own on public.product_feedback;
create policy product_feedback_insert_own on public.product_feedback
    for insert to authenticated
    with check (user_id = (select auth.uid()));

drop policy if exists product_feedback_read_own_or_platform_admin on public.product_feedback;
create policy product_feedback_read_own_or_platform_admin on public.product_feedback
    for select to authenticated
    using (user_id = (select auth.uid()) or public.is_platform_admin());

commit;
