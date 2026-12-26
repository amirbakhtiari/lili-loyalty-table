import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Zap } from 'lucide-react';

interface YaldaSplashProps {
  onComplete: () => void;
}

export const YaldaSplash: React.FC<YaldaSplashProps> = ({ onComplete }) => {
  const [fading, setFading] = useState(false);
  const completedRef = useRef(false);

  const handleEnter = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setFading(true);
    setTimeout(() => {
      onComplete();
    }, 450);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      handleEnter();
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      onClick={handleEnter}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-all duration-500 select-none cursor-pointer px-4 ${
        fading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      } bg-gradient-to-b from-[#060807] via-[#0f1311] to-[#080a09] text-zinc-100`}
      style={{ touchAction: 'manipulation' }}
      role="status"
      aria-label="خوش آمدید به فروشگاه پوشاک لی لی کیدز"
    >
      {/* Subtle Gray-Black-Green Ambient Lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[480px] h-[320px] sm:h-[480px] bg-emerald-500/15 rounded-full blur-[130px]" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-zinc-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-700/10 rounded-full blur-3xl" />
      </div>

      {/* Central Brand Identity */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md space-y-5">
        {/* Emblem with Electric Green Ring */}
        <div className="relative p-[2px] rounded-3xl overflow-hidden animate-lili-electric-glow">
          <div
            aria-hidden="true"
            className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,transparent_0deg,#10b981_60deg,#86efac_90deg,transparent_140deg,transparent_180deg,#10b981_240deg,#4ade80_270deg,transparent_320deg)] animate-lili-electric-spin"
          />
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] bg-[#0e1210] border border-zinc-800/80 flex items-center justify-center shadow-2xl">
            <ShoppingBag className="w-9 h-9 sm:w-11 sm:h-11 text-emerald-400" />
            <Zap className="w-4 h-4 text-emerald-300 absolute top-2.5 right-2.5 animate-lili-electric-flicker" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-snug">
            فروشگاه پوشاک{' '}
            <span className="text-emerald-400">لی لی کیدز</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 font-medium">
            پوشاک کودک و نوجوان · خوش آمدید
          </p>
        </div>

        {/* Sleek Emerald Progress Bar */}
        <div className="w-44 sm:w-52 h-1 rounded-full bg-zinc-800 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-l from-emerald-400 via-emerald-500 to-green-300 rounded-full animate-lili-splash-bar" />
        </div>
      </div>
    </div>
  );
};
