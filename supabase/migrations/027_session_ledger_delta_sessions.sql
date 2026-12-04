-- 027_session_ledger_delta_sessions.sql
-- Ensure public.session_ledger exposes delta_sessions column expected by backend/v17_routes.py

ALTER TABLE public.session_ledger
    ADD COLUMN IF NOT EXISTS delta_sessions integer NOT NULL DEFAULT 0;

ALTER TABLE public.session_ledger
    ALTER COLUMN delta SET DEFAULT 0;
