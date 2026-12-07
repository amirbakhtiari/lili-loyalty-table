import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ExactDiscountTableProps {
  themeMode: 'light' | 'dark';
}

interface TierInfo {
  id: string;
  name: string;
  englishTitle: string;
  upTo3: string;
  fourPlus: string;
  theme: {
    dot: string;
    border: string;
    badgeBg: string;
    badgeText: string;
  };
}

const TIERS: TierInfo[] = [
  {
    id: 'white',
    name: 'مشتریان سفید',
    englishTitle: 'White Tier · سطح پایه',
    upTo3: '۳۰٪',
    fourPlus: '۵۰٪',
    theme: {
      dot: 'bg-white border-2 border-stone-300 shadow-xs',
      border: 'border-stone-200',
      badgeBg: 'bg-stone-100 text-stone-700',
      badgeText: 'text-stone-700',
    },
  },
  {
    id: 'green',
    name: 'مشتریان سبز',
    englishTitle: 'Green Tier · سطح برگزیده',
    upTo3: '۳۵٪',
    fourPlus: '۵۵٪',
    theme: {
      dot: 'bg-emerald-500 border-emerald-600 shadow-xs shadow-emerald-500/40',
      border: 'border-emerald-900/40',
      badgeBg: 'bg-emerald-500/15 text-emerald-500',
      badgeText: 'text-emerald-400',
    },
  },
  {
    id: 'silver',
    name: 'مشتریان نقره ای',
    englishTitle: 'Silver Tier · سطح پریمیوم',
    upTo3: '۴۰٪',
    fourPlus: '۶۰٪',
    theme: {
      dot: 'bg-gradient-to-tr from-slate-300 to-slate-100 border-slate-300 shadow-xs',
      border: 'border-slate-700',
      badgeBg: 'bg-slate-500/15 text-slate-300',
      badgeText: 'text-slate-200',
    },
  },
  {
    id: 'gold',
    name: 'مشتریان طلایی',
    englishTitle: 'Gold VIP · بالاترین سطح',
    upTo3: '۴۵٪',
    fourPlus: '۶۵٪',
    theme: {
      dot: 'bg-gradient-to-tr from-amber-400 to-yellow-500 border-amber-300 shadow-xs shadow-amber-400/50',
      border: 'border-amber-800/50',
      badgeBg: 'bg-amber-400/15 text-amber-400',
      badgeText: 'text-amber-300',
    },
  },
];

