import React from 'react';
// FIX: Added Coupon and CouponTemplate to the import.
import { MusicTrack, Template, SolarTerm, SpaceType, Order, Notice, AppConfig, SubscriptionPlan, GuideStep, AIConfig, Feedback, HelpCenterCategory, AboutUsData, Coupon, CouponTemplate } from './types';
// FIX: Replaced non-existent 'IceCrystal' icon with 'Sparkles'.
import { Home, ShoppingCart, User, Wifi, BookOpen, Coffee, Building2, Utensils, BedDouble, GraduationCap, Wine, Palette, Hospital, School, Sprout, CloudRain, Leaf, Sunrise, CloudSun, Wheat, Flame, Sun, Flower, SunDim, ThermometerSun, Thermometer, Wind, Cloudy, Droplets, Sunset, Snowflake, Sparkles, Package, CloudSnow, CloudHail, Moon, ThermometerSnowflake, MountainSnow, Dumbbell, Bath, Plane, Train, Landmark, Library, Armchair, Briefcase, Tent, Trees, Waves } from 'lucide-react';

// Map for dynamic icon rendering
export const ICON_MAP: Record<string, React.ElementType> = {
    Home, ShoppingCart, User, Wifi, BookOpen, Coffee, Building2, Utensils, BedDouble, GraduationCap, 
    Wine, Palette, Hospital, School, Dumbbell, Bath, Plane, Train, Landmark, Library,
    Sprout, CloudRain, Leaf, Sunrise, CloudSun, Wheat, Flame, Sun, Flower, SunDim, ThermometerSun, Thermometer, 
    Wind, Cloudy, Droplets, Sunset, Snowflake, Sparkles, Package, CloudSnow, CloudHail, Moon, ThermometerSnowflake, MountainSnow,
    Armchair, Briefcase, Tent, Trees, Waves
};

// Icons for static usage (legacy/UI)
export const ICONS = {
    Home: <Home size={24} />,
    Market: <ShoppingCart size={24} />,
    Profile: <User size={24} />,
    TeaHouse: <Coffee size={24} />,
    Cafe: <Coffee size={24} />,
    Bookstore: <BookOpen size={24} />,
    Hotel: <BedDouble size={24} />,
    Office: <Building2 size={24} />,
    Restaurant: <Utensils size={24} />,
    Yoga: <Wifi size={24} transform="rotate(45)" />,
    Bar: <Wine size={24} />,
    ArtGallery: <Palette size={24} />,
    Clinic: <Hospital size={24} />,
    School: <GraduationCap size={24} />,
    Gym: <Dumbbell size={24} />,
    Spa: <Bath size={24} />,
    Airport: <Plane size={24} />,
    Subway: <Train size={24} />,
    Museum: <Landmark size={24} />,
    Library: <Library size={24} />,
};

// Data
// FIX: Added size prop to all icons to provide type information for React.cloneElement, fixing a TypeScript error in HomePage.tsx.
export const SOLAR_TERMS: SolarTerm[] = [
    { name: '立春', season: 'spring', icon: <Sprout size={24} /> }, { name: '雨水', season: 'spring', icon: <CloudRain size={24} /> }, { name: '惊蛰', season: 'spring', icon: <Leaf size={24} /> },
    { name: '春分', season: 'spring', icon: <Sunrise size={24} /> }, { name: '清明', season: 'spring', icon: <CloudSun size={24} /> }, { name: '谷雨', season: 'spring', icon: <Wheat size={24} /> },
    { name: '立夏', season: 'summer', icon: <Flame size={24} /> }, { name: '小满', season: 'summer', icon: <Flower size={24} /> }, { name: '芒种', season: 'summer', icon: <Sun size={24} /> },
    { name: '夏至', season: 'summer', icon: <SunDim size={24} /> }, { name: '小暑', season: 'summer', icon: <ThermometerSun size={24} /> }, { name: '大暑', season: 'summer', icon: <Thermometer size={24} /> },
    { name: '立秋', season: 'autumn', icon: <Wind size={24} /> }, { name: '处暑', season: 'autumn', icon: <Cloudy size={24} /> }, { name: '白露', season: 'autumn', icon: <Droplets size={24} /> },
    { name: '秋分', season: 'autumn', icon: <Sunset size={24} /> }, { name: '寒露', season: 'autumn', icon: <Snowflake size={24} /> }, { name: '霜降', season: 'autumn', icon: <Sparkles size={24} /> },
    { name: '立冬', season: 'winter', icon: <Package size={24} /> }, { name: '小雪', season: 'winter', icon: <CloudSnow size={24} /> }, { name: '大雪', season: 'winter', icon: <CloudHail size={24} /> },
    { name: '冬至', season: 'winter', icon: <Moon size={24} /> }, { name: '小寒', season: 'winter', icon: <ThermometerSnowflake size={24} /> }, { name: '大寒', season: 'winter', icon: <MountainSnow size={24} /> },
];

