import React from 'react';
import SectionTitle from './shared/SectionTitle';
import EditableText from './shared/EditableText';
import { Briefcase } from 'lucide-react';

const ExperienceSection = () => {
  return (
    <section id="experience" className="py-20">
      <div className="container mx-auto px-4">
        <SectionTitle title="Professional Experience" />

        <div className="max-w-4xl mx-auto">
          <div className="relative border-l-2 border-accent pl-6 ml-3">
            <div className="absolute -left-[0.7rem] top-0 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
              <Briefcase className="h-3 w-3 text-accent-foreground" />
            </div>

            <div className="glass-card p-6 space-y-3">
              <EditableText
                contentKey="experience_role"
                as="h3"
                multiline={false}
                className="text-xl md:text-2xl font-semibold text-accent"
              />
              <EditableText
                contentKey="experience_company"
                as="p"
                multiline={false}
                className="text-muted-foreground font-medium"
              />
              <EditableText
                contentKey="experience_bullets"
                as="div"
                rows={8}
                className="text-base leading-relaxed mt-2"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
