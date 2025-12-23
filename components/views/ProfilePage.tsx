
import React, { useState, useRef, useEffect } from 'react';
import { MusicTrack, UserProfile } from '../../types';
import { ChevronRight, Heart, History, ListMusic, LogOut, MessageSquare, Shield, Star, Settings, User as UserIcon, MessageSquarePlus, LayoutDashboard, LogIn } from 'lucide-react';

interface ProfilePageProps {
  favorites: MusicTrack[];
  userProfile: UserProfile;
  enableNotices: boolean;
  isLoggedIn: boolean;
  onLogin: () => void;
  onNavigateToSettings: () => void;
  onNavigateToOrderHistory: () => void;
  onNavigateToFavorites: () => void;
  onNavigateToHistory: () => void;
  onNavigateToNotice: () => void;
  onNavigateToHelpCenter: () => void;
  onNavigateToFeedback: () => void;
  onNavigateToAboutUs: () => void;
  onNavigateToAdminLogin: () => void;
}

const ProfileMenuItem: React.FC<{ icon: React.ReactElement; label: string; value?: string, onClick?: () => void }> = ({ icon, label, value, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center p-4 bg-transparent hover:bg-gray-50/50 transition-colors">
    <div className="text-[var(--color-primary)]">{icon}</div>
    <span className="ml-4 text-[var(--color-text-primary)] font-medium">{label}</span>
    <span className="ml-auto text-[var(--color-text-secondary)] text-sm">{value}</span>
    <ChevronRight size={20} className="text-gray-400 ml-2" />
  </button>
);

const ProfilePage: React.FC<ProfilePageProps> = ({ 
    favorites, 
    userProfile, 
    enableNotices, 
    isLoggedIn,
    onLogin,
    onNavigateToSettings, 
    onNavigateToOrderHistory, 
    onNavigateToFavorites, 
    onNavigateToHistory, 
    onNavigateToNotice, 
    onNavigateToHelpCenter, 
    onNavigateToFeedback, 
    onNavigateToAboutUs, 
    onNavigateToAdminLogin 
}) => {
  const [adminClickCount, setAdminClickCount] = useState(0);
  const adminClickTimer = useRef<number | null>(null);

  useEffect(() => {
    // 组件卸载时清除计时器
    return () => {
      if (adminClickTimer.current) {
        clearTimeout(adminClickTimer.current);
      }
    };
  }, []);

  const handleAdminEntryClick = () => {
    if (adminClickTimer.current) {
      clearTimeout(adminClickTimer.current);
    }

    const newCount = adminClickCount + 1;
    setAdminClickCount(newCount);

    if (newCount >= 7) {
      onNavigateToAdminLogin();
      setAdminClickCount(0); // 重置计数
    } else {
      // 如果2秒内没有继续点击，则重置计数
      adminClickTimer.current = window.setTimeout(() => {
        setAdminClickCount(0);
      }, 2000);
    }
  };

  return (
    <div className="bg-[var(--color-background)] min-h-full pb-6">
      <div className="p-6 bg-gradient-to-b from-green-800 to-[var(--color-primary)] text-white relative rounded-b-3xl">
        {isLoggedIn && (
            <button onClick={onNavigateToSettings} className="absolute top-6 right-5 text-white/80 hover:text-white transition-colors">
            <Settings size={22} />
            </button>
        )}
        
        <div 
          className="flex items-center space-x-4 pt-8 pb-4 cursor-pointer"
          onClick={handleAdminEntryClick}
        >
          <div className="relative">
            {isLoggedIn && userProfile.avatar ? (
              <img src={userProfile.avatar} alt="User Avatar" className="w-20 h-20 rounded-full object-cover border-4 border-white/30" />
            ) : (
              <div className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center bg-white/10">
                    <UserIcon size={40} strokeWidth={1.5} />
              </div>
            )}
          </div>
          <div className="space-y-1">
            {isLoggedIn ? (
                <>
                    <div className="flex items-center gap-2 text-left">
                        <h2 className="text-2xl font-bold">{userProfile.nickname}</h2>
                    </div>
                    <p className="text-sm opacity-80 bg-white/10 px-2 py-0.5 rounded-full inline-block">ID: {userProfile.id}</p>
                </>
            ) : (
                <button onClick={onLogin} className="text-left">
                    <h2 className="text-2xl font-bold flex items-center">
                        点击登录/注册 <ChevronRight size={24} className="ml-1 opacity-70" />
                    </h2>
                    <p className="text-sm opacity-80">登录后体验完整功能</p>
                </button>
            )}
          </div>
        </div>
      </div>


      <div className="p-4 space-y-3 -mt-4">
        {/* User Specific Data */}
        <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
          <ProfileMenuItem icon={<ListMusic size={22} />} label="订单记录" onClick={isLoggedIn ? onNavigateToOrderHistory : onLogin} />
          <ProfileMenuItem icon={<Heart size={22} />} label="我的收藏" value={`${favorites.length} 首`} onClick={isLoggedIn ? onNavigateToFavorites : onLogin} />
          <ProfileMenuItem icon={<History size={22} />} label="播放历史" onClick={isLoggedIn ? onNavigateToHistory : onLogin} />
        </div>

        {/* Public / System Info */}
        <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
          {enableNotices && (
            <ProfileMenuItem icon={<MessageSquare size={22} />} label="公告" onClick={onNavigateToNotice} />
          )}
          <ProfileMenuItem icon={<Shield size={22} />} label="帮助中心" onClick={onNavigateToHelpCenter} />
          <ProfileMenuItem icon={<MessageSquarePlus size={22} />} label="建议反馈" onClick={isLoggedIn ? onNavigateToFeedback : onLogin} />
          <ProfileMenuItem icon={<LogOut size={22} />} label="关于我们" onClick={onNavigateToAboutUs} />
        </div>
        
        {!isLoggedIn && (
            <div className="p-2">
                <button 
                    onClick={onLogin} 
                    className="w-full bg-[var(--color-primary)] text-white py-3 rounded-xl font-bold shadow-md hover:bg-[var(--color-primary-dark)] transition-colors flex items-center justify-center"
                >
                    <LogIn size={20} className="mr-2" />
                    立即登录
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
