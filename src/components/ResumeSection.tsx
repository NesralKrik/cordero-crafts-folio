
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, MapPin, Award, Code, Database, Palette } from 'lucide-react';

const ResumeSection = () => {
  const education = [
    {
      degree: "Bachelor of Science in Information Technology",
      school: "Norzagaray College",
      period: "2021 - 2025",
      status: "Graduated June 2025",
      gwa: "4th Year - GWA: 1.42 (June 2025)",
      achievements: ["Dean's Lister", "4th Year - GWA: 1.46 (February 2025)"]
    }
  ];

  const experience = [
    {
      position: "Full Stack Developer",
      company: "Freelance",
      period: "2023 - Present",
      description: "Developing custom web applications for clients using modern technologies like React, Node.js, and PostgreSQL.",
      achievements: [
        "Built 10+ responsive web applications",
        "Improved client website performance by 40%",
        "Implemented secure authentication systems"
      ]
    },
    {
      position: "Frontend Developer Intern",
      company: "Tech Startup",
      period: "2023",
      description: "Collaborated with the development team to create user-friendly interfaces and improve user experience.",
      achievements: [
        "Developed reusable React components",
        "Optimized website loading times",
        "Contributed to mobile-responsive designs"
      ]
    }
  ];

  const skills = {
    "Frontend": ["React", "TypeScript", "Tailwind CSS", "Next.js", "Vue.js"],
    "Backend": ["Node.js", "Python", "PostgreSQL", "Supabase", "Express.js"],
    "Tools": ["Git", "Docker", "Figma", "VS Code", "Postman"],
    "Mobile": ["React Native", "Flutter", "iOS", "Android"]
  };

  return (
    <section id="resume" className="section-padding">
      <div className="container mx-auto">
        <SectionTitle 
          title="Resume" 
          subtitle="My professional journey and technical expertise"
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Education */}
          <div>
            <h3 className="text-2xl font-semibold mb-6 flex items-center">
              <Award className="mr-3 text-accent" size={24} />
              Education
            </h3>
            <div className="space-y-6">
              {education.map((edu, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-xl">{edu.degree}</CardTitle>
                    <CardDescription className="flex items-center text-base">
                      <MapPin size={16} className="mr-2" />
                      {edu.school}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-muted-foreground mb-3">
                      <CalendarDays size={16} className="mr-2" />
                      {edu.period}
                    </div>
                    <p className="font-medium text-accent mb-2">{edu.status}</p>
                    <p className="font-medium mb-2">{edu.gwa}</p>
                    <div className="space-y-1">
                      {edu.achievements.map((achievement, idx) => (
                        <Badge key={idx} variant="secondary" className="mr-2 mb-1">
                          {achievement}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div>
            <h3 className="text-2xl font-semibold mb-6 flex items-center">
              <Code className="mr-3 text-accent" size={24} />
              Experience
            </h3>
            <div className="space-y-6">
              {experience.map((exp, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-xl">{exp.position}</CardTitle>
                    <CardDescription className="flex items-center text-base">
                      <MapPin size={16} className="mr-2" />
                      {exp.company}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-muted-foreground mb-3">
                      <CalendarDays size={16} className="mr-2" />
                      {exp.period}
                    </div>
                    <p className="text-muted-foreground mb-4">{exp.description}</p>
                    <ul className="space-y-2">
                      {exp.achievements.map((achievement, idx) => (
                        <li key={idx} className="text-sm flex items-start">
                          <span className="w-1 h-1 bg-accent rounded-full mt-2 mr-3 flex-shrink-0"></span>
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-12">
          <h3 className="text-2xl font-semibold mb-6 flex items-center">
            <Database className="mr-3 text-accent" size={24} />
            Technical Skills
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(skills).map(([category, skillList]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Palette className="mr-2 text-accent" size={20} />
                    {category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {skillList.map((skill, index) => (
                      <Badge key={index} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResumeSection;
