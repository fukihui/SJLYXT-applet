
import React, { useState, useEffect } from 'react';
import { DataService } from '../../services/dataService';
import { Smartphone, MessageSquare, Loader2, ArrowRight, X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (userData: any) => void;
  onViewLegal: (type: 'agreement' | 'policy') => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess, onViewLegal }) => {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    let timer: number;
    if (countdown > 0) {
      timer = window.setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const validatePhone = (p: string) => /^1[3-9]\d{9}$/.test(p);

  const handleSendCode = async () => {
    if (!validatePhone(phone)) {
      setError('请输入有效的11位手机号码');
      return;
    }
    setError('');
    setIsLoading(true);
    
    try {
      await DataService.sendSmsCode(phone);
      setCountdown(60); 
      alert('验证码已发送 (模拟环境: 8888)');
    } catch (err) {
      setError('验证码发送失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!phone || !code) {
      setError('请填写完整信息');
      return;
    }
    if (!agreed) {
        setError('请阅读并同意服务协议与隐私政策');
        return;
    }
    setError('');
    setIsLoading(true);

    try {
      const user = await DataService.loginWithPhone(phone, code);
      onLoginSuccess(user);
    } catch (err: any) {
      setError(err.message || '登录失败，请检查验证码');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up relative">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 bg-black/20 text-white rounded-full hover:bg-black/40 transition-colors"
        >
            <X size={20} />
        </button>

        <div className="bg-[var(--color-primary)] p-8 text-center text-white relative overflow-hidden">
            <h2 className="text-2xl font-bold relative z-10">欢迎使用声景系统</h2>
            <p className="text-sm text-green-100 mt-2 relative z-10">东方生活方式的声景疗愈</p>
        </div>

        <div className="p-6 space-y-5">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">手机号码</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Smartphone size={18} />
                    </div>
                    <input
                        type="tel"
                        maxLength={11}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all text-gray-900"
                        placeholder="请输入11位手机号"
                    />
                </div>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">验证码</label>
                <div className="flex gap-3">
                    <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            <MessageSquare size={18} />
                        </div>
                        <input
                            type="text"
                            maxLength={6}
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] transition-all text-gray-900"
                            placeholder="输入验证码"
                        />
                    </div>
                    <button
                        onClick={handleSendCode}
                        disabled={countdown > 0 || isLoading || phone.length !== 11}
                        className="px-4 rounded-xl text-sm font-bold bg-green-50 text-[var(--color-primary)] hover:bg-green-100 disabled:opacity-50"
                    >
                        {countdown > 0 ? `${countdown}s` : '获取验证码'}
                    </button>
                </div>
            </div>

            {error && <div className="text-red-500 text-xs text-center font-bold bg-red-50 py-2 rounded-lg">{error}</div>}

            <div className="flex items-start">
                <input 
                    type="checkbox" 
                    id="legal-checkbox"
                    checked={agreed} 
                    onChange={(e) => setAgreed(e.target.checked)} 
                    className="mt-1 w-4 h-4 rounded border-gray-300 text-[var(--color-primary)]" 
                />
                <label htmlFor="legal-checkbox" className="ml-2 text-xs text-gray-500 leading-tight">
                    我已阅读并同意 
                    <button 
                        onClick={() => onViewLegal('agreement')}
                        className="text-[var(--color-primary)] hover:underline font-medium inline mx-0.5"
                    >
                        《服务协议》
                    </button> 
                    和 
                    <button 
                        onClick={() => onViewLegal('policy')}
                        className="text-[var(--color-primary)] hover:underline font-medium inline mx-0.5"
                    >
                        《隐私政策》
                    </button>
                </label>
            </div>

            <button onClick={handleLogin} disabled={isLoading} className="w-full py-3.5 rounded-xl font-bold text-white shadow-lg bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] transition-all flex items-center justify-center">
                {isLoading ? <Loader2 size={20} className="animate-spin" /> : <>立即登录 <ArrowRight size={18} className="ml-2" /></>}
            </button>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
