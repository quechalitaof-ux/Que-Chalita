import { Howl } from 'howler';

class AudioManager {
  constructor() {
    this.muted = false;
    this.sounds = null;
    this.initialized = false;
  }

  init() {
    // We use a sprite map to load just one audio file
    this.sounds = new Howl({
      src: ['/src/assets/audio/ui-sprite.webm', '/src/assets/audio/ui-sprite.mp3'], // mock paths
      sprite: {
        click: [0, 200],
        hover: [300, 150],
        success: [600, 500]
      },
      volume: 0.3
    });
    this.initialized = true;
    this.attachGlobalListeners();
  }

  play(spriteName) {
    if (this.muted || !this.initialized) return;
    this.sounds.play(spriteName);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  attachGlobalListeners() {
    // Only attach sounds to elements with data-sound attribute
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-sound-click]');
      if (target) {
        this.play(target.getAttribute('data-sound-click') || 'click');
      }
    });

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-sound-hover]');
      if (target) {
        this.play(target.getAttribute('data-sound-hover') || 'hover');
      }
    });
  }
}

export const audioManager = new AudioManager();
