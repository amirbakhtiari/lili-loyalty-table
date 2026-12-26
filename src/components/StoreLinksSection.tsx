import React from 'react';
import {
  Zap,
  Globe,
  Instagram,
  ExternalLink,
  ShoppingBag,
  ArrowUpLeft,
} from 'lucide-react';

interface StoreLinksSectionProps {
  themeMode: 'light' | 'dark';
}

export const StoreLinksSection: React.FC<StoreLinksSectionProps> = ({ themeMode }) => {
  const isLight = themeMode === 'light';

  return (
    <section
      aria-label="لینک‌های رسمی فروشگاه پوشاک لی لی کیدز"
      className="w-full max-w-5xl mx-auto pt-5 sm:pt-8 pb-2 px-3 sm:px-6 space-y-4 sm:space-y-5"
    >
      {/* 1. Electric Featured Card: باشگاه مشتریان (club.mylilikids.ir) */}
      <div className="relative p-[2px] rounded-3xl overflow-hidden animate-lili-electric-glow group">
        {/* Rotating High-Voltage Electric Border Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0deg,#10b981_40deg,#a7f3d0_70deg,#22c55e_100deg,transparent_145deg,transparent_180deg,#10b981_220deg,#86efac_250deg,#34d399_280deg,transparent_325deg)] animate-lili-electric-spin"
        />

        <a
          href="https://club.mylilikids.ir"
          target="_blank"
          rel="noopener noreferrer"
          className="relative block overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0b0e0d] via-[#121815] to-[#0a0f0c] p-5 sm:p-7 text-white transition-transform duration-200 active:scale-[0.995]"
        >
          {/* Ambient Electric Emerald Glows */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -right-14 w-56 h-56 bg-emerald-500/20 rounded-full blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 bg-green-400/15 rounded-full blur-3xl"
          />

          {/* Diagonal Electric Light Sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-emerald-300/20 to-transparent animate-lili-shimmer"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              {/* Electric Lightning Emblem */}
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(16,185,129,0.35)]">
                <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-300 fill-emerald-300/25 animate-lili-electric-flicker" />
                <Zap className="w-3.5 h-3.5 text-green-200 absolute -top-1.5 -left-1.5 animate-pulse" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <span>باشگاه مشتریان</span>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span dir="ltr" className="text-zinc-200 font-black tracking-wide">
                    club.mylilikids.ir
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-snug">
                  ورود به باشگاه مشتریان لی لی کیدز
                </h2>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-xl">
                  مشاهده سطح عضویت، امتیاز خریدها و تخفیف‌های ویژه اعضای باشگاه
                </p>
              </div>
            </div>

            {/* Primary Electric CTA */}
            <div className="shrink-0">
              <span className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 group-hover:bg-emerald-400 text-zinc-950 text-xs sm:text-sm font-black transition-all shadow-[0_0_22px_rgba(16,185,129,0.5)] whitespace-nowrap">
                <Zap className="w-4 h-4 fill-zinc-950" />
                <span>ورود به باشگاه مشتریان</span>
                <ArrowUpLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </a>
      </div>

      {/* 2. Store Website & Instagram Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {/* Online Store Website */}
        <a
          href="https://lilikids.store"
          target="_blank"
          rel="noopener noreferrer"
          className={`group rounded-2xl p-4 sm:p-5 border transition-all flex items-center justify-between gap-3 ${
            isLight
              ? 'bg-white border-zinc-200 hover:border-emerald-500 shadow-sm'
              : 'bg-[#121614] border-zinc-800 hover:border-emerald-500/60 shadow-md'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                isLight
                  ? 'bg-zinc-100 border-zinc-200 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600'
                  : 'bg-zinc-900 border-zinc-800 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-zinc-950 group-hover:border-emerald-400'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-500">
                <Globe className="w-3 h-3" />
                <span>خرید اینترنتی</span>
              </div>
              <h3
                className={`text-base font-black truncate ${
                  isLight ? 'text-zinc-900' : 'text-white'
                }`}
              >
                وب سایت فروشگاهی
              </h3>
              <span
                dir="ltr"
                className={`text-xs font-semibold block truncate ${
                  isLight ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                https://lilikids.store
              </span>
            </div>
          </div>

          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors border ${
              isLight
                ? 'bg-zinc-50 border-zinc-200 text-zinc-600 group-hover:text-emerald-700 group-hover:border-emerald-300'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 group-hover:text-emerald-400 group-hover:border-emerald-500/40'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
          </div>
        </a>

        {/* Instagram Page */}
        <a
          href="https://www.instagram.com/lili.kids"
          target="_blank"
          rel="noopener noreferrer"
          className={`group rounded-2xl p-4 sm:p-5 border transition-all flex items-center justify-between gap-3 ${
            isLight
              ? 'bg-white border-zinc-200 hover:border-emerald-500 shadow-sm'
              : 'bg-[#121614] border-zinc-800 hover:border-emerald-500/60 shadow-md'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                isLight
                  ? 'bg-zinc-100 border-zinc-200 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600'
                  : 'bg-zinc-900 border-zinc-800 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-zinc-950 group-hover:border-emerald-400'
              }`}
            >
              <Instagram className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-500">
                <span>صفحه رسمی</span>
              </div>
              <h3
                className={`text-base font-black truncate ${
                  isLight ? 'text-zinc-900' : 'text-white'
                }`}
              >
                اینستاگرام
              </h3>
              <span
                dir="ltr"
                className={`text-xs font-semibold block truncate ${
                  isLight ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                @lili.kids
              </span>
            </div>
          </div>

          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors border ${
              isLight
                ? 'bg-zinc-50 border-zinc-200 text-zinc-600 group-hover:text-emerald-700 group-hover:border-emerald-300'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 group-hover:text-emerald-400 group-hover:border-emerald-500/40'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
          </div>
        </a>
      </div>
    </section>
  );
};
