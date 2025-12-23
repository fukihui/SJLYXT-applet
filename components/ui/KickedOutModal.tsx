
import React, { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

interface KickedOutModalProps {
  isOpen: boolean;
  onConfirm: () => void;
}

const KickedOutModal: React.FC<KickedOutModalProps> = ({ isOpen, onConfirm }) => {
  // 拦截手机返回键 (Popstate)
  useEffect(() => {
    if (isOpen) {
      // 插入一个空的 history 状态
      window.history.pushState(null, '', window.location.href);
      
      const handlePopState = (e: PopStateEvent) => {
        if (isOpen) {
          // 重新插入状态以拦截返回行为
          window.history.pushState(null, '', window.location.href);
          // 执行下线
          onConfirm();
        }
      };

      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, [isOpen, onConfirm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center p-6 transition-opacity duration-300">
      <div 
        className="bg-white rounded-3xl shadow-2xl w-full max-w-xs overflow-hidden animate-fade-in-up text-center p-8 border border-white/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex justify-center">
            <div className="p-4 bg-red-50 rounded-full text-red-500 animate-pulse">
                <AlertCircle size={48} strokeWidth={2.5} />
            </div>
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 mb-3">账号下线提醒</h2>
        
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
            检测到该账号在其他设备登录<br/>当前设备已下线
        </p>

        <button 
            onClick={onConfirm}
            className="w-full py-3.5 bg-gray-900 text-white font-bold rounded-2xl shadow-xl hover:bg-black active:scale-[0.98] transition-all tracking-widest"
        >
            确 定
        </button>
      </div>
    </div>
  );
};

export default KickedOutModal;
