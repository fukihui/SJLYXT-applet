
import React, { useState, useEffect, useRef } from 'react';
import { Save, MessageSquare, Image as ImageIcon, Type, Palette, Mail, Phone, MessageCircle, Bot, Zap, Globe, CreditCard, ShieldCheck, FileKey, Upload, Trash2, Check, KeyRound, Eye, EyeOff, Shield } from 'lucide-react';
import { AppConfig, AIConfig, WechatPayConfig, SmsConfig } from '../../../types';
import { DataService } from '../../../services/dataService';
import { DEFAULT_APP_CONFIG, DEFAULT_AI_CONFIG } from '../../../constants';

const DEFAULT_SMS_CONFIG: SmsConfig = {
    provider: 'tencent', appId: '', appKey: '', signName: '', templateId: ''
};

const SystemSettingsPage: React.FC = () => {
  const [enableNotices, setEnableNotices] = useState(true);
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);
  const [aiConfig, setAiConfig] = useState<AIConfig>(DEFAULT_AI_CONFIG);
  const [payConfig, setPayConfig] = useState<WechatPayConfig>({
      mchId: '', appId: '', v3Key: '', serialNo: '', certPem: '', keyPem: ''
  });
  const [smsConfig, setSmsConfig] = useState<SmsConfig>(DEFAULT_SMS_CONFIG);
  
  // Admin credentials state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [credentialError, setCredentialError] = useState('');
  const [credentialSuccess, setCredentialSuccess] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);
  const keyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const noticeSetting = localStorage.getItem('ENABLE_NOTICES_FEATURE');
    setEnableNotices(noticeSetting !== 'false');

    const loadConfig = async () => {
        const [config, ai, pay, admin, sms] = await Promise.all([
            DataService.getAppConfig(),
            DataService.getAIConfig(),
            DataService.getWechatPayConfig(),
            DataService.getAdminCredentials(),
            DataService.getSmsConfig()
        ]);
        setAppConfig(config);
        setAiConfig(ai);
        setPayConfig(pay);
        setNewUsername(admin.username);
        setSmsConfig(sms);
    };
    loadConfig();
  }, []);

  const handleSave = async () => {
    setSaveStatus('saving');
    localStorage.setItem('ENABLE_NOTICES_FEATURE', String(enableNotices));
    
    try {
        await Promise.all([
            DataService.saveAppConfig(appConfig),
            DataService.saveAIConfig(aiConfig),
            DataService.saveWechatPayConfig(payConfig),
            DataService.saveSmsConfig(smsConfig)
        ]);
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (e) {
        console.error("Save failed", e);
        setSaveStatus('idle');
        alert('保存失败');
    }
  };
  
  const handleUpdateCredentials = async () => {
    setCredentialError('');
    setCredentialSuccess('');
    if (!currentPassword || !newUsername || !newPassword) {
        setCredentialError('所有字段均为必填项');
        return;
    }
    if (newPassword !== confirmPassword) {
        setCredentialError('新密码与确认密码不匹配');
        return;
    }

    try {
        const currentCreds = await DataService.getAdminCredentials();
        if (currentPassword !== currentCreds.password) {
            setCredentialError('当前密码验证失败');
            return;
        }

        await DataService.saveAdminCredentials(newUsername, newPassword);
        setCredentialSuccess('管理员凭证已成功更新！');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setCredentialSuccess(''), 3000);

    } catch (e) {
        setCredentialError('更新过程中发生错误');
    }
  };

  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>, field: keyof WechatPayConfig | 'logo' | 'qr') => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const result = reader.result as string;
              if (field === 'logo') setAppConfig(prev => ({ ...prev, logoUrl: result }));
              else if (field === 'qr') setAppConfig(prev => ({ ...prev, contactWechatQrUrl: result }));
              else setPayConfig(prev => ({ ...prev, [field]: result }));
          };
          reader.readAsDataURL(file);
      }
  };

  const handleProviderChange = (provider: AIConfig['provider']) => {
      let baseURL = '';
      let model = '';
      switch (provider) {
          case 'gemini': baseURL = ''; model = 'gemini-3-flash-preview'; break;
          case 'deepseek': baseURL = 'https://api.deepseek.com/v1/chat/completions'; model = 'deepseek-chat'; break;
          case 'moonshot': baseURL = 'https://api.moonshot.cn/v1/chat/completions'; model = 'moonshot-v1-8k'; break;
          case 'zhipu': baseURL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions'; model = 'glm-4'; break;
          default: baseURL = aiConfig.baseURL; model = aiConfig.model;
      }
      setAiConfig({ ...aiConfig, provider, baseURL, model });
  };

  return (
    <div className="pb-20 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">系统设置</h1>
        <button 
            onClick={handleSave}
            disabled={saveStatus !== 'idle'}
            className="flex items-center bg-green-700 hover:bg-green-800 text-white font-bold py-2.5 px-8 rounded-full shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-70"
        >
            <Save size={18} className="mr-2" />
            {saveStatus === 'idle' && '保存全部设置'}
            {saveStatus === 'saving' && '正在保存...'}
            {saveStatus === 'saved' && '已成功保存'}
        </button>
      </div>

      {/* 0. Admin Credentials */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border-l-4 border-red-500 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <div className="p-2 bg-red-100 rounded-lg mr-3 text-red-700">
                <Shield size={22} />
            </div>
            安全与凭证
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">当前密码</label>
                <input 
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="用于验证身份"
                />
            </div>
             <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">新管理员账号</label>
                <input 
                    type="text"
                    value={newUsername}
                    onChange={e => setNewUsername(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="设置新的登录账号"
                />
            </div>
             <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">新密码</label>
                <input 
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="设置新的登录密码"
                />
            </div>
             <div className="relative">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">确认新密码</label>
                <input 
                    type={showPasswords ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl"
                    placeholder="再次输入新密码"
                />
                 <button onClick={() => setShowPasswords(p => !p)} className="absolute right-3 top-10 text-gray-400 hover:text-gray-600">
                    {showPasswords ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
            </div>
        </div>
        
        {credentialError && <p className="text-xs text-red-600 font-bold mt-4 text-center bg-red-50 p-2 rounded-lg">{credentialError}</p>}
        {credentialSuccess && <p className="text-xs text-green-600 font-bold mt-4 text-center bg-green-50 p-2 rounded-lg">{credentialSuccess}</p>}

        <div className="flex justify-end mt-6">
            <button onClick={handleUpdateCredentials} className="px-6 py-2 bg-red-600 text-white font-bold rounded-lg text-sm hover:bg-red-700">更新凭证</button>
        </div>
      </div>

      {/* 1. Wechat Pay Config Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
            <CreditCard size={120} />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <div className="p-2 bg-green-100 rounded-lg mr-3 text-green-700">
                <CreditCard size={22} />
            </div>
            微信支付 API 配置 (JSAPI)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            <div className="col-span-2 bg-amber-50 p-4 rounded-xl flex items-start border border-amber-100 mb-2">
                <ShieldCheck className="text-amber-600 mr-3 mt-0.5 flex-shrink-0" size={20} />
                <p className="text-sm text-amber-800 leading-relaxed">
                    请填写您在微信支付商户平台申请到的真实参数。目前支付处于模拟模式，填写完以下参数并保存后，系统将自动接入微信支付接口。
                </p>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">商户号 (MCH ID)</label>
                <input 
                    type="text" 
                    value={payConfig.mchId} 
                    onChange={e => setPayConfig({...payConfig, mchId: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-mono text-sm" 
                    placeholder="10位或12位数字"
                />
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">应用 AppID</label>
                <input 
                    type="text" 
                    value={payConfig.appId} 
                    onChange={e => setPayConfig({...payConfig, appId: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-mono text-sm" 
                    placeholder="wx..."
                />
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">APIv3 秘钥</label>
                <input 
                    type="password" 
                    value={payConfig.v3Key} 
                    onChange={e => setPayConfig({...payConfig, v3Key: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-mono text-sm" 
                    placeholder="32位秘钥"
                />
            </div>
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">证书序列号</label>
                <input 
                    type="text" 
                    value={payConfig.serialNo} 
                    onChange={e => setPayConfig({...payConfig, serialNo: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-mono text-sm" 
                    placeholder="Cert Serial Number"
                />
            </div>

            <div className="col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <FileKey size={14} className="mr-1 text-gray-400"/> API 证书 (apiclient_cert.pem)
                </label>
                <div className="flex items-center space-x-3">
                    <button 
                        onClick={() => certInputRef.current?.click()}
                        className={`flex-1 flex items-center justify-center p-3 border-2 border-dashed rounded-xl transition-all ${payConfig.certPem ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'}`}
                    >
                        {payConfig.certPem ? <Check size={18} className="mr-2" /> : <Upload size={18} className="mr-2" />}
                        {payConfig.certPem ? '已上传证书' : '上传证书'}
                    </button>
                    {payConfig.certPem && (
                        <button onClick={() => setPayConfig({...payConfig, certPem: ''})} className="p-3 text-red-400 hover:text-red-600 transition-colors">
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
                <input type="file" ref={certInputRef} className="hidden" accept=".pem" onChange={(e) => handleFileRead(e, 'certPem')} />
            </div>

             <div className="col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <FileKey size={14} className="mr-1 text-gray-400"/> API 私钥 (apiclient_key.pem)
                </label>
                <div className="flex items-center space-x-3">
                    <button 
                        onClick={() => keyInputRef.current?.click()}
                        className={`flex-1 flex items-center justify-center p-3 border-2 border-dashed rounded-xl transition-all ${payConfig.keyPem ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'}`}
                    >
                        {payConfig.keyPem ? <Check size={18} className="mr-2" /> : <Upload size={18} className="mr-2" />}
                        {payConfig.keyPem ? '已上传私钥' : '上传私钥'}
                    </button>
                    {payConfig.keyPem && (
                        <button onClick={() => setPayConfig({...payConfig, keyPem: ''})} className="p-3 text-red-400 hover:text-red-600 transition-colors">
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
                <input type="file" ref={keyInputRef} className="hidden" accept=".pem" onChange={(e) => handleFileRead(e, 'keyPem')} />
            </div>
        </div>
      </div>
      
      {/* SMS Config Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg mr-3 text-blue-700">
                <MessageCircle size={22} />
            </div>
            短信服务配置 (SMS)
        </h2>
        <div className="space-y-6">
            <div className="col-span-2 bg-blue-50 p-4 rounded-xl flex items-start border border-blue-100">
                <ShieldCheck className="text-blue-600 mr-3 mt-0.5 flex-shrink-0" size={20} />
                <p className="text-sm text-blue-800 leading-relaxed">
                    用于用户手机验证码登录。请在您选择的云服务商（如腾讯云、阿里云）后台获取相关凭证。
                </p>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">服务商</label>
                <select 
                    value={smsConfig.provider} 
                    onChange={e => setSmsConfig({...smsConfig, provider: e.target.value as SmsConfig['provider']})}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="tencent">腾讯云</option>
                    <option value="aliyun">阿里云</option>
                    <option value="custom">其他</option>
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">App ID / SDK App ID</label>
                    <input 
                        type="text" 
                        value={smsConfig.appId}
                        onChange={e => setSmsConfig({...smsConfig, appId: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">App Key / Secret Key</label>
                    <input 
                        type="password" 
                        value={smsConfig.appKey}
                        onChange={e => setSmsConfig({...smsConfig, appKey: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                 <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">短信签名 (Sign Name)</label>
                    <input 
                        type="text" 
                        value={smsConfig.signName}
                        onChange={e => setSmsConfig({...smsConfig, signName: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="例如: 【声景系统】"
                    />
                </div>
                 <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">模版 ID (Template ID)</label>
                    <input 
                        type="text" 
                        value={smsConfig.templateId}
                        onChange={e => setSmsConfig({...smsConfig, templateId: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
            </div>
        </div>
      </div>

      {/* 2. AI Config Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8 border-l-4 border-indigo-500">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg mr-3 text-indigo-700">
                <Bot size={22} />
            </div>
            AI 模型与语义检索配置
        </h2>
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">AI 服务商</label>
                <div className="flex flex-wrap gap-3">
                    {(['gemini', 'deepseek', 'moonshot', 'zhipu', 'custom'] as const).map(p => (
                        <button
                            key={p}
                            onClick={() => handleProviderChange(p)}
                            className={`px-5 py-2 rounded-xl text-sm font-bold border transition-all ${
                                aiConfig.provider === p 
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            {p === 'gemini' ? 'Gemini (Recommended)' : p === 'moonshot' ? 'Moonshot (Kimi)' : p === 'zhipu' ? '智谱 (ChatGLM)' : p}
                        </button>
                    ))}
                </div>
            </div>

            {/* Guideline: Do not generate UI elements for entering or managing the Gemini API key. It is obtained from process.env.API_KEY. */}
            <div className="bg-blue-50 p-4 rounded-xl flex items-start border border-blue-100">
                <Bot className="text-blue-600 mr-3 mt-0.5 flex-shrink-0" size={20} />
                <p className="text-sm text-blue-800 leading-relaxed">
                    AI 服务的 API Key 已通过系统环境变量安全配置，无需手动填写。
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center">
                        <Globe size={14} className="mr-1 text-gray-400"/> 接口地址 (Base URL)
                    </label>
                    <input 
                        type="text" 
                        value={aiConfig.baseURL} 
                        onChange={e => setAiConfig({...aiConfig, baseURL: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 font-mono text-sm" 
                        placeholder="Gemini SDK ignores this"
                    />
                </div>
                <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1.5">模型名称 (Model ID)</label>
                     <input 
                        type="text" 
                        value={aiConfig.model} 
                        onChange={e => setAiConfig({...aiConfig, model: e.target.value})}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 font-mono text-sm" 
                    />
                </div>
            </div>
        </div>
      </div>

      {/* 3. Branding & Appearance */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-8 flex items-center">
             <div className="p-2 bg-purple-100 rounded-lg mr-3 text-purple-700">
                <Palette size={22} />
            </div>
            品牌形象与外观设置
        </h2>
        
        <div className="flex flex-col md:flex-row items-center mb-10 gap-8">
            <div className="w-32 h-32 rounded-3xl bg-gray-100 overflow-hidden border-4 border-white shadow-xl relative group ring-1 ring-gray-100">
                 <img src={appConfig.logoUrl} className="w-full h-full object-cover" alt="Logo" />
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={() => logoInputRef.current?.click()}>
                     <ImageIcon className="text-white" />
                 </div>
            </div>
            <div className="flex-1 text-center md:text-left">
                <h3 className="text-lg font-bold text-gray-900">小程序应用 Logo</h3>
                <p className="text-sm text-gray-500 mt-2 mb-4 leading-relaxed">显示在首页左上角、登录页及侧边栏。建议上传 200x200 像素的 PNG 图片。</p>
                <button 
                    onClick={() => logoInputRef.current?.click()}
                    className="px-6 py-2 bg-white border border-gray-200 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                >
                    点击更换 Logo
                </button>
                {/* FIX: Replaced invalid 'logoInputRef' prop with standard 'ref' prop to fix TypeScript error. */}
                <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={e => handleFileRead(e, 'logo')} />
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">主标题 (App Title)</label>
                <div className="relative">
                    <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                        type="text" 
                        value={appConfig.title} 
                        onChange={e => setAppConfig({...appConfig, title: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 font-bold" 
                    />
                </div>
            </div>
            <div>
                 <label className="block text-sm font-semibold text-gray-700 mb-2">主标题文字颜色</label>
                 <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-xl border border-gray-200">
                    <input 
                        type="color" 
                        value={appConfig.titleColor} 
                        onChange={e => setAppConfig({...appConfig, titleColor: e.target.value})}
                        className="h-9 w-16 p-1 border border-white rounded-lg cursor-pointer bg-transparent" 
                    />
                    <span className="text-sm text-gray-600 font-mono font-bold">{appConfig.titleColor.toUpperCase()}</span>
                 </div>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">副标题 (Subtitle)</label>
                <div className="relative">
                    <Type className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                        type="text" 
                        value={appConfig.subtitle} 
                        onChange={e => setAppConfig({...appConfig, subtitle: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900" 
                    />
                </div>
            </div>
            <div>
                 <label className="block text-sm font-semibold text-gray-700 mb-2">副标题文字颜色</label>
                 <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-xl border border-gray-200">
                    <input 
                        type="color" 
                        value={appConfig.subtitleColor} 
                        onChange={e => setAppConfig({...appConfig, subtitleColor: e.target.value})}
                        className="h-9 w-16 p-1 border border-white rounded-lg cursor-pointer bg-transparent" 
                    />
                    <span className="text-sm text-gray-600 font-mono font-bold">{appConfig.subtitleColor.toUpperCase()}</span>
                 </div>
            </div>
        </div>
      </div>

       <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-8 flex items-center">
             <div className="p-2 bg-blue-100 rounded-lg mr-3 text-blue-700">
                <Phone size={22} />
            </div>
            客服与联系信息
        </h2>
        
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">企业邮箱</label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="text" 
                            value={appConfig.contactEmail || ''} 
                            onChange={e => setAppConfig({...appConfig, contactEmail: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900" 
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">客服热线</label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input 
                            type="text" 
                            value={appConfig.contactPhone || ''} 
                            onChange={e => setAppConfig({...appConfig, contactPhone: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900" 
                        />
                    </div>
                </div>
            </div>

            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">微信客服二维码</label>
                <div className="flex items-center space-x-6">
                     <div className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center bg-gray-50 overflow-hidden relative group">
                        {appConfig.contactWechatQrUrl ? (
                            <img src={appConfig.contactWechatQrUrl} alt="QR" className="w-full h-full object-contain" />
                        ) : (
                             <ImageIcon className="text-gray-300" />
                        )}
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" onClick={() => qrInputRef.current?.click()}>
                             <ImageIcon className="text-white" />
                         </div>
                     </div>
                     <div className="flex-1">
                        <div className="relative mb-3">
                             <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                             <input 
                                type="text" 
                                value={appConfig.contactWechatId || ''} 
                                onChange={e => setAppConfig({...appConfig, contactWechatId: e.target.value})}
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none text-gray-900 text-sm" 
                                placeholder="微信ID"
                             />
                        </div>
                        <button 
                            onClick={() => qrInputRef.current?.click()}
                            className="text-xs font-bold text-blue-600 hover:text-blue-800 underline"
                        >
                            上传新二维码
                        </button>
                        <input type="file" ref={qrInputRef} className="hidden" accept="image/*" onChange={e => handleFileRead(e, 'qr')} />
                     </div>
                </div>
            </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
             <div className="p-2 bg-orange-100 rounded-lg mr-3 text-orange-700">
                <Zap size={22} />
            </div>
            功能模块开关控制
        </h2>
        
        <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-lg mr-4 text-blue-700">
                        <MessageSquare size={24} />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-gray-900">系统公告板模块</h3>
                        <p className="text-xs text-gray-500 mt-0.5">控制小程序是否接收和展示官方系统通知</p>
                    </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={enableNotices} onChange={e => setEnableNotices(e.target.checked)} />
                    <div className="w-12 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSettingsPage;
