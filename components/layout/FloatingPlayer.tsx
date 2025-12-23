
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MusicTrack } from '../../types';
import { Play, Pause, Heart, ChevronDown } from 'lucide-react';

interface FloatingPlayerProps {
  track: MusicTrack;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onMinimizeChange: (isMinimized: boolean) => void;
  isLoggedIn: boolean;
  onLoginRequired: () => void;
}

const WIDGET_SIZE = 64;
const WIDGET_SNAP_MARGIN = 16;

const FloatingPlayer: React.FC<FloatingPlayerProps> = ({ track, isPlaying, onTogglePlay, isFavorite, onToggleFavorite, onMinimizeChange, isLoggedIn, onLoginRequired }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState({ x: window.innerWidth - WIDGET_SIZE - WIDGET_SNAP_MARGIN, y: window.innerHeight - 250 });
  const [isDragging, setIsDragging] = useState(false);

  const widgetRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0, initialX: 0, initialY: 0 });
  const autoMinimizeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onMinimizeChange(isMinimized);
  }, [isMinimized, onMinimizeChange]);

  const resetAutoMinimizeTimer = useCallback(() => {
    if (autoMinimizeTimerRef.current) {
      clearTimeout(autoMinimizeTimerRef.current);
    }
    autoMinimizeTimerRef.current = window.setTimeout(() => {
      setIsMinimized(true);
    }, 5000);
  }, []);

  useEffect(() => {
    if (!isMinimized && isPlaying) {
      resetAutoMinimizeTimer();
    } else if (autoMinimizeTimerRef.current) {
      clearTimeout(autoMinimizeTimerRef.current);
    }

    return () => {
      if (autoMinimizeTimerRef.current) {
        clearTimeout(autoMinimizeTimerRef.current);
      }
    };
  }, [isMinimized, isPlaying, resetAutoMinimizeTimer]);

  const handleFavoriteClick = () => {
      if (isLoggedIn) {
          onToggleFavorite();
      } else {
          onLoginRequired();
      }
  };

  const handleInteraction = (action: () => void) => {
    return () => {
      action();
      resetAutoMinimizeTimer();
    };
  };

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    const dx = clientX - dragStartRef.current.x;
    const dy = clientY - dragStartRef.current.y;
    let newX = dragStartRef.current.initialX + dx;
    let newY = dragStartRef.current.initialY + dy;

    // Clamp within viewport
    newX = Math.max(WIDGET_SNAP_MARGIN, Math.min(newX, window.innerWidth - WIDGET_SIZE - WIDGET_SNAP_MARGIN));
    newY = Math.max(WIDGET_SNAP_MARGIN, Math.min(newY, window.innerHeight - WIDGET_SIZE - WIDGET_SNAP_MARGIN));
    
    setPosition({ x: newX, y: newY });
  }, [isDragging]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    const screenWidth = window.innerWidth;
    const finalX = position.x + WIDGET_SIZE / 2 < screenWidth / 2
      ? WIDGET_SNAP_MARGIN
      : screenWidth - WIDGET_SIZE - WIDGET_SNAP_MARGIN;
    
    setPosition(pos => ({ x: finalX, y: pos.y }));
    
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    window.removeEventListener('touchmove', handleTouchMove);
    window.removeEventListener('touchend', handleTouchEnd);
  }, [position.x]);

  const handleMouseMove = useCallback((e: MouseEvent) => handleDragMove(e.clientX, e.clientY), [handleDragMove]);
  const handleMouseUp = useCallback(() => handleDragEnd(), [handleDragEnd]);
  const handleTouchMove = useCallback((e: TouchEvent) => handleDragMove(e.touches[0].clientX, e.touches[0].clientY), [handleDragMove]);
  const handleTouchEnd = useCallback(() => handleDragEnd(), [handleDragEnd]);

  const handleDragStart = (clientX: number, clientY: number) => {
    if (isMinimized) {
        setIsDragging(true);
        dragStartRef.current = {
            x: clientX,
            y: clientY,
            initialX: position.x,
            initialY: position.y
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        window.addEventListener('touchmove', handleTouchMove);
        window.addEventListener('touchend', handleTouchEnd);
    }
  };

  if (isMinimized) {
    return (
      <div
        ref={widgetRef}
        className={`fixed z-50 w-16 h-16 rounded-full shadow-2xl cursor-pointer bg-gray-800 flex items-center justify-center transition-all duration-300 ease-out ${isDragging ? 'scale-110' : 'scale-100'}`}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        }}
        onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
        onTouchStart={(e) => handleDragStart(e.touches[0].clientX, e.touches[0].clientY)}
        onClick={() => !isDragging && setIsMinimized(false)}
      >
        <img
          src={track.cover}
          alt={track.title}
          className="w-full h-full object-cover rounded-full p-1"
          style={{
            animation: isPlaying ? 'spin 8s linear infinite' : 'none',
          }}
        />
         <style>{`
            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `}</style>
      </div>
    );
  }

  return (
    <div className="fixed bottom-[85px] left-0 right-0 max-w-md mx-auto p-4 z-40">
      <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-lg p-3 flex items-center space-x-4 border border-white/50 relative">
        <button
            onClick={() => setIsMinimized(true)}
            className="absolute -top-2 -right-2 w-7 h-7 flex items-center justify-center bg-white/80 text-gray-500 rounded-full hover:bg-white transition-all duration-300 focus:outline-none shadow-md"
            aria-label="Minimize player"
        >
            <ChevronDown size={18} />
        </button>
        <img src={track.cover} alt={track.title} className="w-14 h-14 rounded-lg object-cover shadow-md" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[var(--color-text-primary)] truncate text-base">{track.title}</p>
          <p className="text-sm text-[var(--color-text-secondary)] truncate">{track.artist}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={handleInteraction(handleFavoriteClick)} className="p-3 text-gray-500 hover:text-red-500 transition-colors duration-300">
            <Heart size={22} className={`transition-all duration-300 ${isFavorite ? 'text-red-500 fill-current' : ''}`} />
          </button>
          <button
            onClick={handleInteraction(onTogglePlay)}
            className="w-12 h-12 flex items-center justify-center bg-[var(--color-primary)] text-white rounded-full hover:bg-[var(--color-primary-dark)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-light)] focus:ring-opacity-50 transform hover:scale-105 active:scale-95 shadow-lg"
          >
            {isPlaying ? <Pause size={22} className="fill-white"/> : <Play size={22} className="ml-1 fill-white" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FloatingPlayer;
