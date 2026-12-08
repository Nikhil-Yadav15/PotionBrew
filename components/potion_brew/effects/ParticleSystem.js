import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const PALETTES = {
  success: ['#2dd4bf', '#38bdf8', '#e8a85a', '#34d399', '#f3c98b'],
  levelup: ['#2dd4bf', '#f3c98b', '#e8a85a', '#38bdf8', '#34d399'],
  fail: ['#fb7185', '#f97316'],
};

const STAR_CLIP_PATH =
  'polygon(50% 0%, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0% 50%, 37% 37%)';

export function ParticleOverlay({ onComplete, effectType = 'success' }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const palette = PALETTES[effectType] || PALETTES.success;
    const count = effectType === 'levelup' ? 65 : 50;
    const spreadX = effectType === 'fail' ? 280 : 420;
    const spreadY = effectType === 'fail' ? 260 : 420;

    const newParticles = Array.from({ length: count }, (_, i) => {
      const shape =
        effectType === 'fail'
          ? 'circle'
          : Math.random() > 0.45
            ? 'star'
            : 'circle';

      return {
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        dx: (Math.random() - 0.5) * spreadX,
        dy:
          effectType === 'fail'
            ? Math.random() * 180 + 40
            : (Math.random() - 0.5) * spreadY - 40,
        rotate: (Math.random() - 0.5) * 360,
        color: palette[Math.floor(Math.random() * palette.length)],
        size:
          effectType === 'levelup'
            ? Math.random() * 12 + 6
            : Math.random() * 10 + 5,
        duration: Math.random() * 1.8 + 1.0,
        shape,
      };
    });

    setParticles(newParticles);

    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 3000);
    return () => clearTimeout(timer);
  }, [effectType, onComplete]);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className={`absolute ${particle.shape === 'circle' ? 'rounded-full' : ''}`}
          style={{
            backgroundColor: particle.color,
            width: particle.size,
            height: particle.size,
            clipPath: particle.shape === 'star' ? STAR_CLIP_PATH : undefined,
          }}
          initial={{
            x: particle.x,
            y: particle.y,
            scale: 0,
            rotate: 0,
            opacity: 1,
          }}
          animate={{
            x: particle.x + particle.dx,
            y: particle.y + particle.dy,
            scale: [0, 1.15, 0],
            rotate: particle.rotate,
            opacity: [1, 0.85, 0],
          }}
          transition={{
            duration: particle.duration,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
}
