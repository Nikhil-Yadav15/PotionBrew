import * as Phaser from 'phaser';
import { RECIPES, LEVEL_REQUIREMENTS } from '@/components/potion_brew/data/recipes';
import { INGREDIENTS } from '@/components/potion_brew/data/ingredients';

const RARITY_COLORS = {
  common: '#94a3b8',
  uncommon: '#10b981',
  rare: '#38bdf8',
  legendary: '#f59e0b'
};

export default class MainGameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainGameScene' });
    this.currentRecipe = null;
    this.ingredientSequence = [];
    this.cauldron = null;
    this.cauldronGlow = null;
    this.cauldronDropZone = null;
    this.dropZoneGraphics = null;
    this.dropZoneTween = null;

    this.ingredientCards = [];
    this.draggedIngredient = null;

    this.gameState = null;
    this.setGameState = null;
    this.onParticleEffect = null;
    this.actionsRef = null;

    this.availableIngredients = [];
    this.isBrewingComplete = false;
    this.isResolving = false;
    this.isGameComplete = false;
    this.particleEmitters = [];

    // Recipe completion tracking per level
    this.completedRecipes = new Map();

    // Responsive sizing state
    this.SIZES = {
      INGREDIENT: { width: 56, height: 56 },
      CAULDRON: { width: 185, height: 185 },
      EFFECT: { width: 32, height: 32 },
      INGREDIENT_HOVER: 1.15
    };
  }

  bindActionsRef() {
    if (this.actionsRef) {
      this.actionsRef.current = {
        undoLast: () => this.undoLast(),
        resetCauldron: () => this.resetCauldron(),
        highlightHint: () => this.highlightHint(),
        togglePause: () => this.togglePause(),
        restartGame: () => this.restartGame(),
        quitGame: () => this.quitGame()
      };
    }
  }

  setGameProps({ gameState, setGameState, onParticleEffect, actionsRef }) {
    this.gameState = gameState;
    this.setGameState = setGameState;
    this.onParticleEffect = onParticleEffect;
    this.actionsRef = actionsRef;

    this.bindActionsRef();

    if (this.sound) {
      this.sound.mute = Boolean(gameState?.isMuted);
    }

    if (this.sys?.isActive() && this.availableIngredients.length === 0 && this.cauldron) {
      this.setupIngredientPanels();
      this.setupCurrentRecipe();
    }
  }

  updateGameState({ gameState, setGameState, onParticleEffect, actionsRef }) {
    const previousLevel = this.gameState?.currentLevel;

    this.gameState = gameState;
    this.setGameState = setGameState;
    this.onParticleEffect = onParticleEffect;
    if (actionsRef) {
      this.actionsRef = actionsRef;
    }

    this.bindActionsRef();

    if (this.sound) {
      this.sound.mute = Boolean(gameState?.isMuted);
    }

    // Sync pause/resume with React gamePhase
    if (gameState?.gamePhase === 'paused' && !this.scene.isPaused() && !this.isGameComplete) {
      this.scene.pause();
    } else if (gameState?.gamePhase === 'playing' && this.scene.isPaused()) {
      this.scene.resume();
    }

    if (previousLevel && gameState?.currentLevel && previousLevel !== gameState.currentLevel) {
      this.handleLevelChange();
    }
  }

  initializeRecipeTracking() {
    for (let level = 1; level <= 4; level++) {
      if (!this.completedRecipes.has(level)) {
        this.completedRecipes.set(level, new Set());
      }
    }
  }

  preload() {
    Object.keys(INGREDIENTS).forEach(key => {
      this.load.image(key, INGREDIENTS[key].image);
    });

    this.load.image('cauldron', '/potion_brew/images/cauldron/cauldron_main.png');
    this.load.image('cauldron_glow', '/potion_brew/images/cauldron/cauldron_glow.png');
    this.load.image('ingredient_panel', '/potion_brew/images/ui/ingredient_panel.png');
    this.load.image('recipe_scroll', '/potion_brew/images/ui/recipe_scroll.png');

    this.load.image('spark', '/potion_brew/images/effects/spark.png');
    this.load.image('bubble', '/potion_brew/images/effects/bubble.png');
    this.load.image('magic_swirl', '/potion_brew/images/effects/magic_swirl.png');
    this.load.image('star_particle', '/potion_brew/images/effects/star.png');

    this.load.audio('ingredient_drop', '/audio/ingredient_drop.mp3');
    this.load.audio('brewing_sound', '/audio/brewing.mp3');
    this.load.audio('success_sound', '/audio/success.mp3');
    this.load.audio('fail_sound', '/audio/fail.mp3');
    this.load.audio('victory_sound', '/audio/victory.mp3');
  }

  create() {
    this.isGameComplete = false;
    this.isResolving = false;
    this.isBrewingComplete = false;
    this.draggedIngredient = null;

    this.input.dragDistanceThreshold = 10;

    this.initializeRecipeTracking();
    this.bindActionsRef();

    this.setupCauldron();
    this.setupIngredientPanels();
    this.setupCurrentRecipe();
    this.setupDragAndDrop();
    this.setupParticleEffects();
    this.setupAudio();
    this.setupInputHandlers();

    this.scale.on('resize', this.handleResize, this);
  }

  getLayoutMetrics() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;

    const topSafe = isMobile ? 170 : 150;
    const bottomSafe = 84;
    const playHeight = Math.max(240, height - topSafe - bottomSafe);

    const cauldronSize = isMobile
      ? Math.min(140, playHeight * 0.34)
      : isTablet
      ? Math.min(168, playHeight * 0.36)
      : Math.min(190, playHeight * 0.38);

    const cauldronX = width / 2;
    const cauldronY = topSafe + Math.max(cauldronSize * 0.55, playHeight * 0.30);

    return {
      width,
      height,
      isMobile,
      isTablet,
      topSafe,
      bottomSafe,
      playHeight,
      cauldronSize,
      cauldronX,
      cauldronY
    };
  }

  quitGame() {
    this.isGameComplete = true;
    this.isResolving = false;
    this.input.enabled = false;

    this.particleEmitters.forEach(emitter => {
      if (emitter && emitter.destroy) {
        emitter.destroy();
      }
    });
    this.particleEmitters = [];

    this.tweens.killAll();

    if (this.setGameState) {
      this.setGameState(prev => ({
        ...prev,
        gamePhase: 'menu',
        currentLevel: 1,
        score: 0,
        streak: 0,
        potionsBrewed: 0,
        failedBrews: 0,
        currentRecipe: null,
        brewingSequence: [],
        completedRecipes: { 1: [], 2: [], 3: [], 4: [] },
        showQuitModal: false,
        lastEvent: null
      }));
    }

    this.scene.stop();
  }

  togglePause() {
    if (this.isGameComplete) return;

    const isCurrentlyPaused = this.scene.isPaused() || this.gameState?.gamePhase === 'paused';

    if (isCurrentlyPaused) {
      if (this.scene.isPaused()) {
        this.scene.resume();
      }
      if (this.setGameState) {
        this.setGameState(prev => ({ ...prev, gamePhase: 'playing' }));
      }
    } else {
      if (!this.scene.isPaused()) {
        this.scene.pause();
      }
      if (this.setGameState) {
        this.setGameState(prev => ({ ...prev, gamePhase: 'paused' }));
      }
    }
  }

  scaleToFit(sprite, maxWidth, maxHeight, padding = 0) {
    const availableWidth = Math.max(10, maxWidth - padding * 2);
    const availableHeight = Math.max(10, maxHeight - padding * 2);

    const scaleX = availableWidth / sprite.width;
    const scaleY = availableHeight / sprite.height;
    const scale = Math.min(scaleX, scaleY);

    sprite.setScale(scale);
    sprite.setOrigin(0.5, 0.5);

    return scale;
  }

  smartScale(sprite, type = 'ingredient', context = 'normal') {
    let targetSize = this.SIZES.INGREDIENT;

    switch (type) {
      case 'cauldron':
        targetSize = this.SIZES.CAULDRON;
        break;
      case 'effect':
        targetSize = this.SIZES.EFFECT;
        break;
      case 'ingredient':
      default:
        targetSize = this.SIZES.INGREDIENT;
        break;
    }

    if (context === 'hover') {
      targetSize = {
        width: targetSize.width * this.SIZES.INGREDIENT_HOVER,
        height: targetSize.height * this.SIZES.INGREDIENT_HOVER
      };
    }

    return this.scaleToFit(sprite, targetSize.width, targetSize.height, 4);
  }

  setupCauldron() {
    const { cauldronX, cauldronY, cauldronSize } = this.getLayoutMetrics();
    this.SIZES.CAULDRON = { width: cauldronSize, height: cauldronSize };

    this.cauldron = this.add.image(cauldronX, cauldronY, 'cauldron')
      .setDepth(10);

    this.smartScale(this.cauldron, 'cauldron');

    this.cauldronGlow = this.add.image(cauldronX, cauldronY, 'cauldron_glow')
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(11);

    this.cauldronGlow.setScale(this.cauldron.scaleX);

    const dropSize = Math.round(cauldronSize * 1.15);
    this.cauldronDropZone = this.add.zone(cauldronX, cauldronY, dropSize, dropSize)
      .setRectangleDropZone(dropSize, dropSize);

    this.dropZoneGraphics = this.add.graphics()
      .setPosition(cauldronX, cauldronY)
      .setDepth(9);
  }

  clearIngredientCards() {
    this.ingredientCards.forEach(card => {
      card.hintRing?.destroy();
      card.glowGraphics?.destroy();
      card.bgGraphics?.destroy();
      card.rarityDot?.destroy();
      card.nameText?.destroy();
      card.sprite?.destroy();
    });
    this.ingredientCards = [];
  }

  setupIngredientPanels() {
    if (!this.gameState || this.isGameComplete) return;

    const currentLevelRecipes = RECIPES[this.gameState.currentLevel] || RECIPES[1];
    const availableSet = new Set();
    currentLevelRecipes.forEach(recipe => {
      recipe.ingredients.forEach(ingredient => availableSet.add(ingredient));
    });

    this.availableIngredients = Array.from(availableSet);
    this.clearIngredientCards();

    const { width, height, isMobile, isTablet, cauldronY, cauldronSize, bottomSafe } = this.getLayoutMetrics();
    const count = this.availableIngredients.length;
    if (count === 0) return;

    const maxPerRow = isMobile
      ? Math.min(count === 4 ? 4 : 3, count)
      : isTablet
      ? Math.min(4, count)
      : Math.min(5, count);

    const rows = Math.ceil(count / maxPerRow);

    const shelfTop = cauldronY + cauldronSize * 0.52 + (isMobile ? 16 : 24);
    const shelfBottom = height - bottomSafe - 12;
    const shelfAvailH = Math.max(110, shelfBottom - shelfTop);
    const shelfAvailW = Math.max(240, width - (isMobile ? 28 : 80));

    const gapX = isMobile ? 10 : 18;
    const gapY = isMobile ? 10 : 14;

    const maxCardW = isMobile ? 96 : 112;
    const maxCardH = isMobile ? 92 : 108;

    const cardW = Math.min(maxCardW, Math.floor((shelfAvailW - gapX * (maxPerRow - 1)) / maxPerRow));
    const cardH = Math.min(maxCardH, Math.floor((shelfAvailH - gapY * (rows - 1)) / rows));

    const iconSize = Math.max(36, Math.min(58, Math.floor(Math.min(cardW * 0.58, cardH * 0.52))));
    this.SIZES.INGREDIENT = { width: iconSize, height: iconSize };

    const totalShelfH = rows * cardH + (rows - 1) * gapY;
    const startY = shelfTop + Math.max(0, (shelfAvailH - totalShelfH) / 2) + cardH / 2;

    this.availableIngredients.forEach((ingredientKey, index) => {
      const ingredientData = INGREDIENTS[ingredientKey];
      if (!ingredientData) {
        console.warn(`Missing ingredient data for: ${ingredientKey}`);
        return;
      }

      const row = Math.floor(index / maxPerRow);
      const col = index % maxPerRow;
      const itemsInRow = row === rows - 1 ? count - row * maxPerRow : maxPerRow;
      const rowWidth = itemsInRow * cardW + (itemsInRow - 1) * gapX;
      const rowStartX = width / 2 - rowWidth / 2 + cardW / 2;

      const x = rowStartX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const rarityHex = RARITY_COLORS[ingredientData.rarity] || RARITY_COLORS.common;
      const rarityColor = Phaser.Display.Color.HexStringToColor(rarityHex).color;

      const radius = 14;

      const glowGraphics = this.add.graphics().setDepth(4);
      glowGraphics.lineStyle(5, rarityColor, 0.18);
      glowGraphics.strokeRoundedRect(x - cardW / 2 - 2, y - cardH / 2 - 2, cardW + 4, cardH + 4, radius + 2);

      const bgGraphics = this.add.graphics().setDepth(5);
      const drawCardBg = (hovered = false) => {
        bgGraphics.clear();
        bgGraphics.fillStyle(hovered ? 0x09242e : 0x05181f, hovered ? 0.94 : 0.86);
        bgGraphics.fillRoundedRect(x - cardW / 2, y - cardH / 2, cardW, cardH, radius);
        bgGraphics.lineStyle(hovered ? 2.5 : 1.75, hovered ? 0x2dd4bf : rarityColor, hovered ? 1 : 0.85);
        bgGraphics.strokeRoundedRect(x - cardW / 2, y - cardH / 2, cardW, cardH, radius);
      };
      drawCardBg(false);

      const rarityDot = this.add.circle(
        x + cardW / 2 - 11,
        y - cardH / 2 + 11,
        4.5,
        rarityColor,
        0.95
      ).setDepth(6);

      const spriteY = y - cardH * 0.11;
      const sprite = this.add.image(x, spriteY, ingredientKey)
        .setDepth(7)
        .setInteractive({ draggable: true, useHandCursor: true })
        .setData('ingredientType', ingredientKey)
        .setData('originalX', x)
        .setData('originalY', spriteY)
        .setData('downX', x)
        .setData('downY', spriteY);

      const originalScale = this.smartScale(sprite, 'ingredient');
      sprite.setData('originalScale', originalScale);

      const nameText = this.add.text(x, y + cardH * 0.32, ingredientData.name, {
        fontSize: isMobile ? '11px' : '12px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        fontStyle: '600',
        color: '#ecfeff',
        align: 'center',
        wordWrap: { width: cardW - 12, useAdvancedWrap: true },
        shadow: {
          offsetX: 0,
          offsetY: 1,
          color: '#031014',
          blur: 3,
          fill: true
        }
      }).setOrigin(0.5).setDepth(6);

      sprite.on('pointerover', () => {
        if (this.draggedIngredient || this.isGameComplete) return;
        drawCardBg(true);
        this.tweens.killTweensOf(sprite);
        this.tweens.add({
          targets: sprite,
          scale: originalScale * this.SIZES.INGREDIENT_HOVER,
          y: spriteY - 4,
          duration: 140,
          ease: 'Back.easeOut'
        });
      });

      sprite.on('pointerout', () => {
        if (this.draggedIngredient === sprite) return;
        drawCardBg(false);
        this.tweens.killTweensOf(sprite);
        this.tweens.add({
          targets: sprite,
          scale: originalScale,
          y: spriteY,
          duration: 140,
          ease: 'Sine.easeOut'
        });
      });

      sprite.on('pointerdown', (pointer) => {
        sprite.setData('downX', pointer.x);
        sprite.setData('downY', pointer.y);
      });

      sprite.on('pointerup', (pointer) => {
        if (
          this.draggedIngredient ||
          this.isGameComplete ||
          this.isResolving ||
          this.isBrewingComplete ||
          this.gameState?.gamePhase !== 'playing' ||
          this.gameState?.showQuitModal
        ) {
          return;
        }
        const downX = sprite.getData('downX');
        const downY = sprite.getData('downY');
        const dist = Phaser.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
        if (dist < 10) {
          this.flyAndAddIngredient(sprite, ingredientKey);
        }
      });

      this.ingredientCards.push({
        key: ingredientKey,
        x,
        y,
        cardW,
        cardH,
        rarityColor,
        glowGraphics,
        bgGraphics,
        rarityDot,
        sprite,
        nameText
      });
    });
  }

  setupCurrentRecipe() {
    if (!this.gameState || this.isGameComplete) return;

    const currentLevel = this.gameState.currentLevel || 1;
    const recipes = RECIPES[currentLevel] || RECIPES[1];
    const completedInLevel = this.completedRecipes.get(currentLevel) || new Set();

    const remainingRecipes = recipes.filter(recipe => !completedInLevel.has(recipe.name));

    if (remainingRecipes.length === 0) {
      if (currentLevel === 4) {
        this.endGame();
        return;
      } else {
        this.autoAdvanceLevel();
        return;
      }
    }

    if (!this.currentRecipe || !remainingRecipes.find(r => r.name === this.currentRecipe.name)) {
      this.currentRecipe = remainingRecipes[Math.floor(Math.random() * remainingRecipes.length)];
    }

    if (this.setGameState && this.gameState?.currentRecipe?.name !== this.currentRecipe?.name) {
      this.setGameState(prev => ({
        ...prev,
        currentRecipe: this.currentRecipe,
        brewingSequence: [...this.ingredientSequence]
      }));
    }
  }

  autoAdvanceLevel() {
    if (this.setGameState && this.gameState && this.gameState.currentLevel < 4) {
      this.setGameState(prev => ({
        ...prev,
        currentLevel: prev.currentLevel + 1
      }));
    }
  }

  setupDragAndDrop() {
    this.input.on('dragstart', (pointer, gameObject) => {
      if (
        !gameObject.getData ||
        this.isGameComplete ||
        this.isResolving ||
        this.gameState?.gamePhase !== 'playing' ||
        this.gameState?.showQuitModal
      ) {
        return;
      }

      this.draggedIngredient = gameObject;
      this.children.bringToTop(gameObject);
      this.tweens.killTweensOf(gameObject);
      this.smartScale(gameObject, 'ingredient', 'hover');
      this.showDropZone(true);

      if (this.sounds?.ingredient_drop) {
        this.sounds.ingredient_drop.play();
      }
    });

    this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
      if (this.isGameComplete || this.draggedIngredient !== gameObject) return;
      gameObject.x = dragX;
      gameObject.y = dragY;
    });

    this.input.on('drop', (pointer, gameObject, dropZone) => {
      if (
        dropZone === this.cauldronDropZone &&
        !this.isGameComplete &&
        !this.isResolving &&
        !this.isBrewingComplete &&
        this.draggedIngredient === gameObject
      ) {
        const ingredientType = gameObject.getData('ingredientType');
        this.createFallingIngredient(gameObject, ingredientType);
        this.addIngredientToCauldron(ingredientType);
        gameObject.setPosition(
          gameObject.getData('originalX'),
          gameObject.getData('originalY')
        );
      }
    });

    this.input.on('dragend', (pointer, gameObject, dropped) => {
      if (gameObject.scene) {
        gameObject.clearTint();
        const originalScale = gameObject.getData('originalScale');
        if (originalScale) {
          gameObject.setScale(originalScale);
        }

        if (!dropped) {
          this.tweens.add({
            targets: gameObject,
            x: gameObject.getData('originalX'),
            y: gameObject.getData('originalY'),
            duration: 180,
            ease: 'Back.easeOut'
          });
        }
      }

      this.showDropZone(false);
      this.draggedIngredient = null;
    });
  }

  showDropZone(visible) {
    if (this.dropZoneTween) {
      this.dropZoneTween.stop();
      this.dropZoneTween = null;
    }
    this.dropZoneGraphics.clear();

    if (visible && !this.isGameComplete && this.cauldron) {
      const hex = this.currentRecipe?.color || '#2dd4bf';
      const ringColor = Phaser.Display.Color.HexStringToColor(hex).color;
      const radius = this.SIZES.CAULDRON.width * 0.58;

      this.dropZoneGraphics.setPosition(this.cauldron.x, this.cauldron.y);
      this.dropZoneGraphics.setScale(1);
      this.dropZoneGraphics.setAlpha(1);

      this.dropZoneGraphics.lineStyle(6, ringColor, 0.2);
      this.dropZoneGraphics.strokeCircle(0, 0, radius + 6);

      this.dropZoneGraphics.lineStyle(2.5, ringColor, 0.85);
      this.dropZoneGraphics.strokeCircle(0, 0, radius);

      this.dropZoneGraphics.lineStyle(1.5, 0x2dd4bf, 0.45);
      this.dropZoneGraphics.strokeCircle(0, 0, radius - 8);

      this.dropZoneTween = this.tweens.add({
        targets: this.dropZoneGraphics,
        scale: { from: 0.96, to: 1.06 },
        alpha: { from: 0.7, to: 1 },
        duration: 650,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  flyAndAddIngredient(originalSprite, ingredientType) {
    if (this.sounds?.ingredient_drop) {
      this.sounds.ingredient_drop.play();
    }
    this.createFallingIngredient(originalSprite, ingredientType, 320);
    this.addIngredientToCauldron(ingredientType);
  }

  createFallingIngredient(originalSprite, ingredientType, duration = 420) {
    const fallingSprite = this.add.image(originalSprite.x, originalSprite.y, ingredientType)
      .setDepth(20);
    this.smartScale(fallingSprite, 'ingredient');

    this.tweens.add({
      targets: fallingSprite,
      x: this.cauldron.x,
      y: this.cauldron.y - 10,
      scale: fallingSprite.scaleX * 0.45,
      alpha: 0.2,
      duration,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        fallingSprite.destroy();
      }
    });
  }

  addIngredientToCauldron(ingredientType) {
    if (this.isGameComplete || this.isResolving || this.isBrewingComplete || !this.currentRecipe) return;
    if (this.ingredientSequence.length >= this.currentRecipe.ingredients.length) return;

    this.ingredientSequence.push(ingredientType);
    this.createBrewingEffect();
    this.updateCauldronState();

    if (this.setGameState) {
      this.setGameState(prev => ({
        ...prev,
        brewingSequence: [...this.ingredientSequence]
      }));
    }

    if (this.sounds?.brewing_sound) {
      this.sounds.brewing_sound.play();
    }

    if (this.ingredientSequence.length === this.currentRecipe.ingredients.length) {
      this.isResolving = true;
      this.time.delayedCall(650, () => {
        this.checkRecipeCompletion();
      });
    }
  }

  undoLast() {
    if (
      this.isGameComplete ||
      this.isResolving ||
      this.isBrewingComplete ||
      this.ingredientSequence.length === 0
    ) {
      return;
    }

    this.ingredientSequence.pop();
    this.updateCauldronState();

    if (this.setGameState) {
      this.setGameState(prev => ({
        ...prev,
        brewingSequence: [...this.ingredientSequence]
      }));
    }
  }

  highlightHint() {
    if (this.isGameComplete || this.isResolving || !this.currentRecipe) return;

    const nextIndex = this.ingredientSequence.length;
    const nextKey = this.currentRecipe.ingredients[nextIndex];
    if (!nextKey) return;

    const card = this.ingredientCards.find(c => c.key === nextKey);
    if (!card) return;

    const ring = this.add.graphics().setDepth(15);
    ring.lineStyle(3, 0xe8a85a, 0.95);
    ring.strokeRoundedRect(-card.cardW / 2 - 4, -card.cardH / 2 - 4, card.cardW + 8, card.cardH + 8, 16);
    ring.setPosition(card.x, card.y);

    this.tweens.add({
      targets: ring,
      scale: { from: 0.96, to: 1.1 },
      alpha: { from: 1, to: 0.15 },
      duration: 380,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        ring.destroy();
      }
    });

    const baseScale = card.sprite.getData('originalScale');
    this.tweens.add({
      targets: card.sprite,
      scale: baseScale * 1.2,
      duration: 220,
      yoyo: true,
      repeat: 1,
      ease: 'Back.easeOut'
    });
  }

  createBrewingEffect() {
    const bubbleEmitter = this.add.particles(
      this.cauldron.x,
      this.cauldron.y - 25,
      'bubble',
      {
        speed: { min: 20, max: 60 },
        scale: {
          start: 0.1 * this.cauldron.scaleX,
          end: 0.35 * this.cauldron.scaleX
        },
        alpha: { start: 0.9, end: 0 },
        lifespan: 1200,
        quantity: 5,
        blendMode: 'ADD'
      }
    );

    const sparkEmitter = this.add.particles(this.cauldron.x, this.cauldron.y, 'spark', {
      speed: { min: 45, max: 130 },
      scale: {
        start: 0.2 * this.cauldron.scaleX,
        end: 0
      },
      alpha: { start: 1, end: 0 },
      lifespan: 700,
      quantity: 8,
      tint: [0x2dd4bf, 0xe8a85a, 0xf3c98b, 0x14b8a6]
    });

    this.particleEmitters.push(bubbleEmitter, sparkEmitter);

    this.time.delayedCall(1200, () => {
      bubbleEmitter.destroy();
      sparkEmitter.destroy();
      this.particleEmitters = this.particleEmitters.filter(
        e => e !== bubbleEmitter && e !== sparkEmitter
      );
    });
  }

  updateCauldronState() {
    if (!this.currentRecipe || !this.cauldronGlow) return;

    this.tweens.killTweensOf(this.cauldronGlow);

    if (this.ingredientSequence.length === 0) {
      this.cauldronGlow.setAlpha(0);
      this.cauldronGlow.setScale(this.cauldron.scaleX);
      return;
    }

    const progress = this.ingredientSequence.length / this.currentRecipe.ingredients.length;
    this.cauldronGlow.setAlpha(Math.min(0.9, progress * 0.9));

    const recipeColor = Phaser.Display.Color.HexStringToColor(this.currentRecipe.color || '#2dd4bf');
    this.cauldronGlow.setTint(recipeColor.color);

    this.tweens.add({
      targets: this.cauldronGlow,
      scaleX: this.cauldron.scaleX * 0.95,
      scaleY: this.cauldron.scaleY * 0.95,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  checkRecipeCompletion() {
    if (this.isGameComplete || !this.currentRecipe) {
      this.isResolving = false;
      return;
    }

    const isCorrect =
      this.ingredientSequence.length === this.currentRecipe.ingredients.length &&
      this.ingredientSequence.every(
        (ingredient, index) => ingredient === this.currentRecipe.ingredients[index]
      );

    if (isCorrect) {
      this.completePotion();
    } else {
      this.failPotion();
    }
  }

  serializeCompletedRecipes() {
    const out = { 1: [], 2: [], 3: [], 4: [] };
    for (let lvl = 1; lvl <= 4; lvl++) {
      const set = this.completedRecipes.get(lvl);
      if (set) {
        out[lvl] = Array.from(set);
      }
    }
    return out;
  }

  completePotion() {
    if (this.isGameComplete || !this.currentRecipe) return;

    this.isBrewingComplete = true;
    this.isResolving = true;

    const currentLevel = this.gameState?.currentLevel || 1;
    const completedInLevel = this.completedRecipes.get(currentLevel) || new Set();
    completedInLevel.add(this.currentRecipe.name);
    this.completedRecipes.set(currentLevel, completedInLevel);

    this.createSuccessEffect();

    if (this.onParticleEffect) {
      this.onParticleEffect('success');
    }

    if (this.sounds?.success_sound) {
      this.sounds.success_sound.play();
    }

    const recipesInLevel = RECIPES[currentLevel] || [];
    const allLevelRecipesDone = completedInLevel.size >= recipesInLevel.length;
    const isFinalVictory = currentLevel === 4 && allLevelRecipesDone;
    let didLevelUp = false;

    if (this.setGameState && this.gameState) {
      const earnedPoints = this.currentRecipe.points;
      const recipeName = this.currentRecipe.name;
      const newScore = (this.gameState.score || 0) + earnedPoints;
      const currentLevelReq = LEVEL_REQUIREMENTS[currentLevel];
      const shouldLevelUp =
        currentLevel < 4 && (allLevelRecipesDone || newScore >= currentLevelReq.target);
      didLevelUp = shouldLevelUp;
      const completedObj = this.serializeCompletedRecipes();

      this.setGameState(prev => {
        const nextStreak = (prev.streak || 0) + 1;
        const nextBest = Math.max(prev.bestStreak || 0, nextStreak);
        return {
          ...prev,
          score: (prev.score || 0) + earnedPoints,
          streak: nextStreak,
          bestStreak: nextBest,
          potionsBrewed: (prev.potionsBrewed || 0) + 1,
          completedRecipes: completedObj,
          brewingSequence: [...this.ingredientSequence],
          currentLevel: shouldLevelUp ? prev.currentLevel + 1 : prev.currentLevel,
          lastEvent: {
            type: 'success',
            recipe: recipeName,
            points: earnedPoints,
            streak: nextStreak,
            timestamp: Date.now()
          }
        };
      });
    }

    if (isFinalVictory || this.checkGameCompletion()) {
      this.time.delayedCall(1500, () => {
        this.endGame();
      });
    } else if (!didLevelUp) {
      this.time.delayedCall(1200, () => {
        this.nextPotion();
      });
    }
  }

  checkGameCompletion() {
    const completedInLevel4 = this.completedRecipes.get(4) || new Set();
    return this.gameState?.currentLevel === 4 && completedInLevel4.size >= RECIPES[4].length;
  }

  createSuccessEffect() {
    const explosionEmitter = this.add.particles(this.cauldron.x, this.cauldron.y, 'star_particle', {
      speed: { min: 100, max: 280 },
      scale: {
        start: 0.3 * this.cauldron.scaleX,
        end: 0
      },
      alpha: { start: 1, end: 0 },
      lifespan: 1400,
      quantity: 28,
      tint: [0x2dd4bf, 0xe8a85a, 0xf3c98b, 0x14b8a6],
      blendMode: 'ADD'
    });

    this.particleEmitters.push(explosionEmitter);

    const pointsText = this.add.text(
      this.cauldron.x,
      this.cauldron.y - this.SIZES.CAULDRON.height * 0.48,
      `+${this.currentRecipe.points}`,
      {
        fontSize: '26px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontStyle: '700',
        color: '#2dd4bf',
        stroke: '#031014',
        strokeThickness: 3
      }
    ).setOrigin(0.5).setDepth(30);

    this.tweens.add({
      targets: pointsText,
      y: pointsText.y - 45,
      alpha: { from: 1, to: 0 },
      scale: { from: 0.9, to: 1.3 },
      duration: 1200,
      ease: 'Power2',
      onComplete: () => {
        pointsText.destroy();
      }
    });

    this.time.delayedCall(1500, () => {
      explosionEmitter.destroy();
      this.particleEmitters = this.particleEmitters.filter(e => e !== explosionEmitter);
    });
  }

  failPotion() {
    if (this.isGameComplete) return;

    this.isResolving = true;

    if (this.setGameState) {
      const recipeName = this.currentRecipe?.name;
      this.setGameState(prev => ({
        ...prev,
        streak: 0,
        failedBrews: (prev.failedBrews || 0) + 1,
        brewingSequence: [],
        lastEvent: {
          type: 'fail',
          recipe: recipeName,
          timestamp: Date.now()
        }
      }));
    }

    const smokeEmitter = this.add.particles(this.cauldron.x, this.cauldron.y - 20, 'bubble', {
      speed: { min: 30, max: 80 },
      scale: {
        start: 0.25 * this.cauldron.scaleX,
        end: 0.7 * this.cauldron.scaleX
      },
      alpha: { start: 0.7, end: 0 },
      lifespan: 1000,
      quantity: 14,
      tint: 0x64748b
    });

    this.particleEmitters.push(smokeEmitter);

    if (this.sounds?.fail_sound) {
      this.sounds.fail_sound.play();
    }

    const failText = this.add.text(
      this.cauldron.x,
      this.cauldron.y - this.SIZES.CAULDRON.height * 0.48,
      'Wrong Sequence!',
      {
        fontSize: '20px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontStyle: '700',
        color: '#fb7185',
        stroke: '#031014',
        strokeThickness: 3
      }
    ).setOrigin(0.5).setDepth(30);

    this.cameras.main.shake(350, 0.012);

    this.tweens.add({
      targets: failText,
      y: failText.y - 28,
      alpha: { from: 1, to: 0 },
      duration: 950,
      ease: 'Power2',
      onComplete: () => {
        failText.destroy();
      }
    });

    this.time.delayedCall(950, () => {
      smokeEmitter.destroy();
      this.particleEmitters = this.particleEmitters.filter(e => e !== smokeEmitter);
      this.resetCauldron();
    });
  }

  resetCauldron() {
    if (this.isGameComplete) return;

    this.ingredientSequence = [];
    this.isBrewingComplete = false;
    this.isResolving = false;

    if (this.cauldronGlow && this.cauldron) {
      this.tweens.killTweensOf(this.cauldronGlow);
      this.cauldronGlow.setAlpha(0);
      this.cauldronGlow.setScale(this.cauldron.scaleX);
    }

    if (this.setGameState) {
      this.setGameState(prev => ({
        ...prev,
        brewingSequence: []
      }));
    }

    this.setupCurrentRecipe();
  }

  nextPotion() {
    if (this.isGameComplete) return;
    this.resetCauldron();
  }

  handleLevelChange() {
    if (this.isGameComplete) return;

    this.resetCauldron();
    this.handleResize();

    const level = this.gameState?.currentLevel || 1;
    const title = LEVEL_REQUIREMENTS[level]?.title || '';

    const levelUpText = this.add.text(
      this.cameras.main.width / 2,
      this.cauldron.y - 20,
      `LEVEL ${level}\n${title}`,
      {
        fontSize: '28px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontStyle: '700',
        color: '#f3c98b',
        stroke: '#031014',
        strokeThickness: 4,
        align: 'center'
      }
    ).setOrigin(0.5).setAlpha(0).setDepth(35);

    this.tweens.add({
      targets: levelUpText,
      alpha: 1,
      scale: { from: 0.5, to: 1 },
      duration: 600,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(1400, () => {
          this.tweens.add({
            targets: levelUpText,
            alpha: 0,
            scale: 0.8,
            duration: 400,
            onComplete: () => levelUpText.destroy()
          });
        });
      }
    });
  }

  handleResize() {
    if (this.isGameComplete) return;

    const { cauldronX, cauldronY, cauldronSize } = this.getLayoutMetrics();
    this.SIZES.CAULDRON = { width: cauldronSize, height: cauldronSize };

    if (this.cauldron) {
      this.cauldron.setPosition(cauldronX, cauldronY);
      this.smartScale(this.cauldron, 'cauldron');
    }

    if (this.cauldronGlow && this.cauldron) {
      this.cauldronGlow.setPosition(cauldronX, cauldronY);
      this.cauldronGlow.setScale(this.cauldron.scaleX);
    }

    if (this.cauldronDropZone) {
      const dropSize = Math.round(cauldronSize * 1.15);
      this.cauldronDropZone.setPosition(cauldronX, cauldronY);
      this.cauldronDropZone.setSize(dropSize, dropSize);
      if (this.cauldronDropZone.input?.hitArea?.setTo) {
        this.cauldronDropZone.input.hitArea.setTo(-dropSize / 2, -dropSize / 2, dropSize, dropSize);
      }
    }

    if (this.dropZoneGraphics) {
      this.dropZoneGraphics.setPosition(cauldronX, cauldronY);
    }

    this.setupIngredientPanels();
  }

  endGame() {
    if (this.isGameComplete) return;

    this.isGameComplete = true;
    this.isResolving = false;
    this.input.enabled = false;

    this.particleEmitters.forEach(emitter => {
      if (emitter && emitter.destroy) {
        emitter.destroy();
      }
    });
    this.particleEmitters = [];

    if (this.sounds?.victory_sound) {
      this.sounds.victory_sound.play();
    }

    const grandFinaleEmitter = this.add.particles(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      'star_particle',
      {
        speed: { min: 180, max: 380 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 2500,
        quantity: 45,
        tint: [0x2dd4bf, 0xe8a85a, 0xf3c98b, 0x14b8a6, 0x38bdf8],
        blendMode: 'ADD'
      }
    );

    this.time.delayedCall(3000, () => {
      grandFinaleEmitter.destroy();
    });

    if (this.setGameState) {
      this.setGameState(prev => ({
        ...prev,
        gamePhase: 'completed'
      }));
    }
  }

  restartGame() {
    this.isGameComplete = false;
    this.isResolving = false;
    this.isBrewingComplete = false;
    this.completedRecipes.clear();
    this.initializeRecipeTracking();
    this.currentRecipe = null;
    this.ingredientSequence = [];
    this.availableIngredients = [];
    this.ingredientCards = [];

    this.input.enabled = true;

    if (this.scene.isPaused()) {
      this.scene.resume();
    }

    const resetState = {
      ...(this.gameState || {}),
      currentLevel: 1,
      score: 0,
      streak: 0,
      bestStreak: this.gameState?.bestStreak || 0,
      potionsBrewed: 0,
      failedBrews: 0,
      currentRecipe: null,
      brewingSequence: [],
      completedRecipes: { 1: [], 2: [], 3: [], 4: [] },
      gamePhase: 'playing',
      showQuitModal: false,
      lastEvent: null
    };
    this.gameState = resetState;

    if (this.setGameState) {
      this.setGameState(prev => ({
        ...prev,
        ...resetState,
        bestStreak: prev?.bestStreak || 0
      }));
    }

    this.scene.restart();
  }

  setupParticleEffects() {
    this.particleEmitters = [];
  }

  setupAudio() {
    this.sounds = {
      ingredient_drop: this.sound.add('ingredient_drop', { volume: 0.3 }),
      brewing_sound: this.sound.add('brewing_sound', { volume: 0.2 }),
      success_sound: this.sound.add('success_sound', { volume: 0.4 }),
      fail_sound: this.sound.add('fail_sound', { volume: 0.3 }),
      victory_sound: this.sound.add('victory_sound', { volume: 0.5 })
    };
    this.sound.mute = Boolean(this.gameState?.isMuted);
  }

  setupInputHandlers() {
    this.input.keyboard.on('keydown-R', () => {
      if (!this.isGameComplete && this.gameState?.gamePhase === 'playing') {
        this.resetCauldron();
      }
    });

    this.input.keyboard.on('keydown-Z', () => {
      if (!this.isGameComplete && this.gameState?.gamePhase === 'playing') {
        this.undoLast();
      }
    });

    this.input.keyboard.on('keydown-H', () => {
      if (!this.isGameComplete && this.gameState?.gamePhase === 'playing') {
        this.highlightHint();
      }
    });

    this.input.keyboard.on('keydown-P', () => {
      if (!this.isGameComplete) {
        this.togglePause();
      }
    });

    this.input.keyboard.on('keydown-ESC', () => {
      if (!this.isGameComplete && this.setGameState) {
        this.setGameState(prev => ({
          ...prev,
          showQuitModal: !prev.showQuitModal
        }));
      }
    });
  }

  update() {}

  destroy() {
    if (this.dropZoneTween) {
      this.dropZoneTween.stop();
      this.dropZoneTween = null;
    }

    this.particleEmitters.forEach(emitter => {
      if (emitter && emitter.destroy) {
        emitter.destroy();
      }
    });
    this.particleEmitters = [];

    this.tweens.killAll();
  }
}
