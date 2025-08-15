import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';

interface VideoBackgroundProps {
  videoUrl: string;
}

export const VideoBackground: React.FC<VideoBackgroundProps> = ({ videoUrl }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // Commencer avec le son activé
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Fonction pour forcer la lecture avec son
  const forcePlayWithSound = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return false;

    try {
      // Configuration pour tous les navigateurs
      video.muted = false;
      video.volume = 0.8;
      video.setAttribute('autoplay', 'true');
      video.setAttribute('playsinline', 'true');
      video.setAttribute('webkit-playsinline', 'true');
      
      await video.play();
      setIsPlaying(true);
      setIsMuted(false);
      return true;
    } catch (error) {
      
      // Fallback en muet si échec
      try {
        video.muted = true;
        await video.play();
        setIsPlaying(true);
        setIsMuted(true);
        return true;
      } catch (mutedError) {
        setHasError(true);
        return false;
      }
    }
  }, []);

  // Activation immédiate du contexte audio
  const enableAudioContext = useCallback(() => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const audioContext = new AudioContext();
        if (audioContext.state === 'suspended') {
          audioContext.resume().then(() => {
            forcePlayWithSound();
          });
        } else {
          forcePlayWithSound();
        }
      }
    } catch (error) {
      forcePlayWithSound();
    }
  }, [forcePlayWithSound]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Configuration optimale
    video.preload = 'auto';
    video.playsInline = true;
    video.loop = true;
    video.controls = false;
    video.disablePictureInPicture = true;
    video.muted = false; // Commencer avec le son
    video.volume = 0.8;
    
    // Attributs pour forcer l'autoplay avec son
    video.setAttribute('autoplay', 'true');
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    const handleCanPlay = () => {
      setIsLoaded(true);
      enableAudioContext();
    };

    const handleLoadedData = () => {
      if (!isLoaded) {
        setIsLoaded(true);
        enableAudioContext();
      }
    };

    const handleError = (e: Event) => {
      setHasError(true);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleVolumeChange = () => setIsMuted(video.muted);

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('error', handleError);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('volumechange', handleVolumeChange);

    // Tentative immédiate si prêt
    if (video.readyState >= 3) {
      enableAudioContext();
    }

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('error', handleError);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('volumechange', handleVolumeChange);
    };
  }, [enableAudioContext, isLoaded]);

  // Activation sur interaction utilisateur (fallback)
  useEffect(() => {
    const handleUserInteraction = () => {
      enableAudioContext();
    };

    const interactionEvents = ['click', 'touchstart', 'keydown'];
    interactionEvents.forEach(event => {
      document.addEventListener(event, handleUserInteraction, { once: true });
    });

    return () => {
      interactionEvents.forEach(event => {
        document.removeEventListener(event, handleUserInteraction);
      });
    };
  }, [enableAudioContext]);

  const togglePlayPause = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (isPlaying) {
        video.pause();
      } else {
        await video.play();
      }
    } catch (error) {
      console.error('Erreur toggle play/pause:', error);
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    if (!video.muted) {
      video.volume = 0.8;
    }
  }, []);

  if (hasError) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.8)_100%)]" />
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-green-900/20 via-black to-green-900/10 animate-pulse" />
          <div className="absolute top-1/4 left-1/4 w-1/2 h-1/2 bg-green-400/5 rounded-full blur-3xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <>
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        loop
        autoPlay
        playsInline
        controls={false}
        preload="auto"
        disablePictureInPicture
        style={{ 
          filter: 'brightness(0.7) contrast(1.1) saturate(0.9)',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden'
        }}
        webkit-playsinline="true"
        x5-playsinline="true"
        x5-video-player-type="h5"
        x5-video-player-fullscreen="true"
      >
        <source src={videoUrl} type="video/mp4" />
        Votre navigateur ne supporte pas la lecture vidéo.
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_30%,_rgba(0,0,0,0.6)_100%)] pointer-events-none" />

      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-black" />
      )}

      {isLoaded && (
        <div className="absolute bottom-6 right-6 flex gap-3 z-30">
          <button
            onClick={togglePlayPause}
            className="bg-black/60 hover:bg-black/80 text-white p-3 rounded-full 
                       backdrop-blur-sm transition-all duration-300 
                       hover:scale-110 active:scale-95
                       border border-green-400/30 hover:border-green-400/60
                       shadow-lg hover:shadow-xl hover:shadow-green-400/20"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </button>
          
          <button
            onClick={toggleMute}
            className="bg-black/60 hover:bg-black/80 text-white p-3 rounded-full 
                       backdrop-blur-sm transition-all duration-300 
                       hover:scale-110 active:scale-95
                       border border-green-400/30 hover:border-green-400/60
                       shadow-lg hover:shadow-xl hover:shadow-green-400/20"
            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
        </div>
      )}
    </>
  );
};