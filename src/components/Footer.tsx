import React from 'react';
import { ShieldCheck, Globe, Instagram, Zap } from 'lucide-react';

interface FooterProps {
  themeMode: 'light' | 'dark';
  onOpenClubModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ themeMode, onOpenClubModal }) => {
  const isLight = themeMode === 'light';

  return (
    <footer
      className={`py-6 sm:py-8 px-4 sm:px-6 border-t transition-colors mt-auto ${
        isLight
          ? 'bg-zinc-100 border-zinc-200 text-zinc-600'
          : 'bg-[#0b0e0d] border-zinc-800/90 text-zinc-400'
      }`}
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-center sm:text-right">
        {/* Brand & Links */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <ShieldCheck
              className={`w-4 h-4 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}
            />
            <span className={`font-black ${isLight ? 'text-zinc-900' : 'text-white'}`}>
              فروشگاه پوشاک لی لی کیدز
            </span>
          </div>

          <span className="text-zinc-500">·</span>

          <button
            type="button"
            onClick={onOpenClubModal}
            className={`flex items-center gap-1 font-bold transition-colors cursor-pointer ${
              isLight
                ? 'text-emerald-700 hover:text-emerald-900'
                : 'text-emerald-400 hover:text-emerald-300'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>باشگاه مشتریان (به زودی)</span>
          </button>

          <span className="text-zinc-500">·</span>

          <a
            href="https://lilikids.store"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1 font-bold transition-colors ${
              isLight
                ? 'text-zinc-700 hover:text-emerald-700'
                : 'text-zinc-300 hover:text-emerald-400'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>lilikids.store</span>
          </a>

          <span className="text-zinc-500">·</span>

          <a
            href="https://www.instagram.com/lili.kids"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1 font-bold transition-colors ${
              isLight
                ? 'text-zinc-700 hover:text-emerald-700'
                : 'text-zinc-300 hover:text-emerald-400'
            }`}
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>اینستاگرام</span>
          </a>
        </div>

        {/* Store Subtitle */}
        <div className="text-[11px] font-medium text-zinc-500">
          پوشاک کودک و نوجوان · لی‌لی کیدز
        </div>
      </div>
    </footer>
  );
};
