
import React from 'react';
import { cn } from '@/lib/utils';

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  centered?: boolean;
  className?: string;
}

const SectionTitle = ({
  title,
  subtitle,
  centered = true,
  className,
}: SectionTitleProps) => {
  return (
    <div className={cn(
      'mb-10',
      centered ? 'text-center' : '',
      className
    )}>
      <h2 className="text-3xl md:text-4xl font-bold mb-2 inline-block relative">
        {title}
        <span className="block h-1 w-1/2 bg-accent mt-2 mx-auto"></span>
      </h2>
      {subtitle && (
        <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionTitle;
