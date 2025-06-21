
import React, { useState, useRef, useCallback } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { ExternalLink, Plus, X, Upload, Trash } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface EditableProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

const EditableProjectCard: React.FC<EditableProjectCardProps> = ({ project, onUpdate }) => {
  const [editedProject, setEditedProject] = useState<Project>({ ...project });
  const [newTag, setNewTag] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditedProject({ ...editedProject, [name]: value });
  };

  const handleSave = () => {
    onUpdate(editedProject);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !editedProject.tags.includes(newTag.trim())) {
      setEditedProject({
        ...editedProject,
        tags: [...editedProject.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditedProject({
      ...editedProject,
      tags: editedProject.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleImageUpload = () => {
    fileInputRef.current?.click();
  };

  const uploadImageToSupabase = async (file: File) => {
    try {
      // Generate a unique filename
      const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('project-images')
        .upload(filename, file);
      
      if (error) throw error;
      
      // Get the public URL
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
      description: "Your images are being uploaded."
    });
    
    try {
      const uploadPromises = Array.from(files).map(file => uploadImageToSupabase(file));
      const uploadedUrls = await Promise.all(uploadPromises);
      
      // Update gallery with new images
      const updatedGallery = [
        ...(editedProject.gallery || []),
        ...uploadedUrls
      ];
      
      // Set the first uploaded image as the main image if there's no main image or if it's empty
      const newMainImage = (!editedProject.image || editedProject.image.trim() === '') 
        ? uploadedUrls[0] 
        : editedProject.image;
      
      setEditedProject({
        ...editedProject,
        gallery: updatedGallery,
        image: newMainImage
      });
      
      toast({
        title: "Images uploaded",
        description: `Successfully uploaded ${files.length} image${files.length > 1 ? 's' : ''}.`
      });
    } catch (error: any) {
      toast({
        title: "Error uploading images",
        description: error.message || "Failed to upload one or more images",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      // Reset the input so the same file can be uploaded again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    if (!editedProject.gallery) return;
    
    const updatedGallery = [...editedProject.gallery];
    const removedImage = updatedGallery[index];
    updatedGallery.splice(index, 1);
    
    // If the removed image was the main image, set a new main image
    let newMainImage = editedProject.image;
    if (editedProject.image === removedImage) {
      newMainImage = updatedGallery.length > 0 ? updatedGallery[0] : '';
    }
    
    setEditedProject({
      ...editedProject,
      gallery: updatedGallery,
      image: newMainImage
    });
  };

  const handleSetAsMainImage = (imageUrl: string) => {
    setEditedProject({
      ...editedProject,
      image: imageUrl
    });
    toast({
      title: "Main image updated",
      description: "This image is now set as the main project image."
    });
  };

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48">
        {editedProject.gallery && editedProject.gallery.length > 0 ? (
          <Carousel className="w-full h-full">
            <CarouselContent className="h-full">
              {editedProject.gallery.map((img, index) => (
                <CarouselItem key={index} className="h-full">
                  <div className="h-full w-full flex items-center justify-center overflow-hidden relative">
                    <img 
                      src={img} 
                      alt={`Project image ${index + 1}`} 
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute top-2 right-2 flex gap-2">
                      {editedProject.image !== img && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleSetAsMainImage(img)}
                          className="text-xs"
                        >
                          Set Main
                        </Button>
                      )}
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleRemoveImage(index)}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                    {editedProject.image === img && (
                      <div className="absolute top-2 left-2">
                        <span className="bg-accent text-white px-2 py-1 text-xs rounded">
                          Main Image
                        </span>
                      </div>
                    )}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10" />
          </Carousel>
        ) : (
          <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
            <p className="text-muted-foreground">No images</p>
          </div>
        )}
      </div>
      
      <div className="p-6 space-y-4">
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">Title</label>
          <Input
            id="title"
            name="title"
            value={editedProject.title}
            onChange={handleChange}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">Description</label>
          <Textarea
            id="description"
            name="description"
            value={editedProject.description || ''}
            onChange={handleChange}
            rows={4}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium">Category</label>
          <Input
            id="category"
            name="category"
            value={editedProject.category || ''}
            onChange={handleChange}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="liveUrl" className="text-sm font-medium">Live URL</label>
          <Input
            id="liveUrl"
            name="liveUrl"
            value={editedProject.liveUrl || ''}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Tags</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {editedProject.tags.map((tag, index) => (
              <div 
                key={index} 
                className="bg-accent text-white px-2 py-1 text-xs rounded-full font-medium flex items-center"
              >
                <span>{tag}</span>
                <button 
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:text-white/80"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add tag"
              onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
            />
            <Button type="button" onClick={handleAddTag} size="sm">
              <Plus size={16} />
            </Button>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Images</label>
          <Button
            type="button"
            variant="outline"
            className="w-full flex gap-2 items-center justify-center"
            onClick={handleImageUpload}
            disabled={isUploading}
          >
            <Upload size={16} />
            {isUploading ? 'Uploading...' : 'Upload Images'}
          </Button>
          <p className="text-xs text-muted-foreground">You can select multiple images at once. The first image will be set as the main image.</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            multiple
          />
        </div>
        
        {editedProject.liveUrl && (
          <Button variant="outline" className="w-full" asChild>
            <a href={editedProject.liveUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={16} className="mr-2" />
              Live Demo
            </a>
          </Button>
        )}
        
        <Button
          className="w-full bg-accent hover:bg-accent/90"
          onClick={handleSave}
          disabled={isUploading}
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default EditableProjectCard;
