
import React, { useState, useEffect } from 'react';
import SectionTitle from './shared/SectionTitle';
import ProjectCard, { Project, ProjectImage } from './shared/ProjectCard';
import EditableProjectCard from './shared/EditableProjectCard';
import { Button } from '@/components/ui/button';
import { ExternalLink, Plus, Pencil } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

const ProjectsSection = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingProjects, setEditingProjects] = useState<Set<string>>(new Set());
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
      // Fetch projects
      const { data: projectsData, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: true });

      if (projectsError) throw projectsError;

      // Fetch project images with proper project linking
      const { data: imagesData, error: imagesError } = await supabase
        .from('project_image')
        .select('*');

      if (imagesError) throw imagesError;

      // Combine projects with their specific images
      const projectsWithImages = projectsData?.map((project, index) => {
        const projectOrder = index + 1;
        const projectImages = imagesData?.filter(img => 
          img.project_id === project.id || (img.project_order === projectOrder && !img.project_id)
        ) || [];
        
        return {
          ...project,
          images: projectImages,
          liveUrl: project.title === 'QRLib' ? 'https://www.ncl-qrlib.com/' : undefined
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

  const handleOpenCertificates = () => {
    window.open('https://drive.google.com/drive/folders/188-cYmdeXqCgnK66VFQ7E5lpiOY9r4dL?usp=sharing', '_blank', 'noopener,noreferrer');
  };

  const handleAddProject = async () => {
    if (!isAdmin) return;
    
    try {
      const projectOrder = projects.length + 1;
      
      const { data, error } = await supabase
        .from('projects')
        .insert({
          title: `New Project ${projectOrder}`,
          description: 'Project description',
          tags: ['New'],
          category: 'Web App'
        })
        .select('id')
        .single();
      
      if (error) throw error;
      
      // Refresh projects after adding
      await fetchProjects();
      
      // Set the new project to editing mode
      setEditingProjects(prev => new Set([...prev, data.id]));
      
      toast({
        title: "Project added",
        description: "New project has been created successfully."
      });
    } catch (error: any) {
      console.error('Error adding project:', error);
      toast({
        title: "Error adding project",
        description: error.message || "An error occurred while adding the project",
        variant: "destructive"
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
      const projectIndex = projects.findIndex(p => p.id === updatedProject.id);
      const projectOrder = projectIndex + 1;
      
      // Update project data
      const projectData = {
        title: updatedProject.title,
        description: updatedProject.description,
        tags: updatedProject.tags,
        category: updatedProject.category
      };
      
      const { error } = await supabase
        .from('projects')
        .update(projectData)
        .eq('id', updatedProject.id);
      
      if (error) throw error;
      
      // Handle images - save to specific column based on project order
      if (updatedProject.images && updatedProject.images.length > 0) {
        // Delete existing images for this project
        await supabase
          .from('project_image')
          .delete()
          .eq('project_id', updatedProject.id);
        
        // Insert new images with proper project linking
        const imagesToInsert = updatedProject.images.map(img => ({
          image: img.image,
          project_id: updatedProject.id,
          project_order: projectOrder
        }));
        
        const { error: imageError } = await supabase
          .from('project_image')
          .insert(imagesToInsert);
        
        if (imageError) throw imageError;
      }
      
      // Remove from editing state
      setEditingProjects(prev => {
        const newSet = new Set(prev);
        newSet.delete(updatedProject.id);
        return newSet;
      });
      
      // Refresh projects after update
      await fetchProjects();
      
      toast({
        title: "Project updated",
        description: "Your project has been updated successfully."
      });
    } catch (error: any) {
      console.error('Error updating project:', error);
      toast({
        title: "Error updating project",
        description: error.message || "An error occurred while updating the project",
        variant: "destructive"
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
            filteredProjects.map(project => (
              <div key={project.id} className="animate-fade-in">
                {editingProjects.has(project.id) && isAdmin ? (
                  <EditableProjectCard 
                    project={project} 
                    onUpdate={updateProject}
                    onCancel={() => toggleEditProject(project.id)}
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
