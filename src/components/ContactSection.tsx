
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ContactSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      console.log('Saving feedback to database:', {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim()
      });

      const { data, error } = await supabase
        .from('feedback')
        .insert({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim()
        })
        .select();
      
      if (error) {
        console.error('Database error:', error);
        throw error;
      }
      
      console.log('Feedback saved successfully:', data);
      
      // Try to send email notification
      try {
        const { data: emailData, error: emailError } = await supabase.functions.invoke('send-contact-email', {
          body: {
            name: name.trim(),
            email: email.trim(),
            subject: subject.trim(),
            message: message.trim()
          }
        });
        
        if (emailError) {
          console.error('Email sending error:', emailError);
          // Don't throw here, just log - the message was still saved
        } else {
          console.log('Email sent successfully:', emailData);
        }
      } catch (emailError) {
        console.error('Email function error:', emailError);
        // Don't throw here, just log - the message was still saved
      }
      
      toast.success("Message sent successfully! I'll get back to you soon.");
      
      // Reset form
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error: any) {
      console.error('Error submitting feedback:', error);
      toast.error(`Failed to send message: ${error.message || 'Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHireMe = () => {
    // Pre-fill the form with hire me message
    setSubject('Hire Me - Project Inquiry');
    setMessage('Hi Kirk,\n\nI would like to discuss a potential project with you. Please let me know your availability for a consultation.\n\nBest regards,');
    
    // Scroll to the form
    const formElement = document.getElementById('contact-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
    
    toast.info('Form pre-filled with hire me message. Please complete your details.');
  };

  return (
    <section id="contact" className="section-padding bg-muted/30">
      <div className="container mx-auto">
        <SectionTitle 
          title="Get In Touch" 
          subtitle="Let's discuss your project and bring your ideas to life"
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-semibold mb-6">Contact Information</h3>
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="bg-accent text-white p-3 rounded-full">
                  <Mail size={24} />
                </div>
                <div>
                  <h4 className="font-medium">Email</h4>
                  <p className="text-muted-foreground">kirklarsenc@gmail.com</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="bg-accent text-white p-3 rounded-full">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-medium">Phone</h4>
                  <p className="text-muted-foreground">+63 912 345 6789</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="bg-accent text-white p-3 rounded-full">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-medium">Location</h4>
                  <p className="text-muted-foreground">Philippines</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <h4 className="font-medium mb-4">Ready to Start Your Project?</h4>
              <p className="text-muted-foreground leading-relaxed mb-4">
                I'm always interested in new opportunities and collaborations. 
                Whether you have a project in mind or just want to say hello, 
                feel free to reach out!
              </p>
              <Button 
                onClick={handleHireMe}
                className="bg-accent hover:bg-accent/90"
              >
                Hire Me
              </Button>
            </div>
          </div>
          
          <div>
            <form id="contact-form" onSubmit={handleSubmit} className="space-y-6 bg-card p-8 rounded-lg shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="text-sm font-medium">
                    Full Name *
                  </label>
                  <Input 
                    id="contact-name"
                    placeholder="Your full name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm font-medium">
                    Email Address *
                  </label>
                  <Input 
                    id="contact-email"
                    type="email" 
                    placeholder="your@email.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="contact-subject" className="text-sm font-medium">
                  Subject *
                </label>
                <Input 
                  id="contact-subject"
                  placeholder="What's this about?" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="contact-message" className="text-sm font-medium">
                  Message *
                </label>
                <Textarea 
                  id="contact-message"
                  placeholder="Tell me about your project or just say hello..." 
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required 
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Sending Message..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
