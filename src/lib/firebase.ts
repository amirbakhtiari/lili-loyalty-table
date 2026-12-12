import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const adminProvider = new GoogleAuthProvider();
adminProvider.setCustomParameters({ prompt: 'select_account' });

export const AUTHORIZED_ADMIN_EMAILS = [
  'amirbakhtiaridev1991@gmail.com',
  'amir.bakhtiari91@gmail.com',
] as const;

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user) return false;
  const email =
    user.email?.toLowerCase() ||
    user.providerData?.find((p) => p.email)?.email?.toLowerCase();
  if (!email) return false;
  const isVerified =
    user.emailVerified ||
    user.providerData?.some((p) => p.providerId === 'google.com');
  if (!isVerified) return false;
  return (AUTHORIZED_ADMIN_EMAILS as readonly string[]).includes(email);
}

export function detectInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Instagram|FBAN|FBAV|Telegram|WhatsApp|Line|MicroMessenger|\bwv\b/i.test(ua);
}

export function detectIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export async function adminSignIn(): Promise<User> {
  const result = await signInWithPopup(auth, adminProvider);
  return result.user;
}

export async function adminSignInWithRedirect(): Promise<void> {
  await signInWithRedirect(auth, adminProvider);
}

export async function checkAdminRedirectResult(): Promise<User | null> {
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}

export async function adminSignOut(): Promise<void> {
  await signOut(auth);
}

export function getFriendlyAuthError(error: unknown): {
  message: string;
  code?: string;
  shouldFallbackToRedirect?: boolean;
} {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  const hostname =
    typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/popup-blocked':
      return {
        message: 'مرورگر پنجره بازشو (Popup) گوگل را مسدود کرد. در حال انتقال به صفحه ورود مستقیم...',
        code,
        shouldFallbackToRedirect: true,
      };
    case 'auth/popup-closed-by-user':
      return {
        message: 'پنجره ورود گوگل قبل از تکمیل بسته شد. لطفاً دوباره امتحان کنید یا از ورود مستقیم استفاده کنید.',
        code,
      };
    case 'auth/cancelled-popup-request':
      return {
        message: 'یک پنجره ورود دیگر از قبل باز بود. لطفاً چند ثانیه بعد دوباره کلیک کنید.',
        code,
      };
    case 'auth/unauthorized-domain':
      return {
        message: `دامنه فعلی (${hostname}) در لیست دامنه‌های مجاز Firebase Auth ثبت نشده است. لینک اصلی app یا دامنه‌های مجاز را بررسی کنید.`,
        code,
      };
    case 'auth/operation-not-supported-in-this-environment':
      return {
        message: 'این مرورگر اجازه پنجره بازشو نمی‌دهد. لطفاً با مرورگر Chrome یا Safari باز کنید یا از ورود مستقیم استفاده کنید.',
        code,
        shouldFallbackToRedirect: true,
      };
    case 'auth/network-request-failed':
      return {
        message: 'خطا در اتصال به سرورهای گوگل. وضعیت اینترنت یا فیلترشکن خود را بررسی کنید و دوباره تلاش کنید.',
        code,
      };
    case 'auth/operation-not-allowed':
      return {
        message: 'ورود با حساب گوگل در تنظیمات Firebase Authentication این پروژه فعال نیست.',
        code,
      };
    case 'auth/internal-error':
      return {
        message: 'خطای داخلی در مرورگر هنگام ارتباط با گوگل (ممکن است کوکی‌های شخص ثالث مسدود باشند یا در مرورگر داخل برنامه باشید). لطفاً لینک را در Chrome یا Safari باز کنید.',
        code,
      };
    default: {
      const rawMsg = error instanceof Error ? error.message : String(error || '');
      return {
        message: rawMsg
          ? `ورود با گوگل انجام نشد. اگر داخل واتساپ/تلگرام هستید لینک را در Chrome یا Safari باز کنید.`
          : 'ورود با گوگل انجام نشد. لطفاً دوباره تلاش کنید.',
        code: code || undefined,
      };
    }
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
