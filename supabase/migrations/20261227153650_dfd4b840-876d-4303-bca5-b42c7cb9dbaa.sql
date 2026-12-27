CREATE OR REPLACE FUNCTION public.is_current_profile_photo(_photo_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.photo AS candidate
    WHERE candidate.id = _photo_id
      AND candidate.id = (
        SELECT current_photo.id
        FROM public.photo AS current_photo
        ORDER BY current_photo.created_at DESC NULLS LAST, current_photo.id DESC
        LIMIT 1
      )
  )
$function$;

REVOKE ALL ON FUNCTION public.is_current_profile_photo(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_current_profile_photo(uuid) TO anon, authenticated;

CREATE INDEX IF NOT EXISTS photo_current_order_idx
  ON public.photo (created_at DESC NULLS LAST, id DESC);

DROP POLICY IF EXISTS "Anyone can view photos" ON public.photo;
CREATE POLICY "Public can view current profile photo"
  ON public.photo
  FOR SELECT
  TO anon, authenticated
  USING (public.is_current_profile_photo(id));