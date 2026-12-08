'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, SparklesIcon, BookOpenIcon } from './Icons';

const BREWING_STEPS = [
  {
    step: '01',
    title: 'Drag or Click Ingredients',
    description:
      'Pick ingredients from the shelves by dragging them into the glowing cauldron, or simply click an ingredient to toss it in.',
  },
  {
    step: '02',
    title: 'Follow the Exact Order',
    description:
      'Watch the Active Potion Order at the top of the screen. Add each ingredient in sequence from left to right.',
  },
  {
    step: '03',
    title: 'Build Combo Streaks',
    description:
      'Brewing consecutive potions without mistakes builds your streak multiplier and accelerates your rank progression.',
  },
];

const SHORTCUTS = [
  { key: 'Z', label: 'Undo last ingredient' },
  { key: 'R', label: 'Clear cauldron' },
  { key: 'H', label: 'Highlight next ingredient hint' },
  { key: 'G', label: 'Toggle Grimoire recipe drawer' },
  { key: 'P', label: 'Pause / Resume game' },
  { key: 'Esc', label: 'Close modal or pause' },
];

export default function HowToPlayModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#031014]/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="how-to-brew-title"
            className="relative w-full max-w-xl rounded-2xl border border-teal-400/25 bg-[#05161c]/95 p-6 sm:p-7 text-[#edf7f6] shadow-[0_24px_80px_rgba(2,10,14,0.8)]"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-teal-400/15 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 border border-teal-400/30 text-teal-300">
                  <BookOpenIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="how-to-brew-title"
                    className="text-xl sm:text-2xl font-bold text-[#f3c98b] font-[family-name:var(--font-display)]"
                  >
                    How to Brew
                  </h2>
                  <p className="text-xs sm:text-sm text-[#94b8b8]">
                    Master the Arcane Alchemy Workshop
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close How to Brew modal"
                className="rounded-lg p-2 text-[#94b8b8] hover:bg-teal-400/10 hover:text-[#edf7f6] transition-colors cursor-pointer"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {BREWING_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex gap-3.5 rounded-xl border border-teal-400/15 bg-[#061b22]/60 p-3.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 border border-teal-400/35 text-xs font-bold text-teal-200">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#f3c98b]">{item.title}</h3>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#94b8b8] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-teal-400/20 bg-[#031014]/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#e8a85a] mb-3">
                <SparklesIcon className="w-3.5 h-3.5" />
                <span>Keyboard Shortcuts</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SHORTCUTS.map((s) => (
                  <div key={s.key} className="flex items-center gap-2.5 text-xs sm:text-sm">
                    <kbd className="inline-flex min-w-[2.25rem] items-center justify-center rounded-md border border-teal-400/30 bg-[#061b22] px-2 py-0.5 font-mono text-xs font-semibold text-teal-200 shadow-inner">
                      {s.key}
                    </kbd>
                    <span className="text-[#94b8b8]">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#031014] shadow-lg shadow-teal-500/20 hover:from-teal-300 hover:to-cyan-300 transition-all cursor-pointer"
              >
                Got It, Let&apos;s Brew
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
