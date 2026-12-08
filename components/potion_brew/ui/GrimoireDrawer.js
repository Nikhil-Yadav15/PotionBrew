'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RECIPES, LEVEL_REQUIREMENTS, INGREDIENTS } from '@/components/potion_brew/data/recipes';
import { BookOpenIcon, CheckIcon, LockIcon, XIcon } from './Icons';

const LEVELS = [1, 2, 3, 4];

export default function GrimoireDrawer({
  isOpen,
  onClose,
  currentLevel = 1,
  completedRecipes = {},
  currentRecipe = null,
}) {
  const [selectedLevel, setSelectedLevel] = useState(currentLevel);

  useEffect(() => {
    if (isOpen) {
      setSelectedLevel(currentLevel);
    }
  }, [isOpen, currentLevel]);

  const levelRecipes = RECIPES[selectedLevel] || [];
  const isLevelLocked = selectedLevel > currentLevel;
  const completedForSelected = completedRecipes?.[selectedLevel] || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Subtle click-away backdrop */}
          <motion.div
            className="fixed inset-0 z-30 bg-[#031014]/55 backdrop-blur-[2px] pointer-events-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Slide-over Drawer */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Alchemist Grimoire"
            className="fixed top-0 right-0 z-40 flex h-full w-full max-w-md flex-col border-l border-teal-400/25 bg-[#05161c]/95 text-[#edf7f6] shadow-[-20px_0_60px_rgba(2,10,14,0.8)] backdrop-blur-xl pointer-events-auto"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-teal-400/15 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e8a85a]/30 bg-[#e8a85a]/15 text-[#e8a85a]">
                  <BookOpenIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#f3c98b] font-[family-name:var(--font-display)]">
                    Alchemist&apos;s Grimoire
                  </h2>
                  <p className="text-xs text-[#94b8b8]">
                    Press <kbd className="rounded bg-[#061b22] px-1.5 py-0.5 font-mono text-[10px] text-teal-200">G</kbd> to toggle
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Grimoire"
                className="rounded-lg p-2 text-[#94b8b8] hover:bg-teal-400/10 hover:text-[#edf7f6] transition-colors cursor-pointer"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Level Tabs */}
            <div className="grid grid-cols-4 gap-1.5 border-b border-teal-400/15 bg-[#031014]/65 px-4 py-3">
              {LEVELS.map((lvl) => {
                const locked = lvl > currentLevel;
                const active = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    aria-label={`Level ${lvl} recipes${locked ? ' (Locked)' : ''}`}
                    className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-teal-500/20 text-teal-200 border border-teal-400/45 shadow-sm'
                        : locked
                        ? 'bg-[#061b22]/40 text-[#94b8b8]/50 border border-teal-400/10 hover:bg-[#061b22]/70'
                        : 'bg-[#061b22]/70 text-[#94b8b8] border border-teal-400/15 hover:bg-teal-500/10 hover:text-[#edf7f6]'
                    }`}
                  >
                    {locked && <LockIcon className="w-3 h-3 shrink-0" />}
                    <span>Lv {lvl}</span>
                  </button>
                );
              })}
            </div>

            {/* Level Title & Completion Summary */}
            <div className="flex items-center justify-between px-5 py-3 bg-[#031014]/40 border-b border-teal-400/10">
              <div>
                <p className="text-xs font-semibold text-[#e8a85a]">
                  {LEVEL_REQUIREMENTS[selectedLevel]?.title}
                </p>
                <p className="text-[11px] text-[#94b8b8]">
                  Target: {LEVEL_REQUIREMENTS[selectedLevel]?.target.toLocaleString()} pts
                </p>
              </div>
              <span className="rounded-full border border-teal-400/20 bg-[#061b22] px-2.5 py-1 text-[11px] font-medium text-teal-200 tabular-nums">
                {completedForSelected.length} / {levelRecipes.length} Brewed
              </span>
            </div>

            {/* Recipe List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {isLevelLocked ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-teal-400/15 bg-[#061b22]/50 p-8 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-teal-400/20 bg-[#031014] text-[#94b8b8] mb-3">
                    <LockIcon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#edf7f6]">
                    Rank {selectedLevel} Locked
                  </h3>
                  <p className="mt-1 text-xs text-[#94b8b8] max-w-xs">
                    Reach {LEVEL_REQUIREMENTS[selectedLevel - 1]?.target.toLocaleString()} points to unlock {LEVEL_REQUIREMENTS[selectedLevel]?.title} formulas.
                  </p>
                </div>
              ) : (
                levelRecipes.map((recipe) => {
                  const isCompleted = completedForSelected.includes(recipe.name);
                  const isCurrent = currentRecipe?.name === recipe.name;

                  return (
                    <div
                      key={recipe.name}
                      className={`rounded-2xl border p-4 transition-all ${
                        isCurrent
                          ? 'border-[#e8a85a]/55 bg-[#e8a85a]/10 shadow-[0_0_24px_rgba(232,168,90,0.14)]'
                          : isCompleted
                          ? 'border-emerald-400/35 bg-emerald-500/[0.08]'
                          : 'border-teal-400/15 bg-[#061b22]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 rounded-full shrink-0 ring-2 ring-white/20"
                            style={{ backgroundColor: recipe.color }}
                            aria-hidden="true"
                          />
                          <h3 className="text-sm font-bold text-[#edf7f6]">
                            {recipe.name}
                          </h3>
                          {isCurrent && (
                            <span className="rounded-full bg-[#e8a85a]/20 border border-[#e8a85a]/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f3c98b]">
                              Active
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded-md bg-[#031014]/85 border border-teal-400/20 px-2 py-0.5 text-xs font-semibold text-[#f3c98b] tabular-nums">
                            +{recipe.points}
                          </span>
                          {isCompleted && (
                            <span
                              title="Brewed"
                              aria-label="Recipe completed"
                              className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300"
                            >
                              <CheckIcon className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="mt-1 text-xs text-[#94b8b8]">{recipe.description}</p>

                      {/* Ingredient Sequence */}
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {recipe.ingredients.map((key, idx) => {
                          const ing = INGREDIENTS[key];
                          return (
                            <div key={`${key}-${idx}`} className="flex items-center gap-1.5">
                              <div className="flex items-center gap-1.5 rounded-lg border border-teal-400/15 bg-[#031014]/80 px-2 py-1">
                                {ing?.image && (
                                  <img
                                    src={ing.image}
                                    alt={ing.name || key}
                                    className="h-5 w-5 object-contain"
                                  />
                                )}
                                <span className="text-[11px] font-medium text-[#edf7f6]">
                                  {ing?.name || key}
                                </span>
                              </div>
                              {idx < recipe.ingredients.length - 1 && (
                                <span className="text-xs text-teal-400/50" aria-hidden="true">
                                  →
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
