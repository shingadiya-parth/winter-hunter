import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  UploadCloud,
  Link2,
  CalendarClock,
  BarChart3,
  KeyRound,
  ChevronDown,
  Power,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Check,
  Snowflake,
  Sun,
  CloudRain,
  Flame,
  X,
} from 'lucide-react';
import type {
  AffiliateProduct,
  ApiVaultConfig,
  PromptCard,
  ScheduleSlot,
  SeasonDataset,
  SeasonId,
  SlotStatus,
  TabId,
  ToastItem,
  UploadedPinImage,
  WeeklyRevenueLog,
} from './types/dashboard';
import {
  SEASON_ORDER,
  createEmptySeasonData,
  generateRandomIstTimes,
} from './data/seasonalData';
import { LogoMark } from './components/LogoMark';
import { MetricCards } from './components/MetricCards';
import { PromptVaultTab } from './components/PromptVaultTab';
import { BulkUploadTab } from './components/BulkUploadTab';
import { ProductLinkVaultTab } from './components/ProductLinkVaultTab';
import { ScheduleCalendarTab } from './components/ScheduleCalendarTab';
import { AnalyticsEarningsTab } from './components/AnalyticsEarningsTab';
import { ApiVaultTab } from './components/ApiVaultTab';
import { BridgePreviewModal, BridgePreviewSection } from './components/BridgePreview';
import { ToastContainer } from './components/ToastContainer';

const STORAGE_KEY_SEASONS = 'wh_seasons_v2';
const STORAGE_KEY_VAULT = 'wh_vault_v2';

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  mobileLabel: string;
  icon: typeof Sparkles;
}> = [
  { id: 'prompts', label: 'Prompt Vault', mobileLabel: 'Prompts', icon: Sparkles },
  { id: 'uploads', label: 'Bulk Upload', mobileLabel: 'Upload', icon: UploadCloud },
  { id: 'links', label: 'Link Vault', mobileLabel: 'Links', icon: Link2 },
  { id: 'schedule', label: 'IST Schedule', mobileLabel: 'Slots', icon: CalendarClock },
  { id: 'analytics', label: 'Earnings', mobileLabel: 'Stats', icon: BarChart3 },
  { id: 'settings', label: 'API Vault', mobileLabel: 'Vault', icon: KeyRound },
];

const SEASON_ICONS: Record<SeasonId, typeof Snowflake> = {
  winter: Snowflake,
  summer: Sun,
  monsoon: CloudRain,
  festive: Flame,
};

function loadInitialSeasons(): Record<SeasonId, SeasonDataset> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SEASONS);
    if (!raw) return createEmptySeasonData();
    const parsed = JSON.parse(raw) as Record<SeasonId, SeasonDataset>;
    if (!parsed?.winter?.prompts) return createEmptySeasonData();
    return {
      ...createEmptySeasonData(),
      ...parsed,
    };
  } catch {
    return createEmptySeasonData();
  }
}

function loadInitialVault(): ApiVaultConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VAULT);
    if (!raw) {
      return {
        geminiApiKey: '',
        pinterestAppId: '1659578',
        pinterestAccessToken: '',
        amazonTag: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<ApiVaultConfig>;
    return {
      geminiApiKey: parsed.geminiApiKey ?? '',
      pinterestAppId: parsed.pinterestAppId ?? '1659578',
      pinterestAccessToken: parsed.pinterestAccessToken ?? '',
      amazonTag: parsed.amazonTag ?? '',
    };
  } catch {
    return {
      geminiApiKey: '',
      pinterestAppId: '1659578',
      pinterestAccessToken: '',
      amazonTag: '',
    };
  }
}

