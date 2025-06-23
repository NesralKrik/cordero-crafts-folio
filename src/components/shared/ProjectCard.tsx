
import React from 'react';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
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
  const handleLiveDemo = () => {
    const url = project.title === 'QRLib' ? 'https://www.ncl-qrlib.com/' : project.liveUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <ProjectImageCarousel images={project.images || []} projectTitle={project.title} />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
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
        <p className="text-muted-foreground mb-4 h-20 overflow-hidden">{project.description}</p>
        {(project.liveUrl || project.title === 'QRLib') && (
          <Button variant="outline" className="w-full mb-4" onClick={handleLiveDemo}>
            <ExternalLink size={16} className="mr-2" />
            Live Demo
          </Button>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
