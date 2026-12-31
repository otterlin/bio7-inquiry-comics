// 皮倫特星球互動探究試片室 v2.1｜全 7 段雙軌聲音引擎 (theater/audio.js)
// Track A: 原片風格 Web Audio 四角色語音合成 ＋ 7 種情緒轉折配樂 ＋ 22 種擬真環境音效庫
// Track B: 一鍵切換 Web Speech API 繁中語音朗讀（zh-TW）
// 支援「角色與音效」與「情境配樂」獨立雙滑桿（localStorage 記憶）

(function () {
  const STORE_KEY = 'pierent_theater_audio_v2';

  const state = {
    voiceMode: 'synth', // 'synth' | 'tts'
    fxVol: 75,          // 0..100
    bgmVol: 65,         // 0..100
    muted: false,
    theme: 'pit',       // 'pit' | 'space' | 'earth' | 'travel' | 'reel' | 'sunset' | 'night' | 'dawn'
    speaking: false
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (saved.voiceMode === 'tts' || saved.voiceMode === 'synth') state.voiceMode = saved.voiceMode;
    if (typeof saved.fxVol === 'number') state.fxVol = Math.max(0, Math.min(100, saved.fxVol));
    if (typeof saved.bgmVol === 'number') state.bgmVol = Math.max(0, Math.min(100, saved.bgmVol));
    if (typeof saved.muted === 'boolean') state.muted = saved.muted;
  } catch (e) {}

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        voiceMode: state.voiceMode, fxVol: state.fxVol, bgmVol: state.bgmVol, muted: state.muted
      }));
    } catch (e) {}
  }

  let ac = null, fxBus = null, bgmBus = null, bgmTimer = null, bgmStep = 0;

  function ensure() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      fxBus = ac.createGain();
      bgmBus = ac.createGain();
      fxBus.connect(ac.destination);
      bgmBus.connect(ac.destination);
      applyGains();
    }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }

  function applyGains() {
    if (!ac) return;
    const t = ac.currentTime;
    const fv = state.muted ? 0 : (state.fxVol / 100) * 0.9;
    const duck = state.speaking ? 0.44 : 1.0;
    const bv = state.muted ? 0 : (state.bgmVol / 100) * 0.45 * duck;
    fxBus.gain.setTargetAtTime(fv, t, 0.04);
    bgmBus.gain.setTargetAtTime(bv, t, 0.14);
  }

  function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function tone(freq, dur, vol, opts = {}) {
    if (!ensure() || state.muted) return;
    const t = ac.currentTime + (opts.delay || 0);
    const bus = opts.bus === 'bgm' ? bgmBus : fxBus;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opts.slideTo) {
      o.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slideTo), t + dur);
    }
    if (opts.vib) {
      const lfo = ac.createOscillator(), lg = ac.createGain();
      lfo.frequency.value = 5.6;
      lg.gain.value = freq * opts.vib;
      lfo.connect(lg).connect(o.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.05);
    }
    const atk = opts.atk ?? 0.02;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    if (opts.cut) {
      const f = ac.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = opts.cut;
      o.connect(f).connect(g);
    } else {
      o.connect(g);
    }
    g.connect(bus);

    if (opts.echo && ac.createDelay) {
      const d = ac.createDelay(), dg = ac.createGain();
      d.delayTime.value = 0.17; dg.gain.value = 0.14;
      g.connect(d).connect(dg).connect(bus);
    }

    o.start(t);
    o.stop(t + dur + 0.06);
  }

  function noiseBurst(dur, vol, freq, q = 1.6, delay = 0) {
    if (!ensure() || state.muted) return;
    const t = ac.currentTime + delay;
    const len = Math.max(256, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const flt = ac.createBiquadFilter();
    flt.type = 'bandpass'; flt.frequency.value = freq; flt.Q.value = q;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt).connect(g).connect(fxBus);
    src.start(t);
  }

  // ── Character Synth Voices (Matching ang7946.github.io/demo/ personality!) ──
  const VOICE_SPEC = {
    maple: { base: 208, per: 88, type: 'triangle', echo: true,  cut: 1600, ttsPitch: 0.85, ttsRate: 0.96 },
    guo:   { base: 318, per: 82, type: 'triangle', vib: 0.014,  cut: 2400, ttsPitch: 1.08, ttsRate: 1.00 },
    lian:  { base: 282, per: 76, type: 'sine',     accent: true, cut: 2200, ttsPitch: 1.02, ttsRate: 1.04 },
    man:   { base: 405, per: 72, type: 'sine',     chirp: true,  cut: 3000, ttsPitch: 1.24, ttsRate: 1.06 }
  };
  const GUO_HUM = [1.0, 1.12, 1.06, 1.19, 1.12, 0.94];

  function synthSyllable(who, idx, total, ch, punct) {
    if (state.voiceMode !== 'synth' || state.muted) return;
    const sp = VOICE_SPEC[who] || VOICE_SPEC.maple;
    let f = sp.base;
    let dur = sp.per / 1000 * 1.15;
    let vol = 0.13;
    const code = ch.charCodeAt(0);
    const contour = [0.95, 1.04, 1.12, 1.0, 0.92, 1.08][(code + idx) % 6];

    if (who === 'guo') {
      f = sp.base * GUO_HUM[(idx + total) % GUO_HUM.length];
      if (idx === total - 1) { dur *= 1.85; f *= (punct === '？' ? 1.14 : 0.96); }
    } else if (who === 'lian') {
      f = sp.base * contour;
      if (idx === 0) vol *= 1.32;
    } else if (who === 'man') {
      f = sp.base * contour;
      if (punct === '！' || punct === '？' || (idx % 5 === 3)) {
        tone(f, dur, vol, { type: sp.type, slideTo: f * 1.22, cut: sp.cut });
        return;
      }
    } else {
      f = sp.base * (0.94 + ((code % 5) * 0.035));
    }
    tone(f, dur, vol, { type: sp.type, echo: sp.echo, vib: sp.vib, cut: sp.cut });
  }

  // ── Web Speech API (Track B: Mandarin zh-TW TTS) ──
  function stopTTS() {
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }
  function speakTTS(who, text) {
    if (state.voiceMode !== 'tts' || state.muted || !window.speechSynthesis) return;
    stopTTS();
    const sp = VOICE_SPEC[who] || VOICE_SPEC.maple;
    const clean = text.replace(/（[^）]*）/g, '').trim();
    if (!clean) return;
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'zh-TW';
    u.pitch = sp.ttsPitch;
    u.rate = sp.ttsRate;
    u.volume = state.muted ? 0 : Math.min(1, state.fxVol / 100);
    const voices = window.speechSynthesis.getVoices() || [];
    const zh = voices.find((v) => /zh[-_]?TW/i.test(v.lang)) || voices.find((v) => /zh/i.test(v.lang));
    if (zh) u.voice = zh;
    try { window.speechSynthesis.speak(u); } catch (e) {}
  }

  // ── 7 Emotional Procedural Soundtracks ──
  const ALIEN_MEL  = [74, 0, 81, 0, 86, 0, 79, 0, 76, 0, 81, 0, 79, 76, 74, 0];
  const EARTH_MEL  = [74, 76, 79, 0, 81, 79, 76, 0, 74, 71, 69, 0, 71, 74, 76, 0];
  const SPACE_MEL  = [74, 0, 0, 81, 0, 0, 86, 0, 88, 0, 86, 0, 81, 0, 79, 0];
  const TRAVEL_MEL = [74, 78, 81, 78, 83, 81, 78, 0, 79, 81, 86, 81, 78, 76, 74, 0];
  const REEL_MEL   = [81, 0, 79, 78, 74, 0, 71, 74, 76, 0, 78, 79, 81, 0, 74, 0];
  const SUNSET_MEL = [74, 0, 76, 0, 78, 0, 81, 0, 79, 0, 76, 0, 74, 0, 69, 0];
  const NIGHT_MEL  = [86, 0, 0, 81, 0, 0, 79, 0, 74, 0, 0, 76, 0, 0, 74, 0];
  const DAWN_MEL   = [74, 78, 81, 86, 88, 0, 86, 81, 83, 86, 90, 0, 86, 81, 78, 0];
  const BASS_LINE  = [50, 0, 0, 0, 55, 0, 0, 0, 52, 0, 0, 0, 50, 0, 0, 0];

  function startBgm(theme) {
    state.theme = theme || 'pit';
    if (bgmTimer) return;
    bgmStep = 0;
    bgmTimer = setInterval(() => {
      if (!ac || state.muted || state.bgmVol <= 0) return;
      const i = bgmStep % 16;
      const b = BASS_LINE[i];
      if (state.theme === 'pit') {
        const m = ALIEN_MEL[i];
        if (m) {
          tone(midiHz(m), 1.45, 0.14, { type: 'sine', bus: 'bgm', vib: 0.004 });
          tone(midiHz(m + 12), 0.75, 0.035, { type: 'triangle', bus: 'bgm' });
        }
        if (b) tone(midiHz(b), 2.6, 0.16, { type: 'triangle', bus: 'bgm', cut: 580, atk: 0.18 });
      } else if (state.theme === 'earth') {
        const m = EARTH_MEL[i];
        if (m) {
          tone(midiHz(m), 0.92, 0.15, { type: 'triangle', bus: 'bgm', cut: 2200, vib: 0.007, atk: 0.045 });
          if (i % 4 === 0) tone(midiHz(m - 12), 0.55, 0.08, { type: 'sine', bus: 'bgm' });
        }
        if (b) tone(midiHz(b + 12), 1.6, 0.11, { type: 'sine', bus: 'bgm', cut: 900 });
      } else if (state.theme === 'travel') {
        const m = TRAVEL_MEL[i];
        if (m) tone(midiHz(m), 0.42, 0.14, { type: 'triangle', bus: 'bgm', cut: 2800, atk: 0.012 });
        if (i % 2 === 0) tone(midiHz(50 + (i % 8 === 4 ? 7 : 0)), 0.36, 0.09, { type: 'sine', bus: 'bgm' });
      } else if (state.theme === 'reel') {
        const m = REEL_MEL[i];
        if (m) {
          tone(midiHz(m), 0.95, 0.13, { type: 'sine', bus: 'bgm', echo: true });
          tone(midiHz(m + 12), 0.48, 0.03, { type: 'triangle', bus: 'bgm' });
        }
        if (b) tone(midiHz(b + 12), 1.8, 0.09, { type: 'triangle', bus: 'bgm', cut: 780 });
      } else if (state.theme === 'sunset') {
        const m = SUNSET_MEL[i];
        if (m) tone(midiHz(m), 1.5, 0.13, { type: 'triangle', bus: 'bgm', cut: 1500, vib: 0.008, atk: 0.08 });
        if (b) tone(midiHz(b), 2.8, 0.14, { type: 'sine', bus: 'bgm', cut: 620, atk: 0.22 });
      } else if (state.theme === 'night') {
        const m = NIGHT_MEL[i];
        if (m) {
          tone(midiHz(m), 2.2, 0.12, { type: 'sine', bus: 'bgm', echo: true, atk: 0.12 });
          tone(midiHz(m - 12), 2.4, 0.06, { type: 'sine', bus: 'bgm', atk: 0.2 });
        }
        if (b && i % 8 === 0) tone(midiHz(b), 3.4, 0.11, { type: 'sine', bus: 'bgm', cut: 480, atk: 0.4 });
      } else if (state.theme === 'dawn') {
        const m = DAWN_MEL[i];
        if (m) {
          tone(midiHz(m), 1.15, 0.14, { type: 'triangle', bus: 'bgm', cut: 2800, vib: 0.005 });
          tone(midiHz(m - 12), 0.85, 0.06, { type: 'sine', bus: 'bgm' });
        }
        if (b) tone(midiHz(b + 12), 2.0, 0.12, { type: 'triangle', bus: 'bgm', cut: 1100 });
      } else if (state.theme === 'space') {
        const m = SPACE_MEL[i];
        if (m) tone(midiHz(m), 1.8, 0.13, { type: 'sine', bus: 'bgm', echo: true });
        if (b) tone(midiHz(b - 12), 3.0, 0.14, { type: 'sawtooth', bus: 'bgm', cut: 420, atk: 0.35 });
      }
      bgmStep++;
    }, 460);
  }

  function setTheme(theme) { state.theme = theme; }
  function stopBgm() { if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; } }

  // ── Complete 22-Sound Foley SFX Library ──
  const SFX = {
    page: () => {
      noiseBurst(0.16, 0.12, 1800, 1.2, 0);
      [523, 659, 784].forEach((f, i) => tone(f, 0.38, 0.09, { type: 'triangle', delay: i * 0.06 }));
    },
    ding: (idx = 0) => {
      const notes = [587.3, 659.3, 784.0, 880.0, 1046.5];
      const f = notes[idx % notes.length];
      tone(f, 0.95, 0.15, { type: 'sine' });
      tone(f * 2, 0.55, 0.05, { type: 'triangle', delay: 0.02 });
    },
    pop: () => tone(310, 0.11, 0.15, { type: 'sine', slideTo: 680 }),
    tick: () => tone(860, 0.045, 0.11, { type: 'triangle', slideTo: 520 }),
    pad: () => noiseBurst(0.055, 0.09, 420, 1.4, 0),
    scrape: () => {
      tone(110, 1.35, 0.13, { type: 'sawtooth', slideTo: 240, cut: 620, atk: 0.25 });
      noiseBurst(1.1, 0.07, 680, 0.9, 0.05);
    },
    thump: () => {
      tone(125, 0.28, 0.24, { type: 'sine', slideTo: 42 });
      noiseBurst(0.18, 0.14, 240, 1.0, 0);
    },
    door: () => {
      noiseBurst(0.32, 0.10, 1400, 2.2, 0);
      tone(260, 0.24, 0.08, { type: 'triangle', slideTo: 420, delay: 0.04 });
    },
    crunch: (i = 0) => {
      noiseBurst(0.07, 0.18, 1550 + i * 110, 2.4, 0);
      tone(240 + i * 18, 0.06, 0.08, { type: 'triangle' });
    },
    rustle: () => {
      noiseBurst(0.24, 0.13, 2100, 1.5, 0);
      noiseBurst(0.18, 0.10, 1600, 1.5, 0.14);
    },
    shutter: () => {
      noiseBurst(0.05, 0.20, 3200, 1.4, 0);
      tone(1180, 0.045, 0.14, { type: 'square' });
      tone(740, 0.055, 0.11, { type: 'triangle', delay: 0.055 });
    },
    ok: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.48, 0.14, { type: 'triangle', delay: i * 0.08 })),
    hint: () => [392, 349.2].forEach((f, i) => tone(f, 0.34, 0.11, { type: 'sine', delay: i * 0.12 })),
    surprise: () => {
      tone(520, 0.38, 0.12, { type: 'sine', slideTo: 180 });
      tone(988, 0.55, 0.15, { type: 'triangle', delay: 0.48 });
    },
    // Segments 3-7 Environmental Foley!
    wave: () => {
      noiseBurst(0.95, 0.13, 520, 0.7, 0);
      noiseBurst(0.7, 0.09, 980, 0.9, 0.25);
    },
    snow: () => {
      [1174, 1396, 1760].forEach((f, i) => tone(f, 0.52, 0.07, { type: 'sine', delay: i * 0.09 }));
      noiseBurst(0.22, 0.08, 2800, 1.8, 0);
    },
    rain: () => {
      for (let i = 0; i < 6; i++) noiseBurst(0.14, 0.07, 2400 + i * 180, 1.6, i * 0.12);
    },
    bubble: () => {
      [0, 0.16, 0.34, 0.52].forEach((d, i) => tone(240 + i * 55, 0.11, 0.11, { type: 'sine', slideTo: 560 + i * 70, delay: d }));
    },
    water: () => {
      noiseBurst(0.55, 0.12, 3200, 1.2, 0);
      [587, 698, 880].forEach((f, i) => tone(f, 0.28, 0.06, { type: 'sine', delay: i * 0.12 }));
    },
    reel: () => {
      for (let i = 0; i < 5; i++) {
        tone(680, 0.03, 0.09, { type: 'square', delay: i * 0.075 });
        noiseBurst(0.03, 0.06, 2200, 2.0, i * 0.075);
      }
    },
    bloom: (idx = 0) => {
      const chords = [
        [587.3, 739.9, 880.0, 1174.6],
        [659.3, 784.0, 987.8, 1318.5],
        [587.3, 784.0, 987.8, 1174.6],
        [659.3, 880.0, 1108.7, 1318.5]
      ];
      (chords[idx % 4]).forEach((f, i) => tone(f, 1.4, 0.11, { type: 'sine', echo: true, delay: i * 0.07 }));
    },
    dawn: () => {
      [293.7, 440.0, 587.3, 739.9, 880.0, 1174.6].forEach((f, i) => {
        tone(f, 2.1, 0.10, { type: 'triangle', cut: 2600, atk: 0.18, delay: i * 0.09 });
      });
    }
  };

  window.PIERENT_AUDIO = {
    state,
    ensure,
    save,
    applyGains,
    setVoiceMode(m) { state.voiceMode = m; stopTTS(); save(); },
    setFxVol(v) { state.fxVol = v; state.muted = false; ensure(); applyGains(); save(); },
    setBgmVol(v) { state.bgmVol = v; state.muted = false; ensure(); applyGains(); save(); },
    setMuted(b) { state.muted = b; if (b) stopTTS(); applyGains(); save(); },
    setSpeaking(b) { state.speaking = b; applyGains(); },
    synthSyllable,
    speakTTS,
    stopTTS,
    startBgm,
    setTheme,
    stopBgm,
    SFX,
    getPerMs(who) { return (VOICE_SPEC[who] || VOICE_SPEC.maple).per; }
  };
})();
