'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LEVEL_REQUIREMENTS } from '@/components/potion_brew/data/recipes';
import HowToPlayModal from './HowToPlayModal';
import {
  CauldronCrestIcon,
  HelpCircleIcon,
  VolumeOnIcon,
  VolumeOffIcon,
  TrophyIcon,
  SparklesIcon,
} from './Icons';

const RANK_LEVELS = [1, 2, 3, 4];

export default function MainMenu({
  onStartGame,
  stats = { highScore: 0, bestStreak: 0 },
  isMuted = false,
  onToggleMute,
}) {
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.35 }}
      className="relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-8 text-[#edf7f6]"
    >
      {/* Top-right Sound Toggle */}
      <div className="fixed top-5 right-5 z-30">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          className="flex items-center gap-2 rounded-full border border-teal-400/20 bg-[#05161c]/80 px-3.5 py-2 text-xs font-medium text-[#edf7f6] backdrop-blur-md hover:border-teal-400/45 hover:bg-[#061b22]/90 transition-all cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeOffIcon className="w-4 h-4 text-rose-400" />
              <span>Muted</span>
            </>
          ) : (
            <>
              <VolumeOnIcon className="w-4 h-4 text-teal-300" />
              <span>Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Center Arcane Card */}
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative w-full max-w-2xl rounded-3xl border border-teal-400/25 bg-[#05161c]/80 p-6 sm:p-10 text-center backdrop-blur-xl shadow-[0_30px_100px_rgba(2,10,14,0.75),inset_0_1px_0_rgba(45,212,191,0.12)]"
      >
        {/* Animated Cauldron / Alchemy Crest */}
        <motion.div
          className="mx-auto mb-4 flex w-fit items-center justify-center"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-teal-400/15 blur-2xl" />
            <CauldronCrestIcon className="relative w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_0_24px_rgba(45,212,191,0.38)]" />
          </div>
        </motion.div>

        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#e8a85a]">
          Arcane Alchemy Workshop
        </p>

        <h1 className="mt-2 text-4xl sm:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#f3c98b] via-[#edf7f6] to-teal-300 font-[family-name:var(--font-display)] drop-shadow-[0_2px_18px_rgba(45,212,191,0.28)]">
          Potion Master
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-[#94b8b8] leading-relaxed">
          Combine rare botanicals, dragon embers, and celestial crystals in exact alchemical order to rise from Apprentice to Master Potioneer.
        </p>

        {/* High Score & Best Streak Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-[#e8a85a]/30 bg-[#e8a85a]/10 px-4 py-1.5 text-xs sm:text-sm text-[#f3c98b]">
            <TrophyIcon className="w-4 h-4 text-[#e8a85a]" />
            <span className="text-[#94b8b8]">High Score:</span>
            <span className="font-bold text-[#f3c98b] tabular-nums">
              {stats.highScore.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-4 py-1.5 text-xs sm:text-sm text-teal-200">
            <SparklesIcon className="w-4 h-4 text-teal-300" />
            <span className="text-[#94b8b8]">Best Streak:</span>
            <span className="font-bold text-teal-200 tabular-nums">
              {stats.bestStreak}x
            </span>
          </div>
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <motion.button
            type="button"
            onClick={onStartGame}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 px-8 py-3.5 text-base font-bold text-[#031014] shadow-[0_10px_30px_rgba(45,212,191,0.32)] hover:from-teal-300 hover:to-cyan-300 transition-all cursor-pointer"
          >
            Enter the Workshop
          </motion.button>

          <motion.button
            type="button"
            onClick={() => setShowHowToPlay(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-teal-400/25 bg-[#061b22]/70 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#edf7f6] hover:border-[#e8a85a]/50 hover:bg-[#061b22] transition-all cursor-pointer"
          >
            <HelpCircleIcon className="w-4 h-4 text-[#e8a85a]" />
            <span>How to Brew</span>
          </motion.button>
        </div>

        {/* 4-Rank Progression Strip */}
        <div className="mt-8 border-t border-teal-400/15 pt-5">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#94b8b8]">
            Alchemical Rank Progression
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {RANK_LEVELS.map((lvl, idx) => {
              const info = LEVEL_REQUIREMENTS[lvl];
              return (
                <div
                  key={lvl}
                  className="relative flex flex-col items-center rounded-xl border border-teal-400/15 bg-[#031014]/55 px-2.5 py-2.5 text-center"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#e8a85a]">
                    Rank {lvl}
                  </span>
                  <span className="mt-0.5 text-xs font-semibold text-[#edf7f6] leading-tight">
                    {info.title}
                  </span>
                  <span className="mt-1 text-[10px] text-[#94b8b8] tabular-nums">
                    {info.target.toLocaleString()} pts
                  </span>
                  {idx < RANK_LEVELS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-teal-400/55 text-xs"
                    >
                      →
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      <HowToPlayModal isOpen={showHowToPlay} onClose={() => setShowHowToPlay(false)} />
    </motion.div>
  );
}
