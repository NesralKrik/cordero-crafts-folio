
import React, { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import ServicesSection from '@/components/ServicesSection';
import ProjectsSection from '@/components/ProjectsSection';
import ResumeSection from '@/components/ResumeSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';
import LoadingScreen from '@/components/shared/LoadingScreen';

const Index = () => {
  const { isLoading, user } = useAuth();

  useEffect(() => {
    // Set document title
    document.title = "Kirk Larsen I. Cordero | UI/UX Designer & Software Developer";
    
    // Add meta tags for SEO
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Portfolio of Kirk Larsen I. Cordero, a UI/UX Designer and Web Developer specializing in creating beautiful digital experiences.");
    }
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    // This should not happen as RequireAuth should redirect to login page
    return null;
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <ProjectsSection />
      <ResumeSection />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
