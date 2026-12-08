'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LEVEL_REQUIREMENTS, INGREDIENTS } from '@/components/potion_brew/data/recipes';
import GrimoireDrawer from '@/components/potion_brew/ui/GrimoireDrawer';
import GameModals from '@/components/potion_brew/ui/GameModals';
import {
  BookOpenIcon,
  CheckIcon,
  LogOutIcon,
  PauseIcon,
  RotateCcwIcon,
  SparklesIcon,
  UndoIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from '@/components/potion_brew/ui/Icons';

export default function GameUI({ gameState, setGameState, actionsRef }) {
  const [isGrimoireOpen, setIsGrimoireOpen] = useState(false);
  const [visibleToast, setVisibleToast] = useState(null);

  const {
    currentLevel = 1,
    score = 0,
    streak = 0,
    currentRecipe = null,
    brewingSequence = [],
    completedRecipes = {},
    gamePhase = 'playing',
    isMuted = false,
    showQuitModal = false,
    lastEvent = null,
  } = gameState;

  const levelInfo = LEVEL_REQUIREMENTS[currentLevel] || LEVEL_REQUIREMENTS[1];
  const progressPct = Math.min(100, Math.max(0, (score / levelInfo.target) * 100));

  // Show brief animated toast whenever lastEvent updates
  useEffect(() => {
    if (!lastEvent || !lastEvent.timestamp) return;
    setVisibleToast(lastEvent);
    const timer = setTimeout(() => {
      setVisibleToast((curr) =>
        curr?.timestamp === lastEvent.timestamp ? null : curr
      );
    }, 2400);
    return () => clearTimeout(timer);
  }, [lastEvent]);

  // Close Grimoire if game is paused or completed
  useEffect(() => {
    if (gamePhase !== 'playing') {
      setIsGrimoireOpen(false);
    }
  }, [gamePhase]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();

      if (key === 'escape') {
        if (showQuitModal) {
          setGameState((prev) => ({ ...prev, showQuitModal: false }));
        } else if (isGrimoireOpen) {
          setIsGrimoireOpen(false);
        } else if (gamePhase === 'playing' || gamePhase === 'paused') {
          actionsRef?.current?.togglePause?.();
        }
        return;
      }

      if (key === 'p' && (gamePhase === 'playing' || gamePhase === 'paused') && !showQuitModal) {
        actionsRef?.current?.togglePause?.();
        return;
      }

      if (gamePhase !== 'playing' || showQuitModal) return;

      if (key === 'g') {
        setIsGrimoireOpen((prev) => !prev);
      } else if (key === 'z') {
        actionsRef?.current?.undoLast?.();
      } else if (key === 'r') {
        actionsRef?.current?.resetCauldron?.();
      } else if (key === 'h') {
        actionsRef?.current?.highlightHint?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gamePhase, showQuitModal, isGrimoireOpen, actionsRef, setGameState]);

  const handleToggleMute = () => {
    setGameState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const handlePause = () => {
    if (actionsRef?.current?.togglePause) {
      actionsRef.current.togglePause();
    } else {
      setGameState((prev) => ({
        ...prev,
        gamePhase: prev.gamePhase === 'paused' ? 'playing' : 'paused',
      }));
    }
  };

  const handleOpenQuit = () => {
    setGameState((prev) => ({ ...prev, showQuitModal: true }));
  };

  return (
    <>
      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
        {/* TOP BAR */}
        <div className="flex flex-wrap lg:flex-nowrap items-start justify-between gap-3">
          {/* Left: Level & Rank Badge + Progress Bar */}
          <motion.div
            initial={{ x: -24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="pointer-events-auto w-full sm:w-auto sm:min-w-[230px] rounded-2xl border border-teal-400/25 bg-[#05161c]/80 px-4 py-3 text-[#edf7f6] backdrop-blur-xl shadow-lg"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center rounded-md border border-[#e8a85a]/35 bg-[#e8a85a]/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#f3c98b]">
                Lv {currentLevel}
              </span>
              <span className="text-xs font-medium text-[#94b8b8] tabular-nums">
                {score.toLocaleString()} / {levelInfo.target.toLocaleString()} XP
              </span>
            </div>

            <p className="mt-1 text-sm sm:text-base font-bold text-[#edf7f6] font-[family-name:var(--font-display)]">
              {levelInfo.title}
            </p>

            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#031014]/90 border border-teal-400/15"
              role="progressbar"
              aria-valuenow={Math.round(progressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Level score progress"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-[#e8a85a] shadow-[0_0_10px_rgba(45,212,191,0.5)]"
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
          </motion.div>

          {/* Center: Active Potion Order Card */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="pointer-events-auto order-3 lg:order-2 w-full lg:w-auto lg:max-w-xl flex-1 rounded-2xl border border-teal-400/25 bg-[#05161c]/82 px-4 py-3 text-[#edf7f6] backdrop-blur-xl shadow-[0_12px_40px_rgba(2,10,14,0.55)]"
          >
            {currentRecipe ? (
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/25"
                      style={{ backgroundColor: currentRecipe.color }}
                      aria-hidden="true"
                    />
                    <h2 className="truncate text-sm sm:text-base font-bold text-[#f3c98b] font-[family-name:var(--font-display)]">
                      {currentRecipe.name}
                    </h2>
                  </div>

                  <span className="shrink-0 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 tabular-nums">
                    +{currentRecipe.points} pts
                  </span>
                </div>

                <p className="mt-0.5 truncate text-xs text-[#94b8b8]">
                  {currentRecipe.description}
                </p>

                {/* Step-by-step Ingredient Slots */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {currentRecipe.ingredients.map((key, idx) => {
                    const ing = INGREDIENTS[key];
                    const isDone =
                      idx < brewingSequence.length && brewingSequence[idx] === key;
                    const isCurrent = idx === brewingSequence.length;

                    return (
                      <div key={`${key}-${idx}`} className="flex items-center gap-1.5">
                        <div
                          className={`relative flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 transition-all ${
                            isDone
                              ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100'
                              : isCurrent
                              ? 'border-[#e8a85a] bg-[#e8a85a]/15 text-[#f3c98b] ring-2 ring-[#e8a85a]/40 animate-pulse'
                              : 'border-teal-400/15 bg-[#061b22]/60 text-[#94b8b8] opacity-70'
                          }`}
                        >
                          {ing?.image && (
                            <img
                              src={ing.image}
                              alt={ing.name || key}
                              className="h-6 w-6 object-contain shrink-0"
                            />
                          )}
                          <span className="text-[11px] font-semibold whitespace-nowrap">
                            {ing?.name || key}
                          </span>
                          {isDone && (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[#031014]">
                              <CheckIcon className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                        {idx < currentRecipe.ingredients.length - 1 && (
                          <span className="text-xs text-teal-400/45" aria-hidden="true">
                            →
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-2 text-xs text-[#94b8b8]">
                Preparing next potion order...
              </div>
            )}
          </motion.div>

          {/* Right: Score, Streak & Utility Controls */}
          <motion.div
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="pointer-events-auto order-2 lg:order-3 flex items-center gap-2 rounded-2xl border border-teal-400/20 bg-[#05161c]/80 px-3 py-2.5 text-[#edf7f6] backdrop-blur-xl shadow-lg"
          >
            {/* Score & Streak */}
            <div className="flex items-center gap-2 pr-2 border-r border-teal-400/15">
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-[#94b8b8]">Score</p>
                <p className="text-sm sm:text-base font-bold text-[#f3c98b] tabular-nums leading-tight">
                  {score.toLocaleString()}
                </p>
              </div>

              {streak > 0 && (
                <motion.div
                  key={streak}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-1 rounded-full border border-[#e8a85a]/40 bg-[#e8a85a]/20 px-2 py-0.5 text-xs font-bold text-[#f3c98b] tabular-nums"
                  title="Combo Streak"
                >
                  <span aria-hidden="true">🔥</span>
                  <span>x{streak}</span>
                </motion.div>
              )}
            </div>

            {/* Action Buttons */}
            <button
              type="button"
              onClick={() => setIsGrimoireOpen((prev) => !prev)}
              aria-label="Toggle Grimoire (G)"
              title="Grimoire (G)"
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isGrimoireOpen
                  ? 'border-teal-400/50 bg-teal-500/20 text-teal-200'
                  : 'border-teal-400/15 bg-[#061b22]/70 text-[#edf7f6] hover:border-teal-400/40 hover:bg-teal-500/10'
              }`}
            >
              <BookOpenIcon className="w-4 h-4 text-[#e8a85a]" />
              <span className="hidden sm:inline">Grimoire</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              title={isMuted ? 'Unmute' : 'Mute'}
              className="rounded-xl border border-teal-400/15 bg-[#061b22]/70 p-2 text-[#edf7f6] hover:border-teal-400/40 hover:bg-teal-500/10 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeOffIcon className="w-4 h-4 text-rose-400" />
              ) : (
                <VolumeOnIcon className="w-4 h-4 text-teal-300" />
              )}
            </button>

            <button
              type="button"
              onClick={handlePause}
              aria-label="Pause game (P)"
              title="Pause (P)"
              className="rounded-xl border border-teal-400/15 bg-[#061b22]/70 p-2 text-[#edf7f6] hover:border-teal-400/40 hover:bg-teal-500/10 transition-colors cursor-pointer"
            >
              <PauseIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleOpenQuit}
              aria-label="Quit to menu"
              title="Quit to Menu"
              className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <LogOutIcon className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* FEEDBACK TOAST */}
        <div className="flex justify-center">
          <AnimatePresence>
            {visibleToast && (
              <motion.div
                key={visibleToast.timestamp}
                initial={{ opacity: 0, y: -12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.94 }}
                transition={{ duration: 0.2 }}
                role="status"
                aria-live="polite"
                className={`pointer-events-none flex items-center gap-2.5 rounded-full border px-5 py-2 text-xs sm:text-sm font-semibold backdrop-blur-xl shadow-xl ${
                  visibleToast.type === 'success'
                    ? 'border-emerald-400/40 bg-emerald-950/85 text-emerald-200'
                    : visibleToast.type === 'levelup'
                    ? 'border-[#e8a85a]/50 bg-[#05161c]/90 text-[#f3c98b]'
                    : 'border-rose-400/40 bg-rose-950/85 text-rose-200'
                }`}
              >
                <span>{visibleToast.message}</span>
                {typeof visibleToast.points === 'number' && visibleToast.points > 0 && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold tabular-nums">
                    +{visibleToast.points}
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* BOTTOM ACTION BAR */}
        <div className="flex justify-center">
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-teal-400/20 bg-[#05161c]/82 px-3.5 py-2 text-[#edf7f6] backdrop-blur-xl shadow-[0_12px_40px_rgba(2,10,14,0.55)]"
          >
            <button
              type="button"
              onClick={() => actionsRef?.current?.undoLast?.()}
              disabled={brewingSequence.length === 0}
              aria-label="Undo last ingredient (Z)"
              className="flex items-center gap-1.5 rounded-xl border border-teal-400/15 bg-[#061b22]/70 px-3 py-1.5 text-xs font-semibold text-[#edf7f6] hover:border-teal-400/45 hover:bg-teal-500/10 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <UndoIcon className="w-3.5 h-3.5 text-teal-300" />
              <span>Undo</span>
              <kbd className="hidden sm:inline rounded bg-[#031014] px-1.5 py-0.5 font-mono text-[10px] text-[#94b8b8]">
                Z
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => actionsRef?.current?.resetCauldron?.()}
              disabled={brewingSequence.length === 0}
              aria-label="Clear cauldron (R)"
              className="flex items-center gap-1.5 rounded-xl border border-teal-400/15 bg-[#061b22]/70 px-3 py-1.5 text-xs font-semibold text-[#edf7f6] hover:border-rose-400/40 hover:bg-teal-500/10 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <RotateCcwIcon className="w-3.5 h-3.5 text-rose-300" />
              <span>Clear</span>
              <kbd className="hidden sm:inline rounded bg-[#031014] px-1.5 py-0.5 font-mono text-[10px] text-[#94b8b8]">
                R
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => actionsRef?.current?.highlightHint?.()}
              aria-label="Highlight next ingredient hint (H)"
              className="flex items-center gap-1.5 rounded-xl border border-[#e8a85a]/30 bg-[#e8a85a]/15 px-3 py-1.5 text-xs font-semibold text-[#f3c98b] hover:bg-[#e8a85a]/25 transition-all cursor-pointer"
            >
              <SparklesIcon className="w-3.5 h-3.5 text-[#e8a85a]" />
              <span>Hint</span>
              <kbd className="hidden sm:inline rounded bg-[#031014]/80 px-1.5 py-0.5 font-mono text-[10px] text-[#f3c98b]">
                H
              </kbd>
            </button>

            <span className="hidden md:inline-block border-l border-teal-400/15 pl-3 text-xs text-[#94b8b8]">
              Drag or click ingredients to brew
            </span>
          </motion.div>
        </div>
      </div>

      {/* Collapsible Grimoire Drawer */}
      <GrimoireDrawer
        isOpen={isGrimoireOpen}
        onClose={() => setIsGrimoireOpen(false)}
        currentLevel={currentLevel}
        completedRecipes={completedRecipes}
        currentRecipe={currentRecipe}
      />

      {/* Pause, Quit Confirmation, and Victory Modals */}
      <GameModals
        gameState={gameState}
        setGameState={setGameState}
        actionsRef={actionsRef}
      />
    </>
  );
}
