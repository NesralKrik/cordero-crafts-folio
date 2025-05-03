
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
      image: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
      tags: ['HTML', 'CSS', 'PHP', 'JavaScript', 'UI/UX Design'],
      liveUrl: '#',
      category: 'Web App',
      gallery: [
        'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
        'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7',
        'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
        'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7',
        'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
        'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7',
        'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
        'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7',
        'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
        'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1'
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
