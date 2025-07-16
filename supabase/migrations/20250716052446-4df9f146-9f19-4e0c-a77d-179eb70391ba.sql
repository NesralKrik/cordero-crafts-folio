-- Fix storage policies to allow image uploads without authentication

-- First, ensure the project-images bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('project-images', 'project-images', true, 52428800, ARRAY['image/*'])
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/*'];

-- Remove existing restrictive policies on storage.objects
DROP POLICY IF EXISTS "Only admin can delete project images" ON storage.objects;
DROP POLICY IF EXISTS "Only admin can insert project images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view project images" ON storage.objects;

-- Create permissive policies for project images
CREATE POLICY "Anyone can view project images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'project-images');

CREATE POLICY "Anyone can upload project images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'project-images');

CREATE POLICY "Anyone can update project images" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'project-images');

CREATE POLICY "Anyone can delete project images" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'project-images');