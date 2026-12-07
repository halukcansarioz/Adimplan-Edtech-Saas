-- 034_grant_sessions_and_exam_catalog.sql
-- Canlı veritabanında 'authenticated' rolüne şu tablolar için hiç tablo izni verilmemişti;
-- RLS politikaları vardı ama izin olmadığı için sorgular 42501 ile reddediliyordu.
--  * coaching_sessions: öğrenci takvimi (okuma) ve koçun görüşme ekleme/iptali.
--  * exam_subjects, exam_topics: Konu Takibi ve Yanlış Analizi konu listesi (salt okunur katalog).
-- Satır erişimi mevcut RLS politikalarıyla sınırlı kalır: koç/sahip tüm işlemleri kendi kurumunda,
-- öğrenci yalnızca kendi görüşmelerini okuyabilir (student_read_own yalnızca SELECT).
begin;

revoke all on public.coaching_sessions from anon, authenticated;
grant select, insert, update on public.coaching_sessions to authenticated;

revoke all on public.exam_subjects from anon, authenticated;
revoke all on public.exam_topics from anon, authenticated;
grant select on public.exam_subjects to authenticated;
grant select on public.exam_topics to authenticated;

commit;
