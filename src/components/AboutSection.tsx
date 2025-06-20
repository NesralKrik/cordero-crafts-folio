
import React from 'react';
import SectionTitle from './shared/SectionTitle';

const AboutSection = () => {
  return (
    <section id="about" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <SectionTitle title="About Me" />
        
        <div className="grid md:grid-cols-1 gap-12 items-center max-w-4xl mx-auto">
          <div className="space-y-6 text-left">
            <p className="text-lg">
              I am a passionate and resourceful Computer Science graduate with hands-on experience in system development, UI/UX design, and database integration. I've worked with modern tools such as Lovable AI, Supabase, Figma, and Canva to craft user-centric and efficient digital solutions. I apply structured SDLC practices, develop clear process flowcharts, and utilize Microsoft Office Suite and Power BI for effective data presentation and project documentation. With a solid foundation in HTML, CSS, JavaScript, and SQL, I understand the technical aspects of development and design.
            </p>
            <p className="text-lg">
              This portfolio serves as a showcase of my work, reflecting my skills, growth, and the projects I've passionately worked on. I am eager to bring my creativity, problem-solving abilities, and enthusiasm into a dynamic professional setting, where I can continue to learn, contribute, and grow alongside innovative teams.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
