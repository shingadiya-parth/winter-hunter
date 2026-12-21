import type { SeasonDataset, SeasonId } from '../types/dashboard';

export function createEmptySeasonData(): Record<SeasonId, SeasonDataset> {
  return {
    winter: {
      id: 'winter',
      label: 'Winter Hunter',
      shortName: 'Winter',
      campaignState: 'Active',
      dateWindow: 'Nov – Feb',
      bannerSubtitle: '',
      accentHex: '#00F0FF',
      accentSoft: 'rgba(0, 240, 255, 0.14)',
      targetPinsPerDay: 8,
      baseImpressions: 0,
      impressionsDelta: '',
      baseClicks: 0,
      baseRevenueInr: 0,
      baseQueuedOffset: 0,
      baseNeedsImageOffset: 0,
      sparkImpressions: [],
      sparkClicks: [],
      sparkRevenue: [],
      sparkQueue: [],
      prompts: [],
      uploads: [],
      products: [],
      scheduleDays: ['Today', 'Tomorrow', 'Day 3', 'Day 4'],
      schedule: [],
      chartSeries: [],
      revenueLogs: [],
    },
    summer: {
      id: 'summer',
      label: 'Summer Essentials',
      shortName: 'Summer',
      campaignState: 'Planned',
      dateWindow: 'Mar – Jun',
      bannerSubtitle: '',
      accentHex: '#F59E0B',
      accentSoft: 'rgba(245, 158, 11, 0.14)',
      targetPinsPerDay: 8,
      baseImpressions: 0,
      impressionsDelta: '',
      baseClicks: 0,
      baseRevenueInr: 0,
      baseQueuedOffset: 0,
      baseNeedsImageOffset: 0,
      sparkImpressions: [],
      sparkClicks: [],
      sparkRevenue: [],
      sparkQueue: [],
      prompts: [],
      uploads: [],
      products: [],
      scheduleDays: ['Today', 'Tomorrow', 'Day 3', 'Day 4'],
      schedule: [],
      chartSeries: [],
      revenueLogs: [],
    },
    monsoon: {
      id: 'monsoon',
      label: 'Monsoon Gear',
      shortName: 'Monsoon',
      campaignState: 'Paused',
      dateWindow: 'Jun – Sep',
      bannerSubtitle: '',
      accentHex: '#38BDF8',
      accentSoft: 'rgba(56, 189, 248, 0.14)',
      targetPinsPerDay: 8,
      baseImpressions: 0,
      impressionsDelta: '',
      baseClicks: 0,
      baseRevenueInr: 0,
      baseQueuedOffset: 0,
      baseNeedsImageOffset: 0,
      sparkImpressions: [],
      sparkClicks: [],
      sparkRevenue: [],
      sparkQueue: [],
      prompts: [],
      uploads: [],
      products: [],
      scheduleDays: ['Today', 'Tomorrow', 'Day 3', 'Day 4'],
      schedule: [],
      chartSeries: [],
      revenueLogs: [],
    },
    festive: {
      id: 'festive',
      label: 'Festive / Diwali',
      shortName: 'Festive',
      campaignState: 'Planned',
      dateWindow: 'Oct – Nov',
      bannerSubtitle: '',
      accentHex: '#F59E0B',
      accentSoft: 'rgba(245, 158, 11, 0.16)',
      targetPinsPerDay: 8,
      baseImpressions: 0,
      impressionsDelta: '',
      baseClicks: 0,
      baseRevenueInr: 0,
      baseQueuedOffset: 0,
      baseNeedsImageOffset: 0,
      sparkImpressions: [],
      sparkClicks: [],
      sparkRevenue: [],
      sparkQueue: [],
      prompts: [],
      uploads: [],
      products: [],
      scheduleDays: ['Today', 'Tomorrow', 'Day 3', 'Day 4'],
      schedule: [],
      chartSeries: [],
      revenueLogs: [],
    },
  };
}

export const INITIAL_SEASON_DATA: Record<SeasonId, SeasonDataset> = createEmptySeasonData();

export const SEASON_ORDER: SeasonId[] = ['winter', 'summer', 'monsoon', 'festive'];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatCompactNumber(num: number): string {
  if (num >= 100000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  if (num >= 10000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toLocaleString('en-IN');
}

export function generateRandomIstTimes(count = 8): string[] {
  const startMinutes = 8 * 60; // 08:00
  const endMinutes = 22 * 60; // 22:00
  const span = endMinutes - startMinutes;
  const bucketSize = Math.floor(span / count);
  const times: string[] = [];
  for (let i = 0; i < count; i++) {
    const bucketStart = startMinutes + i * bucketSize;
    const randomOffset = Math.floor(Math.random() * Math.max(20, bucketSize - 18));
    const total = Math.min(endMinutes - 1, bucketStart + randomOffset);
    const hrs = Math.floor(total / 60);
    const mins = total % 60;
    times.push(`${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
  }
  return times;
}