export const SPACE_TYPES: SpaceType[] = [
    { id: 'st_1', name: '茶馆', iconName: 'Coffee' },
    { id: 'st_2', name: '咖啡厅', iconName: 'Coffee' },
    { id: 'st_3', name: '书店', iconName: 'BookOpen' },
    { id: 'st_4', name: '民宿', iconName: 'BedDouble' },
    { id: 'st_5', name: '零售空间', iconName: 'ShoppingCart' },
    { id: 'st_6', name: '餐厅', iconName: 'Utensils' },
    { id: 'st_7', name: '办公室', iconName: 'Building2' },
    { id: 'st_8', name: '瑜伽馆', iconName: 'Wifi' },
    { id: 'st_9', name: '酒吧', iconName: 'Wine' },
    { id: 'st_10', name: '美术馆', iconName: 'Palette' },
    { id: 'st_11', name: '医院', iconName: 'Hospital' },
    { id: 'st_12', name: '学校', iconName: 'GraduationCap' },
    { id: 'st_13', name: '健身房', iconName: 'Dumbbell' },
    { id: 'st_14', name: '水疗馆', iconName: 'Bath' },
    { id: 'st_15', name: '机场', iconName: 'Plane' },
    { id: 'st_16', name: '地铁站', iconName: 'Train' },
    { id: 'st_17', name: '博物馆', iconName: 'Landmark' },
    { id: 'st_18', name: '图书馆', iconName: 'Library' },
];