export const ExactDiscountTable: React.FC<ExactDiscountTableProps> = ({ themeMode }) => {
  const [selectedColumn, setSelectedColumn] = useState<'all' | 'upTo3' | 'fourPlus'>('all');

  const isLight = themeMode === 'light';

  return (
    <div className="w-full max-w-5xl mx-auto py-5 sm:py-8 px-3 sm:px-6">
      {/* Table Header Strip with Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <div className={`flex items-center gap-1.5 text-xs font-black mb-0.5 ${isLight ? 'text-rose-700' : 'text-rose-400'}`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>جشنواره شب یلدا 🍉</span>
            <span className="text-neutral-400">·</span>
            <span>۴ رده مشتریان</span>
          </div>
          <h3 className={`text-lg sm:text-2xl font-black ${isLight ? 'text-stone-900' : 'text-white'}`}>
            جدول رسمی تخفیف‌های شب یلدا
          </h3>
        </div>

        {/* Quick Filter: All vs Up to 3 vs 4+ */}
        <div
          className={`p-1 rounded-xl border flex items-center gap-1 self-start sm:self-auto ${
            isLight
              ? 'bg-rose-50/70 border-rose-200/80'
              : 'bg-[#1a090e] border-rose-900/60'
          }`}
        >
          <button
            onClick={() => setSelectedColumn('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedColumn === 'all'
                ? 'bg-rose-700 text-white shadow-xs'
                : isLight
                ? 'text-stone-600 hover:text-rose-800'
                : 'text-rose-200/70 hover:text-white'
            }`}
          >
            همه ستون‌ها
          </button>
          <button
            onClick={() => setSelectedColumn('upTo3')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedColumn === 'upTo3'
                ? 'bg-rose-700 text-white shadow-xs'
                : isLight
                ? 'text-stone-600 hover:text-rose-800'
                : 'text-rose-200/70 hover:text-white'
            }`}
          >
            تا ۳ تیکه خرید
          </button>
          <button
            onClick={() => setSelectedColumn('fourPlus')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              selectedColumn === 'fourPlus'
                ? 'bg-rose-700 text-white shadow-xs'
                : isLight
                ? 'text-stone-600 hover:text-rose-800'
                : 'text-rose-200/70 hover:text-white'
            }`}
          >
            <span>🍉</span>
            <span>۴ تیکه به بالا</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. MOBILE CARDS VIEW (Yalda Night Cards) */}
      {/* ------------------------------------------------------------- */}
      <div className="block sm:hidden space-y-3 mb-5">
        {TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`p-4 rounded-2xl border transition-all ${
              isLight
                ? 'bg-white border-rose-100 shadow-sm'
                : 'bg-[#19080d] border-rose-950/90 shadow-md'
            }`}
          >
            {/* Tier Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${tier.theme.dot}`} />
                <div>
                  <h4 className={`text-base font-black ${isLight ? 'text-stone-900' : 'text-white'}`}>
                    {tier.name}
                  </h4>
                  <span className="text-[10px] text-neutral-400 block">
                    {tier.englishTitle}
                  </span>
                </div>
              </div>

              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                  tier.id === 'gold'
                    ? 'bg-amber-400/20 text-amber-500 border border-amber-400/40'
                    : isLight
                    ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
                    : 'bg-rose-950/70 text-rose-200 border border-rose-900/50'
                }`}
              >
                شب یلدا 🍉
              </span>
            </div>

            {/* The Two Discount Brackets Side by Side */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Bracket 1: تا ۳ تیکه */}
              <div
                className={`p-3 rounded-xl border text-center transition-all ${
                  selectedColumn === 'fourPlus' ? 'opacity-40' : 'opacity-100'
                } ${
                  isLight ? 'bg-stone-50 border-stone-200' : 'bg-[#230c13] border-rose-950'
                }`}
              >
                <span className="text-[11px] text-neutral-400 block mb-0.5">
                  تا ۳ تیکه خرید
                </span>
                <span
                  className={`text-2xl font-black tabular-nums block ${
                    isLight ? 'text-stone-900' : 'text-white'
                  }`}
                >
                  {tier.upTo3}
                </span>
                <span className="text-[10px] text-neutral-400">تخفیف پایه</span>
              </div>

              {/* Bracket 2: ۴ تیکه به بالا */}
              <div
                className={`p-3 rounded-xl border text-center transition-all relative overflow-hidden ${
                  selectedColumn === 'upTo3' ? 'opacity-40' : 'opacity-100'
                } ${
                  isLight
                    ? 'bg-rose-800 border-rose-900 text-white'
                    : 'bg-gradient-to-br from-rose-950 to-[#120408] border-rose-600/50 text-rose-200 shadow-[0_0_20px_rgba(225,29,72,0.18)]'
                }`}
              >
                <span className="text-[11px] font-bold block mb-0.5 text-amber-200">
                  ۴ تیکه به بالا 🍉
                </span>
                <span
                  className={`text-2xl font-black tabular-nums block ${
                    isLight ? 'text-white' : 'text-amber-300'
                  }`}
                >
                  {tier.fourPlus}
                </span>
                <span className="text-[10px] font-semibold text-rose-200/80">
                  حداکثر تخفیف
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. DESKTOP & TABLET TABLE VIEW (Yalda Night Table) */}
      {/* ------------------------------------------------------------- */}
      <div
        className={`hidden sm:block rounded-3xl border overflow-hidden transition-all duration-300 shadow-xl ${
          isLight
            ? 'bg-white border-rose-100 shadow-rose-950/5'
            : 'bg-[#17070c] border-rose-950/90 shadow-2xl shadow-black'
        }`}
      >
        {/* Table Header Bar */}
        <div
          className={`grid grid-cols-12 px-6 sm:px-8 py-5 border-b text-xs sm:text-sm font-bold tracking-tight ${
            isLight
              ? 'bg-rose-50/70 border-rose-100 text-stone-700'
              : 'bg-[#220a11] border-rose-950 text-rose-100'
          }`}
        >
          {/* Column 1: Tier Name */}
          <div className="col-span-5 flex items-center gap-2">
            <span>سطح مشتریان</span>
          </div>

          {/* Column 2: Up to 3 Pieces */}
          <div
            className={`col-span-3 text-center transition-opacity ${
              selectedColumn === 'fourPlus' ? 'opacity-40' : 'opacity-100'
            }`}
          >
            <span className={`block font-black text-base ${isLight ? 'text-stone-900' : 'text-white'}`}>
              تا ۳ تیکه خرید
            </span>
            <span className="text-[10px] font-medium text-neutral-400">
              (۱ تا ۳ قلم)
            </span>
          </div>

          {/* Column 3: 4 and above */}
          <div
            className={`col-span-4 text-center transition-opacity ${
              selectedColumn === 'upTo3' ? 'opacity-40' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5">
              <span>🍉</span>
              <span className={`font-black text-base ${isLight ? 'text-stone-900' : 'text-white'}`}>
                ۴ تیکه به بالا
              </span>
            </div>
            <span className={`text-[10px] font-bold ${isLight ? 'text-rose-700' : 'text-rose-400'}`}>
              ویژه شب یلدا
            </span>
          </div>
        </div>

        {/* Tier Rows */}
        <div
          className={`divide-y transition-colors ${
            isLight ? 'divide-rose-100/70' : 'divide-rose-950/70'
          }`}
        >
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`grid grid-cols-12 items-center px-6 sm:px-8 py-5 sm:py-6 transition-colors ${
                isLight ? 'hover:bg-rose-50/40' : 'hover:bg-rose-950/30'
              }`}
            >
              {/* Column 1: Tier Identity */}
              <div className="col-span-5 flex items-center gap-3.5">
                <div className={`w-4 h-4 rounded-full shrink-0 ${tier.theme.dot}`} />
                <div>
                  <h4
                    className={`text-base sm:text-lg font-black tracking-tight ${
                      isLight ? 'text-stone-900' : 'text-white'
                    }`}
                  >
                    {tier.name}
                  </h4>
                  <span className="text-[11px] block mt-0.5 text-neutral-400">
                    {tier.englishTitle}
                  </span>
                </div>
              </div>

              {/* Column 2: Up to 3 Pieces Percentage */}
              <div
                className={`col-span-3 text-center transition-all ${
                  selectedColumn === 'fourPlus' ? 'opacity-40 scale-95' : 'opacity-100'
                }`}
              >
                <span
                  className={`text-3xl sm:text-4xl font-black tabular-nums tracking-tight block ${
                    isLight ? 'text-stone-800' : 'text-neutral-200'
                  }`}
                >
                  {tier.upTo3}
                </span>
              </div>

              {/* Column 3: 4 and above Percentage */}
              <div
                className={`col-span-4 text-center transition-all ${
                  selectedColumn === 'upTo3' ? 'opacity-40 scale-95' : 'opacity-100'
                }`}
              >
                <span
                  className={`text-3xl sm:text-4xl font-black tabular-nums tracking-tight ${
                    isLight ? 'text-rose-700 font-black' : 'text-rose-400 font-black'
                  }`}
                >
                  {tier.fourPlus}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Quiet Table Footer Notice */}
        <div
          className={`px-6 sm:px-8 py-3.5 border-t text-xs flex flex-col sm:flex-row items-center justify-between gap-2 ${
            isLight
              ? 'bg-rose-50/50 border-rose-100 text-stone-500'
              : 'bg-[#120509] border-rose-950 text-rose-200/70'
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>فروشگاه پوشاک لی لی کیدز · جشنواره ویژه شب یلدا</span>
          </div>
          <span className="text-[11px] text-neutral-400">
            شب یلدا ۱۴۰۵ 🍉
          </span>
        </div>
      </div>
    </div>
  );
};
