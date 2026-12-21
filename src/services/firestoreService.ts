import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  deleteDoc,
  updateDoc,
  where,
  limit,
  type Unsubscribe,
} from 'firebase/firestore';
import { COLLECTIONS, db } from '../lib/firebase';
import type { SeasonId } from '../types/dashboard';

export interface FirestoreSeasonDoc {
  id: SeasonId;
  name: string;
  shortName: string;
  status: 'active' | 'paused' | 'planned';
  dateWindow: string;
  accentHex: string;
}

export interface FirestoreProductDoc {
  id: string;
  name: string;
  slug: string;
  category: string;
  seasonId: SeasonId;
  amazonLink: string;
  active: boolean;
  priceInr?: number;
  amazonTag?: string;
  disclosureAdded?: boolean;
}

export interface FirestorePinDoc {
  id: string;
  productId: string;
  productName: string;
  slug: string;
  category: string;
  seasonId: SeasonId;
  variant: 'A' | 'B';
  seoTitle: string;
  description: string;
  searchTags: string[];
  imagePrompt: string;
  status: 'needs_image' | 'queued' | 'scheduled' | 'posted';
  scheduledAt: string; // e.g. "08:14" or ISO
  dayIndex: number;
  postedAt: string | null;
  bridgeUrl: string;
}

export interface FirestoreSettingsDoc {
  pinsPerDay: number;
  windowStart: string; // "08:00"
  windowEnd: string; // "22:00"
  minGapMinutes: number;
  killSwitch: boolean;
  pinterestAppId?: string;
  amazonTag?: string;
}

export interface FirestoreEarningWeeklyDoc {
  id: string;
  seasonId: SeasonId;
  weekStart: string;
  commissionAmountINR: number;
  outboundClicksTotal: number;
  ordersCount?: number;
  notes: string;
}

export const DEFAULT_SETTINGS_DOC: FirestoreSettingsDoc = {
  pinsPerDay: 8,
  windowStart: '08:00',
  windowEnd: '22:00',
  minGapMinutes: 45,
  killSwitch: false,
  pinterestAppId: '1659578',
  amazonTag: '',
};

export const FALLBACK_SEASONS: FirestoreSeasonDoc[] = [
  {
    id: 'winter',
    name: 'Winter Hunter',
    shortName: 'Winter',
    status: 'active',
    dateWindow: 'Nov – Feb',
    accentHex: '#00F0FF',
  },
  {
    id: 'summer',
    name: 'Summer Essentials',
    shortName: 'Summer',
    status: 'planned',
    dateWindow: 'Mar – Jun',
    accentHex: '#F59E0B',
  },
  {
    id: 'monsoon',
    name: 'Monsoon Gear',
    shortName: 'Monsoon',
    status: 'paused',
    dateWindow: 'Jun – Sep',
    accentHex: '#38BDF8',
  },
  {
    id: 'festive',
    name: 'Festive / Diwali',
    shortName: 'Festive',
    status: 'planned',
    dateWindow: 'Oct – Nov',
    accentHex: '#F59E0B',
  },
];

export function sanitizeExternalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function subscribeSeasons(
  onData: (docs: FirestoreSeasonDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTIONS.seasons),
    (snapshot) => {
      const items: FirestoreSeasonDoc[] = snapshot.docs.map((d) => {
        const data = d.data() as Partial<FirestoreSeasonDoc>;
        const id = (data.id ?? d.id) as SeasonId;
        const fallback = FALLBACK_SEASONS.find((s) => s.id === id) ?? FALLBACK_SEASONS[0];
        return {
          id,
          name: data.name ?? fallback.name,
          shortName: data.shortName ?? fallback.shortName,
          status: data.status ?? fallback.status,
          dateWindow: data.dateWindow ?? fallback.dateWindow,
          accentHex: data.accentHex ?? fallback.accentHex,
        };
      });
      onData(items);
    },
    onError
  );
}

