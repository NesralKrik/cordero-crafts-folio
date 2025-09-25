-- Create user roles system to secure portfolio content

-- Step 1: Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Step 2: Create user_roles table
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles table
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Step 3: Create security definer function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  )
$$;

-- Step 4: Create policies for user_roles table
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Only admins can manage user roles"
ON public.user_roles
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Step 5: Update projects table policies - Remove dangerous write access
DROP POLICY IF EXISTS "Anyone can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Anyone can update projects" ON public.projects;
DROP POLICY IF EXISTS "Anyone can delete projects" ON public.projects;

-- Create secure admin-only policies for projects
CREATE POLICY "Only admins can insert projects"
ON public.projects
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update projects"
ON public.projects
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete projects"
ON public.projects
FOR DELETE
TO authenticated
USING (public.is_admin());

-- Step 6: Update project_images table policies
DROP POLICY IF EXISTS "Anyone can insert project images" ON public.project_images;
DROP POLICY IF EXISTS "Anyone can update project images" ON public.project_images;
DROP POLICY IF EXISTS "Anyone can delete project images" ON public.project_images;

CREATE POLICY "Only admins can insert project images"
ON public.project_images
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update project images"
ON public.project_images
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete project images"
ON public.project_images
FOR DELETE
TO authenticated
USING (public.is_admin());

-- Step 7: Update photo table policies
DROP POLICY IF EXISTS "Anyone can insert photos" ON public.photo;
DROP POLICY IF EXISTS "Anyone can update photos" ON public.photo;
DROP POLICY IF EXISTS "Anyone can delete photos" ON public.photo;

CREATE POLICY "Only admins can insert photos"
ON public.photo
FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update photos"
ON public.photo
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can delete photos"
On public.photo
FOR DELETE
TO authenticated
USING (public.is_admin());