-- 018_private_messages.sql
-- Koç–öğrenci mesajlaşması, 002'deki public.messages tablosu üzerinde.
--   owner/coach : yalnızca kendi kurumunda, hesabı bağlı öğrencilerle yazışır
--   student     : yalnızca kendi kurumunun sahip ve koçlarıyla yazışır
-- Mesajı yalnızca gönderen ve alıcı görür; kurum sahibi başkasının yazışmasını göremez.
-- Mesajlar değiştirilemez ve silinemez; alıcı yalnızca okundu bilgisini yazar.
-- 001-008 ve 010-017'den sonra çalıştırın. Birden fazla kez çalıştırılabilir.
-- 012_coach_student_messages.sql bu özellik için gerekli değildir.

-- Verilen hesap bu kurumda bir öğrenci kaydına bağlı üye mi? Yalnızca kurum üyesine yanıt verir.
create or replace function public.is_student_account(target_tenant_id uuid, target_user_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
    select public.is_tenant_member(target_tenant_id) and exists (
        select 1 from public.students s
        join public.memberships m on m.tenant_id = s.tenant_id and m.user_id = s.user_id
        where s.tenant_id = target_tenant_id
          and s.user_id = target_user_id
    );
$$;
revoke all on function public.is_student_account(uuid, uuid) from public, anon;
grant execute on function public.is_student_account(uuid, uuid) to authenticated;

drop policy if exists staff_all on public.messages;
drop policy if exists member_read_messages on public.messages;
drop policy if exists student_send_to_staff on public.messages;

drop policy if exists participant_read on public.messages;
create policy participant_read on public.messages for select
    using (
        public.is_tenant_member(tenant_id)
        and (sender_id = auth.uid() or recipient_id = auth.uid())
    );

drop policy if exists participant_send on public.messages;
create policy participant_send on public.messages for insert
    with check (
        sender_id = auth.uid()
        and recipient_id <> auth.uid()
        and not is_broadcast
        and class_group_id is null
        and (
            (public.is_tenant_staff(tenant_id) and public.is_student_account(tenant_id, recipient_id))
            or (public.is_user_staff_of(tenant_id, recipient_id)
                and public.is_student_account(tenant_id, auth.uid()))
        )
    );

alter table public.messages drop constraint if exists messages_body_limits;
alter table public.messages add constraint messages_body_limits
    check (length(btrim(body)) between 1 and 2000);

create index if not exists messages_tenant_sender_idx
    on public.messages (tenant_id, sender_id, created_at desc);

-- Önce her şeyi geri al (TRUNCATE gibi RLS'ten etkilenmeyen yetkiler dahil).
-- Gönderim zamanı istemciden yazılamaz.
revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (tenant_id, sender_id, recipient_id, body) on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;
