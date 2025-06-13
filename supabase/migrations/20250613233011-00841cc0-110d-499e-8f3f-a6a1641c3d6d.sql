
-- Create storage bucket for profile pictures
INSERT INTO storage.buckets (id, name, public) 
VALUES ('profile-pictures', 'profile-pictures', true);

-- Create policy for profile pictures bucket - allow all operations for authenticated users
CREATE POLICY "Allow all operations for authenticated users" ON storage.objects
FOR ALL USING (bucket_id = 'profile-pictures' AND auth.role() = 'authenticated');

-- Update the photo table to better handle profile pictures
ALTER TABLE photo ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);
ALTER TABLE photo ADD COLUMN IF NOT EXISTS photo_type varchar DEFAULT 'profile';

-- Enable RLS on photo table
ALTER TABLE photo ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for photo table
CREATE POLICY "Users can view all photos" ON photo FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert photos" ON photo FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can update their own photos" ON photo FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own photos" ON photo FOR DELETE USING (auth.uid() = user_id);
