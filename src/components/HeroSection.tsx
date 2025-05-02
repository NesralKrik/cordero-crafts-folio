
import React from 'react';
import TypingEffect from './shared/TypingEffect';
import { ArrowDown, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

const HeroSection = () => {
  const typingTexts = [
    "UI/UX Designer",
    "Software Developer",
    "Problem Solver",
    "Creative Thinker"
  ];
  
  const handleScrollToProjects = () => {
    const projectsSection = document.getElementById('projects');
    if (projectsSection) {
      projectsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-brand-navy via-transparent to-transparent opacity-5"></div>
      <div className="container mx-auto px-4 md:px-10 lg:px-20 z-10">
        <div className="md:w-4/5 lg:w-3/4 xl:w-2/3 flex flex-col gap-6 animate-fade-in">
          <div>
            <p className="text-brand-teal mb-2 font-medium">Hello there, I'm</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              Kirk Larsen I. Cordero
            </h1>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium text-muted-foreground mt-4">
              <TypingEffect texts={typingTexts} />
            </h2>
          </div>
          
          <p className="text-lg text-muted-foreground max-w-2xl">
            Creating stunning digital experiences with clean code and beautiful design.
          </p>
          
          <div className="flex flex-wrap gap-4 mt-4">
            <Button onClick={handleScrollToProjects} className="btn-primary">
              View My Work
              <ArrowDown size={16} className="ml-2" />
            </Button>
            <Button variant="outline" className="btn-secondary" asChild>
              <a href="#contact">
                Contact Me
              </a>
            </Button>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
        <a href="#about" className="text-muted-foreground hover:text-brand-teal transition-colors duration-300">
          <ArrowDown />
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
