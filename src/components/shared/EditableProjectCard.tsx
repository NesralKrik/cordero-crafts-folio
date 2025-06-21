
import React, { useState, useRef } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X, Upload } from 'lucide-react';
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
    
    // Only take the first file since we're storing one image per project
    const file = files[0];
    
    setIsUploading(true);
    toast({
      title: "Uploading image...",
      description: "Your image is being uploaded."
    });
    
    try {
      const uploadedUrl = await uploadImageToSupabase(file);
      
      setEditedProject({
        ...editedProject,
        image: uploadedUrl
      });
      
      toast({
        title: "Image uploaded",
        description: "Successfully uploaded the project image."
      });
    } catch (error: any) {
      toast({
        title: "Error uploading image",
        description: error.message || "Failed to upload image",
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

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48">
        {editedProject.image ? (
          <div className="h-full w-full flex items-center justify-center overflow-hidden relative">
            <img 
              src={editedProject.image} 
              alt="Project" 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ) : (
          <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
            <p className="text-muted-foreground">No image</p>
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
          <label className="text-sm font-medium">Project Image</label>
          <Button
            type="button"
            variant="outline"
            className="w-full flex gap-2 items-center justify-center"
            onClick={handleImageUpload}
            disabled={isUploading}
          >
            <Upload size={16} />
            {isUploading ? 'Uploading...' : 'Upload Image'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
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
