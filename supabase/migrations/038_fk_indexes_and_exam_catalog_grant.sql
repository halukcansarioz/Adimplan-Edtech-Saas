-- Yabancı anahtar indeksleri (Supabase "unindexed_foreign_keys" uyarıları, 53 adet) ve exam_catalog okuma izni.
-- Tablo ya da sütun yoksa (farklı ortam) o indeks atlanır. Sadece indeks eklenir; veri ve kurallar değişmez.
begin;

do $$
declare r record; cols text[]; missing int;
begin
  for r in select * from (values
    ('announcements', 'author_id'),
    ('attendance_records', 'class_group_id'),
    ('attendance_records', 'recorded_by'),
    ('attendance_records', 'student_id'),
    ('billing_events', 'tenant_id'),
    ('book_progress', 'student_id'),
    ('class_groups', 'advisor_coach_id'),
    ('coaching_session_notes', 'session_id,tenant_id'),
    ('coaching_sessions', 'coach_id'),
    ('coaching_sessions', 'student_id'),
    ('curriculum_progress_notes', 'progress_id,tenant_id'),
    ('daily_mood_logs', 'student_id'),
    ('daily_question_logs', 'student_id'),
    ('data_requests', 'resolved_by'),
    ('exam_attempts', 'student_id,tenant_id'),
    ('exam_topic_stats', 'attempt_id'),
    ('exam_topic_stats', 'student_id,tenant_id'),
    ('exam_topic_stats', 'tenant_id'),
    ('exam_topic_stats', 'topic_id'),
    ('invitations', 'invited_by'),
    ('invitations', 'student_id'),
    ('invitations', 'tenant_id'),
    ('memberships', 'user_id'),
    ('messages', 'class_group_id'),
    ('messages', 'recipient_id'),
    ('messages', 'sender_id'),
    ('mistake_vault', 'student_id'),
    ('mistake_vault', 'tenant_id'),
    ('mistake_vault', 'topic_id'),
    ('notifications', 'student_id'),
    ('notifications', 'tenant_id'),
    ('organization_requests', 'reviewed_by'),
    ('organization_requests', 'tenant_id'),
    ('parent_student_links', 'created_by'),
    ('parent_student_links', 'student_id,tenant_id'),
    ('payment_record_notes', 'payment_id,tenant_id'),
    ('payment_records', 'student_id'),
    ('pomodoro_sessions', 'student_id'),
    ('pomodoro_sessions', 'tenant_id'),
    ('pomodoro_sessions', 'topic_id'),
    ('student_curriculum_progress', 'student_id'),
    ('student_extra_work', 'student_id,tenant_id'),
    ('student_goals', 'student_id,tenant_id'),
    ('student_private_notes', 'student_id,tenant_id'),
    ('student_resources', 'student_id,tenant_id'),
    ('student_topic_progress', 'student_id,tenant_id'),
    ('student_wrong_entries', 'student_id,tenant_id'),
    ('study_tasks', 'coach_id'),
    ('study_tasks', 'student_id,tenant_id'),
    ('study_tasks', 'topic_id'),
    ('task_templates', 'assigned_class_group_id'),
    ('task_templates', 'created_by'),
    ('workspace_snapshots', 'owner_id')
  ) as v(tbl, cols_csv) loop
    cols := string_to_array(r.cols_csv, ',');
    if to_regclass('public.' || quote_ident(r.tbl)) is null then continue; end if;
    select count(*) into missing from unnest(cols) c
      where not exists (select 1 from information_schema.columns
        where table_schema = 'public' and table_name = r.tbl and column_name = c);
    if missing > 0 then continue; end if;
    execute format('create index if not exists %I on public.%I (%s)',
      r.tbl || '_' || array_to_string(cols, '_') || '_idx', r.tbl,
      (select string_agg(quote_ident(c), ', ') from unnest(cols) c));
  end loop;
end $$;

-- Politikası "giriş yapmış kullanıcılar okur" diyen katalog tablosuna tablo izni de verilir (diğer iki sınav tablosu gibi).
do $$
begin
  if to_regclass('public.exam_catalog') is not null then
    grant select on public.exam_catalog to authenticated;
  end if;
end $$;

commit;
