
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import ProjectCard, { Project } from './shared/ProjectCard';
import { Button } from '@/components/ui/button';

const ProjectsSection = () => {
  const projects: Project[] = [
    {
      id: '1',
      title: 'QRLib',
      description: 'A library system for Norzagaray College designed to streamline book circulation and attendance management using QR Codes for the NCL. Designed and developed by myself.',
      image: 'public/lovable-uploads/9c6a299f-8760-4458-bc81-5af03dd1e7c9.png',
      tags: ['HTML', 'CSS', 'PHP', 'JavaScript', 'UI/UX Design'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'Web App',
      gallery: [
        'public/lovable-uploads/9c6a299f-8760-4458-bc81-5af03dd1e7c9.png',
        'public/lovable-uploads/58d6fef2-3279-49d6-883c-9c1a61b0fa82.png',
        'public/lovable-uploads/f6b49a1f-4c2b-4d78-adf7-d7192d0b7d0c.png',
        'public/lovable-uploads/606c53be-0676-4448-962b-26185fc02ac4.png'
      ]
    },
    {
      id: '2',
      title: 'E-commerce Dashboard',
      description: 'A comprehensive admin dashboard for managing online store products, orders, and customer data.',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
      tags: ['HTML', 'CSS', 'JavaScript', 'UI/UX Design'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'Web App'
    },
    {
      id: '3',
      title: 'Personal Finance Tracker',
      description: 'Mobile application allowing users to track expenses, set budgets, and visualize spending habits.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
      tags: ['Figma', 'UI/UX Design'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'UI Design'
    },
    {
      id: '4',
      title: 'Task Management System',
      description: 'Collaborative project management tool with real-time updates and task prioritization features.',
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
      tags: ['HTML', 'CSS', 'PHP'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'Web App'
    }
  ];
  
  const categories = ['All', 'Web App', 'UI Design', 'Mobile App'];
  const [activeCategory, setActiveCategory] = useState('All');
  
  const filteredProjects = activeCategory === 'All' 
    ? projects 
    : projects.filter(project => project.category === activeCategory);

  return (
    <section id="projects" className="section-padding">
      <div className="container mx-auto">
        <SectionTitle 
          title="My Projects" 
          subtitle="A collection of my recent design and development work"
        />
        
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
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
