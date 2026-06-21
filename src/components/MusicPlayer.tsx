
import React, { useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

// Module-level singleton so multiple <MusicPlayer /> instances
// (e.g. desktop + mobile navbar) share ONE audio element and never echo.
let sharedAudio: HTMLAudioElement | null = null;

const getAudio = (): HTMLAudioElement => {
  if (!sharedAudio) {
    sharedAudio = new Audio('/background-music.mp3');
    sharedAudio.loop = true;
    sharedAudio.volume = 0.4;
  }
  return sharedAudio;
};

const MusicPlayer = () => {
  const { isMusicPlaying, setIsMusicPlaying } = useTheme();

  useEffect(() => {
    const audio = getAudio();

    const handleError = () => {
      console.warn('Background music file not found - music player will be disabled');
      setIsMusicPlaying(false);
    };
    audio.addEventListener('error', handleError);

    if (isMusicPlaying) {
      if (audio.paused) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch((error) => {
            console.warn('Audio playback not available:', error.message);
            setIsMusicPlaying(false);
          });
        }
      }
    } else {
      if (!audio.paused) {
        audio.pause();
      }
    }

    return () => {
      audio.removeEventListener('error', handleError);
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
