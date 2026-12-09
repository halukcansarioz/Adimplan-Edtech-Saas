-- RLS performans düzeltmesi: auth.uid()/auth.role() çağrıları (select ...) içine alınır; böylece her satır için
-- değil sorgu başına bir kez hesaplanır. Kuralların anlamı DEĞİŞMEZ, yalnızca ifade biçimi değişir.
-- Kural yoksa (farklı ortam) atlanır. Birden çok izinli kural uyarıları (multiple_permissive_policies) bu geçişte
-- bilerek ele alınmadı: kuralları birleştirmek erişim anlamını değiştirebilir ve ayrı inceleme ister.
begin;

do $$
declare r record;
begin
  for r in select * from (values
    ($q$attendance_records$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$book_progress$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$book_progress$q$, $q$student_write_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$),
    ($q$coaching_sessions$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$daily_mood_logs$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$daily_mood_logs$q$, $q$student_write_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$),
    ($q$daily_question_logs$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$daily_question_logs$q$, $q$student_write_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$),
    ($q$exam_catalog$q$, $q$Exam catalog readable by authenticated$q$, $q$(select auth.role()) = 'authenticated'$q$, null),
    ($q$exam_subjects$q$, $q$Exam subjects readable by authenticated$q$, $q$(select auth.role()) = 'authenticated'$q$, null),
    ($q$exam_topics$q$, $q$Exam topics readable by authenticated$q$, $q$(select auth.role()) = 'authenticated'$q$, null),
    ($q$memberships$q$, $q$memberships_select_member$q$, $q$is_tenant_member(tenant_id) AND ((user_id = (select auth.uid())) OR (role = ANY (ARRAY['owner'::text, 'coach'::text])) OR is_tenant_staff(tenant_id))$q$, null),
    ($q$messages$q$, $q$participant_read$q$, $q$is_tenant_member(tenant_id) AND ((sender_id = (select auth.uid())) OR (recipient_id = (select auth.uid())))$q$, null),
    ($q$messages$q$, $q$participant_send$q$, null, $q$(sender_id = (select auth.uid())) AND (recipient_id <> (select auth.uid())) AND (NOT is_broadcast) AND (class_group_id IS NULL) AND ((is_tenant_staff(tenant_id) AND is_student_account(tenant_id, recipient_id)) OR (is_user_staff_of(tenant_id, recipient_id) AND is_student_account(tenant_id, (select auth.uid()))))$q$),
    ($q$messages$q$, $q$recipient_mark_read$q$, $q$(recipient_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, $q$(recipient_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$),
    ($q$mistake_vault$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$mistake_vault$q$, $q$student_write_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$),
    ($q$notifications$q$, $q$notification_recipient_read$q$, $q$(recipient_user_id = (select auth.uid())) OR (is_verified_parent_email(recipient_email) AND is_parent_of_student(tenant_id, student_id)) OR is_tenant_staff(tenant_id)$q$, null),
    ($q$notifications$q$, $q$notification_recipient_read_update$q$, $q$(recipient_user_id = (select auth.uid())) OR (is_verified_parent_email(recipient_email) AND is_parent_of_student(tenant_id, student_id))$q$, $q$(recipient_user_id = (select auth.uid())) OR (is_verified_parent_email(recipient_email) AND is_parent_of_student(tenant_id, student_id))$q$),
    ($q$payment_records$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$pomodoro_sessions$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$pomodoro_sessions$q$, $q$student_write_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$),
    ($q$profiles$q$, $q$Profiles readable by authenticated users$q$, $q$((select auth.uid()) = id) OR (EXISTS (SELECT 1 FROM memberships m WHERE (m.user_id = profiles.id)))$q$, null),
    ($q$profiles$q$, $q$Users can update own profile$q$, $q$(select auth.uid()) = id$q$, null),
    ($q$student_curriculum_progress$q$, $q$student_read_own$q$, $q$(student_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null),
    ($q$students$q$, $q$student_read_own$q$, $q$(user_id = (select auth.uid())) AND is_tenant_member(tenant_id)$q$, null)
  ) as v(tbl, pol, using_expr, check_expr) loop
    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = r.tbl and policyname = r.pol) then
      execute format('alter policy %I on public.%I', r.pol, r.tbl)
        || coalesce(' using (' || r.using_expr || ')', '')
        || coalesce(' with check (' || r.check_expr || ')', '');
    end if;
  end loop;
end $$;

commit;
