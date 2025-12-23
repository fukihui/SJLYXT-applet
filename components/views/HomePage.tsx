
import React, { useState, useEffect } from 'react';
import { MusicTrack, SolarTerm, SpaceType, ExperienceParams, AppConfig, SubscriptionPlan, GuideStep } from '../../types';
import { SOLAR_TERMS, DEFAULT_APP_CONFIG, ICON_MAP } from '../../constants';
import { DataService } from '../../services/dataService';
import { SlidersHorizontal, MoreHorizontal, HelpCircle, Youtube, CheckCircle, Zap, Mail, Phone, Copy, Wind, Sparkles } from 'lucide-react';
import Modal from '../ui/Modal';

interface HomePageProps {
  onPlayTrack: (track: MusicTrack, isPreview?: boolean) => void;
  onStartExperience: (params: ExperienceParams) => void;
  onSelectPlan: (plan: SubscriptionPlan) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onPlayTrack, onStartExperience, onSelectPlan }) => {
  const [selectedSeason, setSelectedSeason] = useState<'spring' | 'summer' | 'autumn' | 'winter'>('spring');
  const [selectedTerm, setSelectedTerm] = useState<SolarTerm | null>(SOLAR_TERMS[0]);
  const [selectedSpace, setSelectedSpace] = useState<SpaceType | null>(null);
  const [breathingIntensity, setBreathingIntensity] = useState(50);
  const [breathingSpeed, setBreathingSpeed] = useState(50);
  const [showAllSpaceTypes, setShowAllSpaceTypes] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [spaceTypes, setSpaceTypes] = useState<SpaceType[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [guideSteps, setGuideSteps] = useState<GuideStep[]>([]);

  useEffect(() => {
    const loadData = async () => {
        const config = await DataService.getAppConfig();
        const spaces = await DataService.getSpaceTypes();
        const plans = await DataService.getSubscriptionPlans();
        const guides = await DataService.getGuideSteps();
        
        setAppConfig(config);
        setSpaceTypes(spaces);
        setSubscriptionPlans(plans);
        setGuideSteps(guides);
        
        if (spaces.length > 0) {
            setSelectedSpace(spaces[0]);
        }
    };
    loadData();
  }, []);

  const seasons: { key: 'spring' | 'summer' | 'autumn' | 'winter'; name: string; color: string; hoverColor: string; }[] = [
    { key: 'spring', name: '春', color: 'from-emerald-400 to-green-500', hoverColor: 'hover:opacity-90' },
    { key: 'summer', name: '夏', color: 'from-rose-400 to-red-500', hoverColor: 'hover:opacity-90' },
    { key: 'autumn', name: '秋', color: 'from-amber-400 to-orange-500', hoverColor: 'hover:opacity-90' },
    { key: 'winter', name: '冬', color: 'from-sky-400 to-blue-500', hoverColor: 'hover:opacity-90' },
  ];

  const handleSeasonSelect = (season: 'spring' | 'summer' | 'autumn' | 'winter') => {
    setSelectedSeason(season);
    const firstTermOfSeason = SOLAR_TERMS.find(term => term.season === season);
    setSelectedTerm(firstTermOfSeason || null);
  };

  const getBreathingLabel = () => {
    let intensityType = '适中';
    if (breathingIntensity <= 33) intensityType = '轻柔';
    else if (breathingIntensity >= 67) intensityType = '强劲';

    let speedType = '适中';
    if (breathingSpeed <= 33) speedType = '缓慢';
    else if (breathingSpeed >= 67) speedType = '快速';

    return `${intensityType}呼吸 · ${speedType}节奏`;
  };

  const handleStartExperience = () => {
    if (selectedTerm && selectedSpace) {
      onStartExperience({
        solarTerm: selectedTerm,
        spaceType: selectedSpace,
        intensity: breathingIntensity,
        speed: breathingSpeed,
      });
    } else {
      alert('请先选择一个节气和空间类型。');
    }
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

  const contactEmail = appConfig?.contactEmail || DEFAULT_APP_CONFIG.contactEmail;
  const contactPhone = appConfig?.contactPhone || DEFAULT_APP_CONFIG.contactPhone;
  const contactWechatId = appConfig?.contactWechatId || DEFAULT_APP_CONFIG.contactWechatId;
  const contactWechatQrUrl = appConfig?.contactWechatQrUrl || DEFAULT_APP_CONFIG.contactWechatQrUrl;

  // --- 动态视觉逻辑 ---
  const breatheDuration = 5 - (breathingSpeed / 100) * 4.2;
  const auraScale = 1.0 + (breathingIntensity / 100) * 0.8;
  const auraOpacity = 0.15 + (breathingIntensity / 100) * 0.55;

  const getSeasonTheme = () => {
    switch(selectedSeason) {
      case 'spring': return { 
          bg: 'bg-emerald-400', 
          glow: 'shadow-[0_0_60px_rgba(52,211,153,0.5)]', 
          pulse: 'from-emerald-400/40 to-teal-300/5',
          wave: '#10b981',
          particle: 'bg-green-300'
      };
      case 'summer': return { 
          bg: 'bg-rose-500', 
          glow: 'shadow-[0_0_60px_rgba(244,63,94,0.5)]', 
          pulse: 'from-rose-500/40 to-orange-300/5',
          wave: '#f43f5e',
          particle: 'bg-rose-300'
      };
      case 'autumn': return { 
          bg: 'bg-amber-500', 
          glow: 'shadow-[0_0_60px_rgba(245,158,11,0.5)]', 
          pulse: 'from-amber-500/40 to-orange-400/5',
          wave: '#f59e0b',
          particle: 'bg-amber-300'
      };
      case 'winter': return { 
          bg: 'bg-sky-500', 
          glow: 'shadow-[0_0_60px_rgba(14,165,233,0.5)]', 
          pulse: 'from-sky-500/40 to-indigo-300/5',
          wave: '#0ea5e9',
          particle: 'bg-sky-300'
      };
    }
  };

  const theme = getSeasonTheme();

  const renderPlanCard = (plan: SubscriptionPlan) => {
      const isHighlight = plan.style === 'highlight';
      const isBusiness = plan.style === 'business';
      let containerClass = "bg-white rounded-xl border border-gray-200 p-5 transition-all hover:shadow-md";
      let titleClass = "text-lg font-bold text-gray-800";
      let descClass = "text-gray-500 mt-1 text-sm";
      let priceClass = "text-3xl font-extrabold text-gray-900";
      let currencyClass = "text-gray-600 font-medium";
      let featureClass = "flex items-center text-sm text-gray-600";
      let iconColor = "text-[var(--color-primary)]";
      let buttonClass = "w-full bg-gray-100 text-gray-800 font-semibold py-2.5 rounded-lg hover:bg-gray-200 transition-colors";

      if (isHighlight) {
          containerClass = "bg-gradient-to-br from-[var(--color-primary)] to-teal-800 rounded-xl shadow-lg p-5 ring-2 ring-green-700/50 relative overflow-hidden";
          titleClass = "text-lg font-bold text-white";
          descClass = "text-white/80 mt-1 text-sm";
          priceClass = "text-3xl font-extrabold text-white";
          currencyClass = "text-white/90 font-medium";
          featureClass = "flex items-center text-sm text-white/90";
          iconColor = "text-white";
          buttonClass = "w-full bg-white text-[var(--color-primary)] font-bold py-2.5 rounded-lg hover:bg-gray-100 transition-colors transform hover:scale-105";
      } else if (isBusiness) {
          buttonClass = "w-full bg-gray-800 text-white font-semibold py-2.5 rounded-lg hover:bg-gray-900 transition-colors";
      }

      return (
        <div key={plan.id} className={containerClass}>
            {plan.isPopular && (
                <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full transform rotate-12 shadow-md">最受欢迎</div>
            )}
            <div className="flex justify-between items-start">
                <div>
                    <h3 className={titleClass}>{plan.name}</h3>
                    <p className={descClass}>{plan.description}</p>
                </div>
                {isBusiness && <Zap size={20} className="text-yellow-500" />}
            </div>
            <div className="my-4">
                <span className={priceClass}>{plan.currency}{plan.price}</span>
                <span className={currencyClass}>{plan.billingCycle}</span>
            </div>
            <ul className="space-y-2 mb-5">
                {plan.features.map((feature, i) => (
                    <li key={i} className={featureClass}>
                        <CheckCircle size={16} className={`${iconColor} mr-2 flex-shrink-0`}/>
                        {feature}
                    </li>
                ))}
            </ul>
            <button onClick={() => onSelectPlan(plan)} className={buttonClass}>{plan.buttonText}</button>
        </div>
      );
  };

  return (
    <>
    <div className="p-4 space-y-8 min-h-full">
      <header className="flex justify-between items-center pt-2">
        <div className="flex items-center space-x-3">
            <img 
                src={appConfig?.logoUrl || DEFAULT_APP_CONFIG.logoUrl} 
                alt="App Logo" 
                className="w-11 h-11 rounded-full object-cover shadow-md" 
            />
            <div>
              <h1 className="text-xl font-bold" style={{ color: appConfig?.titleColor || DEFAULT_APP_CONFIG.titleColor }}>{appConfig?.title || DEFAULT_APP_CONFIG.title}</h1>
              <p className="text-sm" style={{ color: appConfig?.subtitleColor || DEFAULT_APP_CONFIG.subtitleColor }}>{appConfig?.subtitle || DEFAULT_APP_CONFIG.subtitle}</p>
            </div>
        </div>
      </header>

      {/* Seasons & Solar Terms */}
      <section className="bg-[var(--color-surface)] p-4 rounded-2xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4 text-[var(--color-text-primary)]">节气声景</h2>
        <div className="flex justify-around items-center bg-[var(--color-background)] p-2 rounded-xl mb-5">
          {seasons.map(s => (
            <button
              key={s.key}
              onClick={() => handleSeasonSelect(s.key)}
              className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold transition-all duration-300 transform bg-gradient-to-br ${s.hoverColor} ${
                selectedSeason === s.key 
                  ? `${s.color} text-white shadow-lg scale-110 ring-2 ring-white/50` 
                  : `bg-gray-200 text-gray-700 opacity-60 hover:opacity-100`
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div key={selectedSeason} className="grid grid-cols-3 gap-4 px-1">
          {SOLAR_TERMS.filter(term => term.season === selectedSeason).map((term, index) => (
            <button
                key={term.name}
                onClick={() => setSelectedTerm(term)}
                className={`relative flex flex-col items-center justify-center h-24 rounded-2xl transition-all duration-300 transform cursor-pointer focus:outline-none animate-fade-in-up active:scale-95
                ${selectedTerm?.name === term.name 
                    ? 'bg-gradient-to-br from-[var(--color-primary)] to-[#15803d] text-white shadow-xl scale-105 ring-2 ring-[var(--color-secondary)] ring-offset-2' 
                    : 'bg-white text-[var(--color-text-secondary)] hover:bg-gray-50 hover:shadow-md hover:scale-105 border border-gray-100'}`
                }
                style={{ animationDelay: `${index * 50}ms` }}
            >
                <div className={`transition-all duration-300 transform ${selectedTerm?.name === term.name ? 'scale-125 mb-1' : 'opacity-70 scale-100'}`}>
                    {term.icon}
                </div>
                <span className={`text-sm mt-1 transition-all duration-300 ${selectedTerm?.name === term.name ? 'font-bold opacity-100 tracking-wide' : 'font-medium opacity-80'}`}>
                    {term.name}
                </span>
                 {selectedTerm?.name === term.name && (
                    <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[var(--color-secondary)] rounded-full animate-pulse shadow-[0_0_8px_var(--color-secondary)]"></span>
                )}
            </button>
          ))}
        </div>
      </section>

      {/* Space Types */}
      <section className="bg-[var(--color-surface)] p-4 rounded-2xl shadow-sm">
        <h2 className="text-lg font-semibold mb-4 text-[var(--color-text-primary)]">空间类型</h2>
        {spaceTypes.length === 0 ? (
             <div className="text-center text-gray-400 py-4">加载中...</div>
        ) : (
            <>
                <div className={`grid ${showAllSpaceTypes ? 'grid-cols-4' : 'grid-cols-5'} gap-3 text-center`}>
                {(showAllSpaceTypes ? spaceTypes : spaceTypes.slice(0, 4)).map(space => {
                    const IconComponent = ICON_MAP[space.iconName] || HelpCircle;
                    return (
                        <div key={space.id} onClick={() => setSelectedSpace(space)} className={`p-2 rounded-xl cursor-pointer transition-all duration-200 flex flex-col items-center justify-center aspect-square ${selectedSpace?.id === space.id ? 'bg-green-100 text-[var(--color-primary)]' : 'bg-[var(--color-background)] hover:bg-gray-200'}`}>
                        <div className={`transition-colors text-2xl ${selectedSpace?.id === space.id ? 'text-[var(--color-primary)]' : 'text-gray-600'}`}>
                            <IconComponent size={24} />
                        </div>
                        <span className="text-xs text-gray-600 mt-2 font-medium truncate w-full">{space.name}</span>
                        </div>
                    );
                })}
                {!showAllSpaceTypes && spaceTypes.length > 4 && (
                    <div onClick={() => setShowAllSpaceTypes(true)} className="p-2 rounded-xl cursor-pointer transition-all duration-200 bg-[var(--color-background)] hover:bg-gray-200 flex flex-col items-center justify-center aspect-square">
                    <div className="text-2xl text-gray-600"><MoreHorizontal size={24} /></div>
                    <span className="text-xs text-gray-600 mt-2 font-medium">更多</span>
                    </div>
                )}
                </div>
                {showAllSpaceTypes && spaceTypes.length > 4 && (
                <div className="mt-4">
                    <button onClick={() => setShowAllSpaceTypes(false)} className="w-full text-sm text-center text-[var(--color-primary)] font-semibold py-2 bg-green-100 rounded-lg hover:bg-green-200 transition-colors">收起</button>
                </div>
                )}
            </>
        )}
      </section>

      {/* Breathing Rhythm Adjustment - Enhanced Layering */}
      <section className="bg-[var(--color-surface)] rounded-3xl shadow-xl p-8 space-y-8 relative overflow-hidden group">
        
        {/* Layer 0: Dynamic Background Effects */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            {/* Main Ambient Glow */}
            <div 
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] rounded-full blur-[100px] bg-gradient-to-tr ${theme?.pulse} transition-colors duration-1000`}
                style={{
                    animation: `auraPulse ${breatheDuration}s ease-in-out infinite alternate`,
                    transform: `translate(-50%, -50%) scale(${auraScale * 0.8})`,
                    opacity: auraOpacity * 0.3
                }}
            ></div>
            
            {/* Wave Layer */}
            <div className="absolute bottom-0 left-0 right-0 h-32 opacity-20 pointer-events-none translate-y-4">
                <svg viewBox="0 0 1440 320" className="absolute bottom-0 w-full h-full" preserveAspectRatio="none">
                    <path 
                        fill={theme?.wave} 
                        fillOpacity="1" 
                        d="M0,160L48,176C96,192,192,224,288,224C384,224,480,192,576,165.3C672,139,768,117,864,128C960,139,1056,181,1152,186.7C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                        style={{
                            animation: `waveFlow ${breatheDuration}s ease-in-out infinite`,
                            transform: `translateY(${50 - breathingIntensity/2}px)`
                        }}
                    ></path>
                </svg>
            </div>
        </div>

        <style>{`
          @keyframes auraPulse {
            from { transform: translate(-50%, -50%) scale(0.7); opacity: 0.2; filter: blur(60px); }
            to { transform: translate(-50%, -50%) scale(var(--aura-scale, 1.2)); opacity: 0.6; filter: blur(100px); }
          }
          @keyframes waveFlow {
            0% { d: path("M0,160L48,176C96,192,192,224,288,224C384,224,480,192,576,165.3C672,139,768,117,864,128C960,139,1056,181,1152,186.7C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"); }
            50% { d: path("M0,192L48,197.3C96,203,192,213,288,192C384,171,480,117,576,106.7C672,96,768,128,864,144C960,160,1056,160,1152,144C1248,128,1344,96,1392,80L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"); }
            100% { d: path("M0,160L48,176C96,192,192,224,288,224C384,224,480,192,576,165.3C672,139,768,117,864,128C960,139,1056,181,1152,186.7C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"); }
          }
          @keyframes coreOrb {
            from { transform: scale(1); opacity: 0.7; }
            to { transform: scale(var(--orb-scale)); opacity: 1; }
          }
          @keyframes spinSlow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>

        {/* Layer 20: UI and Text (Ensured to be above dynamic effects) */}
        <div className="relative z-20 space-y-8">
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] flex items-center">
                <Wind size={20} className="mr-2 text-gray-400" /> 呼吸节奏调节
            </h2>

            <div className="space-y-8">
              <div>
                <div className="flex justify-between items-center mb-4">
                    <label className="text-sm font-bold text-gray-600 uppercase tracking-tight">呼吸强度</label>
                    <span className="text-xs font-mono bg-white/50 px-2 py-0.5 rounded shadow-inner">{breathingIntensity}%</span>
                </div>
                <div className="relative group/slider">
                  <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={breathingIntensity}
                      onChange={(e) => setBreathingIntensity(Number(e.target.value))}
                      className="w-full breathing-slider"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-widest px-1">
                  <span>轻柔</span>
                  <span>适中</span>
                  <span>强劲</span>
                </div>
              </div>

              <div>
                 <div className="flex justify-between items-center mb-4">
                    <label className="text-sm font-bold text-gray-600 uppercase tracking-tight">节奏速度</label>
                    <span className="text-xs font-mono bg-white/50 px-2 py-0.5 rounded shadow-inner">{breathingSpeed}%</span>
                </div>
                <div className="relative group/slider">
                  <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={breathingSpeed}
                      onChange={(e) => setBreathingSpeed(Number(e.target.value))}
                      className="w-full breathing-slider"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-widest px-1">
                  <span>缓慢</span>
                  <span>适中</span>
                  <span>快速</span>
                </div>
              </div>
            </div>
        </div>
        
        {/* Layer 10 & Visualizer Core */}
        <div className="flex flex-col items-center justify-center h-52 relative">
            <div className="relative w-32 h-32 flex items-center justify-center">
                {/* Core Aura Orb (Layer 0 within this context) */}
                <div 
                    className={`absolute inset-0 rounded-full transition-all duration-1000 z-0 ${theme?.bg} ${theme?.glow}`}
                    style={{
                        '--orb-scale': auraScale,
                        '--aura-scale': auraScale * 1.5,
                        animation: `coreOrb ${breatheDuration}s ease-in-out infinite alternate`,
                    } as React.CSSProperties}
                ></div>

                {/* Decorative Rings (Layer 5) */}
                <div className="absolute inset-0 border border-white/20 rounded-full animate-[spinSlow_15s_linear_infinite] pointer-events-none z-[5]"></div>

                {/* Icon Core (Layer 10) */}
                <div className="relative z-10 bg-white/90 backdrop-blur-md rounded-full w-14 h-14 flex items-center justify-center shadow-xl border border-white/50 group-hover:scale-110 transition-transform">
                    <Wind size={24} className="text-gray-400 animate-pulse" />
                </div>

                {/* Particles (Layer 5) */}
                <div className="absolute inset-0 pointer-events-none opacity-40 z-[5]">
                    {[...Array(6)].map((_, i) => (
                        <div 
                            key={i}
                            className={`absolute w-1 h-1 rounded-full ${theme?.particle}`}
                            style={{
                                top: `${Math.random() * 100}%`,
                                left: `${Math.random() * 100}%`,
                                animation: `fadeIn ${1 + Math.random()}s ease-out infinite alternate`,
                                animationDelay: `${Math.random() * 2}s`
                            }}
                        ></div>
                    ))}
                </div>
            </div>
            
            {/* Status Label (Ensure this is above visualizer elements) */}
            <p className="mt-8 text-xs font-black tracking-[0.2em] text-gray-500 uppercase flex items-center relative z-20 bg-white/30 backdrop-blur-sm px-4 py-1 rounded-full border border-white/20">
                <Sparkles size={12} className="mr-2 text-yellow-400" /> {getBreathingLabel()}
            </p>
        </div>

        {/* Bottom Scene Indicator (Layer 20) */}
        <div className="text-center pt-2 relative z-20">
          <p className="text-xs font-medium text-gray-500 mb-6 bg-white/50 backdrop-blur-md py-2 px-4 rounded-full border border-white/50 inline-block shadow-sm">
            当前场景: <span className="text-gray-800 font-bold">{selectedTerm?.name}</span> · <span className="text-gray-800 font-bold">{selectedSpace?.name || '未选择'}</span>
          </p>
          <div className="flex justify-center items-center space-x-4">
            <button 
              onClick={handleStartExperience}
              className="bg-gray-900 text-white font-black py-4 px-12 rounded-2xl shadow-2xl hover:bg-black transition-all transform hover:scale-[1.03] active:scale-95 tracking-widest uppercase text-sm">
                开始声景体验
            </button>
            <button 
              onClick={() => setIsHelpModalOpen(true)}
              className="w-12 h-12 flex items-center justify-center bg-white border border-gray-100 text-gray-400 rounded-2xl shadow-sm hover:text-gray-600 transition-all hover:shadow-md"
              aria-label="操作指南"
            >
              <HelpCircle size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* Subscription Plans Section */}
       <section className="bg-[var(--color-surface)] p-4 rounded-2xl shadow-sm">
        <div className="flex justify-between items-center mb-4 px-2">
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">订阅计划</h2>
          <button onClick={() => setIsContactModalOpen(true)} className="text-sm font-medium text-[var(--color-primary)] hover:text-[var(--color-primary-dark)]">了解更多 &rarr;</button>
        </div>
        <div className="space-y-4">
            {subscriptionPlans.length === 0 ? (
                <div className="text-center text-gray-400 py-6">加载中...</div>
            ) : (
                subscriptionPlans.map(plan => renderPlanCard(plan))
            )}
        </div>
      </section>
    </div>
    
    <Modal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} title="操作指南">
         <div className="space-y-4 text-gray-600">
          {guideSteps.length === 0 ? (
              <p className="text-center py-4 text-gray-400">加载中...</p>
          ) : (
              guideSteps.map((step) => (
                  <div key={step.id}>
                      <h4 className="font-semibold text-gray-800 mb-1">{step.title}</h4>
                      <p>{step.content}</p>
                  </div>
              ))
          )}
          <div className="pt-4">
             <button 
              onClick={() => alert('正在加载视频教程...')}
              className="w-full flex items-center justify-center space-x-2 bg-red-500 text-white font-semibold py-3 rounded-lg hover:bg-red-600 transition-colors"
            >
              <Youtube size={20} />
              <span>观看视频教程</span>
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} title="联系客服">
        <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <Mail size={20} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">企业邮箱</p>
                        <p className="font-medium text-gray-900 select-all">{contactEmail}</p>
                    </div>
                </div>
                <button onClick={() => handleCopy(contactEmail)} className="p-2 text-gray-400 hover:text-[var(--color-primary)] transition-colors">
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
                        <p className="font-medium text-gray-900 select-all">{contactPhone}</p>
                    </div>
                </div>
                <button onClick={() => handleCopy(contactPhone)} className="p-2 text-gray-400 hover:text-[var(--color-primary)] transition-colors">
                    <Copy size={18} />
                </button>
            </div>
            <div className="bg-white border-2 border-dashed border-gray-200 p-6 rounded-xl text-center">
                <p className="text-sm font-bold text-gray-800 mb-4">微信专属客服</p>
                <div className="relative inline-block bg-white p-2 rounded-lg shadow-sm border border-gray-100 mb-3">
                    <img src={contactWechatQrUrl} alt="WeChat QR Code" className="w-32 h-32 object-contain" />
                </div>
                <p className="text-xs text-gray-400 mb-4">长按识别或保存二维码</p>
                <div className="flex items-center justify-center space-x-2 bg-gray-50 py-2 px-4 rounded-lg inline-flex">
                    <span className="text-sm text-gray-600">微信号：<span className="font-medium text-gray-900 select-all">{contactWechatId}</span></span>
                    <button onClick={() => handleCopy(contactWechatId)} className="text-[var(--color-primary)] ml-1"><Copy size={14} /></button>
                </div>
            </div>
            <p className="text-xs text-center text-gray-400 pt-2">工作时间：周一至周日 9:00 - 18:00</p>
        </div>
    </Modal>
    </>
  );
};

export default HomePage;
