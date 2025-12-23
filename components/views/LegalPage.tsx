
import React, { useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';
import { DataService } from '../../services/dataService';

interface LegalPageProps {
  type: 'agreement' | 'policy';
  onBack: () => void;
}

const LegalPage: React.FC<LegalPageProps> = ({ type, onBack }) => {
  const [content, setContent] = useState('');
  const [footer, setFooter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContent = async () => {
        setLoading(true);
        try {
            const data = await DataService.getLegalContent();
            setContent(type === 'agreement' ? data.serviceAgreement : data.privacyPolicy);
            setFooter(data.footer || '');
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    loadContent();
  }, [type]);

  const title = type === 'agreement' ? '服务协议' : '隐私政策';

  return (
    <div className="bg-white min-h-full flex flex-col animate-fade-in">
      <header className="sticky top-0 bg-white/95 backdrop-blur-md z-10 flex items-center p-4 border-b border-gray-100">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-gray-800 mx-auto">{title}</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1 p-6">
        {loading ? (
            <div className="flex flex-col items-center justify-center pt-24 text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-green-500 border-t-transparent mb-4"></div>
                <p className="text-sm">正在加载...</p>
            </div>
        ) : (
            <div className="prose prose-sm max-w-none text-gray-700">
                <div className="mb-6 flex justify-center">
                    {type === 'agreement' ? (
                        <div className="p-4 bg-blue-50 rounded-full text-blue-600">
                            <FileText size={40} />
                        </div>
                    ) : (
                        <div className="p-4 bg-green-50 rounded-full text-green-600">
                            <ShieldCheck size={40} />
                        </div>
                    )}
                </div>
                <div className="whitespace-pre-wrap leading-relaxed text-sm bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                    {content}
                </div>
            </div>
        )}
      </main>
      
      <footer className="p-6 text-center text-xs text-gray-400 border-t border-gray-50">
          {footer || `© ${new Date().getFullYear()} 声景系统 · 版权所有`}
      </footer>
    </div>
  );
};

export default LegalPage;
