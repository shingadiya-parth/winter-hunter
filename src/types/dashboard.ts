export type SeasonId = 'winter' | 'summer' | 'monsoon' | 'festive';

export type TabId =
  | 'prompts'
  | 'uploads'
  | 'links'
  | 'schedule'
  | 'analytics'
  | 'settings';

export type PromptStatus = 'Needs Image' | 'Queued' | 'Posted';

export interface PromptCard {
  id: string;
  slug: string;
  productName: string;
  category: string;
  aiAngle: string;
  targetVisual: string;
  fullPrompt: string;
  aspectRatio: '2:3';
  status: PromptStatus;
  boardName: string;
  estimatedPriceInr: string;
  imageUrl?: string;
  fallbackTone: 'cyan' | 'amber' | 'ice' | 'emerald';
}

export interface UploadedPinImage {
  id: string;
  filename: string;
  slug: string;
  matchedProductName: string;
  dimensions: string;
  fileSizeLabel: string;
  status: 'Ready to Post' | 'Scheduled';
  previewUrl?: string;
  fallbackTone: 'cyan' | 'amber' | 'ice' | 'emerald';
  uploadedAt: string;
}

export interface AffiliateProduct {
  id: string;
  slug: string;
  productName: string;
  category: string;
  priceInr: number;
  commissionRate: string;
  affiliateUrl: string;
  amazonTag: string;
  disclosureAdded: boolean;
  verified: boolean;
  clicksThisWeek: number;
  imageUrl?: string;
  fallbackTone: 'cyan' | 'amber' | 'ice' | 'emerald';
  summary: string;
}

export type SlotStatus = 'Posted' | 'Queued' | 'Scheduled';

export interface ScheduleSlot {
  id: string;
  dayIndex: number; // 0 = Today, 1 = Tomorrow, 2 = +2 Days, 3 = +3 Days
  timeIst: string; // e.g., "08:14"
  productName: string;
  slug: string;
  boardName: string;
  status: SlotStatus;
  impressionsEst: string;
}

export interface ChartDataPoint {
  label: string;
  impressions: number;
  clicks: number;
  saves: number;
}

export interface WeeklyRevenueLog {
  id: string;
  weekLabel: string;
  revenueInr: number;
  clicks: number;
  orders: number;
  notes: string;
}

export interface SeasonDataset {
  id: SeasonId;
  label: string;
  shortName: string;
  campaignState: 'Active' | 'Planned' | 'Paused';
  dateWindow: string;
  bannerSubtitle: string;
  accentHex: string;
  accentSoft: string;
  targetPinsPerDay: number;
  baseImpressions: number;
  impressionsDelta: string;
  baseClicks: number;
  baseRevenueInr: number;
  baseQueuedOffset: number;
  baseNeedsImageOffset: number;
  sparkImpressions: number[];
  sparkClicks: number[];
  sparkRevenue: number[];
  sparkQueue: number[];
  prompts: PromptCard[];
  uploads: UploadedPinImage[];
  products: AffiliateProduct[];
  scheduleDays: string[];
  schedule: ScheduleSlot[];
  chartSeries: ChartDataPoint[];
  revenueLogs: WeeklyRevenueLog[];
}

export interface ApiVaultConfig {
  geminiApiKey: string;
  pinterestAppId: string;
  pinterestAccessToken: string;
  amazonTag: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'cyan' | 'success' | 'amber' | 'danger';
}
