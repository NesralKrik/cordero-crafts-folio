
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Upload } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface Service {
  id: string;
  title: string;
  description: string;
  tools: string[];
  pricing?: string;
  features: string[];
}

const ServicesSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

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

  const uploadFileToSupabase = async (file: File) => {
    try {
      const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      const { data, error } = await supabase.storage
        .from('service-attachments')
        .upload(filename, file);
      
      if (error) throw error;
      
      const { data: publicUrlData } = supabase.storage
        .from('service-attachments')
        .getPublicUrl(data.path);
        
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  };

  const handleHireSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      let imageUrl = null;
      
      if (file) {
        imageUrl = await uploadFileToSupabase(file);
      }
      
      const { error } = await supabase
        .from('service')
        .insert({
          name: name.trim(),
          email: email.trim(),
          project: message.trim(),
          image: imageUrl
        });
      
      if (error) throw error;
      
      toast.success("Your request has been received! I'll get back to you soon.");
      setName('');
      setEmail('');
      setMessage('');
      setFile(null);
      setDialogOpen(false);
    } catch (error: any) {
      console.error('Error submitting request:', error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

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
                        className="bg-secondary/50 text-foreground text-sm px-2 py-1 rounded-full"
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
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-accent hover:bg-accent/80">Request Service</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                      <DialogTitle>Submit Your Project Requirements</DialogTitle>
                      <DialogDescription>
                        Fill out this form with your project details, and I'll get back to you soon.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleHireSubmit} className="space-y-4 mt-4">
                      <div className="grid grid-cols-1 gap-4">
                        <div className="space-y-2">
                          <label htmlFor="name" className="text-sm font-medium">Name *</label>
                          <Input 
                            id="name" 
                            placeholder="Your name" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label htmlFor="email" className="text-sm font-medium">Email *</label>
                          <Input 
                            id="email" 
                            type="email" 
                            placeholder="your.email@example.com" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label htmlFor="message" className="text-sm font-medium">Project Details *</label>
                          <Textarea 
                            id="message" 
                            placeholder="Describe your project requirements" 
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            required
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label htmlFor="file" className="text-sm font-medium">Attachment (optional)</label>
                          <div className="flex items-center justify-center w-full">
                            <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-secondary/20 hover:bg-secondary/30 border-accent/20">
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Upload className="w-8 h-8 mb-3 text-accent" />
                                <p className="mb-2 text-sm text-center">
                                  <span className="font-medium">Click to upload</span> or drag and drop
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {file ? file.name : "PDF, PNG, JPG or DOCX (MAX. 10MB)"}
                                </p>
                              </div>
                              <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                accept=".pdf,.png,.jpg,.jpeg,.docx"
                                onChange={handleFileChange}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex justify-end">
                        <Button type="submit" disabled={isSubmitting} className="bg-accent hover:bg-accent/80">
                          {isSubmitting ? "Submitting..." : "Submit Request"}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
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
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-accent hover:bg-accent/80">
                Hire Me
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
