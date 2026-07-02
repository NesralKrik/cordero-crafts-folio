
-- Rename reviews.status -> reviews.approval_status
ALTER TABLE public.reviews RENAME COLUMN status TO approval_status;

-- Recreate policies that referenced old column name
DROP POLICY IF EXISTS "Public can view approved reviews" ON public.reviews;
CREATE POLICY "Public can view approved reviews"
ON public.reviews FOR SELECT
USING (approval_status = 'approved');
