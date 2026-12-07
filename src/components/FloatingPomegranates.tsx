import React, { useState } from 'react';
import { Phone } from 'lucide-react';

interface FloatingPomegranatesProps {
  onSelectPhonePomegranate: () => void;
  onSelectHafezPomegranate: () => void;
}

interface PomegranateItem {
  id: string;
  kind: 'phone' | 'hafez';
  positionClass: string;
  animClass: string;
  sizeClass: string;
  delay: string;
  opacityClass: string;
}

const POMEGRANATE_ITEMS: PomegranateItem[] = [
  {
    id: 'pom-1',
    kind: 'hafez',
    positionClass: 'top-[13%] left-[5%] sm:left-[9%]',
    animClass: 'animate-yalda-wander-a',
    sizeClass: 'w-11 h-11 sm:w-13 sm:h-13',
    delay: '0s',
    opacityClass: 'opacity-90',
  },
  {
    id: 'pom-2',
    kind: 'hafez',
    positionClass: 'top-[19%] right-[7%] sm:right-[14%]',
    animClass: 'animate-yalda-wander-b',
    sizeClass: 'w-9 h-9 sm:w-11 sm:h-11',
    delay: '0.9s',
    opacityClass: 'opacity-80',
  },
  {
    id: 'pom-3',
    kind: 'hafez',
    positionClass: 'top-[33%] left-[2%] sm:left-[18%]',
    animClass: 'animate-yalda-wander-c',
    sizeClass: 'w-10 h-10 sm:w-12 sm:h-12',
    delay: '1.5s',
    opacityClass: 'opacity-85',
  },
  {
    id: 'pom-4',
    kind: 'phone',
    positionClass: 'top-[42%] right-[3%] sm:right-[5%]',
    animClass: 'animate-yalda-wander-a',
    sizeClass: 'w-12 h-12 sm:w-14 sm:h-14',
    delay: '2.1s',
    opacityClass: 'opacity-95',
  },
  {
    id: 'pom-5',
    kind: 'hafez',
    positionClass: 'top-[57%] left-[8%] sm:left-[4%]',
    animClass: 'animate-yalda-wander-b',
    sizeClass: 'w-10 h-10 sm:w-12 sm:h-12',
    delay: '0.5s',
    opacityClass: 'opacity-80',
  },
  {
    id: 'pom-6',
    kind: 'hafez',
    positionClass: 'top-[68%] right-[11%] sm:right-[16%]',
    animClass: 'animate-yalda-wander-c',
    sizeClass: 'w-11 h-11 sm:w-13 sm:h-13',
    delay: '1.8s',
    opacityClass: 'opacity-85',
  },
  {
    id: 'pom-7',
    kind: 'hafez',
    positionClass: 'bottom-[15%] left-[18%] sm:left-[26%]',
    animClass: 'animate-yalda-wander-a',
    sizeClass: 'w-9 h-9 sm:w-11 sm:h-11',
    delay: '1.1s',
    opacityClass: 'opacity-75',
  },
  {
    id: 'pom-8',
    kind: 'hafez',
    positionClass: 'bottom-[11%] right-[4%] sm:right-[28%]',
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

  const handleClick = (item: PomegranateItem) => {
    if (item.kind === 'phone') {
      onSelectPhonePomegranate();
      return;
    }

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
    <div
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-label="انارهای تعاملی شب یلدا"
    >
      {POMEGRANATE_ITEMS.map((item, index) => {
        const isBursting = burstingId === item.id;
        const isPhone = item.kind === 'phone';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleClick(item)}
            className={`pointer-events-auto absolute ${item.positionClass} ${item.animClass} ${item.opacityClass} hover:opacity-100 cursor-pointer group focus:outline-none`}
            style={{ animationDelay: item.delay }}
            title={
              isPhone
                ? 'ثبت شماره موبایل و دریافت تخفیف بیشتر'
                : 'بترکانید و فال حافظ بگیرید 🍉'
            }
            aria-label={
              isPhone
                ? 'ثبت شماره موبایل برای تخفیف بیشتر'
                : 'دریافت فال حافظ شب یلدا'
            }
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
                {/* Soft ruby or golden glow behind pomegranate */}
                <span
                  className={`absolute inset-1 rounded-full blur-md transition-colors ${
                    isPhone
                      ? 'bg-amber-400/50 group-hover:bg-amber-300/70'
                      : 'bg-rose-500/30 group-hover:bg-amber-400/50'
                  }`}
                />

                <svg
                  viewBox="0 0 100 108"
                  className={`${item.sizeClass} relative ${
                    isPhone
                      ? 'drop-shadow-[0_6px_14px_rgba(245,158,11,0.5)]'
                      : 'drop-shadow-[0_6px_12px_rgba(190,18,60,0.38)]'
                  }`}
                >
                  <defs>
                    <radialGradient id={`pomGrad-${index}`} cx="36%" cy="34%" r="68%">
                      <stop offset="0%" stopColor="#fb7185" />
                      <stop offset="40%" stopColor="#e11d48" />
                      <stop offset="80%" stopColor="#9f1239" />
                      <stop offset="100%" stopColor="#4c0519" />
                    </radialGradient>
                  </defs>

                  {/* Crown */}
                  <path
                    d="M38 25 L34 11 L44 18 L50 9 L56 18 L66 11 L62 25 Z"
                    fill="#9f1239"
                    stroke={isPhone ? '#fde047' : '#fda4af'}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />

                  {/* Leaf */}
                  <path
                    d="M58 17 C67 11, 75 15, 74 22 C68 25, 62 22, 58 17 Z"
                    fill="#10b981"
                  />

                  {/* Body */}
                  <path
                    d="M50 22 C73 22, 88 39, 88 61 C88 85, 70 100, 50 100 C30 100, 12 85, 12 61 C12 39, 27 22, 50 22 Z"
                    fill={`url(#pomGrad-${index})`}
                  />

                  {/* Gloss highlight */}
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

                {/* Subtle Phone Charm Badge ONLY on the 1 phone-registration pomegranate */}
                {isPhone && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-400 text-rose-950 border-2 border-white shadow-md flex items-center justify-center">
                    <Phone className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
