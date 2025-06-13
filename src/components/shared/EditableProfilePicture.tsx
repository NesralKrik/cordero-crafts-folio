
import React, { useState } from 'react';
import { Pencil, Loader2, Save, X } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
  const [pendingImageUrl, setPendingImageUrl] = useState<string | null>(null);
  const [showSaveButton, setShowSaveButton] = useState(false);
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
      console.log('Starting image upload to Supabase storage...');
      const filename = `profile-${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      const { data, error } = await supabase.storage
        .from('profile-pictures')
        .upload(filename, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) {
        console.error('Storage upload error:', error);
        throw error;
      }
      
      console.log('File uploaded successfully:', data);
      
      const { data: publicUrlData } = supabase.storage
        .from('profile-pictures')
        .getPublicUrl(data.path);
        
      console.log('Public URL generated:', publicUrlData.publicUrl);
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const saveToPhotoTable = async (photoUrl: string) => {
    try {
      console.log('Saving photo URL to database:', photoUrl);
      
      // First check if user already has a profile photo
      const { data: existingPhoto, error: fetchError } = await supabase
        .from('photo')
        .select('*')
        .eq('user_id', user?.id)
        .eq('photo_type', 'profile')
        .maybeSingle();
      
      if (fetchError) {
        console.error('Error fetching existing photo:', fetchError);
        throw fetchError;
      }
      
      if (existingPhoto) {
        console.log('Updating existing photo record:', existingPhoto.id);
        // Update existing photo
        const { data, error } = await supabase
          .from('photo')
          .update({ photo: photoUrl })
          .eq('id', existingPhoto.id)
          .select();
        
        if (error) {
          console.error('Error updating photo:', error);
          throw error;
        }
        console.log('Photo updated successfully:', data);
        return data;
      } else {
        console.log('Creating new photo record for user:', user?.id);
        // Insert new photo
        const { data, error } = await supabase
          .from('photo')
          .insert({
            photo: photoUrl,
            photo_type: 'profile',
            user_id: user?.id
          })
          .select();
        
        if (error) {
          console.error('Error inserting photo:', error);
          throw error;
        }
        console.log('Photo inserted successfully:', data);
        return data;
      }
    } catch (error) {
      console.error('Error saving photo to database:', error);
      throw error;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log('File selected:', file.name, file.size, file.type);
    setIsUploading(true);
    
    try {
      const uploadedUrl = await uploadImageToSupabase(file);
      console.log('Upload completed, setting pending URL:', uploadedUrl);
      
      // Show the new image immediately
      setPendingImageUrl(uploadedUrl);
      setShowSaveButton(true);
      
      toast({
        title: "Image uploaded",
        description: "Click Save to update your profile picture.",
      });
      
    } catch (error: any) {
      console.error('Error uploading profile picture:', error);
      toast({
        title: "Error uploading image",
        description: error.message || "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = async () => {
    if (!pendingImageUrl) return;
    
    console.log('Saving profile picture:', pendingImageUrl);
    setIsUploading(true);
    
    try {
      await saveToPhotoTable(pendingImageUrl);
      
      setCurrentSrc(pendingImageUrl);
      setPendingImageUrl(null);
      setShowSaveButton(false);
      
      if (onUpdate) {
        onUpdate(pendingImageUrl);
      }
      
      toast({
        title: "Profile picture updated",
        description: "Your profile picture has been updated successfully.",
      });
      
    } catch (error: any) {
      console.error('Error saving profile picture:', error);
      toast({
        title: "Error saving profile picture",
        description: error.message || "Failed to save profile picture. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    console.log('Cancelling profile picture change');
    setPendingImageUrl(null);
    setShowSaveButton(false);
  };

  const displaySrc = pendingImageUrl || currentSrc;

  return (
    <div className="relative">
      <Avatar className={`${size} ${theme === 'dark' ? 'border border-slate-700' : ''}`}>
        <AvatarImage src={displaySrc} alt={alt} className="object-cover" />
        <AvatarFallback>{alt.charAt(0)}</AvatarFallback>
      </Avatar>
      
      {isAdmin && (
        <button
          onClick={handleEditClick}
          disabled={isUploading}
          className="absolute top-0 right-0 bg-accent hover:bg-accent/80 text-white p-1 rounded-full transform translate-x-1/3 -translate-y-1/3 transition-colors"
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Pencil className="h-4 w-4" />
          )}
        </button>
      )}

      {showSaveButton && (
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 flex gap-2">
          <Button
            onClick={handleSave}
            disabled={isUploading}
            size="sm"
            className="bg-green-600 hover:bg-green-700"
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
          </Button>
          <Button
            onClick={handleCancel}
            disabled={isUploading}
            size="sm"
            variant="outline"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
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
