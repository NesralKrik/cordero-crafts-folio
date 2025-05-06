
import React, { useState, useEffect } from 'react';
import SectionTitle from './shared/SectionTitle';
import ProjectCard, { Project } from './shared/ProjectCard';
import EditableProjectCard from './shared/EditableProjectCard';
import { Button } from '@/components/ui/button';
import { ExternalLink, Plus, Pencil } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

const ProjectsSection = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  
  const categories = ['All', 'Web App', 'UI Design', 'Mobile App'];
  const [activeCategory, setActiveCategory] = useState('All');
  
  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(project => project.category === activeCategory);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*');

      if (error) {
        throw error;
      }

      if (data) {
        // For each project, fetch its gallery images
        const projectsWithGallery = await Promise.all(
          data.map(async (project) => {
            const { data: galleryData, error: galleryError } = await supabase
              .from('project_images')
              .select('image_url')
              .eq('project_id', project.id);

            if (galleryError) {
              console.error('Error fetching gallery images:', galleryError);
              return {
                ...project,
                gallery: []
              };
            }

            return {
              ...project,
              gallery: galleryData ? galleryData.map(item => item.image_url) : []
            };
          })
        );

        setProjects(projectsWithGallery);
      }
    } catch (error: any) {
      console.error('Error fetching projects:', error);
      toast({
        title: "Error fetching projects",
        description: error.message || "An error occurred while fetching projects",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCertificates = () => {
    window.open('https://drive.google.com/drive/folders/188-cYmdeXqCgnK66VFQ7E5lpiOY9r4dL?usp=sharing', '_blank', 'noopener,noreferrer');
  };

  const handleAddProject = () => {
    if (!isAdmin) return;
    
    const newProject: Project = {
      id: 'new',
      title: 'New Project',
      description: 'Project description',
      image: 'https://images.unsplash.com/photo-1503437313881-503a91226402?q=80&w=1632&auto=format&fit=crop',
      tags: ['New'],
      category: 'Web App',
      gallery: []
    };
    
    setProjects([...projects, newProject]);
    setIsEditing(true);
  };

  const toggleEdit = () => {
    setIsEditing(!isEditing);
  };

  const updateProject = async (updatedProject: Project) => {
    // Here you would implement the update logic with Supabase
    console.log('Updating project:', updatedProject);
    
    // For now, we'll just update the local state
    const updatedProjects = projects.map(p => 
      p.id === updatedProject.id ? updatedProject : p
    );
    
    setProjects(updatedProjects);
    
    toast({
      title: "Project updated",
      description: "Your project has been updated successfully."
    });
  };

  return (
    <section id="projects" className="section-padding">
      <div className="container mx-auto">
        <SectionTitle 
          title="My Projects" 
          subtitle="A collection of my recent design and development work"
        />
        
        <div className="flex flex-wrap justify-between mb-8">
          <div className="flex justify-center mb-4">
            <Button 
              onClick={handleOpenCertificates}
              className="bg-accent hover:bg-accent/90 text-white gap-2 px-6 py-3 rounded-md"
            >
              <ExternalLink size={20} />
              View Certificates & Awards
            </Button>
          </div>
          
          {isAdmin && (
            <div className="flex gap-2 mb-4">
              <Button
                onClick={toggleEdit}
                variant={isEditing ? "default" : "outline"}
                className="gap-2"
              >
                <Pencil size={16} />
                {isEditing ? "Done" : "Edit Projects"}
              </Button>
              
              {isEditing && (
                <Button
                  onClick={handleAddProject}
                  variant="outline"
                  className="gap-2"
                >
                  <Plus size={16} />
                  Add Project
                </Button>
              )}
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map(category => (
            <Button
              key={category}
              variant={activeCategory === category ? "default" : "outline"}
              onClick={() => setActiveCategory(category)}
              className={`${activeCategory === category ? 'bg-accent text-accent-foreground' : ''}`}
            >
              {category}
            </Button>
          ))}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            // Loading placeholders
            Array(3).fill(0).map((_, index) => (
              <div key={index} className="animate-pulse h-96 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
            ))
          ) : (
            filteredProjects.map(project => (
              <div key={project.id} className="animate-fade-in">
                {isEditing && isAdmin ? (
                  <EditableProjectCard 
                    project={project} 
                    onUpdate={updateProject}
                  />
                ) : (
                  <ProjectCard project={project} />
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
