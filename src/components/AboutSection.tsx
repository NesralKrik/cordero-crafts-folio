
import React from 'react';
import SectionTitle from './shared/SectionTitle';

const AboutSection = () => {
  const skills = [
    {
      category: "Frontend",
      items: ["HTML5", "CSS3", "JavaScript", "React", "Tailwind CSS", "Responsive Design"]
    },
    {
      category: "UI/UX Design",
      items: ["Figma", "User Research", "Wireframing", "Prototyping", "Visual Design", "Interaction Design"]
    },
    {
      category: "Backend & Tools",
      items: ["Node.js", "Git", "VS Code", "Command Line", "API Integration", "Database Design"]
    }
  ];

  return (
    <section id="about" className="section-padding bg-secondary/30">
      <div className="container mx-auto">
        <SectionTitle 
          title="About Me" 
          subtitle="Get to know more about my background and skills"
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 animate-fade-in-left">
            <div className="prose max-w-none">
              <p className="text-lg mb-4">
                Hello! I'm Kirk Larsen Cordero, a passionate UI/UX Designer and Software Developer with a 
                keen eye for creating intuitive, user-friendly digital experiences.
              </p>
              <p className="mb-4">
                With a strong foundation in both design and development, I create solutions that not only look 
                visually appealing but also function seamlessly. My approach combines creative design thinking with 
                technical problem-solving to build products that truly meet user needs.
              </p>
              <p>
                I specialize in using Figma for my design work, transforming concepts from initial wireframes to 
                polished prototypes. On the development side, I'm experienced with various programming languages and 
                frameworks, allowing me to bring designs to life with clean, efficient code.
              </p>
              <p className="mt-4">
                When I'm not designing or coding, I enjoy staying up-to-date with the latest industry trends and 
                technologies to continuously expand my skillset.
              </p>
            </div>
          </div>
          
          <div className="animate-fade-in-right">
            <h3 className="text-xl font-semibold mb-6">My Skills</h3>
            
            <div className="space-y-8">
              {skills.map((skillGroup, groupIndex) => (
                <div key={groupIndex}>
                  <h4 className="text-lg font-medium mb-3 text-brand-teal">{skillGroup.category}</h4>
                  <div className="flex flex-wrap gap-2">
                    {skillGroup.items.map((skill, skillIndex) => (
                      <span 
                        key={skillIndex} 
                        className="bg-white px-3 py-1 rounded-full text-sm shadow-sm border border-gray-100"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8">
              <h4 className="text-lg font-medium mb-3 text-brand-teal">Currently Learning</h4>
              <p className="text-muted-foreground">
                Advanced animation techniques, User testing methodologies, and Cloud deployment strategies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
