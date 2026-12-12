import React, { useState, useEffect } from 'react';
import { X, Smartphone, Sparkles, CheckCircle2, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { toPersianDigits } from '../data/tierData';
import { detectDeviceDetails, savePhoneLeadToFirestore } from '../services/visitTracker';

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

      const serverReq = fetch('/api/register-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleaned,
          deviceLabel: details.deviceLabel,
        }),
      }).then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Server registration failed');
        }
        return data;
      });

      const firestoreReq = Promise.race([
        savePhoneLeadToFirestore(cleaned),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore timeout')), 5000)
        ),
      ]);

      const [serverOutcome, firestoreOutcome] = await Promise.allSettled([
        serverReq,
        firestoreReq,
      ]);

      if (
        serverOutcome.status === 'rejected' &&
        firestoreOutcome.status === 'rejected'
      ) {
        const serverErrMsg =
          serverOutcome.reason instanceof Error ? serverOutcome.reason.message : '';
        setError(
          serverErrMsg && serverErrMsg !== 'Server registration failed'
            ? serverErrMsg
            : 'در ثبت شماره مشکلی پیش آمد. لطفاً دوباره تلاش کنید.'
        );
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
      aria-labelledby="yalda-phone-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-3xl border overflow-hidden shadow-2xl transition-all ${
          isLight
            ? 'bg-[#FAF8F5] border-rose-200 text-stone-900'
            : 'bg-[#17070c] border-rose-900/70 text-white'
        }`}
      >
        {/* Top Yalda Gradient Header */}
        <div className="relative bg-gradient-to-br from-rose-900 via-[#5a0d22] to-rose-950 p-6 pb-7 text-white text-center overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 bg-rose-400/20 rounded-full blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 bg-emerald-400/15 rounded-full blur-2xl" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="بستن صفحه"
            title="بستن"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Pomegranate Emblem */}
          <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-300/30 flex items-center justify-center mb-3 shadow-lg">
            <svg viewBox="0 0 100 108" className="w-9 h-9">
              <path d="M38 25 L34 11 L44 18 L50 9 L56 18 L66 11 L62 25 Z" fill="#fb7185" />
              <path
                d="M50 22 C73 22, 88 39, 88 61 C88 85, 70 100, 50 100 C30 100, 12 85, 12 61 C12 39, 27 22, 50 22 Z"
                fill="#e11d48"
              />
              <ellipse
                cx="35"
                cy="48"
                rx="7"
                ry="12"
                transform="rotate(-22 35 48)"
                fill="white"
                opacity="0.25"
              />
            </svg>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-300/15 border border-amber-300/30 text-amber-200 text-[11px] font-bold mb-2">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>هدیه ویژه شب یلدا ۱۴۰۵</span>
          </div>

          <h2 id="yalda-phone-modal-title" className="text-lg sm:text-xl font-black tracking-tight">
            تخفیف بیشتر با فروشگاه پوشاک لی لی کیدز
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
                <h3 className={`text-base sm:text-lg font-black ${isLight ? 'text-stone-900' : 'text-white'}`}>
                  شماره شما با موفقیت ثبت شد
                </h3>
                <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-stone-600' : 'text-rose-100/80'}`}>
                  شماره{' '}
                  <span className="font-black tabular-nums text-rose-600 dark:text-amber-300" dir="ltr">
                    {toPersianDigits(submittedPhone)}
                  </span>{' '}
                  در لیست تخفیف ویژه جشنواره شب یلدای فروشگاه پوشاک لی لی کیدز ثبت گردید.
                </p>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-black transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>بازگشت به صفحه اصلی</span>
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={handleEdit}
                  className={`w-full py-2 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    isLight
                      ? 'text-stone-500 hover:text-rose-800 hover:bg-rose-50'
                      : 'text-rose-200/70 hover:text-white hover:bg-white/5'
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
                    ? 'bg-rose-50/80 border-rose-200/80 text-rose-950'
                    : 'bg-rose-950/50 border-rose-800/60 text-rose-100'
                }`}
              >
                <p className="text-sm sm:text-base font-black leading-relaxed">
                  با وارد کردن شماره خود از تخفیف بیشتر بهره ببرید
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="yalda-phone-input"
                  className={`block text-xs font-bold ${
                    isLight ? 'text-stone-700' : 'text-rose-100/90'
                  }`}
                >
                  شماره موبایل
                </label>

                <div className="relative">
                  <Smartphone
                    className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none ${
                      isLight ? 'text-rose-600' : 'text-rose-400'
                    }`}
                  />
                  <input
                    id="yalda-phone-input"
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
                        ? 'bg-white border-rose-200 text-stone-900 placeholder:text-stone-400 focus:ring-rose-500/30 focus:border-rose-600'
                        : 'bg-[#240b12] border-rose-800/80 text-white placeholder:text-rose-300/35 focus:ring-rose-500/40 focus:border-rose-500'
                    }`}
                    autoFocus
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 pt-1">
                    {error}
                  </p>
                )}

                <p
                  className={`flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold pt-1.5 ${
                    isLight ? 'text-emerald-700' : 'text-emerald-300/90'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>هیچ پیام تبلیغاتی برای شما ارسال نمی‌شود</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-700 to-rose-600 hover:from-rose-800 hover:to-rose-700 disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-black transition-all shadow-lg shadow-rose-900/20 cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>در حال ثبت شماره...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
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
