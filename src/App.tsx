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
  Database,
} from 'lucide-react';
import type {
  AffiliateProduct,
  ApiVaultConfig,
  PromptCard,
  PromptStatus,
  ScheduleSlot,
  SeasonId,
  SlotStatus,
  TabId,
  ToastItem,
  UploadedPinImage,
  WeeklyRevenueLog,
} from './types/dashboard';
import { generateRandomIstTimes } from './data/seasonalData';
import { initAnalyticsSafe } from './lib/firebase';
import {
  DEFAULT_SETTINGS_DOC,
  FALLBACK_SEASONS,
  removeEarningDoc,
  removePinDoc,
  removeProductDoc,
  saveEarningDoc,
  savePinDoc,
  saveProductDoc,
  saveSeasonDoc,
  saveSettingsDoc,
  subscribeEarnings,
  subscribePins,
  subscribeProducts,
  subscribeSeasons,
  subscribeSettings,
  updatePinDoc,
  updateProductDoc,
  type FirestoreEarningWeeklyDoc,
  type FirestorePinDoc,
  type FirestoreProductDoc,
  type FirestoreSeasonDoc,
  type FirestoreSettingsDoc,
} from './services/firestoreService';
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
import { BridgeRoutePage } from './pages/BridgeRoutePage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';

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

const SCHEDULE_DAYS = ['Today', 'Tomorrow', 'Day 3', 'Day 4'];

