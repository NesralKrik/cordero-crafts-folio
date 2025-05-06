
import React, { useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

const MusicPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { isMusicPlaying, setIsMusicPlaying } = useTheme();

  useEffect(() => {
    // Initialize audio element
    if (!audioRef.current) {
      audioRef.current = new Audio('/background-music.mp3');
      audioRef.current.loop = true;
      audioRef.current.volume = 0.4;
    }

    // Handle play/pause
    if (isMusicPlaying) {
      const playPromise = audioRef.current.play();
      // Handle promise to avoid DOMException
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error('Audio playback error:', error);
          setIsMusicPlaying(false);
        });
      }
    } else if (audioRef.current) {
      audioRef.current.pause();
    }

    // Cleanup on component unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [isMusicPlaying, setIsMusicPlaying]);

  const toggleMusic = () => {
    setIsMusicPlaying(!isMusicPlaying);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleMusic}
      aria-label={isMusicPlaying ? 'Mute music' : 'Play music'}
      className="rounded-full"
    >
      {isMusicPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}
    </Button>
  );
};

export default MusicPlayer;
