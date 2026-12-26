import React, { useState, useEffect, useCallback } from 'react';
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
  Lock,
  KeyRound,
  Loader2,
  Database,
} from 'lucide-react';
import { toPersianDigits } from '../data/tierData';

interface AdminAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: 'light' | 'dark';
}

interface VisitRecord {
  id: number;
  visitorId: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  os: string;
  browser: string;
  deviceLabel: string;
  screenSize: string;
  referrerHost: string;
  createdAt: number;
}

interface PhoneLeadRecord {
  id: number;
  phone: string;
  deviceLabel: string;
  source: string;
  status: 'new' | 'contacted';
  submitCount: number;
  createdAt: number;
  updatedAt: number;
}

interface BreakdownItem {
  label: string;
  count: number;
}

interface AnalyticsSummary {
  totalVisits: number;
  uniqueVisitors: number;
  totalLeads: number;
  mobileVisits: number;
  desktopVisits: number;
  tabletVisits: number;
  osBreakdown: BreakdownItem[];
  browserBreakdown: BreakdownItem[];
  recentVisits: VisitRecord[];
  leads: PhoneLeadRecord[];
}

function formatTehranDate(epochMs?: number | null): string {
  if (!epochMs) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Tehran',
    }).format(new Date(epochMs));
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
  const [authMode, setAuthMode] = useState<'loading' | 'unclaimed' | 'env' | 'claimed'>('loading');
  // Session token lives strictly in React memory (never persisted to localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'visits' | 'leads'>('visits');
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [updatingLeadId, setUpdatingLeadId] = useState<number | null>(null);

  const isLight = themeMode === 'light';

  const checkAuthStatus = useCallback(async () => {
    setAuthMode('loading');
    setAuthError('');
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: 'env' | 'claimed' | 'unclaimed';
      };
      if (res.ok && data.ok && data.mode) {
        setAuthMode(data.mode);
      } else {
        setAuthMode('claimed');
      }
    } catch {
      setAuthMode('claimed');
      setAuthError('امکان ارتباط با سرور برقرار نشد.');
    }
  }, []);

  const loadAnalytics = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride ?? adminToken;
    if (!token) return;

    setLoadingData(true);
    setDataError('');

    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        setAdminToken(null);
        setSummary(null);
        setAuthError('نشست مدیریت منقضی شده است. لطفاً دوباره وارد شوید.');
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        summary?: AnalyticsSummary;
      };

      if (!res.ok || !data.ok || !data.summary) {
        setDataError(data.error || 'خطا در دریافت اطلاعات از دیتابیس SQLite.');
        return;
      }

      setSummary(data.summary);
    } catch {
      setDataError('خطا در دریافت اطلاعات از سرور.');
    } finally {
      setLoadingData(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (!isOpen) return;
    if (!adminToken) {
      void checkAuthStatus();
    } else {
      void loadAnalytics();
    }
  }, [isOpen, adminToken, checkAuthStatus, loadAnalytics]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingAuth) return;

    const pass = passcodeInput.trim();
    if (pass.length < 6) {
      setAuthError('رمز عبور مدیر باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (pass !== confirmPasscodeInput.trim()) {
      setAuthError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }

    setAuthError('');
    setIsSubmittingAuth(true);

    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pass }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'ثبت رمز مدیر انجام نشد.');
        await checkAuthStatus();
        return;
      }

      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthMode('claimed');
      setAdminToken(data.token);
      void loadAnalytics(data.token);
    } catch {
      setAuthError('خطا در اتصال به سرور.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingAuth) return;

    const pass = passcodeInput.trim();
    if (!pass) {
      setAuthError('لطفاً رمز عبور مدیر را وارد کنید.');
      return;
    }

    setAuthError('');
    setIsSubmittingAuth(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: pass }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'رمز عبور اشتباه است.');
        return;
      }

      setPasscodeInput('');
      setAdminToken(data.token);
      void loadAnalytics(data.token);
    } catch {
      setAuthError('خطا در اتصال به سرور.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleSignOut = () => {
    setAdminToken(null);
    setSummary(null);
    setPasscodeInput('');
    setAuthError('');
  };

  const handleToggleLeadStatus = async (item: PhoneLeadRecord) => {
    if (!adminToken) return;
    const nextStatus: 'new' | 'contacted' = item.status === 'new' ? 'contacted' : 'new';
    setUpdatingLeadId(item.id);
    setDataError('');

    try {
      const res = await fetch(`/api/admin/leads/${item.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        handleSignOut();
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        lead?: PhoneLeadRecord;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.lead) {
        setDataError(data.error || 'بروزرسانی وضعیت شماره انجام نشد.');
        return;
      }

      setSummary((prev) =>
        prev
          ? {
              ...prev,
              leads: prev.leads.map((row) => (row.id === item.id ? data.lead! : row)),
            }
          : prev
      );
    } catch {
      setDataError('بروزرسانی وضعیت شماره انجام نشد.');
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleDeleteLead = async (leadId: number) => {
    if (!adminToken) return;
    setUpdatingLeadId(leadId);
    setDataError('');

    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      if (res.status === 401) {
        handleSignOut();
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setDataError(data.error || 'حذف شماره انجام نشد.');
        return;
      }

      setSummary((prev) =>
        prev
          ? {
              ...prev,
              totalLeads: Math.max(0, prev.totalLeads - 1),
              leads: prev.leads.filter((row) => row.id !== leadId),
            }
          : prev
      );
      setConfirmDeleteId(null);
    } catch {
      setDataError('حذف شماره انجام نشد.');
    } finally {
      setUpdatingLeadId(null);
    }
  };

  const handleExportCsv = () => {
    if (!summary || summary.leads.length === 0) return;
    const header = ['شماره موبایل', 'وضعیت', 'تعداد ثبت', 'دستگاه', 'تاریخ ثبت'];
    const rows = summary.leads.map((item) => [
      escapeCsvCell(`\t${item.phone}`),
      escapeCsvCell(item.status === 'contacted' ? 'تماس گرفته شد' : 'جدید'),
      escapeCsvCell(String(item.submitCount || 1)),
      escapeCsvCell(item.deviceLabel || 'نامشخص'),
      escapeCsvCell(formatTehranDate(item.updatedAt || item.createdAt)),
    ]);

    const csvContent =
      '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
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

  const totalVisits = summary?.totalVisits ?? 0;
  const uniqueVisitors = summary?.uniqueVisitors ?? 0;
  const totalLeads = summary?.totalLeads ?? 0;
  const visitsDenominator = totalVisits || 1;
  const mobilePct = Math.round(((summary?.mobileVisits ?? 0) / visitsDenominator) * 100);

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
            ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
            : 'bg-[#0e1210] border-zinc-800 text-white'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-l from-zinc-950 via-[#121c17] to-emerald-950 px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0 border-b border-emerald-500/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 id="admin-analytics-title" className="text-sm sm:text-base font-black flex items-center gap-2">
                <span>پنل آمار بازدید و مشتریان · لی‌لی کیدز</span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[10px] font-bold">
                  <Database className="w-3 h-3" />
                  SQLite
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400">
                ذخیره دائمی بازدیدها، تفکیک دستگاه‌ها و شماره‌های مشتریان در سرور
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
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
                  onClick={handleSignOut}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-zinc-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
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
          {!adminToken ? (
            authMode === 'loading' ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm opacity-80">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                <span>در حال بررسی وضعیت پنل مدیریت...</span>
              </div>
            ) : authMode === 'unclaimed' ? (
              <form onSubmit={handleSetupSubmit} className="max-w-md mx-auto py-4 space-y-4">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <KeyRound className="w-7 h-7 text-emerald-400" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black">
                    تنظیم رمز عبور پنل مدیریت (اولین ورود)
                  </h3>
                  <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                    یک رمز عبور اختصاصی برای مشاهده آمار و شماره‌های ذخیره شده در SQLite انتخاب کنید. این رمز به صورت امن در سرور ذخیره می‌شود.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">رمز عبور مدیر (حداقل ۶ کاراکتر)</label>
                    <input
                      type="password"
                      dir="ltr"
                      value={passcodeInput}
                      onChange={(e) => {
                        setPasscodeInput(e.target.value);
                        if (authError) setAuthError('');
                      }}
                      placeholder="••••••••"
                      className={`w-full py-2.5 px-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                        isLight
                          ? 'bg-white border-zinc-300 text-zinc-900 focus:ring-emerald-500/30'
                          : 'bg-[#151a17] border-zinc-700 text-white focus:ring-emerald-500/40'
                      }`}
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">تکرار رمز عبور</label>
                    <input
                      type="password"
                      dir="ltr"
                      value={confirmPasscodeInput}
                      onChange={(e) => {
                        setConfirmPasscodeInput(e.target.value);
                        if (authError) setAuthError('');
                      }}
                      placeholder="••••••••"
                      className={`w-full py-2.5 px-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                        isLight
                          ? 'bg-white border-zinc-300 text-zinc-900 focus:ring-emerald-500/30'
                          : 'bg-[#151a17] border-zinc-700 text-white focus:ring-emerald-500/40'
                      }`}
                    />
                  </div>
                </div>

                {authError && (
                  <p className="text-xs font-semibold text-rose-500 text-center">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-70 text-white text-sm font-black transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmittingAuth ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>در حال ثبت رمز...</span>
                    </>
                  ) : (
                    <span>ثبت رمز و ورود به پنل آمار</span>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="max-w-md mx-auto py-6 space-y-4">
                <div className="text-center space-y-2">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <Lock className="w-7 h-7 text-emerald-400" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black">ورود مخصوص مدیر فروشگاه</h3>
                  <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}>
                    برای مشاهده آمار بازدیدها و لیست شماره موبایل‌های ذخیره شده در SQLite رمز عبور مدیریت را وارد کنید (بدون نیاز به فیلترشکن).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">رمز عبور مدیر</label>
                  <input
                    type="password"
                    dir="ltr"
                    value={passcodeInput}
                    onChange={(e) => {
                      setPasscodeInput(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="••••••••"
                    className={`w-full py-3 px-4 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                      isLight
                        ? 'bg-white border-zinc-300 text-zinc-900 focus:ring-emerald-500/30'
                        : 'bg-[#151a17] border-zinc-700 text-white focus:ring-emerald-500/40'
                    }`}
                    autoFocus
                  />
                </div>

                {authError && (
                  <p className="text-xs font-semibold text-rose-500 text-center">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-70 text-white text-sm font-black transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmittingAuth ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>در حال بررسی...</span>
                    </>
                  ) : (
                    <span>ورود به پنل آمار</span>
                  )}
                </button>
              </form>
            )
          ) : (
            <>
              {dataError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-400">
                  {dataError}
                </div>
              )}

              {/* Top KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                    <span>کل باز شدن اپ</span>
                    <Eye className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(totalVisits)}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                    <span>دستگاه‌های یکتا</span>
                    <Users className="w-4 h-4 text-zinc-300" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(uniqueVisitors)}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                    <span>شماره‌های ثبت‌شده</span>
                    <Phone className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(totalLeads)}
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                    <span>بازدید با موبایل</span>
                    <Smartphone className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {toPersianDigits(mobilePct)}٪
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('visits')}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      activeTab === 'visits'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : isLight
                          ? 'bg-white text-zinc-700 border border-zinc-200'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    آمار دستگاه‌ها و بازدید ({toPersianDigits(totalVisits)})
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      activeTab === 'leads'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : isLight
                          ? 'bg-white text-zinc-700 border border-zinc-200'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    شماره موبایل مشتریان ({toPersianDigits(totalLeads)})
                  </button>
                </div>

                {summary && summary.leads.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-sm"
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
                    <div className={`p-4 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                      <h3 className="text-xs font-black flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-emerald-400" />
                        <span>نوع دستگاه</span>
                      </h3>
                      <div className="space-y-2.5 text-xs">
                        {[
                          { count: summary?.mobileVisits ?? 0, label: 'موبایل', icon: Smartphone },
                          { count: summary?.desktopVisits ?? 0, label: 'دسکتاپ / لپ‌تاپ', icon: Monitor },
                          { count: summary?.tabletVisits ?? 0, label: 'تبلت', icon: Tablet },
                        ].map(({ count, label, icon: Icon }) => {
                          const pct = totalVisits ? Math.round((count / totalVisits) * 100) : 0;
                          return (
                            <div key={label} className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5 font-semibold">
                                  <Icon className="w-3.5 h-3.5 opacity-75" />
                                  {label}
                                </span>
                                <span className="tabular-nums font-bold">
                                  {toPersianDigits(count)} ({toPersianDigits(pct)}٪)
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                                <div
                                  className="h-full bg-emerald-500 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className={`p-4 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                      <h3 className="text-xs font-black">سیستم‌عامل‌ها</h3>
                      <div className="space-y-2 text-xs">
                        {!summary || summary.osBreakdown.length === 0 ? (
                          <p className="opacity-60">هنوز داده‌ای ثبت نشده است</p>
                        ) : (
                          summary.osBreakdown.map(({ label: osName, count }) => {
                            const pct = totalVisits ? Math.round((count / totalVisits) * 100) : 0;
                            return (
                              <div key={osName} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span dir="ltr" className="font-semibold">{osName}</span>
                                  <span className="tabular-nums font-bold">
                                    {toPersianDigits(count)} ({toPersianDigits(pct)}٪)
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                                  <div
                                    className="h-full bg-zinc-400 rounded-full"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className={`p-4 rounded-2xl border space-y-3 ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                      <h3 className="text-xs font-black">مرورگرها</h3>
                      <div className="space-y-2 text-xs">
                        {!summary || summary.browserBreakdown.length === 0 ? (
                          <p className="opacity-60">هنوز داده‌ای ثبت نشده است</p>
                        ) : (
                          summary.browserBreakdown.map(({ label: browserName, count }) => {
                            const pct = totalVisits ? Math.round((count / totalVisits) * 100) : 0;
                            return (
                              <div key={browserName} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span dir="ltr" className="font-semibold">{browserName}</span>
                                  <span className="tabular-nums font-bold">
                                    {toPersianDigits(count)} ({toPersianDigits(pct)}٪)
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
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
                  <div className={`rounded-2xl border overflow-hidden ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                    <div className="px-4 py-3 border-b border-zinc-800/60 flex items-center justify-between">
                      <h3 className="text-xs font-black">آخرین باز شدن‌های اپلیکیشن</h3>
                      <span className="text-[11px] opacity-65">نمایش تا ۳۰ مورد اخیر</span>
                    </div>
                    <div className="divide-y divide-zinc-800/50 max-h-64 overflow-y-auto">
                      {!summary || summary.recentVisits.length === 0 ? (
                        <div className="p-6 text-center text-xs opacity-65">
                          هنوز بازدیدی ثبت نشده است.
                        </div>
                      ) : (
                        summary.recentVisits.slice(0, 30).map((v) => (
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
                <div className={`rounded-2xl border overflow-hidden ${isLight ? 'bg-white border-zinc-200' : 'bg-[#141916] border-zinc-800'}`}>
                  {!summary || summary.leads.length === 0 ? (
                    <div className="p-8 text-center text-xs opacity-70">
                      هنوز شماره‌ای از طرف مشتریان ثبت نشده است.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-800/50">
                      {summary.leads.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 sm:px-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <a
                                href={`tel:${item.phone}`}
                                dir="ltr"
                                className="text-sm font-black tabular-nums text-emerald-600 dark:text-emerald-400 hover:underline"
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
                                    : 'bg-zinc-500/15 text-zinc-300 border border-zinc-500/30'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>
                                  {item.status === 'contacted' ? 'تماس گرفته شد' : 'جدید'}
                                </span>
                              </button>
                              {item.submitCount > 1 && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                  {toPersianDigits(item.submitCount)} بار ثبت
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] opacity-70 flex flex-wrap items-center gap-2">
                              <span>{item.deviceLabel}</span>
                              <span>·</span>
                              <span>{formatTehranDate(item.updatedAt || item.createdAt)}</span>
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
