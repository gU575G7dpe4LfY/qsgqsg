import React, { useEffect, useRef } from 'react';
import { VideoBackground } from './components/VideoBackground';
import { MatrixText } from './components/MatrixText';
import { EntryScreen } from './components/EntryScreen';

function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const [showEntry, setShowEntry] = React.useState(true);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  useEffect(() => {
    // Activation immédiate du son
    const enableAudio = async () => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const audioContext = new AudioContext();
          if (audioContext.state === 'suspended') {
            await audioContext.resume();
          }
        }
        
        // Simulation d'interaction pour débloquer l'autoplay avec son
        const event = new MouseEvent('click', {
          view: window,
          bubbles: true,
          cancelable: true,
        });
        document.body.dispatchEvent(event);
        
      } catch (error) {
        console.log('Audio setup:', error);
      }
    };

    enableAudio();
    const timeoutId = setTimeout(enableAudio, 100);

    return () => {
      clearTimeout(timeoutId);
    };
  }, []);

  const handleEnter = () => {
    setIsTransitioning(true);
    // Transition Matrix stylée
    setTimeout(() => {
      setShowEntry(false);
      setIsTransitioning(false);
    }, 1200);
  };

  // Votre vidéo personnalisée
  const videoUrl = "/Matrix 4K Edit I Memory Reboot.mp4";

  if (showEntry) {
    return (
      <>
        <EntryScreen onEnter={handleEnter} />
        {/* Transition overlay Matrix */}
        <div className={`
          fixed inset-0 z-40 pointer-events-none
          transition-all duration-1200 ease-out
          ${isTransitioning 
            ? 'bg-gradient-to-b from-green-400/20 via-black to-green-400/20 opacity-0 scale-110' 
            : 'bg-black opacity-100 scale-100'}
        `} />
      </>
    );
  }

  return (
    <div 
      ref={appRef}
      className={`
        min-h-screen bg-black overflow-hidden relative antialiased professional-shadow gpu-accelerated
        transition-all duration-1200 ease-out
        ${isTransitioning ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}
      `}
    >
      <VideoBackground videoUrl={videoUrl} />
      
      {/* Overlay professionnel pour améliorer le contraste */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/30 via-transparent to-black/40 pointer-events-none z-5 gpu-accelerated" />
      
      <div className="absolute inset-0 flex items-center justify-center z-10 p-4 gpu-accelerated">
        <MatrixText />
      </div>
      
      {/* Indicateur discret de qualité professionnelle */}
      <div className="absolute bottom-4 left-4 z-20 opacity-70 hover:opacity-100 transition-all duration-500 gpu-accelerated">
        <div className="text-green-400 text-xs font-mono tracking-wider animate-matrix-pulse">
          matrix site v0.3 beta
        </div>
      </div>
    </div>
  );
}

export default App;