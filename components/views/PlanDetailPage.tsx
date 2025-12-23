
import React, { useState, useEffect } from 'react';
import { SubscriptionPlan, AppConfig } from '../../types';
import { DataService } from '../../services/dataService';
import { DEFAULT_APP_CONFIG } from '../../constants';
import { ArrowLeft, CheckCircle, Loader2, Mail, Phone, Copy, MessageCircle } from 'lucide-react';
import Modal from '../ui/Modal';

interface PlanDetailPageProps {
  plan: SubscriptionPlan;
  onBack: () => void;
  isLoggedIn: boolean;
  onLoginRequired: () => void;
}

const PlanDetailPage: React.FC<PlanDetailPageProps> = ({ plan, onBack, isLoggedIn, onLoginRequired }) => {
  const [isPaying, setIsPaying] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);

  const originalPrice = parseFloat(plan.price) || 0;
  const isConsultation = plan.price === '咨询';

  useEffect(() => {
      const loadConfig = async () => {
          const config = await DataService.getAppConfig();
          setAppConfig(config);
      };
      loadConfig();
  }, []);

  const handleSubscribe = () => {
    if (isConsultation) { setIsContactModalOpen(true); return; }
    if (!isLoggedIn) { onLoginRequired(); return; }
    setIsPaying(true);
    setTimeout(async () => {
        setIsPaying(false);
        alert(`支付成功！`);
        onBack();
    }, 1500);
  };

  const handleCopy = (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            alert(`"${text}" 已复制到剪贴板`);
        }).catch(() => {
            alert('复制失败，请尝试长按文字复制');
        });
    } else {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            alert(`"${text}" 已复制到剪贴板`);
        } catch (err) {
            alert('复制失败，请尝试长按文字复制');
        }
        document.body.removeChild(textArea);
    }
  };

  const currentConfig = appConfig || DEFAULT_APP_CONFIG;

  return (
    <div className="w-full min-h-screen bg-[var(--color-background)] flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900"><ArrowLeft size={24} /></button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">{plan.name}详情</h1>
        <div className="w-8"></div>
      </header>

      <div className="p-5 space-y-6 pb-48 flex-grow">
        <div className={`rounded-2xl p-6 text-center shadow-sm ${
            plan.style === 'highlight' ? 'bg-gradient-to-br from-[var(--color-primary)] to-teal-800 text-white' : 
            plan.style === 'business' ? 'bg-gray-800 text-white' : 'bg-white text-gray-800 border border-gray-100'
        }`}>
            <h2 className="text-2xl font-bold mb-2">{plan.name}</h2>
            <p className={`text-sm mb-4 ${plan.style === 'standard' ? 'text-gray-500' : 'text-white/80'}`}>{plan.description}</p>
            <div className="flex items-end justify-center">
                <span className="text-4xl font-extrabold">{plan.currency}{plan.price}</span>
                {!isConsultation && <span className={`text-sm font-medium mb-1.5 ml-1 ${plan.style === 'standard' ? 'text-gray-500' : 'text-white/80'}`}>{plan.billingCycle}</span>}
            </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <div className="prose prose-sm max-w-none text-gray-600 space-y-2 whitespace-pre-wrap leading-relaxed">{plan.detailContent}</div>
            <div className="border-t border-gray-100 pt-4 mt-4">
                <h3 className="font-bold text-gray-800 mb-3">包含权益</h3>
                <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm text-gray-600"><CheckCircle size={18} className="text-green-600 mr-2 flex-shrink-0" /> {feature}</li>
                    ))}
                </ul>
            </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-gray-100 space-y-3 z-30 shadow-top-2xl max-w-md mx-auto">
          <div className="flex items-center justify-between px-1">
              <span className="text-sm text-gray-500">{isConsultation ? '价格详情' : '实际支付'}</span>
              <div className="text-right">
                  {isConsultation ? (
                    <span className="text-sm font-bold text-gray-600">具体费用请咨询</span>
                  ) : (
                    <>
                        <span className="text-2xl font-black text-red-600">¥{originalPrice.toFixed(1)}</span>
                    </>
                  )}
              </div>
          </div>

          <button onClick={handleSubscribe} disabled={isPaying} className={`w-full py-4 rounded-2xl font-black text-base shadow-xl transition-all active:scale-95 flex items-center justify-center ${
                plan.style === 'standard' ? 'bg-gray-100 text-gray-800' : 
                plan.style === 'business' ? 'bg-gray-800 text-white' : 'bg-[var(--color-primary)] text-white'
            } ${isPaying ? 'opacity-80' : ''}`}>
              {isPaying ? <Loader2 size={20} className="animate-spin mr-2" /> : plan.buttonText || '立即支付'}
          </button>
      </div>
      
      {/* 咨询客服弹窗 - 补全渲染 */}
      <Modal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} title="咨询进阶版方案">
        <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <Mail size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">企业邮箱</p>
                        <p className="font-medium text-gray-900 select-all">{currentConfig.contactEmail}</p>
                    </div>
                </div>
                <button onClick={() => handleCopy(currentConfig.contactEmail)} className="p-2 text-gray-400 hover:text-[var(--color-primary)] transition-colors">
                    <Copy size={18} />
                </button>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                        <Phone size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">客服热线</p>
                        <p className="font-medium text-gray-900 select-all">{currentConfig.contactPhone}</p>
                    </div>
                </div>
                <button onClick={() => handleCopy(currentConfig.contactPhone)} className="p-2 text-gray-400 hover:text-[var(--color-primary)] transition-colors">
                    <Copy size={18} />
                </button>
            </div>
            <div className="bg-white border-2 border-dashed border-gray-200 p-6 rounded-xl text-center">
                <p className="text-sm font-bold text-gray-800 mb-4">微信专属销售顾问</p>
                <div className="relative inline-block bg-white p-2 rounded-lg shadow-sm border border-gray-100 mb-3">
                    <img src={currentConfig.contactWechatQrUrl} alt="WeChat QR Code" className="w-32 h-32 object-contain" />
                </div>
                <p className="text-xs text-gray-400 mb-4">长按识别或保存二维码</p>
                <div className="flex items-center justify-center space-x-2 bg-gray-50 py-2 px-4 rounded-lg inline-flex">
                    <span className="text-sm text-gray-600">微信号：<span className="font-medium text-gray-900 select-all">{currentConfig.contactWechatId}</span></span>
                    <button onClick={() => handleCopy(currentConfig.contactWechatId)} className="text-[var(--color-primary)] ml-1"><Copy size={14} /></button>
                </div>
            </div>
            <p className="text-xs text-center text-gray-400 pt-2">我们将为您提供一对一的商业空间声景定制方案</p>
        </div>
      </Modal>
    </div>
  );
};

export default PlanDetailPage;
