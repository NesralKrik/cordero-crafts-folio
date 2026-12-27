CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

ALTER FUNCTION public.is_current_profile_photo(uuid) SET SCHEMA private;
ALTER FUNCTION private.is_current_profile_photo(uuid) SET search_path = pg_catalog, public;

REVOKE ALL ON FUNCTION private.is_current_profile_photo(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_current_profile_photo(uuid) TO anon, authenticated;