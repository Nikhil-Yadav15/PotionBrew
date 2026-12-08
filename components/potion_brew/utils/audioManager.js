export class AudioManager {
  constructor() {
    this.sounds = {};
    this.enabled = true;
  }

  loadSounds() {
    if (typeof Audio === 'undefined') return;

    this.sounds = {
      drop: new Audio('/audio/ingredient_drop.mp3'),
      brew: new Audio('/audio/brewing.mp3'),
      success: new Audio('/audio/potion_complete.mp3'),
      fail: new Audio('/audio/fail.mp3'),
      victory: new Audio('/audio/victory.mp3'),
      level_up: new Audio('/audio/success.mp3'),
    };

    Object.values(this.sounds).forEach((sound) => {
      sound.volume = 0.3;
    });
  }

  play(soundName) {
    if (this.enabled && this.sounds[soundName]) {
      this.sounds[soundName].currentTime = 0;
      this.sounds[soundName]
        .play()
        .catch((e) => console.log('Audio play failed:', e));
    }
  }

  toggle() {
    this.enabled = !this.enabled;
  }

  setMuted(muted) {
    this.enabled = !Boolean(muted);
  }

  isMuted() {
    return !this.enabled;
  }
}

export const audioManager = new AudioManager();
