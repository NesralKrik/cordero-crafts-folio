
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink, Edit2, Check, Plus, X, Trash2 } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
  category: string;
  gallery?: string[];
}

interface EditableProjectCardProps {
  project: Project;
  onUpdate: (updatedProject: Project) => void;
}

const EditableProjectCard = ({ project, onUpdate }: EditableProjectCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProject, setEditedProject] = useState<Project>({ ...project });
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    onUpdate(editedProject);
    setIsEditing(false);
    toast.success("Project updated successfully!");
  };

  const handleCancel = () => {
    setEditedProject({ ...project });
    setIsEditing(false);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedProject({ ...editedProject, title: e.target.value });
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditedProject({ ...editedProject, description: e.target.value });
  };

  const handleAddImage = () => {
    setIsImageDialogOpen(true);
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageUrl(e.target.value);
  };

  const handleImageSubmit = () => {
    if (!imageUrl.trim()) {
      toast.error("Please enter a valid image URL");
      return;
    }

    const newGallery = editedProject.gallery 
      ? [...editedProject.gallery, imageUrl]
      : [imageUrl];

    setEditedProject({ ...editedProject, gallery: newGallery });
    setImageUrl('');
    setIsImageDialogOpen(false);
    toast.success("Image added successfully!");
  };

  const handleRemoveImage = (index: number) => {
    if (editedProject.gallery) {
      const newGallery = [...editedProject.gallery];
      newGallery.splice(index, 1);
      setEditedProject({ ...editedProject, gallery: newGallery });
      toast.success("Image removed successfully!");
    }
  };

  // For projects with gallery
  if (editedProject.gallery && editedProject.gallery.length > 0) {
    return (
      <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
        {isEditing ? (
          <div className="p-4">
            <div className="mb-4">
              <label className="text-sm font-medium mb-1 block text-foreground">Project Title</label>
              <Input 
                value={editedProject.title} 
                onChange={handleTitleChange} 
                className="mb-2"
              />
            </div>
            <div className="mb-4">
              <label className="text-sm font-medium mb-1 block text-foreground">Description</label>
              <Textarea 
                value={editedProject.description}
                onChange={handleDescriptionChange}
                className="mb-2 min-h-[100px]"
              />
            </div>
          </div>
        ) : null}

        <div className="relative h-48">
          <Carousel className="w-full h-full">
            <CarouselContent className="h-full">
              {editedProject.gallery.map((img, index) => (
                <CarouselItem key={index} className="h-full">
                  <div className="h-full w-full flex items-center justify-center overflow-hidden relative">
                    <img 
                      src={img} 
                      alt={`${editedProject.title} screenshot ${index + 1}`} 
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        console.error(`Failed to load image: ${target.src}`);
                        target.src = "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=800";
                        target.onerror = null;
                      }}
                    />
                    {isEditing && (
                      <button 
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-700 text-white rounded-full p-1"
                        aria-label="Remove image"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 z-10" />
          </Carousel>
        </div>
        
        <div className="p-6">
          {!isEditing ? (
            <>
              <h3 className="text-xl font-semibold mb-2">{editedProject.title}</h3>
              <p className="text-muted-foreground mb-4 h-20 overflow-hidden">{editedProject.description}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {editedProject.tags.map((tag, index) => (
                  <span 
                    key={index} 
                    className="bg-accent text-white px-2 py-1 text-xs rounded-full font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex justify-center my-4">
              <Button 
                variant="outline" 
                onClick={handleAddImage} 
                className="mr-2"
              >
                <Plus size={16} className="mr-1" />
                Add Image
              </Button>
            </div>
          )}
          
          <div className="flex gap-2">
            {!isEditing ? (
              <>
                {editedProject.liveUrl && (
                  <Button variant="outline" className="flex-1" asChild>
                    <a href={editedProject.liveUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={16} className="mr-2" />
                      Live Demo
                    </a>
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="ml-auto" 
                  onClick={handleEdit}
                >
                  <Edit2 size={16} className="mr-2" />
                  Edit
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="outline" 
                  onClick={handleCancel}
                  className="flex-1"
                >
                  <X size={16} className="mr-2" />
                  Cancel
                </Button>
                <Button 
                  variant="default" 
                  onClick={handleSave}
                  className="flex-1 bg-accent hover:bg-accent/90"
                >
                  <Check size={16} className="mr-2" />
                  Save
                </Button>
              </>
            )}
          </div>
        </div>

        <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Image</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <label className="text-sm font-medium mb-1 block text-foreground">Image URL</label>
              <Input
                value={imageUrl}
                onChange={handleImageUrlChange}
                placeholder="https://example.com/image.jpg"
                className="mb-4"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsImageDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleImageSubmit} 
                  className="bg-accent hover:bg-accent/90"
                >
                  Add Image
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Default card for other projects
  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      {isEditing ? (
        <div className="p-4">
          <div className="mb-4">
            <label className="text-sm font-medium mb-1 block text-foreground">Project Title</label>
            <Input 
              value={editedProject.title} 
              onChange={handleTitleChange} 
              className="mb-2"
            />
          </div>
          <div className="mb-4">
            <label className="text-sm font-medium mb-1 block text-foreground">Description</label>
            <Textarea 
              value={editedProject.description}
              onChange={handleDescriptionChange}
              className="mb-2 min-h-[100px]"
            />
          </div>
          <div className="mb-4">
            <label className="text-sm font-medium mb-1 block text-foreground">Image URL</label>
            <Input 
              value={editedProject.image}
              onChange={(e) => setEditedProject({ ...editedProject, image: e.target.value })}
              className="mb-2"
            />
          </div>
        </div>
      ) : (
        <div className="relative h-48 overflow-hidden">
          <img 
            src={editedProject.image} 
            alt={editedProject.title} 
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              console.error(`Failed to load image: ${target.src}`);
              target.src = "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=800";
              target.onerror = null;
            }}
          />
        </div>
      )}
      
      <div className="p-6">
        {!isEditing ? (
          <>
            <h3 className="text-xl font-semibold mb-2">{editedProject.title}</h3>
            <p className="text-muted-foreground mb-4 h-20 overflow-hidden">{editedProject.description}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {editedProject.tags.map((tag, index) => (
                <span 
                  key={index} 
                  className="bg-accent text-white px-2 py-1 text-xs rounded-full font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </>
        ) : (
          <div className="flex justify-center my-4">
            <Button 
              variant="outline" 
              onClick={handleAddImage} 
              className="mr-2"
            >
              <Plus size={16} className="mr-1" />
              Add Images Gallery
            </Button>
          </div>
        )}
        
        <div className="flex gap-2">
          {!isEditing ? (
            <>
              {editedProject.liveUrl && (
                <Button variant="outline" className="flex-1" asChild>
                  <a href={editedProject.liveUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={16} className="mr-2" />
                    Live Demo
                  </a>
                </Button>
              )}
              <Button 
                variant="outline" 
                className="ml-auto" 
                onClick={handleEdit}
              >
                <Edit2 size={16} className="mr-2" />
                Edit
              </Button>
            </>
          ) : (
            <>
              <Button 
                variant="outline" 
                onClick={handleCancel}
                className="flex-1"
              >
                <X size={16} className="mr-2" />
                Cancel
              </Button>
              <Button 
                variant="default" 
                onClick={handleSave}
                className="flex-1 bg-accent hover:bg-accent/90"
              >
                <Check size={16} className="mr-2" />
                Save
              </Button>
            </>
          )}
        </div>
      </div>
      
      <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Image Gallery</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-1 block text-foreground">First Image URL</label>
            <Input
              value={imageUrl}
              onChange={handleImageUrlChange}
              placeholder="https://example.com/image.jpg"
              className="mb-4"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsImageDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleImageSubmit}
                className="bg-accent hover:bg-accent/90"
              >
                Create Gallery
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EditableProjectCard;
