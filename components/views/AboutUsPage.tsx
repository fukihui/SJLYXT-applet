
import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DataService } from '../../services/dataService';
import { AboutUsData } from '../../types';

interface AboutUsPageProps {
  onBack: () => void;
}

const AboutUsPage: React.FC<AboutUsPageProps> = ({ onBack }) => {
  const [data, setData] = useState<AboutUsData | null>(null);
  const appVersion = '1.0.0'; 

  useEffect(() => {
      const load = async () => {
          const d = await DataService.getAboutUs();
          setData(d);
      }
      load();
  }, []);

  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">关于我们</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1">
        <div className="p-8 text-center bg-white">
            <img src="https://i.imgur.com/8Q9Z5Yx.jpeg" alt="FUKIHUI Logo" className="w-24 h-24 rounded-full object-cover mx-auto mb-4 shadow-lg border-4 border-white" />
            <h2 className="text-2xl font-bold text-gray-800">FUKIHUI 声景系统</h2>
            <p className="text-gray-500 mt-1">东方生活方式的声景疗愈</p>
        </div>

        {data ? (
            <div className="p-4 space-y-4">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-[var(--color-primary)] text-lg mb-2">品牌理念</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                        {data.intro}
                    </p>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-[var(--color-primary)] text-lg mb-2">我们的愿景</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                        {data.vision}
                    </p>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-[var(--color-primary)] text-lg mb-2">联系我们</h3>
                    <p className="text-gray-600">
                        邮箱：<a href="mailto:contact@fukihui.com" className="text-green-700 hover:underline">contact@fukihui.com</a>
                    </p>
                    <p className="text-gray-600 mt-1">
                        官网：<a href="#" className="text-green-700 hover:underline">{data.website}</a>
                    </p>
                </div>
            </div>
        ) : (
             <p className="text-center py-10 text-gray-400">加载中...</p>
        )}
      </main>

      <footer className="text-center p-6 text-gray-400 text-sm">
        <p>版本号: {appVersion}</p>
      </footer>
    </div>
  );
};

export default AboutUsPage;
