
import React from 'react';
import TypingEffect from './shared/TypingEffect';
import { ArrowDown, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const HeroSection = () => {
  const typingTexts = [
    "UI/UX Designer",
    "Computer Science Student",
    "Software Developer",
    "Web Developer"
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
        <div className="flex flex-col-reverse md:flex-row md:items-center md:justify-between gap-8">
          <div className="md:w-3/5 flex flex-col gap-6 animate-fade-in">
            <div>
              <p className="text-accent mb-2 font-medium">Hello there, I'm</p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Kirk Larsen I. Cordero
              </h1>
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium text-muted-foreground mt-4">
                <TypingEffect texts={typingTexts} />
              </h2>
            </div>
            
            <p className="text-lg text-muted-foreground max-w-2xl">
              A proactive and creative Computer Science student with foundational knowledge in HTML, CSS, JavaScript, and PHP.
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
          
          <div className="md:w-2/5 flex justify-center md:justify-end">
            <div className="profile-picture shadow-xl">
              <Avatar className="w-64 h-64 ring-4 ring-accent/20 ring-offset-4 ring-offset-background shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3)]">
                <AvatarImage 
                  src="/lovable-uploads/2e11b081-282c-4666-8578-691c78efa9f8.png" 
                  alt="Kirk Larsen I. Cordero" 
                  className="object-cover"
                />
                <AvatarFallback>KC</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
        <a href="#about" className="text-muted-foreground hover:text-accent transition-colors duration-300">
          <ArrowDown />
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
