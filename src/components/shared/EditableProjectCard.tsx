
import React, { useState } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X, Check, Upload } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import MultipleImageUploader from './MultipleImageUploader';

interface EditableProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onCancel: () => void;
  projectOrder: number;
}

const EditableProjectCard: React.FC<EditableProjectCardProps> = ({ project, onUpdate, onCancel, projectOrder }) => {
  const [editedProject, setEditedProject] = useState<Project>({ ...project });
  const [newTag, setNewTag] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditedProject({ ...editedProject, [name]: value });
  };

  const handleSave = () => {
    onUpdate(editedProject);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      handleSave();
    }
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      
      // Create new images array with the uploaded URLs
      const newImages = uploadedUrls.map((url, index) => ({
        id: Date.now() + index,
        image: url,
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
      e.target.value = '';
    }
  };

  const handleRemoveImage = (imageIndex: number) => {
    const updatedImages = editedProject.images?.filter((_, index) => index !== imageIndex) || [];
    setEditedProject({ ...editedProject, images: updatedImages });
  };

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="p-6 space-y-4" onKeyDown={handleKeyDown}>
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium">Title</label>
          <Input
            id="title"
            name="title"
            value={editedProject.title}
            onChange={handleChange}
            onKeyDown={handleInputKeyDown}
            placeholder="Enter project title"
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium">Category</label>
          <Input
            id="category"
            name="category"
            value={editedProject.category || ''}
            onChange={handleChange}
            onKeyDown={handleInputKeyDown}
            placeholder="Enter project category"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Project Images</label>
          <MultipleImageUploader 
            images={editedProject.images?.map(img => img.image) || []} 
            onImagesChange={(imageUrls) => {
              const newImages = imageUrls.map((url, index) => ({
                id: Date.now() + index,
                image: url,
                created_at: new Date().toISOString()
              }));
              setEditedProject({ ...editedProject, images: newImages });
            }}
            maxImages={25}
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
              placeholder="Add new tag"
              onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
            />
            <Button type="button" onClick={handleAddTag} size="sm">
              <Plus size={16} />
            </Button>
          </div>
        </div>
        
        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium">Description</label>
          <Textarea
            id="description"
            name="description"
            value={editedProject.description || ''}
            onChange={handleChange}
            rows={4}
            placeholder="Enter project description"
          />
        </div>
        
        <div className="flex gap-2">
          <Button
            className="flex-1 bg-slate-800 text-white hover:bg-violet-600 gap-2 transition-all duration-200 hover:scale-105 hover:shadow-md"
            onClick={handleSave}
          >
            <Check size={16} />
            Done
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
            className="transition-all duration-200 hover:scale-105 hover:shadow-md"
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditableProjectCard;
