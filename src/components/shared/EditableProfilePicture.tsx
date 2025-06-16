
import React, { useState } from 'react';
import { Pencil, Loader2 } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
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
  const { theme } = useTheme();
  const { toast } = useToast();
  const { isAdmin } = useAuth();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleEditClick = () => {
    if (isAdmin) {
      fileInputRef.current?.click();
    }
  };

  const uploadImageToSupabase = async (file: File): Promise<string | null> => {
    try {
      // Generate a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-profile.${fileExt}`;
      
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('profile-pictures')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) {
        console.error('Upload error:', error);
        throw error;
      }
      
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive"
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const uploadedUrl = await uploadImageToSupabase(file);
      
      if (uploadedUrl) {
        toast({
          title: "Profile picture updated",
          description: "Your profile picture has been updated successfully.",
        });
        
        // Call onUpdate if provided
        if (onUpdate) {
          onUpdate(uploadedUrl);
        }
      }
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      // Reset the input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="relative">
      <Avatar className={`${size} ${theme === 'dark' ? 'border border-slate-700' : ''}`}>
        <AvatarImage src={src} alt={alt} className="object-cover" />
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
