import React, { useState, useEffect } from 'react';
import { Pencil, Loader2, Save, X } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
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
  const [currentImage, setCurrentImage] = useState(src);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showSaveButton, setShowSaveButton] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { theme } = useTheme();
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  // Only show edit button in Lovable editor, not in published version
  const isDevelopment = import.meta.env.DEV;

  // Load existing profile picture from database
  useEffect(() => {
    loadProfilePicture();
  }, []);

  const loadProfilePicture = async () => {
    try {
      const { data, error } = await supabase
        .from('photo')
        .select('photo')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile picture:', error);
        return;
      }

      if (data?.photo) {
        setCurrentImage(data.photo);
        if (onUpdate) {
          onUpdate(data.photo);
        }
      } else {
        // No profile picture found, keep it empty
        setCurrentImage('');
      }
    } catch (error) {
      console.error('Error loading profile picture:', error);
    }
  };

  const handleEditClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setPreviewImage(previewUrl);
    setShowSaveButton(true);
  };

  const handleSave = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    
    try {
      // Convert file to base64 for storing in database
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64String = event.target?.result as string;
        
        try {
          // Save to database
          const { error } = await supabase
            .from('photo')
            .insert({
              photo: base64String,
              user_id: null // Since we removed auth, set to null
            });

          if (error) {
            throw error;
          }

          // Update the current image
          setCurrentImage(base64String);
          setPreviewImage(null);
          setSelectedFile(null);
          setShowSaveButton(false);
          
          // Call onUpdate callback
          if (onUpdate) {
            onUpdate(base64String);
          }

          toast({
            title: "Profile picture updated",
            description: "Your profile picture has been saved successfully.",
          });
        } catch (error) {
          console.error('Error saving profile picture:', error);
          toast({
            title: "Error saving picture",
            description: "Failed to save your profile picture. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsUploading(false);
        }
      };
      
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        title: "Error processing file",
        description: "Failed to process the selected image.",
        variant: "destructive",
      });
      setIsUploading(false);
    }
  };

  const handleCancel = () => {
    if (previewImage) {
      URL.revokeObjectURL(previewImage);
    }
    setPreviewImage(null);
    setSelectedFile(null);
    setShowSaveButton(false);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayImage = previewImage || currentImage;

  return (
    <div 
      className="relative group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Avatar className={`${size} ${theme === 'dark' ? 'border border-slate-700' : 'border border-slate-200'}`}>
        {displayImage ? (
          <AvatarImage src={displayImage} alt={alt} className="object-cover" />
        ) : (
          <AvatarFallback className="text-2xl font-semibold">
            {alt.charAt(0).toUpperCase()}
          </AvatarFallback>
        )}
      </Avatar>
      
      {isDevelopment && (
        <div className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity duration-300 rounded-full ${
          isHovered && !showSaveButton ? 'opacity-100' : 'opacity-0'
        }`}>
          <button
            onClick={handleEditClick}
            disabled={isUploading}
            className="bg-accent hover:bg-accent/80 text-white p-2 rounded-full transition-colors"
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Pencil className="h-5 w-5" />
            )}
          </button>
        </div>
      )}
      
      {showSaveButton && (
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 flex gap-2">
          <Button
            onClick={handleSave}
            disabled={isUploading}
            size="sm"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-1" />
                Save
              </>
            )}
          </Button>
          <Button
            onClick={handleCancel}
            disabled={isUploading}
            variant="outline"
            size="sm"
          >
            <X className="h-4 w-4 mr-1" />
            Cancel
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
