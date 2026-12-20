/**
 * audio.js
 * Multi-channel Web Audio horror engine (zero broken external audio files!).
 * Independent channels: music, sfx, weather (rain/thunder/wind), ambience.
 * Room-specific rain acoustic profiles & smooth crossfading.
 */

export const AudioSystem = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let weatherGain = null;
  let ambienceGain = null;

  let rainNode = null;
  let rainFilter = null;
  let ambienceOscA = null;
  let ambienceOscB = null;
  let musicTimer = null;
  let chordIdx = 0;

  let settings = {
    musicVolume: 0.45,
    sfxVolume: 0.65,
    weatherVolume: 0.55,
    ambienceVolume: 0.45,
    muted: false
  };

  // Haunting dark minor chord voicings
  const CHORDS = [
    [110.0, 130.81, 164.81, 196.0],  // Am7
    [98.0, 116.54, 146.83, 174.61],  // Gm7
    [87.31, 103.83, 130.81, 164.81], // FmMaj7
    [82.41, 103.83, 123.47, 155.56]  // Eaug/horror
  ];

  // Room rain acoustic filter frequencies & gain multipliers
  const RAIN_PROFILES = {
    bedroom:  { freq: 620,  q: 0.9, level: 0.55 }, // Soft rain on glass window
    library:  { freq: 420,  q: 0.7, level: 0.40 }, // Distant rain on roof
    corridor: { freq: 340,  q: 0.6, level: 0.34 }, // Muffled inside hall
    attic:    { freq: 1150, q: 0.5, level: 0.85 }, // Loud rain hitting attic slate
    basement: { freq: 210,  q: 0.9, level: 0.25 }, // Deep distant storm
    exterior: { freq: 1850, q: 0.4, level: 1.00 }  // Full storm
  };

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      weatherGain = ctx.createGain();
      ambienceGain = ctx.createGain();

      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      weatherGain.connect(masterGain);
      ambienceGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      applyVolumes();
      startRainLoop();
      startAmbienceDrone();
      startMusicLoop();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyVolumes() {
    if (!masterGain || !ctx) return;
    const t = ctx.currentTime;
    masterGain.gain.setTargetAtTime(settings.muted ? 0 : 1, t, 0.08);
    musicGain.gain.setTargetAtTime(settings.musicVolume * 0.16, t, 0.1);
    sfxGain.gain.setTargetAtTime(settings.sfxVolume * 0.38, t, 0.08);
    weatherGain.gain.setTargetAtTime(settings.weatherVolume * 0.22, t, 0.12);
    ambienceGain.gain.setTargetAtTime(settings.ambienceVolume * 0.14, t, 0.12);
  }

  function startRainLoop() {
    if (!ctx || rainNode) return;
    const bufSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish noise for natural rain feel
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.12) * 0.7;
    }

    rainNode = ctx.createBufferSource();
    rainNode.buffer = buffer;
    rainNode.loop = true;

    rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 600;
    rainFilter.Q.value = 0.8;

    rainNode.connect(rainFilter);
    rainFilter.connect(weatherGain);
    rainNode.start();
  }

  function startAmbienceDrone() {
    if (!ctx || ambienceOscA) return;
    ambienceOscA = ctx.createOscillator();
    ambienceOscB = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;

    ambienceOscA.type = 'sawtooth';
    ambienceOscA.frequency.value = 55; // Deep A1 mansion hum
    ambienceOscB.type = 'triangle';
    ambienceOscB.frequency.value = 58.27; // Dissonant low beat

    ambienceOscA.connect(lp);
    ambienceOscB.connect(lp);
    lp.connect(ambienceGain);
    ambienceOscA.start();
    ambienceOscB.start();
  }

  function startMusicLoop() {
    if (musicTimer) return;
    const playChord = () => {
      if (!ctx || settings.muted || settings.musicVolume <= 0.01) return;
      const notes = CHORDS[chordIdx % CHORDS.length];
      chordIdx++;
      const now = ctx.currentTime;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(i === 0 ? 0.5 : 0.22, now + 1.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 6.5);
        osc.connect(g);
        g.connect(musicGain);
        osc.start(now);
        osc.stop(now + 6.8);
      });
    };
    playChord();
    musicTimer = setInterval(playChord, 6800);
  }

  function setRoomRainProfile(profileName, intensity = 1) {
    const p = RAIN_PROFILES[profileName] || RAIN_PROFILES.corridor;
    if (!ctx || !rainFilter || !weatherGain) return;
    const t = ctx.currentTime;
    rainFilter.frequency.setTargetAtTime(p.freq * (0.85 + intensity * 0.25), t, 0.8);
    rainFilter.Q.setTargetAtTime(p.q, t, 0.8);
    weatherGain.gain.setTargetAtTime(settings.weatherVolume * 0.26 * p.level * intensity, t, 0.8);
  }

  function playTone(freq, dur = 0.2, type = 'sine', vol = 0.22, delay = 0, pan = 0) {
    if (!ctx || settings.muted) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      osc.connect(g);
      g.connect(panner);
      panner.connect(sfxGain);
    } else {
      osc.connect(g);
      g.connect(sfxGain);
    }
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function playThunder(intensity = 0.8) {
    if (!ctx || settings.muted || settings.weatherVolume <= 0.01) return;
    const dur = 2.6 + intensity * 1.4;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.pow(1 - i / bufSize, 1.55);
      data[i] = (Math.random() * 2 - 1) * env * (0.6 + 0.4 * Math.sin(i / 4000));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160 + intensity * 140, ctx.currentTime);
    lp.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + dur);

    const g = ctx.createGain();
    g.gain.value = Math.min(0.95, 0.45 + intensity * 0.45);
    src.connect(lp);
    lp.connect(g);
    g.connect(weatherGain);
    src.start();
  }

  return {
    unlock() { ensureContext(); },
    setSettings(next) {
      settings = { ...settings, ...next };
      applyVolumes();
    },
    getSettings: () => ({ ...settings }),
    setRoomRainProfile,
    playThunder,
    playFootstep() {
      const pitch = 78 + Math.random() * 24;
      playTone(pitch, 0.065, 'triangle', 0.14, 0);
    },
    playDoorLocked() {
      playTone(130, 0.12, 'sawtooth', 0.22, 0);
      playTone(98, 0.18, 'square', 0.12, 0.08);
    },
    playDoorOpen() {
      playTone(190, 0.22, 'sawtooth', 0.12, 0);
      playTone(142, 0.35, 'triangle', 0.15, 0.12);
    },
    playClick: () => playTone(560, 0.06, 'sine', 0.15),
    playFragment() {
      playTone(440, 0.18, 'triangle', 0.24, 0);
      playTone(554.37, 0.2, 'triangle', 0.24, 0.09);
      playTone(659.25, 0.35, 'sine', 0.28, 0.18);
    },
    playSnap: () => {
      playTone(680, 0.09, 'triangle', 0.26, 0);
      playTone(920, 0.14, 'sine', 0.2, 0.05);
    },
    playError: () => {
      playTone(160, 0.16, 'sawtooth', 0.2, 0);
      playTone(125, 0.22, 'sawtooth', 0.18, 0.1);
    },
    playTick: () => playTone(880, 0.03, 'square', 0.08),
    playShelfKnock(pan = 0, loudness = 0.28) {
      playTone(170, 0.09, 'triangle', loudness, 0, pan);
      playTone(120, 0.12, 'sine', loudness * 0.8, 0.13, pan);
    },
    playWhisper() {
      if (!ctx || settings.muted) return;
      const dur = 1.1;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI) * 0.2;
      }
      const s = ctx.createBufferSource();
      s.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 3.2;
      s.connect(bp);
      bp.connect(ambienceGain);
      s.start();
    },
    playSuspenseFlip() {
      playTone(82.41, 2.2, 'sawtooth', 0.28, 0);
      playTone(116.54, 2.0, 'triangle', 0.22, 0.2);
      playTone(233.08, 1.8, 'sine', 0.16, 0.45);
    },
    playUnlockFanfare() {
      [293.66, 349.23, 440, 587.33].forEach((f, idx) => {
        playTone(f, 0.48, 'triangle', 0.24, idx * 0.11);
      });
    },
    playVictory() {
      [261.63, 329.63, 392, 523.25, 659.25].forEach((f, idx) => {
        playTone(f, 0.7, 'triangle', 0.26, idx * 0.18);
      });
    }
  };
})();
