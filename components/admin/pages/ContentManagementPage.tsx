
import React, { useState, useEffect, useRef } from 'react';
import { Template, MusicTrack, Notice, SpaceType, HelpCenterCategory, AboutUsData, LegalContent, GuideStep, SubscriptionPlan } from '../../../types';
import { DataService } from '../../../services/dataService';
import { Plus, Edit, Trash2, X, Music, Video, FileText, Image as ImageIcon, CheckCircle, Grid, Film, Paperclip, UploadCloud, ChevronRight, PlayCircle, Music2, HelpCircle, Info, ShieldAlert, Save, BookOpen, ListOrdered, Search, Loader2 } from 'lucide-react';
import Modal from '../../ui/Modal';
import { ICON_MAP } from '../../../constants';

const ContentManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [musicTracks, setMusicTracks] = useState<MusicTrack[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [spaceTypes, setSpaceTypes] = useState<SpaceType[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  
  // 内容状态
  const [helpCenter, setHelpCenter] = useState<HelpCenterCategory[]>([]);
  const [aboutUs, setAboutUs] = useState<AboutUsData | null>(null);
  const [legal, setLegal] = useState<LegalContent | null>(null);
  const [guideSteps, setGuideSteps] = useState<GuideStep[]>([]);

  // 弹窗控制
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Partial<Template>>({});
  const [templateSubTab, setTemplateSubTab] = useState<'basic' | 'content'>('basic');
  
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Partial<Notice>>({});
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [editingMusic, setEditingMusic] = useState<Partial<MusicTrack>>({});
  const [isSpaceTypeModalOpen, setIsSpaceTypeModalOpen] = useState(false);
  const [editingSpaceType, setEditingSpaceType] = useState<Partial<SpaceType>>({});
  
  // 操作指南弹窗
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState<Partial<GuideStep>>({});
  
  // 订阅计划弹窗
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Partial<SubscriptionPlan>>({});

  // 模版附件管理辅助状态
  const [isBatchMusicModalOpen, setIsBatchMusicModalOpen] = useState(false);
  const [stagedTracks, setStagedTracks] = useState<Partial<MusicTrack & { file: File }>[]>([]);
  const [isUploadingBatch, setIsUploadingBatch] = useState(false);

  // Refs
  const templateCoverInputRef = useRef<HTMLInputElement>(null);
  const noticeImageInputRef = useRef<HTMLInputElement>(null);
  const videoThumbnailRef = useRef<HTMLInputElement>(null);
  const pdfFileRef = useRef<HTMLInputElement>(null);
  const spaceIconInputRef = useRef<HTMLInputElement>(null);
  const singleMusicFileRef = useRef<HTMLInputElement>(null);
  const singleMusicCoverRef = useRef<HTMLInputElement>(null);
  const batchMusicInputRef = useRef<HTMLInputElement>(null);
  const coverInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});


  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    try {
        const [t, m, n, s, h, a, l, g, p] = await Promise.all([
            DataService.getTemplates(),
            DataService.getMusicTracks(),
            DataService.getNotices(),
            DataService.getSpaceTypes(),
            DataService.getHelpCenter(),
            DataService.getAboutUs(),
            DataService.getLegalContent(),
            DataService.getGuideSteps(),
            DataService.getSubscriptionPlans()
        ]);
        setTemplates(t || []);
        setMusicTracks(m || []);
        setNotices(n || []);
        setSpaceTypes(s || []);
        setHelpCenter(h || []);
        setAboutUs(a);
        setLegal(l);
        setGuideSteps(g || []);
        setSubscriptionPlans(p || []);
    } catch (e) {
        console.error("Refresh failed", e);
    }
  };

  const handleFileRead = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  };

  // --- 模版管理核心逻辑 ---
  const handleSaveTemplate = async () => {
    if (!editingTemplate.name) return alert('请输入模版名称');
    const item = { 
      ...editingTemplate, 
      id: editingTemplate.id || Date.now(), 
      tags: editingTemplate.tags || ['声景', '环境音'],
      musicTracks: editingTemplate.musicTracks || [],
      videos: editingTemplate.videos || [],
      pdfs: editingTemplate.pdfs || [],
      coverImage: editingTemplate.coverImage || 'https://picsum.photos/seed/temp/400/300'
    } as Template;
    if (editingTemplate.id) await DataService.updateTemplate(item);
    else await DataService.addTemplate(item);
    setIsTemplateModalOpen(false);
    refreshData();
  };

  const handleTemplateCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const b64 = await handleFileRead(file);
        setEditingTemplate(prev => ({ ...prev, coverImage: b64 }));
    }
  };

  const handleAddVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      const file = files[0];
      const b64 = await handleFileRead(file);
      const newVideo = { title: file.name.replace(/\.[^/.]+$/, ""), thumbnail: b64 };
      setEditingTemplate({
          ...editingTemplate,
          videos: [...(editingTemplate.videos || []), newVideo]
      });
  };

  const handleAddPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      const file = files[0];
      const newPdf = { title: file.name, pages: Math.floor(Math.random() * 20) + 5 };
      setEditingTemplate({
          ...editingTemplate,
          pdfs: [...(editingTemplate.pdfs || []), newPdf]
      });
  };

  const toggleMusicInTemplate = (trackId: number) => {
      const current = editingTemplate.musicTracks || [];
      if (current.includes(trackId)) {
          setEditingTemplate({ ...editingTemplate, musicTracks: current.filter(id => id !== trackId) });
      } else {
          setEditingTemplate({ ...editingTemplate, musicTracks: [...current, trackId] });
      }
  };

  const handleBatchFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newStagedTracks = Array.from(files).map((file: File, index) => ({
// FIX: The temporary ID must be a number to match the MusicTrack type.
        id: Date.now() + index,
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: '未知艺术家',
        cover: 'https://picsum.photos/seed/newmusic/200',
        file: file,
    }));

    setStagedTracks(newStagedTracks);
    setIsBatchMusicModalOpen(true);
    if (batchMusicInputRef.current) batchMusicInputRef.current.value = "";
  };

  const handleSaveBatch = async () => {
    setIsUploadingBatch(true);
    const newTrackIds: number[] = [];
    
    for (const track of stagedTracks) {
        if (track.file && track.title) {
            const audioSrc = await handleFileRead(track.file);
            const newTrack: MusicTrack = {
                id: Date.now() + Math.random(),
                title: track.title,
                artist: track.artist || '未知艺术家',
                duration: '0:00', 
                cover: track.cover || 'https://picsum.photos/seed/music/200',
                src: audioSrc,
            };
            await DataService.addMusicTrack(newTrack);
            newTrackIds.push(newTrack.id);
        }
    }

    setEditingTemplate(prev => ({ ...prev, musicTracks: [...(prev.musicTracks || []), ...newTrackIds] }));
    setIsUploadingBatch(false);
    setIsBatchMusicModalOpen(false);
    await refreshData();
  };

  const handleStagedTrackChange = (index: number, field: 'title' | 'artist', value: string) => {
    const updated = [...stagedTracks];
    updated[index] = { ...updated[index], [field]: value };
    setStagedTracks(updated);
  };

  const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
        const b64 = await handleFileRead(file);
        const updated = [...stagedTracks];
        updated[index] = { ...updated[index], cover: b64 };
        setStagedTracks(updated);
    }
  };
  
    const handleSingleMusicCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const b64 = await handleFileRead(file);
            setEditingMusic(prev => ({ ...prev, cover: b64 }));
        }
    };

    const handleSingleMusicFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const b64 = await handleFileRead(file);
            const newTitle = editingMusic.title || file.name.replace(/\.[^/.]+$/, "");
            setEditingMusic(prev => ({ ...prev, src: b64, title: newTitle }));
            
            const audio = new Audio(URL.createObjectURL(file));
            audio.onloadedmetadata = () => {
                const minutes = Math.floor(audio.duration / 60);
                const seconds = Math.floor(audio.duration % 60);
                const durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                setEditingMusic(prev => ({ ...prev, duration: durationStr }));
                URL.revokeObjectURL(audio.src);
            };
        }
    };


  // --- 其他保存逻辑 ---
  const handleSaveNotice = async () => {
    if (!editingNotice.title || !editingNotice.content) return alert('请填写完整');
    let noticesList = [...notices];
    if (editingNotice.id) {
        noticesList = noticesList.map(n => n.id === editingNotice.id ? { ...n, ...editingNotice } as Notice : n);
    } else {
        noticesList.unshift({ ...editingNotice, id: 'n' + Date.now(), date: new Date().toISOString().split('T')[0] } as Notice);
    }
    await DataService.saveNotices(noticesList);
    setIsNoticeModalOpen(false);
    refreshData();
  };
  const handleSaveMusicTrack = async () => {
      if(!editingMusic.title || !editingMusic.artist) return alert('请完善信息');
      const item = { 
          ...editingMusic, 
          id: editingMusic.id || Date.now(),
          cover: editingMusic.cover || 'https://picsum.photos/seed/newtrack/200',
          duration: editingMusic.duration || '0:00',
          tags: editingMusic.tags || [],
      } as MusicTrack;
      if (editingMusic.id) await DataService.updateMusicTrack(item);
      else await DataService.addMusicTrack(item);
      setIsMusicModalOpen(false);
      setEditingMusic({});
      refreshData();
  };
  const handleSaveSpaceType = async () => {
    if (!editingSpaceType.name || !editingSpaceType.iconName) return alert('请完善信息');
    const item = { ...editingSpaceType, id: editingSpaceType.id || 'st_' + Date.now() } as SpaceType;
    if (editingSpaceType.id) await DataService.updateSpaceType(item);
    else await DataService.addSpaceType(item);
    setIsSpaceTypeModalOpen(false);
    refreshData();
  };
    const handleSavePlan = async () => {
        if (!editingPlan.name || !editingPlan.price) return alert('请填写计划名称和价格');
        const planToSave: SubscriptionPlan = {
            id: editingPlan.id || 'plan_' + Date.now(),
            name: editingPlan.name,
            description: editingPlan.description || '',
            price: editingPlan.price,
            currency: editingPlan.currency || '¥',
            billingCycle: editingPlan.billingCycle || '/月',
            features: editingPlan.features || [],
            isPopular: editingPlan.isPopular || false,
            style: editingPlan.style || 'standard',
            buttonText: editingPlan.buttonText || '选择此方案',
            detailContent: editingPlan.detailContent || '',
        };
        if (editingPlan.id) {
            await DataService.updateSubscriptionPlan(planToSave);
        } else {
            await DataService.addSubscriptionPlan(planToSave);
        }
        setIsPlanModalOpen(false);
        refreshData();
    };

    const handleDeletePlan = async (planId: string) => {
        if (confirm('确定删除此订阅计划吗？')) {
            await DataService.deleteSubscriptionPlan(planId);
            refreshData();
        }
    };

  const handleSaveAboutUs = async () => { if (aboutUs) { await DataService.saveAboutUs(aboutUs); alert('品牌信息已更新'); } };
  const handleSaveLegal = async () => { if (legal) { await DataService.saveLegalContent(legal); alert('法律条款已更新'); } };
  const handleSaveHelpCenter = async () => { await DataService.saveHelpCenter(helpCenter); alert('帮助中心内容已保存'); };
  const handleSaveGuideStep = async () => {
      if (!editingGuide.title || !editingGuide.content) return alert('请填写完整步骤内容');
      let newSteps = [...guideSteps];
      if (editingGuide.id) newSteps = newSteps.map(s => s.id === editingGuide.id ? { ...s, ...editingGuide } as GuideStep : s);
      else newSteps.push({ ...editingGuide, id: 'g' + Date.now(), order: guideSteps.length + 1 } as GuideStep);
      await DataService.saveGuideSteps(newSteps);
      setIsGuideModalOpen(false);
      refreshData();
  };
  
  const handleNoticeImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if(file) {
      const imageUrl = await handleFileRead(file);
      setEditingNotice(p => ({...p, imageUrl}));
    }
  };

    // --- 帮助中心 CRUD ---
    const handleAddCategory = () => {
        setHelpCenter(prev => [...prev, { category: '新分类', items: [{ question: '新问题', answer: '新答案' }] }]);
    };

    const handleDeleteCategory = (catIndex: number) => {
        if (confirm('确定删除此分类及其所有内容吗？')) {
            setHelpCenter(prev => prev.filter((_, index) => index !== catIndex));
        }
    };

    const handleAddQA = (catIndex: number) => {
        const newHelpCenter = helpCenter.map((cat, index) => {
            if (index === catIndex) {
                return { ...cat, items: [...cat.items, { question: '新问题', answer: '新答案' }] };
            }
            return cat;
        });
        setHelpCenter(newHelpCenter);
    };

    const handleDeleteQA = (catIndex: number, itemIndex: number) => {
        const newHelpCenter = helpCenter.map((cat, index) => {
            if (index === catIndex) {
                return { ...cat, items: cat.items.filter((_, i) => i !== itemIndex) };
            }
            return cat;
        });
        setHelpCenter(newHelpCenter);
    };


  const TabButton = ({ tabName, label }: any) => (
    <button onClick={() => setActiveTab(tabName)} className={`px-4 py-3 font-black text-sm transition-all border-b-2 whitespace-nowrap ${activeTab === tabName ? 'border-green-600 text-green-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
      {label}
    </button>
  );

  return (
    <div className="animate-fade-in pb-20">
      <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">内容中控台</h1>
      
      <div className="flex border-b border-gray-200 overflow-x-auto mb-8 no-scrollbar bg-white p-1 rounded-2xl shadow-sm sticky top-0 z-10">
        <TabButton tabName="templates" label="声景模版" />
        <TabButton tabName="music" label="曲目库" />
        <TabButton tabName="spaces" label="空间类型" />
        <TabButton tabName="plans" label="订阅计划" />
        <TabButton tabName="guide" label="操作指南" />
        <TabButton tabName="notices" label="系统公告" />
        <TabButton tabName="help" label="帮助中心" />
        <TabButton tabName="brand" label="品牌管理" />
        <TabButton tabName="legal" label="法律条款" />
      </div>

      {activeTab === 'templates' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">所有模版库</h2>
                <button onClick={() => { setEditingTemplate({}); setTemplateSubTab('basic'); setIsTemplateModalOpen(true); }} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"><Plus size={18} className="mr-2"/> 新增模版</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map(t => (
                    <div key={t.id} className="border border-gray-100 rounded-[2rem] overflow-hidden hover:shadow-2xl transition-all group bg-white relative">
                        <div className="relative h-44 overflow-hidden">
                            <img src={t.coverImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={t.name}/>
                            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-4 py-1 rounded-full text-xs font-black text-gray-900 shadow-sm border border-gray-100">{t.price}</div>
                        </div>
                        <div className="p-6">
                            <h3 className="font-black text-gray-900 text-lg mb-1">{t.name}</h3>
                            <p className="text-gray-400 text-xs line-clamp-2 h-8 mb-6">{t.description || '暂无详细描述内容'}</p>
                            <div className="flex justify-between items-center pt-5 border-t border-gray-50">
                                <div className="flex -space-x-2">
                                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border-2 border-white shadow-sm" title="含音乐"><Music size={14}/></div>
                                    <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center border-2 border-white shadow-sm" title="含视频"><Film size={14}/></div>
                                    <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center border-2 border-white shadow-sm" title="含PDF"><FileText size={14}/></div>
                                </div>
                                <div className="flex space-x-2">
                                    <button onClick={() => { setEditingTemplate(t); setTemplateSubTab('basic'); setIsTemplateModalOpen(true); }} className="p-2 text-blue-600 bg-blue-50/50 hover:bg-blue-100 rounded-xl transition-colors"><Edit size={18}/></button>
                                    <button onClick={async () => { if(confirm('彻底删除此模版？')) { await DataService.deleteTemplate(t.id); refreshData(); } }} className="p-2 text-red-600 bg-red-50/50 hover:bg-red-100 rounded-xl transition-colors"><Trash2 size={18}/></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
          </div>
      )}
      
      {activeTab === 'music' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
              <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold text-gray-800">曲目库管理</h2>
                  <button onClick={() => { setEditingMusic({}); setIsMusicModalOpen(true); }} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"><Plus size={18} className="mr-2"/> 新增曲目</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {musicTracks.map(track => (
                    <div key={track.id} className="flex items-center p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                        <img src={track.cover} alt={track.title} className="w-16 h-16 rounded-lg object-cover shadow-sm mr-4" />
                        <div className="flex-1">
                            <p className="font-bold text-gray-800">{track.title}</p>
                            <p className="text-sm text-gray-500">{track.artist} - {track.duration}</p>
                        </div>
                        <div className="flex flex-col space-y-2">
                            <button onClick={() => { setEditingMusic(track); setIsMusicModalOpen(true); }} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl"><Edit size={16}/></button>
                            <button onClick={async () => { if(confirm('删除此曲目？')) { await DataService.deleteMusicTrack(track.id); refreshData(); } }} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl"><Trash2 size={16}/></button>
                        </div>
                    </div>
                ))}
              </div>
          </div>
      )}

      {activeTab === 'spaces' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
              <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold text-gray-800">空间类型管理</h2>
                  <button onClick={() => { setEditingSpaceType({}); setIsSpaceTypeModalOpen(true); }} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"><Plus size={18} className="mr-2"/> 新增类型</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {spaceTypes.map(st => (
                      <div key={st.id} className="p-4 border border-gray-100 rounded-xl flex items-center justify-between">
                          <div className="flex items-center">
                              <div className="p-2 bg-green-100 text-green-700 rounded-lg mr-3">
                                  {React.createElement(ICON_MAP[st.iconName] || Grid, { size: 20 })}
                              </div>
                              <span className="font-bold text-gray-800">{st.name}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                              <button onClick={() => { setEditingSpaceType(st); setIsSpaceTypeModalOpen(true); }} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-md"><Edit size={14}/></button>
                              <button onClick={async () => { if(confirm('删除此类型？')) { await DataService.deleteSpaceType(st.id); refreshData(); } }} className="p-1.5 text-red-500 hover:bg-red-50 rounded-md"><Trash2 size={14}/></button>
                          </div>
                      </div>
                  ))}
              </div>
        </div>
      )}

      {activeTab === 'plans' && (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-bold text-gray-800">订阅计划管理</h2>
            <button 
                onClick={() => { setEditingPlan({}); setIsPlanModalOpen(true); }} 
                className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"
            >
                <Plus size={18} className="mr-2"/> 新增计划
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subscriptionPlans.map(plan => (
                <div key={plan.id} className={`p-6 rounded-2xl border-2 ${plan.style === 'highlight' ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'} relative`}>
                    {plan.isPopular && <span className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-bold">热门</span>}
                    <h3 className="text-lg font-black text-gray-900">{plan.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 h-10">{plan.description}</p>
                    <div className="my-4">
                        <span className="text-3xl font-black text-gray-800">{plan.currency}{plan.price}</span>
                        <span className="text-gray-500 font-medium">{plan.billingCycle}</span>
                    </div>
                    <ul className="space-y-2 text-sm text-gray-600 border-t pt-4">
                        {plan.features.slice(0, 3).map((f, i) => <li key={i} className="flex items-center"><CheckCircle size={14} className="text-green-500 mr-2"/>{f}</li>)}
                    </ul>
                    <div className="flex justify-end space-x-2 mt-6">
                        <button onClick={() => { setEditingPlan(plan); setIsPlanModalOpen(true); }} className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl"><Edit size={18}/></button>
                        <button onClick={() => handleDeletePlan(plan.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl"><Trash2 size={18}/></button>
                    </div>
                </div>
            ))}
        </div>
      </div>
    )}

      {activeTab === 'guide' && (
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
              <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-bold text-gray-800">操作指南管理</h2>
                  <button onClick={() => { setEditingGuide({}); setIsGuideModalOpen(true); }} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"><Plus size={18} className="mr-2"/> 新增步骤</button>
              </div>
               <div className="space-y-4">
                {guideSteps.map(step => (
                    <div key={step.id} className="p-4 border rounded-xl">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center">
                               <div className="text-green-700 font-black text-lg mr-3 bg-green-50 w-8 h-8 flex items-center justify-center rounded-lg">{step.order}</div>
                               <div>
                                  <h3 className="font-bold text-gray-800">{step.title}</h3>
                                  <p className="text-sm text-gray-500 mt-1">{step.content}</p>
                               </div>
                            </div>
                            <div className="flex space-x-2">
                               <button onClick={() => { setEditingGuide(step); setIsGuideModalOpen(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit size={16}/></button>
                               <button onClick={async () => { if(confirm('删除此步骤？')){ let s = guideSteps.filter(i=>i.id !== step.id); await DataService.saveGuideSteps(s); refreshData(); }}} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}
      
      {activeTab === 'notices' && (
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">系统公告管理</h2>
                <button onClick={() => { setEditingNotice({}); setIsNoticeModalOpen(true); }} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"><Plus size={18} className="mr-2"/> 新增公告</button>
            </div>
            <div className="space-y-4">
            {notices.map(n => (
                <div key={n.id} className="p-4 border rounded-xl flex items-start gap-4">
                    {n.imageUrl && <img src={n.imageUrl} className="w-24 h-24 object-cover rounded-lg" />}
                    <div className="flex-1">
                        <p className="font-bold text-gray-800">{n.title}</p>
                        <p className="text-xs text-gray-400 mb-2">{n.date}</p>
                        <p className="text-sm text-gray-600 line-clamp-2">{n.content}</p>
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={() => { setEditingNotice(n); setIsNoticeModalOpen(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit size={16}/></button>
                        <button onClick={async () => { if(confirm('删除公告？')) { await DataService.deleteNotice(n.id); refreshData(); }}} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                    </div>
                </div>
            ))}
            </div>
        </div>
      )}

      {activeTab === 'help' && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
             <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-gray-800">帮助中心内容管理</h2>
                <div className="flex space-x-3">
                    <button onClick={handleAddCategory} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-black shadow-lg"><Plus size={18} className="mr-2"/> 新增分类</button>
                    <button onClick={handleSaveHelpCenter} className="bg-green-600 text-white px-6 py-2.5 rounded-xl flex items-center font-bold hover:bg-green-700 shadow-lg"><Save size={18} className="mr-2"/> 保存全部</button>
                </div>
             </div>
             <div className="space-y-6">
                 {helpCenter.map((cat, catIndex) => (
                     <div key={catIndex} className="p-6 bg-gray-50/70 rounded-2xl border border-gray-200">
                        <div className="flex justify-between items-center pb-4 mb-4 border-b border-gray-200">
                            <input 
                                value={cat.category}
                                onChange={(e) => { const n = [...helpCenter]; n[catIndex].category = e.target.value; setHelpCenter(n);}}
                                className="w-full text-lg font-bold bg-transparent outline-none focus:bg-white p-2 rounded-lg"
                                placeholder="分类标题"
                            />
                            <button onClick={() => handleDeleteCategory(catIndex)} className="p-2 text-red-400 hover:bg-red-50 rounded-full"><Trash2 size={16}/></button>
                        </div>
                        <div className="space-y-4">
                        {cat.items.map((item, itemIndex) => (
                            <div key={itemIndex} className="p-4 bg-white rounded-xl border border-gray-200 group relative">
                               <input 
                                    value={item.question} 
                                    onChange={(e) => { const n = [...helpCenter]; n[catIndex].items[itemIndex].question = e.target.value; setHelpCenter(n);}} 
                                    className="font-semibold text-gray-800 w-full outline-none focus:ring-2 p-2 rounded-lg focus:ring-green-200"
                                    placeholder="输入问题"
                                />
                               <textarea 
                                    value={item.answer} 
                                    onChange={(e) => { const n = [...helpCenter]; n[catIndex].items[itemIndex].answer = e.target.value; setHelpCenter(n);}} 
                                    className="text-sm text-gray-600 mt-2 w-full outline-none focus:ring-2 p-2 rounded-lg focus:ring-green-200 resize-y" 
                                    rows={3}
                                    placeholder="输入答案"
                                />
                                <button onClick={() => handleDeleteQA(catIndex, itemIndex)} className="absolute top-2 right-2 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-200">
                           <button onClick={() => handleAddQA(catIndex)} className="text-sm font-bold text-green-600 flex items-center hover:text-green-800"><Plus size={14} className="mr-1"/> 新增问答</button>
                        </div>
                     </div>
                 ))}
             </div>
        </div>
      )}

      {activeTab === 'brand' && aboutUs && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-800 mb-6">品牌管理</h2>
            <div className="space-y-4">
                <div>
                    <label className="text-sm font-bold text-gray-500">品牌理念</label>
                    <textarea value={aboutUs.intro} onChange={e => setAboutUs({...aboutUs, intro: e.target.value})} rows={4} className="w-full mt-1 p-2 border rounded-lg"/>
                </div>
                 <div>
                    <label className="text-sm font-bold text-gray-500">我们的愿景</label>
                    <textarea value={aboutUs.vision} onChange={e => setAboutUs({...aboutUs, vision: e.target.value})} rows={4} className="w-full mt-1 p-2 border rounded-lg"/>
                </div>
                 <div>
                    <label className="text-sm font-bold text-gray-500">官方网站</label>
                    <input value={aboutUs.website} onChange={e => setAboutUs({...aboutUs, website: e.target.value})} className="w-full mt-1 p-2 border rounded-lg"/>
                </div>
            </div>
            <div className="flex justify-end mt-6">
                <button onClick={handleSaveAboutUs} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold"><Save size={16} className="mr-2"/> 保存品牌信息</button>
            </div>
        </div>
      )}

      {activeTab === 'legal' && legal && (
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-800 mb-6">法律条款</h2>
             <div className="space-y-4">
                 <div>
                    <label className="text-sm font-bold text-gray-500">服务协议</label>
                    <textarea value={legal.serviceAgreement} onChange={e => setLegal({...legal, serviceAgreement: e.target.value})} rows={10} className="w-full mt-1 p-2 border rounded-lg font-mono text-xs"/>
                </div>
                <div>
                    <label className="text-sm font-bold text-gray-500">隐私政策</label>
                    <textarea value={legal.privacyPolicy} onChange={e => setLegal({...legal, privacyPolicy: e.target.value})} rows={10} className="w-full mt-1 p-2 border rounded-lg font-mono text-xs"/>
                </div>
             </div>
             <div className="flex justify-end mt-6">
                <button onClick={handleSaveLegal} className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold"><Save size={16} className="mr-2"/> 保存法律条款</button>
            </div>
        </div>
      )}

      <Modal isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} title={editingTemplate.id ? "编辑模版中心" : "添加新模版"}>
          <div className="space-y-6">
            <div className="flex p-1 bg-gray-100 rounded-[1.25rem]">
                <button onClick={() => setTemplateSubTab('basic')} className={`flex-1 py-3 text-xs font-black rounded-[0.8rem] transition-all ${templateSubTab === 'basic' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>基本配置</button>
                <button onClick={() => setTemplateSubTab('content')} className={`flex-1 py-3 text-xs font-black rounded-[0.8rem] transition-all ${templateSubTab === 'content' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>多媒体附件</button>
            </div>

            {templateSubTab === 'basic' ? (
                <div className="space-y-5 animate-fade-in max-h-[50vh] overflow-y-auto pr-2">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">模版封面</label>
                        <div 
                            className="relative w-full h-40 bg-gray-100 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-200/50 transition-colors group"
                            onClick={() => templateCoverInputRef.current?.click()}
                        >
                            {editingTemplate.coverImage ? (
                                <img src={editingTemplate.coverImage} alt="封面预览" className="w-full h-full object-cover rounded-xl"/>
                            ) : (
                                <div className="text-center text-gray-400">
                                    <ImageIcon size={32} className="mx-auto"/>
                                    <p className="text-sm mt-2 font-semibold">点击上传封面</p>
                                </div>
                            )}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                                <p className="text-white font-bold">更换封面</p>
                            </div>
                            <input 
                                type="file" 
                                ref={templateCoverInputRef} 
                                className="hidden" 
                                accept="image/*" 
                                onChange={handleTemplateCoverChange}
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">模版名称</label>
                        <input 
                            type="text"
                            value={editingTemplate.name || ''}
                            onChange={e => setEditingTemplate(prev => ({...prev, name: e.target.value}))}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-semibold"
                            placeholder="例如：静谧书店氛围"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">模版描述</label>
                        <textarea
                            value={editingTemplate.description || ''}
                            onChange={e => setEditingTemplate(prev => ({...prev, description: e.target.value}))}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-700 text-sm h-24 resize-none"
                            placeholder="输入一段吸引人的描述..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">价格</label>
                            <input 
                                type="text"
                                value={editingTemplate.price || ''}
                                onChange={e => setEditingTemplate(prev => ({...prev, price: e.target.value}))}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-semibold"
                                placeholder="例如：¥99/月 或 免费"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">标签</label>
                            <input 
                                type="text"
                                value={editingTemplate.tags?.join(', ') || ''}
                                onChange={e => setEditingTemplate(prev => ({...prev, tags: e.target.value.split(',').map(t => t.trim())}))}
                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-700"
                                placeholder="茶馆, 安静, 冥想"
                            />
                            <p className="text-xs text-gray-400 mt-1 ml-1">用逗号分隔</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6 animate-fade-in max-h-[50vh] overflow-y-auto pr-2 no-scrollbar">
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center"><Music size={12} className="mr-1"/> 关联曲目 ({editingTemplate.musicTracks?.length || 0})</label>
                             <div className="flex space-x-2">
                                <button onClick={() => batchMusicInputRef.current?.click()} className="text-[10px] font-black text-green-600 bg-green-50 px-3 py-1 rounded-full hover:bg-green-100">+ 本地上传</button>
                             </div>
                        </div>
                        <input type="file" ref={batchMusicInputRef} className="hidden" accept="audio/*" multiple onChange={handleBatchFileSelect} />
                        
                        <div className="flex flex-wrap gap-2">
                         {(editingTemplate.musicTracks || []).map(trackId => musicTracks.find(t => t.id === trackId)).filter(Boolean).map(track => (
                            <div key={track!.id} className="bg-gray-100 rounded-full pl-2 pr-1 py-1 flex items-center text-sm animate-fade-in">
                                <img src={track!.cover} className="w-6 h-6 rounded-full mr-2 object-cover" alt={track!.title} />
                                <span className="font-medium text-gray-700">{track!.title}</span>
                                <button onClick={() => toggleMusicInTemplate(track!.id)} className="ml-2 text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50">
                                <X size={14} />
                                </button>
                            </div>
                         ))}
                        </div>
                    </div>
                    
                    <div className="space-y-3 pt-2">
                        <div className="flex justify-between items-center">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center"><Film size={12} className="mr-1"/> 视频素材 ({editingTemplate.videos?.length || 0})</label>
                            <button onClick={() => videoThumbnailRef.current?.click()} className="text-[10px] font-black text-red-600 bg-red-50 px-3 py-1 rounded-full hover:bg-red-100">+ 上传视频</button>
                            <input type="file" ref={videoThumbnailRef} className="hidden" accept="video/*,image/*" onChange={handleAddVideo} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {(editingTemplate.videos || []).map((video, index) => (
                                <div key={index} className="relative group">
                                <img src={video.thumbnail} className="w-full h-24 object-cover rounded-lg" alt={video.title} />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    <p className="text-xs font-bold">{video.title}</p>
                                </div>
                                <button
                                    onClick={() => setEditingTemplate(prev => ({...prev, videos: prev.videos?.filter((_, i) => i !== index)}))}
                                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100"
                                ><X size={12} /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="space-y-3 pt-2">
                       <div className="flex justify-between items-center">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 flex items-center"><FileText size={12} className="mr-1"/> 指南文档 ({editingTemplate.pdfs?.length || 0})</label>
                            <button onClick={() => pdfFileRef.current?.click()} className="text-[10px] font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full hover:bg-orange-100">+ 上传PDF</button>
                            <input type="file" ref={pdfFileRef} className="hidden" accept=".pdf" onChange={handleAddPdf} />
                        </div>
                         {(editingTemplate.pdfs || []).map((pdf, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex items-center">
                                    <div className="p-2 bg-orange-100 text-orange-600 rounded-lg mr-3"><FileText size={16} /></div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">{pdf.title}</p>
                                        <p className="text-xs text-gray-400">{pdf.pages} 页</p>
                                    </div>
                                </div>
                                <button onClick={() => setEditingTemplate(prev => ({...prev, pdfs: prev.pdfs?.filter((_, i) => i !== index)}))} className="text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                            </div>
                         ))}
                    </div>
                </div>
            )}
            
            <div className="flex justify-end pt-6 border-t border-gray-50 space-x-4">
                <button onClick={() => setIsTemplateModalOpen(false)} className="text-sm font-bold text-gray-400 hover:text-gray-600">取消</button>
                <button onClick={handleSaveTemplate} className="px-12 py-3.5 bg-green-600 text-white font-black rounded-2xl shadow-xl hover:bg-green-700 active:scale-95 transition-all tracking-widest uppercase text-xs">确认保存</button>
            </div>
          </div>
      </Modal>

      <Modal isOpen={isBatchMusicModalOpen} onClose={() => setIsBatchMusicModalOpen(false)} title={`批量上传中心 (${stagedTracks.length}个文件)`}>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 -mr-2">
            {stagedTracks.map((track, index) => (
                <div key={track.id} className="p-4 bg-gray-50/70 border border-gray-200 rounded-2xl flex gap-4 items-center">
                    <div className="shrink-0 relative group">
                        <img src={track.cover} className="w-20 h-20 rounded-xl object-cover shadow-sm" alt="cover"/>
                        <div 
                          onClick={() => coverInputRefs.current[track.id!]?.click()}
                          className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-xl"
                        >
                          更换封面
                        </div>
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            // FIX: The ref callback must not return a value. Encapsulating the assignment in braces ensures an implicit `undefined` return.
                            ref={el => { coverInputRefs.current[track.id!] = el; }}
                            onChange={(e) => handleCoverChange(e, index)}
                        />
                    </div>
                    <div className="flex-1 space-y-2">
                        <input 
                            type="text"
                            value={track.title}
                            onChange={(e) => handleStagedTrackChange(index, 'title', e.target.value)}
                            className="w-full p-2 bg-white border border-gray-200 rounded-lg text-sm font-bold focus:ring-1 focus:ring-green-500 outline-none"
                            placeholder="曲目标题"
                        />
                         <input 
                            type="text"
                            value={track.artist}
                            onChange={(e) => handleStagedTrackChange(index, 'artist', e.target.value)}
                            className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-green-500 outline-none"
                            placeholder="艺术家"
                        />
                    </div>
                    <button 
                      onClick={() => setStagedTracks(stagedTracks.filter((_, i) => i !== index))}
                      className="text-gray-400 hover:text-red-500 p-2"
                    >
                      <Trash2 size={16}/>
                    </button>
                </div>
            ))}
          </div>
          <div className="flex justify-end items-center pt-6 border-t mt-6 space-x-3">
              <button onClick={() => setIsBatchMusicModalOpen(false)} className="px-6 py-2 text-sm font-bold text-gray-500">取消</button>
              <button 
                onClick={handleSaveBatch}
                disabled={isUploadingBatch}
                className="px-8 py-3 bg-green-600 text-white font-bold rounded-xl shadow-lg flex items-center hover:bg-green-700 transition-all disabled:opacity-60"
              >
                  {isUploadingBatch ? <Loader2 size={16} className="animate-spin mr-2"/> : <UploadCloud size={16} className="mr-2" />}
                  {isUploadingBatch ? '正在保存...' : '全部保存到曲目库'}
              </button>
          </div>
      </Modal>
      
      <Modal isOpen={isNoticeModalOpen} onClose={() => setIsNoticeModalOpen(false)} title={editingNotice.id ? "编辑公告" : "新增公告"}>
          <div className="space-y-4">
              <input type="text" value={editingNotice.title || ''} onChange={e => setEditingNotice(p => ({...p, title: e.target.value}))} placeholder="公告标题" className="w-full p-2 border rounded"/>
              <textarea value={editingNotice.content || ''} onChange={e => setEditingNotice(p => ({...p, content: e.target.value}))} placeholder="公告内容" rows={5} className="w-full p-2 border rounded"/>
              <button onClick={() => noticeImageInputRef.current?.click()}>上传图片</button>
              <input type="file" ref={noticeImageInputRef} className="hidden" accept="image/*" onChange={handleNoticeImageChange} />
              {editingNotice.imageUrl && <img src={editingNotice.imageUrl} className="w-full h-32 object-cover rounded"/>}
              <button onClick={handleSaveNotice} className="bg-green-600 text-white px-4 py-2 rounded">保存</button>
          </div>
      </Modal>

      <Modal isOpen={isMusicModalOpen} onClose={() => setIsMusicModalOpen(false)} title={editingMusic.id ? "编辑曲目" : "新增曲目"}>
        <div className="space-y-6">
            <div className="flex items-center space-x-6">
                <div className="relative group shrink-0">
                    <img src={editingMusic.cover || 'https://picsum.photos/seed/defaultcover/200'} alt="cover" className="w-24 h-24 rounded-2xl object-cover shadow-lg border border-gray-100" />
                    <div 
                        onClick={() => singleMusicCoverRef.current?.click()}
                        className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl"
                    >
                        <ImageIcon size={20} />
                        <span className="mt-1">更换封面</span>
                    </div>
                </div>
                <div className="flex-1 space-y-3">
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">曲目标题</label>
                        <input 
                            type="text"
                            value={editingMusic.title || ''}
                            onChange={e => setEditingMusic(p => ({...p, title: e.target.value}))}
                            placeholder="例如：静水流深"
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-semibold"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">艺术家</label>
                        <input 
                            type="text"
                            value={editingMusic.artist || ''}
                            onChange={e => setEditingMusic(p => ({...p, artist: e.target.value}))}
                            placeholder="例如：禅意"
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-semibold"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">时长</label>
                    <input 
                        type="text"
                        value={editingMusic.duration || ''}
                        onChange={e => setEditingMusic(p => ({...p, duration: e.target.value}))}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900"
                        placeholder="例如: 3:45"
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">标签</label>
                    <input 
                        type="text"
                        value={(editingMusic.tags || []).join(', ')}
                        onChange={e => setEditingMusic(p => ({...p, tags: e.target.value.split(',').map(t => t.trim())}))}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900"
                        placeholder="古韵, 清心"
                    />
                </div>
            </div>
            
            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">音频文件</label>
                <div 
                    onClick={() => singleMusicFileRef.current?.click()}
                    className="w-full p-4 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center text-gray-500 hover:bg-gray-50/50 hover:border-green-400 hover:text-green-600 transition-all cursor-pointer"
                >
                    <UploadCloud size={20} className="mr-3" />
                    <span className="font-semibold">{editingMusic.src ? "已上传音频，点击更换" : "点击上传音频文件"}</span>
                </div>
            </div>
            
            <div className="flex justify-end pt-6 border-t border-gray-50 space-x-4">
                <button onClick={() => setIsMusicModalOpen(false)} className="text-sm font-bold text-gray-400 hover:text-gray-600">取消</button>
                <button onClick={handleSaveMusicTrack} className="px-12 py-3.5 bg-green-600 text-white font-black rounded-2xl shadow-xl hover:bg-green-700 active:scale-95 transition-all tracking-widest uppercase text-xs">保存</button>
            </div>

            <input type="file" ref={singleMusicCoverRef} className="hidden" accept="image/*" onChange={handleSingleMusicCoverChange} />
            <input type="file" ref={singleMusicFileRef} className="hidden" accept="audio/*" onChange={handleSingleMusicFileChange} />
        </div>
      </Modal>

      <Modal isOpen={isSpaceTypeModalOpen} onClose={() => setIsSpaceTypeModalOpen(false)} title={editingSpaceType.id ? "编辑空间类型" : "新增空间类型"}>
          <div className="space-y-6">
              <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">类型名称</label>
                  <input 
                      value={editingSpaceType.name || ''} 
                      onChange={e => setEditingSpaceType(p => ({...p, name: e.target.value}))} 
                      placeholder="例如：茶馆" 
                      className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-semibold"
                  />
              </div>
              <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">选择图标</label>
                  <div className="grid grid-cols-6 gap-3 max-h-64 overflow-y-auto pr-2">
                      {Object.keys(ICON_MAP).map(iconName => (
                          <button 
                              key={iconName} 
                              onClick={() => setEditingSpaceType(p => ({...p, iconName}))} 
                              className={`flex items-center justify-center aspect-square rounded-2xl border-2 transition-all duration-200 transform hover:scale-105 ${
                                  editingSpaceType.iconName === iconName 
                                  ? 'bg-green-100 border-green-500 text-green-600' 
                                  : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-400'
                              }`}
                              title={iconName}
                          >
                              {React.createElement(ICON_MAP[iconName], { size: 28, strokeWidth: 2 })}
                          </button>
                      ))}
                  </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-50 space-x-4">
                  <button onClick={() => setIsSpaceTypeModalOpen(false)} className="text-sm font-bold text-gray-400 hover:text-gray-600">取消</button>
                  <button onClick={handleSaveSpaceType} className="px-12 py-3.5 bg-green-600 text-white font-black rounded-2xl shadow-xl hover:bg-green-700 active:scale-95 transition-all tracking-widest uppercase text-xs">保存</button>
              </div>
          </div>
      </Modal>

       <Modal isOpen={isGuideModalOpen} onClose={() => setIsGuideModalOpen(false)} title="编辑指南步骤">
          <div className="space-y-4">
              <input value={editingGuide.title || ''} onChange={e => setEditingGuide(p=>({...p, title: e.target.value}))} placeholder="步骤标题" className="w-full p-2 border rounded"/>
              <textarea value={editingGuide.content || ''} onChange={e => setEditingGuide(p=>({...p, content: e.target.value}))} placeholder="步骤内容" rows={4} className="w-full p-2 border rounded"/>
              <button onClick={handleSaveGuideStep} className="bg-green-600 text-white px-4 py-2 rounded">保存</button>
          </div>
      </Modal>

      <Modal isOpen={isPlanModalOpen} onClose={() => setIsPlanModalOpen(false)} title={editingPlan.id ? "编辑订阅计划" : "新增订阅计划"}>
        <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-2 -mr-2">
            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">计划名称</label>
                <input type="text" value={editingPlan.name || ''} onChange={e => setEditingPlan(p => ({...p, name: e.target.value}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"/>
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">描述</label>
                <input type="text" value={editingPlan.description || ''} onChange={e => setEditingPlan(p => ({...p, description: e.target.value}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"/>
            </div>
            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">价格</label>
                    <input type="text" value={editingPlan.price || ''} onChange={e => setEditingPlan(p => ({...p, price: e.target.value}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"/>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">货币</label>
                    <input type="text" value={editingPlan.currency || '¥'} onChange={e => setEditingPlan(p => ({...p, currency: e.target.value}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"/>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">周期</label>
                    <input type="text" value={editingPlan.billingCycle || '/月'} onChange={e => setEditingPlan(p => ({...p, billingCycle: e.target.value}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"/>
                </div>
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">特性 (每行一个)</label>
                <textarea 
                    value={(editingPlan.features || []).join('\n')} 
                    onChange={e => setEditingPlan(p => ({...p, features: e.target.value.split('\n')}))} 
                    rows={4} 
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
                />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">详情页内容 (支持Markdown)</label>
                <textarea 
                    value={editingPlan.detailContent || ''} 
                    onChange={e => setEditingPlan(p => ({...p, detailContent: e.target.value}))} 
                    rows={6} 
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none font-mono text-sm"
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">样式</label>
                    <select value={editingPlan.style || 'standard'} onChange={e => setEditingPlan(p => ({...p, style: e.target.value as any}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none">
                        <option value="standard">标准</option>
                        <option value="highlight">高亮</option>
                        <option value="business">商业</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">按钮文字</label>
                    <input type="text" value={editingPlan.buttonText || ''} onChange={e => setEditingPlan(p => ({...p, buttonText: e.target.value}))} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"/>
                </div>
            </div>
             <div className="flex items-center pt-2">
                <input 
                    type="checkbox" 
                    id="isPopular"
                    checked={editingPlan.isPopular || false} 
                    onChange={e => setEditingPlan(p => ({...p, isPopular: e.target.checked}))} 
                    className="w-4 h-4 rounded text-green-600 focus:ring-green-500"
                />
                <label htmlFor="isPopular" className="ml-2 text-sm font-medium text-gray-700">设为热门推荐</label>
            </div>
        </div>
        <div className="flex justify-end pt-6 border-t border-gray-50 space-x-4">
            <button onClick={() => setIsPlanModalOpen(false)} className="text-sm font-bold text-gray-400 hover:text-gray-600">取消</button>
            <button onClick={handleSavePlan} className="px-12 py-3.5 bg-green-600 text-white font-black rounded-2xl shadow-xl hover:bg-green-700 active:scale-95 transition-all tracking-widest uppercase text-xs">保存计划</button>
        </div>
      </Modal>

    </div>
  );
};

export default ContentManagementPage;