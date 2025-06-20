
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EditableProfilePicture from './shared/EditableProfilePicture';
import { useProfilePicture } from '@/hooks/useProfilePicture';

const AboutSection = () => {
  const { profilePicture, updateProfilePicture } = useProfilePicture();

  return (
    <section id="about" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <SectionTitle title="About Me" />
        
        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div className="space-y-6">
            <p className="text-lg">
              Hello! My name is Kirk Larsen I. Cordero and I am a UI/UX Designer and Software Developer based in Philippines.
            </p>
            <p className="text-lg">
              I specialize in creating intuitive and visually appealing interfaces, as well as developing robust and scalable web applications.
            </p>
            <p className="text-lg">
              With a passion for innovation and a keen eye for detail, I strive to deliver exceptional digital experiences that exceed client expectations.
            </p>
            <div>
              <Button>
                Download Resume
                <Sparkles className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
          
          <div className="flex justify-center">
            <EditableProfilePicture
              src={profilePicture}
              alt="Kirk Larsen I. Cordero"
              size="h-80 w-80"
              onUpdate={updateProfilePicture}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
