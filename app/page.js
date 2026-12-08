'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence } from 'framer-motion';
import PhaserGame from '@/components/potion_brew/game/PhaserGame';
import MagicalBackground from '@/components/potion_brew/3d/Background';
import GameUI from '@/components/potion_brew/game/GameUI';
import MainMenu from '@/components/potion_brew/ui/MainMenu';
import { ParticleOverlay } from '@/components/potion_brew/effects/ParticleSystem';

const STATS_STORAGE_KEY = 'potionbrew_stats';

const INITIAL_GAME_STATE = {
  currentLevel: 1,
  score: 0,
  streak: 0,
  bestStreak: 0,
  potionsBrewed: 0,
  failedBrews: 0,
  currentRecipe: null,
  brewingSequence: [],
  completedRecipes: { 1: [], 2: [], 3: [], 4: [] },
  gamePhase: 'menu',
  isMuted: false,
  showQuitModal: false,
  lastEvent: null,
};

export default function PotionBrewingGame() {
  const [gameState, setGameState] = useState(INITIAL_GAME_STATE);
  const [stats, setStats] = useState({ highScore: 0, bestStreak: 0 });
  const [particleEffect, setParticleEffect] = useState({
    active: false,
    type: 'success',
  });

  const actionsRef = useRef({});

  // Load persisted stats on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setStats({
          highScore: Number(parsed.highScore) || 0,
          bestStreak: Number(parsed.bestStreak) || 0,
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist highScore & bestStreak whenever gameState improves
  useEffect(() => {
    setStats((prev) => {
      const nextHighScore = Math.max(prev.highScore, gameState.score || 0);
      const nextBestStreak = Math.max(prev.bestStreak, gameState.bestStreak || 0);

      if (nextHighScore === prev.highScore && nextBestStreak === prev.bestStreak) {
        return prev;
      }

      const updated = {
        highScore: nextHighScore,
        bestStreak: nextBestStreak,
      };

      try {
        window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }

      return updated;
    });
  }, [gameState.score, gameState.bestStreak]);

  const triggerParticles = useCallback((type = 'success') => {
    setParticleEffect({ active: true, type });
  }, []);

  const handleStartGame = useCallback(() => {
    setGameState((prev) => ({
      ...INITIAL_GAME_STATE,
      isMuted: prev.isMuted,
      gamePhase: 'playing',
    }));
  }, []);

  const handleToggleMute = useCallback(() => {
    setGameState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
  }, []);

  const isWorkshopMounted =
    gameState.gamePhase === 'playing' ||
    gameState.gamePhase === 'paused' ||
    gameState.gamePhase === 'completed';

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#020c10]">
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <MagicalBackground
            activeColor={gameState.currentRecipe?.color || '#2dd4bf'}
            gamePhase={gameState.gamePhase}
          />
        </Canvas>
      </div>

      <div className="relative z-10 w-full h-full">
        <AnimatePresence mode="wait">
          {gameState.gamePhase === 'menu' && (
            <MainMenu
              key="main-menu"
              onStartGame={handleStartGame}
              stats={stats}
              isMuted={gameState.isMuted}
              onToggleMute={handleToggleMute}
            />
          )}

          {isWorkshopMounted && (
            <div key="workshop" className="relative w-full h-full">
              <PhaserGame
                gameState={gameState}
                setGameState={setGameState}
                onParticleEffect={triggerParticles}
                actionsRef={actionsRef}
              />
              <GameUI
                gameState={gameState}
                setGameState={setGameState}
                actionsRef={actionsRef}
              />
            </div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {particleEffect.active && (
          <ParticleOverlay
            effectType={particleEffect.type}
            onComplete={() =>
              setParticleEffect((prev) => ({ ...prev, active: false }))
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
}
