-- Revoke execute permissions from PUBLIC and anon on all functions in public schema (Issue #90)
-- authenticated yalnızca daha önce çalıştırabildiği fonksiyonlarda yetkisini korur;
-- özellikle kapatılmış fonksiyonlar yeniden açılmaz.
DO $$
DECLARE
  fn RECORD;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS func_sig,
           EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated')
             AND has_function_privilege('authenticated', p.oid, 'execute') AS keep_authenticated
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prokind = 'f'
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC;', fn.func_sig);

    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon;', fn.func_sig);
    END IF;

    IF fn.keep_authenticated THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated;', fn.func_sig);
    END IF;
  END LOOP;
END $$;