export const MUSIC_TRACKS: MusicTrack[] = [
    { id: 1, title: '静水流深', artist: '禅意', duration: '5:32', cover: 'https://picsum.photos/seed/m1/200', src: 'https://actions.google.com/sounds/v1/water/rain_on_roof.ogg' },
    { id: 2, title: '茶香氤氲', artist: '古韵', duration: '4:18', cover: 'https://picsum.photos/seed/m2/200', src: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg' },
    { id: 3, title: '晨曦微光', artist: '自然', duration: '6:05', cover: 'https://picsum.photos/seed/m3/200', src: 'https://actions.google.com/sounds/v1/water/rolling_brook_with_frogs.ogg' },
    { id: 4, title: '竹林听雨', artist: '清心', duration: '3:55', cover: 'https://picsum.photos/seed/m4/200', src: 'https://actions.google.com/sounds/v1/weather/rain_on_leaves.ogg' },
    { id: 5, title: '晚风习习', artist: '舒缓', duration: '7:12', cover: 'https://picsum.photos/seed/m5/200', src: 'https://actions.google.com/sounds/v1/nature/wind_through_trees.ogg' },
    { id: 6, title: '空山鸟语', artist: '自然', duration: '4:40', cover: 'https://picsum.photos/seed/m6/200', src: 'https://actions.google.com/sounds/v1/animals/grey_squirrel.ogg' },
    { id: 7, title: '月下独酌', artist: '古韵', duration: '5:01', cover: 'https://picsum.photos/seed/m7/200', src: 'https://actions.google.com/sounds/v1/water/brook.ogg' },
    { id: 8, title: '书卷墨香', artist: '文雅', duration: '3:45', cover: 'https://picsum.photos/seed/m8/200', src: 'https://actions.google.com/sounds/v1/foley/turning_pages.ogg' },
];

export const TEMPLATES: Template[] = [
    { id: 1, name: '禅意茶馆声景', description: '营造宁静致远的品茶氛围，让心灵沉淀。', price: '¥199/月', coverImage: 'https://picsum.photos/seed/t1/400/300', tags: ['茶馆', '安静', '冥想'], musicTracks: [1, 2, 4], videos: [{title: '茶道艺术', thumbnail:'https://picsum.photos/seed/v1/200'}], pdfs: [{title: '茶经品读', pages: 25}] },
    { id: 2, name: '午后咖啡馆', description: '慵懒爵士与轻快节奏，享受惬意的咖啡时光。', price: '¥129/月', coverImage: 'https://picsum.photos/seed/t2/400/300', tags: ['咖啡厅', '爵士', '放松'], musicTracks: [3, 5], videos: [{title: '咖啡拉花教程', thumbnail:'https://picsum.photos/seed/v2/200'}], pdfs: [{title: '精品咖啡豆介绍', pages: 18}] },
    { id: 3, name: '静谧书店氛围', description: '适合深度阅读的纯音乐，隔绝尘世喧嚣。', price: '¥99/月', coverImage: 'https://picsum.photos/seed/t3/400/300', tags: ['书店', '专注', '纯音乐'], musicTracks: [6, 8], videos: [{title: '作家访谈', thumbnail:'https://picsum.photos/seed/v3/200'}], pdfs: [{title: '新书推荐', pages: 30}] },
    { id: 4, name: '高级办公空间', description: '提升专注力与创造力的背景音乐，激发工作灵感。', price: '¥299/月', coverImage: 'https://picsum.photos/seed/t4/400/300', tags: ['办公室', '高效', '现代'], musicTracks: [3, 5, 6], videos: [{title: '高效工作法', thumbnail:'https://picsum.photos/seed/v4/200'}], pdfs: [{title: '团队管理手册', pages: 40}] },
    { id: 5, name: '瑜伽冥想引导', description: '引导呼吸，进入深度放松与自我链接。', price: '¥149/月', coverImage: 'https://picsum.photos/seed/t5/400/300', tags: ['瑜伽馆', '冥想', '身心合一'], musicTracks: [1, 4, 7], videos: [{title: '晨间瑜伽', thumbnail:'https://picsum.photos/seed/v5/200'}], pdfs: [{title: '冥想入门', pages: 15}] },
    { id: 6, name: '山水民宿之夜', description: '融入自然的虫鸣与流水，安然入眠。', price: '免费', coverImage: 'https://picsum.photos/seed/t6/400/300', tags: ['民宿', '自然', '助眠'], musicTracks: [4, 6], videos: [{title: '山间风景', thumbnail:'https://picsum.photos/seed/v6/200'}], pdfs: [{title: '周边游玩攻略', pages: 22}] },
];

export const ORDERS: Order[] = [
  { id: 'ORD001', userId: '12345678', userPhone: '13800138000', title: '高级版 - 年度订阅', date: '2024-05-10 09:45', amount: '¥499.00', status: '已完成' },
  { id: 'ORD002', userId: '12345678', userPhone: '13800138000', title: '禅意茶馆声景', date: '2024-05-01 14:20', amount: '¥199.00', status: '已完成' },
  { id: 'ORD003', userId: '98765432', userPhone: '13900139000', title: '个人版 - 月度订阅', date: '2024-04-28 18:00', amount: '¥19.00', status: '已取消' },
  { id: 'ORD004', userId: '55667788', userPhone: '13700137000', title: '午后咖啡馆', date: '2024-03-15 11:10', amount: '¥129.00', status: '已完成' },
  { id: 'ORD005', userId: '12345678', userPhone: '13800138000', title: '瑜伽冥想引导', date: '2024-06-01 10:00', amount: '¥149.00', status: '待支付' },
];

export const DEFAULT_NOTICES: Notice[] = [
    {
        id: 'n1',
        title: '系统升级维护通知',
        date: '2024-05-20',
        content: '亲爱的用户，为了提供更优质的服务，我们将于2024年5月25日凌晨2:00-4:00进行系统升级。期间可能会出现短暂的服务中断，给您带来的不便敬请谅解。升级内容包括：\n1. 优化音频加载速度\n2. 修复已知的小程序兼容性问题\n3. 新增夏至节气声景',
        imageUrl: 'https://picsum.photos/seed/notice1/600/300'
    },
    {
        id: 'n2',
        title: '夏日清凉特惠活动',
        date: '2024-06-01',
        content: '炎炎夏日，心静自然凉。即日起至6月30日，订阅高级版年卡立减50元！解锁所有夏季专属清凉声景，让您在家也能享受山间清风。',
        imageUrl: 'https://picsum.photos/seed/notice2/600/300'
    }
];

export const DEFAULT_APP_CONFIG: AppConfig = {
    logoUrl: 'https://i.imgur.com/8Q9Z5Yx.jpeg',
    title: '声景系统',
    subtitle: '东方生活方式的声景疗愈',
    titleColor: '#1f2937',
    subtitleColor: '#6b7280',
    contactEmail: 'business@soundscape.com',
    contactPhone: '400-888-9999',
    contactWechatId: 'SoundScapeCS',
    contactWechatQrUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SoundScapeCS'
};

export const DEFAULT_AI_CONFIG: AIConfig = {
    provider: 'gemini',
    baseURL: '',
    model: 'gemini-3-flash-preview'
};

export const DEFAULT_GUIDE_STEPS: GuideStep[] = [
    {
        id: 'g1',
        title: '欢迎使用声景系统！',
        content: '本系统旨在通过融合东方节气智慧与现代空间需求，为您打造专属的声景体验，帮助您放松、专注或改善环境氛围。',
        order: 1
    },
    {
        id: 'g2',
        title: '1. 选择节气声景',
        content: '顶部区域展示了四季与对应的节气。您可以首先点击“春、夏、秋、冬”来切换季节，然后选择一个具体的节气，系统将为您匹配符合该时节氛围的基础声景。',
        order: 2
    },
    {
        id: 'g3',
        title: '2. 设定空间类型',
        content: '根据您当前所处的环境，如“茶馆”、“书店”或“办公室”，选择一个空间类型。这将进一步优化声景，使其更贴合场景需求。',
        order: 3
    },
    {
        id: 'g4',
        title: '3. 调节呼吸节奏',
        content: '通过拖动“呼吸强度”和“节奏速度”的滑块，您可以实时调整声景的动态起伏与节奏快慢，创造出从“轻柔”到“强劲”的个性化体验。下方的动态视觉效果会直观反馈您的调节。',
        order: 4
    },
    {
        id: 'g5',
        title: '4. 开始体验与推荐',
        content: '完成以上设置后，点击“开始声景体验”即可沉浸其中。我们还为您准备了“为你推荐”歌单，点击任意曲目即可播放。',
        order: 5
    }
];

export const DEFAULT_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
    {
        id: 'plan_personal',
        name: '个人版',
        description: '适合个人探索与日常使用',
        price: '19',
        currency: '¥',
        billingCycle: '/月',
        features: ['解锁全部“基础声景库”', '支持个人设备使用'],
        isPopular: false,
        style: 'standard',
        buttonText: '选择个人版',
        detailContent: `
# 个人版订阅详情

### 为什么选择个人版？
个人版专为希望在日常生活中获得高质量声景体验的用户设计。无论是工作时的专注，还是休息时的放松，个人版都能满足您的基础需求。

### 包含权益
1. **全库访问**：无限制访问所有基础声景库，包含超过50种自然与环境音效。
2. **多设备支持**：支持在手机、平板和网页端登录，随时随地享受。
3. **无广告体验**：纯净的播放界面，没有任何干扰。

### 适用人群
- 学生党
- 自由职业者
- 冥想爱好者

订阅后立即生效，可随时取消。
        `
    },
    {
        id: 'plan_premium',
        name: '高级版',
        description: '解锁完整功能，享受极致体验',
        price: '49',
        currency: '¥',
        billingCycle: '/月',
        features: ['包含个人版所有功能', '解锁“高级声景模版”', '优先体验新功能'],
        isPopular: true,
        style: 'highlight',
        buttonText: '升级高级版',
        detailContent: `
# 高级版 - 极致声景体验

###尊享特权
升级到高级版，您将获得我们提供的最顶级的声景服务。除了基础库，您还将解锁由格莱美获奖团队制作的**大师级声景模版**。

### 核心权益
- **大师模版**：每周更新的专业级声景，针对睡眠、深度工作、创意激发等特定场景优化。
- **高音质**：支持无损音频播放，还原每一个声音细节。
- **离线下载**：将喜欢的声景下载到本地，无网络也能播放。
- **专属客服**：优先响应您的反馈与需求。

### 适合谁？
如果您对声音品质有较高要求，或者需要特定的功能性声景（如助眠、高效办公），高级版是您的不二之选。
        `
    },
    {
        id: 'plan_business',
        name: '进阶版',
        description: '为商业空间打造的场景化解决方案',
        price: '咨询',
        currency: '',
        billingCycle: '',
        features: ['完整商业使用授权', '专属客户支持', '多店铺管理系统'],
        isPopular: false,
        style: 'business',
        buttonText: '咨询进阶版',
        detailContent: `
# 进阶版 - 商业空间解决方案

### 赋能您的商业空间
声音是环境体验的重要组成部分。进阶版专为咖啡馆、书店、酒店、水疗中心等商业场所设计，帮助您通过声音提升品牌形象和顾客体验。

### 企业级功能
1. **商业授权**：所有音乐和声景均包含公播授权，免除版权后顾之忧。
2. **多区域控制**：通过一个账号管理多个店铺或房间的播放内容。
3. **定时播放**：设置定时任务，根据营业时间自动切换声景（如：早晨活力、午后惬意、晚间放松）。
4. **品牌定制**：我们可以为您定制专属的品牌声景（需额外付费）。

### 联系我们
由于商业需求的复杂性，请点击下方按钮联系我们的销售顾问，我们将为您提供一对一的咨询服务和定制报价。
        `
    }
];

