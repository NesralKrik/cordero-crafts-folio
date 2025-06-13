
import React, { useState } from 'react';
import { Pencil, Loader2 } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface EditableProfilePictureProps {
  src: string;
  alt: string;
  size?: string;
  onUpdate?: (url: string) => void;
}

const EditableProfilePicture: React.FC<EditableProfilePictureProps> = ({
  src,
  alt,
  size = "h-32 w-32",
  onUpdate
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const { theme } = useTheme();
  const { toast } = useToast();
  const { isAdmin, user } = useAuth();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleEditClick = () => {
    if (isAdmin) {
      fileInputRef.current?.click();
    }
  };

  const uploadImageToSupabase = async (file: File) => {
    try {
      // Generate a unique filename
      const filename = `profile-${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('profile-pictures')
        .upload(filename, file);
      
      if (error) throw error;
      
      // Get the public URL
      const { data: publicUrlData } = supabase.storage
        .from('profile-pictures')
        .getPublicUrl(data.path);
        
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const saveToPhotoTable = async (photoUrl: string) => {
    try {
      const { data, error } = await supabase
        .from('photo')
        .insert({
          photo: photoUrl,
          photo_type: 'profile',
          user_id: user?.id
        })
        .select();
      
      if (error) throw error;
      
      console.log('Photo saved to database:', data);
      return data;
    } catch (error) {
      console.error('Error saving photo to database:', error);
      throw error;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    try {
      console.log('Starting profile picture upload...');
      
      // Upload image to Supabase storage
      const uploadedUrl = await uploadImageToSupabase(file);
      console.log('Image uploaded successfully:', uploadedUrl);
      
      // Save to photo table
      await saveToPhotoTable(uploadedUrl);
      console.log('Photo data saved to database');
      
      // Update the current image
      setCurrentSrc(uploadedUrl);
      
      // Call onUpdate if provided
      if (onUpdate) {
        onUpdate(uploadedUrl);
      }
      
      toast({
        title: "Profile picture updated",
        description: "Your profile picture has been updated successfully.",
      });
      
    } catch (error: any) {
      console.error('Error updating profile picture:', error);
      toast({
        title: "Error updating profile picture",
        description: error.message || "Failed to update profile picture. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative">
      <Avatar className={`${size} ${theme === 'dark' ? 'border border-slate-700' : ''}`}>
        <AvatarImage src={currentSrc} alt={alt} className="object-cover" />
        <AvatarFallback>{alt.charAt(0)}</AvatarFallback>
      </Avatar>
      
      {isAdmin && (
        <button
          onClick={handleEditClick}
          disabled={isUploading}
          className="absolute top-0 right-0 bg-accent hover:bg-accent/80 text-white p-1 rounded-full transform translate-x-1/3 -translate-y-1/3"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Pencil className="h-4 w-4" />
          )}
        </button>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default EditableProfilePicture;
