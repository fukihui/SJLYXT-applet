
import React, { useState } from 'react';
import Modal from './Modal';
import { DataService } from '../../services/dataService';
import { Lock, User, ShieldAlert, Eye, EyeOff } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    try {
        const credentials = await DataService.getAdminCredentials();
        if (username === credentials.username && password === credentials.password) {
            setError('');
            onLoginSuccess();
        } else {
            setError('管理员账号或密码错误');
        }
    } catch (e) {
        setError('登录验证时发生错误');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="后台系统登录">
      <div className="space-y-6">
        <div className="text-center mb-6">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[var(--color-primary)] shadow-inner ring-4 ring-green-100/50">
                <ShieldAlert size={40} strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-gray-800">管理员入口</h3>
            <p className="text-sm text-gray-400 mt-1">请输入管理员账号和密码以进入后台</p>
        </div>

        <div className="space-y-4">
          <div className="group space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1 tracking-wider">管理员账号</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[var(--color-primary)] transition-colors">
                <User size={18} />
                </div>
                <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 text-gray-900 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:bg-white transition-all shadow-sm"
                placeholder="请输入管理员账号"
                />
            </div>
          </div>

          <div className="group space-y-1">
            <label className="text-xs font-bold text-gray-400 uppercase ml-1 tracking-wider">登录密码</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[var(--color-primary)] transition-colors">
                <Lock size={18} />
                </div>
                <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                className="w-full pl-11 pr-12 py-3.5 bg-gray-50 text-gray-900 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:bg-white transition-all shadow-sm"
                placeholder="请输入管理员密码"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
                <button 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
          </div>
        </div>

        {error && (
            <div className="text-red-500 text-xs text-center font-bold bg-red-50 py-2.5 rounded-xl border border-red-100 flex items-center justify-center animate-fade-in">
                <ShieldAlert size={14} className="mr-2" />
                {error}
            </div>
        )}

        <div className="pt-2">
            <button 
                onClick={handleLogin} 
                className="w-full bg-[var(--color-primary)] text-white font-black py-4 rounded-2xl shadow-xl hover:bg-[var(--color-primary-dark)] active:scale-[0.98] transition-all tracking-widest text-base uppercase"
            >
                进入管理后台
            </button>
            <p className="text-center text-[10px] text-gray-400 mt-4 uppercase tracking-tighter">
                FUKIHUI Management System · v1.0
            </p>
        </div>
      </div>
    </Modal>
  );
};

export default AdminLoginModal;