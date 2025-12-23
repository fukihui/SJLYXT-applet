
import React, { useState, useRef } from 'react';
import { ArrowLeft, Camera, X, CheckCircle, Upload } from 'lucide-react';

interface FeedbackPageProps {
  onBack: () => void;
  isLoggedIn: boolean;
  onLoginRequired: () => void;
}

type FeedbackType = 'suggestion' | 'complaint' | 'other';

const FeedbackPage: React.FC<FeedbackPageProps> = ({ onBack, isLoggedIn, onLoginRequired }) => {
  const [type, setType] = useState<FeedbackType>('suggestion');
  const [content, setContent] = useState('');
  const [contact, setContact] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (images.length >= 3) {
        alert('最多只能上传3张图片');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!isLoggedIn) {
      onLoginRequired();
      return;
    }

    if (!content.trim()) {
      alert('请填写反馈内容');
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      alert('感谢您的反馈！我们会认真阅读并改进。');
      onBack();
    }, 1500);
  };

  const options: { key: FeedbackType; label: string }[] = [
    { key: 'suggestion', label: '功能建议' },
    { key: 'complaint', label: '体验问题' },
    { key: 'other', label: '其他' },
  ];

  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">建议反馈</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1 p-4 space-y-6">
        {/* 1. 反馈选项 */}
        <section className="bg-white p-4 rounded-xl shadow-sm">
            <h2 className="text-sm font-bold text-gray-800 mb-3 flex items-center">
                <span className="w-1 h-4 bg-[var(--color-primary)] rounded-full mr-2"></span>
                反馈类型
            </h2>
            <div className="flex space-x-3">
                {options.map(opt => (
                    <button
                        key={opt.key}
                        onClick={() => setType(opt.key)}
                        className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                            type === opt.key 
                            ? 'bg-green-100 text-[var(--color-primary)] border border-green-200 shadow-sm' 
                            : 'bg-gray-50 text-gray-600 border border-transparent hover:bg-gray-100'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </section>

        {/* 2. 内容输入 */}
        <section className="bg-white p-4 rounded-xl shadow-sm">
             <h2 className="text-sm font-bold text-gray-800 mb-3 flex items-center">
                <span className="w-1 h-4 bg-[var(--color-primary)] rounded-full mr-2"></span>
                反馈内容
            </h2>
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请详细描述您遇到的问题或建议，您的声音对我们很重要..."
                className="w-full h-32 p-3 bg-gray-50 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-100 resize-none"
            />
            
            {/* 3. 图片上传 (选填) */}
            <div className="mt-4">
                <div className="flex flex-wrap gap-3">
                    {images.map((img, index) => (
                        <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                            <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
                            <button 
                                onClick={() => removeImage(index)}
                                className="absolute top-0.5 right-0.5 bg-black/50 text-white rounded-full p-0.5"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    ))}
                    
                    {images.length < 3 && (
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-20 h-20 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
                        >
                            <Camera size={20} />
                            <span className="text-xs mt-1">上传图片</span>
                        </button>
                    )}
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                    className="hidden" 
                />
                <p className="text-xs text-gray-400 mt-2">提供问题截图能帮助我们更快解决问题（选填，最多3张）</p>
            </div>
        </section>

        {/* 联系方式 (可选) */}
         <section className="bg-white p-4 rounded-xl shadow-sm">
            <h2 className="text-sm font-bold text-gray-800 mb-3 flex items-center">
                <span className="w-1 h-4 bg-[var(--color-primary)] rounded-full mr-2"></span>
                联系方式 (选填)
            </h2>
            <input 
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="留下手机号或邮箱，方便我们联系您"
                className="w-full p-3 bg-gray-50 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-100"
            />
        </section>
      </main>

      <div className="p-4 bg-white border-t border-gray-100">
        <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`w-full py-3.5 rounded-xl text-white font-bold text-base shadow-lg transition-all flex items-center justify-center ${
                isSubmitting 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 active:scale-[0.98]'
            }`}
        >
            {isSubmitting ? (
                <>
                    <Upload size={18} className="animate-spin mr-2" />
                    提交中...
                </>
            ) : (
                <>
                    <CheckCircle size={18} className="mr-2" />
                    提交反馈
                </>
            )}
        </button>
      </div>
    </div>
  );
};

export default FeedbackPage;
