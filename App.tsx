
import React, { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Page, Template, MusicTrack, ExperienceParams, UserProfile, Notice, SubscriptionPlan } from './types';
import { ORDERS } from './constants'; 
import { DataService } from './services/dataService';
import BottomNav from './components/layout/BottomNav';
import FloatingPlayer from './components/layout/FloatingPlayer';
import HomePage from './components/views/HomePage';
import MarketPage from './components/views/MarketPage';
import ProfilePage from './components/views/ProfilePage';
import DetailPage from './components/views/DetailPage';
import SoundExperiencePage from './components/views/SoundExperiencePage';
import SettingsPage from './components/views/SettingsPage';
import OrderHistoryPage from './components/views/OrderHistoryPage';
import FavoritesPage from './components/views/FavoritesPage';
import HistoryPage from './components/views/HistoryPage';
import HelpCenterPage from './components/views/HelpCenterPage';
import AboutUsPage from './components/views/AboutUsPage';
import NoticePage from './components/views/NoticePage';
import FeedbackPage from './components/views/FeedbackPage';
import PlanDetailPage from './components/views/PlanDetailPage';
import LegalPage from './components/views/LegalPage'; 
import AdminLoginModal from './components/ui/AdminLoginModal';
import LoginModal from './components/ui/LoginModal';
import KickedOutModal from './components/ui/KickedOutModal';

interface AppProps {
  onEnterAdmin?: () => void;
}

