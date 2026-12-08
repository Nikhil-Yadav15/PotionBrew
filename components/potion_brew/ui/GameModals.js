'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  PlayIcon,
  RotateCcwIcon,
  VolumeOnIcon,
  VolumeOffIcon,
  LogOutIcon,
  TrophyIcon,
  CauldronCrestIcon,
} from './Icons';

export default function GameModals({
  gameState,
  setGameState,
  actionsRef,
}) {
  const {
    gamePhase,
    showQuitModal,
    isMuted,
    score = 0,
    potionsBrewed = 0,
    failedBrews = 0,
    bestStreak = 0,
  } = gameState;

  const totalAttempts = potionsBrewed + failedBrews;
  const accuracy = totalAttempts > 0 ? Math.round((potionsBrewed / totalAttempts) * 100) : 100;

  const handleResume = () => {
    if (actionsRef?.current?.togglePause) {
      actionsRef.current.togglePause();
    } else {
      setGameState((prev) => ({ ...prev, gamePhase: 'playing' }));
    }
  };

  const handleRestart = () => {
    if (actionsRef?.current?.restartGame) {
      actionsRef.current.restartGame();
    } else {
      setGameState((prev) => ({
        ...prev,
        currentLevel: 1,
        score: 0,
        streak: 0,
        potionsBrewed: 0,
        failedBrews: 0,
        brewingSequence: [],
        completedRecipes: { 1: [], 2: [], 3: [], 4: [] },
        gamePhase: 'playing',
        showQuitModal: false,
        lastEvent: null,
      }));
    }
  };

  const handleQuit = () => {
    if (actionsRef?.current?.quitGame) {
      actionsRef.current.quitGame();
    } else {
      setGameState((prev) => ({
        ...prev,
        gamePhase: 'menu',
        showQuitModal: false,
      }));
    }
  };

  const handleToggleMute = () => {
    setGameState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  };

  const handleCancelQuit = () => {
    setGameState((prev) => ({ ...prev, showQuitModal: false }));
  };

  return (
    <>
      {/* Pause Modal */}
      <AnimatePresence>
        {gamePhase === 'paused' && !showQuitModal && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#031014]/75 backdrop-blur-md pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="pause-modal-title"
              className="w-full max-w-sm rounded-2xl border border-teal-400/25 bg-[#05161c]/95 p-6 text-center text-[#edf7f6] shadow-[0_24px_80px_rgba(2,10,14,0.8)]"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e8a85a]">
                Cauldron Simmering
              </p>
              <h2
                id="pause-modal-title"
                className="mt-1 text-2xl font-bold text-[#f3c98b] font-[family-name:var(--font-display)]"
              >
                Workshop Paused
              </h2>
              <p className="mt-1 text-xs text-[#94b8b8]">
                Press <kbd className="rounded bg-[#061b22] px-1.5 py-0.5 font-mono text-[10px] text-teal-200">P</kbd> or <kbd className="rounded bg-[#061b22] px-1.5 py-0.5 font-mono text-[10px] text-teal-200">Esc</kbd> to resume
              </p>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={handleResume}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-4 py-3 text-sm font-bold text-[#031014] shadow-lg shadow-teal-500/20 hover:from-teal-300 hover:to-cyan-300 transition-all cursor-pointer"
                >
                  <PlayIcon className="w-4 h-4" />
                  <span>Resume Brewing</span>
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-400/20 bg-[#061b22]/75 px-4 py-2.5 text-sm font-semibold text-[#edf7f6] hover:bg-teal-500/10 transition-colors cursor-pointer"
                >
                  <RotateCcwIcon className="w-4 h-4 text-[#e8a85a]" />
                  <span>Restart Session</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-400/20 bg-[#061b22]/75 px-4 py-2.5 text-sm font-semibold text-[#edf7f6] hover:bg-teal-500/10 transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <VolumeOffIcon className="w-4 h-4 text-rose-400" />
                      <span>Unmute Audio</span>
                    </>
                  ) : (
                    <>
                      <VolumeOnIcon className="w-4 h-4 text-teal-300" />
                      <span>Mute Audio</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setGameState((prev) => ({ ...prev, showQuitModal: true }))}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
                >
                  <LogOutIcon className="w-4 h-4" />
                  <span>Quit to Menu</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quit Confirmation Modal */}
      <AnimatePresence>
        {showQuitModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#031014]/80 backdrop-blur-md pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCancelQuit}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="quit-modal-title"
              className="w-full max-w-sm rounded-2xl border border-rose-400/30 bg-[#05161c]/95 p-6 text-center text-[#edf7f6] shadow-[0_24px_80px_rgba(2,10,14,0.85)]"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-rose-400/30 bg-rose-500/15 text-rose-300">
                <LogOutIcon className="w-5 h-5" />
              </div>
              <h2
                id="quit-modal-title"
                className="text-xl font-bold text-[#edf7f6] font-[family-name:var(--font-display)]"
              >
                Leave the Workshop?
              </h2>
              <p className="mt-2 text-sm text-[#94b8b8]">
                Your current brewing progress will be lost, though your High Score and Best Streak are saved.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={handleCancelQuit}
                  className="flex-1 rounded-xl border border-teal-400/20 bg-[#061b22]/75 px-4 py-2.5 text-sm font-semibold text-[#edf7f6] hover:bg-teal-500/10 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleQuit}
                  className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors cursor-pointer"
                >
                  Confirm Quit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Master Potioneer Victory Modal */}
      <AnimatePresence>
        {gamePhase === 'completed' && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#031014]/70 backdrop-blur-sm pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="victory-modal-title"
              className="w-full max-w-md rounded-3xl border border-teal-400/35 bg-[#05161c]/95 p-7 text-center text-[#edf7f6] shadow-[0_30px_100px_rgba(45,212,191,0.2)]"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            >
              <div className="mx-auto mb-3 flex w-fit items-center justify-center">
                <CauldronCrestIcon className="w-20 h-20 drop-shadow-[0_0_20px_rgba(45,212,191,0.4)]" />
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e8a85a]/35 bg-[#e8a85a]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#f3c98b]">
                <TrophyIcon className="w-3.5 h-3.5" />
                <span>Grand Alchemy Achieved</span>
              </div>

              <h2
                id="victory-modal-title"
                className="mt-2 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#f3c98b] via-[#edf7f6] to-teal-300 font-[family-name:var(--font-display)]"
              >
                Master Potioneer!
              </h2>
              <p className="mt-1.5 text-sm text-[#94b8b8]">
                You have mastered every formula in the Arcane Grimoire.
              </p>

              {/* Stats Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-teal-400/15 bg-[#061b22]/65 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[#94b8b8]">Final Score</p>
                  <p className="mt-1 text-xl font-bold text-[#f3c98b] tabular-nums">
                    {score.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-teal-400/15 bg-[#061b22]/65 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[#94b8b8]">Potions Brewed</p>
                  <p className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">
                    {potionsBrewed}
                  </p>
                </div>
                <div className="rounded-xl border border-teal-400/15 bg-[#061b22]/65 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[#94b8b8]">Best Streak</p>
                  <p className="mt-1 text-xl font-bold text-teal-300 tabular-nums">
                    {bestStreak}x
                  </p>
                </div>
                <div className="rounded-xl border border-teal-400/15 bg-[#061b22]/65 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-[#94b8b8]">Accuracy</p>
                  <p className="mt-1 text-xl font-bold text-cyan-300 tabular-nums">
                    {accuracy}%
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-3 text-sm font-bold text-[#031014] shadow-lg shadow-teal-500/25 hover:from-teal-300 hover:to-cyan-300 transition-all cursor-pointer"
                >
                  Brew Again
                </button>
                <button
                  type="button"
                  onClick={handleQuit}
                  className="flex-1 rounded-xl border border-teal-400/20 bg-[#061b22]/75 px-5 py-3 text-sm font-semibold text-[#edf7f6] hover:bg-teal-500/10 transition-colors cursor-pointer"
                >
                  Main Menu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
