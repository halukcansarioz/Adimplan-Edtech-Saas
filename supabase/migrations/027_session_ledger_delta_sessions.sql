-- 027_session_ledger_delta_sessions.sql
-- Ensure public.session_ledger exposes delta_sessions column expected by backend/v17_routes.py

ALTER TABLE public.session_ledger
    ADD COLUMN IF NOT EXISTS delta_sessions integer NOT NULL DEFAULT 0;

-- Migration 009 created the table with student_id UUID and tenant_id NOT NULL.
-- Migration 026 created it with student_id text and a legacy delta column.
-- Reconcile both layouts so POSTs from the backend work in either installation.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'session_ledger'
          AND column_name = 'delta'
    ) THEN
        EXECUTE 'UPDATE public.session_ledger
                 SET delta_sessions = delta
                 WHERE delta_sessions = 0';
        EXECUTE 'ALTER TABLE public.session_ledger ALTER COLUMN delta SET DEFAULT 0';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'session_ledger'
          AND column_name = 'tenant_id'
    ) THEN
        EXECUTE 'ALTER TABLE public.session_ledger ALTER COLUMN tenant_id DROP NOT NULL';
    END IF;
END
$$;

ALTER TABLE public.session_ledger
    ALTER COLUMN delta_sessions SET DEFAULT 0;

ALTER TABLE public.session_ledger
    ALTER COLUMN student_id TYPE text
    USING student_id::text;
