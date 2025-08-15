-- Add RLS policies for photo table
-- Enable RLS on photo table (if not already enabled)
ALTER TABLE public.photo ENABLE ROW LEVEL SECURITY;

-- Clear existing photo policies to avoid conflicts
DROP POLICY IF EXISTS "Admins can manage photos" ON public.photo;
DROP POLICY IF EXISTS "Anyone can view photos" ON public.photo;
DROP POLICY IF EXISTS "Anyone can view project images" ON public.photo;
DROP POLICY IF EXISTS "Authenticated users can insert photos" ON public.photo;
DROP POLICY IF EXISTS "Only admin can delete project images" ON public.photo;
DROP POLICY IF EXISTS "Only admin can insert project images" ON public.photo;
DROP POLICY IF EXISTS "Users can delete their own photos" ON public.photo;
DROP POLICY IF EXISTS "Users can update their own photos" ON public.photo;
DROP POLICY IF EXISTS "Users can view all photos" ON public.photo;

-- Create clean RLS policies for photo table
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

-- Add RLS policies for projects table (ensure they exist)
-- Enable RLS on projects table (if not already enabled)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Clear existing projects policies to avoid conflicts
DROP POLICY IF EXISTS "Admins can manage projects" ON public.projects;
DROP POLICY IF EXISTS "Anyone can view projects" ON public.projects;
DROP POLICY IF EXISTS "Only admin can delete projects" ON public.projects;
DROP POLICY IF EXISTS "Only admin can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Only admin can update projects" ON public.projects;

-- Create clean RLS policies for projects table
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

-- Ensure project_images table has proper RLS policies
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;

-- Clear existing project_images policies
DROP POLICY IF EXISTS "Anyone can delete project images" ON public.project_images;
DROP POLICY IF EXISTS "Anyone can insert project images" ON public.project_images;
DROP POLICY IF EXISTS "Anyone can update project images" ON public.project_images;
DROP POLICY IF EXISTS "Anyone can view project images" ON public.project_images;

-- Create proper RLS policies for project_images table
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