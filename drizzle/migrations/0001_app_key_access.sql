CREATE TABLE public.app_access_keys (
  key_hash text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.app_access_keys FROM anon, authenticated;
GRANT ALL ON public.app_access_keys TO service_role;
ALTER TABLE public.app_access_keys ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.has_app_access()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  select exists (
    select 1 from public.app_access_keys k
    where k.key_hash = pg_catalog.encode(
      pg_catalog.sha256(pg_catalog.convert_to(
        coalesce(nullif(pg_catalog.current_setting('request.headers', true), '')::json ->> 'x-app-key', ''),
        'UTF8')),
      'hex')
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_app_access FROM public, authenticated;
GRANT EXECUTE ON FUNCTION public.has_app_access TO anon, service_role;

GRANT SELECT, INSERT ON public.personnel_records TO anon;
CREATE POLICY "App server can read records" ON public.personnel_records
  FOR SELECT TO anon USING (public.has_app_access());
CREATE POLICY "App server can add records" ON public.personnel_records
  FOR INSERT TO anon WITH CHECK (public.has_app_access());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.sign_in_attempts TO anon;
CREATE POLICY "App server manages sign-in attempts" ON public.sign_in_attempts
  FOR ALL TO anon USING (public.has_app_access()) WITH CHECK (public.has_app_access());

GRANT EXECUTE ON FUNCTION public.take_sign_in_attempt TO anon;
GRANT EXECUTE ON FUNCTION public.return_sign_in_attempt TO anon;
GRANT EXECUTE ON FUNCTION public.personnel_dashboard_stats TO anon;