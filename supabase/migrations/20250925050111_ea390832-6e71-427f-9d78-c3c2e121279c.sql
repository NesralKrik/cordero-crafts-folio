-- Secure feedback table to protect customer contact information

-- Add SELECT policy - only admins can view customer feedback and contact info
CREATE POLICY "Only admins can view feedback"
ON public.feedback
FOR SELECT
TO authenticated
USING (public.is_admin());

-- Add UPDATE policy - only admins can update feedback
CREATE POLICY "Only admins can update feedback"
ON public.feedback
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Add DELETE policy - only admins can delete feedback
CREATE POLICY "Only admins can delete feedback"
ON public.feedback
FOR DELETE
TO authenticated
USING (public.is_admin());

-- The existing INSERT policy "Anyone can submit feedback" remains unchanged
-- This allows customers to submit feedback without authentication while protecting their data