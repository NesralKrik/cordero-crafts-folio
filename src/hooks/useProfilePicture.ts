
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useProfilePicture = () => {
  const [profilePicture, setProfilePicture] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const loadProfilePicture = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('photo')
        .select('photo')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile picture:', error);
        return;
      }

      if (data?.photo) {
        setProfilePicture(data.photo);
      }
    } catch (error) {
      console.error('Error loading profile picture:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfilePicture();
  }, []);

  const updateProfilePicture = (newImage: string) => {
    setProfilePicture(newImage);
  };

  return {
    profilePicture,
    isLoading,
    updateProfilePicture,
    refreshProfilePicture: loadProfilePicture
  };
};
