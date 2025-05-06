
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import TypingEffect from './shared/TypingEffect';
import EditableProfilePicture from './shared/EditableProfilePicture';

const HeroSection = () => {
  const [profileImage, setProfileImage] = useState('/lovable-uploads/2e11b081-282c-4666-8578-691c78efa9f8.png');

  const phrases = [
    'UI/UX Designer',
    'Web Developer',
    'Software Engineer',
    'Front-end Developer'
  ];

  const handleUpdateProfileImage = (newImage: string) => {
    setProfileImage(newImage);
  };

  return (
    <section id="home" className="min-h-screen flex items-center relative overflow-hidden hero-section">
      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center py-12">
        <div className="z-10 flex flex-col justify-center text-center lg:text-left">
          <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 tracking-tight text-foreground leading-tight">
            Hi, I'm <span className="text-accent">Kirk Larsen I. Cordero</span>
          </h1>
          
          <div className="text-xl lg:text-2xl mb-6 text-foreground/80 h-12 flex items-center justify-center lg:justify-start">
            <span className="mr-2">I'm a</span>
            <TypingEffect 
              phrases={phrases} 
              typingSpeed={100} 
              deletingSpeed={50} 
              delayBetween={2000} 
            />
          </div>
          
          <p className="text-lg text-foreground/70 mb-8 max-w-lg mx-auto lg:mx-0">
            I design and develop exceptional digital experiences that are intuitive, accessible, and visually appealing. Let's collaborate to bring your vision to life.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button
              asChild
              className="bg-accent hover:bg-accent/90 text-white font-medium px-6 py-3 rounded-md w-full sm:w-auto"
            >
              <a href="#contact">
                Contact Me
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            
            <Button
              asChild
              variant="outline"
              className="px-6 py-3 rounded-md border border-accent text-accent hover:bg-accent/10 w-full sm:w-auto"
            >
              <a href="#projects">View My Work</a>
            </Button>
          </div>
        </div>
        
        <div className="flex justify-center lg:justify-end items-center z-10">
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-accent to-purple-600 rounded-full blur-lg opacity-75"></div>
            <div className="relative bg-card rounded-full p-2">
              <EditableProfilePicture 
                initialImage={profileImage}
                name="Kirk Larsen I. Cordero"
                size="xl" 
                onUpdate={handleUpdateProfileImage}
              />
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-background via-background to-transparent opacity-90"></div>
      <div className="absolute top-0 right-0 w-1/2 h-full bg-accent/5 blur-3xl rounded-l-full"></div>
    </section>
  );
};

export default HeroSection;
