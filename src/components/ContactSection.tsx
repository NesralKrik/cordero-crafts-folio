
import React, { useState } from 'react';
import SectionTitle from './shared/SectionTitle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Mail, Phone, Facebook } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const ContactSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!fullName.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('feedback')
        .insert({
          name: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim()
        });
      
      if (error) throw error;
      
      // Send email notification
      try {
        const { error: emailError } = await supabase.functions.invoke('send-contact-email', {
          body: {
            type: 'contact',
            name: fullName.trim(),
            email: email.trim(),
            subject: subject.trim(),
            message: message.trim()
          }
        });
        if (emailError) throw emailError;
        console.log("Email notification sent successfully");
        toast.success("Message sent successfully! I'll get back to you soon.");
      } catch (emailError) {
        console.error("Error sending email notification:", emailError);
        toast.error("Your message was saved, but an email couldn't be sent. I'll still get back to you.");
      }
      
      // Reset form fields
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-padding bg-secondary/30">
      <div className="container mx-auto">
        <SectionTitle 
          title="Let's Talk" 
          subtitle="Looking for a talented developer? Want to discuss a project idea? Send me a message and I'll get back to you as soon as possible."
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-12">
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4 flex items-center space-x-3">
                  <div className="bg-accent/10 p-3 rounded-full">
                    <Mail className="text-accent h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">Email</h4>
                    <a 
                      href="mailto:kirklarsenc@gmail.com" 
                      className="text-sm text-accent hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      kirklarsenc@gmail.com
                    </a>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 flex items-center space-x-3">
                  <div className="bg-accent/10 p-3 rounded-full">
                    <Phone className="text-accent h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">Phone</h4>
                    <a 
                      href="tel:+6309454262509" 
                      className="text-sm text-accent hover:underline"
                    >
                      09454262509
                    </a>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 flex items-center space-x-3">
                  <div className="bg-accent/10 p-3 rounded-full">
                    <MessageSquare className="text-accent h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">Messenger</h4>
                    <a 
                      href="https://m.me/kirklarsen.cordero.12" 
                      className="text-sm text-accent hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      @kirklarsen.cordero.12
                    </a>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 flex items-center space-x-3">
                  <div className="bg-accent/10 p-3 rounded-full">
                    <Facebook className="text-accent h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium">Facebook</h4>
                    <a 
                      href="https://www.facebook.com/share/195aC9fhjC/" 
                      className="text-sm text-accent hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Kirk Larsen Cordero
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="space-y-4 bg-card p-6 rounded-lg shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="fullName" className="text-sm font-medium">
                    Full Name *
                  </label>
                  <Input 
                    id="fullName" 
                    placeholder="Nesral" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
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
                    placeholder="nesral@gmail.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="subject" className="text-sm font-medium">
                  Subject *
                </label>
                <Input 
                  id="subject" 
                  placeholder="What is this regarding?" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium">
                  Message *
                </label>
                <Textarea 
                  id="message" 
                  placeholder="Tell me about your project, questions, or feedback..." 
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required 
                />
              </div>
              
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
