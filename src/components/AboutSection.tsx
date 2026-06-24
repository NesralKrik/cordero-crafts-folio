import React from 'react';
import SectionTitle from './shared/SectionTitle';
import EditableText from './shared/EditableText';

const AboutSection = () => {
  return (
    <section id="about" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <SectionTitle title="About Me" />

        <div className="grid md:grid-cols-1 gap-12 items-center max-w-4xl mx-auto">
          <div className="glass-card p-6 md:p-8 space-y-6 text-justify">
            <EditableText contentKey="about_paragraph_1" as="p" className="text-lg" rows={6} />
            <EditableText contentKey="about_paragraph_2" as="p" className="text-lg" rows={5} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
