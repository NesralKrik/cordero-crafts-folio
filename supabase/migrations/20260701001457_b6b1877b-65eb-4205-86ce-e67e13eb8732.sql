
-- 1. Columns
ALTER TABLE public.service
  ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'not_started',
  ADD COLUMN IF NOT EXISTS review_invite_sent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS completed_at timestamptz;

ALTER TABLE public.service DROP CONSTRAINT IF EXISTS service_approval_status_check;
ALTER TABLE public.service
  ADD CONSTRAINT service_approval_status_check
    CHECK (approval_status IN ('pending','approved','rejected'));

ALTER TABLE public.service DROP CONSTRAINT IF EXISTS service_status_check;
ALTER TABLE public.service
  ADD CONSTRAINT service_status_check
    CHECK (status IN ('not_started','in_progress','completed','cancelled'));

-- 2. pg_net for calling edge functions from triggers
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- 3. Small config table to hold edge-function URL + anon key (service_role only)
CREATE TABLE IF NOT EXISTS public._edge_config (
  key text PRIMARY KEY,
  value text NOT NULL
);
REVOKE ALL ON public._edge_config FROM PUBLIC;
GRANT ALL ON public._edge_config TO service_role;
ALTER TABLE public._edge_config ENABLE ROW LEVEL SECURITY;

INSERT INTO public._edge_config(key,value) VALUES
  ('service_hook_url','https://dbfmuhbknhhcovwbpklk.supabase.co/functions/v1/service-status-email'),
  ('service_hook_anon','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRiZm11aGJrbmhoY292d2Jwa2xrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY1Mzg1NzksImV4cCI6MjA2MjExNDU3OX0.r36qJSgQQsS27GMdCofDWr3ePrxeNcH5dGpeLI_cJfg')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 4. Trigger function — decides event + calls edge function via pg_net
CREATE OR REPLACE FUNCTION public.notify_service_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event text;
  v_url text;
  v_anon text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_event := 'submitted';
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.approval_status IS DISTINCT FROM OLD.approval_status
       AND NEW.approval_status = 'approved' THEN
      v_event := 'approved';
    ELSIF NEW.approval_status IS DISTINCT FROM OLD.approval_status
          AND NEW.approval_status = 'rejected' THEN
      v_event := 'rejected';
    ELSIF NEW.status IS DISTINCT FROM OLD.status
          AND NEW.status = 'completed'
          AND NEW.approval_status = 'approved'
          AND NEW.review_invite_sent = false THEN
      v_event := 'completed';
      NEW.completed_at := now();
      NEW.review_invite_sent := true;
    ELSIF NEW.status IS DISTINCT FROM OLD.status
          AND NEW.status = 'cancelled' THEN
      v_event := 'cancelled';
    ELSE
      RETURN NEW;
    END IF;
  ELSE
    RETURN NEW;
  END IF;

  SELECT value INTO v_url  FROM public._edge_config WHERE key='service_hook_url';
  SELECT value INTO v_anon FROM public._edge_config WHERE key='service_hook_anon';

  PERFORM net.http_post(
    url := v_url,
    body := jsonb_build_object('service_id', NEW.id, 'event', v_event),
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'Authorization', 'Bearer ' || v_anon
    )
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_service_insert_notify ON public.service;
CREATE TRIGGER trg_service_insert_notify
AFTER INSERT ON public.service
FOR EACH ROW EXECUTE FUNCTION public.notify_service_event();

DROP TRIGGER IF EXISTS trg_service_status_notify ON public.service;
CREATE TRIGGER trg_service_status_notify
BEFORE UPDATE ON public.service
FOR EACH ROW EXECUTE FUNCTION public.notify_service_event();
