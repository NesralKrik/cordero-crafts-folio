
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import EditableProjectCard, { Project } from './shared/EditableProjectCard';

const ProjectsSection = () => {
  const initialProjects: Project[] = [
    {
      id: '1',
      title: 'QRLib',
      description: 'A library system for Norzagaray College designed to streamline book circulation and attendance management using QR Codes for the NCL. Designed and developed by myself.',
      image: '/lovable-uploads/0953dde3-465c-4d88-adfa-5e75bd8edb46.png',
      tags: ['HTML', 'CSS', 'PHP', 'JavaScript', 'UI/UX Design'],
      liveUrl: '#',
      category: 'Web App',
      gallery: [
        '/lovable-uploads/0953dde3-465c-4d88-adfa-5e75bd8edb46.png',
        '/lovable-uploads/b3b87232-9600-498a-8c11-288ea20bceb3.png',
        '/lovable-uploads/4fecbea7-d996-416d-8edd-c0a089923bea.png',
        '/lovable-uploads/8b382661-23fe-4c9a-a6bc-ea9753644787.png',
        '/lovable-uploads/46c0e63c-efd3-4536-9a21-34a2d6eee2d3.png',
        '/lovable-uploads/109a3641-bab2-4d5f-ba97-a5719036cb23.png',
        '/lovable-uploads/6d61cb3e-972b-43bc-a3b6-0f02dfaf534e.png',
        '/lovable-uploads/951450dc-b12b-4672-aacc-6ab707127daa.png',
        '/lovable-uploads/3a0db04f-636f-4b9e-892a-f9da74ea57b0.png',
        '/lovable-uploads/c0e544be-f564-47b7-ab3c-ed60d6e66421.png',
        '/lovable-uploads/ae269678-8940-4a33-b460-406bc7364504.png',
        '/lovable-uploads/ca23b68a-8132-42c3-aef6-c335879fbad4.png',
        '/lovable-uploads/013c2170-4d39-4e9f-8711-49320fe3ea40.png',
        '/lovable-uploads/9c22f3c0-f48a-4987-91e6-0190f337d240.png',
        '/lovable-uploads/4ff1c225-4f1b-413a-b554-15f8e5781115.png'
      ]
    },
    {
      id: '2',
      title: 'E-commerce Dashboard',
      description: 'A comprehensive admin dashboard for managing online store products, orders, and customer data.',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
      tags: ['HTML', 'CSS', 'JavaScript', 'UI/UX Design'],
      liveUrl: '#',
      category: 'Web App'
    },
    {
      id: '3',
      title: 'Personal Finance Tracker',
      description: 'Mobile application allowing users to track expenses, set budgets, and visualize spending habits.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
      tags: ['Figma', 'UI/UX Design'],
      liveUrl: '#',
      category: 'UI Design'
    },
    {
      id: '4',
      title: 'Task Management System',
      description: 'Collaborative project management tool with real-time updates and task prioritization features.',
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
      tags: ['HTML', 'CSS', 'PHP'],
      liveUrl: '#',
      category: 'Web App'
    }
  ];
  
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const categories = ['All', 'Web App', 'UI Design', 'Mobile App'];
  const [activeCategory, setActiveCategory] = useState('All');
  
  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(project => project.category === activeCategory);

  const handleUpdateProject = (updatedProject: Project) => {
    setProjects(projects.map(project => 
      project.id === updatedProject.id ? updatedProject : project
    ));
  };

  const handleOpenCertificates = () => {
    window.open('https://drive.google.com/drive/folders/188-cYmdeXqCgnK66VFQ7E5lpiOY9r4dL?usp=sharing', '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="projects" className="section-padding">
      <div className="container mx-auto">
        <SectionTitle 
          title="My Projects" 
          subtitle="A collection of my recent design and development work"
        />
        
        <div className="flex flex-wrap justify-center mb-8">
          <div className="w-full flex justify-center mb-4">
            <Button 
              onClick={handleOpenCertificates}
              className="bg-accent hover:bg-accent/90 text-white gap-2 px-6 py-3 rounded-md"
            >
              <ExternalLink size={20} />
              View Certificates & Awards
            </Button>
          </div>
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
          {filteredProjects.map(project => (
            <div key={project.id} className="animate-fade-in">
              <EditableProjectCard 
                project={project} 
                onUpdate={handleUpdateProject} 
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
