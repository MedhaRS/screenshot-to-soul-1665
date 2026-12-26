CREATE TABLE public.personnel_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  personnel_id text NOT NULL,
  sleep_hours numeric(4,1) NOT NULL,
  duty_hours numeric(4,1) NOT NULL,
  workload text NOT NULL,
  fatigue text NOT NULL,
  stress text NOT NULL,
  risk_category text NOT NULL,
  risk_score integer NOT NULL,
  assessment_method text NOT NULL DEFAULT 'rule-based-demo',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT personnel_records_sleep_range CHECK (sleep_hours >= 0 AND sleep_hours <= 24),
  CONSTRAINT personnel_records_duty_range CHECK (duty_hours >= 0 AND duty_hours <= 24),
  CONSTRAINT personnel_records_workload_level CHECK (workload IN ('Low','Moderate','High')),
  CONSTRAINT personnel_records_fatigue_level CHECK (fatigue IN ('Low','Moderate','High')),
  CONSTRAINT personnel_records_stress_level CHECK (stress IN ('Low','Moderate','High')),
  CONSTRAINT personnel_records_risk_level CHECK (risk_category IN ('Low','Moderate','High'))
);
REVOKE ALL ON public.personnel_records FROM anon, authenticated;
GRANT ALL ON public.personnel_records TO service_role;
ALTER TABLE public.personnel_records ENABLE ROW LEVEL SECURITY;
CREATE INDEX personnel_records_created_idx ON public.personnel_records (created_at DESC, id);
CREATE INDEX personnel_records_risk_idx ON public.personnel_records (risk_category, created_at DESC);
CREATE INDEX personnel_records_personnel_idx ON public.personnel_records (personnel_id);

CREATE TABLE public.sign_in_attempts (
  key text PRIMARY KEY,
  attempts int NOT NULL,
  window_start timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sign_in_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sign_in_attempts FROM anon, authenticated;
GRANT ALL ON public.sign_in_attempts TO service_role;

CREATE FUNCTION public.take_sign_in_attempt(_key text, _limit int, _window interval)
RETURNS boolean
LANGUAGE sql
SET search_path = ''
AS $$
  insert into public.sign_in_attempts as a (key, attempts) values (_key, 1)
  on conflict (key) do update set
    attempts = case when a.window_start < now() - _window then 1 else a.attempts + 1 end,
    window_start = case when a.window_start < now() - _window then now() else a.window_start end
  returning a.attempts <= _limit;
$$;
REVOKE EXECUTE ON FUNCTION public.take_sign_in_attempt FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.take_sign_in_attempt TO service_role;

CREATE FUNCTION public.return_sign_in_attempt(_key text)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
  update public.sign_in_attempts set attempts = greatest(attempts - 1, 0) where key = _key;
$$;
REVOKE EXECUTE ON FUNCTION public.return_sign_in_attempt FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.return_sign_in_attempt TO service_role;

CREATE FUNCTION public.personnel_dashboard_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  select jsonb_build_object(
    'total', count(*),
    'risk', jsonb_build_object(
      'Low', count(*) filter (where risk_category = 'Low'),
      'Moderate', count(*) filter (where risk_category = 'Moderate'),
      'High', count(*) filter (where risk_category = 'High')),
    'workload', jsonb_build_object(
      'Low', count(*) filter (where workload = 'Low'),
      'Moderate', count(*) filter (where workload = 'Moderate'),
      'High', count(*) filter (where workload = 'High')),
    'fatigue', jsonb_build_object(
      'Low', count(*) filter (where fatigue = 'Low'),
      'Moderate', count(*) filter (where fatigue = 'Moderate'),
      'High', count(*) filter (where fatigue = 'High')),
    'sleep', jsonb_build_object(
      'under5', count(*) filter (where sleep_hours < 5),
      'from5to6', count(*) filter (where sleep_hours >= 5 and sleep_hours < 6),
      'from6to7', count(*) filter (where sleep_hours >= 6 and sleep_hours < 7),
      'from7to8', count(*) filter (where sleep_hours >= 7 and sleep_hours < 8),
      'over8', count(*) filter (where sleep_hours >= 8))
  )
  from public.personnel_records;
$$;
REVOKE EXECUTE ON FUNCTION public.personnel_dashboard_stats FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.personnel_dashboard_stats TO service_role;

INSERT INTO public.personnel_records
  (personnel_id, sleep_hours, duty_hours, workload, fatigue, stress, risk_category, risk_score, created_at) VALUES
  ('AR-1001', 7.5, 8,    'Low',      'Low',      'Low',      'Low',      0,  now() - interval '11 days'),
  ('AR-1002', 6.5, 10,   'Moderate', 'Low',      'Low',      'Low',      2,  now() - interval '10 days'),
  ('NV-2003', 5.5, 12,   'Moderate', 'Moderate', 'Moderate', 'Moderate', 6,  now() - interval '9 days'),
  ('AF-3004', 4.5, 15,   'High',     'High',     'High',     'High',     12, now() - interval '8 days'),
  ('PL-4005', 8,   9,    'Low',      'Moderate', 'Low',      'Low',      1,  now() - interval '7 days'),
  ('BS-5006', 6,   13,   'High',     'Moderate', 'Moderate', 'Moderate', 7,  now() - interval '6 days'),
  ('AR-1007', 5,   14,   'High',     'High',     'Moderate', 'High',     9,  now() - interval '5 days'),
  ('NV-2008', 7,   11,   'Moderate', 'Moderate', 'Low',      'Low',      3,  now() - interval '4 days'),
  ('CG-6009', 6.5, 12,   'Moderate', 'High',     'Moderate', 'Moderate', 6,  now() - interval '3 days'),
  ('PL-4010', 7,   8,    'Low',      'Low',      'Moderate', 'Low',      1,  now() - interval '2 days'),
  ('AF-3011', 5.5, 13,   'High',     'Moderate', 'High',     'High',     9,  now() - interval '1 day'),
  ('BS-5012', 6,   10.5, 'Moderate', 'Moderate', 'Moderate', 'Moderate', 5,  now() - interval '3 hours');