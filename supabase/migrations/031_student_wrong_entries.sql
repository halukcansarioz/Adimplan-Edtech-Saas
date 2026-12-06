-- 031_student_wrong_entries.sql
-- Run after 030_student_archive.sql (numara çakışırsa sıradaki boş numarayı kullanın)
-- Koçun, öğrenci için konu bazlı çözülen / yanlış / boş soru sayısını girmesi.
-- Yanlış analizi ve hata oranı bu kayıtlardan hesaplanır. Yazma yalnızca kurum personeli;
-- öğrenci yalnızca kendi satırlarını okur; veli ve başka kurum göremez.

begin;

create table if not exists public.student_wrong_entries (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    entry_date date not null default current_date,
    subject text not null check (char_length(btrim(subject)) between 1 and 80),
    topic text not null check (char_length(btrim(topic)) between 1 and 160),
    solved_count integer not null check (solved_count between 1 and 1000),
    wrong_count integer not null default 0 check (wrong_count >= 0),
    blank_count integer not null default 0 check (blank_count >= 0),
    created_at timestamptz not null default now(),
    constraint student_wrong_entries_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade,
    constraint student_wrong_entries_counts_within_solved check (wrong_count + blank_count <= solved_count)
);

create index if not exists student_wrong_entries_student_idx
    on public.student_wrong_entries (tenant_id, student_id, entry_date desc);

alter table public.student_wrong_entries enable row level security;

drop policy if exists staff_all on public.student_wrong_entries;
create policy staff_all on public.student_wrong_entries for all
    using (public.is_tenant_staff(tenant_id))
    with check (public.is_tenant_staff(tenant_id));

drop policy if exists student_read_own on public.student_wrong_entries;
create policy student_read_own on public.student_wrong_entries for select
    using (public.is_own_student(tenant_id, student_id));

revoke all on public.student_wrong_entries from anon, authenticated;
grant select, insert, update, delete on public.student_wrong_entries to authenticated;

commit;
