-- 032_student_private_note_extra_work.sql
-- Run after 031_student_wrong_entries.sql (numara çakışırsa sıradaki boş numarayı kullanın)
-- 1. student_private_notes: öğrencinin KENDİNE ait kişisel notu. Koç, kurum sahibi ve veli
--    dahil kimse okuyamaz; yalnızca hesabı o öğrenci kaydına bağlı kullanıcı okur/yazar.
-- 2. student_extra_work: öğrencinin koç ödevi dışındaki çalışmalarını (ders, kitap, konu,
--    soru, süre) kendisinin kaydetmesi. Öğrenci kendi satırlarını yazar; kurum personeli okur.

begin;

create table if not exists public.student_private_notes (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    body text not null default '' check (char_length(body) <= 2000),
    updated_at timestamptz not null default now(),
    constraint student_private_notes_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade,
    constraint student_private_notes_one_per_student unique (tenant_id, student_id)
);

alter table public.student_private_notes enable row level security;

drop policy if exists own_only on public.student_private_notes;
create policy own_only on public.student_private_notes for all
    using (public.is_own_student(tenant_id, student_id))
    with check (public.is_own_student(tenant_id, student_id));

revoke all on public.student_private_notes from anon, authenticated;
grant select, insert, update, delete on public.student_private_notes to authenticated;

create table if not exists public.student_extra_work (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references public.tenants(id) on delete cascade,
    student_id uuid not null,
    work_date date not null default current_date,
    subject text not null check (char_length(btrim(subject)) between 1 and 80),
    book text not null default '' check (char_length(book) <= 160),
    topic text not null default '' check (char_length(topic) <= 160),
    question_count integer not null default 0 check (question_count between 0 and 2000),
    minutes integer not null default 0 check (minutes between 0 and 1440),
    created_at timestamptz not null default now(),
    constraint student_extra_work_student_fkey
        foreign key (student_id, tenant_id) references public.students (id, tenant_id) on delete cascade,
    constraint student_extra_work_has_amount check (question_count > 0 or minutes > 0)
);

create index if not exists student_extra_work_student_idx
    on public.student_extra_work (tenant_id, student_id, work_date desc);

alter table public.student_extra_work enable row level security;

drop policy if exists staff_read on public.student_extra_work;
create policy staff_read on public.student_extra_work for select
    using (public.is_tenant_staff(tenant_id));

drop policy if exists own_all on public.student_extra_work;
create policy own_all on public.student_extra_work for all
    using (public.is_own_student(tenant_id, student_id))
    with check (public.is_own_student(tenant_id, student_id));

revoke all on public.student_extra_work from anon, authenticated;
grant select, insert, update, delete on public.student_extra_work to authenticated;

commit;
