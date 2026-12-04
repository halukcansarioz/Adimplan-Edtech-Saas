begin;

-- Students can maintain their own source inventory; staff access remains covered by staff_all.
drop policy if exists student_read_own on public.student_resources;
drop policy if exists student_manage_own on public.student_resources;
create policy student_manage_own on public.student_resources
    for all
    using (public.is_own_student(tenant_id, student_id))
    with check (public.is_own_student(tenant_id, student_id));

grant select, insert, update, delete on public.student_resources to authenticated;

commit;
