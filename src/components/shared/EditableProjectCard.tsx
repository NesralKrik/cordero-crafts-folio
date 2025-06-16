
import React, { useState, useRef, useCallback } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { ExternalLink, Plus, X, Upload, Trash } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface EditableProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onDelete?: () => void;
}

const EditableProjectCard: React.FC<EditableProjectCardProps> = ({ project, onUpdate, onDelete }) => {
  const [editedProject, setEditedProject] = useState<Project>({ ...project });
  const [newTag, setNewTag] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditedProject({ ...editedProject, [name]: value });
  };

  const handleSave = () => {
    console.log('Attempting to save project:', editedProject);
    
    // Validation
    if (!editedProject.title.trim()) {
      toast.error("Project title is required.");
      return;
    }
    
    if (!editedProject.image.trim()) {
      toast.error("At least one image is required.");
      return;
    }
    
    // Ensure all required fields are present
    const projectToSave = {
      ...editedProject,
      title: editedProject.title.trim(),
      description: editedProject.description || '',
      category: editedProject.category || '',
      liveUrl: editedProject.liveUrl || '',
      tags: editedProject.tags || [],
      image: editedProject.image,
      gallery: editedProject.gallery || []
    };
    
    console.log('Saving project with final data:', projectToSave);
    onUpdate(projectToSave);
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
      console.log('Uploading file to Supabase:', file.name);
      const filename = `project-${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      const { data, error } = await supabase.storage
        .from('profile-pictures')
        .upload(filename, file);
      
      if (error) {
        console.error('Supabase upload error:', error);
        throw error;
      }
      
      console.log('Upload successful:', data);
      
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    console.log('Files selected for upload:', files.length);
    setIsUploading(true);
    
    toast.info("Uploading images...");
    
    try {
      const uploadPromises = Array.from(files).map(file => {
        console.log('Starting upload for:', file.name);
        return uploadImageToSupabase(file);
      });
      
      const uploadedUrls = await Promise.all(uploadPromises);
      console.log('All uploads completed:', uploadedUrls);
      
      // Update gallery with new images
      const currentGallery = editedProject.gallery || [];
      const updatedGallery = [...currentGallery, ...uploadedUrls];
      
      const updatedProject = {
        ...editedProject,
        gallery: updatedGallery,
        // Set the first image as the main image if not set
        image: editedProject.image || updatedGallery[0] || ''
      };
      
      console.log('Updated project with new images:', updatedProject);
      setEditedProject(updatedProject);
      
      toast.success(`Successfully uploaded ${files.length} image${files.length > 1 ? 's' : ''}.`);
    } catch (error: any) {
      console.error('Upload failed:', error);
      toast.error(`Error uploading images: ${error.message}`);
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
    
    setEditedProject({
      ...editedProject,
      gallery: updatedGallery,
      // Update main image if we removed it
      image: editedProject.image === removedImage 
        ? (updatedGallery[0] || '') 
        : editedProject.image
    });
  };

  const handleSetAsMainImage = (imageUrl: string) => {
    setEditedProject({
      ...editedProject,
      image: imageUrl
    });
    toast.success('Main image updated');
  };

  // Set the first gallery image as the main project image if one isn't set
  const updateMainImage = useCallback(() => {
    if (!editedProject.image && editedProject.gallery && editedProject.gallery.length > 0) {
      setEditedProject(prev => ({
        ...prev,
        image: prev.gallery![0]
      }));
    }
  }, [editedProject.image, editedProject.gallery]);

  // Set main image when gallery changes
  React.useEffect(() => {
    updateMainImage();
  }, [updateMainImage]);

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
                    <div className="absolute top-2 right-2 flex gap-1">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleSetAsMainImage(img)}
                        title="Set as main image"
                      >
                        ⭐
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleRemoveImage(index)}
                      >
                        <X size={12} />
                      </Button>
                    </div>
                    {editedProject.image === img && (
                      <div className="absolute bottom-2 left-2 bg-accent text-white px-2 py-1 rounded text-xs">
                        Main Image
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
            <p className="text-muted-foreground">No images uploaded yet</p>
          </div>
        )}
      </div>
      
      <div className="p-6 space-y-4">
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">Title *</label>
          <Input
            id="title"
            name="title"
            value={editedProject.title}
            onChange={handleChange}
            placeholder="Enter project title"
            required
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">Description</label>
          <Textarea
            id="description"
            name="description"
            value={editedProject.description || ''}
            onChange={handleChange}
            placeholder="Describe your project"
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
            placeholder="e.g., Web Development, Mobile App"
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
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            />
            <Button type="button" onClick={handleAddTag} size="sm">
              <Plus size={16} />
            </Button>
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium">Images *</label>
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
          <p className="text-xs text-muted-foreground">You can select multiple images. Click star to set main image.</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            multiple
          />
        </div>
        
        <div className="flex gap-2">
          <Button
            className="flex-1 bg-accent hover:bg-accent/90"
            onClick={handleSave}
            disabled={isUploading}
          >
            Save Changes
          </Button>
          {onDelete && (
            <Button
              variant="destructive"
              size="icon"
              onClick={onDelete}
              disabled={isUploading}
            >
              <Trash size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditableProjectCard;
