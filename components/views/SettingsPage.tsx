
import React, { useRef, useState } from 'react';
import { UserProfile } from '../../types';
import { ArrowLeft, ChevronRight, User as UserIcon, Camera } from 'lucide-react';
import Modal from '../ui/Modal';
import EditNicknameForm from '../ui/EditNicknameForm';
import EditPhoneForm from '../ui/EditPhoneForm';

interface SettingsPageProps {
  userProfile: UserProfile;
  onUpdateProfile: (newProfile: Partial<UserProfile>) => void;
  onBack: () => void;
}

const SettingsMenuItem: React.FC<{ label: string; onClick: () => void; children?: React.ReactNode }> = ({ label, onClick, children }) => (
  <button onClick={onClick} className="w-full flex items-center p-4 bg-transparent hover:bg-gray-50/50 transition-colors">
    <span className="text-[var(--color-text-primary)] font-medium">{label}</span>
    <div className="ml-auto flex items-center space-x-3">
      {children}
      <ChevronRight size={20} className="text-gray-400" />
    </div>
  </button>
);

const SettingsPage: React.FC<SettingsPageProps> = ({ userProfile, onUpdateProfile, onBack }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingField, setEditingField] = useState<null | 'nickname' | 'phone'>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateProfile({ avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveNickname = (newNickname: string) => {
    onUpdateProfile({ nickname: newNickname });
    setEditingField(null);
  };
  
  const handleSavePhone = (newPhone: string) => {
    onUpdateProfile({ phone: newPhone });
    setEditingField(null);
  };
  
  const getModalTitle = () => {
    if (editingField === 'nickname') return '修改昵称';
    if (editingField === 'phone') return '绑定手机';
    return '';
  };

  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">账户设置</h1>
        <div className="w-8"></div>
      </header>
      
      <main className="flex-1 p-4 space-y-3">
        <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
          <SettingsMenuItem label="头像" onClick={handleAvatarClick}>
            <div className="relative">
                {userProfile.avatar ? (
                    <img src={userProfile.avatar} alt="Avatar" className="w-16 h-16 rounded-full object-cover"/>
                ) : (
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                        <UserIcon size={32} className="text-gray-400" />
                    </div>
                )}
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white border-2 border-white">
                    <Camera size={14} />
                </div>
            </div>
          </SettingsMenuItem>
           <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <SettingsMenuItem label="昵称" onClick={() => setEditingField('nickname')}>
             <span className="text-gray-500 text-sm">{userProfile.nickname}</span>
          </SettingsMenuItem>
          <SettingsMenuItem label="绑定手机" onClick={() => setEditingField('phone')}>
            <span className="text-gray-500 text-sm">{userProfile.phone}</span>
          </SettingsMenuItem>
        </div>
      </main>
      
      <Modal isOpen={!!editingField} onClose={() => setEditingField(null)} title={getModalTitle()}>
        {editingField === 'nickname' && (
          <EditNicknameForm
            currentNickname={userProfile.nickname}
            onSave={handleSaveNickname}
            onCancel={() => setEditingField(null)}
          />
        )}
        {editingField === 'phone' && (
          <EditPhoneForm
            currentPhone={userProfile.phone}
            onSave={handleSavePhone}
            onCancel={() => setEditingField(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default SettingsPage;
