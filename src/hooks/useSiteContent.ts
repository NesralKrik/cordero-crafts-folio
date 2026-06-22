import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type SiteContentMap = Record<string, string>;

const DEFAULTS: SiteContentMap = {
  hero_tagline:
    'As a passionate Computer Science graduate, I create seamless digital experiences, blending intuitive design with robust back-end solutions. My work is driven by technical excellence and creative problem-solving, ensuring every project is efficient and impactful.',
  about_paragraph_1:
    "I am a passionate and resourceful Computer Science graduate with hands-on experience in system development, UI/UX design, and database integration. I've worked with modern tools such as Supabase, Figma, and Canva to craft user-centric and efficient digital solutions. I apply structured SDLC practices, develop clear process flowcharts, and utilize Microsoft Office Suite and Power BI for effective data presentation and project documentation. With a solid foundation in HTML, CSS, JavaScript, and SQL, I understand the technical aspects of development and design.",
  about_paragraph_2:
    "This portfolio serves as a showcase of my work, reflecting my skills, growth, and the projects I've passionately worked on. I am eager to bring my creativity, problem-solving abilities, and enthusiasm into a dynamic professional setting, where I can continue to learn, contribute, and grow alongside innovative teams.",
  experience_role: 'ANALYST (L1 → L2 TRANSITION)',
  experience_company: 'HCLTech | Nov 2025 – Present',
  experience_bullets: `• Analyzed Service Desk ticket data to monitor and report SLA compliance on weekly, monthly, and annual periods using ServiceNow.
• Generated and consolidated operational reports and presentations, transforming ServiceNow data into monthly and annual business reports for stakeholders.
• Evaluated service performance against established targets, providing insights on SLA pass/fail rates and ticket volume trends.
• Prepared and distributed daily operational reports, including ad hoc updates and Service Desk productivity metrics, to support informed decision-making.
• Utilized ServiceNow for ticket tracking, data extraction, analysis, and reporting to improve visibility into Service Desk operations and performance.`,
};

// Module-level cache so all components share the same fetched content.
let cache: SiteContentMap | null = null;
const listeners = new Set<(c: SiteContentMap) => void>();

const notify = (c: SiteContentMap) => {
  cache = c;
  listeners.forEach((l) => l(c));
};

const fetchAll = async (): Promise<SiteContentMap> => {
  const { data, error } = await supabase.from('site_content').select('content_key, content_value');
  if (error) {
    console.error('Error loading site content:', error);
    return { ...DEFAULTS };
  }
  const map: SiteContentMap = { ...DEFAULTS };
  (data || []).forEach((row: any) => {
    map[row.content_key] = row.content_value ?? '';
  });
  return map;
};

export const useSiteContent = () => {
  const [content, setContent] = useState<SiteContentMap>(cache ?? DEFAULTS);

  useEffect(() => {
    const listener = (c: SiteContentMap) => setContent(c);
    listeners.add(listener);
    if (!cache) {
      fetchAll().then(notify);
    }
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const updateContent = useCallback(async (key: string, value: string) => {
    const { error } = await supabase
      .from('site_content')
      .upsert({ content_key: key, content_value: value }, { onConflict: 'content_key' });
    if (error) throw error;
    notify({ ...(cache ?? DEFAULTS), [key]: value });
  }, []);

  return { content, updateContent };
};
