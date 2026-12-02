(() => {
  'use strict';

  const SOUND_STORAGE_KEY = 'portal_operacoes_sound_v2';

  class SoundFXController {
    constructor() {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      this.enabled = saved === null ? true : saved === 'true';
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem(SOUND_STORAGE_KEY, String(this.enabled));
      if (this.enabled) this.drop();
      return this.enabled;
    }

    playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {
        // Ignora bloqueio de autoplay antes da primeira interação
      }
    }

    drop() {
      this.playTone(520, 0.07, 'sine', 0.06, 0);
    }

    chime() {
      this.playTone(587.33, 0.11, 'triangle', 0.08, 0);
      this.playTone(880.0, 0.16, 'triangle', 0.08, 0.07);
    }

    denied() {
      this.playTone(190, 0.12, 'sawtooth', 0.07, 0);
      this.playTone(145, 0.16, 'sawtooth', 0.07, 0.09);
    }

    critical() {
      this.playTone(740, 0.1, 'square', 0.05, 0);
      this.playTone(622, 0.12, 'square', 0.05, 0.11);
      this.playTone(740, 0.14, 'square', 0.05, 0.22);
    }

    celebrate() {
      this.playTone(523.25, 0.1, 'triangle', 0.09, 0);
      this.playTone(659.25, 0.1, 'triangle', 0.09, 0.08);
      this.playTone(783.99, 0.12, 'triangle', 0.09, 0.16);
      this.playTone(1046.5, 0.26, 'triangle', 0.1, 0.25);
      this.launchConfetti();
    }

    launchConfetti() {
      const canvas = document.getElementById('confetti-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const colors = ['#00f3ff', '#a855f7', '#10b981', '#f59e0b', '#ec4899', '#38bdf8'];
      const pieces = Array.from({ length: 85 }, () => ({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.4,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 4,
        vy: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)]
      }));

      let frame = 0;
      const maxFrames = 140;

      function tick() {
        frame++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        });

        if (frame < maxFrames) {
          requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      requestAnimationFrame(tick);
    }
  }

  window.SoundFX = new SoundFXController();
})();
