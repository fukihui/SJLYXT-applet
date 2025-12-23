
import React from 'react';
import { MusicTrack } from '../../types';
import { ArrowLeft, Heart, Play, PlayCircle, PauseCircle } from 'lucide-react';

interface FavoritesPageProps {
  favoriteTracks: MusicTrack[];
  onBack: () => void;
  onPlayTrack: (track: MusicTrack, isPreview?: boolean) => void;
  onPlayAll: () => void;
  currentTrack: MusicTrack | null;
  isPlaying: boolean;
}

const FavoritesPage: React.FC<FavoritesPageProps> = ({ favoriteTracks, onBack, onPlayTrack, onPlayAll, currentTrack, isPlaying }) => {
  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">我的收藏</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1">
        {favoriteTracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-gray-500 pt-24">
            <Heart size={48} className="mb-4 opacity-50 text-gray-400" />
            <p className="font-semibold text-gray-600">暂无收藏的音乐</p>
            <p className="text-sm mt-1">快去发现你喜欢的音乐吧。</p>
          </div>
        ) : (
          <div>
            <div className="p-4 bg-white/50">
                <button 
                    onClick={onPlayAll}
                    className="w-full flex items-center justify-center space-x-2 bg-[var(--color-primary)] text-white font-semibold py-3 rounded-xl hover:bg-[var(--color-primary-dark)] transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg"
                >
                    <Play size={20} className="fill-current" />
                    <span>播放全部 ({favoriteTracks.length})</span>
                </button>
            </div>
            <ul className="divide-y divide-gray-100 p-2">
              {favoriteTracks.map((track, index) => (
                <li key={track.id} className="flex items-center space-x-4 p-3 bg-white rounded-lg my-1.5 shadow-sm">
                  <span className="text-lg font-mono text-gray-400 w-6 text-center">{index + 1}</span>
                  <img src={track.cover} alt={track.title} className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{track.title}</p>
                    <p className="text-sm text-gray-500 truncate">{track.artist}</p>
                  </div>
                  <button onClick={() => onPlayTrack(track)} className="text-[var(--color-primary)] p-2 hover:text-[var(--color-primary-dark)] transition-transform transform hover:scale-105">
                    {currentTrack?.id === track.id && isPlaying ? <PauseCircle size={28} /> : <PlayCircle size={28} />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
};

export default FavoritesPage;
