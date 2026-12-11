-- 039_preview_invitation.sql
-- Davet kabul edilmeden önce sunucudan doğrulanan önizleme: kurum adı, rol, bitiş zamanı.
-- Bilgi yalnızca davetin yazıldığı e-posta adresiyle giriş yapmış kişiye gösterilir; kod tek başına
-- kurum adını veya rolü açığa çıkarmaz. Tekrar çalıştırmak güvenlidir. Hiçbir veri değiştirmez.

create or replace function public.preview_invitation(p_token text)
returns table (state text, tenant_name text, role text, expires_at timestamptz)
language plpgsql
security definer
stable
set search_path = ''
as $$
declare
    v_invite public.invitations%rowtype;
    v_email text;
begin
    if auth.uid() is null then
        raise exception 'not_signed_in';
    end if;
    select lower(u.email) into v_email
        from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null;
    if not found then
        raise exception 'email_not_confirmed';
    end if;
    select * into v_invite from public.invitations i
        where i.token_hash = sha256(convert_to(coalesce(p_token, ''), 'UTF8'));
    -- accept_invitation ile aynı geçerlilik kuralları.
    if not found or v_invite.accepted_at is not null or v_invite.revoked_at is not null
       or v_invite.expires_at <= now()
       or not public.can_invite(v_invite.invited_by, v_invite.tenant_id, v_invite.role) then
        return query select 'invalid'::text, null::text, null::text, null::timestamptz;
        return;
    end if;
    -- Başka bir adrese yazılmış davetin ayrıntıları gösterilmez.
    if v_invite.email <> v_email then
        return query select 'email_mismatch'::text, null::text, null::text, null::timestamptz;
        return;
    end if;
    if exists (select 1 from public.memberships m where m.user_id = auth.uid()) then
        return query select 'already_member'::text, null::text, null::text, null::timestamptz;
        return;
    end if;
    return query
        select 'valid'::text, t.name, v_invite.role, v_invite.expires_at
        from public.tenants t where t.id = v_invite.tenant_id;
end;
$$;

revoke all on function public.preview_invitation(text) from public, anon;
grant execute on function public.preview_invitation(text) to authenticated;
