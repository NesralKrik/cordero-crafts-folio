
import React, { useState, useEffect } from 'react';
import SectionTitle from './shared/SectionTitle';
import ProjectCard, { Project, ProjectImage } from './shared/ProjectCard';
import EditableProjectCard from './shared/EditableProjectCard';
import { Button } from '@/components/ui/button';
import { Plus, Pencil } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { callEditFn } from '@/lib/editClient';
import { useToast } from '@/components/ui/use-toast';

const ProjectsSection = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingProjects, setEditingProjects] = useState<Set<string>>(new Set());
  // Check if we're in development environment (Lovable) vs production
  const isDevelopment = window.location.hostname === 'localhost' || 
                       window.location.hostname.includes('lovable.app');
  const isAdmin = isDevelopment;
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
      // Fetch projects ordered by project_order
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('project_order', { ascending: true });

      if (projectsError) throw projectsError;

      // Fetch images from project_images table ordered by image_order
      const { data: projectImagesData, error: projectImagesError } = await supabase
        .from('project_images')
        .select('*')
        .order('image_order', { ascending: true });

      if (projectImagesError) {
        console.error('Error fetching project images:', projectImagesError);
        throw projectImagesError;
      }

      // Combine projects with their images based on project_id
      const projectsWithImages = projectsData?.map((project) => {
        const projectImages: ProjectImage[] = (projectImagesData || [])
          .filter((img: any) => img.project_id === project.id)
          .map((img: any) => ({
            id: Date.now() + Math.random(),
            image: img.images,
            created_at: img.created_at
          }));
        
        return {
          ...project,
          images: projectImages,
          tags: project.tags || [], // Ensure tags is always an array
          liveUrl: project.title === 'QRLib' ? 'https://nclqrlib.com/' : undefined
        };
      }) || [];

      setProjects(projectsWithImages);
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

  const handleAddProject = async () => {
    if (!isAdmin) return;

    try {
      const projectOrder = projects.length + 1;

      const res = await callEditFn<{ data: { id: string } }>('insert_project', {
        data: {
          title: 'New Project',
          description: 'Project description',
          tags: [],
          category: 'Web App',
          project_order: projectOrder,
        },
      });

      await fetchProjects();
      setEditingProjects((prev) => new Set([...prev, res.data.id]));

      toast({
        title: 'Project added',
        description: 'New project has been created successfully.',
      });
    } catch (error: any) {
      console.error('Error adding project:', error);
      toast({
        title: 'Error adding project',
        description: error.message || 'An error occurred while adding the project',
        variant: 'destructive',
      });
    }
  };

  const toggleEditProject = (projectId: string) => {
    setEditingProjects(prev => {
      const newSet = new Set(prev);
      if (newSet.has(projectId)) {
        newSet.delete(projectId);
      } else {
        newSet.add(projectId);
      }
      return newSet;
    });
  };

  const updateProject = async (updatedProject: Project) => {
    try {
      await callEditFn('update_project', {
        id: updatedProject.id,
        data: {
          title: updatedProject.title,
          description: updatedProject.description,
          tags: updatedProject.tags,
          category: updatedProject.category,
        },
      });

      // Replace images for this project
      await callEditFn('replace_project_images', {
        project_id: updatedProject.id,
        images: (updatedProject.images || []).map((img, index) => ({
          image: img.image,
          image_order: index + 1,
        })),
      });

      setEditingProjects((prev) => {
        const newSet = new Set(prev);
        newSet.delete(updatedProject.id);
        return newSet;
      });

      await fetchProjects();

      toast({
        title: 'Project updated',
        description: 'Your project has been updated successfully.',
      });
    } catch (error: any) {
      console.error('Error updating project:', error);
      toast({
        title: 'Error updating project',
        description: error.message || 'An error occurred while updating the project',
        variant: 'destructive',
      });
    }
  };

  return (
    <section id="projects" className="section-padding">
      <div className="container mx-auto">
        <SectionTitle 
          title="My Projects" 
          subtitle="A collection of my recent design and development work"
          centered={true}
        />
        
        <div className="flex flex-wrap justify-between items-center mb-8">
          {isAdmin && (
            <div className="flex gap-2 mb-4 ml-auto">
              <Button
                onClick={handleAddProject}
                variant="outline"
                className="gap-2"
              >
                <Plus size={16} />
                Add Project
              </Button>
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
            filteredProjects.map((project) => (
              <div key={project.id} className="animate-fade-in">
                {editingProjects.has(project.id) && isAdmin ? (
                  <EditableProjectCard 
                    project={project} 
                    onUpdate={updateProject}
                    onCancel={() => toggleEditProject(project.id)}
                    projectOrder={project.project_order || 1}
                  />
                ) : (
                  <div className="relative">
                    <ProjectCard project={project} />
                    {isAdmin && (
                      <div className="absolute top-2 right-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleEditProject(project.id)}
                          className="p-2"
                        >
                          <Pencil size={14} />
                        </Button>
                      </div>
                    )}
                  </div>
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
