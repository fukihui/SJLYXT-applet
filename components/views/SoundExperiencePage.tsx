
import React, { useState, useEffect } from 'react';
import { ExperienceParams, MusicTrack } from '../../types';
import { generateSoundExperience } from '../../services/geminiService';
import { DataService } from '../../services/dataService';
import { ArrowLeft, Music, PlayCircle, Loader2, Wind, Sparkles } from 'lucide-react';

interface SoundExperiencePageProps {
  params: ExperienceParams;
  onClose: () => void;
  onPlayTrack: (track: MusicTrack, isPreview?: boolean) => void;
}

const SoundExperiencePage: React.FC<SoundExperiencePageProps> = ({ params, onClose, onPlayTrack }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadingText, setLoadingText] = useState(`正在调配 · ${params.solarTerm.name}氛围`);
  const [error, setError] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [playlist, setPlaylist] = useState<MusicTrack[]>([]);

  useEffect(() => {
    // 滚动到顶部
    window.scrollTo(0, 0);

    const fetchExperience = async () => {
      setIsLoading(true);
      setError(null);
      
      // 动态判断是否使用真实 AI，更新加载文案
      const aiConfig = await DataService.getAIConfig();
      if (aiConfig.apiKey) {
          setLoadingText(`AI正在生成 · ${params.solarTerm.name}声景`);
      } else {
          setLoadingText(`正在调配 · ${params.solarTerm.name}氛围`);
      }

      try {
        // 给一个最小加载时间，防止画面闪烁，提升“AI思考感”
        const startTime = Date.now();
        const content = await generateSoundExperience(params);
        const endTime = Date.now();
        
        if (endTime - startTime < 800) {
            await new Promise(resolve => setTimeout(resolve, 800));
        }

        setDescription(content.description);
        setPlaylist(content.playlist);

      } catch (err: any) {
        console.error(err);
        setError('网络微恙，请稍后重试');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExperience();
  }, [params]);

  const breathingLabel = () => {
    const average = (params.intensity + params.speed) / 2;
    if (average > 66) return '强劲';
    if (average > 33) return '适中';
    return '轻柔';
  };

  const getSeasonGradient = () => {
    switch (params.solarTerm.season) {
      case 'spring': return 'from-[#ecfccb] via-[#dcfce7] to-[#ccfbf1]'; // 嫩绿 -> 青
      case 'summer': return 'from-[#ffedd5] via-[#fee2e2] to-[#ffe4e6]'; // 暖橙 -> 粉红
      case 'autumn': return 'from-[#fef3c7] via-[#fff7ed] to-[#ffedd5]'; // 金黄 -> 杏色
      case 'winter': return 'from-[#f0f9ff] via-[#e0f2fe] to-[#dbeafe]'; // 冰蓝
      default: return 'from-gray-50 via-gray-100 to-gray-50';
    }
  };

  // Animation calculation matches HomePage logic
  const duration = 4 - (params.speed / 100) * 2; 
  const scale = 1.05 + (params.intensity / 100) * 0.25;

  return (
    <div className={`min-h-full flex flex-col bg-gradient-to-br ${getSeasonGradient()} transition-colors duration-1000`}>
      {/* Immersive Header */}
      <header className="sticky top-0 z-20 flex items-center p-4 backdrop-blur-md bg-white/30 border-b border-white/20">
        <button 
            onClick={onClose} 
            className="p-2 -ml-2 rounded-full hover:bg-white/40 transition-colors text-gray-700"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-base font-bold text-gray-800 mx-auto tracking-widest opacity-80">
            {params.solarTerm.name} · 声景
        </h1>
        <div className="w-8"></div>
      </header>
      
      <main className="flex-1 p-5 overflow-y-auto relative">
        {isLoading && (
          <div className="flex flex-col items-center justify-center text-center h-[60vh] animate-fade-in">
            <div className="relative">
                <div className="absolute inset-0 bg-white/40 rounded-full blur-2xl animate-pulse"></div>
                <div className="relative z-10 p-4 bg-white/30 backdrop-blur-sm rounded-full shadow-lg border border-white/50">
                     <Loader2 size={32} className="animate-spin text-[var(--color-primary)]" />
                </div>
            </div>
            <p className="mt-8 text-sm text-gray-500 tracking-wider font-medium">{loadingText}</p>
          </div>
        )}
        
        {error && (
          <div className="flex flex-col items-center justify-center text-center h-[60vh] animate-fade-in">
            <div className="w-16 h-16 bg-white/50 rounded-full flex items-center justify-center mb-4 text-gray-400 shadow-sm">
                <Wind size={28} />
            </div>
            <p className="mt-2 text-gray-600 text-sm">{error}</p>
            <button 
              onClick={onClose}
              className="mt-6 px-8 py-2.5 bg-gray-800 text-white text-sm rounded-full hover:bg-gray-900 transition-shadow shadow-lg hover:shadow-xl"
            >
              返回调整
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <div className="space-y-8 animate-fade-in relative z-10 pb-10">
            {/* Visualizer / Breathing Guide */}
            <div className="flex flex-col items-center justify-center pt-8 pb-4">
                <div className="relative w-48 h-48 flex items-center justify-center">
                     {/* Outer Glow */}
                    <div 
                        className={`absolute inset-0 rounded-full bg-gradient-to-tr ${
                            params.solarTerm.season === 'spring' ? 'from-green-400/20 to-emerald-300/20' :
                            params.solarTerm.season === 'summer' ? 'from-rose-400/20 to-orange-300/20' :
                            params.solarTerm.season === 'autumn' ? 'from-amber-400/20 to-yellow-300/20' :
                            'from-sky-400/20 to-blue-300/20'
                        } blur-2xl`}
                        style={{
                             animation: `breathe ${duration}s ease-in-out infinite alternate`
                        }}
                    ></div>
                    
                    {/* Core Circle */}
                    <div 
                         className="w-32 h-32 bg-white/40 backdrop-blur-xl rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.05)] border border-white/60 flex items-center justify-center"
                         style={{
                             animation: `breathe ${duration}s ease-in-out infinite alternate`
                        }}
                    >
                        <div className="text-center">
                             <span className="block text-[10px] uppercase tracking-[0.2em] text-gray-500 mb-1 opacity-70">BREATHE</span>
                             <span className="block text-2xl font-light text-gray-800 tracking-widest ml-1">吸 · 呼</span>
                        </div>
                    </div>
                    
                     <style>{`
                        @keyframes breathe {
                            from { transform: scale(1); }
                            to { transform: scale(${scale}); }
                        }
                    `}</style>
                </div>
                
                <div className="mt-4 flex items-center gap-3 text-xs font-medium text-gray-500 bg-white/40 backdrop-blur-md px-5 py-2 rounded-full border border-white/40 shadow-sm">
                    <span className="flex items-center"><Wind size={12} className="mr-1.5"/> {params.spaceType.name}</span>
                    <span className="w-px h-3 bg-gray-400/30"></span>
                    <span>{breathingLabel()}节奏</span>
                </div>
            </div>

            {/* Generated Description */}
            <section className="bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/60 mx-1">
              <div className="flex items-start gap-3">
                 <div className="mt-0.5 p-1.5 bg-gradient-to-br from-[var(--color-primary)] to-emerald-600 rounded-lg text-white shadow-md shadow-green-200">
                     <Sparkles size={14} />
                 </div>
                 <p className="text-gray-700 text-sm leading-relaxed text-justify tracking-wide opacity-90">
                    {description}
                 </p>
              </div>
            </section>
            
            {/* Playlist */}
            <section className="mx-1">
              <div className="flex items-center justify-between mb-4 px-2">
                  <h2 className="text-base font-bold text-gray-800 flex items-center">
                    <Music size={18} className="mr-2 text-gray-400"/>
                    精选声景
                  </h2>
              </div>
              
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-sm overflow-hidden border border-white/60">
                <ul className="divide-y divide-gray-100/50">
                  {playlist.map((track, index) => (
                    <li 
                      key={track.id} 
                      onClick={() => onPlayTrack(track)}
                      className="flex items-center space-x-4 p-4 hover:bg-white/80 cursor-pointer transition-all duration-300 group"
                    >
                      <span className="text-gray-300 font-mono text-xs w-4">{String(index + 1).padStart(2, '0')}</span>
                      <div className="relative flex-shrink-0">
                          <img src={track.cover} alt={track.title} className="w-12 h-12 rounded-lg object-cover shadow-sm group-hover:shadow-md transition-shadow" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                               <PlayCircle className="text-white drop-shadow-md" size={20}/>
                          </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-800 truncate text-sm mb-0.5">{track.title}</p>
                        <p className="text-xs text-gray-500 truncate">{track.artist}</p>
                      </div>
                      <button className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-[var(--color-primary)] shadow-sm opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all">
                         <PlayCircle size={18} fill="currentColor" className="text-white" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default SoundExperiencePage;
