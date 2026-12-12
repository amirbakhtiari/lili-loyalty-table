import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface DeviceDetails {
  deviceType: DeviceType;
  os: string;
  browser: string;
  deviceLabel: string;
  screenSize: string;
  referrerHost: string;
}

const VISITOR_STORAGE_KEY = 'lilikids_visitor_id_v1';

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return `${prefix}_${Date.now()}_${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function getOrCreateVisitorId(): string {
  const pattern = /^[a-zA-Z0-9_-]{8,64}$/;
  try {
    const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && pattern.test(existing)) {
      return existing;
    }
    const created = generateSafeId('vis');
    localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return generateSafeId('vis');
  }
}

export function detectDeviceDetails(): DeviceDetails {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const width =
    typeof window !== 'undefined'
      ? window.screen?.width || window.innerWidth || 390
      : 390;
  const height =
    typeof window !== 'undefined'
      ? window.screen?.height || window.innerHeight || 844
      : 844;

  const clampDim = (n: number) => Math.min(Math.max(Math.round(n) || 360, 100), 99999);
  const screenSize = `${clampDim(width)}x${clampDim(height)}`;

  let os = 'Other';
  if (/iPhone|iPad|iPod/i.test(ua)) {
    os = 'iOS';
  } else if (/Android/i.test(ua)) {
    os = 'Android';
  } else if (/Windows/i.test(ua)) {
    os = 'Windows';
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    os = 'macOS';
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  }

  let deviceType: DeviceType = 'desktop';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    deviceType = 'tablet';
  } else if (/Mobi|iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini/i.test(ua) || width < 768) {
    deviceType = 'mobile';
  }

  let browser = 'Other';
  if (/SamsungBrowser/i.test(ua)) {
    browser = 'Samsung Internet';
  } else if (/Edg/i.test(ua)) {
    browser = 'Edge';
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browser = 'Firefox';
  } else if (/CriOS|Chrome/i.test(ua)) {
    browser = 'Chrome';
  } else if (/Safari/i.test(ua)) {
    browser = 'Safari';
  }

  const deviceFa =
    deviceType === 'mobile'
      ? 'موبایل'
      : deviceType === 'tablet'
        ? 'تبلت'
        : 'دسکتاپ';

  const deviceLabel = `${deviceFa} · ${os} · ${browser}`.slice(0, 80);

  let referrerHost = 'direct';
  try {
    if (typeof document !== 'undefined' && document.referrer) {
      const refUrl = new URL(document.referrer);
      if (refUrl.hostname) {
        referrerHost = refUrl.hostname.slice(0, 120);
      }
    }
  } catch {
    referrerHost = 'direct';
  }

  return {
    deviceType,
    os,
    browser,
    deviceLabel,
    screenSize,
    referrerHost,
  };
}

let visitTrackedInPageLoad = false;

export async function trackAppVisitOnce(): Promise<void> {
  if (visitTrackedInPageLoad) return;
  visitTrackedInPageLoad = true;

  const visitId = generateSafeId('v');
  const visitorId = getOrCreateVisitorId();
  const details = detectDeviceDetails();

  // 1. Same-origin backend tracking (works in Iran without VPN -> sends Telegram alert)
  const serverPromise = fetch('/api/track-visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      visitorId,
      deviceType: details.deviceType,
      os: details.os,
      browser: details.browser,
      deviceLabel: details.deviceLabel,
      screenSize: details.screenSize,
      referrerHost: details.referrerHost,
    }),
  }).catch(() => {});

  // 2. Firestore backup tracking (best-effort when Firebase is reachable)
  const firestorePromise = setDoc(doc(db, 'app_visits', visitId), {
    deviceType: details.deviceType,
    os: details.os.slice(0, 32),
    browser: details.browser.slice(0, 40),
    deviceLabel: details.deviceLabel.slice(0, 80),
    screenSize: details.screenSize,
    visitorId,
    referrerHost: details.referrerHost.slice(0, 120),
    createdAt: serverTimestamp(),
  }).catch((error) => {
    handleFirestoreError(error, OperationType.CREATE, `app_visits/${visitId}`);
  });

  await Promise.allSettled([serverPromise, firestorePromise]);
}

export async function savePhoneLeadToFirestore(phone: string): Promise<string> {
  if (!/^09[0-9]{9}$/.test(phone)) {
    throw new Error('شماره موبایل نامعتبر است.');
  }

  const leadId = generateSafeId('lead');
  const details = detectDeviceDetails();

  try {
    await setDoc(doc(db, 'phone_leads', leadId), {
      phone,
      deviceLabel: details.deviceLabel.slice(0, 80),
      source: 'yalda_pomegranate',
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `phone_leads/${leadId}`);
  }
}
