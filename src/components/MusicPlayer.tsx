
import React, { useRef, useState } from 'react';
import { Play, Pause, Music, SkipForward, SkipBack } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

const MusicPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const { setIsMusicPlaying } = useTheme();

  // Music playlist
  const musicTracks = [
    {
      title: "Memories",
      artist: "Bensound",
      url: "https://www.bensound.com/bensound-music/bensound-memories.mp3"
    },
    {
      title: "Once Again",
      artist: "Bensound",
      url: "https://www.bensound.com/bensound-music/bensound-onceagain.mp3"
    },
    {
      title: "The Lounge",
      artist: "Bensound",
      url: "https://www.bensound.com/bensound-music/bensound-thelounge.mp3"
    },
    {
      title: "Creative Minds",
      artist: "Bensound",
      url: "https://www.bensound.com/bensound-music/bensound-creativeminds.mp3"
    },
    {
      title: "Acoustic Breeze",
      artist: "Bensound",
      url: "https://www.bensound.com/bensound-music/bensound-acousticbreeze.mp3"
    }
  ];
  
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

  const previousTrack = () => {
    const newIndex = currentTrackIndex === 0 ? 
      musicTracks.length - 1 : currentTrackIndex - 1;
    setCurrentTrackIndex(newIndex);
    
    // If music is currently playing, load and play the new track
    if (isPlaying && audioRef.current) {
      audioRef.current.src = musicTracks[newIndex].url;
      audioRef.current.load();
      audioRef.current.play();
    }
  };

  const nextTrack = () => {
    const newIndex = (currentTrackIndex + 1) % musicTracks.length;
    setCurrentTrackIndex(newIndex);
    
    // If music is currently playing, load and play the new track
    if (isPlaying && audioRef.current) {
      audioRef.current.src = musicTracks[newIndex].url;
      audioRef.current.load();
      audioRef.current.play();
    }
  };

  return (
    <div className="flex items-center gap-3">
      <audio 
        ref={audioRef} 
        src={musicTracks[currentTrackIndex].url} 
        loop={false} 
        onEnded={nextTrack} 
      />

      <Button 
        variant="ghost" 
        size="icon" 
        onClick={previousTrack}
        aria-label="Previous track"
        className="hidden sm:flex"
      >
        <SkipBack size={14} />
      </Button>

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

      <Button 
        variant="ghost" 
        size="icon" 
        onClick={nextTrack}
        aria-label="Next track"
        className="hidden sm:flex"
      >
        <SkipForward size={14} />
      </Button>
      
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">
          {isPlaying ? "Playing" : "Music"}
        </span>
        <span className="text-xs text-accent hidden md:inline-block">
          {musicTracks[currentTrackIndex].title}
        </span>
      </div>
    </div>
  );
};

export default MusicPlayer;
