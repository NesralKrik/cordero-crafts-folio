
import React, { useState } from 'react';
import { Edit2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface EditableProfilePictureProps {
  initialImage: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  onUpdate: (newImageUrl: string) => void;
}

const EditableProfilePicture = ({ 
  initialImage, 
  name, 
  size = "lg", 
  onUpdate 
}: EditableProfilePictureProps) => {
  const [imageUrl, setImageUrl] = useState(initialImage);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [tempImageUrl, setTempImageUrl] = useState('');

  const sizeClasses = {
    sm: "h-12 w-12",
    md: "h-16 w-16",
    lg: "h-24 w-24",
    xl: "h-32 w-32"
  };

  const handleOpenDialog = () => {
    setTempImageUrl(imageUrl);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!tempImageUrl.trim()) {
      toast.error("Please enter a valid image URL");
      return;
    }

    setImageUrl(tempImageUrl);
    onUpdate(tempImageUrl);
    setIsDialogOpen(false);
    toast.success("Profile picture updated successfully!");
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="relative inline-block">
      <Avatar className={`${sizeClasses[size]} border-2 border-accent`}>
        <AvatarImage src={imageUrl} alt={name} />
        <AvatarFallback>{getInitials(name)}</AvatarFallback>
      </Avatar>
      
      <button 
        onClick={handleOpenDialog}
        className="absolute bottom-0 right-0 bg-accent hover:bg-accent/90 text-white rounded-full p-1 shadow-md"
        aria-label="Edit profile picture"
      >
        <Edit2 size={16} />
      </button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Profile Picture</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium mb-1 block text-foreground">Image URL</label>
            <Input
              value={tempImageUrl}
              onChange={(e) => setTempImageUrl(e.target.value)}
              placeholder="https://example.com/profile-image.jpg"
              className="mb-4"
            />
            
            <div className="mb-4 flex justify-center">
              <Avatar className="h-32 w-32">
                <AvatarImage src={tempImageUrl || initialImage} alt={name} />
                <AvatarFallback>{getInitials(name)}</AvatarFallback>
              </Avatar>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSave}
                className="bg-accent hover:bg-accent/90"
              >
                Update Picture
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EditableProfilePicture;
