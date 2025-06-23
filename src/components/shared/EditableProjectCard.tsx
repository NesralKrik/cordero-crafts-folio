
import React, { useState } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X, Check, Upload, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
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
          <label htmlFor="category" className="text-sm font-medium">Category</label>
          <Input
            id="category"
            name="category"
            value={editedProject.category || ''}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Upload Images</label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex gap-2 items-center"
              disabled={isUploading}
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Upload size={16} />
              {isUploading ? 'Uploading...' : 'Upload Images'}
            </Button>
            <input
              id="file-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
          
          {editedProject.images && editedProject.images.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-4">
              {editedProject.images.map((image, index) => (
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
          <label htmlFor="description" className="text-sm font-medium">Description</label>
          <Textarea
            id="description"
            name="description"
            value={editedProject.description || ''}
            onChange={handleChange}
            rows={4}
          />
        </div>
        
        <div className="flex gap-2">
          <Button
            className="flex-1 bg-accent hover:bg-accent/90 gap-2"
            onClick={handleSave}
          >
            <Check size={16} />
            Done
          </Button>
          <Button
            variant="outline"
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditableProjectCard;
