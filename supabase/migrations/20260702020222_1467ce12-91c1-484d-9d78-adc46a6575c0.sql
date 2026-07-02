
-- Create enum for review approval status so the Supabase Table Editor
-- exposes a dropdown instead of a free-text field.
DO $$ BEGIN
  CREATE TYPE public.review_approval_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Drop the existing public-visibility policy so we can alter the column type.
DROP POLICY IF EXISTS "Public can view approved reviews" ON public.reviews;

-- Drop the old default so ALTER TYPE succeeds, then re-add it as the enum.
ALTER TABLE public.reviews
  ALTER COLUMN approval_status DROP DEFAULT;

ALTER TABLE public.reviews
  ALTER COLUMN approval_status TYPE public.review_approval_status
  USING approval_status::public.review_approval_status;

ALTER TABLE public.reviews
  ALTER COLUMN approval_status SET DEFAULT 'pending'::public.review_approval_status,
  ALTER COLUMN approval_status SET NOT NULL;

-- Recreate the public read policy: only approved reviews are visible publicly.
CREATE POLICY "Public can view approved reviews"
ON public.reviews
FOR SELECT
TO anon, authenticated
USING (approval_status = 'approved'::public.review_approval_status);
