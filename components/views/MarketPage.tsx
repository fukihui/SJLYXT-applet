
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Template } from '../../types';
import Card from '../ui/Card';
import { Search, ChevronDown, Sparkles, X, Loader2 } from 'lucide-react';
import { searchTemplatesByQuery } from '../../services/geminiService';
import { DataService } from '../../services/dataService';

const SORT_OPTIONS = ['最受欢迎', '价格从高到低', '价格从低到高'];
type FilterType = 'all' | 'paid' | 'free';

const MarketPage: React.FC<{ onSelectTemplate: (t: Template) => void; templates: Template[] }> = ({ onSelectTemplate, templates: initialTemplates }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Template[] | null>(null);
  const [displayedTemplates, setDisplayedTemplates] = useState<Template[]>(initialTemplates);
  const [isLoading, setIsLoading] = useState(false);
  const [isAIEnabled, setIsAIEnabled] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [activeSort, setActiveSort] = useState<string>(SORT_OPTIONS[0]);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);

  useEffect(() => {
    const checkAIStatus = () => {
        const hasKey = typeof process !== 'undefined' && !!process.env.API_KEY;
        setIsAIEnabled(hasKey);
    };
    checkAIStatus();
  }, []);

  useEffect(() => {
    let currentTemplates = searchResults ? [...searchResults] : [...initialTemplates];
    if (activeFilter === 'paid') currentTemplates = currentTemplates.filter(t => t.price !== '免费');
    else if (activeFilter === 'free') currentTemplates = currentTemplates.filter(t => t.price === '免费');
    
    const getPrice = (p: string) => p === '免费' ? 0 : parseInt(p.replace(/[^0-9]/g, ''), 10) || 0;
    if (activeSort === '价格从高到低') currentTemplates.sort((a, b) => getPrice(b.price) - getPrice(a.price));
    else if (activeSort === '价格从低到高') currentTemplates.sort((a, b) => getPrice(a.price) - getPrice(b.price));
    
    setDisplayedTemplates(currentTemplates);
  }, [activeFilter, activeSort, initialTemplates, searchResults]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) { setSearchResults(null); return; }
    setIsLoading(true);
    try {
      const filtered = await searchTemplatesByQuery(searchQuery, initialTemplates);
      setSearchResults(filtered);
    } catch (err) { console.error(err); } finally { setIsLoading(false); }
  };

  return (
    <div className="p-4 space-y-6 relative">
      <header className="pt-2">
        <h1 className="text-3xl font-bold text-gray-800">模版市场</h1>
        <p className="text-gray-500 mt-1 text-sm">探索为您的空间量身定制的声景方案</p>
      </header>
      
      <div className="sticky top-0 bg-[var(--color-background)]/80 backdrop-blur-sm py-4 z-20 -mx-4 px-4">
        <div className={`relative group transition-all duration-500 rounded-full ${isLoading ? 'ring-4 ring-blue-400/40 shadow-[0_0_20px_rgba(96,165,250,0.4)]' : ''}`}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            disabled={isLoading}
            placeholder={isAIEnabled ? "AI语义搜索，如“舒缓的茶馆氛围”" : "关键词搜索..."}
            className={`w-full pl-10 pr-10 py-3.5 bg-white text-gray-900 placeholder-gray-400 rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] shadow-sm border transition-all ${
                isLoading ? 'border-blue-400 cursor-wait' : 'border-gray-100'
            }`}
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300">
            {isLoading ? (
                <Loader2 size={18} className="animate-spin text-blue-500" />
            ) : (
                <div className={searchQuery ? 'text-[var(--color-primary)]' : 'text-gray-400'}>
                    {isAIEnabled ? <Sparkles size={18} /> : <Search size={18} />}
                </div>
            )}
          </div>
          {searchQuery && !isLoading && (
            <button onClick={() => {setSearchQuery(''); setSearchResults(null);}} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={16} />
            </button>
          )}
        </div>
        
        {/* AI Thinking Label */}
        <div className={`absolute left-1/2 -translate-x-1/2 -bottom-1 transition-all duration-300 pointer-events-none ${isLoading ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
            <div className="flex items-center space-x-1.5 px-3 py-1 bg-blue-500 text-white text-[10px] font-black rounded-full shadow-lg border border-blue-400 animate-pulse">
                <Sparkles size={10} />
                <span>AI 正在努力匹配中...</span>
            </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-full">
            {['all', 'paid', 'free'].map(f => (
              <button key={f} onClick={() => setActiveFilter(f as FilterType)} className={`px-4 py-1.5 text-xs font-bold rounded-full transition-all ${activeFilter === f ? 'bg-white text-[var(--color-primary)] shadow-sm' : 'text-gray-500'}`}>
                {f === 'all' ? '全部' : f === 'paid' ? '付费' : '免费'}
              </button>
            ))}
          </div>
          <div className="relative">
            <button onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)} className="flex items-center text-xs font-bold text-gray-600 px-2 py-1">
                {activeSort} <ChevronDown size={14} className="ml-1" />
            </button>
            {isSortDropdownOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                    {SORT_OPTIONS.map(opt => (
                        <button 
                            key={opt} 
                            onClick={() => { setActiveSort(opt); setIsSortDropdownOpen(false); }}
                            className="w-full text-left px-4 py-2 text-xs hover:bg-gray-50 transition-colors"
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            )}
          </div>
      </div>

      <div className={`grid grid-cols-1 gap-6 transition-opacity duration-300 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
          {displayedTemplates.map(template => (
              <Card 
                key={template.id} 
                template={template} 
                onSelect={() => onSelectTemplate(template)}
              />
          ))}
          {displayedTemplates.length === 0 && !isLoading && (
              <div className="text-center py-20 text-gray-400">
                  <Search size={48} className="mx-auto mb-4 opacity-20" />
                  <p>没有找到相关的声景模版</p>
              </div>
          )}
      </div>

      <style>{`
          @keyframes bounce-subtle {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-4px); }
          }
          .animate-bounce-subtle {
              animation: bounce-subtle 3s ease-in-out infinite;
          }
      `}</style>
    </div>
  );
};

export default MarketPage;
