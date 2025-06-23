
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ProjectImage } from './ProjectCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ImageManagerProps {
  images: ProjectImage[];
  onImagesChange: (images: ProjectImage[]) => void;
}

const ImageManager: React.FC<ImageManagerProps> = ({ images, onImagesChange }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImageUpload = () => {
    fileInputRef.current?.click();
  };

  const uploadImageToSupabase = async (file: File) => {
    try {
      const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      const { data, error } = await supabase.storage
        .from('project-images')
        .upload(filename, file);
      
      if (error) throw error;
      
      const { data: publicUrlData } = supabase.storage
        .from('project-images')
        .getPublicUrl(data.path);
        
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    toast({
      title: "Uploading images...",
      description: `Uploading ${files.length} image(s).`
    });
    
    try {
      const uploadPromises = Array.from(files).map(file => uploadImageToSupabase(file));
      const uploadedUrls = await Promise.all(uploadPromises);
      
      // Create new image objects
      const newImages: ProjectImage[] = uploadedUrls.map((url, index) => ({
        id: Date.now() + index,
        image: url,
        created_at: new Date().toISOString()
      }));
      
      onImagesChange([...images, ...newImages]);
      
      toast({
        title: "Images uploaded",
        description: `Successfully uploaded ${files.length} image(s).`
      });
    } catch (error: any) {
      toast({
        title: "Error uploading images",
        description: error.message || "Failed to upload images",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (imageIndex: number) => {
    const updatedImages = images.filter((_, index) => index !== imageIndex);
    onImagesChange(updatedImages);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleImageUpload}
          disabled={isUploading}
          className="gap-2"
        >
          <Plus size={16} />
          Add Images
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex gap-2 items-center"
          onClick={handleImageUpload}
          disabled={isUploading}
        >
          <Upload size={16} />
          {isUploading ? 'Uploading...' : 'Upload Images'}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      
      {images && images.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((image, index) => (
            <div key={image.id} className="relative group">
              <img 
                src={image.image} 
                alt={`Project image ${index + 1}`}
                className="w-full h-20 object-cover rounded border"
              />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Image</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this image? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => handleRemoveImage(index)}
                      className="bg-red-500 hover:bg-red-600"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageManager;
