-- Add order column to project_images table to preserve image ordering
ALTER TABLE public.project_images 
ADD COLUMN image_order INTEGER DEFAULT 1;

-- Add index for better performance when ordering
CREATE INDEX idx_project_images_order ON public.project_images(project_id, image_order);

-- Update existing records to have sequential order
UPDATE public.project_images 
SET image_order = row_number() OVER (PARTITION BY project_id ORDER BY created_at);