export function subscribeProducts(
  onData: (docs: FirestoreProductDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTIONS.products),
    (snapshot) => {
      const items: FirestoreProductDoc[] = snapshot.docs.map((d) => {
        const data = d.data() as Partial<FirestoreProductDoc>;
        const amazonLink = data.amazonLink ?? '';
        const tagMatch = amazonLink.match(/[?&]tag=([^&#]+)/i);
        return {
          id: d.id,
          name: data.name ?? 'Untitled Product',
          slug: data.slug ?? d.id,
          category: data.category ?? 'General',
          seasonId: (data.seasonId ?? 'winter') as SeasonId,
          amazonLink,
          active: data.active ?? true,
          priceInr: Number(data.priceInr) || 0,
          amazonTag: data.amazonTag ?? tagMatch?.[1] ?? '',
          disclosureAdded: data.disclosureAdded ?? true,
        };
      });
      onData(items);
    },
    onError
  );
}

export function subscribePins(
  onData: (docs: FirestorePinDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTIONS.pins),
    (snapshot) => {
      const items: FirestorePinDoc[] = snapshot.docs.map((d) => {
        const data = d.data() as Partial<FirestorePinDoc>;
        const slug = data.slug ?? d.id;
        return {
          id: d.id,
          productId: data.productId ?? '',
          productName: data.productName ?? data.seoTitle ?? 'Untitled Pin',
          slug,
          category: data.category ?? 'General',
          seasonId: (data.seasonId ?? 'winter') as SeasonId,
          variant: data.variant === 'B' ? 'B' : 'A',
          seoTitle: data.seoTitle ?? '',
          description: data.description ?? '',
          searchTags: Array.isArray(data.searchTags) ? data.searchTags : [],
          imagePrompt: data.imagePrompt ?? '',
          status: data.status ?? 'needs_image',
          scheduledAt: data.scheduledAt ?? '',
          dayIndex: typeof data.dayIndex === 'number' ? data.dayIndex : 0,
          postedAt: data.postedAt ?? null,
          bridgeUrl: data.bridgeUrl ?? `/go/${slug}`,
        };
      });
      onData(items);
    },
    onError
  );
}

export function subscribeSettings(
  onData: (docData: FirestoreSettingsDoc | null) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, COLLECTIONS.settings, 'global'),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data() as Partial<FirestoreSettingsDoc>;
      onData({
        pinsPerDay: typeof data.pinsPerDay === 'number' ? data.pinsPerDay : 8,
        windowStart: data.windowStart ?? '08:00',
        windowEnd: data.windowEnd ?? '22:00',
        minGapMinutes: typeof data.minGapMinutes === 'number' ? data.minGapMinutes : 45,
        killSwitch: Boolean(data.killSwitch),
        pinterestAppId: data.pinterestAppId ?? '1659578',
        amazonTag: data.amazonTag ?? '',
      });
    },
    onError
  );
}

export function subscribeEarnings(
  onData: (docs: FirestoreEarningWeeklyDoc[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTIONS.earningsWeekly),
    (snapshot) => {
      const items: FirestoreEarningWeeklyDoc[] = snapshot.docs.map((d) => {
        const data = d.data() as Partial<FirestoreEarningWeeklyDoc>;
        return {
          id: d.id,
          seasonId: (data.seasonId ?? 'winter') as SeasonId,
          weekStart: data.weekStart ?? '',
          commissionAmountINR: Number(data.commissionAmountINR) || 0,
          outboundClicksTotal: Number(data.outboundClicksTotal) || 0,
          ordersCount: Number(data.ordersCount) || 0,
          notes: data.notes ?? '',
        };
      });
      items.sort((a, b) => b.weekStart.localeCompare(a.weekStart));
      onData(items);
    },
    onError
  );
}

// Writes
export async function saveSeasonDoc(season: FirestoreSeasonDoc): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.seasons, season.id), season, { merge: true });
}

export async function saveProductDoc(product: FirestoreProductDoc): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.products, product.id), product, { merge: true });
}

export async function updateProductDoc(
  id: string,
  partial: Partial<FirestoreProductDoc>
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.products, id), partial);
}

export async function removeProductDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.products, id));
}

export async function savePinDoc(pin: FirestorePinDoc): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.pins, pin.id), pin, { merge: true });
}

export async function updatePinDoc(id: string, partial: Partial<FirestorePinDoc>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.pins, id), partial);
}

export async function removePinDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.pins, id));
}

export async function saveSettingsDoc(settings: FirestoreSettingsDoc): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.settings, 'global'), settings, { merge: true });
}

export async function saveEarningDoc(entry: FirestoreEarningWeeklyDoc): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.earningsWeekly, entry.id), entry, { merge: true });
}

export async function removeEarningDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.earningsWeekly, id));
}

export async function fetchProductBySlug(slug: string): Promise<FirestoreProductDoc | null> {
  const q = query(
    collection(db, COLLECTIONS.products),
    where('slug', '==', slug),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  const data = d.data() as Partial<FirestoreProductDoc>;
  const amazonLink = data.amazonLink ?? '';
  const tagMatch = amazonLink.match(/[?&]tag=([^&#]+)/i);
  return {
    id: d.id,
    name: data.name ?? 'Recommended Product',
    slug: data.slug ?? slug,
    category: data.category ?? 'Featured',
    seasonId: (data.seasonId ?? 'winter') as SeasonId,
    amazonLink,
    active: data.active ?? true,
    priceInr: Number(data.priceInr) || 0,
    amazonTag: data.amazonTag ?? tagMatch?.[1] ?? '',
    disclosureAdded: data.disclosureAdded ?? true,
  };
}
