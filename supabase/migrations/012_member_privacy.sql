-- 012_member_privacy.sql
-- Öğrenciler birbirinin üyelik ve profil kaydını göremez. 011'den sonra çalıştırın.
-- Tekrar çalıştırmak güvenlidir.

-- Herkes kendi üyeliğini ve kurumunun personelini; personel tüm üyeleri görür.
drop policy if exists memberships_select_member on public.memberships;
create policy memberships_select_member on public.memberships for select
    using (
        public.is_tenant_member(tenant_id)
        and (user_id = auth.uid() or role in ('owner', 'coach') or public.is_tenant_staff(tenant_id))
    );

-- Alt sorgu da üyelik kuralına tabidir: yalnızca üyeliği görülebilen kişinin profili görülür.
drop policy if exists "Profiles readable by authenticated users" on public.profiles;
create policy "Profiles readable by authenticated users" on public.profiles for select
    using (
        auth.uid() = id
        or exists (select 1 from public.memberships m where m.user_id = profiles.id)
    );
