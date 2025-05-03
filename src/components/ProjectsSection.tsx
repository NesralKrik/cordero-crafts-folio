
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
      image: '/lovable-uploads/9c6a299f-8760-4458-bc81-5af03dd1e7c9.png',
      tags: ['HTML', 'CSS', 'PHP', 'JavaScript', 'UI/UX Design'],
      liveUrl: '#',
      category: 'Web App',
      gallery: [
        '/lovable-uploads/9c6a299f-8760-4458-bc81-5af03dd1e7c9.png',
        '/lovable-uploads/58d6fef2-3279-49d6-883c-9c1a61b0fa82.png',
        '/lovable-uploads/f6b49a1f-4c2b-4d78-adf7-d7192d0b7d0c.png',
        '/lovable-uploads/606c53be-0676-4448-962b-26185fc02ac4.png',
        '/lovable-uploads/ce57c3b6-988c-4d8c-a0a2-2239a407cca7.png',
        '/lovable-uploads/fa9ff6ed-0505-4892-bdf9-4812d941d2f2.png',
        '/lovable-uploads/c9ff655d-e078-43d6-9344-debb6a680cf3.png',
        '/lovable-uploads/d66be9ea-faf1-445a-bd0d-85e6d3e55a13.png',
        '/lovable-uploads/c7491f29-f5b1-4f67-bf67-1550fa924e64.png',
        '/lovable-uploads/426000a7-017b-4722-835e-515ce5a8474a.png',
        '/lovable-uploads/0ec4abb2-cbd1-4bad-b160-4b1e4cfec472.png',
        '/lovable-uploads/266aa187-e904-4d32-a007-f78dccdaca3b.png',
        '/lovable-uploads/7b4dc9d9-6f8d-413c-bfa4-451f4bbe8549.png',
        '/lovable-uploads/848a11af-c29a-441f-954e-07f681bb4db0.png',
        '/lovable-uploads/6ff51801-35cd-48fc-9582-fb063f71d9cf.png',
        '/lovable-uploads/8230f0df-23c8-4946-b9c3-7e671f4deea3.png',
        '/lovable-uploads/d17c8c17-97b0-4b5c-a244-b0392537272d.png',
        '/lovable-uploads/e2acfcf7-78ed-41ea-9787-92f96ce9f789.png',
        '/lovable-uploads/2c44aea0-a845-4721-b96a-da57b216dc32.png'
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