export const DEFAULT_HELP_CENTER: HelpCenterCategory[] = [
  {
    category: '功能使用',
    items: [
      {
        question: '如何创建专属声景体验？',
        answer: '在首页，您可以按照以下步骤创建您的专属声景：\n1. 选择季节和对应的节气。\n2. 根据您所处的环境选择一个空间类型。\n3. 拖动滑块调节呼吸强度和节奏速度。\n4. 点击“开始声景体验”即可进入AI为您生成的沉浸式声景。'
      },
      {
        question: '如何使用模版市场？',
        answer: '模版市场为您提供了由专业声景设计师预设的方案。您可以浏览所有模版，或使用顶部的AI搜索功能，输入“适合冥想的安静音乐”等自然语言，快速找到您想要的声景模版。'
      },
       {
        question: '如何收藏喜欢的音乐？',
        answer: '在播放器界面，点击心形图标即可收藏当前播放的音乐。您可以在“我的” -> “我的收藏”页面查看所有收藏的曲目。'
      }
    ]
  },
  {
    category: '常见问题',
    items: [
      {
        question: '订阅计划有什么区别？',
        answer: '我们提供多种订阅计划以满足不同需求：\n- 个人版：解锁基础声景库，适合日常使用。\n- 高级版：解锁全部高级声景模版，支持多设备登录。\n- 进阶版：为商业空间提供完整的场景化解决方案和商业授权。'
      },
      {
        question: '音乐可以离线播放吗？',
        answer: '目前声景系统需要网络连接以保证AI生成和音乐内容的实时性，暂不支持离线播放功能。'
      },
      {
        question: '如何联系客服？',
        answer: '如果您遇到任何问题或有任何建议，请发送邮件至 support@soundscape.com 或在应用内通过“意见反馈”与我们联系。'
      }
    ]
  }
];

