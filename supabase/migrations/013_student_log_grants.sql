-- 013_student_log_grants.sql
-- Öğrencinin soru ve Pomodoro kayıtlarını yazabilmesi için tablo izinleri.
-- 012'den sonra çalıştırın. Tekrar çalıştırmak güvenlidir.
-- Kimin hangi satırı okuyup ekleyebileceğini 005'teki RLS kuralları belirler.
-- Güncelleme ve silme izni verilmez.

revoke all on public.daily_question_logs, public.pomodoro_sessions from anon, authenticated;
grant select, insert on public.daily_question_logs, public.pomodoro_sessions to authenticated;
