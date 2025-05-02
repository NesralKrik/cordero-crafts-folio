
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import ProjectCard, { Project } from './shared/ProjectCard';
import { Button } from '@/components/ui/button';

const ProjectsSection = () => {
  const projects: Project[] = [
    {
      id: '1',
      title: 'E-commerce Dashboard',
      description: 'A comprehensive admin dashboard for managing online store products, orders, and customer data.',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
      tags: ['React', 'Typescript', 'Tailwind CSS', 'UI/UX Design'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'Web App'
    },
    {
      id: '2',
      title: 'Personal Finance Tracker',
      description: 'Mobile application allowing users to track expenses, set budgets, and visualize spending habits.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
      tags: ['Figma', 'Wireframing', 'User Research'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'UI Design'
    },
    {
      id: '3',
      title: 'Task Management System',
      description: 'Collaborative project management tool with real-time updates and task prioritization features.',
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
      tags: ['React', 'Node.js', 'Figma', 'Full Stack'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'Web App'
    },
    {
      id: '4',
      title: 'Healthcare Portal',
      description: 'Patient management system designed for small clinics with appointment scheduling and record keeping.',
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158',
      tags: ['UI/UX Design', 'Prototyping', 'User Testing'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'UI Design'
    },
    {
      id: '5',
      title: 'Real Estate Listings',
      description: 'Property search platform with filtering options and interactive map integration.',
      image: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
      tags: ['React', 'API Integration', 'Responsive Design'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'Web App'
    },
    {
      id: '6',
      title: 'Fitness Tracker',
      description: 'Mobile app design for tracking workouts, nutrition, and fitness progress over time.',
      image: 'https://images.unsplash.com/photo-1649972904349-6e44c42644a7',
      tags: ['Mobile UI', 'Figma', 'Interaction Design'],
      liveUrl: '#',
      repoUrl: '#',
      category: 'UI Design'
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
              className={`${activeCategory === category ? 'bg-brand-teal text-brand-navy' : ''}`}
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
