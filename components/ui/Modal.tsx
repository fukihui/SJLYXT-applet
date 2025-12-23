
import React, { ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!isOpen) {
    return null;
  }

  // 确保组件已挂载，避免服务端渲染问题
  if (!mounted) return null;

  // 使用 createPortal 将弹窗渲染到 body 层级，确保 fixed 定位相对于视口
  return createPortal(
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-[9999] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col animate-fade-in-up"
        onClick={(e) => e.stopPropagation()} 
      >
        <header className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 id="modal-title" className="text-lg font-semibold text-gray-800">{title}</h2>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="关闭弹窗"
          >
            <X size={24} />
          </button>
        </header>
        <main className="p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
