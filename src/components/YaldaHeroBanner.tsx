import React from 'react';
import { Sparkles, Tag } from 'lucide-react';

interface YaldaHeroBannerProps {
  themeMode: 'light' | 'dark';
}

export const YaldaHeroBanner: React.FC<YaldaHeroBannerProps> = ({ themeMode }) => {
  const isLight = themeMode === 'light';

  return (
    <div className="w-full max-w-5xl mx-auto pt-4 sm:pt-6 px-3 sm:px-6">
      {/* Yalda Night Warm Festive Card */}
      <div
        className={`relative overflow-hidden rounded-3xl border transition-all p-5 sm:p-7 ${
          isLight
            ? 'bg-gradient-to-br from-rose-950 via-[#4a0b1d] to-rose-900 border-rose-800/80 text-white shadow-xl shadow-rose-950/20'
            : 'bg-gradient-to-br from-[#230710] via-[#140409] to-[#1f070f] border-rose-900/60 text-white shadow-2xl shadow-black'
        }`}
      >
        {/* Yalda Ambient Pomegranate & Candlelight Glows */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-56 h-56 bg-rose-500/20 rounded-full blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 w-56 h-56 bg-emerald-500/15 rounded-full blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-1/3 w-40 h-40 bg-amber-400/10 rounded-full blur-3xl" />

        <div className="relative z-10 space-y-3 sm:space-y-4">
          {/* Top Badge Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/25 border border-rose-300/35 text-amber-200 text-xs font-black tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>جشنواره شب یلدا · ۱۴۰۵</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-rose-200 font-bold">
              <span>🍉</span>
              <span>بلندترین شب سال با لی‌لی کیدز</span>
            </div>
          </div>

          {/* Headline and Prose */}
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-3xl font-black tracking-tight leading-snug text-white font-sans">
              جشنواره شب یلدا در فروشگاه پوشاک لی لی کیدز
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed max-w-2xl text-rose-100/90">
              در جشن شب یلدا، علاوه بر تخفیف تا ۶۵٪ روی کالاهای منتخب، اعضای باشگاه مشتریان بر اساس سطح عضویت و تعداد خرید، از تخفیف‌های اختصاصی بهره‌مند می‌شوند.
            </p>
          </div>

          {/* Mini Event Feature Highlights */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
            <div className="p-2.5 rounded-xl bg-white/10 border border-rose-200/15 flex items-center gap-2">
              <Tag className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="text-rose-50 font-semibold">تخفیف مستقیم از ۳۰٪ تا ۶۵٪</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/10 border border-rose-200/15 flex items-center gap-2">
              <span className="text-sm">🍉</span>
              <span className="text-rose-50 font-semibold">۴ سطح عضویت ویژه</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
