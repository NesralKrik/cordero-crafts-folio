
INSERT INTO public._edge_config(key, value) VALUES
  ('review_hook_url', 'https://dbfmuhbknhhcovwbpklk.supabase.co/functions/v1/review-status-email')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

CREATE OR REPLACE FUNCTION public.notify_review_event()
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
  IF TG_OP = 'UPDATE'
     AND NEW.approval_status IS DISTINCT FROM OLD.approval_status
     AND NEW.approval_status IN ('approved','rejected') THEN
    v_event := NEW.approval_status::text;
  ELSE
    RETURN NEW;
  END IF;

  SELECT value INTO v_url  FROM public._edge_config WHERE key='review_hook_url';
  SELECT value INTO v_anon FROM public._edge_config WHERE key='service_hook_anon';

  PERFORM net.http_post(
    url := v_url,
    body := jsonb_build_object('review_id', NEW.id, 'event', v_event),
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'Authorization', 'Bearer ' || v_anon
    )
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_review_event ON public.reviews;
CREATE TRIGGER trg_notify_review_event
AFTER UPDATE ON public.reviews
FOR EACH ROW
EXECUTE FUNCTION public.notify_review_event();
