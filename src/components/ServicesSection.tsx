
import React from 'react';
import SectionTitle from './shared/SectionTitle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

interface Service {
  id: string;
  title: string;
  description: string;
  tools: string[];
  pricing?: string;
  features: string[];
}

const ServicesSection = () => {
  const services: Service[] = [
    {
      id: '1',
      title: 'Web Development',
      description: 'Custom responsive websites built with modern technologies to create engaging user experiences.',
      tools: ['HTML/CSS', 'JavaScript', 'PHP', 'Tailwind CSS'],
      pricing: 'Starting at ₱15,000',
      features: [
        'Responsive design for all devices',
        'SEO optimization',
        'Performance optimization',
        'Cross-browser compatibility',
        'Basic CMS integration'
      ]
    },
    {
      id: '2',
      title: 'UI/UX Design',
      description: 'User-centered design that combines aesthetics with functionality to create intuitive interfaces.',
      tools: ['Figma', 'Canva', 'Photoshop'],
      pricing: 'Starting at ₱10,000',
      features: [
        'Wireframing & prototyping',
        'User flow design',
        'Interface design',
        'Interactive prototypes',
        'Design system creation'
      ]
    },
    {
      id: '3',
      title: 'Branding & Identity',
      description: 'Comprehensive branding solutions to establish a strong and consistent visual identity.',
      tools: ['Photoshop', 'Canva', 'Figma'],
      pricing: 'Starting at ₱8,000',
      features: [
        'Logo design',
        'Brand guidelines',
        'Visual identity system',
        'Marketing materials',
        'Social media graphics'
      ]
    }
  ];

  return (
    <section id="services" className="section-padding bg-secondary/10">
      <div className="container mx-auto">
        <SectionTitle 
          title="Services Offered" 
          subtitle="Professional solutions tailored to your specific needs"
          centered={true}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <Card key={service.id} className="hover:shadow-lg transition-shadow border-accent/20 overflow-hidden">
              <div className="h-2 bg-accent w-full"></div>
              <CardHeader>
                <CardTitle className="text-xl">{service.title}</CardTitle>
                {service.pricing && (
                  <CardDescription className="font-medium text-accent">{service.pricing}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <p className="mb-6 text-muted-foreground">{service.description}</p>
                
                <div className="mb-6">
                  <h4 className="text-sm font-medium mb-2">Tools & Technologies</h4>
                  <div className="flex flex-wrap gap-2">
                    {service.tools.map((tool, index) => (
                      <span 
                        key={index} 
                        className="bg-secondary/50 text-sm px-2 py-1 rounded-full"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-2">What's Included</h4>
                  <ul className="space-y-2">
                    {service.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="text-accent h-4 w-4 mt-1 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-accent hover:bg-accent/80">Request Service</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to Work Together?</h3>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            I'm available for freelance projects and open to new opportunities.
            Let's create something amazing together!
          </p>
          <Button size="lg" className="bg-accent hover:bg-accent/80">
            Hire Me
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