export default function App() {
  const [seasonDataMap, setSeasonDataMap] = useState<Record<SeasonId, SeasonDataset>>(
    loadInitialSeasons
  );
  const [activeSeasonId, setActiveSeasonId] = useState<SeasonId>('winter');
  const [activeTab, setActiveTab] = useState<TabId>('prompts');
  const [isHalted, setIsHalted] = useState(false);
  const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);
  const [bridgeModalProduct, setBridgeModalProduct] = useState<AffiliateProduct | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [apiVault, setApiVault] = useState<ApiVaultConfig>(loadInitialVault);

  const toastCounter = useRef(0);

  // Persist user's real entries in localStorage (blob object URLs are omitted so reloads never break)
  useEffect(() => {
    try {
      const sanitized: Record<SeasonId, SeasonDataset> = { ...seasonDataMap };
      SEASON_ORDER.forEach((sid) => {
        sanitized[sid] = {
          ...seasonDataMap[sid],
          uploads: seasonDataMap[sid].uploads.map((u) => ({
            ...u,
            previewUrl: u.previewUrl?.startsWith('blob:') ? undefined : u.previewUrl,
          })),
        };
      });
      localStorage.setItem(STORAGE_KEY_SEASONS, JSON.stringify(sanitized));
    } catch {
      // Ignore quota errors
    }
  }, [seasonDataMap]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_VAULT,
        JSON.stringify({
          geminiApiKey: '',
          pinterestAccessToken: '',
          pinterestAppId: apiVault.pinterestAppId,
          amazonTag: apiVault.amazonTag,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [apiVault.pinterestAppId, apiVault.amazonTag]);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastItem['tone'] = 'cyan') => {
      toastCounter.current += 1;
      const id = `toast-${toastCounter.current}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentSeason = seasonDataMap[activeSeasonId];
  const ActiveSeasonIcon = SEASON_ICONS[activeSeasonId];

  const updateCurrentSeason = useCallback(
    (updater: (prev: SeasonDataset) => SeasonDataset) => {
      setSeasonDataMap((map) => ({
        ...map,
        [activeSeasonId]: updater(map[activeSeasonId]),
      }));
    },
    [activeSeasonId]
  );

  const derivedMetrics = useMemo(() => {
    const needsImageCount = currentSeason.prompts.filter(
      (p) => p.status === 'Needs Image'
    ).length;
    const queuedPrompts = currentSeason.prompts.filter((p) => p.status === 'Queued').length;
    const readyUploads = currentSeason.uploads.filter(
      (u) => u.status === 'Ready to Post'
    ).length;
    const totalRevenue = currentSeason.revenueLogs.reduce(
      (sum, log) => sum + log.revenueInr,
      0
    );
    const totalClicks = currentSeason.revenueLogs.reduce((sum, log) => sum + log.clicks, 0);

    return {
      needsImageCount,
      queuedCount: queuedPrompts + readyUploads,
      revenueInr: totalRevenue,
      clicks: totalClicks,
      impressions: currentSeason.baseImpressions,
    };
  }, [currentSeason]);

  const copyTextSafe = async (text: string, title: string, description?: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Clipboard blocked in sandboxed preview
    }
    pushToast(title, description, 'cyan');
  };

  // Global Actions
  const handleToggleKillSwitch = () => {
    setIsHalted((prev) => {
      const next = !prev;
      pushToast(next ? 'Halted' : 'Active', undefined, next ? 'danger' : 'success');
      return next;
    });
  };

  const handleSelectSeason = (id: SeasonId) => {
    setActiveSeasonId(id);
    setSeasonMenuOpen(false);
    pushToast(seasonDataMap[id].label, undefined, id === 'winter' ? 'cyan' : 'amber');
  };

  // Prompt Vault Handlers
  const handleCopyPrompt = (card: PromptCard) => {
    copyTextSafe(card.fullPrompt, 'Prompt Copied', card.productName);
  };

  const handleMarkPromptQueued = (id: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      prompts: s.prompts.map((p) => (p.id === id ? { ...p, status: 'Queued' } : p)),
    }));
    pushToast('Queued', undefined, 'success');
  };

  const handleResetPromptStatus = (id: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      prompts: s.prompts.map((p) => (p.id === id ? { ...p, status: 'Needs Image' } : p)),
    }));
    pushToast('Moved to Need Img', undefined, 'amber');
  };

  const handleDeletePrompt = (id: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      prompts: s.prompts.filter((p) => p.id !== id),
    }));
    pushToast('Deleted', undefined, 'amber');
  };

  const handleAddPrompt = (
    productName: string,
    aiAngle: string,
    category: string,
    targetVisual: string
  ) => {
    const slug = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const card: PromptCard = {
      id: `p-${Date.now()}`,
      slug: slug || `pin-${Date.now()}`,
      productName,
      category,
      aiAngle,
      targetVisual,
      fullPrompt: targetVisual
        ? `${targetVisual}`
        : `Vertical 2:3 product photo of ${productName}, ${aiAngle}, 1000x1500 px.`,
      aspectRatio: '2:3',
      status: 'Needs Image',
      boardName: currentSeason.shortName,
      estimatedPriceInr: '',
      fallbackTone: 'cyan',
    };
    updateCurrentSeason((s) => ({ ...s, prompts: [card, ...s.prompts] }));
    pushToast('Prompt Added', productName, 'success');
  };

  // Bulk Upload Handlers
  const handleAddUploads = (files: UploadedPinImage[]) => {
    updateCurrentSeason((s) => ({ ...s, uploads: [...files, ...s.uploads] }));
    pushToast(`${files.length} Uploaded`, undefined, 'success');
  };

  const handleChangeUploadSlug = (uploadId: string, newSlug: string) => {
    const matched = currentSeason.prompts.find((p) => p.slug === newSlug);
    updateCurrentSeason((s) => ({
      ...s,
      uploads: s.uploads.map((u) =>
        u.id === uploadId
          ? {
              ...u,
              slug: newSlug,
              matchedProductName: matched ? matched.productName : newSlug,
            }
          : u
      ),
    }));
  };

  const handleDeleteUpload = (uploadId: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      uploads: s.uploads.filter((u) => u.id !== uploadId),
    }));
    pushToast('Removed', undefined, 'amber');
  };

  const handleScheduleAllReady = () => {
    updateCurrentSeason((s) => ({
      ...s,
      uploads: s.uploads.map((u) =>
        u.status === 'Ready to Post' ? { ...u, status: 'Scheduled' } : u
      ),
    }));
    pushToast('Batch Queued', undefined, 'success');
  };

  // Product Link Vault Handlers
  const handleAddProduct = (
    productName: string,
    slug: string,
    priceInr: number,
    affiliateUrl: string
  ) => {
    const tagMatch = affiliateUrl.match(/[?&]tag=([^&#]+)/i);
    const extractedTag = tagMatch?.[1] ?? '';
    const verified = /amazon\.in/i.test(affiliateUrl) && Boolean(extractedTag);

    const newProduct: AffiliateProduct = {
      id: `l-${Date.now()}`,
      slug,
      productName,
      category: currentSeason.shortName,
      priceInr,
      commissionRate: '',
      affiliateUrl,
      amazonTag: extractedTag || apiVault.amazonTag,
      disclosureAdded: true,
      verified,
      clicksThisWeek: 0,
      fallbackTone: 'amber',
      summary: '',
    };
    updateCurrentSeason((s) => ({ ...s, products: [newProduct, ...s.products] }));
    pushToast('Link Added', `/go/${slug}`, 'success');
  };

  const handleUpdateAffiliateUrl = (productId: string, url: string) => {
    const tagMatch = url.match(/[?&]tag=([^&#]+)/i);
    const extractedTag = tagMatch?.[1] ?? '';
    const verified = /amazon\.in/i.test(url) && Boolean(extractedTag);
    updateCurrentSeason((s) => ({
      ...s,
      products: s.products.map((p) =>
        p.id === productId
          ? { ...p, affiliateUrl: url, amazonTag: extractedTag, verified }
          : p
      ),
    }));
  };

  const handleToggleDisclosure = (productId: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      products: s.products.map((p) =>
        p.id === productId ? { ...p, disclosureAdded: !p.disclosureAdded } : p
      ),
    }));
  };

  const handleDeleteProduct = (productId: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== productId),
    }));
    pushToast('Removed', undefined, 'amber');
  };

  const handleCopyBridgeUrl = (slug: string) => {
    copyTextSafe(`https://winterhunter.vercel.app/go/${slug}`, 'Copied', `/go/${slug}`);
  };

  // Schedule Handlers
  const handleGenerateDaySlots = (dayIndex: number) => {
    const times = generateRandomIstTimes(8);
    const created: ScheduleSlot[] = times.map((t, i) => {
      const prompt = currentSeason.prompts[i % Math.max(currentSeason.prompts.length, 1)];
      return {
        id: `sl-${Date.now()}-${i}`,
        dayIndex,
        timeIst: t,
        productName: prompt ? prompt.productName : `Slot ${i + 1}`,
        slug: prompt ? prompt.slug : `slot-${i + 1}`,
        boardName: currentSeason.shortName,
        status: 'Scheduled',
        impressionsEst: '—',
      };
    });
    updateCurrentSeason((s) => ({
      ...s,
      schedule: [...s.schedule.filter((sl) => sl.dayIndex !== dayIndex), ...created],
    }));
    pushToast('8 IST Slots Created', '08:00 – 22:00', 'success');
  };

  const handleAddSingleSlot = (dayIndex: number) => {
    const [time] = generateRandomIstTimes(1);
    const newSlot: ScheduleSlot = {
      id: `sl-${Date.now()}`,
      dayIndex,
      timeIst: time,
      productName: 'New Pin Slot',
      slug: `pin-${Date.now().toString().slice(-4)}`,
      boardName: currentSeason.shortName,
      status: 'Scheduled',
      impressionsEst: '—',
    };
    updateCurrentSeason((s) => ({ ...s, schedule: [...s.schedule, newSlot] }));
    pushToast('Slot Added', `${time} IST`, 'cyan');
  };

  const handleShuffleDayTimes = (dayIndex: number) => {
    const daySlots = currentSeason.schedule.filter((s) => s.dayIndex === dayIndex);
    const times = generateRandomIstTimes(daySlots.length);
    let idx = 0;
    updateCurrentSeason((s) => ({
      ...s,
      schedule: s.schedule.map((slot) => {
        if (slot.dayIndex !== dayIndex) return slot;
        const nextTime = times[idx] ?? slot.timeIst;
        idx += 1;
        return { ...slot, timeIst: nextTime };
      }),
    }));
    pushToast('IST Times Shuffled', undefined, 'cyan');
  };

  const handleCycleSlotStatus = (slotId: string) => {
    const order: SlotStatus[] = ['Scheduled', 'Queued', 'Posted'];
    updateCurrentSeason((s) => ({
      ...s,
      schedule: s.schedule.map((sl) =>
        sl.id === slotId
          ? { ...sl, status: order[(order.indexOf(sl.status) + 1) % order.length] }
          : sl
      ),
    }));
  };

  const handlePublishSlotNow = (slotId: string) => {
    if (isHalted) return;
    updateCurrentSeason((s) => ({
      ...s,
      schedule: s.schedule.map((sl) =>
        sl.id === slotId ? { ...sl, status: 'Posted' } : sl
      ),
    }));
    pushToast('Marked Posted', undefined, 'success');
  };

  const handleDeleteSlot = (slotId: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      schedule: s.schedule.filter((sl) => sl.id !== slotId),
    }));
  };

  // Analytics & Earnings Handlers
  const handleLogRevenue = (entry: Omit<WeeklyRevenueLog, 'id'>) => {
    const newLog: WeeklyRevenueLog = { ...entry, id: `rev-${Date.now()}` };
    updateCurrentSeason((s) => {
      const nextLogs = [newLog, ...s.revenueLogs];
      const nextChart = [
        ...s.chartSeries,
        {
          label: entry.weekLabel,
          impressions: entry.clicks * 20,
          clicks: entry.clicks,
          saves: Math.round(entry.clicks * 0.4),
        },
      ];
      return {
        ...s,
        revenueLogs: nextLogs,
        chartSeries: nextChart,
        sparkRevenue: [...s.sparkRevenue, entry.revenueInr].slice(-8),
        sparkClicks: [...s.sparkClicks, entry.clicks].slice(-8),
      };
    });
    pushToast('Saved', `₹${entry.revenueInr.toLocaleString('en-IN')}`, 'success');
  };

  const handleDeleteRevenueLog = (id: string) => {
    updateCurrentSeason((s) => ({
      ...s,
      revenueLogs: s.revenueLogs.filter((l) => l.id !== id),
    }));
    pushToast('Deleted', undefined, 'amber');
  };

  // Vault Handlers
  const handleSaveVault = (next: ApiVaultConfig) => {
    setApiVault(next);
    pushToast('Vault Saved', undefined, 'success');
  };

  const handleTestVaultConnection = () => {
    const hasTag = Boolean(apiVault.amazonTag.trim());
    pushToast(
      hasTag ? 'Config Ready' : 'Tag Missing',
      `App ID ${apiVault.pinterestAppId || '—'}`,
      hasTag ? 'success' : 'amber'
    );
  };

  const featuredBridgeProduct = currentSeason.products[0] ?? null;

  const getTabCount = (tabId: TabId): number => {
    switch (tabId) {
      case 'prompts':
        return currentSeason.prompts.length;
      case 'uploads':
        return currentSeason.uploads.length;
      case 'links':
        return currentSeason.products.length;
      case 'schedule':
        return currentSeason.schedule.length;
      case 'analytics':
        return currentSeason.revenueLogs.length;
      default:
        return 0;
    }
  };

  return (
    <div className="min-h-screen bg-[#070A12] text-slate-100 flex overflow-x-hidden">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[248px] bg-[#0A0F1B] border-r border-slate-800/90 flex-col z-30">
        <div className="px-5 py-5 border-b border-slate-800/80 flex items-center gap-3">
          <LogoMark />
          <div className="min-w-0">
            <span className="block font-display text-sm font-bold tracking-[0.08em] text-white">
              WINTER HUNTER
            </span>
            <span className="block font-mono text-[10px] text-[#38BDF8]">
              Amazon.in · Pinterest
            </span>
          </div>
        </div>

        <nav aria-label="Main navigation" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const count = getTabCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`group w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#00F0FF]/12 text-[#00F0FF] border border-[#00F0FF]/35 shadow-[0_0_20px_rgba(0,240,255,0.08)]'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/55 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-[#00F0FF]' : 'text-slate-400 group-hover:text-[#38BDF8]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {count > 0 && (
                  <span className="font-mono text-[11px] tabular-nums text-slate-400">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-2.5">
          {featuredBridgeProduct && (
            <button
              type="button"
              onClick={() => setBridgeModalProduct(featuredBridgeProduct)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#070A12] hover:bg-slate-900 border border-slate-800 hover:border-[#F59E0B]/50 text-xs transition-colors"
            >
              <span className="font-mono text-[#38BDF8] truncate">
                /go/{featuredBridgeProduct.slug}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            </button>
          )}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 px-1">
            <span>₹0 Tier</span>
            <span>App {apiVault.pinterestAppId || '—'}</span>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-[248px] flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Ultra-Clean Single-Row Sticky Header */}
        <header className="sticky top-0 z-20 h-14 sm:h-16 bg-[#070A12]/92 backdrop-blur-md border-b border-slate-800/90 px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5">
          {/* Left: Mobile brand / Desktop status */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden flex items-center gap-2 min-w-0">
              <LogoMark className="w-8 h-8" />
              <span className="font-display text-sm font-bold tracking-[0.06em] text-white whitespace-nowrap truncate">
                WINTER HUNTER
              </span>
            </div>

            <div
              className={`hidden lg:inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium whitespace-nowrap ${
                isHalted
                  ? 'bg-rose-500/12 border-rose-500/40 text-rose-300'
                  : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isHalted ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse'
                }`}
              />
              {isHalted ? 'Halted' : 'Active'}
            </div>
          </div>

          {/* Right: Season Trigger + Kill Switch */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Anchored Dropdown / Mobile Modal Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSeasonMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-[#0E1422] hover:bg-[#141C2F] border border-slate-700/80 hover:border-[#00F0FF]/50 text-xs font-medium text-white transition-all whitespace-nowrap shrink-0"
              >
                <ActiveSeasonIcon
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: currentSeason.accentHex }}
                />
                <span className="hidden sm:inline">{currentSeason.label}</span>
                <span className="sm:hidden">{currentSeason.shortName}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    seasonMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Desktop Popover ONLY */}
              {seasonMenuOpen && (
                <>
                  <div
                    className="hidden sm:block fixed inset-0 z-10"
                    onClick={() => setSeasonMenuOpen(false)}
                  />
                  <div
                    role="listbox"
                    className="hidden sm:block absolute right-0 mt-2 w-60 z-30 rounded-xl bg-[#0E1422] border border-slate-700 shadow-2xl shadow-black/80 py-1.5"
                  >
                    {SEASON_ORDER.map((sid) => {
                      const season = seasonDataMap[sid];
                      const SIcon = SEASON_ICONS[sid];
                      const isSelected = sid === activeSeasonId;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => handleSelectSeason(sid)}
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                            isSelected
                              ? 'bg-[#00F0FF]/12 text-white'
                              : 'text-slate-300 hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <SIcon className="w-4 h-4 shrink-0" style={{ color: season.accentHex }} />
                            <span className="truncate text-xs font-semibold">{season.label}</span>
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-[#00F0FF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Kill Switch */}
            <button
              type="button"
              onClick={handleToggleKillSwitch}
              aria-pressed={isHalted}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                isHalted
                  ? 'bg-rose-500/20 border-rose-500 text-rose-200 shadow-[0_0_16px_rgba(244,63,94,0.3)]'
                  : 'bg-[#F59E0B]/12 border-[#F59E0B]/55 text-[#F59E0B] hover:bg-[#F59E0B]/22'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isHalted ? 'HALTED' : 'Active'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Bottom Sheet Season Picker (ZERO Clipping!) */}
        {seasonMenuOpen && (
          <div
            className="sm:hidden fixed inset-0 z-50 flex items-end bg-black/75 backdrop-blur-xs"
            onClick={() => setSeasonMenuOpen(false)}
          >
            <div
              className="w-full rounded-t-3xl bg-[#0E1422] border-t border-slate-700 p-5 pb-8 space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="font-display text-base font-semibold text-white">Select Season</h3>
                <button
                  type="button"
                  onClick={() => setSeasonMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {SEASON_ORDER.map((sid) => {
                  const season = seasonDataMap[sid];
                  const SIcon = SEASON_ICONS[sid];
                  const isSelected = sid === activeSeasonId;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => handleSelectSeason(sid)}
                      className={`w-full px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3 border transition-all ${
                        isSelected
                          ? 'bg-[#00F0FF]/12 border-[#00F0FF]/45 text-white'
                          : 'bg-[#070A12] border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <SIcon className="w-5 h-5 shrink-0" style={{ color: season.accentHex }} />
                        <span className="text-sm font-semibold truncate">{season.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0">
                        {season.dateWindow}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 w-full max-w-[1400px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
          {/* Compact Visual Campaign Strip */}
          <section
            className="rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3"
            style={{
              backgroundColor: '#0E1422',
              borderColor: isHalted ? 'rgba(244, 63, 94, 0.45)' : `${currentSeason.accentHex}38`,
              backgroundImage: isHalted
                ? 'radial-gradient(circle at 90% 50%, rgba(244, 63, 94, 0.14), transparent 55%)'
                : `radial-gradient(circle at 92% 50%, ${currentSeason.accentSoft}, transparent 55%)`,
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="icon-chip w-10 h-10 border shrink-0"
                style={{
                  backgroundColor: isHalted ? 'rgba(244, 63, 94, 0.14)' : `${currentSeason.accentHex}18`,
                  borderColor: isHalted ? 'rgba(244, 63, 94, 0.45)' : `${currentSeason.accentHex}45`,
                  color: isHalted ? '#FB7185' : currentSeason.accentHex,
                }}
              >
                <ActiveSeasonIcon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {currentSeason.label}
                </h1>
                <p className="font-mono text-[11px] text-slate-400">
                  {currentSeason.dateWindow} · {isHalted ? 'HALTED' : currentSeason.campaignState}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('prompts')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00F0FF]/12 hover:bg-[#00F0FF]/22 border border-[#00F0FF]/35 text-xs font-semibold text-[#00F0FF] transition-all whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Prompts
            </button>
          </section>

          {/* 4 Summary Metrics Cards (all real/0 by default) */}
          <MetricCards
            impressions={derivedMetrics.impressions}
            clicks={derivedMetrics.clicks}
            revenueInr={derivedMetrics.revenueInr}
            queuedCount={derivedMetrics.queuedCount}
            needsImageCount={derivedMetrics.needsImageCount}
            targetPinsPerDay={currentSeason.targetPinsPerDay}
            sparkImpressions={currentSeason.sparkImpressions}
            sparkClicks={currentSeason.sparkClicks}
            sparkRevenue={currentSeason.sparkRevenue}
            sparkQueue={currentSeason.sparkQueue}
            isHalted={isHalted}
            onCardClick={(target) => setActiveTab(target)}
          />

          {/* Active Workspace Tab Content */}
          <div role="tabpanel">
            {activeTab === 'prompts' && (
              <PromptVaultTab
                prompts={currentSeason.prompts}
                onCopyPrompt={handleCopyPrompt}
                onMarkQueued={handleMarkPromptQueued}
                onResetStatus={handleResetPromptStatus}
                onDeletePrompt={handleDeletePrompt}
                onAddPrompt={handleAddPrompt}
              />
            )}

            {activeTab === 'uploads' && (
              <BulkUploadTab
                uploads={currentSeason.uploads}
                availablePrompts={currentSeason.prompts}
                onAddUploads={handleAddUploads}
                onChangeSlug={handleChangeUploadSlug}
                onDeleteUpload={handleDeleteUpload}
                onScheduleAllReady={handleScheduleAllReady}
              />
            )}

            {activeTab === 'links' && (
              <ProductLinkVaultTab
                products={currentSeason.products}
                defaultAmazonTag={apiVault.amazonTag}
                onAddProduct={handleAddProduct}
                onUpdateUrl={handleUpdateAffiliateUrl}
                onToggleDisclosure={handleToggleDisclosure}
                onDeleteProduct={handleDeleteProduct}
                onCopyBridgeUrl={handleCopyBridgeUrl}
                onPreviewBridge={(p) => setBridgeModalProduct(p)}
              />
            )}

            {activeTab === 'schedule' && (
              <ScheduleCalendarTab
                scheduleDays={currentSeason.scheduleDays}
                schedule={currentSeason.schedule}
                isHalted={isHalted}
                onGenerateDaySlots={handleGenerateDaySlots}
                onAddSingleSlot={handleAddSingleSlot}
                onShuffleDayTimes={handleShuffleDayTimes}
                onCycleSlotStatus={handleCycleSlotStatus}
                onPublishSlotNow={handlePublishSlotNow}
                onDeleteSlot={handleDeleteSlot}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsEarningsTab
                chartSeries={currentSeason.chartSeries}
                revenueLogs={currentSeason.revenueLogs}
                onLogRevenue={handleLogRevenue}
                onDeleteLog={handleDeleteRevenueLog}
              />
            )}

            {activeTab === 'settings' && (
              <ApiVaultTab
                config={apiVault}
                onSaveConfig={handleSaveVault}
                onTestConnection={handleTestVaultConnection}
                onCopyValue={(label, val) => copyTextSafe(val, `${label} Copied`)}
              />
            )}
          </div>

          {/* Bridge Preview Strip */}
          <BridgePreviewSection
            product={featuredBridgeProduct}
            onOpenModal={(p) => setBridgeModalProduct(p)}
            onCopyBridge={handleCopyBridgeUrl}
            onContinueClick={() =>
              pushToast('Redirect Ready', 'Opens Amazon.in in production', 'amber')
            }
            onAddProductClick={() => setActiveTab('links')}
          />

          {/* Compact 1-Line Icon Compliance Bar */}
          <footer className="flex flex-wrap items-center justify-center sm:justify-between gap-3 py-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF]" />
              ₹0 Tier
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
              Pinterest API Pending
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Amazon Associates Ready
            </span>
          </footer>
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (All 6 Tabs, Zero Scroll!) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0A0F1B]/96 backdrop-blur-lg border-t border-slate-800/95 grid grid-cols-6 px-1 py-1.5 safe-area-inset-bottom"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-all ${
                isActive ? 'text-[#00F0FF]' : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute -top-1.5 w-6 h-[2.5px] rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
              )}
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
              <span className="text-[10px] font-medium leading-none">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Bridge Preview Modal */}
      <BridgePreviewModal
        product={bridgeModalProduct}
        onClose={() => setBridgeModalProduct(null)}
        onContinueClick={() =>
          pushToast('Redirect Ready', 'Opens Amazon.in in production', 'amber')
        }
      />

      {/* Toasts */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
