import React, { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Loader2,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { toPersianDigits } from '../data/tierData';
import { detectDeviceDetails } from '../services/visitTracker';

interface YaldaDiscountPhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: 'light' | 'dark';
}

const STORAGE_KEY = 'lilikids_yalda_phone_1405';

const normalizeDigits = (input: string): string => {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  return input
    .split('')
    .map((ch) => {
      const pIdx = persianDigits.indexOf(ch);
      if (pIdx !== -1) return String(pIdx);
      const aIdx = arabicDigits.indexOf(ch);
      if (aIdx !== -1) return String(aIdx);
      return ch;
    })
    .join('')
    .replace(/\D/g, '')
    .slice(0, 11);
};

export const YaldaDiscountPhoneModal: React.FC<YaldaDiscountPhoneModalProps> = ({
  isOpen,
  onClose,
  themeMode,
}) => {
  const [phone, setPhone] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedPhone, setSubmittedPhone] = useState<string | null>(null);

  const isLight = themeMode === 'light';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && /^09\d{9}$/.test(saved)) {
        setPhone(saved);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleaned = normalizeDigits(phone);
    if (!/^09\d{9}$/.test(cleaned)) {
      setError('لطفاً یک شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const details = detectDeviceDetails();

      const res = await fetch('/api/register-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleaned,
          deviceLabel: details.deviceLabel,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'در ثبت شماره مشکلی پیش آمد. لطفاً دوباره تلاش کنید.');
        return;
      }

      try {
        localStorage.setItem(STORAGE_KEY, cleaned);
      } catch {
        // ignore storage errors
      }

      setSubmittedPhone(cleaned);
    } catch {
      setError('اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = () => {
    setSubmittedPhone(null);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-phone-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-3xl border overflow-hidden shadow-2xl transition-all ${
          isLight
            ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
            : 'bg-[#111513] border-zinc-800 text-white'
        }`}
      >
        {/* Top Charcoal & Emerald Header */}
        <div className="relative bg-gradient-to-br from-zinc-950 via-[#111b16] to-emerald-950 p-6 pb-7 text-white text-center overflow-hidden border-b border-emerald-500/20">
          <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 bg-emerald-500/20 rounded-full blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 bg-zinc-400/10 rounded-full blur-2xl" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="بستن صفحه"
            title="بستن"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center mb-3 shadow-lg">
            <ShoppingBag className="w-7 h-7 text-emerald-400" />
          </div>

          <p className="text-[11px] font-bold text-emerald-300 mb-1">
            باشگاه مشتریان و تخفیف‌های ویژه
          </p>

          <h2 id="store-phone-modal-title" className="text-lg sm:text-xl font-black tracking-tight">
            فروشگاه پوشاک لی لی کیدز
          </h2>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {submittedPhone ? (
            <div className="text-center space-y-4 py-2">
              <div
                className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center ${
                  isLight ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-500/15 text-emerald-400'
                }`}
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className={`text-base sm:text-lg font-black ${isLight ? 'text-zinc-900' : 'text-white'}`}>
                  شماره شما با موفقیت ثبت شد
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-zinc-600' : 'text-zinc-300'}`}>
                  شماره{' '}
                  <span className="font-black tabular-nums text-emerald-600 dark:text-emerald-400" dir="ltr">
                    {toPersianDigits(submittedPhone)}
                  </span>{' '}
                  در لیست تخفیف‌های ویژه فروشگاه پوشاک لی لی کیدز ثبت گردید.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-black transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>بازگشت به صفحه اصلی</span>
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={handleEdit}
                  className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    isLight
                      ? 'text-zinc-500 hover:text-emerald-700 hover:bg-zinc-200/60'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  ویرایش شماره تماس
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div
                className={`p-4 rounded-2xl border text-center ${
                  isLight
                    ? 'bg-zinc-100 border-zinc-200 text-zinc-900'
                    : 'bg-[#171c19] border-zinc-800 text-zinc-100'
                }`}
              >
                <p className="text-sm sm:text-base font-black leading-relaxed">
                  با وارد کردن شماره خود از تخفیف بیشتر بهره ببرید
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="store-phone-input"
                  className={`block text-xs font-bold ${
                    isLight ? 'text-zinc-700' : 'text-zinc-200'
                  }`}
                >
                  شماره موبایل
                </label>

                <div className="relative">
                  <Smartphone
                    className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none ${
                      isLight ? 'text-emerald-600' : 'text-emerald-400'
                    }`}
                  />
                  <input
                    id="store-phone-input"
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(normalizeDigits(e.target.value));
                      if (error) setError('');
                    }}
                    placeholder="09123456789"
                    className={`w-full py-3 pr-10 pl-4 rounded-xl border text-base font-bold tabular-nums tracking-wider transition-all focus:outline-none focus:ring-2 ${
                      isLight
                        ? 'bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400 focus:ring-emerald-500/30 focus:border-emerald-600'
                        : 'bg-[#0b0e0d] border-zinc-700 text-white placeholder:text-zinc-500 focus:ring-emerald-500/40 focus:border-emerald-500'
                    }`}
                    autoFocus
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-rose-500 pt-1">
                    {error}
                  </p>
                )}

                <p
                  className={`flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold pt-1.5 ${
                    isLight ? 'text-emerald-700' : 'text-emerald-400'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>هیچ پیام تبلیغاتی برای شما ارسال نمی‌شود</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-70 disabled:cursor-not-allowed text-zinc-950 text-sm font-black transition-all shadow-lg shadow-emerald-950/30 cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>در حال ثبت شماره...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>ثبت شماره و دریافت تخفیف بیشتر</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
