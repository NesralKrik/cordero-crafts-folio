
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import ProjectImageCarousel from './ProjectImageCarousel';

export interface Project {
  id: string;
  title: string;
  description: string;
  images?: ProjectImage[];
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
  category: string;
  project_order?: number;
}

export interface ProjectImage {
  id: number;
  image: string;
  created_at: string;
}

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleLiveDemo = () => {
    const url = project.title === 'QRLib' ? 'https://www.ncl-qrlib.com/' : project.liveUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  // Check if description is long (more than 3 lines approximately)
  const isLongDescription = project.description.length > 150;
  const displayDescription = isExpanded ? project.description : project.description.slice(0, 150);
  const shouldShowToggle = isLongDescription;

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <ProjectImageCarousel images={project.images || []} projectTitle={project.title} />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-4">{project.title}</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {project.tags.map((tag, index) => (
            <span 
              key={index} 
              className="bg-accent text-white px-2 py-1 text-xs rounded-full font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="text-muted-foreground mb-4">
          <p className={shouldShowToggle && !isExpanded ? 'line-clamp-3' : ''}>
            {displayDescription}
            {!isExpanded && isLongDescription && '...'}
          </p>
          {shouldShowToggle && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 p-0 h-auto text-sm text-primary hover:text-primary/80 hover:bg-transparent"
            >
              {isExpanded ? (
                <>
                  Show less <ChevronUp size={16} className="ml-1" />
                </>
              ) : (
                <>
                  See more <ChevronDown size={16} className="ml-1" />
                </>
              )}
            </Button>
          )}
        </div>
        <Button variant="outline" className="w-full" onClick={handleLiveDemo}>
          <ExternalLink size={16} className="mr-2" />
          Live Demo
        </Button>
      </div>
    </div>
  );
};

export default ProjectCard;
