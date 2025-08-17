-- Clean up existing projects that have 'New' as default tag
UPDATE public.projects 
SET tags = '{}' 
WHERE tags = '{"New"}' OR tags @> '["New"]';