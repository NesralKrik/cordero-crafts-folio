
-- Add a project_id column to link images to specific projects
ALTER TABLE project_image ADD COLUMN project_id uuid REFERENCES projects(id);

-- Add a project_order column to track which project entry this is (1st, 2nd, 3rd, etc.)
ALTER TABLE project_image ADD COLUMN project_order integer DEFAULT 1;

-- Create an index for better performance
CREATE INDEX idx_project_image_project_id ON project_image(project_id);
CREATE INDEX idx_project_image_order ON project_image(project_order);
