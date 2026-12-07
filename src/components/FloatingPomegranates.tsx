import React from 'react';

interface FloatingPomegranatesProps {
  onSelectPomegranate: () => void;
}

interface PomegranateItem {
  id: string;
  positionClass: string;
  animClass: string;
  sizeClass: string;
  delay: string;
  opacityClass: string;
}

const POMEGRANATE_ITEMS: PomegranateItem[] = [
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
    id: 'pom-4',
    positionClass: 'top-[42%] right-[3%] sm:right-[5%]',
    animClass: 'animate-yalda-wander-a',
    sizeClass: 'w-12 h-12 sm:w-14 sm:h-14',
    delay: '2.1s',
    opacityClass: 'opacity-90',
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
    positionClass: 'bottom-[11%] right-[4%] sm:right-[28%]',
    animClass: 'animate-yalda-wander-b',
    sizeClass: 'w-10 h-10 sm:w-12 sm:h-12',
    delay: '2.6s',
    opacityClass: 'opacity-85',
  },
];

export const FloatingPomegranates: React.FC<FloatingPomegranatesProps> = ({
  onSelectPomegranate,
}) => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-label="انارهای تعاملی شب یلدا"
    >
      {POMEGRANATE_ITEMS.map((item, index) => (
        <button
          key={item.id}
          type="button"
          onClick={onSelectPomegranate}
          className={`pointer-events-auto absolute ${item.positionClass} ${item.animClass} ${item.opacityClass} hover:opacity-100 cursor-pointer group focus:outline-none`}
          style={{ animationDelay: item.delay }}
          title="کلیک کنید و از تخفیف بیشتر شب یلدا بهره‌مند شوید"
          aria-label="دریافت تخفیف بیشتر با ثبت شماره موبایل"
        >
          <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-125 group-active:scale-95">
            {/* Soft ruby glow behind pomegranate */}
            <span className="absolute inset-1 rounded-full bg-rose-500/30 blur-md group-hover:bg-amber-400/50 transition-colors" />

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

              {/* Crown */}
              <path
                d="M38 25 L34 11 L44 18 L50 9 L56 18 L66 11 L62 25 Z"
                fill="#9f1239"
                stroke="#fda4af"
                strokeWidth="1.2"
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
          </div>
        </button>
      ))}
    </div>
  );
};
