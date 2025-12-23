
import React, { useEffect, useState } from 'react';
import { DataService } from '../../services/dataService';
import { HelpCenterCategory } from '../../types';
import { ArrowLeft } from 'lucide-react';

interface HelpCenterPageProps {
  onBack: () => void;
}

const HelpCenterPage: React.FC<HelpCenterPageProps> = ({ onBack }) => {
  const [content, setContent] = useState<HelpCenterCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
        try {
            const data = await DataService.getHelpCenter();
            setContent(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    loadContent();
  }, []);

  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">帮助中心</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1 p-4 space-y-6">
        {loading ? (
             <p className="text-center text-gray-400 py-10">加载中...</p>
        ) : content.length === 0 ? (
             <p className="text-center text-gray-400 py-10">暂无内容</p>
        ) : (
            content.map((section, index) => (
            <div key={index} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-4 pb-3 border-b-2 border-green-100">{section.category}</h2>
                <div className="space-y-5">
                {section.items.map((item, itemIndex) => (
                    <div key={itemIndex}>
                    <h3 className="font-semibold text-[var(--color-primary)] text-base">{item.question}</h3>
                    <p className="text-gray-600 mt-2 leading-relaxed whitespace-pre-wrap text-sm">{item.answer}</p>
                    </div>
                ))}
                </div>
            </div>
            ))
        )}
      </main>
    </div>
  );
};

export default HelpCenterPage;
