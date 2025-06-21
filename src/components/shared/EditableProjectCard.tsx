
import React, { useState, useRef } from 'react';
import { Project, ProjectImage } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X, Upload, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ProjectImageCarousel from './ProjectImageCarousel';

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
        id: `temp-${Date.now()}-${index}`, // Temporary ID
        project_id: editedProject.id,
        image_url: url,
        created_at: new Date().toISOString()
      }));
      
      setEditedProject({
        ...editedProject,
        images: [...(editedProject.images || []), ...newImages]
      });
      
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
    const updatedImages = editedProject.images?.filter((_, index) => index !== imageIndex);
    setEditedProject({
      ...editedProject,
      images: updatedImages
    });
  };

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48">
        <ProjectImageCarousel images={editedProject.images || []} projectTitle={editedProject.title} />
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
            placeholder="https://..."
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
          <label className="text-sm font-medium">Project Images</label>
          {editedProject.images && editedProject.images.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {editedProject.images.map((image, index) => (
                <div key={image.id} className="relative group">
                  <img 
                    src={image.image_url} 
                    alt={`Project image ${index + 1}`}
                    className="w-16 h-16 object-cover rounded border"
                  />
                  <button
                    onClick={() => handleRemoveImage(index)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            className="w-full flex gap-2 items-center justify-center"
            onClick={handleImageUpload}
            disabled={isUploading}
          >
            <Upload size={16} />
            {isUploading ? 'Uploading...' : 'Upload Images (Multiple)'}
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
