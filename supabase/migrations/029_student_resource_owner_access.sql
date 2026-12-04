begin;

-- Students can maintain their own source inventory; staff access remains covered by staff_all.
drop policy if exists student_read_own on public.student_resources;
drop policy if exists student_manage_own on public.student_resources;
create policy student_read_own on public.student_resources
    for select using (public.is_own_student(tenant_id, student_id));
create policy student_insert_own on public.student_resources
    for insert with check (public.is_own_student(tenant_id, student_id));
create policy student_update_own on public.student_resources
    for update
    using (public.is_own_student(tenant_id, student_id))
    with check (public.is_own_student(tenant_id, student_id));
create policy student_delete_own on public.student_resources
    for delete using (public.is_own_student(tenant_id, student_id));

grant select, insert, update, delete on public.student_resources to authenticated;

commit;
