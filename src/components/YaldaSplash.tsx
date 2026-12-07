import React, { useState, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';

interface YaldaSplashProps {
  onComplete: () => void;
}

interface RubySeed {
  id: number;
  tx: number;
  ty: number;
  rot: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  isSeed: boolean;
}

export const YaldaSplash: React.FC<YaldaSplashProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'idle' | 'cracking' | 'bursting' | 'fading'>('idle');
  const [seeds, setSeeds] = useState<RubySeed[]>([]);
  const triggeredRef = useRef(false);

  useEffect(() => {
    const seedColors = ['#E11D48', '#BE123C', '#FB7185', '#9F1239', '#F59E0B', '#FDE047', '#F43F5E'];
    const generated: RubySeed[] = [];

    for (let i = 0; i < 46; i++) {
      const angle = (i / 46) * 2 * Math.PI + (Math.random() - 0.5) * 0.3;
      const distance = 110 + Math.random() * 230;
      const tx = Math.round(Math.cos(angle) * distance);
      const ty = Math.round(Math.sin(angle) * distance);
      const rot = Math.round(Math.random() * 360 - 180);
      const isSeed = i % 3 !== 0;
      const size = isSeed ? 9 + Math.random() * 7 : 5 + Math.random() * 6;
      const color = isSeed
        ? seedColors[Math.floor(Math.random() * 4)]
        : seedColors[4 + Math.floor(Math.random() * 3)];

      generated.push({
        id: i,
        tx,
        ty,
        rot,
        size,
        color,
        duration: 0.75 + Math.random() * 0.45,
        delay: Math.random() * 0.1,
        isSeed,
      });
    }

    setSeeds(generated);
  }, []);

  const startSequence = () => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;

    setStage('cracking');

    setTimeout(() => {
      setStage('bursting');

      setTimeout(() => {
        setStage('fading');

        setTimeout(() => {
          onComplete();
        }, 550);
      }, 850);
    }, 800);
  };

  useEffect(() => {
    const autoTimer = setTimeout(() => {
      startSequence();
    }, 1050);

    return () => clearTimeout(autoTimer);
  }, []);

  return (
    <div
      onClick={startSequence}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-all duration-700 select-none cursor-pointer px-4 ${
        stage === 'fading'
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      } bg-gradient-to-b from-[#160509] via-[#1f070e] to-[#0f0407] text-white`}
      style={{ touchAction: 'manipulation' }}
    >
      {/* Yalda Velvet Night Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[540px] h-[340px] sm:h-[540px] bg-rose-600/20 rounded-full blur-[130px]" />
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-600/10 rounded-full blur-3xl" />
      </div>

      {/* Beautiful Welcome Text Above the Pomegranate */}
      <div
        className={`relative z-10 text-center max-w-md mb-6 sm:mb-8 transition-all duration-500 ${
          stage === 'bursting' || stage === 'fading' ? 'opacity-90 -translate-y-1' : 'opacity-100'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-rose-200 text-xs font-bold mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>جشنواره شب یلدا ۱۴۰۵</span>
          <span>🍉</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-snug">
          به فروشگاه <span className="text-rose-400">لی‌لی کیدز</span> خوش آمدید
        </h1>

        <p className="text-xs sm:text-sm text-rose-100/80 mt-2 leading-relaxed">
          بلندترین شب سال در کنار شما مبارک؛
          <br className="sm:hidden" />
          <span className="text-amber-300 font-semibold"> در حال ورود به صفحه اصلی فروشگاه...</span>
        </p>
      </div>

      {/* Center Interactive / Animated Pomegranate (انار شب یلدا) */}
      <div className="relative flex items-center justify-center my-2 w-48 h-48 sm:w-56 sm:h-56">
        {/* Shockwave Rings on Explosion */}
        {(stage === 'bursting' || stage === 'fading') && (
          <>
            <div className="absolute w-32 h-32 rounded-full border-2 border-rose-400 animate-yalda-shockwave pointer-events-none" />
            <div
              className="absolute w-28 h-28 rounded-full border border-amber-300 animate-yalda-shockwave pointer-events-none"
              style={{ animationDelay: '0.12s' }}
            />
          </>
        )}

        {/* Ruby Pomegranate Seeds & Gold Sparks Flying Out */}
        {(stage === 'bursting' || stage === 'fading') && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {seeds.map((s) => (
              <span
                key={s.id}
                className={`absolute animate-yalda-seed-fly ${
                  s.isSeed ? 'rounded-[55%_45%_60%_40%]' : 'rounded-full'
                }`}
                style={
                  {
                    width: `${s.size}px`,
                    height: `${s.isSeed ? s.size * 1.25 : s.size}px`,
                    backgroundColor: s.color,
                    boxShadow: `0 0 12px ${s.color}`,
                    '--tx': `${s.tx}px`,
                    '--ty': `${s.ty}px`,
                    '--rot': `${s.rot}deg`,
                    '--dur': `${s.duration}s`,
                    '--delay': `${s.delay}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Glowing Aura Behind the Pomegranate */}
        <div
          className={`absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full transition-all duration-500 pointer-events-none ${
            stage === 'cracking'
              ? 'bg-rose-500/50 blur-2xl scale-125'
              : stage === 'bursting' || stage === 'fading'
              ? 'bg-amber-400/60 blur-3xl scale-150 opacity-0'
              : 'bg-rose-700/35 blur-2xl scale-100'
          }`}
        />

        {/* The SVG Pomegranate */}
        <div
          className={`relative z-10 transition-all duration-300 ${
            stage === 'idle'
              ? 'animate-yalda-float scale-100 opacity-100'
              : stage === 'cracking'
              ? 'animate-yalda-tremble opacity-100'
              : 'scale-150 opacity-0'
          }`}
        >
          <svg
            viewBox="0 0 200 210"
            className="w-40 h-40 sm:w-48 sm:h-48 drop-shadow-[0_14px_30px_rgba(225,29,72,0.45)]"
            aria-label="انار شب یلدا"
          >
            <defs>
              <radialGradient id="pomegranateBody" cx="38%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="35%" stopColor="#e11d48" />
                <stop offset="75%" stopColor="#9f1239" />
                <stop offset="100%" stopColor="#4c0519" />
              </radialGradient>
              <linearGradient id="pomegranateCrown" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#be123c" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
              <linearGradient id="crackGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="50%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#fef08a" />
              </linearGradient>
            </defs>

            {/* Pomegranate Crown (تاج انار) */}
            <path
              d="M78 46 L72 22 L88 34 L100 18 L112 34 L128 22 L122 46 Z"
              fill="url(#pomegranateCrown)"
              stroke="#fda4af"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Main Round Body */}
            <path
              d="M100 42 C142 42, 172 74, 172 116 C172 162, 138 192, 100 192 C62 192, 28 162, 28 116 C28 74, 58 42, 100 42 Z"
              fill="url(#pomegranateBody)"
            />

            {/* Glossy Highlight */}
            <ellipse
              cx="68"
              cy="88"
              rx="16"
              ry="28"
              transform="rotate(-22 68 88)"
              fill="white"
              opacity="0.18"
            />
            <circle cx="56" cy="116" r="5" fill="white" opacity="0.22" />

            {/* Subtle Botanical Leaf on Crown */}
            <path
              d="M116 32 C132 22, 146 28, 144 40 C134 44, 122 40, 116 32 Z"
              fill="#10b981"
              opacity="0.9"
            />

            {/* Cracking Fracture Lines (Visible when cracking!) */}
            {stage === 'cracking' && (
              <g stroke="url(#crackGlow)" strokeLinecap="round" strokeLinejoin="round" fill="none">
                <path
                  d="M100 48 L92 78 L108 98 L94 128 L106 154 L98 184"
                  strokeWidth="4"
                />
                <path d="M92 78 L66 94 L52 88" strokeWidth="2.8" />
                <path d="M108 98 L138 112 L154 104" strokeWidth="2.8" />
                <path d="M94 128 L64 142 L48 156" strokeWidth="2.5" />
                <path d="M106 154 L132 166" strokeWidth="2.5" />
                {/* Glowing Ruby Seeds Peeking Through the Crack */}
                <circle cx="96" cy="96" r="4" fill="#fde047" />
                <circle cx="103" cy="116" r="4.5" fill="#fb7185" />
                <circle cx="98" cy="138" r="4" fill="#fde047" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Subtle Loading Dots */}
      <div className="relative z-10 mt-4 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
        <span
          className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse"
          style={{ animationDelay: '0.2s' }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"
          style={{ animationDelay: '0.4s' }}
        />
      </div>
    </div>
  );
};
