/**
 * creditsManager.js — Unified About & Growtopia-Inspired Rolling Credits System for UBLiVE.
 * Combines Project Mission, Thesis Details, Creator Attributions, and Rolling Credits
 * with smooth auto-scrolling, speed-up on hold/drag, and retro sparkles.
 */

class CreditsManager {
  constructor() {
    this.modal = null;
    this.scroller = null;
    this.content = null;
    this.activeTab = 'credits';
    this.isPlaying = false;
    this.isFastForward = false;
    this.speed = 40; // pixels per second
    this.fastSpeed = 160;
    this.currentY = 0;
    this.maxScroll = 0;
    this.lastTime = 0;
    this.animFrameId = null;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;

    this.modal = document.getElementById('credits-modal');
    this.scroller = document.getElementById('credits-scroller');
    this.content = document.getElementById('credits-roll-content');
    this.closeBtn = document.getElementById('close-credits-btn');

    if (!this.modal) return;

    // Tab switching
    this.modal.querySelectorAll('.credits-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        this.switchTab(tab);
      });
    });

    // Jump-to-credits button from About tab
    document.getElementById('about-to-credits-btn')?.addEventListener('click', () => {
      this.switchTab('credits');
    });

    // Close button
    this.closeBtn?.addEventListener('click', () => this.close());

    // Hold anywhere on the credits screen to fast-forward (just like in Growtopia!)
    this.scroller?.addEventListener('mousedown', (e) => {
      if (e.target.closest('.credits-tab-btn')) return;
      this.isFastForward = true;
      this._spawnSparkle(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => { this.isFastForward = false; });

    this.scroller?.addEventListener('touchstart', (e) => {
      if (e.target.closest('.credits-tab-btn')) return;
      this.isFastForward = true;
      if (e.touches[0]) this._spawnSparkle(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('touchend', () => { this.isFastForward = false; });

    // Mouse wheel manual scrolling
    this.scroller?.addEventListener('wheel', (e) => {
      this.currentY += e.deltaY * 0.8;
      this._clampAndApplyPosition();
    }, { passive: true });
  }

  switchTab(tab) {
    this.activeTab = tab;
    if (!this.modal) return;

    // Update tab buttons
    this.modal.querySelectorAll('.credits-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
    });

    // Toggle panels
    const creditsPanel = document.getElementById('credits-tab-roll');
    const aboutPanel = document.getElementById('credits-tab-about');

    if (creditsPanel) creditsPanel.classList.toggle('hidden', tab !== 'credits');
    if (aboutPanel) aboutPanel.classList.toggle('hidden', tab !== 'about');

    if (tab === 'credits') {
      this.restart();
    } else {
      this.pause();
    }
  }

  open(tab = 'credits') {
    this.init();
    if (!this.modal) return;
    this.modal.classList.remove('hidden');
    this.switchTab(tab);
  }

  close() {
    if (!this.modal) return;
    this.pause();
    this.modal.classList.add('hidden');
  }

  play() {
    if (this.isPlaying || this.activeTab !== 'credits') return;
    this.isPlaying = true;
    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  pause() {
    this.isPlaying = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  restart() {
    if (!this.scroller || !this.content) return;
    const scrollerHeight = this.scroller.clientHeight || 500;
    this.currentY = -scrollerHeight * 0.65;
    this._clampAndApplyPosition();
    this.play();
  }

  _loop(now) {
    if (!this.isPlaying) return;

    const delta = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    const currentSpeed = this.isFastForward ? this.fastSpeed : this.speed;
    this.currentY += currentSpeed * delta;

    const contentHeight = this.content?.clientHeight || 2000;
    const scrollerHeight = this.scroller?.clientHeight || 500;
    this.maxScroll = contentHeight + scrollerHeight * 0.2;

    if (this.currentY >= this.maxScroll) {
      this.currentY = this.maxScroll;
      this._clampAndApplyPosition();
      this.pause();
      return;
    }

    this._clampAndApplyPosition();
    this.animFrameId = requestAnimationFrame(t => this._loop(t));
  }

  _clampAndApplyPosition() {
    if (!this.content) return;
    this.content.style.transform = `translate3d(0, ${-this.currentY}px, 0)`;
  }

  _spawnSparkle(x, y) {
    const star = document.createElement('div');
    star.className = 'gt-sparkle';
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    const icons = ['✨', '⭐', '🌟', '💎', '🎉', '📚'];
    star.textContent = icons[Math.floor(Math.random() * icons.length)];
    document.body.appendChild(star);
    setTimeout(() => star.remove(), 750);
  }
}

export const creditsManager = new CreditsManager();
