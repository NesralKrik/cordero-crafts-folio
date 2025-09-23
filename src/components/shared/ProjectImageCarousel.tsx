
import React, { useState } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Dialog, DialogContent, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { ProjectImage } from './ProjectCard';

interface ProjectImageCarouselProps {
  images: ProjectImage[];
  projectTitle: string;
}

const ProjectImageCarousel = ({ images, projectTitle }: ProjectImageCarouselProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
        <p className="text-muted-foreground">No images available</p>
      </div>
    );
  }

  return (
    <Carousel className="w-full h-full">
      <CarouselContent>
        {images.map((image, index) => (
          <CarouselItem key={image.id}>
            <Dialog>
              <DialogTrigger asChild>
                <div 
                  className="relative h-48 overflow-hidden cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <img 
                    src={image.image} 
                    alt={`${projectTitle} - Image ${index + 1}`} 
                    className={`w-full h-full object-cover transition-transform duration-300 ${
                      hoveredIndex === index ? 'scale-110' : 'scale-100'
                    }`}
                  />
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
                <DialogClose className="absolute right-4 top-4 z-10 rounded-sm bg-red-500 text-white p-2 transition-colors hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </DialogClose>
                <img 
                  src={image.image} 
                  alt={`${projectTitle} - Image ${index + 1}`} 
                  className="w-full h-full object-contain"
                />
              </DialogContent>
            </Dialog>
          </CarouselItem>
        ))}
      </CarouselContent>
      {images.length > 1 && (
        <>
          <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70" />
          <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/70" />
        </>
      )}
    </Carousel>
  );
};

export default ProjectImageCarousel;
