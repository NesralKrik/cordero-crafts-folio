
import React, { useRef, useState } from 'react';
import { Play, Pause, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

const MusicPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { setIsMusicPlaying } = useTheme();

  // Example song - replace with your actual music file
  const songUrl = "https://www.bensound.com/bensound-music/bensound-memories.mp3";
  
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      const newPlayingState = !isPlaying;
      setIsPlaying(newPlayingState);
      // Still track if music is playing but don't change theme
      setIsMusicPlaying(newPlayingState);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <audio ref={audioRef} src={songUrl} loop />
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause music" : "Play music"}
        className={`relative ${isPlaying ? 'animate-pulse' : ''}`}
      >
        <Music size={16} className={isPlaying ? 'text-purple-500' : 'text-muted-foreground'} />
        {isPlaying ? 
          <Pause size={16} className="absolute text-purple-500" /> : 
          <Play size={16} className="absolute" />
        }
      </Button>
      <span className="text-xs text-muted-foreground">
        {isPlaying ? "Playing" : "Music"}
      </span>
    </div>
  );
};

export default MusicPlayer;
