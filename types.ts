import type { ReactElement } from 'react';

export enum Page {
  Home = 'home',
  Market = 'market',
  Profile = 'profile'
}

export interface UserProfile {
  avatar: string;
  nickname: string;
  phone: string;
  id: string;
  regDate?: string;
  status?: string;
}

export interface MusicTrack {
  id: number;
  title: string;
  artist: string;
  duration: string;
  cover: string;
  src?: string; 
  tags?: string[];
}

export interface Template {
  id: number;
  name: string;
  description: string;
  price: string;
  coverImage: string;
  tags: string[];
  musicTracks: number[]; 
  videos: { 
    title: string; 
    thumbnail: string;
    src?: string; 
  }[];
  pdfs: { title: string, pages: number }[];
}

export interface GuideStep {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface SolarTerm {
  name: string;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  icon: ReactElement;
}

export interface SpaceType {
  id: string;
  name: string;
  iconName: string;
}

export interface ExperienceParams {
  solarTerm: SolarTerm;
  spaceType: SpaceType;
  intensity: number;
  speed: number;
}

export interface Order {
  id: string;
  userId: string; 
  userPhone?: string; 
  title: string;
  date: string;
  amount: string;
  status: '已完成' | '待支付' | '已取消';
}

export interface Notice {
  id: string;
  title: string;
  date: string;
  content: string;
  imageUrl?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: string; 
  currency: string; 
  billingCycle: string; 
  features: string[];
  isPopular: boolean;
  style: 'standard' | 'highlight' | 'business'; 
  buttonText: string;
  detailContent: string; 
}

// FIX: Added Coupon and CouponTemplate types
export interface CouponTemplate {
  id: string;
  name: string;
  type: 'fixed' | 'discount'; // 'fixed' for fixed amount, 'discount' for percentage
  value: number; // Amount for fixed, percentage (e.g., 8 for 80%) for discount
  createdAt: string;
  publishedAt: string;
  validityDays: number;
  status: 'normal' | 'expired';
}

export interface Coupon {
  id: string;
  userId: string;
  userPhone?: string;
  templateId: string;
  title: string;
  description: string;
  type: 'fixed' | 'discount';
  value: number;
  expiryDate: string;
  status: 'unused' | 'used' | 'expired';
  usedDate?: string;
}

export interface AppConfig {
  logoUrl: string;
  title: string;
  subtitle: string;
  titleColor: string;
  subtitleColor: string;
  contactEmail: string;
  contactPhone: string;
  contactWechatId: string;
  contactWechatQrUrl: string;
}

export interface WechatPayConfig {
  mchId: string;        // 商户号
  appId: string;        // 关联AppID
  v3Key: string;        // APIv3 秘钥
  serialNo: string;     // 证书序列号
  certPem: string;      // API证书内容 (apiclient_cert.pem)
  keyPem: string;       // API私钥内容 (apiclient_key.pem)
}

export interface SmsConfig {
  provider: 'tencent' | 'aliyun' | 'custom';
  appId: string;
  appKey: string;
  signName: string;
  templateId: string;
}

export interface AIConfig {
  provider: 'gemini' | 'deepseek' | 'moonshot' | 'zhipu' | 'custom';
  baseURL: string;
  model: string;
}

export interface Feedback {
  id: string;
  userId: string;
  userPhone: string; 
  type: 'suggestion' | 'complaint' | 'other';
  content: string;
  images: string[];
  date: string;
  status: 'unread' | 'read';
}

export interface HelpCenterItem {
  question: string;
  answer: string;
}

export interface HelpCenterCategory {
  category: string;
  items: HelpCenterItem[];
}

export interface AboutUsData {
  intro: string; 
  vision: string; 
  website: string;
}

export interface LegalContent {
  serviceAgreement: string;
  privacyPolicy: string;
  footer: string;
}