import React from 'react';
import TypingEffect from './shared/TypingEffect';
import { Button } from '@/components/ui/button';
import { ArrowDown } from 'lucide-react';
import EditableProfilePicture from './shared/EditableProfilePicture';
import { useProfilePicture } from '@/hooks/useProfilePicture';

const HeroSection = () => {
  const { profilePicture, updateProfilePicture } = useProfilePicture();

  return (
    <section id="home" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/5 dark:to-secondary/5">
      <div className="container mx-auto px-4 text-center">
        <div className="mb-8 flex justify-center">
          <EditableProfilePicture
            src={profilePicture}
            alt="Kirk Larsen I. Cordero"
            size="h-40 w-40"
            onUpdate={updateProfilePicture}
          />
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="md:w-1/2 text-center md:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              <span className="text-accent">Kirk Larsen I.</span> Cordero
            </h1>
            <div className="text-xl md:text-2xl font-medium mb-6 h-[40px]">
              <TypingEffect 
                texts={[
                  "UI/UX Designer", 
                  "Front-end Developer", 
                  "Software Engineer"
                ]} 
              />
            </div>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto md:mx-0">
              I design and build exceptional digital experiences. Currently, I'm focused on creating accessible, human-centered products.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Button className="px-6 py-6 text-lg" asChild>
                <a href="#contact">Let's Talk</a>
              </Button>
              <Button variant="outline" className="px-6 py-6 text-lg" asChild>
                <a href="#about">About Me</a>
              </Button>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center md:justify-end">
            <EditableProfilePicture
              src="/lovable-uploads/2e11b081-282c-4666-8578-691c78efa9f8.png"
              alt="Kirk Larsen"
              size="h-64 w-64 md:h-80 md:w-80"
            />
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <a href="#about" aria-label="Scroll down">
            <ArrowDown className="h-8 w-8 text-accent" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
