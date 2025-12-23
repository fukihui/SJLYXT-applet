
import React from 'react';
import { MusicTrack } from '../../types';
import { ArrowLeft, History, PlayCircle, PauseCircle, Trash2 } from 'lucide-react';

interface HistoryPageProps {
  historyTracks: MusicTrack[];
  onBack: () => void;
  onPlayTrack: (track: MusicTrack, isPreview?: boolean) => void;
  onClearHistory: () => void;
  currentTrack: MusicTrack | null;
  isPlaying: boolean;
}

const HistoryPage: React.FC<HistoryPageProps> = ({ historyTracks, onBack, onPlayTrack, onClearHistory, currentTrack, isPlaying }) => {
  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">播放历史</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1">
        {historyTracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-gray-500 pt-24">
            <History size={48} className="mb-4 opacity-50 text-gray-400" />
            <p className="font-semibold text-gray-600">暂无播放记录</p>
            <p className="text-sm mt-1">您播放过的音乐将显示在这里。</p>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center px-4 py-3 bg-gray-50/50 border-b border-gray-100">
               <span className="text-sm text-gray-500">共 {historyTracks.length} 首</span>
               <button 
                onClick={onClearHistory}
                className="flex items-center space-x-1 text-sm text-gray-500 hover:text-red-500 transition-colors"
               >
                 <Trash2 size={14} />
                 <span>清空历史</span>
               </button>
            </div>
            <ul className="divide-y divide-gray-100 p-2">
              {historyTracks.map((track, index) => (
                <li key={`${track.id}-${index}`} className="flex items-center space-x-4 p-3 bg-white rounded-lg my-1.5 shadow-sm">
                  <span className="text-sm font-mono text-gray-400 w-6 text-center">{index + 1}</span>
                  <img src={track.cover} alt={track.title} className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold truncate ${currentTrack?.id === track.id ? 'text-[var(--color-primary)]' : 'text-gray-800'}`}>
                        {track.title}
                    </p>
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

export default HistoryPage;
