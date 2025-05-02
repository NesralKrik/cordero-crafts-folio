
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ResumeSection = () => {
  const experiences = [
    {
      id: 1,
      role: 'Senior UI/UX Designer',
      company: 'Tech Innovate Solutions',
      period: '2023 - Present',
      description: 'Led the redesign of the company\'s flagship product, resulting in a 35% increase in user engagement. Collaborated with product managers and developers to create wireframes and prototypes for new features.'
    },
    {
      id: 2,
      role: 'Frontend Developer',
      company: 'Digital Crafts Agency',
      period: '2021 - 2023',
      description: 'Developed responsive web applications using React and Tailwind CSS. Implemented design systems that improved development efficiency by 40%. Mentored junior developers on UI best practices.'
    },
    {
      id: 3,
      role: 'UI Designer',
      company: 'Creative Web Solutions',
      period: '2019 - 2021',
      description: 'Designed user interfaces for 10+ client websites. Created wireframes, mockups, and interactive prototypes using Figma. Conducted user research and testing to improve usability.'
    }
  ];
  
  const education = [
    {
      id: 1,
      degree: 'Bachelor of Science in Computer Science',
      institution: 'University of Technology',
      year: '2019',
      description: 'Focused on software development, UI/UX design, and web technologies. Graduated with honors.'
    },
    {
      id: 2,
      degree: 'Certification in UI/UX Design',
      institution: 'Design Institute',
      year: '2020',
      description: 'Specialized training in user research, wireframing, prototyping, and usability testing.'
    }
  ];
  
  const certifications = [
    {
      id: 1,
      name: 'Advanced React Development',
      issuer: 'Frontend Masters',
      year: '2022'
    },
    {
      id: 2,
      name: 'UI/UX Design Professional',
      issuer: 'Interaction Design Foundation',
      year: '2021'
    },
    {
      id: 3,
      name: 'Figma Design Essentials',
      issuer: 'Figma Academy',
      year: '2020'
    }
  ];

  return (
    <section id="resume" className="section-padding bg-secondary/30">
      <div className="container mx-auto">
        <div className="flex justify-between items-center mb-10">
          <SectionTitle 
            title="Experience & Education" 
            subtitle="My professional journey and qualifications"
            className="mb-0"
          />
          
          <Button variant="outline" className="btn-secondary">
            <Download size={16} className="mr-2" />
            Download CV
          </Button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Work Experience */}
          <div className="animate-fade-in-left">
            <h3 className="text-2xl font-semibold mb-6 flex items-center">
              <span className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center text-brand-navy mr-3">
                W
              </span>
              Work Experience
            </h3>
            
            <div className="relative border-l-2 border-brand-teal pl-6 space-y-10 ml-3">
              {experiences.map((exp, index) => (
                <div key={exp.id} className="relative">
                  <div className="absolute -left-[2.35rem] w-5 h-5 rounded-full bg-white border-2 border-brand-teal"></div>
                  <div>
                    <span className="text-sm font-medium text-brand-teal">{exp.period}</span>
                    <h4 className="text-xl font-medium mt-1">{exp.role}</h4>
                    <p className="text-muted-foreground">{exp.company}</p>
                    <p className="mt-2">{exp.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Education and Certifications */}
          <div className="space-y-10 animate-fade-in-right">
            {/* Education */}
            <div>
              <h3 className="text-2xl font-semibold mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center text-brand-navy mr-3">
                  E
                </span>
                Education
              </h3>
              
              <div className="relative border-l-2 border-brand-teal pl-6 space-y-10 ml-3">
                {education.map((edu) => (
                  <div key={edu.id} className="relative">
                    <div className="absolute -left-[2.35rem] w-5 h-5 rounded-full bg-white border-2 border-brand-teal"></div>
                    <div>
                      <span className="text-sm font-medium text-brand-teal">{edu.year}</span>
                      <h4 className="text-xl font-medium mt-1">{edu.degree}</h4>
                      <p className="text-muted-foreground">{edu.institution}</p>
                      <p className="mt-2">{edu.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Certifications */}
            <div>
              <h3 className="text-2xl font-semibold mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-brand-teal flex items-center justify-center text-brand-navy mr-3">
                  C
                </span>
                Certifications
              </h3>
              
              <div className="grid gap-4">
                {certifications.map((cert) => (
                  <div key={cert.id} className="bg-white p-4 rounded-lg shadow-sm">
                    <h4 className="font-medium">{cert.name}</h4>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{cert.issuer}</span>
                      <span>{cert.year}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResumeSection;