function generateWindowTimes(count: number, startHHMM: string, endHHMM: string, minGapMinutes: number): string[] {
  const [sh, sm] = startHHMM.split(':').map(Number);
  const [eh, em] = endHHMM.split(':').map(Number);
  const start = Number.isFinite(sh) && Number.isFinite(sm) ? sh * 60 + sm : 8 * 60;
  const end = Number.isFinite(eh) && Number.isFinite(em) ? eh * 60 + em : 22 * 60;
  if (end <= start + 30 || count <= 0) {
    return generateRandomIstTimes(Math.max(1, count));
  }
  const span = end - start;
  const bucketSize = Math.max(minGapMinutes, Math.floor(span / count));
  const out: string[] = [];
  let prev = start - minGapMinutes;
  for (let i = 0; i < count; i++) {
    const slotStart = Math.max(prev + minGapMinutes, start + i * Math.floor(span / count));
    const slotEnd = Math.min(end - 1, slotStart + Math.max(10, Math.floor(bucketSize * 0.6)));
    const picked =
      slotEnd > slotStart
        ? slotStart + Math.floor(Math.random() * (slotEnd - slotStart))
        : Math.min(end - 1, slotStart);
    prev = picked;
    const hrs = Math.floor(picked / 60);
    const mins = picked % 60;
    out.push(`${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
  }
  return out;
}

function pinStatusToPromptStatus(status: FirestorePinDoc['status']): PromptStatus {
  if (status === 'needs_image') return 'Needs Image';
  if (status === 'posted') return 'Posted';
  return 'Queued';
}

function pinStatusToSlotStatus(status: FirestorePinDoc['status']): SlotStatus {
  if (status === 'posted') return 'Posted';
  if (status === 'queued') return 'Queued';
  return 'Scheduled';
}

export default function App() {
  // History API route state for Vercel (/ , /go/:slug , /privacy)
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Safe Analytics initialization
  useEffect(() => {
    void initAnalyticsSafe();
  }, []);

  // Firestore Live Collections + Fallback Defaults
  const [seasons, setSeasons] = useState<FirestoreSeasonDoc[]>(FALLBACK_SEASONS);
  const [products, setProducts] = useState<FirestoreProductDoc[]>([]);
  const [pins, setPins] = useState<FirestorePinDoc[]>([]);
  const [settings, setSettings] = useState<FirestoreSettingsDoc>(DEFAULT_SETTINGS_DOC);
  const [earnings, setEarnings] = useState<FirestoreEarningWeeklyDoc[]>([]);
  const [uploadsBySeason, setUploadsBySeason] = useState<Record<SeasonId, UploadedPinImage[]>>({
    winter: [],
    summer: [],
    monsoon: [],
    festive: [],
  });

  const [syncState, setSyncState] = useState<'connecting' | 'live' | 'fallback'>('connecting');
  const [activeSeasonId, setActiveSeasonId] = useState<SeasonId>('winter');
  const [activeTab, setActiveTab] = useState<TabId>('prompts');
  const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);
  const [bridgeModalProduct, setBridgeModalProduct] = useState<AffiliateProduct | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [apiVault, setApiVault] = useState<ApiVaultConfig>({
    geminiApiKey: '',
    pinterestAppId: '1659578',
    pinterestAccessToken: '',
    amazonTag: '',
  });

  const toastCounter = useRef(0);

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

  // Subscribe to all 5 Firestore collections in real-time
  useEffect(() => {
    let anyLive = false;
    const markLive = () => {
      if (!anyLive) {
        anyLive = true;
        setSyncState('live');
      }
    };
    const markFallback = () => {
      if (!anyLive) setSyncState('fallback');
    };

    const unsubs = [
      subscribeSeasons((docs) => {
        markLive();
        if (docs.length > 0) {
          // Merge with fallback so all 4 season slots stay accessible
          const merged = FALLBACK_SEASONS.map(
            (fb) => docs.find((d) => d.id === fb.id) ?? fb
          );
          setSeasons(merged);
        }
      }, markFallback),

      subscribeProducts((docs) => {
        markLive();
        setProducts(docs);
      }, markFallback),

      subscribePins((docs) => {
        markLive();
        setPins(docs);
      }, markFallback),

      subscribeSettings((docData) => {
        markLive();
        if (docData) {
          setSettings(docData);
          setApiVault((prev) => ({
            ...prev,
            pinterestAppId: docData.pinterestAppId ?? prev.pinterestAppId,
            amazonTag: docData.amazonTag ?? prev.amazonTag,
          }));
        }
      }, markFallback),

      subscribeEarnings((docs) => {
        markLive();
        setEarnings(docs);
      }, markFallback),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  const currentSeason = useMemo(
    () => seasons.find((s) => s.id === activeSeasonId) ?? FALLBACK_SEASONS[0],
    [seasons, activeSeasonId]
  );

  const isHalted = settings.killSwitch;
  const ActiveSeasonIcon = SEASON_ICONS[activeSeasonId];

  // Filter live collections by active season for clean workspace views
  const seasonPins = useMemo(
    () => pins.filter((p) => p.seasonId === activeSeasonId),
    [pins, activeSeasonId]
  );
  const seasonProducts = useMemo(
    () => products.filter((p) => p.seasonId === activeSeasonId),
    [products, activeSeasonId]
  );
  const seasonEarnings = useMemo(
    () => earnings.filter((e) => e.seasonId === activeSeasonId),
    [earnings, activeSeasonId]
  );
  const seasonUploads = uploadsBySeason[activeSeasonId] ?? [];

  // Map Firestore docs into existing UI prop models
  const promptCards: PromptCard[] = useMemo(
    () =>
      seasonPins.map((pin) => ({
        id: pin.id,
        slug: pin.slug,
        productName: pin.productName || pin.seoTitle,
        category: pin.category || currentSeason.shortName,
        aiAngle: pin.seoTitle || `Variant ${pin.variant}`,
        targetVisual: pin.description,
        fullPrompt: pin.imagePrompt,
        aspectRatio: '2:3',
        status: pinStatusToPromptStatus(pin.status),
        boardName: currentSeason.shortName,
        estimatedPriceInr: '',
        fallbackTone: pin.variant === 'B' ? 'amber' : 'cyan',
      })),
    [seasonPins, currentSeason.shortName]
  );

  const affiliateProducts: AffiliateProduct[] = useMemo(
    () =>
      seasonProducts.map((p) => {
        const tagMatch = p.amazonLink.match(/[?&]tag=([^&#]+)/i);
        const tag = p.amazonTag || tagMatch?.[1] || '';
        return {
          id: p.id,
          slug: p.slug,
          productName: p.name,
          category: p.category,
          priceInr: p.priceInr ?? 0,
          commissionRate: '',
          affiliateUrl: p.amazonLink,
          amazonTag: tag,
          disclosureAdded: p.disclosureAdded ?? true,
          verified: /amazon\.in/i.test(p.amazonLink) && Boolean(tag),
          clicksThisWeek: 0,
          fallbackTone: 'amber',
          summary: '',
        };
      }),
    [seasonProducts]
  );

  const scheduleSlots: ScheduleSlot[] = useMemo(
    () =>
      seasonPins
        .filter((p) => Boolean(p.scheduledAt))
        .map((p) => ({
          id: p.id,
          dayIndex: p.dayIndex,
          timeIst: p.scheduledAt,
          productName: p.productName || p.seoTitle,
          slug: p.slug,
          boardName: currentSeason.shortName,
          status: pinStatusToSlotStatus(p.status),
          impressionsEst: '—',
        })),
    [seasonPins, currentSeason.shortName]
  );

  const revenueLogs: WeeklyRevenueLog[] = useMemo(
    () =>
      seasonEarnings.map((e) => ({
        id: e.id,
        weekLabel: e.weekStart,
        revenueInr: e.commissionAmountINR,
        clicks: e.outboundClicksTotal,
        orders: e.ordersCount ?? 0,
        notes: e.notes,
      })),
    [seasonEarnings]
  );

  const chartSeries = useMemo(
    () =>
      [...seasonEarnings].reverse().map((e) => ({
        label: e.weekStart,
        impressions: e.outboundClicksTotal * 20,
        clicks: e.outboundClicksTotal,
        saves: Math.round(e.outboundClicksTotal * 0.4),
      })),
    [seasonEarnings]
  );

  const derivedMetrics = useMemo(() => {
    const needsImageCount = seasonPins.filter((p) => p.status === 'needs_image').length;
    const queuedCount =
      seasonPins.filter((p) => p.status === 'queued' || p.status === 'scheduled').length +
      seasonUploads.filter((u) => u.status === 'Ready to Post').length;
    const revenueInr = seasonEarnings.reduce((sum, e) => sum + e.commissionAmountINR, 0);
    const clicks = seasonEarnings.reduce((sum, e) => sum + e.outboundClicksTotal, 0);
    const impressions = clicks * 20;
    return {
      needsImageCount,
      queuedCount,
      revenueInr,
      clicks,
      impressions,
      sparkRevenue: [...seasonEarnings].reverse().map((e) => e.commissionAmountINR),
      sparkClicks: [...seasonEarnings].reverse().map((e) => e.outboundClicksTotal),
    };
  }, [seasonPins, seasonUploads, seasonEarnings]);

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

  // Global Actions (wired to Firestore with graceful local fallback)
  const handleToggleKillSwitch = async () => {
    const nextSettings: FirestoreSettingsDoc = { ...settings, killSwitch: !settings.killSwitch };
    setSettings(nextSettings);
    pushToast(nextSettings.killSwitch ? 'Halted' : 'Active', undefined, nextSettings.killSwitch ? 'danger' : 'success');
    try {
      await saveSettingsDoc(nextSettings);
    } catch {
      pushToast('Saved locally', 'Check Firestore rules', 'amber');
    }
  };

  const handleSelectSeason = async (id: SeasonId) => {
    setActiveSeasonId(id);
    setSeasonMenuOpen(false);
    const target = seasons.find((s) => s.id === id);
    if (target) {
      pushToast(target.name, undefined, id === 'winter' ? 'cyan' : 'amber');
      try {
        await saveSeasonDoc({ ...target, status: 'active' });
      } catch {
        // Fallback keeps local state responsive
      }
    }
  };

  // Prompt Vault / Pins Handlers (Firestore `pins`)
  const handleCopyPrompt = (card: PromptCard) => {
    void copyTextSafe(card.fullPrompt, 'Prompt Copied', card.productName);
  };

  const handleMarkPromptQueued = async (id: string) => {
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'queued' } : p)));
    pushToast('Queued', undefined, 'success');
    try {
      await updatePinDoc(id, { status: 'queued' });
    } catch {
      pushToast('Updated locally', 'Check Firestore rules', 'amber');
    }
  };

  const handleResetPromptStatus = async (id: string) => {
    setPins((prev) => prev.map((p) => (p.id === id ? { ...p, status: 'needs_image' } : p)));
    pushToast('Moved to Need Img', undefined, 'amber');
    try {
      await updatePinDoc(id, { status: 'needs_image' });
    } catch {
      // Fallback
    }
  };

  const handleDeletePrompt = async (id: string) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
    pushToast('Deleted', undefined, 'amber');
    try {
      await removePinDoc(id);
    } catch {
      // Fallback
    }
  };

  const handleAddPrompt = async (
    productName: string,
    aiAngle: string,
    category: string,
    targetVisual: string
  ) => {
    const slug = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `pin-${Date.now()}`;
    const newPin: FirestorePinDoc = {
      id,
      productId: seasonProducts.find((p) => p.slug === slug)?.id ?? '',
      productName,
      slug: slug || id,
      category,
      seasonId: activeSeasonId,
      variant: seasonPins.length % 2 === 0 ? 'A' : 'B',
      seoTitle: aiAngle,
      description: targetVisual,
      searchTags: [currentSeason.shortName.toLowerCase(), category.toLowerCase()],
      imagePrompt:
        targetVisual || `Vertical 2:3 product photo of ${productName}, ${aiAngle}, 1000x1500 px.`,
      status: 'needs_image',
      scheduledAt: '',
      dayIndex: 0,
      postedAt: null,
      bridgeUrl: `/go/${slug || id}`,
    };
    setPins((prev) => [newPin, ...prev]);
    pushToast('Prompt Saved', productName, 'success');
    try {
      await savePinDoc(newPin);
    } catch {
      pushToast('Saved locally', 'Check Firestore rules', 'amber');
    }
  };

  // Bulk Upload Handlers (client-only preview to keep ₹0 Spark plan clean)
  const handleAddUploads = (files: UploadedPinImage[]) => {
    setUploadsBySeason((prev) => ({
      ...prev,
      [activeSeasonId]: [...files, ...(prev[activeSeasonId] ?? [])],
    }));
    pushToast(`${files.length} Uploaded`, undefined, 'success');
  };

  const handleChangeUploadSlug = (uploadId: string, newSlug: string) => {
    const matched = promptCards.find((p) => p.slug === newSlug);
    setUploadsBySeason((prev) => ({
      ...prev,
      [activeSeasonId]: (prev[activeSeasonId] ?? []).map((u) =>
        u.id === uploadId
          ? { ...u, slug: newSlug, matchedProductName: matched ? matched.productName : newSlug }
          : u
      ),
    }));
  };

  const handleDeleteUpload = (uploadId: string) => {
    setUploadsBySeason((prev) => ({
      ...prev,
      [activeSeasonId]: (prev[activeSeasonId] ?? []).filter((u) => u.id !== uploadId),
    }));
    pushToast('Removed', undefined, 'amber');
  };

  const handleScheduleAllReady = () => {
    setUploadsBySeason((prev) => ({
      ...prev,
      [activeSeasonId]: (prev[activeSeasonId] ?? []).map((u) =>
        u.status === 'Ready to Post' ? { ...u, status: 'Scheduled' } : u
      ),
    }));
    pushToast('Batch Queued', undefined, 'success');
  };

  // Product Link Vault Handlers (Firestore `products`)
  const handleAddProduct = async (
    name: string,
    slug: string,
    priceInr: number,
    amazonLink: string
  ) => {
    const tagMatch = amazonLink.match(/[?&]tag=([^&#]+)/i);
    const id = `prod-${Date.now()}`;
    const newProd: FirestoreProductDoc = {
      id,
      name,
      slug,
      category: currentSeason.shortName,
      seasonId: activeSeasonId,
      amazonLink,
      active: true,
      priceInr,
      amazonTag: tagMatch?.[1] ?? settings.amazonTag ?? '',
      disclosureAdded: true,
    };
    setProducts((prev) => [newProd, ...prev]);
    pushToast('Product Saved', `/go/${slug}`, 'success');
    try {
      await saveProductDoc(newProd);
    } catch {
      pushToast('Saved locally', 'Check Firestore rules', 'amber');
    }
  };

  const handleUpdateAffiliateUrl = async (productId: string, url: string) => {
    const tagMatch = url.match(/[?&]tag=([^&#]+)/i);
    const amazonTag = tagMatch?.[1] ?? '';
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, amazonLink: url, amazonTag } : p))
    );
    try {
      await updateProductDoc(productId, { amazonLink: url, amazonTag });
    } catch {
      // Fallback
    }
  };

  const handleToggleDisclosure = async (productId: string) => {
    const current = products.find((p) => p.id === productId);
    const nextVal = !(current?.disclosureAdded ?? true);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, disclosureAdded: nextVal } : p))
    );
    try {
      await updateProductDoc(productId, { disclosureAdded: nextVal });
    } catch {
      // Fallback
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    pushToast('Removed', undefined, 'amber');
    try {
      await removeProductDoc(productId);
    } catch {
      // Fallback
    }
  };

  const handleCopyBridgeUrl = (slug: string) => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://winterhunter.vercel.app';
    void copyTextSafe(`${origin}/go/${slug}`, 'Copied', `/go/${slug}`);
  };

  // Schedule Handlers (Firestore `pins`)
  const handleGenerateDaySlots = async (dayIndex: number) => {
    const count = Math.max(1, settings.pinsPerDay || 8);
    const times = generateWindowTimes(
      count,
      settings.windowStart,
      settings.windowEnd,
      settings.minGapMinutes
    );

    const created: FirestorePinDoc[] = times.map((time, i) => {
      const prod = seasonProducts[i % Math.max(seasonProducts.length, 1)];
      const id = `pin-slot-${dayIndex}-${Date.now()}-${i}`;
      const slug = prod?.slug ?? `slot-${i + 1}`;
      return {
        id,
        productId: prod?.id ?? '',
        productName: prod?.name ?? `Slot ${i + 1}`,
        slug,
        category: prod?.category ?? currentSeason.shortName,
        seasonId: activeSeasonId,
        variant: i % 2 === 0 ? 'A' : 'B',
        seoTitle: prod?.name ?? `Scheduled Slot ${i + 1}`,
        description: '',
        searchTags: [],
        imagePrompt: prod
          ? `Vertical 2:3 product photo of ${prod.name}, 1000x1500 px.`
          : '',
        status: 'scheduled',
        scheduledAt: time,
        dayIndex,
        postedAt: null,
        bridgeUrl: `/go/${slug}`,
      };
    });

    setPins((prev) => [...created, ...prev]);
    pushToast(`${count} IST Slots Created`, `${settings.windowStart} – ${settings.windowEnd}`, 'success');
    try {
      await Promise.all(created.map((c) => savePinDoc(c)));
    } catch {
      pushToast('Saved locally', 'Check Firestore rules', 'amber');
    }
  };

  const handleAddSingleSlot = async (dayIndex: number) => {
    const [time] = generateWindowTimes(
      1,
      settings.windowStart,
      settings.windowEnd,
      settings.minGapMinutes
    );
    const id = `pin-slot-${Date.now()}`;
    const prod = seasonProducts[0];
    const newPin: FirestorePinDoc = {
      id,
      productId: prod?.id ?? '',
      productName: prod?.name ?? 'New Pin Slot',
      slug: prod?.slug ?? `pin-${Date.now().toString().slice(-4)}`,
      category: prod?.category ?? currentSeason.shortName,
      seasonId: activeSeasonId,
      variant: 'A',
      seoTitle: prod?.name ?? 'New Pin Slot',
      description: '',
      searchTags: [],
      imagePrompt: '',
      status: 'scheduled',
      scheduledAt: time,
      dayIndex,
      postedAt: null,
      bridgeUrl: `/go/${prod?.slug ?? id}`,
    };
    setPins((prev) => [newPin, ...prev]);
    pushToast('Slot Added', `${time} IST`, 'cyan');
    try {
      await savePinDoc(newPin);
    } catch {
      // Fallback
    }
  };

  const handleShuffleDayTimes = async (dayIndex: number) => {
    const targets = seasonPins.filter((p) => Boolean(p.scheduledAt) && p.dayIndex === dayIndex);
    const times = generateWindowTimes(
      targets.length,
      settings.windowStart,
      settings.windowEnd,
      settings.minGapMinutes
    );
    const updates = new Map<string, string>();
    targets.forEach((p, idx) => updates.set(p.id, times[idx] ?? p.scheduledAt));

    setPins((prev) =>
      prev.map((p) => (updates.has(p.id) ? { ...p, scheduledAt: updates.get(p.id)! } : p))
    );
    pushToast('IST Times Shuffled', undefined, 'cyan');
    try {
      await Promise.all(
        Array.from(updates.entries()).map(([id, scheduledAt]) =>
          updatePinDoc(id, { scheduledAt })
        )
      );
    } catch {
      // Fallback
    }
  };

  const handleCycleSlotStatus = async (slotId: string) => {
    const order: FirestorePinDoc['status'][] = ['scheduled', 'queued', 'posted'];
    const target = pins.find((p) => p.id === slotId);
    if (!target) return;
    const nextStatus = order[(order.indexOf(target.status) + 1) % order.length];
    const postedAt = nextStatus === 'posted' ? new Date().toISOString() : null;
    setPins((prev) => prev.map((p) => (p.id === slotId ? { ...p, status: nextStatus, postedAt } : p)));
    try {
      await updatePinDoc(slotId, { status: nextStatus, postedAt });
    } catch {
      // Fallback
    }
  };

  const handlePublishSlotNow = async (slotId: string) => {
    if (isHalted) return;
    const postedAt = new Date().toISOString();
    setPins((prev) => prev.map((p) => (p.id === slotId ? { ...p, status: 'posted', postedAt } : p)));
    pushToast('Marked Posted', undefined, 'success');
    try {
      await updatePinDoc(slotId, { status: 'posted', postedAt });
    } catch {
      // Fallback
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    setPins((prev) => prev.filter((p) => p.id !== slotId));
    try {
      await removePinDoc(slotId);
    } catch {
      // Fallback
    }
  };

  // Earnings Weekly Handlers (Firestore `earnings_weekly`)
  const handleLogRevenue = async (entry: Omit<WeeklyRevenueLog, 'id'>) => {
    const docData: FirestoreEarningWeeklyDoc = {
      id: `earn-${Date.now()}`,
      seasonId: activeSeasonId,
      weekStart: entry.weekLabel,
      commissionAmountINR: entry.revenueInr,
      outboundClicksTotal: entry.clicks,
      ordersCount: entry.orders,
      notes: entry.notes,
    };
    setEarnings((prev) => [docData, ...prev]);
    pushToast('Saved', `₹${entry.revenueInr.toLocaleString('en-IN')}`, 'success');
    try {
      await saveEarningDoc(docData);
    } catch {
      pushToast('Saved locally', 'Check Firestore rules', 'amber');
    }
  };

  const handleDeleteRevenueLog = async (id: string) => {
    setEarnings((prev) => prev.filter((e) => e.id !== id));
    pushToast('Deleted', undefined, 'amber');
    try {
      await removeEarningDoc(id);
    } catch {
      // Fallback
    }
  };

  // Settings / Vault Handlers (Firestore `settings/global`)
  const handleSaveVault = (next: ApiVaultConfig) => {
    setApiVault(next);
  };

  const handleSaveFirestoreSettings = async (next: FirestoreSettingsDoc) => {
    setSettings(next);
    try {
      await saveSettingsDoc(next);
      pushToast('Saved to Firestore', 'settings/global updated', 'success');
    } catch {
      pushToast('Saved locally', 'Enable Firestore write rules', 'amber');
    }
  };

  const handleTestVaultConnection = () => {
    const hasTag = Boolean(apiVault.amazonTag.trim());
    pushToast(
      syncState === 'live' ? 'Firestore Connected' : 'Local Fallback',
      hasTag ? `Tag: ${apiVault.amazonTag}` : `App ID ${apiVault.pinterestAppId || '—'}`,
      syncState === 'live' ? 'success' : 'amber'
    );
  };

  // Handle Dedicated Built-In Vercel Routes
  if (pathname === '/privacy') {
    return <PrivacyPolicyPage onBackHome={() => navigate('/')} />;
  }

  if (pathname.startsWith('/go/')) {
    const slug = decodeURIComponent(pathname.replace(/^\/go\//, '').split('/')[0] || '');
    return (
      <BridgeRoutePage
        slug={slug}
        cachedProducts={products}
        onBackHome={() => navigate('/')}
      />
    );
  }

  const featuredBridgeProduct = affiliateProducts[0] ?? null;

  const getTabCount = (tabId: TabId): number => {
    switch (tabId) {
      case 'prompts':
        return seasonPins.length;
      case 'uploads':
        return seasonUploads.length;
      case 'links':
        return seasonProducts.length;
      case 'schedule':
        return scheduleSlots.length;
      case 'analytics':
        return seasonEarnings.length;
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
              onClick={() => navigate(`/go/${featuredBridgeProduct.slug}`)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#070A12] hover:bg-slate-900 border border-slate-800 hover:border-[#F59E0B]/50 text-xs transition-colors"
            >
              <span className="font-mono text-[#38BDF8] truncate">
                /go/{featuredBridgeProduct.slug}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            </button>
          )}
          <div className="flex items-center justify-between text-[11px] font-mono px-1">
            <span
              className={`inline-flex items-center gap-1 ${
                syncState === 'live' ? 'text-emerald-400' : 'text-[#F59E0B]'
              }`}
            >
              <Database className="w-3 h-3" />
              {syncState === 'live' ? 'Firestore' : 'Fallback'}
            </span>
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="text-slate-400 hover:text-[#00F0FF] transition-colors"
            >
              /privacy
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-[248px] flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Single-Row Sticky Header */}
        <header className="sticky top-0 z-20 h-14 sm:h-16 bg-[#070A12]/92 backdrop-blur-md border-b border-slate-800/90 px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5">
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

          <div className="flex items-center gap-2 shrink-0">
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
                <span className="hidden sm:inline">{currentSeason.name}</span>
                <span className="sm:hidden">{currentSeason.shortName}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    seasonMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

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
                    {seasons.map((season) => {
                      const SIcon = SEASON_ICONS[season.id];
                      const isSelected = season.id === activeSeasonId;
                      return (
                        <button
                          key={season.id}
                          type="button"
                          onClick={() => void handleSelectSeason(season.id)}
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                            isSelected
                              ? 'bg-[#00F0FF]/12 text-white'
                              : 'text-slate-300 hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <SIcon className="w-4 h-4 shrink-0" style={{ color: season.accentHex }} />
                            <span className="truncate text-xs font-semibold">{season.name}</span>
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-[#00F0FF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleToggleKillSwitch()}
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

        {/* Mobile Bottom Sheet Season Picker */}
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
                {seasons.map((season) => {
                  const SIcon = SEASON_ICONS[season.id];
                  const isSelected = season.id === activeSeasonId;
                  return (
                    <button
                      key={season.id}
                      type="button"
                      onClick={() => void handleSelectSeason(season.id)}
                      className={`w-full px-4 py-3.5 rounded-2xl flex items-center justify-between gap-3 border transition-all ${
                        isSelected
                          ? 'bg-[#00F0FF]/12 border-[#00F0FF]/45 text-white'
                          : 'bg-[#070A12] border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <SIcon className="w-5 h-5 shrink-0" style={{ color: season.accentHex }} />
                        <span className="text-sm font-semibold truncate">{season.name}</span>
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
          {/* Compact Campaign Banner */}
          <section
            className="rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3"
            style={{
              backgroundColor: '#0E1422',
              borderColor: isHalted ? 'rgba(244, 63, 94, 0.45)' : `${currentSeason.accentHex}38`,
              backgroundImage: isHalted
                ? 'radial-gradient(circle at 90% 50%, rgba(244, 63, 94, 0.14), transparent 55%)'
                : `radial-gradient(circle at 92% 50%, ${currentSeason.accentHex}22, transparent 55%)`,
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="icon-chip w-10 h-10 border shrink-0"
                style={{
                  backgroundColor: isHalted
                    ? 'rgba(244, 63, 94, 0.14)'
                    : `${currentSeason.accentHex}18`,
                  borderColor: isHalted
                    ? 'rgba(244, 63, 94, 0.45)'
                    : `${currentSeason.accentHex}45`,
                  color: isHalted ? '#FB7185' : currentSeason.accentHex,
                }}
              >
                <ActiveSeasonIcon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {currentSeason.name}
                </h1>
                <p className="font-mono text-[11px] text-slate-400">
                  {currentSeason.dateWindow} · {isHalted ? 'HALTED' : currentSeason.status} ·{' '}
                  {settings.pinsPerDay}/day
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

          {/* 4 Summary Metrics Cards */}
          <MetricCards
            impressions={derivedMetrics.impressions}
            clicks={derivedMetrics.clicks}
            revenueInr={derivedMetrics.revenueInr}
            queuedCount={derivedMetrics.queuedCount}
            needsImageCount={derivedMetrics.needsImageCount}
            targetPinsPerDay={settings.pinsPerDay}
            sparkImpressions={derivedMetrics.sparkClicks}
            sparkClicks={derivedMetrics.sparkClicks}
            sparkRevenue={derivedMetrics.sparkRevenue}
            sparkQueue={[]}
            isHalted={isHalted}
            onCardClick={(target) => setActiveTab(target)}
          />

          {/* Active Workspace Tab */}
          <div role="tabpanel">
            {activeTab === 'prompts' && (
              <PromptVaultTab
                prompts={promptCards}
                onCopyPrompt={handleCopyPrompt}
                onMarkQueued={(id) => void handleMarkPromptQueued(id)}
                onResetStatus={(id) => void handleResetPromptStatus(id)}
                onDeletePrompt={(id) => void handleDeletePrompt(id)}
                onAddPrompt={(name, angle, cat, vis) =>
                  void handleAddPrompt(name, angle, cat, vis)
                }
              />
            )}

            {activeTab === 'uploads' && (
              <BulkUploadTab
                uploads={seasonUploads}
                availablePrompts={promptCards}
                onAddUploads={handleAddUploads}
                onChangeSlug={handleChangeUploadSlug}
                onDeleteUpload={handleDeleteUpload}
                onScheduleAllReady={handleScheduleAllReady}
              />
            )}

            {activeTab === 'links' && (
              <ProductLinkVaultTab
                products={affiliateProducts}
                defaultAmazonTag={settings.amazonTag || apiVault.amazonTag}
                onAddProduct={(name, slug, price, url) =>
                  void handleAddProduct(name, slug, price, url)
                }
                onUpdateUrl={(id, url) => void handleUpdateAffiliateUrl(id, url)}
                onToggleDisclosure={(id) => void handleToggleDisclosure(id)}
                onDeleteProduct={(id) => void handleDeleteProduct(id)}
                onCopyBridgeUrl={handleCopyBridgeUrl}
                onPreviewBridge={(p) => navigate(`/go/${p.slug}`)}
              />
            )}

            {activeTab === 'schedule' && (
              <ScheduleCalendarTab
                scheduleDays={SCHEDULE_DAYS}
                schedule={scheduleSlots}
                isHalted={isHalted}
                onGenerateDaySlots={(d) => void handleGenerateDaySlots(d)}
                onAddSingleSlot={(d) => void handleAddSingleSlot(d)}
                onShuffleDayTimes={(d) => void handleShuffleDayTimes(d)}
                onCycleSlotStatus={(id) => void handleCycleSlotStatus(id)}
                onPublishSlotNow={(id) => void handlePublishSlotNow(id)}
                onDeleteSlot={(id) => void handleDeleteSlot(id)}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsEarningsTab
                chartSeries={chartSeries}
                revenueLogs={revenueLogs}
                onLogRevenue={(entry) => void handleLogRevenue(entry)}
                onDeleteLog={(id) => void handleDeleteRevenueLog(id)}
              />
            )}

            {activeTab === 'settings' && (
              <ApiVaultTab
                config={apiVault}
                firestoreSettings={settings}
                syncState={syncState}
                onSaveConfig={handleSaveVault}
                onSaveFirestoreSettings={(s) => void handleSaveFirestoreSettings(s)}
                onTestConnection={handleTestVaultConnection}
                onCopyValue={(label, val) => void copyTextSafe(val, `${label} Copied`)}
                onOpenPrivacy={() => navigate('/privacy')}
              />
            )}
          </div>

          {/* Bridge Preview Strip */}
          <BridgePreviewSection
            product={featuredBridgeProduct}
            onOpenModal={(p) => navigate(`/go/${p.slug}`)}
            onCopyBridge={handleCopyBridgeUrl}
            onContinueClick={(p) => navigate(`/go/${p.slug}`)}
            onAddProductClick={() => setActiveTab('links')}
          />

          {/* Compact Compliance Bar with /privacy link */}
          <footer className="flex flex-wrap items-center justify-center sm:justify-between gap-3 py-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF]" />
              ₹0 Tier
            </span>
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
              API Pending
            </span>
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#00F0FF] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Privacy Policy
            </button>
          </footer>
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0A0F1B]/96 backdrop-blur-lg border-t border-slate-800/95 grid grid-cols-6 px-1 py-1.5"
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

      {/* Bridge Modal (preserved for inline previews) */}
      <BridgePreviewModal
        product={bridgeModalProduct}
        onClose={() => setBridgeModalProduct(null)}
        onContinueClick={(p) => {
          setBridgeModalProduct(null);
          navigate(`/go/${p.slug}`);
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
