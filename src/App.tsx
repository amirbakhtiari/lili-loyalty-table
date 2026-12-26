import React, { useState, useEffect } from 'react';
import { Phone, Sparkles } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { StoreLinksSection } from './components/StoreLinksSection';
import { StoreBranchesSection } from './components/StoreBranchesSection';
import { Footer } from './components/Footer';
import { YaldaSplash } from './components/YaldaSplash';
import { YaldaDiscountPhoneModal } from './components/YaldaDiscountPhoneModal';
import { ClubBenefitsModal } from './components/ClubBenefitsModal';
import { AdminAnalyticsModal } from './components/AdminAnalyticsModal';
import { trackAppVisitOnce } from './services/visitTracker';

export default function App() {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('dark');
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState<boolean>(false);
  const [isClubModalOpen, setIsClubModalOpen] = useState<boolean>(false);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.hash === '#admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1'
    );
  });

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

  const isLight = themeMode === 'light';

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 relative ${
        isLight
          ? 'bg-zinc-100 text-zinc-900 selection:bg-emerald-700 selection:text-white'
          : 'bg-[#090b0a] text-zinc-100 selection:bg-emerald-600 selection:text-white'
      }`}
    >
      {/* Initial Store Splash: فروشگاه پوشاک لی لی کیدز */}
      {showSplash && (
        <YaldaSplash onComplete={() => setShowSplash(false)} />
      )}

      {/* Floating Glowing Phone Registration Button (Without Pomegranate) */}
      {!showSplash && (
        <div className="fixed bottom-5 right-3 sm:bottom-6 sm:right-6 z-30 pointer-events-auto">
          <div className="relative group">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-green-300 to-emerald-500 opacity-60 blur-md animate-pulse group-hover:opacity-95 transition-opacity"
            />
            <button
              type="button"
              onClick={() => setIsPhoneModalOpen(true)}
              title="ثبت شماره موبایل و دریافت تخفیف بیشتر"
              aria-label="ثبت شماره موبایل برای دریافت تخفیف بیشتر"
              className="relative overflow-hidden animate-lili-electric-float flex items-center gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600 text-zinc-950 border border-emerald-200/80 cursor-pointer transition-transform duration-300 group-hover:scale-105 group-active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-300"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-10 bg-white/45 blur-[2px] animate-lili-shimmer"
              />
              <span className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-zinc-950 text-emerald-400 shadow-inner shrink-0">
                <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                <Sparkles className="w-2.5 h-2.5 text-emerald-300 absolute -top-1 -right-1 animate-pulse" />
              </span>
              <div className="relative flex flex-col items-start text-right leading-tight">
                <span className="text-xs sm:text-sm font-black tracking-tight text-zinc-950">
                  تخفیف بیشتر
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-zinc-900/90">
                  ثبت شماره موبایل
                </span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Customer Club Benefits Modal (Green, Silver, Gold Tiers) */}
      <ClubBenefitsModal
        isOpen={isClubModalOpen}
        onClose={() => setIsClubModalOpen(false)}
        themeMode={themeMode}
      />

      {/* Extra Discount Phone Number Modal */}
      <YaldaDiscountPhoneModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        themeMode={themeMode}
      />

      {/* Store Owner Analytics & Phone Leads Modal */}
      <AdminAnalyticsModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        themeMode={themeMode}
      />

      {/* Subtle Emerald & Slate Ambient Glow */}
      <div
        className={`pointer-events-none absolute top-0 inset-x-0 h-[420px] opacity-40 blur-3xl transition-opacity duration-500 ${
          isLight
            ? 'bg-gradient-to-b from-emerald-200/40 via-zinc-200/20 to-transparent'
            : 'bg-gradient-to-b from-emerald-950/35 via-zinc-900/20 to-transparent'
        }`}
      />

      {/* Header */}
      <Navbar
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1 relative z-10 space-y-2 sm:space-y-4 pb-20 sm:pb-8">
        {/* Electric Customer Club (club.mylilikids.ir), Website & Instagram */}
        <StoreLinksSection
          themeMode={themeMode}
          onOpenClubModal={() => setIsClubModalOpen(true)}
        />

        {/* 3 Store Branch Addresses */}
        <StoreBranchesSection themeMode={themeMode} />
      </main>

      {/* Footer */}
      <Footer
        themeMode={themeMode}
        onOpenClubModal={() => setIsClubModalOpen(true)}
      />
    </div>
  );
}
