import React, { useState } from 'react';
import { Phone, Sparkles } from 'lucide-react';

interface FloatingPomegranatesProps {
  onSelectPhonePomegranate: () => void;
  onSelectHafezPomegranate: () => void;
}

interface PomegranateItem {
  id: string;
  positionClass: string;
  animClass: string;
  sizeClass: string;
  delay: string;
  opacityClass: string;
}

const HAFEZ_POMEGRANATES: PomegranateItem[] = [
  {
    id: 'pom-1',
    positionClass: 'top-[13%] left-[5%] sm:left-[9%]',
    animClass: 'animate-yalda-wander-a',
    sizeClass: 'w-11 h-11 sm:w-13 sm:h-13',
    delay: '0s',
    opacityClass: 'opacity-90',
  },
  {
    id: 'pom-2',
    positionClass: 'top-[19%] right-[7%] sm:right-[14%]',
    animClass: 'animate-yalda-wander-b',
    sizeClass: 'w-9 h-9 sm:w-11 sm:h-11',
    delay: '0.9s',
    opacityClass: 'opacity-80',
  },
  {
    id: 'pom-3',
    positionClass: 'top-[33%] left-[2%] sm:left-[18%]',
    animClass: 'animate-yalda-wander-c',
    sizeClass: 'w-10 h-10 sm:w-12 sm:h-12',
    delay: '1.5s',
    opacityClass: 'opacity-85',
  },
  {
    id: 'pom-5',
    positionClass: 'top-[57%] left-[8%] sm:left-[4%]',
    animClass: 'animate-yalda-wander-b',
    sizeClass: 'w-10 h-10 sm:w-12 sm:h-12',
    delay: '0.5s',
    opacityClass: 'opacity-80',
  },
  {
    id: 'pom-6',
    positionClass: 'top-[68%] right-[11%] sm:right-[16%]',
    animClass: 'animate-yalda-wander-c',
    sizeClass: 'w-11 h-11 sm:w-13 sm:h-13',
    delay: '1.8s',
    opacityClass: 'opacity-85',
  },
  {
    id: 'pom-7',
    positionClass: 'bottom-[15%] left-[18%] sm:left-[26%]',
    animClass: 'animate-yalda-wander-a',
    sizeClass: 'w-9 h-9 sm:w-11 sm:h-11',
    delay: '1.1s',
    opacityClass: 'opacity-75',
  },
  {
    id: 'pom-8',
    positionClass: 'bottom-[24%] right-[6%] sm:bottom-[11%] sm:right-[28%]',
    animClass: 'animate-yalda-wander-b',
    sizeClass: 'w-10 h-10 sm:w-12 sm:h-12',
    delay: '2.6s',
    opacityClass: 'opacity-85',
  },
];

const MINI_BURST_SEEDS = Array.from({ length: 14 }, (_, idx) => {
  const angle = (idx / 14) * 2 * Math.PI;
  const dist = 42 + (idx % 3) * 18;
  return {
    id: idx,
    tx: Math.round(Math.cos(angle) * dist),
    ty: Math.round(Math.sin(angle) * dist),
    rot: Math.round((idx * 47) % 360),
    color: idx % 4 === 0 ? '#fde047' : idx % 2 === 0 ? '#fb7185' : '#e11d48',
    size: idx % 4 === 0 ? 5 : 7,
  };
});

