// 皮倫特星球素養搶答大作戰｜Web Audio 即時競賽音效庫 (quiz-battle/battle_audio.js)
(function () {
  let ac = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }

  function tone(freq, dur, vol = 0.16, opts = {}) {
    const ctx = ensure();
    if (!ctx) return;
    const t = ctx.currentTime + (opts.delay || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opts.type || 'triangle';
    o.frequency.setValueAtTime(freq, t);
    if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  function noise(dur, vol = 0.12, freq = 1400, delay = 0) {
    const ctx = ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const len = Math.max(256, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(ctx.destination);
    s.start(t);
  }

  window.BATTLE_AUDIO = {
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },
    join: () => { tone(523.25, 0.12, 0.14, { type: 'sine', slideTo: 784 }); },
    start: () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.28, 0.16, { delay: i * 0.09 })); },
    tick: () => { tone(880, 0.06, 0.12, { type: 'square' }); },
    correct: (streak = 1) => {
      const lift = Math.min(6, streak) * 35;
      [587.3 + lift, 739.9 + lift, 880 + lift, 1174.6 + lift].forEach((f, i) => tone(f, 0.26, 0.16, { delay: i * 0.055 }));
    },
    wrong: () => {
      tone(280, 0.22, 0.15, { type: 'sawtooth', slideTo: 150 });
      tone(190, 0.26, 0.12, { type: 'triangle', delay: 0.12, slideTo: 120 });
    },
    powerDouble: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.34, 0.17, { type: 'sine', delay: i * 0.055 }));
    },
    powerRush: () => {
      [0, 0.14, 0.28].forEach((d) => {
        tone(640, 0.11, 0.17, { type: 'sawtooth', slideTo: 920, delay: d });
      });
    },
    powerFog: () => {
      noise(0.55, 0.18, 900, 0);
      tone(320, 0.45, 0.11, { type: 'sine', slideTo: 180 });
    },
    wipe: (step = 1) => {
      noise(0.08, 0.12, 2200 + step * 350, 0);
      tone(520 + step * 110, 0.09, 0.11, { type: 'sine', slideTo: 720 + step * 120 });
    },
    podiumStep: (rank = 3) => {
      const base = rank === 1 ? 659.25 : (rank === 2 ? 587.3 : 523.25);
      [base, base * 1.25, base * 1.5].forEach((f, i) => tone(f, 0.4, 0.18, { delay: i * 0.08 }));
    },
    fanfare: () => {
      const seq = [
        [523.25, 0], [523.25, 0.14], [523.25, 0.28],
        [659.25, 0.42], [783.99, 0.62], [659.25, 0.80], [1046.5, 0.96]
      ];
      seq.forEach(([f, d]) => tone(f, d > 0.9 ? 0.95 : 0.24, 0.18, { type: 'triangle', delay: d }));
    }
  };
})();
