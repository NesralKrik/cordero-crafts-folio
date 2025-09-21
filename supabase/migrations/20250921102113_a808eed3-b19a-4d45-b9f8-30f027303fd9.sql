-- Add order column to project_images table to preserve image ordering
ALTER TABLE public.project_images 
ADD COLUMN image_order INTEGER DEFAULT 1;

-- Add index for better performance when ordering
CREATE INDEX idx_project_images_order ON public.project_images(project_id, image_order);

-- Update existing records to have sequential order using a subquery
WITH ordered_images AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY project_id ORDER BY created_at) as row_num
  FROM public.project_images
)
UPDATE public.project_images 
SET image_order = ordered_images.row_num
FROM ordered_images
WHERE public.project_images.id = ordered_images.id;