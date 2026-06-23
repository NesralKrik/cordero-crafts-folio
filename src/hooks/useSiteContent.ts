import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { callEditFn } from '@/lib/editClient';

export type SiteContentMap = Record<string, string>;

// No hardcoded content — all text is sourced from Supabase `site_content`.
// Keys default to empty strings so the published site never shows stale fallbacks.
const DEFAULTS: SiteContentMap = {
  hero_tagline: '',
  about_paragraph_1: '',
  about_paragraph_2: '',
  experience_role: '',
  experience_company: '',
  experience_bullets: '',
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
    await callEditFn('update_site_content', { key, value });
    notify({ ...(cache ?? DEFAULTS), [key]: value });
  }, []);

  return { content, updateContent };
};