export const FloatingPomegranates: React.FC<FloatingPomegranatesProps> = ({
  onSelectPhonePomegranate,
  onSelectHafezPomegranate,
}) => {
  const [burstingId, setBurstingId] = useState<string | null>(null);

  const handleHafezClick = (item: PomegranateItem) => {
    if (burstingId === item.id) return;
    setBurstingId(item.id);

    setTimeout(() => {
      onSelectHafezPomegranate();
    }, 450);

    setTimeout(() => {
      setBurstingId((curr) => (curr === item.id ? null : curr));
    }, 1800);
  };

  return (
    <>
      {/* Floating Hafez Pomegranates */}
      <div
        className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
        aria-label="انارهای تعاملی فال حافظ شب یلدا"
      >
        {HAFEZ_POMEGRANATES.map((item, index) => {
          const isBursting = burstingId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleHafezClick(item)}
              className={`pointer-events-auto absolute ${item.positionClass} ${item.animClass} ${item.opacityClass} hover:opacity-100 cursor-pointer group focus:outline-none`}
              style={{ animationDelay: item.delay }}
              title="بترکانید و فال حافظ بگیرید 🍉"
              aria-label="دریافت فال حافظ شب یلدا"
            >
              <div className="relative flex items-center justify-center">
                {/* Burst Shockwave & Flying Ruby Seeds when Hafez pomegranate pops */}
                {isBursting && (
                  <>
                    <span className="absolute w-12 h-12 rounded-full border-2 border-rose-400 animate-yalda-shockwave pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      {MINI_BURST_SEEDS.map((s) => (
                        <span
                          key={s.id}
                          className="absolute rounded-full animate-yalda-seed-fly"
                          style={
                            {
                              width: `${s.size}px`,
                              height: `${s.size}px`,
                              backgroundColor: s.color,
                              boxShadow: `0 0 8px ${s.color}`,
                              '--tx': `${s.tx}px`,
                              '--ty': `${s.ty}px`,
                              '--rot': `${s.rot}deg`,
                              '--dur': '0.65s',
                              '--delay': '0s',
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>
                  </>
                )}

                {/* Pomegranate Body */}
                <div
                  className={`relative flex items-center justify-center transition-all duration-300 ${
                    isBursting
                      ? 'scale-150 opacity-0'
                      : 'group-hover:scale-125 group-active:scale-95 opacity-100'
                  }`}
                >
                  <span className="absolute inset-1 rounded-full blur-md transition-colors bg-rose-500/30 group-hover:bg-amber-400/50" />

                  <svg
                    viewBox="0 0 100 108"
                    className={`${item.sizeClass} relative drop-shadow-[0_6px_12px_rgba(190,18,60,0.38)]`}
                  >
                    <defs>
                      <radialGradient id={`pomGrad-${index}`} cx="36%" cy="34%" r="68%">
                        <stop offset="0%" stopColor="#fb7185" />
                        <stop offset="40%" stopColor="#e11d48" />
                        <stop offset="80%" stopColor="#9f1239" />
                        <stop offset="100%" stopColor="#4c0519" />
                      </radialGradient>
                    </defs>

                    <path
                      d="M38 25 L34 11 L44 18 L50 9 L56 18 L66 11 L62 25 Z"
                      fill="#9f1239"
                      stroke="#fda4af"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />

                    <path
                      d="M58 17 C67 11, 75 15, 74 22 C68 25, 62 22, 58 17 Z"
                      fill="#10b981"
                    />

                    <path
                      d="M50 22 C73 22, 88 39, 88 61 C88 85, 70 100, 50 100 C30 100, 12 85, 12 61 C12 39, 27 22, 50 22 Z"
                      fill={`url(#pomGrad-${index})`}
                    />

                    <ellipse
                      cx="34"
                      cy="47"
                      rx="8"
                      ry="14"
                      transform="rotate(-22 34 47)"
                      fill="white"
                      opacity="0.24"
                    />
                  </svg>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating Glowing Phone Registration Button (No Pomegranate) */}
      <div className="fixed bottom-18 right-3 sm:bottom-6 sm:right-6 z-30 pointer-events-auto">
        <div className="relative group">
          {/* Outer Luminous Pulsing Aura */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-amber-300 via-rose-400 to-yellow-300 opacity-65 blur-md animate-pulse group-hover:opacity-95 transition-opacity"
          />

          <button
            type="button"
            onClick={onSelectPhonePomegranate}
            title="ثبت شماره موبایل و دریافت تخفیف بیشتر"
            aria-label="ثبت شماره موبایل برای دریافت تخفیف بیشتر"
            className="relative overflow-hidden animate-yalda-glow-pulse flex items-center gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-500 text-rose-950 border border-amber-100/90 cursor-pointer transition-transform duration-300 group-hover:scale-105 group-active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-200"
          >
            {/* Diagonal Shimmer Sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-10 bg-white/55 blur-[2px] animate-yalda-shimmer"
            />

            <span className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-900 text-amber-200 shadow-inner shrink-0">
              <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
            </span>

            <div className="relative flex flex-col items-start text-right leading-tight">
              <span className="text-xs sm:text-sm font-black tracking-tight text-rose-950">
                تخفیف بیشتر
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-rose-900/90">
                ثبت شماره موبایل
              </span>
            </div>
          </button>
        </div>
      </div>
    </>
  );
};