const App: React.FC<AppProps> = ({ onEnterAdmin }) => {
  useEffect(() => {
    DataService.init();
  }, []);

  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isKickedOut, setIsKickedOut] = useState(false);
  
  const [templates, setTemplates] = useState<Template[]>([]);
  const [allTracks, setAllTracks] = useState<MusicTrack[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [orders, setOrders] = useState(ORDERS);

  const [userProfile, setUserProfile] = useState<UserProfile>({
    avatar: '', 
    nickname: '游客',
    phone: '',
    id: ''
  });

  const scrollContainerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkLogin = async () => {
        const loggedIn = DataService.isLoggedIn();
        setIsLoggedIn(loggedIn);
        if (loggedIn) {
            const userId = DataService.getCurrentUserId();
            const sessId = DataService.getActiveSessionId();
            setCurrentSessionId(sessId);
            if (userId) {
                const user = await DataService.getUser(userId);
                if (user) setUserProfile(user);
            }
        }
    };
    checkLogin();
  }, []);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'APP_ACTIVE_SESSION' && e.newValue) {
            if (isLoggedIn && currentSessionId && e.newValue !== currentSessionId) {
                setIsKickedOut(true);
            }
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [isLoggedIn, currentSessionId]);

  const handleForcedLogoutConfirm = () => {
      setIsLoggedIn(false);
      setCurrentSessionId(null);
      setIsKickedOut(false);
      setUserProfile({ avatar: '', nickname: '游客', phone: '', id: '' });
      DataService.logout();
      setCurrentPage(Page.Home);
      setSelectedTemplate(null);
  };

  useEffect(() => {
    const loadData = async () => {
        const [loadedTemplates, loadedTracks, loadedNotices, loadedOrders] = await Promise.all([
            DataService.getTemplates(),
            DataService.getMusicTracks(),
            DataService.getNotices(),
            DataService.getOrders()
        ]);
        setTemplates(loadedTemplates || []);
        setAllTracks(loadedTracks || []);
        setNotices(loadedNotices || []);
        setOrders(loadedOrders || []);
        if (loadedTracks && loadedTracks.length > 0 && !currentTrack) setCurrentTrack(loadedTracks[0]);
    };
    loadData();
  }, []);

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false); 
  const [favorites, setFavorites] = useState<number[]>([]);
  const [history, setHistory] = useState<number[]>([]);
  const [isExperienceActive, setIsExperienceActive] = useState(false);
  const [experienceParams, setExperienceParams] = useState<ExperienceParams | null>(null);
  const [showSettingsPage, setShowSettingsPage] = useState(false);
  const [showOrderHistoryPage, setShowOrderHistoryPage] = useState(false);
  const [showFavoritesPage, setShowFavoritesPage] = useState(false);
  const [showHistoryPage, setShowHistoryPage] = useState(false);
  const [showHelpCenterPage, setShowHelpCenterPage] = useState(false);
  const [showAboutUsPage, setShowAboutUsPage] = useState(false);
  const [showNoticePage, setShowNoticePage] = useState(false);
  const [showFeedbackPage, setShowFeedbackPage] = useState(false);
  const [legalPageType, setLegalPageType] = useState<'agreement' | 'policy' | null>(null); 
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [isPlayerMinimized, setIsPlayerMinimized] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  // 核心置顶逻辑：通过 Key 强制重置
  const getViewKey = () => {
      if (legalPageType) return `legal-${legalPageType}`;
      if (selectedTemplate) return `detail-${selectedTemplate.id}`;
      if (selectedPlan) return `plan-${selectedPlan.id}`;
      if (isExperienceActive) return 'exp';
      if (showSettingsPage) return 'settings';
      if (showOrderHistoryPage) return 'orders';
      if (showFavoritesPage) return 'favs';
      if (showHistoryPage) return 'hist';
      if (showHelpCenterPage) return 'help';
      if (showAboutUsPage) return 'about';
      if (showNoticePage) return 'notice';
      if (showFeedbackPage) return 'feedback';
      return `main-${currentPage}`;
  };

  useLayoutEffect(() => {
    if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
    }
  }, [getViewKey()]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
  
    const handleTimeUpdateForPreview = () => {
      if (audio.currentTime >= 30) {
        audio.pause();
        setIsPlaying(false);
        // Optional: show a message that preview has ended
      }
    };
  
    const controlPlayback = async () => {
      // Always remove listener before deciding to add it again
      audio.removeEventListener('timeupdate', handleTimeUpdateForPreview);
  
      if (!currentTrack || !currentTrack.src) {
        audio.pause();
        audio.src = '';
        if (isPlaying) setIsPlaying(false);
        return;
      }
  
      const targetSrc = currentTrack.src;
  
      if (audio.src !== targetSrc) {
        audio.pause();
        audio.src = targetSrc;
        audio.currentTime = 0; // Always reset time for new track
        audio.load();
      }
  
      if (isPlaying) {
        try {
          // If starting playback in preview mode, ensure time is at 0
          if (isPreviewMode && audio.currentTime >= 30) {
            audio.currentTime = 0;
          }
  
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            await playPromise;
          }
  
          // If playback started successfully in preview mode, set up the limiter
          if (isPreviewMode) {
            audio.addEventListener('timeupdate', handleTimeUpdateForPreview);
          }
        } catch (error: any) {
          console.error("Playback error:", error);
          setIsPlaying(false);
        }
      } else {
        audio.pause();
      }
    };
  
    controlPlayback();
  
    // Cleanup function
    return () => {
      if (audio) {
        audio.removeEventListener('timeupdate', handleTimeUpdateForPreview);
      }
    };
  }, [isPlaying, currentTrack, isPreviewMode]);

  const handlePlayTrack = useCallback((track: MusicTrack, isPreview: boolean = false) => {
    if (currentTrack?.id === track.id) {
        setIsPlaying(prev => !prev);
    } else {
        if (!track.src) {
            alert('该曲目暂无有效音频资源');
            return;
        }
        setCurrentTrack(track);
        setIsPlaying(true);
        setIsPreviewMode(isPreview);
        setHistory(prev => [track.id, ...prev.filter(id => id !== track.id)]);
    }
  }, [currentTrack]);

  const renderPage = () => {
    const favoriteTracks = favorites.map(id => allTracks.find(t => t.id === id)).filter(Boolean) as MusicTrack[];
    const historyTracks = history.map(id => allTracks.find(t => t.id === id)).filter(Boolean) as MusicTrack[];

    if (legalPageType) return <LegalPage type={legalPageType} onBack={() => setLegalPageType(null)} />;
    if (showAboutUsPage) return <AboutUsPage onBack={() => setShowAboutUsPage(false)} />;
    if (showHelpCenterPage) return <HelpCenterPage onBack={() => setShowHelpCenterPage(false)} />;
    if (showFeedbackPage) return <FeedbackPage onBack={() => setShowFeedbackPage(false)} isLoggedIn={isLoggedIn} onLoginRequired={() => setShowLoginModal(true)} />;
    if (showHistoryPage) return <HistoryPage historyTracks={historyTracks} onBack={() => setShowHistoryPage(false)} onPlayTrack={handlePlayTrack} onClearHistory={() => setHistory([])} currentTrack={currentTrack} isPlaying={isPlaying} />;
    if (showFavoritesPage) return <FavoritesPage favoriteTracks={favoriteTracks} onBack={() => setShowFavoritesPage(false)} onPlayTrack={handlePlayTrack} onPlayAll={() => favoriteTracks.length > 0 && handlePlayTrack(favoriteTracks[0])} currentTrack={currentTrack} isPlaying={isPlaying} />;
    
    if (showNoticePage) return <NoticePage notices={notices} onBack={() => setShowNoticePage(false)} />;
    if (showOrderHistoryPage) return <OrderHistoryPage orders={orders} onBack={() => setShowOrderHistoryPage(false)} />;
    if (showSettingsPage) return <SettingsPage userProfile={userProfile} onUpdateProfile={(data) => setUserProfile(prev => ({...prev, ...data}))} onBack={() => setShowSettingsPage(false)} />;
    if (isExperienceActive && experienceParams) return <SoundExperiencePage params={experienceParams} onClose={() => setIsExperienceActive(false)} onPlayTrack={handlePlayTrack} />;
    
    if (selectedTemplate) return (
        <DetailPage 
            template={selectedTemplate} 
            onClose={() => setSelectedTemplate(null)} 
            onPlayTrack={handlePlayTrack} 
            currentTrack={currentTrack} 
            isPlaying={isPlaying} 
            allTracks={allTracks}
            isLoggedIn={isLoggedIn}
            onLoginRequired={() => setShowLoginModal(true)}
        />
    );
    
    if (selectedPlan) return <PlanDetailPage plan={selectedPlan} onBack={() => setSelectedPlan(null)} isLoggedIn={isLoggedIn} onLoginRequired={() => setShowLoginModal(true)} />;

    switch (currentPage) {
      case Page.Home: return <HomePage onPlayTrack={handlePlayTrack} onStartExperience={(p) => { setExperienceParams(p); setIsExperienceActive(true); }} onSelectPlan={setSelectedPlan} />;
      case Page.Market: return <MarketPage onSelectTemplate={setSelectedTemplate} templates={templates} />;
      case Page.Profile: return <ProfilePage userProfile={userProfile} favorites={favoriteTracks} enableNotices={true} isLoggedIn={isLoggedIn} onLogin={() => setShowLoginModal(true)} onNavigateToSettings={() => setShowSettingsPage(true)} onNavigateToOrderHistory={() => setShowOrderHistoryPage(true)} onNavigateToFavorites={() => setShowFavoritesPage(true)} onNavigateToHistory={() => setShowHistoryPage(true)} onNavigateToNotice={() => setShowNoticePage(true)} onNavigateToHelpCenter={() => setShowHelpCenterPage(true)} onNavigateToFeedback={() => setShowFeedbackPage(true)} onNavigateToAboutUs={() => setShowAboutUsPage(true)} onNavigateToAdminLogin={() => setShowAdminLoginModal(true)} />;
      default: return <HomePage onPlayTrack={handlePlayTrack} onStartExperience={(p) => { setExperienceParams(p); setIsExperienceActive(true); }} onSelectPlan={setSelectedPlan} />;
    }
  };

  const showBottomNav = !isKickedOut && !legalPageType && !selectedPlan && !selectedTemplate && !isExperienceActive && !showSettingsPage && !showOrderHistoryPage && !showFavoritesPage && !showHistoryPage && !showHelpCenterPage && !showAboutUsPage && !showNoticePage && !showFeedbackPage;
  const showPlayer = !isKickedOut && !!currentTrack && !legalPageType && !showSettingsPage && !showOrderHistoryPage && !showFavoritesPage && !showHistoryPage && !showHelpCenterPage && !showAboutUsPage && !showNoticePage && !showFeedbackPage;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[var(--color-background)] shadow-2xl flex flex-col relative text-[var(--color-text-primary)]">
      <main 
        key={getViewKey()}
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden" 
        style={{ paddingBottom: showBottomNav ? (showPlayer ? '150px' : '80px') : (showPlayer ? '90px' : '0') }}
      >
        {renderPage()}
      </main>
      {showPlayer && currentTrack && (
        <FloatingPlayer 
          track={currentTrack} 
          isPlaying={isPlaying} 
          onTogglePlay={() => setIsPlaying(prev => !prev)}
          isFavorite={favorites.includes(currentTrack.id)}
          onToggleFavorite={() => setFavorites(prev => prev.includes(currentTrack.id) ? prev.filter(id => id !== currentTrack.id) : [...prev, currentTrack.id])}
          onMinimizeChange={setIsPlayerMinimized}
          isLoggedIn={isLoggedIn}
          onLoginRequired={() => setShowLoginModal(true)}
        />
      )}
      {showBottomNav && <BottomNav currentPage={currentPage} setCurrentPage={setCurrentPage} />}
      <AdminLoginModal 
        isOpen={showAdminLoginModal} 
        onClose={() => setShowAdminLoginModal(false)} 
        onLoginSuccess={() => { 
            setShowAdminLoginModal(false);
            if (onEnterAdmin) {
                onEnterAdmin();
            } else {
                const url = new URL(window.location.href); 
                url.searchParams.set('view', 'admin'); 
                window.history.pushState({}, '', url.toString()); 
                window.location.href = url.toString();
            }
        }} 
      />
      <LoginModal isOpen={showLoginModal && !legalPageType} onClose={() => setShowLoginModal(false)} onLoginSuccess={(data) => { setUserProfile(data.user); setIsLoggedIn(true); setCurrentSessionId(data.sessionId); setShowLoginModal(false); }} onViewLegal={setLegalPageType} />
      <KickedOutModal isOpen={isKickedOut} onConfirm={handleForcedLogoutConfirm} />
      <audio ref={audioRef} onEnded={() => setIsPlaying(false)} className="hidden" />
    </div>
  );
};

export default App;
