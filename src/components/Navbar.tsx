import React from 'react';
import { Sun, Moon, BarChart3 } from 'lucide-react';

interface NavbarProps {
  themeMode: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  themeMode,
  onToggleTheme,
  onOpenAdmin,
}) => {
  const isLight = themeMode === 'light';

  return (
    <header
      className={`sticky top-0 z-40 transition-all border-b ${
        isLight
          ? 'bg-zinc-100/90 backdrop-blur-md border-zinc-200 text-zinc-900 shadow-2xs'
          : 'bg-[#0b0e0d]/90 backdrop-blur-md border-zinc-800/90 text-zinc-100 shadow-md'
      }`}
    >
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Brand Wordmark: فروشگاه پوشاک لی لی کیدز */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-black text-xs sm:text-sm tracking-wider shrink-0 transition-colors border ${
              isLight
                ? 'bg-zinc-900 text-emerald-400 border-zinc-800'
                : 'bg-[#131916] text-emerald-400 border-emerald-500/40 shadow-[0_0_14px_rgba(16,185,129,0.2)]'
            }`}
          >
            LK
          </div>
          <span className="text-sm sm:text-lg font-black tracking-tight truncate">
            فروشگاه پوشاک لی لی کیدز
          </span>
        </div>

        {/* Action Controls: Admin Analytics + Theme Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
              isLight
                ? 'bg-white hover:bg-zinc-200/70 text-zinc-600 border-zinc-200'
                : 'bg-[#131715] hover:bg-zinc-800 text-zinc-400 hover:text-emerald-400 border-zinc-800'
            }`}
            title="پنل آمار مدیر"
            aria-label="پنل آمار مدیر"
          >
            <BarChart3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className={`px-2.5 py-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border whitespace-nowrap ${
              isLight
                ? 'bg-white hover:bg-zinc-200/70 text-zinc-800 border-zinc-200'
                : 'bg-[#131715] hover:bg-zinc-800 text-zinc-200 border-zinc-800'
            }`}
            title="تغییر تم"
            aria-label="تغییر تم"
          >
            {isLight ? (
              <>
                <Moon className="w-3.5 h-3.5 text-zinc-700" />
                <span className="hidden sm:inline">تم تیره</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">تم روشن</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
