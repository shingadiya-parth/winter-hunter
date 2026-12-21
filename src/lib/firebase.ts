import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: 'AIzaSyDcVx0fT9RCPpMauMotgXBljjNpU82Xbgg',
  authDomain: 'winter-hunter.firebaseapp.com',
  databaseURL: 'https://winter-hunter-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'winter-hunter',
  storageBucket: 'winter-hunter.firebasestorage.app',
  messagingSenderId: '703500876385',
  appId: '1:703500876385:web:8f7bd60300fc63b8aa8820',
  measurementId: 'G-R6GQ22BF40',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);

let analyticsInstance: Analytics | null = null;

export async function initAnalyticsSafe(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return null;
  if (analyticsInstance) return analyticsInstance;
  try {
    const supported = await isSupported();
    if (supported) {
      analyticsInstance = getAnalytics(app);
      return analyticsInstance;
    }
  } catch {
    // Gracefully skip analytics in restricted/ad-blocked environments
  }
  return null;
}

export const COLLECTIONS = {
  seasons: 'seasons',
  products: 'products',
  pins: 'pins',
  settings: 'settings',
  earningsWeekly: 'earnings_weekly',
} as const;
