
-- First, let's check the current structure and make sure we have the right tables
-- Add a project_order column to the projects table to track which project entry this is
ALTER TABLE projects ADD COLUMN IF NOT EXISTS project_order INTEGER DEFAULT 1;

-- Create index for better performance on project_order
CREATE INDEX IF NOT EXISTS idx_projects_order ON projects(project_order);

-- Update existing projects to have proper order (1st project gets order 1, 2nd gets order 2, etc.)
WITH ordered_projects AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) as row_num
  FROM projects
)
UPDATE projects 
SET project_order = ordered_projects.row_num
FROM ordered_projects 
WHERE projects.id = ordered_projects.id;
