
import React, { useState } from 'react';
import { Notice } from '../../types';
import { ArrowLeft, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

interface NoticePageProps {
  notices: Notice[];
  onBack: () => void;
}

const NoticePage: React.FC<NoticePageProps> = ({ notices, onBack }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">系统公告</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1 p-4">
        {notices.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-gray-500 pt-24">
            <p className="font-semibold text-gray-600">暂无公告</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map(notice => {
              const isExpanded = expandedId === notice.id;
              return (
                <div key={notice.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300">
                  <div 
                    onClick={() => toggleExpand(notice.id)}
                    className="p-4 cursor-pointer flex justify-between items-start hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                        <div className="flex items-center text-xs text-gray-400 mb-1">
                            <Calendar size={12} className="mr-1" />
                            {notice.date}
                        </div>
                        <h3 className="text-base font-bold text-gray-800">{notice.title}</h3>
                        {!isExpanded && (
                            <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                                {notice.content.substring(0, 30)}...
                            </p>
                        )}
                    </div>
                    <div className="text-gray-400 ml-3 mt-1">
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="px-4 pb-4 animate-fade-in">
                        {notice.imageUrl && (
                            <img 
                                src={notice.imageUrl} 
                                alt={notice.title} 
                                className="w-full h-40 object-cover rounded-lg mb-3"
                            />
                        )}
                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                            {notice.content}
                        </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default NoticePage;
