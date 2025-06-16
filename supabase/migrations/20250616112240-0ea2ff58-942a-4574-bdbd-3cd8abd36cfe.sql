
-- First, let's properly set up the profiles table with admin role checking
-- Create enum for user roles if it doesn't exist
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'viewer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Ensure profiles table has proper structure
ALTER TABLE public.profiles 
ALTER COLUMN role SET DEFAULT 'viewer'::user_role;

-- Create a security definer function to check user roles safely
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS user_role
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;

-- Create function to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (SELECT role = 'admin' FROM public.profiles WHERE id = auth.uid()),
    false
  );
$$;

-- Enable RLS on all tables that need it
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for feedback table
DROP POLICY IF EXISTS "Anyone can view feedback" ON public.feedback;
DROP POLICY IF EXISTS "Anyone can insert feedback" ON public.feedback;
CREATE POLICY "Admins can view all feedback" ON public.feedback
  FOR SELECT USING (public.is_current_user_admin());
CREATE POLICY "Anyone can submit feedback" ON public.feedback
  FOR INSERT WITH CHECK (true);

-- Create RLS policies for service table
DROP POLICY IF EXISTS "Anyone can view service requests" ON public.service;
DROP POLICY IF EXISTS "Anyone can insert service requests" ON public.service;
CREATE POLICY "Admins can view all service requests" ON public.service
  FOR SELECT USING (public.is_current_user_admin());
CREATE POLICY "Anyone can submit service requests" ON public.service
  FOR INSERT WITH CHECK (true);

-- Create RLS policies for projects table
DROP POLICY IF EXISTS "Anyone can view projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can manage projects" ON public.projects;
CREATE POLICY "Anyone can view projects" ON public.projects
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage projects" ON public.projects
  FOR ALL USING (public.is_current_user_admin());

-- Create RLS policies for photo table
DROP POLICY IF EXISTS "Users can view photos" ON public.photo;
DROP POLICY IF EXISTS "Users can manage photos" ON public.photo;
CREATE POLICY "Anyone can view photos" ON public.photo
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage photos" ON public.photo
  FOR ALL USING (public.is_current_user_admin());

-- Create storage buckets with proper security
INSERT INTO storage.buckets (id, name, public) 
VALUES ('profile-pictures', 'profile-pictures', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('service-attachments', 'service-attachments', false)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('project-images', 'project-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for profile pictures
DROP POLICY IF EXISTS "Anyone can view profile pictures" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload profile pictures" ON storage.objects;

CREATE POLICY "Anyone can view profile pictures" ON storage.objects
  FOR SELECT USING (bucket_id = 'profile-pictures');

CREATE POLICY "Admins can manage profile pictures" ON storage.objects
  FOR ALL USING (bucket_id = 'profile-pictures' AND public.is_current_user_admin());

-- Create storage policies for service attachments
CREATE POLICY "Admins can view service attachments" ON storage.objects
  FOR SELECT USING (bucket_id = 'service-attachments' AND public.is_current_user_admin());

CREATE POLICY "Anyone can upload service attachments" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'service-attachments');

-- Create storage policies for project images
CREATE POLICY "Anyone can view project images" ON storage.objects
  FOR SELECT USING (bucket_id = 'project-images');

CREATE POLICY "Admins can manage project images" ON storage.objects
  FOR ALL USING (bucket_id = 'project-images' AND public.is_current_user_admin());

-- Create project_images table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.project_images (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on project_images
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for project_images
CREATE POLICY "Anyone can view project images" ON public.project_images
  FOR SELECT USING (true);
CREATE POLICY "Admins can manage project images" ON public.project_images
  FOR ALL USING (public.is_current_user_admin());
