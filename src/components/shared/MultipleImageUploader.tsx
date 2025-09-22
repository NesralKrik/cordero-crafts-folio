import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Upload, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface MultipleImageUploaderProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
}

const MultipleImageUploader = ({ 
  images, 
  onImagesChange, 
  maxImages = 25 
}: MultipleImageUploaderProps) => {
  const [uploading, setUploading] = useState(false);
  const [hoveredImage, setHoveredImage] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadImageToSupabase = async (file: File): Promise<string> => {
    const fileName = `${Date.now()}-${file.name}`;
    
    const { data, error } = await supabase.storage
      .from('project-images')
      .upload(fileName, file);
    
    if (error) {
      throw error;
    }
    
    const { data: { publicUrl } } = supabase.storage
      .from('project-images')
      .getPublicUrl(data.path);
    
    return publicUrl;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) return;
    
    if (images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed. You can upload ${maxImages - images.length} more.`);
      return;
    }
    
    setUploading(true);
    
    try {
      const uploadPromises = files.map(file => uploadImageToSupabase(file));
      const uploadedUrls = await Promise.all(uploadPromises);
      
      onImagesChange([...images, ...uploadedUrls]);
      toast.success(`${files.length} image(s) uploaded successfully!`);
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error('Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', '');
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    
    // Calculate the correct insertion index
    let targetIndex = dropIndex;
    
    // If dragging from left to right (higher index), adjust target index
    if (draggedIndex < dropIndex) {
      targetIndex = dropIndex;
    }
    
    // Remove the dragged image from its original position
    newImages.splice(draggedIndex, 1);
    
    // Adjust target index if we removed an item before the target position
    if (draggedIndex < dropIndex) {
      targetIndex = dropIndex - 1;
    }
    
    // Insert the dragged image at the correct position
    newImages.splice(targetIndex, 0, draggedImage);
    
    onImagesChange(newImages);
    setDraggedIndex(null);
    setDragOverIndex(null);
    
    toast.success('Image position updated!');
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUploadClick}
          disabled={uploading || images.length >= maxImages}
          className="hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? 'Uploading...' : 'Upload Images'}
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((imageUrl, index) => (
            <div
              key={index}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`relative group aspect-square rounded-lg overflow-hidden border transition-all duration-200 cursor-move ${
                draggedIndex === index 
                  ? 'border-primary opacity-50 scale-95' 
                  : dragOverIndex === index 
                  ? 'border-primary border-2 scale-105' 
                  : 'border-border hover:border-primary/50'
              }`}
              onMouseEnter={() => setHoveredImage(index)}
              onMouseLeave={() => setHoveredImage(null)}
            >
              <Dialog>
                <DialogTrigger asChild>
                  <img
                    src={imageUrl}
                    alt={`Project image ${index + 1}`}
                    className={`w-full h-full object-cover transition-transform duration-300 cursor-pointer ${
                      hoveredImage === index && draggedIndex === null ? 'scale-110' : 'scale-100'
                    }`}
                  />
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
                  <img 
                    src={imageUrl} 
                    alt={`Project image ${index + 1}`} 
                    className="w-full h-full object-contain"
                  />
                </DialogContent>
              </Dialog>
              
              {/* Delete button - bottom right on hover */}
              <div className={`absolute bottom-2 right-2 z-10 transition-opacity duration-300 ${
                hoveredImage === index && draggedIndex === null ? 'opacity-100' : 'opacity-0'
              }`}>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleRemoveImage(index)}
                  className="bg-destructive/90 hover:bg-destructive p-2"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          
          {/* Add more images button */}
          {images.length < maxImages && (
            <div
              className="relative group aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/50 cursor-pointer transition-all duration-200 bg-background/50 hover:bg-accent/50"
              onClick={handleUploadClick}
            >
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Plus className="h-8 w-8 mx-auto text-muted-foreground group-hover:text-primary transition-colors" />
                  <p className="text-xs text-muted-foreground group-hover:text-primary transition-colors mt-2">
                    Add Images
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {images.length === 0 && (
        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
          <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">
            No images uploaded yet. Click "Upload Images" to add up to {maxImages} images.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Once uploaded, drag images to reorder them.
          </p>
        </div>
      )}
    </div>
  );
};

export default MultipleImageUploader;