
import React, { useState, useEffect } from 'react';
import { Template, MusicTrack } from '../../types';
import { ArrowLeft, Music, Video, FileText, PlayCircle, PauseCircle, Lock, Loader2, ChevronRight, Check } from 'lucide-react';
import { DataService } from '../../services/dataService';
import Modal from '../ui/Modal';

interface DetailPageProps {
  template: Template;
  onClose: () => void;
  onPlayTrack: (track: MusicTrack, isPreview?: boolean) => void;
  currentTrack: MusicTrack | null;
  isPlaying: boolean;
  allTracks: MusicTrack[];
  isLoggedIn: boolean;
  onLoginRequired: () => void;
}

const DetailPage: React.FC<DetailPageProps> = ({ template, onClose, onPlayTrack, currentTrack, isPlaying, allTracks, isLoggedIn, onLoginRequired }) => {
  const [activeTab, setActiveTab] = useState<'music' | 'video' | 'pdf'>('music');
  const [isUnlocked, setIsUnlocked] = useState(template.price === '免费');
  const [isPaying, setIsPaying] = useState(false);

  const originalPrice = parseFloat(template.price.replace(/[^\d.]/g, '')) || 0;

  const handlePurchase = () => {
      if (!isLoggedIn) { onLoginRequired(); return; }
      setIsPaying(true);
      setTimeout(async () => {
          setIsPaying(false);
          setIsUnlocked(true);
          alert(`支付成功！`);
      }, 1500);
  };

  const TabButton = ({ tab, label, icon }: { tab: any; label: string; icon: any }) => (
    <button onClick={() => setActiveTab(tab)} className={`flex-1 py-3 rounded-full text-sm font-bold flex items-center justify-center space-x-2 transition-all ${activeTab === tab ? 'bg-[var(--color-primary)] text-white shadow-lg' : 'text-gray-500 hover:bg-gray-100'}`}>
        {icon} <span>{label}</span>
    </button>
  );

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col">
      <div className="h-56 w-full relative shrink-0">
        <img src={template.coverImage} alt={template.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
        <button onClick={onClose} className="absolute top-4 left-4 p-2 bg-black/20 backdrop-blur-md rounded-full text-white"><ArrowLeft size={24} /></button>
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-3xl font-bold">{template.name}</h1>
          <p className="text-sm opacity-80 mt-1">{template.description}</p>
        </div>
      </div>

      <div className="p-4 space-y-4 pb-48 flex-grow">
        <div className="bg-white p-1 rounded-full flex shadow-sm">
          <TabButton tab="music" label="音乐" icon={<Music size={16} />} />
          <TabButton tab="video" label="视频" icon={<Video size={16} />} />
          <TabButton tab="pdf" label="文档" icon={<FileText size={16} />} />
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-2">
          {activeTab === 'music' && allTracks.filter(t => template.musicTracks.includes(t.id)).map((track, i) => (
            <div key={track.id} className="flex items-center space-x-4 p-3 rounded-xl hover:bg-gray-50">
              <span className="text-gray-400 font-mono w-6 text-center">{String(i + 1).padStart(2, '0')}</span>
              <img src={track.cover} className="w-12 h-12 rounded-lg object-cover" alt=""/>
              <div className="flex-1"><p className="font-bold text-gray-800 text-sm">{track.title}</p><p className="text-xs text-gray-500">{track.artist}</p></div>
              <button onClick={() => onPlayTrack(track, !isUnlocked)} className="text-[var(--color-primary)]">
                {currentTrack?.id === track.id && isPlaying ? <PauseCircle size={32} /> : <PlayCircle size={32} />}
              </button>
            </div>
          ))}
          {activeTab === 'video' && template.videos.map((v, i) => (
             <div key={i} className={`flex items-center space-x-4 p-3 ${!isUnlocked ? 'opacity-60' : ''}`}>
                <div className="relative w-24 h-14 bg-gray-200 rounded-lg overflow-hidden">
                    <img src={v.thumbnail} className="w-full h-full object-cover" alt=""/>
                    {!isUnlocked && <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><Lock size={14} className="text-white"/></div>}
                </div>
                <p className="font-bold text-sm text-gray-800">{v.title}</p>
             </div>
          ))}
          {activeTab === 'pdf' && template.pdfs.map((p, i) => (
             <div key={i} className={`flex items-center space-x-4 p-3 ${!isUnlocked ? 'opacity-60' : ''}`}>
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                    <FileText size={24} />
                    {!isUnlocked && <div className="absolute w-12 h-12 bg-white/40 flex items-center justify-center rounded-xl"><Lock size={14} className="text-gray-600"/></div>}
                </div>
                <div><p className="font-bold text-sm text-gray-800">{p.title}</p><p className="text-xs text-gray-400">{p.pages} 页</p></div>
             </div>
          ))}
        </div>
      </div>
      
      {!isUnlocked && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-100 z-20 space-y-3 shadow-top-2xl animate-fade-in-up max-w-md mx-auto">
            <div className="flex items-baseline justify-between px-1">
                <span className="text-sm text-gray-500">应付金额</span>
                <div className="flex items-baseline space-x-2">
                     <span className="text-3xl font-black text-red-600">¥{originalPrice.toFixed(1)}</span>
                </div>
            </div>
            <button onClick={handlePurchase} disabled={isPaying} className={`w-full bg-gray-900 text-white font-black py-4 rounded-2xl shadow-xl transition-all flex items-center justify-center active:scale-95 ${isPaying ? 'opacity-80' : ''}`}>
                {isPaying ? <Loader2 size={22} className="animate-spin mr-2" /> : '立即支付'}
            </button>
        </div>
      )}
    </div>
  );
};

export default DetailPage;
