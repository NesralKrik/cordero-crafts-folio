
-- Drop all admin write policies on public tables
DROP POLICY IF EXISTS "Only admins can delete feedback" ON public.feedback;
DROP POLICY IF EXISTS "Only admins can update feedback" ON public.feedback;
DROP POLICY IF EXISTS "Only admins can view feedback" ON public.feedback;

DROP POLICY IF EXISTS "Only admins can delete photos" ON public.photo;
DROP POLICY IF EXISTS "Only admins can insert photos" ON public.photo;
DROP POLICY IF EXISTS "Only admins can update photos" ON public.photo;

DROP POLICY IF EXISTS "Only admins can delete project images" ON public.project_images;
DROP POLICY IF EXISTS "Only admins can insert project images" ON public.project_images;
DROP POLICY IF EXISTS "Only admins can update project images" ON public.project_images;

DROP POLICY IF EXISTS "Only admins can delete projects" ON public.projects;
DROP POLICY IF EXISTS "Only admins can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Only admins can update projects" ON public.projects;

DROP POLICY IF EXISTS "Only admins can delete service requests" ON public.service;
DROP POLICY IF EXISTS "Only admins can update service requests" ON public.service;
DROP POLICY IF EXISTS "Only admins can view service requests" ON public.service;

DROP POLICY IF EXISTS "Only admins can delete site content" ON public.site_content;
DROP POLICY IF EXISTS "Only admins can insert site content" ON public.site_content;
DROP POLICY IF EXISTS "Only admins can update site content" ON public.site_content;

-- Storage policies
DROP POLICY IF EXISTS "Admins can delete profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete project images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update project images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload project images" ON storage.objects;

-- Drop the now-unused admin function
DROP FUNCTION IF EXISTS public.is_admin();
