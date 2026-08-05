REVOKE EXECUTE ON FUNCTION public.notify_service_event() FROM authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.notify_review_event() FROM authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM authenticated, anon;
REVOKE EXECUTE ON FUNCTION public.update_site_content_updated_at() FROM authenticated, anon;