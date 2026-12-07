import React, { useEffect } from 'react';
import { X, Sparkles, BookOpen } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { HafezFortune } from '../data/hafezData';

interface YaldaHafezModalProps {
  fortune: HafezFortune | null;
  onClose: () => void;
  themeMode: 'light' | 'dark';
}

export const YaldaHafezModal: React.FC<YaldaHafezModalProps> = ({
  fortune,
  onClose,
  themeMode,
}) => {
  const isLight = themeMode === 'light';

  useEffect(() => {
    if (!fortune) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fortune, onClose]);

  return (
    <AnimatePresence>
      {fortune && (
        <motion.div
          key="hafez-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="yalda-hafez-title"
        >
          <motion.div
            key={fortune.id}
            initial={{ opacity: 0, scale: 0.84, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 18 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-lg rounded-3xl border overflow-hidden shadow-2xl ${
              isLight
                ? 'bg-[#FAF8F5] border-rose-200 text-stone-900'
                : 'bg-[#17070c] border-rose-900/70 text-white'
            }`}
          >
            {/* Top Yalda Hafez Header */}
            <div className="relative bg-gradient-to-br from-rose-950 via-[#5a0d22] to-rose-900 p-5 sm:p-6 text-white text-center overflow-hidden">
              <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 bg-amber-400/15 rounded-full blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 bg-rose-400/20 rounded-full blur-2xl" />

              <button
                type="button"
                onClick={onClose}
                className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="بستن فال"
                title="بستن"
              >
                <X className="w-4 h-4" />
              </button>

              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.3 }}
                className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-300/15 border border-amber-300/30 text-amber-200 text-[11px] font-bold mb-2"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                <span>فال حافظ شب یلدا ۱۴۰۵ 🍉</span>
              </motion.div>

              <motion.h2
                id="yalda-hafez-title"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3 }}
                className="text-lg sm:text-xl font-black tracking-tight"
              >
                {fortune.title}
              </motion.h2>
            </div>

            {/* Poem & Interpretation */}
            <div className="p-5 sm:p-6 space-y-4">
              {/* Classic Couplets */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.35 }}
                className={`p-4 sm:p-5 rounded-2xl border space-y-3 text-center ${
                  isLight
                    ? 'bg-white border-rose-100 shadow-2xs'
                    : 'bg-[#220a11] border-rose-900/60'
                }`}
              >
                {fortune.verses.map(([hemistich1, hemistich2], idx) => (
                  <div key={idx} className="space-y-1">
                    <p
                      className={`text-sm sm:text-base font-bold leading-relaxed ${
                        isLight ? 'text-rose-950' : 'text-amber-100'
                      }`}
                    >
                      {hemistich1}
                    </p>
                    <p
                      className={`text-sm sm:text-base font-bold leading-relaxed ${
                        isLight ? 'text-rose-800' : 'text-rose-200'
                      }`}
                    >
                      {hemistich2}
                    </p>
                    {idx < fortune.verses.length - 1 && (
                      <div className="pt-2 flex justify-center">
                        <span className="w-12 h-px bg-rose-300/40" />
                      </div>
                    )}
                  </div>
                ))}
              </motion.div>

              {/* Interpretation */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.32, duration: 0.35 }}
                className={`p-4 rounded-2xl border ${
                  isLight
                    ? 'bg-rose-50/70 border-rose-200/70 text-stone-800'
                    : 'bg-rose-950/40 border-rose-900/50 text-rose-100/90'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-black text-rose-700 dark:text-amber-300 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>تعبیر فال شما:</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed">{fortune.interpretation}</p>
              </motion.div>

              {/* Single Close Action */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.38, duration: 0.3 }}
                className="pt-1"
              >
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs sm:text-sm font-black transition-colors shadow-md cursor-pointer"
                >
                  فال مجدد
                </button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
