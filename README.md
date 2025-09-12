
# PotionBrew 🧪✨

A magical drag-and-drop potion brewing mini‑game built with **Next.js 15**, **React 19**, **Phaser 3**, and **React Three Fiber**. Brew potions by combining ingredients in sequence, level up through the ranks, and enjoy reactive particles, sound effects, and a 3D ambient background.

---

## ✨ Highlights
- **Build**: Next.js App Router, React 19, Tailwind CSS 4, Turbopack dev server for blazing-fast iteration ⚡
- **Engine**: Phaser 3 for drag-and-drop gameplay with drop zones and responsive scaling 🎮
- **3D Ambience**: React Three Fiber backdrop with particles and floating orbs 🌌
- **Polished UX**: Framer Motion transitions, particle overlays, audio feedback, and level-up flows 🎨

---

## 🧩 Features
- **Drag-and-drop brewing 🧲**: Pick ingredients and drop them into the cauldron’s drop zone with visual highlighting and animations.
- **Recipes and progression 📜**: Complete ordered ingredient sequences to score points and advance levels with increasing complexity.
- **Particle magic ✨**: Cauldron bubbles, sparks, star bursts, and global overlay confetti on success.
- **3D background 🌌**: GPU-friendly particle field and floating orbs rendered via React Three Fiber.
- **Audio feedback 🔊**: Drops, brewing loops, success, fail, and victory stingers.
- **Responsive design 📱**: Auto-resizes canvas and scales sprites for mobile, tablet, and desktop.
- **UX niceties 🎛️**: In-game recipe book, progress bar, animated level-up banners, pause, restart, and quit confirmations.

---

## 🛠 Tech Stack
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS 4, Framer Motion.
- **Game**: Phaser 3 (arcade physics, input, zones).
- **3D**: React Three Fiber (@react-three/fiber) and drei utilities.
- **Helpers**: Local React state, asset loader, and lightweight audio manager.

---

## 📂 Directory Structure
- **app/** → Next.js layout and entry; renders background, menu, game UI, and Phaser canvas.
- **components/potion_brew/scenes/MainGameScene.js** → Core Phaser scene (drag-and-drop, particles, scoring, levels).
- **components/potion_brew/game/** → PhaserGame bootstrapping and HUD-like GameUI with recipe book and progress.
- **components/potion_brew/3d/Background.js** → R3F points and floating orbs ambience.
- **components/potion_brew/effects/ParticleSystem.js** → Framer Motion overlay confetti for global effects.
- **components/potion_brew/data/** → Ingredients and recipes definitions with level targets.
- **utils/** → Asset loader and audio manager.

---

## 🎮 Gameplay Overview
- **Objective**: Follow the recipe sequence exactly; each successful brew awards points toward a level target.
- **Levels**: Titles and targets per level; completion triggers level-up banners and new ingredient pools.
- **Endgame**: Finish all Level 4 recipes to unlock a victory scene with celebratory particles and replay options.

---

## 🎮 Controls
- **Mouse/Touch**: Drag ingredients to the cauldron drop zone; visual outline shows when active.
- **Keyboard**:
  - `R` → Reset current cauldron attempt.
  - `Space` → Abort and restart the current recipe.
  - `Esc` → Quit confirmation or restart on completion.
  - `P` → Pause/Resume toggle.

