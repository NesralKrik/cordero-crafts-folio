-- Secure service table to protect customer contact information from service requests

-- Add SELECT policy - only admins can view customer service requests and contact info
CREATE POLICY "Only admins can view service requests"
ON public.service
FOR SELECT
TO authenticated
USING (public.is_admin());

-- Add UPDATE policy - only admins can update service requests
CREATE POLICY "Only admins can update service requests"
ON public.service
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Add DELETE policy - only admins can delete service requests
CREATE POLICY "Only admins can delete service requests"
ON public.service
FOR DELETE
TO authenticated
USING (public.is_admin());

-- The existing INSERT policy "Anyone can submit service requests" remains unchanged
-- This allows customers to submit service requests without authentication while protecting their data