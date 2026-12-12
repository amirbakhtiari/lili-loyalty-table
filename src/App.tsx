import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { YaldaHeroBanner } from './components/YaldaHeroBanner';
import { ExactDiscountTable } from './components/ExactDiscountTable';
import { StoreBranchesSection } from './components/StoreBranchesSection';
import { Footer } from './components/Footer';
import { YaldaSplash } from './components/YaldaSplash';
import { FloatingPomegranates } from './components/FloatingPomegranates';
import { YaldaDiscountPhoneModal } from './components/YaldaDiscountPhoneModal';
import { YaldaStringLights } from './components/YaldaStringLights';
import { YaldaHafezModal } from './components/YaldaHafezModal';
import { AdminAnalyticsModal } from './components/AdminAnalyticsModal';
import { HAFEZ_FORTUNES, type HafezFortune } from './data/hafezData';
import { trackAppVisitOnce } from './services/visitTracker';

function buildShuffledDeck(excludeId?: number): number[] {
  const indices = HAFEZ_FORTUNES.map((_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  if (excludeId !== undefined && indices.length > 1 && HAFEZ_FORTUNES[indices[0]].id === excludeId) {
    const last = indices.length - 1;
    [indices[0], indices[last]] = [indices[last], indices[0]];
  }
  return indices;
}

export default function App() {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('dark');
  // Only shown once at the start of app launch
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hash === '#admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1'
    );
  });
  const [activeFortune, setActiveFortune] = useState<HafezFortune | null>(null);
  const fortuneDeckRef = useRef<number[]>(buildShuffledDeck());

  useEffect(() => {
    void trackAppVisitOnce().catch(() => {
      // Do not disrupt visitor experience if telemetry fails
    });
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setIsAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const drawRandomFortune = useCallback(() => {
    setActiveFortune((prev) => {
      if (fortuneDeckRef.current.length === 0) {
        fortuneDeckRef.current = buildShuffledDeck(prev?.id);
      }
      const nextIdx = fortuneDeckRef.current.shift() ?? 0;
      return HAFEZ_FORTUNES[nextIdx] ?? HAFEZ_FORTUNES[0];
    });
  }, []);

  const isLight = themeMode === 'light';

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 relative pb-14 sm:pb-0 ${
        isLight
          ? 'bg-[#FAF8F5] text-stone-900 selection:bg-rose-900 selection:text-white'
          : 'bg-[#100508] text-neutral-100 selection:bg-rose-600 selection:text-white'
      }`}
    >
      {/* Initial App Launch Splash: Cracking & Bursting Pomegranate */}
      {showSplash && (
        <YaldaSplash onComplete={() => setShowSplash(false)} />
      )}

      {/* Subtle Top Fairy String Lights & Floating Pomegranates after splash */}
      {!showSplash && (
        <>
          <YaldaStringLights themeMode={themeMode} />
          <FloatingPomegranates
            onSelectPhonePomegranate={() => setIsPhoneModalOpen(true)}
            onSelectHafezPomegranate={drawRandomFortune}
          />
        </>
      )}

      {/* Extra Discount Phone Number Modal */}
      <YaldaDiscountPhoneModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        themeMode={themeMode}
      />

      {/* Random Hafez Fortune Modal */}
      <YaldaHafezModal
        fortune={activeFortune}
        onClose={() => setActiveFortune(null)}
        themeMode={themeMode}
      />

      {/* Store Owner Analytics & Phone Leads Modal */}
      <AdminAnalyticsModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        themeMode={themeMode}
      />

      {/* Warm Yalda Night Ambient Glow */}
      <div
        className={`pointer-events-none absolute top-0 inset-x-0 h-[460px] opacity-35 blur-3xl transition-opacity duration-500 ${
          isLight
            ? 'bg-gradient-to-b from-rose-200/50 via-amber-100/20 to-transparent'
            : 'bg-gradient-to-b from-rose-900/35 via-emerald-950/15 to-transparent'
        }`}
      />

      {/* Header */}
      <Navbar
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1 relative z-10 space-y-2 sm:space-y-4">
        {/* Yalda Night Warm Festive Banner */}
        <YaldaHeroBanner themeMode={themeMode} />

        {/* Exact Table with Mobile-First Adaptive Cards + Desktop Table */}
        <ExactDiscountTable themeMode={themeMode} />

        {/* 3 Store Branch Addresses */}
        <StoreBranchesSection themeMode={themeMode} />
      </main>

      {/* Footer */}
      <Footer themeMode={themeMode} />

      {/* Mobile Sticky Quick Banner */}
      <aside
        aria-label="نوار جشنواره شب یلدا موبایل"
        className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-rose-900 text-white px-4 py-2.5 shadow-xl border-t border-rose-500/30 flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-base">🍉</span>
          <div className="flex flex-col">
            <span className="text-xs font-black tracking-tight leading-tight">
              فروشگاه پوشاک لی لی کیدز
            </span>
            <span className="text-[10px] text-rose-200 font-medium">
              جشنواره شب یلدا ۱۴۰۵
            </span>
          </div>
        </div>

        <div className="bg-amber-300 text-rose-950 px-3 py-1 rounded-lg text-[11px] font-black shadow-xs">
          <span>تا ۵۰٪ تخفیف</span>
        </div>
      </aside>
    </div>
  );
}
