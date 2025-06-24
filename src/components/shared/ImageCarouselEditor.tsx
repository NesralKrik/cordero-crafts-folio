
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProjectImage } from './ProjectCard';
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

interface ImageCarouselEditorProps {
  images: ProjectImage[];
  onRemoveImage: (imageIndex: number) => void;
}

const ImageCarouselEditor: React.FC<ImageCarouselEditorProps> = ({ images, onRemoveImage }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-48 bg-slate-200 dark:bg-slate-800 rounded border flex items-center justify-center">
        <p className="text-muted-foreground">No images uploaded</p>
      </div>
    );
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const currentImage = images[currentImageIndex];

  return (
    <div className="relative w-full h-48 bg-slate-100 dark:bg-slate-800 rounded border overflow-hidden">
      <img 
        src={currentImage.image} 
        alt={`Project image ${currentImageIndex + 1}`}
        className="w-full h-full object-cover"
      />
      
      {/* Delete button */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            size="sm"
            variant="destructive"
            className="absolute top-2 right-2 p-1 h-6 w-6"
          >
            <X size={12} />
          </Button>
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
              onClick={() => onRemoveImage(currentImageIndex)}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Navigation arrows (only show if more than one image) */}
      {images.length > 1 && (
        <>
          <Button
            size="sm"
            variant="outline"
            className="absolute left-2 top-1/2 -translate-y-1/2 p-1 h-8 w-8 bg-black/50 text-white hover:bg-black/70"
            onClick={prevImage}
          >
            <ChevronLeft size={16} />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="absolute right-10 top-1/2 -translate-y-1/2 p-1 h-8 w-8 bg-black/50 text-white hover:bg-black/70"
            onClick={nextImage}
          >
            <ChevronRight size={16} />
          </Button>
        </>
      )}

      {/* Image counter */}
      {images.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded text-xs">
          {currentImageIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
};

export default ImageCarouselEditor;
