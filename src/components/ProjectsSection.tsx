
import React, { useState, useEffect } from 'react';
import SectionTitle from './shared/SectionTitle';
import ProjectCard, { Project } from './shared/ProjectCard';
import EditableProjectCard from './shared/EditableProjectCard';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ProjectsSection = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { isAdmin } = useAuth();

  console.log('ProjectsSection render:', { isAdmin, isEditing, projectsCount: projects.length });

  const fetchProjects = async () => {
    try {
      console.log('Fetching projects from database...');
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }
      
      console.log('Projects fetched successfully:', data);
      
      const transformedProjects: Project[] = (data || []).map(project => ({
        id: project.id,
        title: project.title || '',
        description: project.description || '',
        image: project.image || '',
        tags: project.tags || [],
        category: project.category || '',
        liveUrl: project.live_url || '',
        gallery: []
      }));
      
      setProjects(transformedProjects);
    } catch (error: any) {
      console.error('Error fetching projects:', error);
      toast.error(`Failed to load projects: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const addProject = () => {
    if (!isAdmin) {
      toast.error('Only admins can add projects');
      return;
    }
    
    console.log('Adding new project...');
    const newProject: Project = {
      id: `temp-${Date.now()}`,
      title: 'New Project',
      description: 'Project description',
      image: '',
      tags: [],
      category: 'Web Development',
      liveUrl: '',
      gallery: []
    };
    setProjects([newProject, ...projects]);
    toast.success('New project template added. Please edit and save it.');
  };

  const updateProject = async (updatedProject: Project) => {
    if (!isAdmin) {
      toast.error('Only admins can update projects');
      return;
    }

    try {
      console.log('Saving project:', updatedProject);
      
      if (!updatedProject.title.trim()) {
        toast.error('Project title is required');
        return;
      }

      if (!updatedProject.image.trim()) {
        toast.error('Project image is required');
        return;
      }
      
      const isNewProject = updatedProject.id.startsWith('temp-');
      
      if (isNewProject) {
        console.log('Creating new project in database...');
        const { data, error } = await supabase
          .from('projects')
          .insert({
            title: updatedProject.title.trim(),
            description: updatedProject.description || '',
            image: updatedProject.image,
            tags: updatedProject.tags || [],
            category: updatedProject.category || '',
            live_url: updatedProject.liveUrl || ''
          })
          .select()
          .single();
        
        if (error) {
          console.error('Error creating project:', error);
          throw error;
        }
        
        console.log('New project created:', data);
        
        setProjects(prevProjects => 
          prevProjects.map(p => 
            p.id === updatedProject.id 
              ? { ...updatedProject, id: data.id }
              : p
          )
        );
        
        toast.success('Project created successfully!');
      } else {
        console.log('Updating existing project in database...');
        const { data, error } = await supabase
          .from('projects')
          .update({
            title: updatedProject.title.trim(),
            description: updatedProject.description || '',
            image: updatedProject.image,
            tags: updatedProject.tags || [],
            category: updatedProject.category || '',
            live_url: updatedProject.liveUrl || ''
          })
          .eq('id', updatedProject.id)
          .select()
          .single();
        
        if (error) {
          console.error('Error updating project:', error);
          throw error;
        }
        
        console.log('Project updated:', data);
        
        setProjects(prevProjects => 
          prevProjects.map(p => 
            p.id === updatedProject.id ? updatedProject : p
          )
        );
        
        toast.success('Project updated successfully!');
      }
      
    } catch (error: any) {
      console.error('Error saving project:', error);
      toast.error(`Failed to save project: ${error.message}`);
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!isAdmin) {
      toast.error('Only admins can delete projects');
      return;
    }

    try {
      console.log('Deleting project:', projectId);
      
      if (!projectId.startsWith('temp-')) {
        const { error } = await supabase
          .from('projects')
          .delete()
          .eq('id', projectId);
        
        if (error) {
          console.error('Error deleting project from database:', error);
          throw error;
        }
        console.log('Project deleted from database successfully');
      }
      
      setProjects(prevProjects => 
        prevProjects.filter(p => p.id !== projectId)
      );
      
      toast.success('Project deleted successfully!');
    } catch (error: any) {
      console.error('Error deleting project:', error);
      toast.error(`Failed to delete project: ${error.message}`);
    }
  };

  if (isLoading) {
    return (
      <section id="projects" className="section-padding">
        <div className="container mx-auto">
          <SectionTitle 
            title="Featured Projects" 
            subtitle="A showcase of my recent work and creative solutions"
          />
          <div className="text-center py-8">Loading projects...</div>
        </div>
      </section>
    );
  }

  return (
    <section id="projects" className="section-padding">
      <div className="container mx-auto">
        <div className="flex justify-between items-end mb-12">
          <SectionTitle 
            title="Featured Projects" 
            subtitle="A showcase of my recent work and creative solutions"
          />
          {isAdmin && (
            <div className="flex gap-2">
              <Button 
                onClick={() => {
                  console.log('Toggle editing mode. Current isEditing:', isEditing);
                  setIsEditing(!isEditing);
                  if (isEditing) {
                    toast.info('Exited edit mode');
                  } else {
                    toast.info('Entered edit mode');
                  }
                }}
                variant={isEditing ? "default" : "outline"}
              >
                {isEditing ? "Exit Edit Mode" : "Edit Projects"}
              </Button>
              {isEditing && (
                <Button onClick={addProject}>
                  Add Project
                </Button>
              )}
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            isEditing && isAdmin ? (
              <EditableProjectCard
                key={project.id}
                project={project}
                onUpdate={updateProject}
                onDelete={() => deleteProject(project.id)}
              />
            ) : (
              <ProjectCard key={project.id} project={project} />
            )
          ))}
        </div>
        
        {projects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No projects to display yet.</p>
            {isAdmin && (
              <Button onClick={() => setIsEditing(true)} className="mt-4">
                Add Your First Project
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
