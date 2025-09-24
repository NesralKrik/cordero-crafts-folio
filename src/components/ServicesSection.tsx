import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Code, Palette, Monitor, Upload, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ServicesSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const services = [
    {
      icon: <Code className="h-8 w-8" />,
      title: "Web Development",
      description: "Custom websites and web applications built with modern technologies and best practices."
    },
    {
      icon: <Monitor className="h-8 w-8" />,
      title: "Software Development", 
      description: "Full-Stack Development and Cross-Platform Solutions for diverse business needs."
    },
    {
      icon: <Palette className="h-8 w-8" />,
      title: "UI/UX Design",
      description: "User-centered design solutions that create engaging and intuitive digital experiences."
    }
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error } = await supabase.storage
      .from('service-attachments')
      .upload(filePath, file);

    if (error) {
      console.error('Error uploading file:', error);
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('service-attachments')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim() || !projectDetails.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      let imageUrl = null;
      
      // Upload file if selected
      if (selectedFile) {
        imageUrl = await uploadFile(selectedFile);
        if (!imageUrl) {
          toast.error("Failed to upload attachment. Please try again.");
          setIsSubmitting(false);
          return;
        }
      }
      
      // Save to database
      const { error } = await supabase
        .from('service')
        .insert({
          name: name.trim(),
          email: email.trim(),
          project: projectDetails.trim(),
          image: imageUrl
        });
      
      if (error) throw error;
      
      toast.success("Service request submitted successfully! I'll get back to you soon.");
      
      // Send email notification
      try {
        await supabase.functions.invoke('send-contact-email', {
          body: {
            type: 'service',
            name: name.trim(),
            email: email.trim(),
            projectDetails: projectDetails.trim(),
            attachmentUrl: imageUrl
          }
        });
        console.log("Email notification sent successfully");
      } catch (emailError) {
        console.error("Error sending email notification:", emailError);
        // Don't show error to user since main form submission was successful
      }
      
      // Reset form
      setName('');
      setEmail('');
      setProjectDetails('');
      setSelectedFile(null);
    } catch (error: any) {
      console.error('Error submitting service request:', error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="services" className="section-padding">
      <div className="container mx-auto">
        <div className="text-center">
          <SectionTitle 
            title="Services Offered" 
            subtitle="Professional solutions tailored to your specific needs"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => (
            <Card key={index} className="glass-card hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-8 text-center">
                <div className="text-accent mb-6 flex justify-center group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-semibold mb-4">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{service.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold mb-4">Request Service</h3>
            <p className="text-muted-foreground">
              Ready to start your project? Fill out the form below and I'll get back to you within 24 hours.
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-lg shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Full Name *
                </label>
                <Input 
                  id="name"
                  placeholder="John Smith" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email Address *
                </label>
                <Input 
                  id="email"
                  type="email" 
                  placeholder="smith@gmaii.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="project" className="text-sm font-medium">
                Project Details *
              </label>
              <Textarea 
                id="project"
                placeholder="Describe your project requirements, timeline, and budget..." 
                rows={5}
                value={projectDetails}
                onChange={(e) => setProjectDetails(e.target.value)}
                required 
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="attachment" className="text-sm font-medium">
                Attachment (Optional)
              </label>
              <div className="flex items-center gap-4">
                <Input
                  id="attachment"
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('attachment')?.click()}
                  className="flex items-center gap-2"
                >
                  <Upload size={16} />
                  Choose File
                </Button>
                {selectedFile && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{selectedFile.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={removeFile}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Supported formats: PDF, DOC, DOCX, TXT, JPG, JPEG, PNG, GIF (Max 10MB)
              </p>
            </div>
            
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Submitting Request..." : "Submit Request"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
