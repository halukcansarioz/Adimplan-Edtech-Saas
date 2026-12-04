-- 026_session_ledger.sql
-- Persistent coach-student session & payment ledger (replaces RAM-only fallback in production)

CREATE TABLE IF NOT EXISTS public.session_ledger (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
coach_id uuid NOT NULL,
student_id text NOT NULL,
delta integer NOT NULL,
reason text NOT NULL DEFAULT 'Seans hareketi',
balance_after integer NOT NULL DEFAULT 0 CHECK (balance_after >= 0),
created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_session_ledger_coach_student
    ON public.session_ledger (coach_id, student_id, created_at DESC);

ALTER TABLE public.session_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS session_ledger_coach_select ON public.session_ledger;
CREATE POLICY session_ledger_coach_select
    ON public.session_ledger
    FOR SELECT
    TO authenticated
    USING (coach_id = auth.uid());

DROP POLICY IF EXISTS session_ledger_coach_insert ON public.session_ledger;
CREATE POLICY session_ledger_coach_insert
    ON public.session_ledger
    FOR INSERT
    TO authenticated
    WITH CHECK (coach_id = auth.uid());

DROP POLICY IF EXISTS session_ledger_coach_delete ON public.session_ledger;
CREATE POLICY session_ledger_coach_delete
    ON public.session_ledger
    FOR DELETE
    TO authenticated
    USING (coach_id = auth.uid());

REVOKE ALL ON public.session_ledger FROM anon;
GRANT SELECT, INSERT, DELETE ON public.session_ledger TO authenticated;
