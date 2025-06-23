
import React, { useState } from 'react';
import { Project } from './ProjectCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Plus, X, Check } from 'lucide-react';
import ImageManager from './ImageManager';

interface EditableProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onCancel: () => void;
}

const EditableProjectCard: React.FC<EditableProjectCardProps> = ({ project, onUpdate, onCancel }) => {
  const [editedProject, setEditedProject] = useState<Project>({ ...project });
  const [newTag, setNewTag] = useState('');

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
          <label className="text-sm font-medium">Project Images</label>
          <ImageManager 
            images={editedProject.images || []}
            onImagesChange={(images) => setEditedProject({ ...editedProject, images })}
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
