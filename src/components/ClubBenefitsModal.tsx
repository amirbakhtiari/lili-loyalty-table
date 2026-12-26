import React, { useEffect } from 'react';
import { X, Zap, CheckCircle2, Crown, Award, Sparkles, Star } from 'lucide-react';
import { toPersianDigits } from '../data/tierData';

interface ClubBenefitsModalProps {
  isOpen: boolean;
  onClose: () => void;
  themeMode: 'light' | 'dark';
}

interface ClubTierBenefit {
  id: 'green' | 'silver' | 'gold';
  name: string;
  starsRequired: number;
  collectionPercent: number;
  saleExtraPercent: number;
  benefits: string[];
}

const CLUB_TIERS: ClubTierBenefit[] = [
  {
    id: 'green',
    name: 'رده سبز',
    starsRequired: 7,
    collectionPercent: 15,
    saleExtraPercent: 5,
    benefits: [
      '۷ ستاره به بالا',
      '۱۵ درصد تخفیف در زمان کالکشن',
      '۵ درصد تخفیف بیشتر در زمان حراج',
    ],
  },
  {
    id: 'silver',
    name: 'رده نقره‌ای',
    starsRequired: 15,
    collectionPercent: 15,
    saleExtraPercent: 10,
    benefits: [
      '۱۵ ستاره به بالا',
      '۱۵ درصد تخفیف در زمان کالکشن',
      '۱۰ درصد تخفیف بیشتر در زمان حراج',
    ],
  },
  {
    id: 'gold',
    name: 'رده طلایی',
    starsRequired: 40,
    collectionPercent: 25,
    saleExtraPercent: 15,
    benefits: [
      '۴۰ ستاره به بالا',
      '۲۵ درصد تخفیف در زمان کالکشن',
      '۱۵ درصد تخفیف بیشتر در زمان حراج',
    ],
  },
];

export const ClubBenefitsModal: React.FC<ClubBenefitsModalProps> = ({
  isOpen,
  onClose,
  themeMode,
}) => {
  const isLight = themeMode === 'light';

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="club-benefits-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-3xl max-h-[90vh] rounded-3xl border overflow-hidden shadow-2xl flex flex-col ${
          isLight
            ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
            : 'bg-[#0e1210] border-zinc-800 text-white'
        }`}
      >
        {/* Header */}
        <div className="relative bg-gradient-to-l from-zinc-950 via-[#111c16] to-emerald-950 px-5 py-5 text-white flex items-center justify-between gap-3 shrink-0 border-b border-emerald-500/25 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/20 rounded-full blur-2xl"
          />

          <div className="relative flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-emerald-300 animate-lili-electric-flicker" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-300 mb-0.5">
                <span>به زودی</span>
                <span aria-hidden="true" className="text-zinc-500">·</span>
                <span dir="ltr" className="text-zinc-300">club.mylilikids.ir</span>
              </div>
              <h2 id="club-benefits-modal-title" className="text-base sm:text-lg font-black">
                مزایای باشگاه مشتریان فروشگاه پوشاک لی لی کیدز
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="relative w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="بستن مزایای باشگاه"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-zinc-600' : 'text-zinc-300'}`}>
            پورتال باشگاه مشتریان به زودی روی{' '}
            <span dir="ltr" className="font-bold text-emerald-500">club.mylilikids.ir</span>{' '}
            فعال می‌شود. مزایای هر سطح بر اساس تعداد ستاره‌ها به شرح زیر است:
          </p>

          {/* 3 Tiers Grid: سبز، نقره‌ای، طلایی */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {CLUB_TIERS.map((tier) => {
              const isGreen = tier.id === 'green';
              const isSilver = tier.id === 'silver';
              const isGold = tier.id === 'gold';

              const cardStyle = isLight
                ? isGreen
                  ? 'bg-white border-emerald-300 shadow-sm'
                  : isSilver
                    ? 'bg-white border-zinc-300 shadow-sm'
                    : 'bg-white border-amber-300 shadow-sm'
                : isGreen
                  ? 'bg-[#121916] border-emerald-500/45 shadow-md'
                  : isSilver
                    ? 'bg-[#141718] border-zinc-600/70 shadow-md'
                    : 'bg-[#161511] border-amber-500/45 shadow-md';

              const badgeStyle = isGreen
                ? 'bg-emerald-500 text-zinc-950'
                : isSilver
                  ? 'bg-zinc-300 text-zinc-950'
                  : 'bg-amber-400 text-zinc-950';

              const accentText = isGreen
                ? isLight
                  ? 'text-emerald-700'
                  : 'text-emerald-400'
                : isSilver
                  ? isLight
                    ? 'text-zinc-700'
                    : 'text-zinc-300'
                  : isLight
                    ? 'text-amber-700'
                    : 'text-amber-300';

              const TierIcon = isGold ? Crown : isSilver ? Award : Sparkles;

              return (
                <div
                  key={tier.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-colors ${cardStyle}`}
                >
                  <div className="space-y-3.5">
                    {/* Tier Title + Star Requirement */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${badgeStyle}`}
                        >
                          <TierIcon className="w-4 h-4" />
                        </span>
                        <div>
                          <h3 className="text-base font-black leading-tight">{tier.name}</h3>
                          <div className={`flex items-center gap-1 text-[11px] font-bold mt-0.5 ${accentText}`}>
                            <Star className="w-3 h-3 fill-current shrink-0" />
                            <span className="tabular-nums">
                              {toPersianDigits(tier.starsRequired)} ستاره به بالا
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Discount Highlights */}
                    <div
                      className={`grid grid-cols-2 gap-2 p-2.5 rounded-xl border text-center ${
                        isLight
                          ? 'bg-zinc-100/80 border-zinc-200'
                          : 'bg-[#0b0e0d] border-zinc-800'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] text-zinc-400 block">زمان کالکشن</span>
                        <span className="text-lg font-black tabular-nums">
                          {toPersianDigits(tier.collectionPercent)}٪
                        </span>
                      </div>
                      <div className={`border-r ${isLight ? 'border-zinc-200' : 'border-zinc-800'}`}>
                        <span className="text-[10px] text-zinc-400 block">بیشتر در حراج</span>
                        <span className={`text-lg font-black tabular-nums ${accentText}`}>
                          {toPersianDigits(tier.saleExtraPercent)}٪
                        </span>
                      </div>
                    </div>

                    {/* Benefits List */}
                    <ul className="space-y-2 text-xs">
                      {tier.benefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${accentText}`} />
                          <span className={isLight ? 'text-zinc-700' : 'text-zinc-200'}>
                            {benefit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div
          className={`px-5 py-3.5 border-t flex items-center justify-between gap-3 shrink-0 ${
            isLight ? 'bg-zinc-100 border-zinc-200' : 'bg-[#0b0e0d] border-zinc-800'
          }`}
        >
          <span className="text-xs font-semibold text-zinc-400">
            راه‌اندازی کامل پنل باشگاه به زودی
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs sm:text-sm font-black transition-colors cursor-pointer"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};