export const DEFAULT_ABOUT_US: AboutUsData = {
    intro: 'FUKIHUI 致力于将东方传统的节气智慧与现代生活空间相结合，通过精心设计的声景，为用户创造一个能够调和身心、回归宁静的精神栖息地。我们相信，声音是连接人与自然、过去与现在的桥梁。',
    vision: '我们希望 FUKIHUI 声景系统能成为您日常生活的一部分，无论是在品茶、阅读，还是在工作、冥想时，都能为您提供恰到好处的氛围，帮助您在喧嚣的世界中找到内心的平和与专注。',
    website: 'www.fukihui.com'
};

// FIX: Added default coupon data.
export const DEFAULT_COUPON_TEMPLATES: CouponTemplate[] = [
    { id: 'T1', name: '新人专享5元券', type: 'fixed', value: 5, createdAt: '2024-05-01', publishedAt: '2024-05-01', validityDays: 7, status: 'normal' },
    { id: 'T2', name: '夏季特惠8折券', type: 'discount', value: 8, createdAt: '2024-06-01', publishedAt: '2024-06-01', validityDays: 30, status: 'normal' },
    { id: 'T3', name: '春季新品体验券', type: 'fixed', value: 20, createdAt: '2024-03-01', publishedAt: '2024-03-01', validityDays: 30, status: 'expired' },
];

export const DEFAULT_COUPONS: Coupon[] = [
    { id: 'C1', userId: '12345678', userPhone: '13800138000', title: '新人专享5元券', type: 'fixed', value: 5, description: '全场通用', expiryDate: '2024-06-30', status: 'unused', templateId: 'T1' },
    { id: 'C2', userId: '12345678', userPhone: '13800138000', title: '夏季特惠8折券', type: 'discount', value: 8, description: '购买订阅可用', expiryDate: '2024-07-31', status: 'unused', templateId: 'T2' },
    { id: 'C3', userId: '98765432', userPhone: '13900139000', title: '新人专享5元券', type: 'fixed', value: 5, description: '全场通用', expiryDate: '2024-05-15', status: 'expired', templateId: 'T1' },
    { id: 'C4', userId: '55667788', userPhone: '13700137000', title: '夏季特惠8折券', type: 'discount', value: 8, description: '购买订阅可用', expiryDate: '2024-07-31', status: 'used', usedDate: '2024-06-05', templateId: 'T2' },
];

export const FEEDBACK_DATA: Feedback[] = [
    { id: 'f1', userId: '12345678', userPhone: '13800138000', type: 'suggestion', content: '希望增加更多夏季的雷雨声，现在的有点太短了。', images: [], date: '2024-05-15', status: 'unread' },
    { id: 'f2', userId: '98765432', userPhone: '', type: 'complaint', content: '昨天晚上播放器闪退了两次，请修复。', images: [], date: '2024-05-18', status: 'read' },
];