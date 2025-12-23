import { Template, MusicTrack, Order, Notice, AppConfig, SpaceType, SubscriptionPlan, GuideStep, AIConfig, Feedback, HelpCenterCategory, AboutUsData, WechatPayConfig, LegalContent, SmsConfig, Coupon, CouponTemplate } from '../types';
import { TEMPLATES, MUSIC_TRACKS, ORDERS, DEFAULT_NOTICES, DEFAULT_APP_CONFIG, SPACE_TYPES, DEFAULT_SUBSCRIPTION_PLANS, DEFAULT_GUIDE_STEPS, DEFAULT_AI_CONFIG, FEEDBACK_DATA, DEFAULT_HELP_CENTER, DEFAULT_ABOUT_US, DEFAULT_COUPONS, DEFAULT_COUPON_TEMPLATES } from '../constants';

const USE_REAL_BACKEND = false; 
const API_BASE_URL = 'http://localhost:3000/api'; 

const KEYS = {
    TEMPLATES: 'APP_TEMPLATES',
    MUSIC: 'APP_MUSIC_TRACKS',
    ORDERS: 'APP_ORDERS',
    USERS: 'APP_USERS',
    NOTICES: 'APP_NOTICES',
    APP_CONFIG: 'APP_CONFIG',
    PAY_CONFIG: 'APP_WECHAT_PAY_CONFIG',
    SMS_CONFIG: 'APP_SMS_CONFIG',
    SPACE_TYPES: 'APP_SPACE_TYPES',
    SUBSCRIPTION_PLANS: 'APP_SUBSCRIPTION_PLANS',
    GUIDE_STEPS: 'APP_GUIDE_STEPS',
    AI_CONFIG: 'APP_AI_CONFIG',
    CURRENT_USER_ID: 'APP_CURRENT_USER_ID',
    ACTIVE_SESSION: 'APP_ACTIVE_SESSION',
    FEEDBACK: 'APP_FEEDBACK',
    HELP_CENTER: 'APP_HELP_CENTER',
    ABOUT_US: 'APP_ABOUT_US',
    LEGAL_CONTENT: 'APP_LEGAL_CONTENT',
    ADMIN_CREDENTIALS: 'APP_ADMIN_CREDENTIALS',
    // FIX: Added keys for coupon data.
    COUPON_TEMPLATES: 'APP_COUPON_TEMPLATES',
    COUPONS: 'APP_COUPONS',
};

const DEFAULT_LEGAL: LegalContent = {
    serviceAgreement: `# 用户服务协议\n\n欢迎使用声景系统。在使用本服务前，请您务必审慎阅读、充分理解各条款内容。\n\n1. 账号注册与安全\n用户在注册账号时应提供真实有效的个人信息...\n\n2. 服务内容\n本系统为您提供基于节气的定制化声景体验...\n\n3. 用户行为规范\n用户在使用本服务过程中不得从事违反法律法规的行为...`,
    privacyPolicy: `# 隐私政策\n\n我们非常重视用户的隐私保护。本政策将向您说明我们如何收集、使用和保护您的个人信息。\n\n1. 我们收集的信息\n包括您的手机号、设备信息等...\n\n2. 信息的使用目的\n仅用于为您提供更好的声景推荐和账户服务...\n\n3. 信息的共享与披露\n我们不会在未经您同意的情况下向第三方分享您的隐私数据...`,
    footer: `© ${new Date().getFullYear()} 声景系统 · 版权所有`
};

const DEFAULT_SMS_CONFIG: SmsConfig = {
    provider: 'tencent',
    appId: '',
    appKey: '',
    signName: '',
    templateId: ''
};

const simulateNetwork = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers: { 'Content-Type': 'application/json' },
            ...options
        });
        if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
        return await response.json();
    } catch (error) {
        console.error(`Failed to fetch ${endpoint}:`, error);
        throw error;
    }
};

