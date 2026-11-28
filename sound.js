const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
    if (!enabled) return;
    ensureCtx();
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const c = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#00f3ff', '#b026ff', '#00ff9d', '#ffb800', '#ff3366'];
    const particles = Array.from({ length: 75 }, () => ({
      x: canvas.width / 2,
      y: canvas.height / 2.2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.85) * 13,
      size: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));

    function frame() {
      c.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach(p => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.life -= 0.018;
        c.globalAlpha = Math.max(0, p.life);
        c.fillStyle = p.color;
        c.fillRect(p.x, p.y, p.size, p.size);
      });
      if (alive) requestAnimationFrame(frame);
      else c.clearRect(0, 0, canvas.width, canvas.height);
    }
    frame();
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled: () => enabled,
    drop() { tone(520, 0.09, 'triangle', 0.08); tone(760, 0.08, 'sine', 0.05, 0.04); },
    chime() { tone(660, 0.14, 'sine', 0.08); tone(880, 0.18, 'sine', 0.07, 0.08); },
    denied() { tone(180, 0.16, 'sawtooth', 0.08); tone(140, 0.2, 'sawtooth', 0.07, 0.1); },
    critical() { tone(440, 0.12, 'square', 0.06); tone(392, 0.18, 'square', 0.06, 0.14); },
    celebrate() {
      tone(523.25, 0.14, 'triangle', 0.09, 0);
      tone(659.25, 0.14, 'triangle', 0.09, 0.09);
      tone(783.99, 0.18, 'triangle', 0.09, 0.18);
      tone(1046.5, 0.32, 'sine', 0.1, 0.27);
      launchConfetti();
    }
  };
})();
