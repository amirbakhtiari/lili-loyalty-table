import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  getCountFromServer,
  doc,
  updateDoc,
  deleteDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  X,
  BarChart3,
  Smartphone,
  Monitor,
  Tablet,
  Users,
  Eye,
  Phone,
  Download,
  RefreshCw,
  LogOut,
  Trash2,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Loader2,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import {
  auth,
  db,
  adminSignIn,
  adminSignInWithRedirect,
  checkAdminRedirectResult,
  adminSignOut,
  isAuthorizedAdminUser,
  detectInAppBrowser,
  detectIframe,
  getFriendlyAuthError,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import { toPersianDigits } from '../data/tierData';

interface AdminAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: 'light' | 'dark';
}

interface VisitRecord {
  id: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  os: string;
  browser: string;
  deviceLabel: string;
  screenSize: string;
  visitorId: string;
  referrerHost: string;
  createdAt?: Timestamp | null;
}

interface PhoneLeadRecord {
  id: string;
  phone: string;
  deviceLabel: string;
  source: string;
  status: 'new' | 'contacted';
  createdAt?: Timestamp | null;
}

function formatTehranDate(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'لحظاتی پیش';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Tehran',
    }).format(ts.toDate());
  } catch {
    return '—';
  }
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const AdminAnalyticsModal: React.FC<AdminAnalyticsModalProps> = ({
  isOpen,
  onClose,
  themeMode,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<{ message: string; code?: string } | null>(null);

  const [activeTab, setActiveTab] = useState<'visits' | 'leads'>('visits');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [totalVisitsCount, setTotalVisitsCount] = useState<number>(0);
  const [totalLeadsCount, setTotalLeadsCount] = useState<number>(0);
  const [visits, setVisits] = useState<VisitRecord[]>([]);
  const [leads, setLeads] = useState<PhoneLeadRecord[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<string | null>(null);

  const isLight = themeMode === 'light';
  const isAdmin = isAuthorizedAdminUser(currentUser);
  const inAppBrowser = useMemo(() => detectInAppBrowser(), []);
  const inIframe = useMemo(() => detectIframe(), []);

  useEffect(() => {
    void checkAdminRedirectResult().catch((err) => {
      const info = getFriendlyAuthError(err);
      setAuthError({ message: info.message, code: info.code });
    });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const loadAnalytics = useCallback(async () => {
    if (!authReady || !isAuthorizedAdminUser(auth.currentUser)) return;
    setLoadingData(true);
    setDataError('');

    try {
      const visitsRef = collection(db, 'app_visits');
      const leadsRef = collection(db, 'phone_leads');

      let visitsTotal = 0;
      let leadsTotal = 0;

      try {
        const [vCountSnap, lCountSnap] = await Promise.all([
          getCountFromServer(visitsRef),
          getCountFromServer(leadsRef),
        ]);
        visitsTotal = vCountSnap.data().count;
        leadsTotal = lCountSnap.data().count;
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'app_visits|phone_leads');
      }

      let visitDocs: VisitRecord[] = [];
      try {
        const visitsQuery = query(visitsRef, orderBy('createdAt', 'desc'), limit(250));
        const visitsSnap = await getDocs(visitsQuery);
        visitDocs = visitsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VisitRecord, 'id'>),
        }));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'app_visits');
      }

      let leadDocs: PhoneLeadRecord[] = [];
      try {
        const leadsQuery = query(leadsRef, orderBy('createdAt', 'desc'), limit(250));
        const leadsSnap = await getDocs(leadsQuery);
        leadDocs = leadsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PhoneLeadRecord, 'id'>),
        }));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'phone_leads');
      }

      setTotalVisitsCount(visitsTotal);
      setTotalLeadsCount(leadsTotal);
      setVisits(visitDocs);
      setLeads(leadDocs);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setDataError(
        msg.includes('Missing or insufficient permissions')
          ? 'حساب گوگل شما تایید شد اما مجوز خواندن دیتابیس را نداشت. ایمیل اکانت را بررسی کنید.'
          : 'خطا در دریافت اطلاعات از دیتابیس. لطفاً اتصال اینترنت و دکمه بروزرسانی را امتحان کنید.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [authReady]);

  useEffect(() => {
    if (isOpen && authReady && isAdmin) {
      void loadAnalytics();
    }
  }, [isOpen, authReady, isAdmin, loadAnalytics]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const stats = useMemo(() => {
    const uniqueVisitors = new Set(visits.map((v) => v.visitorId)).size;
    const deviceCounts: Record<'mobile' | 'desktop' | 'tablet', number> = {
      mobile: 0,
      desktop: 0,
      tablet: 0,
    };
    const osCounts = new Map<string, number>();
    const browserCounts = new Map<string, number>();

    for (const v of visits) {
      if (v.deviceType in deviceCounts) {
        deviceCounts[v.deviceType] += 1;
      }
      osCounts.set(v.os, (osCounts.get(v.os) || 0) + 1);
      browserCounts.set(v.browser, (browserCounts.get(v.browser) || 0) + 1);
    }

    const sortEntries = (map: Map<string, number>) =>
      Array.from(map.entries()).sort((a, b) => b[1] - a[1]);

    return {
      uniqueVisitors,
      deviceCounts,
      osList: sortEntries(osCounts),
      browserList: sortEntries(browserCounts),
    };
  }, [visits]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      await adminSignIn();
    } catch (err) {
      console.error('Admin Google sign-in error:', err);
      const info = getFriendlyAuthError(err);
      setAuthError({ message: info.message, code: info.code });

      if (info.shouldFallbackToRedirect && !inIframe) {
        try {
          await adminSignInWithRedirect();
          return;
        } catch (redirectErr) {
          const redirectInfo = getFriendlyAuthError(redirectErr);
          setAuthError({ message: redirectInfo.message, code: redirectInfo.code });
        }
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      await adminSignInWithRedirect();
    } catch (err) {
      const info = getFriendlyAuthError(err);
      setAuthError({ message: info.message, code: info.code });
      setIsLoggingIn(false);
    }
  };

  const handleToggleLeadStatus = async (item: PhoneLeadRecord) => {
    const nextStatus: 'new' | 'contacted' = item.status === 'new' ? 'contacted' : 'new';
    setUpdatingLeadId(item.id);
    try {
      await updateDoc(doc(db, 'phone_leads', item.id), { status: nextStatus });
      setLeads((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `phone_leads/${item.id}`);
      } catch {
        setDataError('بروزرسانی وضعیت شماره انجام نشد.');
      }
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    setUpdatingLeadId(leadId);
    try {
      await deleteDoc(doc(db, 'phone_leads', leadId));
      setLeads((prev) => prev.filter((row) => row.id !== leadId));
      setTotalLeadsCount((prev) => Math.max(0, prev - 1));
      setConfirmDeleteId(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `phone_leads/${leadId}`);
      } catch {
        setDataError('حذف شماره انجام نشد.');
      }
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleExportCsv = () => {
    if (leads.length === 0) return;
    const header = ['شماره موبایل', 'وضعیت', 'دستگاه', 'تاریخ ثبت'];
    const rows = leads.map((item) => [
      escapeCsvCell(`\t${item.phone}`),
      escapeCsvCell(item.status === 'contacted' ? 'تماس گرفته شد' : 'جدید'),
      escapeCsvCell(item.deviceLabel || 'نامشخص'),
      escapeCsvCell(formatTehranDate(item.createdAt)),
    ]);

    const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lilikids-yalda-1405-phones.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const sampleSize = visits.length || 1;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-analytics-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-4xl max-h-[90vh] rounded-3xl border overflow-hidden shadow-2xl flex flex-col ${
          isLight
            ? 'bg-[#FAF8F5] border-rose-200 text-stone-900'
            : 'bg-[#14060a] border-rose-900/70 text-white'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-l from-rose-950 via-[#4a0b1d] to-rose-900 px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-300/15 border border-amber-300/30 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 id="admin-analytics-title" className="text-sm sm:text-base font-black">
                پنل آمار بازدید و مشتریان · لی‌لی کیدز
              </h2>
              <p className="text-[11px] text-rose-200/80">
                آمار باز شدن اپ، تفکیک دستگاه‌ها و شماره‌های ثبت‌شده
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => void loadAnalytics()}
                  disabled={loadingData}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  title="بروزرسانی آمار"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">بروزرسانی</span>
                </button>
                <button
                  type="button"
                  onClick={() => void adminSignOut()}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-600/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  title="خروج مدیر"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">خروج</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              aria-label="بستن پنل مدیریت"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {!authReady ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm opacity-80">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
              <span>در حال بررسی وضعیت ورود...</span>
            </div>
          ) : !currentUser ? (
            <div className="max-w-md mx-auto py-6 text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
                <BarChart3 className="w-7 h-7 text-rose-400" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-black">ورود مخصوص مدیر فروشگاه</h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-stone-600' : 'text-rose-100/75'}`}>
                  برای مشاهده تعداد باز شدن اپلیکیشن، نوع دستگاه کاربران و لیست شماره موبایل‌های ثبت‌شده با حساب گوگل مدیریت وارد شوید.
                </p>
              </div>

              {inAppBrowser && (
                <div className="p-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs leading-relaxed text-right flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    به نظر می‌رسد لینک را داخل مرورگر برنامه‌هایی مثل واتساپ، تلگرام یا اینستاگرام باز کرده‌اید. گوگل ورود داخل این مرورگرها را مسدود می‌کند؛ لطفاً لینک را با مرورگر اصلی <strong>Chrome</strong> یا <strong>Safari</strong> باز کنید.
                  </span>
                </div>
              )}

              {authError && (
                <div className="p-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs leading-relaxed space-y-1 text-right">
                  <p className="font-semibold">{authError.message}</p>
                  {authError.code && (
                    <p dir="ltr" className="text-[11px] opacity-80 text-left">
                      Error code: {authError.code}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={isLoggingIn}
                  dir="ltr"
                  className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-stone-100 text-[#1f1f1f] border border-stone-300 rounded-xl py-3 px-4 text-sm font-bold shadow-sm transition-all cursor-pointer disabled:opacity-70"
                >
                  <div className="w-5 h-5 shrink-0">
                    <svg viewBox="0 0 48 48" className="w-5 h-5">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                  </div>
                  <span>{isLoggingIn ? 'در حال اتصال...' : 'ورود مدیر با Google'}</span>
                </button>

                {!inIframe && (
                  <button
                    type="button"
                    onClick={handleRedirectSignIn}
                    disabled={isLoggingIn}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isLight
                        ? 'text-stone-600 hover:bg-stone-100'
                        : 'text-rose-200/75 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    اگر پنجره گوگل باز نمی‌شود: ورود مستقیم (بدون پاپ‌آپ)
                  </button>
                )}

                {inIframe && currentUrl && (
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                      isLight
                        ? 'text-rose-700 hover:bg-rose-50'
                        : 'text-amber-300/90 hover:bg-white/5'
                    }`}
                  >
                    <span>باز کردن پنل در تب مستقل مرورگر</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto py-8 text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <ShieldAlert className="w-7 h-7 text-amber-400" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-black">دسترسی محدود به مدیر فروشگاه</h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-stone-600' : 'text-rose-100/75'}`}>
                  حساب فعلی (<span dir="ltr" className="font-bold">{currentUser.email}</span>) مجوز مشاهده آمار فروشگاه را ندارد. لطفاً با ایمیل مدیر (<span dir="ltr" className="font-bold">amirbakhtiaridev1991@gmail.com</span>) وارد شوید.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void adminSignOut()}
                className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer"
              >
                خروج و ورود با حساب دیگر
              </button>
            </div>
          ) : (
            <>
              {dataError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-400">
                  {dataError}
                </div>
              )}

              {/* Top KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                    <span>کل باز شدن اپ</span>
                    <Eye className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(totalVisitsCount)}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                    <span>دستگاه‌های یکتا</span>
                    <Users className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(stats.uniqueVisitors)}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                    <span>شماره‌های ثبت‌شده</span>
                    <Phone className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(totalLeadsCount)}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                  <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5">
                    <span>بازدید با موبایل</span>
                    <Smartphone className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(Math.round((stats.deviceCounts.mobile / sampleSize) * 100))}٪
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-900/30 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('visits')}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      activeTab === 'visits'
                        ? 'bg-rose-700 text-white shadow-sm'
                        : isLight
                          ? 'bg-white text-stone-700 border border-stone-200'
                          : 'bg-white/5 text-rose-100/80 hover:bg-white/10'
                    }`}
                  >
                    آمار دستگاه‌ها و بازدید ({toPersianDigits(totalVisitsCount)})
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      activeTab === 'leads'
                        ? 'bg-rose-700 text-white shadow-sm'
                        : isLight
                          ? 'bg-white text-stone-700 border border-stone-200'
                          : 'bg-white/5 text-rose-100/80 hover:bg-white/10'
                    }`}
                  >
                    شماره موبایل مشتریان ({toPersianDigits(totalLeadsCount)})
                  </button>
                </div>

                {leads.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>دانلود اکسل شماره‌ها (CSV)</span>
                  </button>
                )}
              </div>

              {activeTab === 'visits' ? (
                <div className="space-y-5">
                  {/* Device / OS / Browser Breakdown */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Device Form Factor */}
                    <div className={`p-4 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                      <h3 className="text-xs font-black flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-rose-400" />
                        <span>نوع دستگاه</span>
                      </h3>
                      <div className="space-y-2.5 text-xs">
                        {[
                          { key: 'mobile' as const, label: 'موبایل', icon: Smartphone },
                          { key: 'desktop' as const, label: 'دسکتاپ / لپ‌تاپ', icon: Monitor },
                          { key: 'tablet' as const, label: 'تبلت', icon: Tablet },
                        ].map(({ key, label, icon: Icon }) => {
                          const count = stats.deviceCounts[key];
                          const pct = visits.length ? Math.round((count / visits.length) * 100) : 0;
                          return (
                            <div key={key} className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5 font-semibold">
                                  <Icon className="w-3.5 h-3.5 opacity-75" />
                                  {label}
                                </span>
                                <span className="tabular-nums font-bold">
                                  {toPersianDigits(count)} ({toPersianDigits(pct)}٪)
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-rose-950/30 overflow-hidden">
                                <div
                                  className="h-full bg-rose-500 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Operating Systems */}
                    <div className={`p-4 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                      <h3 className="text-xs font-black">سیستم‌عامل‌ها</h3>
                      <div className="space-y-2 text-xs">
                        {stats.osList.length === 0 ? (
                          <p className="opacity-60">هنوز داده‌ای ثبت نشده است</p>
                        ) : (
                          stats.osList.map(([osName, count]) => {
                            const pct = visits.length ? Math.round((count / visits.length) * 100) : 0;
                            return (
                              <div key={osName} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span dir="ltr" className="font-semibold">{osName}</span>
                                  <span className="tabular-nums font-bold">
                                    {toPersianDigits(count)} ({toPersianDigits(pct)}٪)
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-amber-950/30 overflow-hidden">
                                  <div
                                    className="h-full bg-amber-400 rounded-full"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Browsers */}
                    <div className={`p-4 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                      <h3 className="text-xs font-black">مرورگرها</h3>
                      <div className="space-y-2 text-xs">
                        {stats.browserList.length === 0 ? (
                          <p className="opacity-60">هنوز داده‌ای ثبت نشده است</p>
                        ) : (
                          stats.browserList.map(([browserName, count]) => {
                            const pct = visits.length ? Math.round((count / visits.length) * 100) : 0;
                            return (
                              <div key={browserName} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span dir="ltr" className="font-semibold">{browserName}</span>
                                  <span className="tabular-nums font-bold">
                                    {toPersianDigits(count)} ({toPersianDigits(pct)}٪)
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-emerald-950/30 overflow-hidden">
                                  <div
                                    className="h-full bg-emerald-400 rounded-full"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Latest Visits List */}
                  <div className={`rounded-2xl border overflow-hidden ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                    <div className="px-4 py-3 border-b border-rose-900/20 flex items-center justify-between">
                      <h3 className="text-xs font-black">آخرین باز شدن‌های اپلیکیشن</h3>
                      <span className="text-[11px] opacity-65">نمایش تا ۳۰ مورد اخیر</span>
                    </div>
                    <div className="divide-y divide-rose-900/15 max-h-64 overflow-y-auto">
                      {visits.length === 0 ? (
                        <div className="p-6 text-center text-xs opacity-65">
                          هنوز بازدیدی ثبت نشده است.
                        </div>
                      ) : (
                        visits.slice(0, 30).map((v) => (
                          <div
                            key={v.id}
                            className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 font-semibold">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                              <span>{v.deviceLabel}</span>
                              <span dir="ltr" className="text-[11px] opacity-60 tabular-nums">
                                ({v.screenSize})
                              </span>
                            </div>
                            <div className="text-[11px] opacity-70 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatTehranDate(v.createdAt)}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Phone Leads Table */
                <div className={`rounded-2xl border overflow-hidden ${isLight ? 'bg-white border-rose-100' : 'bg-[#1f0a11] border-rose-900/60'}`}>
                  {leads.length === 0 ? (
                    <div className="p-8 text-center text-xs opacity-70">
                      هنوز شماره‌ای از طرف مشتریان ثبت نشده است.
                    </div>
                  ) : (
                    <div className="divide-y divide-rose-900/15">
                      {leads.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2.5">
                              <a
                                href={`tel:${item.phone}`}
                                dir="ltr"
                                className="text-sm font-black tabular-nums text-rose-500 dark:text-amber-300 hover:underline"
                              >
                                {item.phone}
                              </a>
                              <button
                                type="button"
                                disabled={updatingLeadId === item.id}
                                onClick={() => void handleToggleLeadStatus(item)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer flex items-center gap-1 ${
                                  item.status === 'contacted'
                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>
                                  {item.status === 'contacted' ? 'تماس گرفته شد' : 'جدید'}
                                </span>
                              </button>
                            </div>
                            <div className="text-[11px] opacity-70 flex flex-wrap items-center gap-2">
                              <span>{item.deviceLabel}</span>
                              <span>·</span>
                              <span>{formatTehranDate(item.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {confirmDeleteId === item.id ? (
                              <>
                                <button
                                  type="button"
                                  disabled={updatingLeadId === item.id}
                                  onClick={() => void handleDeleteLead(item.id)}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  تایید حذف
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-lg bg-white/10 text-[11px] cursor-pointer"
                                >
                                  انصراف
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                title="حذف شماره"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
