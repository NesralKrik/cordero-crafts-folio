
-- Lock down storage: project-images write ops to admins only
DROP POLICY IF EXISTS "Anyone can delete project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can update project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view project images" ON storage.objects;

CREATE POLICY "Admins can upload project images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'project-images' AND public.is_admin());

CREATE POLICY "Admins can update project images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'project-images' AND public.is_admin());

CREATE POLICY "Admins can delete project images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'project-images' AND public.is_admin());

-- profile-pictures: restrict writes to admins; drop broad SELECT listing (public URLs still work)
DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view profile pictures" ON storage.objects;

CREATE POLICY "Admins can upload profile pictures"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-pictures' AND public.is_admin());

CREATE POLICY "Admins can update profile pictures"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'profile-pictures' AND public.is_admin());

CREATE POLICY "Admins can delete profile pictures"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-pictures' AND public.is_admin());

-- service-attachments: keep public uploads (contact form) but drop broad SELECT listing
DROP POLICY IF EXISTS "Allow public access to service-attachments" ON storage.objects;

-- Lock down SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.update_site_content_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
