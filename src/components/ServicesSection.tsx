
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code, Palette, Globe, Smartphone, Database, Users } from 'lucide-react';

const ServicesSection = () => {
  const services = [
    {
      icon: Code,
      title: "Web Development",
      description: "Custom web applications built with modern technologies like React, Node.js, and TypeScript for optimal performance and user experience."
    },
    {
      icon: Palette,
      title: "UI/UX Design",
      description: "User-centered design solutions that combine aesthetic appeal with functional usability to create engaging digital experiences."
    },
    {
      icon: Globe,
      title: "Frontend Development",
      description: "Responsive and interactive user interfaces using cutting-edge frameworks and libraries to bring designs to life."
    },
    {
      icon: Smartphone,
      title: "Mobile Development",
      description: "Cross-platform mobile applications using React Native and Flutter for seamless experiences across iOS and Android devices."
    },
    {
      icon: Database,
      title: "Backend Development",
      description: "Robust server-side solutions with secure APIs, database design, and cloud integration for scalable applications."
    },
    {
      icon: Users,
      title: "Consulting",
      description: "Technical consulting and project planning to help you make informed decisions about your digital transformation journey."
    }
  ];

  return (
    <section id="services" className="section-padding bg-muted/30">
      <div className="container mx-auto">
        <SectionTitle 
          title="Services Offered" 
          subtitle="Professional solutions tailored to your specific needs"
        />
        
        {/* Centered subtitle text */}
        <div className="text-center mb-12">
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional solutions tailored to your specific needs
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center mb-4">
                  <service.icon className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-xl">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {service.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
