import React from 'react';
import { toPersianDigits } from '../data/tierData';
import { ShieldCheck, Globe, Instagram } from 'lucide-react';

interface FooterProps {
  themeMode: 'light' | 'dark';
}

export const Footer: React.FC<FooterProps> = ({ themeMode }) => {
  const isLight = themeMode === 'light';

  return (
    <footer
      className={`py-6 sm:py-8 px-4 sm:px-6 border-t transition-colors mt-auto ${
        isLight
          ? 'bg-[#FAF8F5] border-rose-100 text-stone-600'
          : 'bg-[#120609] border-rose-950 text-neutral-400'
      }`}
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-center sm:text-right">
        {/* Brand & Links */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className={`w-4 h-4 ${isLight ? 'text-rose-700' : 'text-rose-400'}`} />
            <span className={`font-black ${isLight ? 'text-stone-900' : 'text-white'}`}>
              فروشگاه پوشاک لی لی کیدز
            </span>
          </div>

          <span className="text-neutral-400">·</span>

          <a
            href="https://lilikids.store"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1 font-bold transition-colors ${
              isLight ? 'text-rose-700 hover:text-rose-900' : 'text-rose-400 hover:text-rose-300'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>lilikids.store</span>
          </a>

          <span className="text-neutral-400">·</span>

          <a
            href="https://www.instagram.com/lili.kids"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1 font-bold transition-colors ${
              isLight ? 'text-rose-700 hover:text-rose-900' : 'text-rose-400 hover:text-rose-300'
            }`}
          >
            <Instagram className="w-3.5 h-3.5" />
            <span>اینستاگرام</span>
          </a>
        </div>

        {/* Event / Year Info */}
        <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-neutral-400">
          <span>جشنواره شب یلدا</span>
          <span className="text-rose-500 font-bold">🍉</span>
          <span>·</span>
          <span>سال {toPersianDigits(1405)}</span>
        </div>
      </div>
    </footer>
  );
};
