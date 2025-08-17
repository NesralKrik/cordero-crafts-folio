-- Fix RLS policies and tags default value

-- Enable RLS on all tables that need it
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY; 
ALTER TABLE public.photo ENABLE ROW LEVEL SECURITY;

-- Fix tags column default value to empty array instead of 'New'
ALTER TABLE public.projects ALTER COLUMN tags SET DEFAULT '{}';

-- Recreate all RLS policies with proper permissions

-- Projects table policies
DROP POLICY IF EXISTS "Anyone can view projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;

CREATE POLICY "Anyone can view projects" 
ON public.projects 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert projects" 
ON public.projects 
FOR INSERT 
WITH CHECK (is_current_user_admin());

CREATE POLICY "Admins can update projects" 
ON public.projects 
FOR UPDATE 
USING (is_current_user_admin());

CREATE POLICY "Admins can delete projects" 
ON public.projects 
FOR DELETE 
USING (is_current_user_admin());

-- Project images table policies
DROP POLICY IF EXISTS "Anyone can view project images" ON public.project_images;
DROP POLICY IF EXISTS "Admins can insert project images" ON public.project_images;
DROP POLICY IF EXISTS "Admins can update project images" ON public.project_images;
DROP POLICY IF EXISTS "Admins can delete project images" ON public.project_images;

CREATE POLICY "Anyone can view project images" 
ON public.project_images 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert project images" 
ON public.project_images 
FOR INSERT 
WITH CHECK (is_current_user_admin());

CREATE POLICY "Admins can update project images" 
ON public.project_images 
FOR UPDATE 
USING (is_current_user_admin());

CREATE POLICY "Admins can delete project images" 
ON public.project_images 
FOR DELETE 
USING (is_current_user_admin());

-- Photo table policies  
DROP POLICY IF EXISTS "Anyone can view photos" ON public.photo;
DROP POLICY IF EXISTS "Admins can insert photos" ON public.photo;
DROP POLICY IF EXISTS "Admins can update photos" ON public.photo;
DROP POLICY IF EXISTS "Admins can delete photos" ON public.photo;

CREATE POLICY "Anyone can view photos" 
ON public.photo 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert photos" 
ON public.photo 
FOR INSERT 
WITH CHECK (is_current_user_admin());

CREATE POLICY "Admins can update photos" 
ON public.photo 
FOR UPDATE 
USING (is_current_user_admin());

CREATE POLICY "Admins can delete photos" 
ON public.photo 
FOR DELETE 
USING (is_current_user_admin());