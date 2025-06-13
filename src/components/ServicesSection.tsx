
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Code, Smartphone, Globe, Database, Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ServicesSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [project, setProject] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const services = [
    {
      icon: <Code className="h-12 w-12 text-accent" />,
      title: "Web Development",
      description: "Custom web applications built with modern technologies and best practices."
    },
    {
      icon: <Smartphone className="h-12 w-12 text-accent" />,
      title: "Mobile Development", 
      description: "Native and cross-platform mobile applications for iOS and Android."
    },
    {
      icon: <Globe className="h-12 w-12 text-accent" />,
      title: "UI/UX Design",
      description: "User-centered design solutions that enhance user experience and engagement."
    },
    {
      icon: <Database className="h-12 w-12 text-accent" />,
      title: "Backend Development",
      description: "Scalable server-side solutions and API development for your applications."
    }
  ];

  const uploadImageToSupabase = async (file: File) => {
    try {
      const filename = `service-${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      
      const { data, error } = await supabase.storage
        .from('profile-pictures')
        .upload(filename, file);
      
      if (error) throw error;
      
      const { data: publicUrlData } = supabase.storage
        .from('profile-pictures')
        .getPublicUrl(data.path);
        
      return publicUrlData.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim() || !project.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      let imageUrl = null;
      
      // Upload image if selected
      if (selectedImage) {
        console.log('Uploading image:', selectedImage.name);
        imageUrl = await uploadImageToSupabase(selectedImage);
        console.log('Image uploaded successfully:', imageUrl);
      }
      
      console.log('Saving service request to database:', {
        name: name.trim(),
        email: email.trim(),
        project: project.trim(),
        image: imageUrl
      });

      const { data, error } = await supabase
        .from('service')
        .insert({
          name: name.trim(),
          email: email.trim(),
          project: project.trim(),
          image: imageUrl
        })
        .select();
      
      if (error) {
        console.error('Database error:', error);
        throw error;
      }
      
      console.log('Service request saved successfully:', data);
      toast.success("Service request submitted successfully! I'll get back to you soon.");
      
      // Reset form
      setName('');
      setEmail('');
      setProject('');
      setSelectedImage(null);
    } catch (error: any) {
      console.error('Error submitting service request:', error);
      toast.error(`Failed to submit request: ${error.message || 'Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="services" className="section-padding bg-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <SectionTitle 
            title="Services Offered" 
            subtitle=""
          />
          <p className="text-center text-lg text-muted-foreground mt-4">
            Professional solutions tailored to your specific needs
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {services.map((service, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow duration-300">
              <CardHeader>
                <div className="mx-auto mb-4">
                  {service.icon}
                </div>
                <CardTitle className="mb-2">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {service.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="lg" className="px-8 py-6 text-lg">
                Request a Service
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Request a Service</DialogTitle>
                <DialogDescription>
                  Tell me about your project and I'll get back to you with a proposal.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="service-name" className="text-sm font-medium">
                    Full Name *
                  </label>
                  <Input 
                    id="service-name"
                    placeholder="Your full name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="service-email" className="text-sm font-medium">
                    Email Address *
                  </label>
                  <Input 
                    id="service-email"
                    type="email" 
                    placeholder="your@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="service-project" className="text-sm font-medium">
                    Project Description *
                  </label>
                  <Textarea 
                    id="service-project"
                    placeholder="Describe your project requirements..." 
                    rows={4}
                    value={project}
                    onChange={(e) => setProject(e.target.value)}
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="service-image" className="text-sm font-medium">
                    Project Image (Optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="service-image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-white hover:file:bg-accent/90"
                    />
                    <Upload className="h-4 w-4 text-muted-foreground" />
                  </div>
                  {selectedImage && (
                    <p className="text-xs text-muted-foreground">
                      Selected: {selectedImage.name}
                    </p>
                  )}
                </div>
                
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting Request..." : "Submit Request"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
