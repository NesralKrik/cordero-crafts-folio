
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ResumeSection = () => {
  const education = [
    {
      id: 1,
      degree: 'Bachelor of Science in Computer Science',
      institution: 'Norzagaray College',
      period: 'Jan 2021 - May 2025',
      description: '4th Year - GWA: 1.42'
    },
    {
      id: 2,
      degree: 'Senior High School, GAS',
      institution: 'Pulong Buhangin National High School',
      period: '2019 - 2020',
      description: ''
    },
    {
      id: 3,
      degree: 'Junior High School',
      institution: 'Pulong Buhangin National High School',
      period: '2016 - 2017',
      description: ''
    },
    {
      id: 4,
      degree: 'Elementary Education',
      institution: 'Cornelia M. De Jesus',
      period: '',
      description: ''
    }
  ];
  
  const academicRecognition = [
    {
      id: 1,
      title: "Dean's Lister",
      year: "2023 - 2025",
      institution: "Norzagaray College",
      achievements: [
        "4th Year - GWA: 1.46 (February 2024)",
        "3rd Year 2nd Semester GWA - 1.54 (February 2024)",
        "3rd Year 1st Semester GWA - 1.54 (July 2024)"
      ]
    },
    {
      id: 2,
      title: "Academic Excellence Award",
      year: "",
      institution: "",
      achievements: []
    },
    {
      id: 3,
      title: "Pulong Buhangin National High School",
      year: "2019 - 2020",
      institution: "",
      achievements: [
        "Grade 12 - SHS, GAS",
        "4th Quarter General Average - 94 (April 2020)",
        "3rd Quarter General Average - 90 (January 2020)"
      ]
    },
    {
      id: 4,
      title: "Pulong Buhangin National High School",
      year: "2016 - 2017",
      institution: "",
      achievements: [
        "Grade 9",
        "3rd Quarter 4th Honors (February 2017)",
        "1st Quarter 8th Honors (September 2016)"
      ]
    }
  ];
  
  const certifications = [
    {
      id: 1,
      name: 'Honored with the Academic Excellence Award',
      year: ''
    }
  ];

  const handleDownloadCV = () => {
    window.open('https://drive.google.com/drive/folders/1MVCDmtRROxEe1r-x0aqrJKpL4KuVWU4B?usp=sharing', '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="resume" className="section-padding bg-secondary/30 dark:bg-secondary/5 music:bg-secondary/10">
      <div className="container mx-auto">
        <SectionTitle 
          title="Education & Awards" 
          subtitle="My academic journey and achievements"
          centered={true}
        />
        
        <div className="flex justify-center gap-4 mb-10">
          <Button
            onClick={handleDownloadCV}
            variant="outline"
            className="gap-2"
          >
            <Download size={16} />
            My Resume
          </Button>
          
          <Button
            onClick={() => window.open('https://drive.google.com/drive/folders/188-cYmdeXqCgnK66VFQ7E5lpiOY9r4dL?usp=drive_link', '_blank')}
            variant="outline"
            className="gap-2"
          >
            My Awards and Certificate
          </Button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Education */}
          <div className="animate-fade-in-left">
            <h3 className="text-2xl font-semibold mb-6 flex items-center">
              <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground mr-3">
                E
              </span>
              Education
            </h3>
            
            <div className="relative border-l-2 border-accent pl-6 space-y-10 ml-3">
              {education.map((edu) => (
                <div key={edu.id} className="relative">
                  <div className="absolute -left-[2.35rem] w-5 h-5 rounded-full bg-background border-2 border-accent"></div>
                  <div className="glass-card p-5">
                    <span className="text-sm font-medium text-accent">{edu.period}</span>
                    <h4 className="text-xl font-medium mt-1">{edu.degree}</h4>
                    <p className="text-muted-foreground">{edu.institution}</p>
                    <p className="mt-2 font-semibold">{edu.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Academic Recognition */}
          <div className="space-y-10 animate-fade-in-right">
            <div>
              <h3 className="text-2xl font-semibold mb-6 flex items-center">
                <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground mr-3">
                  A
                </span>
                Academic Recognition
              </h3>
              
              <div className="relative border-l-2 border-accent pl-6 space-y-10 ml-3">
                {academicRecognition.map((recognition) => (
                  <div key={recognition.id} className="relative">
                    <div className="absolute -left-[2.35rem] w-5 h-5 rounded-full bg-background border-2 border-accent"></div>
                    <div className="glass-card p-5">
                      <span className="text-sm font-medium text-accent">{recognition.year}</span>
                      {recognition.institution && (
                        <p className="text-sm text-muted-foreground mt-0.5">{recognition.institution}</p>
                      )}
                      <h4 className="text-xl font-medium mt-1">{recognition.title}</h4>
                      {recognition.achievements.length > 0 && (
                        <ul className="mt-2 list-disc pl-5 space-y-1">
                          {recognition.achievements.map((achievement, index) => (
                            <li key={index}>{achievement}</li>
                          ))}
                        </ul>
                      )}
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
