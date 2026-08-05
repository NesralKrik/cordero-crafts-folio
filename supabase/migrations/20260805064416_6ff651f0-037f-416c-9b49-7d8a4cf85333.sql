CREATE OR REPLACE FUNCTION public.notify_service_event()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
          AND NEW.status = 'in_progress' THEN
      v_event := 'in_progress';
    ELSIF NEW.status IS DISTINCT FROM OLD.status
          AND NEW.status = 'completed'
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
$function$;

REVOKE EXECUTE ON FUNCTION public.notify_service_event() FROM anon;