export const DataService = {
    init: () => {
        if (!USE_REAL_BACKEND) {
            if (!localStorage.getItem(KEYS.TEMPLATES)) localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(TEMPLATES));
            if (!localStorage.getItem(KEYS.MUSIC)) localStorage.setItem(KEYS.MUSIC, JSON.stringify(MUSIC_TRACKS));
            if (!localStorage.getItem(KEYS.ORDERS)) localStorage.setItem(KEYS.ORDERS, JSON.stringify(ORDERS));
            if (!localStorage.getItem(KEYS.USERS)) localStorage.setItem(KEYS.USERS, JSON.stringify([]));
            if (!localStorage.getItem(KEYS.NOTICES)) localStorage.setItem(KEYS.NOTICES, JSON.stringify(DEFAULT_NOTICES));
            if (!localStorage.getItem(KEYS.APP_CONFIG)) localStorage.setItem(KEYS.APP_CONFIG, JSON.stringify(DEFAULT_APP_CONFIG));
            if (!localStorage.getItem(KEYS.SPACE_TYPES)) localStorage.setItem(KEYS.SPACE_TYPES, JSON.stringify(SPACE_TYPES));
            if (!localStorage.getItem(KEYS.SUBSCRIPTION_PLANS)) localStorage.setItem(KEYS.SUBSCRIPTION_PLANS, JSON.stringify(DEFAULT_SUBSCRIPTION_PLANS));
            if (!localStorage.getItem(KEYS.GUIDE_STEPS)) localStorage.setItem(KEYS.GUIDE_STEPS, JSON.stringify(DEFAULT_GUIDE_STEPS));
            if (!localStorage.getItem(KEYS.AI_CONFIG)) localStorage.setItem(KEYS.AI_CONFIG, JSON.stringify(DEFAULT_AI_CONFIG));
            if (!localStorage.getItem(KEYS.FEEDBACK)) localStorage.setItem(KEYS.FEEDBACK, JSON.stringify(FEEDBACK_DATA));
            if (!localStorage.getItem(KEYS.HELP_CENTER)) localStorage.setItem(KEYS.HELP_CENTER, JSON.stringify(DEFAULT_HELP_CENTER));
            if (!localStorage.getItem(KEYS.ABOUT_US)) localStorage.setItem(KEYS.ABOUT_US, JSON.stringify(DEFAULT_ABOUT_US));
            if (!localStorage.getItem(KEYS.LEGAL_CONTENT)) localStorage.setItem(KEYS.LEGAL_CONTENT, JSON.stringify(DEFAULT_LEGAL));
            if (!localStorage.getItem(KEYS.ADMIN_CREDENTIALS)) localStorage.setItem(KEYS.ADMIN_CREDENTIALS, JSON.stringify({ username: '1', password: '1' }));
            if (!localStorage.getItem(KEYS.SMS_CONFIG)) localStorage.setItem(KEYS.SMS_CONFIG, JSON.stringify(DEFAULT_SMS_CONFIG));
            // FIX: Added initialization logic for coupon data.
            if (!localStorage.getItem(KEYS.COUPON_TEMPLATES)) localStorage.setItem(KEYS.COUPON_TEMPLATES, JSON.stringify(DEFAULT_COUPON_TEMPLATES));
            if (!localStorage.getItem(KEYS.COUPONS)) localStorage.setItem(KEYS.COUPONS, JSON.stringify(DEFAULT_COUPONS));
        }
    },

    // --- Auth methods ---
    sendSmsCode: async (phone: string): Promise<boolean> => {
        await simulateNetwork(1000);
        console.log(`%c[模拟短信] 发送给 ${phone} 的验证码是: 8888`, 'color: #166534; font-weight: bold; font-size: 14px;');
        return true; 
    },
    loginWithPhone: async (phone: string, code: string): Promise<any> => {
        await simulateNetwork(800);
        const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
        let user = users.find((u: any) => u.phone === phone);
        if (!user) {
            user = { id: Date.now().toString().slice(-8), avatar: '', nickname: `用户${phone.slice(-4)}`, phone: phone, regDate: new Date().toISOString().split('T')[0], status: '活跃' };
            users.push(user);
            localStorage.setItem(KEYS.USERS, JSON.stringify(users));
        }
        const sessionId = Date.now().toString() + Math.random().toString(36).substring(7);
        localStorage.setItem(KEYS.CURRENT_USER_ID, user.id);
        localStorage.setItem(KEYS.ACTIVE_SESSION, sessionId);
        return { user, sessionId };
    },
    logout: () => {
        localStorage.removeItem(KEYS.CURRENT_USER_ID);
        localStorage.removeItem(KEYS.ACTIVE_SESSION);
    },
    isLoggedIn: (): boolean => !!localStorage.getItem(KEYS.CURRENT_USER_ID),
    getCurrentUserId: (): string | null => localStorage.getItem(KEYS.CURRENT_USER_ID),
    getActiveSessionId: (): string | null => localStorage.getItem(KEYS.ACTIVE_SESSION),

    // --- Admin Auth ---
    getAdminCredentials: async (): Promise<{username: string, password: string}> => {
        await simulateNetwork(50);
        return JSON.parse(localStorage.getItem(KEYS.ADMIN_CREDENTIALS)!);
    },
    saveAdminCredentials: async (username: string, password: string): Promise<void> => {
        await simulateNetwork(500);
        localStorage.setItem(KEYS.ADMIN_CREDENTIALS, JSON.stringify({ username, password }));
    },
    
    // FIX: Added coupon management methods.
    // --- Coupon Methods ---
    getCouponTemplates: async (): Promise<CouponTemplate[]> => {
        await simulateNetwork();
        return JSON.parse(localStorage.getItem(KEYS.COUPON_TEMPLATES) || '[]');
    },
    getCoupons: async (): Promise<Coupon[]> => {
        await simulateNetwork();
        return JSON.parse(localStorage.getItem(KEYS.COUPONS) || '[]');
    },
    saveCouponTemplate: async (template: CouponTemplate) => {
        await simulateNetwork();
        const templates = await DataService.getCouponTemplates();
        const existingIndex = templates.findIndex(t => t.id === template.id);
        if (existingIndex > -1) {
            templates[existingIndex] = template;
        } else {
            templates.unshift(template);
        }
        localStorage.setItem(KEYS.COUPON_TEMPLATES, JSON.stringify(templates));
    },
    deleteCouponTemplate: async (id: string) => {
        await simulateNetwork();
        const templates = await DataService.getCouponTemplates();
        const filtered = templates.filter(t => t.id !== id);
        localStorage.setItem(KEYS.COUPON_TEMPLATES, JSON.stringify(filtered));
    },
    issueCoupons: async (batch: Coupon[]) => {
        await simulateNetwork(1000); // Simulate a longer operation
        const coupons = await DataService.getCoupons();
        const newCoupons = [...batch, ...coupons];
        localStorage.setItem(KEYS.COUPONS, JSON.stringify(newCoupons));
    },
    deleteCoupon: async (id: string) => {
        await simulateNetwork();
        const coupons = await DataService.getCoupons();
        const filtered = coupons.filter(c => c.id !== id);
        localStorage.setItem(KEYS.COUPONS, JSON.stringify(filtered));
    },

    // --- Other methods ---
    getSmsConfig: async (): Promise<SmsConfig> => {
        if (USE_REAL_BACKEND) return await apiFetch('/config/sms');
        const stored = localStorage.getItem(KEYS.SMS_CONFIG);
        return stored ? JSON.parse(stored) : DEFAULT_SMS_CONFIG;
    },
    saveSmsConfig: async (config: SmsConfig) => {
        if (USE_REAL_BACKEND) return await apiFetch('/config/sms', { method: 'PUT', body: JSON.stringify(config) });
        await simulateNetwork();
        localStorage.setItem(KEYS.SMS_CONFIG, JSON.stringify(config));
    },
    getWechatPayConfig: async (): Promise<WechatPayConfig> => {
        if (USE_REAL_BACKEND) return await apiFetch('/config/wechat-pay');
        const stored = localStorage.getItem(KEYS.PAY_CONFIG);
        return stored ? JSON.parse(stored) : { mchId: '', appId: '', v3Key: '', serialNo: '', certPem: '', keyPem: '' };
    },
    saveWechatPayConfig: async (config: WechatPayConfig) => {
        if (USE_REAL_BACKEND) return await apiFetch('/config/wechat-pay', { method: 'PUT', body: JSON.stringify(config) });
        await simulateNetwork();
        localStorage.setItem(KEYS.PAY_CONFIG, JSON.stringify(config));
    },
    getLegalContent: async (): Promise<LegalContent> => {
        if (USE_REAL_BACKEND) return await apiFetch('/content/legal');
        await simulateNetwork();
        const stored = localStorage.getItem(KEYS.LEGAL_CONTENT);
        return stored ? JSON.parse(stored) : DEFAULT_LEGAL;
    },
    saveLegalContent: async (content: LegalContent) => {
        if (USE_REAL_BACKEND) return await apiFetch('/content/legal', { method: 'PUT', body: JSON.stringify(content) });
        localStorage.setItem(KEYS.LEGAL_CONTENT, JSON.stringify(content));
    },
    getUsers: async (): Promise<any[]> => JSON.parse(localStorage.getItem(KEYS.USERS) || '[]'),
    getUser: async (id: string): Promise<any> => {
        const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
        return users.find((u: any) => String(u.id) === String(id));
    },
    updateUserProfile: async (profile: any) => {
        const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
        const updated = users.map((u: any) => u.id === profile.id ? { ...u, ...profile } : u);
        localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
    },
    updateUserStatus: async (id: string, status: string) => {
        const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
        const updated = users.map((u: any) => u.id === id ? { ...u, status } : u);
        localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
    },
    deleteUser: async (id: string) => {
        const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
        const filtered = users.filter((u: any) => u.id !== id);
        localStorage.setItem(KEYS.USERS, JSON.stringify(filtered));
    },
    getTemplates: async () => JSON.parse(localStorage.getItem(KEYS.TEMPLATES) || '[]'),
    addTemplate: async (item: Template) => {
        const list = JSON.parse(localStorage.getItem(KEYS.TEMPLATES) || '[]');
        localStorage.setItem(KEYS.TEMPLATES, JSON.stringify([item, ...list]));
    },
    updateTemplate: async (item: Template) => {
        const list = JSON.parse(localStorage.getItem(KEYS.TEMPLATES) || '[]');
        const updated = list.map((i: Template) => String(i.id) === String(item.id) ? item : i);
        localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(updated));
    },
    deleteTemplate: async (id: number) => {
        const list = JSON.parse(localStorage.getItem(KEYS.TEMPLATES) || '[]');
        localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(list.filter((i: Template) => String(i.id) !== String(id))));
    },
    getMusicTracks: async () => JSON.parse(localStorage.getItem(KEYS.MUSIC) || '[]'),
    addMusicTrack: async (item: MusicTrack) => {
        const list = JSON.parse(localStorage.getItem(KEYS.MUSIC) || '[]');
        localStorage.setItem(KEYS.MUSIC, JSON.stringify([item, ...list]));
    },
    updateMusicTrack: async (item: MusicTrack) => {
        const list = JSON.parse(localStorage.getItem(KEYS.MUSIC) || '[]');
        const updated = list.map((i: MusicTrack) => String(i.id) === String(item.id) ? item : i);
        localStorage.setItem(KEYS.MUSIC, JSON.stringify(updated));
    },
    deleteMusicTrack: async (id: number) => {
        const list = JSON.parse(localStorage.getItem(KEYS.MUSIC) || '[]');
        localStorage.setItem(KEYS.MUSIC, JSON.stringify(list.filter((i: MusicTrack) => String(i.id) !== String(id))));
    },
    getOrders: async () => JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]'),
    // FIX: Added getUserOrders method to fetch orders for a specific user.
    getUserOrders: async (uid: string) => (JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]') as Order[]).filter(o => o.userId === uid),
    getNotices: async () => JSON.parse(localStorage.getItem(KEYS.NOTICES) || '[]'),
    saveNotices: async (data: Notice[]) => localStorage.setItem(KEYS.NOTICES, JSON.stringify(data)),
    deleteNotice: async (id: string) => {
        const list = JSON.parse(localStorage.getItem(KEYS.NOTICES) || '[]');
        localStorage.setItem(KEYS.NOTICES, JSON.stringify(list.filter((n: Notice) => String(n.id) !== String(id))));
    },
    getAppConfig: async () => JSON.parse(localStorage.getItem(KEYS.APP_CONFIG) || JSON.stringify(DEFAULT_APP_CONFIG)),
    saveAppConfig: async (config: AppConfig) => localStorage.setItem(KEYS.APP_CONFIG, JSON.stringify(config)),
    getAIConfig: async () => JSON.parse(localStorage.getItem(KEYS.AI_CONFIG) || JSON.stringify(DEFAULT_AI_CONFIG)),
    saveAIConfig: async (config: AIConfig) => localStorage.setItem(KEYS.AI_CONFIG, JSON.stringify(config)),
    getSpaceTypes: async () => JSON.parse(localStorage.getItem(KEYS.SPACE_TYPES) || '[]'),
    addSpaceType: async (item: SpaceType) => {
        const list = JSON.parse(localStorage.getItem(KEYS.SPACE_TYPES) || '[]');
        localStorage.setItem(KEYS.SPACE_TYPES, JSON.stringify([item, ...list]));
    },
    updateSpaceType: async (item: SpaceType) => {
        const list = JSON.parse(localStorage.getItem(KEYS.SPACE_TYPES) || '[]');
        const updated = list.map((i: SpaceType) => String(i.id) === String(item.id) ? item : i);
        localStorage.setItem(KEYS.SPACE_TYPES, JSON.stringify(updated));
    },
    deleteSpaceType: async (id: string) => {
        const list = JSON.parse(localStorage.getItem(KEYS.SPACE_TYPES) || '[]');
        localStorage.setItem(KEYS.SPACE_TYPES, JSON.stringify(list.filter((i: SpaceType) => String(i.id) !== String(id))));
    },
    getSubscriptionPlans: async () => JSON.parse(localStorage.getItem(KEYS.SUBSCRIPTION_PLANS) || '[]'),
    updateSubscriptionPlan: async (plan: SubscriptionPlan) => {
        const list = JSON.parse(localStorage.getItem(KEYS.SUBSCRIPTION_PLANS) || '[]');
        const updated = list.map((p: SubscriptionPlan) => p.id === plan.id ? plan : p);
        localStorage.setItem(KEYS.SUBSCRIPTION_PLANS, JSON.stringify(updated));
    },
    addSubscriptionPlan: async (plan: SubscriptionPlan) => {
        await simulateNetwork();
        const list = JSON.parse(localStorage.getItem(KEYS.SUBSCRIPTION_PLANS) || '[]');
        localStorage.setItem(KEYS.SUBSCRIPTION_PLANS, JSON.stringify([plan, ...list]));
    },
    deleteSubscriptionPlan: async (planId: string) => {
        await simulateNetwork();
        const list = JSON.parse(localStorage.getItem(KEYS.SUBSCRIPTION_PLANS) || '[]');
        const filtered = list.filter((p: SubscriptionPlan) => p.id !== planId);
        localStorage.setItem(KEYS.SUBSCRIPTION_PLANS, JSON.stringify(filtered));
    },
    getGuideSteps: async () => JSON.parse(localStorage.getItem(KEYS.GUIDE_STEPS) || '[]').sort((a: any, b: any) => a.order - b.order),
    saveGuideSteps: async (steps: GuideStep[]) => localStorage.setItem(KEYS.GUIDE_STEPS, JSON.stringify(steps)),
    getFeedback: async () => JSON.parse(localStorage.getItem(KEYS.FEEDBACK) || '[]'),
    updateFeedbackStatus: async (id: string, status: 'read' | 'unread') => {
        const list = JSON.parse(localStorage.getItem(KEYS.FEEDBACK) || '[]');
        const updated = list.map((f: Feedback) => f.id === id ? { ...f, status } : f);
        localStorage.setItem(KEYS.FEEDBACK, JSON.stringify(updated));
    },
    getHelpCenter: async () => JSON.parse(localStorage.getItem(KEYS.HELP_CENTER) || '[]'),
    saveHelpCenter: async (data: HelpCenterCategory[]) => localStorage.setItem(KEYS.HELP_CENTER, JSON.stringify(data)),
    getAboutUs: async () => JSON.parse(localStorage.getItem(KEYS.ABOUT_US) || JSON.stringify(DEFAULT_ABOUT_US)),
    saveAboutUs: async (data: AboutUsData) => localStorage.setItem(KEYS.ABOUT_US, JSON.stringify(data))
};