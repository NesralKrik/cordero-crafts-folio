
import React, { useState, useRef } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { ExternalLink, Plus, X, Upload, Trash } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface EditableProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

const EditableProjectCard: React.FC<EditableProjectCardProps> = ({ project, onUpdate }) => {
  const [editedProject, setEditedProject] = useState<Project>({ ...project });
  const [newTag, setNewTag] = useState('');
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Mock image upload
    toast({
      title: "Uploading image...",
      description: "Your image is being uploaded."
    });

    // Simulate upload delay
    setTimeout(() => {
      // In a real implementation, this would be the URL from your storage
      const imageUrl = URL.createObjectURL(file);
      
      // Update gallery
      setEditedProject({
        ...editedProject,
        gallery: editedProject.gallery ? [...editedProject.gallery, imageUrl] : [imageUrl]
      });
      
      toast({
        title: "Image uploaded",
        description: "Your image has been uploaded successfully."
      });
    }, 1500);
  };

  const handleRemoveImage = (index: number) => {
    if (!editedProject.gallery) return;
    
    const updatedGallery = [...editedProject.gallery];
    updatedGallery.splice(index, 1);
    
    setEditedProject({
      ...editedProject,
      gallery: updatedGallery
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
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => handleRemoveImage(index)}
                    >
                      <X size={16} />
                    </Button>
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
            value={editedProject.description}
            onChange={handleChange}
            rows={4}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium">Category</label>
          <Input
            id="category"
            name="category"
            value={editedProject.category}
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
            className="w-full flex gap-2"
            onClick={handleImageUpload}
          >
            <Upload size={16} />
            Upload Image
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
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default EditableProjectCard;
