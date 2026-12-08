'use client';
import { useEffect, useRef, useState } from 'react';

export default function PhaserGame({ gameState, setGameState, onParticleEffect, actionsRef }) {
  const gameRef = useRef(null);
  const phaserGameRef = useRef(null);
  const [isClient, setIsClient] = useState(false);

  // Keep latest props in refs so async Phaser ready callback always has fresh references
  const gameStateRef = useRef(gameState);
  const setGameStateRef = useRef(setGameState);
  const onParticleEffectRef = useRef(onParticleEffect);
  const actionsRefContainer = useRef(actionsRef);

  gameStateRef.current = gameState;
  setGameStateRef.current = setGameState;
  onParticleEffectRef.current = onParticleEffect;
  actionsRefContainer.current = actionsRef;

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Initialize Phaser.Game ONCE when isClient becomes true; destroy on unmount
  useEffect(() => {
    if (!isClient) return;

    let cancelled = false;

    const initializeGame = async () => {
      const Phaser = await import('phaser');
      const { default: MainGameSceneClass } = await import('@/components/potion_brew/scenes/MainGameScene');

      if (cancelled || !gameRef.current || phaserGameRef.current) return;

      const config = {
        type: Phaser.AUTO,
        width: window.innerWidth,
        height: window.innerHeight,
        parent: gameRef.current,
        transparent: true,
        scene: [MainGameSceneClass],
        physics: {
          default: 'arcade',
          arcade: {
            gravity: { y: 0 },
            debug: false
          }
        },
        input: {
          mouse: {
            target: gameRef.current
          },
          touch: {
            target: gameRef.current
          }
        },
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH
        }
      };

      const game = new Phaser.Game(config);
      phaserGameRef.current = game;

      game.events.on('ready', () => {
        if (cancelled) return;
        const scene = game.scene.getScene('MainGameScene');
        if (scene) {
          scene.setGameProps({
            gameState: gameStateRef.current,
            setGameState: setGameStateRef.current,
            onParticleEffect: onParticleEffectRef.current,
            actionsRef: actionsRefContainer.current
          });
        }
      });
    };

    initializeGame();

    return () => {
      cancelled = true;
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, [isClient]);

  // Push React state updates to the active scene without recreating Phaser.Game
  useEffect(() => {
    if (!isClient || !phaserGameRef.current) return;
    const scene = phaserGameRef.current.scene.getScene('MainGameScene');
    if (scene && (scene.sys?.isActive() || scene.sys?.isPaused())) {
      scene.updateGameState({
        gameState,
        setGameState,
        onParticleEffect,
        actionsRef
      });
    }
  }, [isClient, gameState, setGameState, onParticleEffect, actionsRef]);

  useEffect(() => {
    if (!isClient) return;

    const handleResize = () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.scale.resize(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isClient]);

  if (!isClient) {
    return (
      <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-black/20">
        <div className="text-white text-xl">Loading Game...</div>
      </div>
    );
  }

  return (
    <div
      ref={gameRef}
      className="absolute inset-0 w-full h-full"
      style={{ zIndex: 1 }}
    />
  );
}
