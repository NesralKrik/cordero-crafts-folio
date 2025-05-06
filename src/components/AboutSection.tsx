
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Code, PenTool, FileText } from 'lucide-react';

const AboutSection = () => {
  const skills = [
    {
      category: "Frontend",
      icon: <Code className="w-5 h-5 text-accent" />,
      items: ["HTML", "CSS", "JavaScript", "PHP", "Responsive Design"]
    },
    {
      category: "Design Tools",
      icon: <PenTool className="w-5 h-5 text-accent" />,
      items: ["Figma", "Canva", "Photoshop"]
    },
    {
      category: "Office & Tools",
      icon: <FileText className="w-5 h-5 text-accent" />,
      items: ["Microsoft Word", "Excel", "Powerpoint", "Computer Networking"]
    }
  ];

  const languages = [
    { name: "English", proficiency: "Fluent" },
    { name: "Tagalog", proficiency: "Fluent" },
    { name: "Mandarin", proficiency: "Knowledgeable" }
  ];

  const expertise = [
    "Computer Proficiency",
    "Editing/Designing",
    "Strong Communication Skills",
    "Adaptability",
    "Organizational Skills",
    "Time Management"
  ];

  return (
    <section id="about" className="section-padding bg-secondary/30 dark:bg-secondary/5 music:bg-secondary/10">
      <div className="container mx-auto">
        <SectionTitle 
          title="About Me" 
          subtitle="Get to know more about my background and skills"
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 animate-fade-in-left">
            <div className="prose max-w-none dark:prose-invert">
              <p className="text-lg mb-4">
                A proactive and creative Computer Science professional with solid knowledge in HTML, CSS, JavaScript, and PHP. 
                Experienced in developing dynamic web pages and applications, with a strong understanding of front-end technologies 
                and back-end principles.
              </p>
              <p className="mb-4">
                Proficient in design tools like Canva and Figma, with a keen eye for creating visually appealing and user-friendly interfaces. 
                Skilled in using Microsoft Office Suite, including Word, PowerPoint, and Excel, with the ability to efficiently organize, analyze, 
                and present information.
              </p>
              <p>
                Seeking opportunities to leverage my web development and design skills in collaborative environments to create 
                impactful digital solutions for clients and organizations.
              </p>
            </div>
          </div>
          
          <div className="animate-fade-in-right space-y-8">
            <div className="glass-card p-6">
              <h3 className="text-xl font-semibold mb-6">My Skills</h3>
              
              <div className="space-y-8">
                {skills.map((skillGroup, groupIndex) => (
                  <div key={groupIndex} className="skills-item">
                    <h4 className="text-lg font-medium mb-3 flex items-center gap-2 text-foreground">
                      {skillGroup.icon}
                      <span className="text-foreground">{skillGroup.category}</span>
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {skillGroup.items.map((skill, skillIndex) => (
                        <span 
                          key={skillIndex} 
                          className="bg-white dark:bg-secondary text-black dark:text-white px-3 py-1 rounded-full text-sm shadow-sm border border-gray-100 dark:border-gray-800 music:border-purple-900/30"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="glass-card p-6">
              <h4 className="text-lg font-medium mb-3 text-foreground">Languages</h4>
              <div className="space-y-2">
                {languages.map((lang, index) => (
                  <div key={index} className="flex justify-between">
                    <span>{lang.name}</span>
                    <span className="text-muted-foreground">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="glass-card p-6">
              <h4 className="text-lg font-medium mb-3 text-foreground">Expertise</h4>
              <ul className="space-y-2 list-disc pl-5">
                {expertise.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
