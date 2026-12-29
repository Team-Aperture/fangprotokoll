/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — TON
 * Team_Aperture
 *
 * Everything audible, made in the browser with the Web Audio API:
 *
 *   sfx        cast, splash, nibble, bite, reel ticks, warning, surge,
 *              landing, discovery, bonus, achievement, the Wels, ending
 *   ambience   water against the platform; birds by day, crickets by
 *              night (follows the scene's light)
 *   music      four slots. If the owners put a file at
 *              assets/music/<slot>.mp3 it is used; otherwise a quiet
 *              generative piece plays instead. Music ducks under
 *              dialogue. See assets/music/README.md.
 *
 * Every sound has a visual equivalent on screen (cue bubble, warning
 * banner, status line, toast). Nothing here is ever the only signal.
 *
 * The audio context is created on the first press or key, as browsers
 * require. If Web Audio is unavailable, every call is a silent no-op.
 * ═══════════════════════════════════════════════════════════════
 */

const FPAudio = (() => {
  'use strict';

  const SLOTS = ['menue', 'teich', 'riesenwels', 'abschluss'];
  const MUSIC_DIR = 'assets/music/';

  let ac = null, master = null, sfxBus = null, musicBus = null, ambBus = null;
  let noiseBuf = null;
  let soundOn = true, musicOn = true;
  let unlocked = false;
  let ducked = false;
  let light = 0;
  let mood = null;          // requested slot
  let reelOn = false, reelAcc = 0;

  /* ─── basic voices ─────────────────────────────────────────── */
  function ctxOk() { return !!(ac && unlocked && ac.state !== 'closed'); }

  function init() { /* nothing until a gesture */ }

  function unlock() {
    if (unlocked && ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = soundOn ? 1 : 0; sfxBus.connect(master);
      ambBus = ac.createGain(); ambBus.gain.value = soundOn ? 1 : 0; ambBus.connect(master);
      musicBus = ac.createGain(); musicBus.gain.value = musicOn ? 0.55 : 0; musicBus.connect(master);
      const len = ac.sampleRate * 2;
      noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      unlocked = true;
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      startAmbience();
      applyMood();
    } catch (_) { ac = null; unlocked = false; }
  }

  function tone(freq, dur, o) {
    if (!ctxOk()) return;
    o = o || {};
    const t = ac.currentTime + (o.when || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.glideTo), t + dur);
    if (o.detune) osc.detune.value = o.detune;
    const vol = o.vol == null ? 0.2 : o.vol;
    const a = o.attack == null ? 0.005 : o.attack;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; g.connect(f); out = f; }
    osc.connect(g);
    out.connect(o.bus || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function noise(dur, o) {
    if (!ctxOk()) return;
    o = o || {};
    const t = ac.currentTime + (o.when || 0);
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.f0 || 800, t);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1), t + dur);
    f.Q.value = o.q || 0.8;
    const g = ac.createGain();
    const vol = o.vol == null ? 0.2 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfxBus);
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.05);
  }

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  /* ─── sound effects ────────────────────────────────────────── */
  const SFX = {
    ui()      { tone(880, 0.06, { type: 'triangle', vol: 0.05 }); },
    select()  { tone(660, 0.07, { type: 'triangle', vol: 0.06 }); tone(990, 0.07, { type: 'triangle', vol: 0.04, when: 0.04 }); },
    cast()    { noise(0.55, { filter: 'bandpass', f0: 500, f1: 2600, q: 1.4, vol: 0.12, attack: 0.15 }); tone(300, 0.4, { type: 'sine', vol: 0.03, glideTo: 900 }); },
    splash()  { noise(0.5, { filter: 'lowpass', f0: 2400, f1: 300, vol: 0.22 }); tone(180, 0.18, { vol: 0.12, glideTo: 90 }); },
    plop()    { tone(520, 0.12, { vol: 0.14, glideTo: 180 }); noise(0.15, { f0: 1500, f1: 400, vol: 0.06 }); },
    nibble()  { tone(700, 0.05, { type: 'triangle', vol: 0.05 }); tone(560, 0.05, { type: 'triangle', vol: 0.04, when: 0.06 }); },
    bite()    {
      tone(880, 0.18, { type: 'triangle', vol: 0.16 }); tone(1320, 0.24, { type: 'triangle', vol: 0.12, when: 0.09 });
      noise(0.25, { f0: 1800, f1: 400, vol: 0.12 });
    },
    strike()  { noise(0.18, { filter: 'bandpass', f0: 3000, f1: 900, q: 2, vol: 0.14 }); tone(220, 0.15, { type: 'square', vol: 0.04, lp: 900, glideTo: 330 }); },
    early()   { tone(300, 0.12, { type: 'triangle', vol: 0.06, glideTo: 240 }); },
    tick()    { tone(1800 + Math.random() * 200, 0.025, { type: 'square', vol: 0.025, lp: 4000 }); },
    warn()    {
      tone(740, 0.14, { type: 'square', vol: 0.07, lp: 2500 }); tone(988, 0.14, { type: 'square', vol: 0.07, lp: 2500, when: 0.18 });
      tone(740, 0.14, { type: 'square', vol: 0.07, lp: 2500, when: 0.36 });
    },
    surge()   { tone(90, 0.7, { type: 'sawtooth', vol: 0.09, lp: 300, glideTo: 60 }); noise(0.7, { f0: 700, f1: 200, vol: 0.12, attack: 0.05 }); },
    surgeEnd(){ tone(392, 0.15, { type: 'triangle', vol: 0.06 }); tone(523, 0.18, { type: 'triangle', vol: 0.06, when: 0.08 }); },
    setback() { tone(420, 0.3, { type: 'triangle', vol: 0.1, glideTo: 200 }); noise(0.25, { filter: 'bandpass', f0: 1200, f1: 500, vol: 0.08 }); },
    escape()  { tone(523, 0.25, { type: 'triangle', vol: 0.08 }); tone(392, 0.35, { type: 'triangle', vol: 0.08, when: 0.2 }); noise(0.4, { f0: 1600, f1: 300, vol: 0.1, when: 0.1 }); },
    miss()    { tone(392, 0.2, { type: 'triangle', vol: 0.07 }); tone(330, 0.3, { type: 'triangle', vol: 0.07, when: 0.16 }); },
    land()    { noise(0.6, { f0: 3000, f1: 400, vol: 0.2 }); [72, 76, 79].forEach((n, i) => tone(midi(n), 0.3, { type: 'triangle', vol: 0.08, when: 0.25 + i * 0.07 })); },
    reveal()  { [67, 71, 74, 79].forEach((n, i) => tone(midi(n), 0.35, { type: 'triangle', vol: 0.08, when: i * 0.06 })); },
    discover(){ [72, 76, 79, 84, 88].forEach((n, i) => tone(midi(n), 0.45, { type: 'triangle', vol: 0.09, when: i * 0.07 })); tone(midi(96), 0.6, { vol: 0.03, when: 0.35 }); },
    bonus()   { noise(0.08, { f0: 900, vol: 0.2 }); tone(160, 0.12, { type: 'square', vol: 0.08, lp: 600 }); [79, 84].forEach((n, i) => tone(midi(n), 0.3, { type: 'triangle', vol: 0.08, when: 0.14 + i * 0.1 })); },
    achieve() { [76, 83, 88].forEach((n, i) => tone(midi(n), 0.5, { type: 'sine', vol: 0.09, when: i * 0.09 })); },
    release() { tone(660, 0.1, { vol: 0.08, glideTo: 300 }); noise(0.35, { f0: 1800, f1: 300, vol: 0.12, when: 0.08 }); },
    crate()   { noise(0.08, { filter: 'bandpass', f0: 400, q: 2, vol: 0.2 }); tone(140, 0.12, { type: 'square', vol: 0.05, lp: 500 }); },
    boss()    { tone(midi(38), 1.6, { type: 'sawtooth', vol: 0.08, lp: 380, attack: 0.3 }); tone(midi(45), 1.6, { type: 'sawtooth', vol: 0.06, lp: 380, attack: 0.3, when: 0.4 }); noise(1.4, { f0: 300, f1: 120, vol: 0.12, attack: 0.4 }); },
    phase()   { [67, 71, 74, 79].forEach((n, i) => tone(midi(n), 0.4, { type: 'square', vol: 0.05, lp: 2200, when: i * 0.09 })); },
    fanfare() { [[67, 0], [71, 0.12], [74, 0.24], [79, 0.4], [83, 0.4], [86, 0.4]].forEach(([n, w]) => tone(midi(n), 0.9, { type: 'triangle', vol: 0.08, when: w })); },
    copy()    { tone(1046, 0.08, { type: 'triangle', vol: 0.07 }); tone(1568, 0.12, { type: 'triangle', vol: 0.06, when: 0.06 }); },
    // one soft blip per line of dialogue, so that the ear knows who speaks:
    // R-3MI bright and rising, V-TGM low and level, the Anlage a terminal beep
    talkR()   { tone(midi(81), 0.07, { type: 'triangle', vol: 0.04 }); tone(midi(86), 0.09, { type: 'triangle', vol: 0.035, when: 0.07 }); },
    talkV()   { tone(midi(57), 0.1, { type: 'sine', vol: 0.055 }); tone(midi(55), 0.12, { type: 'sine', vol: 0.045, when: 0.09 }); },
    talkS()   { tone(midi(72), 0.045, { type: 'square', vol: 0.022, lp: 2400 }); tone(midi(72), 0.045, { type: 'square', vol: 0.022, lp: 2400, when: 0.09 }); },
  };

  function play(name) { if (soundOn && SFX[name]) { try { SFX[name](); } catch (_) {} } }

  /* Reel ticking follows the line actually coming in. */
  function reel(on, rate, dt) {
    reelOn = !!on;
    if (!reelOn || !soundOn) { reelAcc = 0; return; }
    reelAcc += dt * (6 + rate * 60);
    if (reelAcc >= 1) { reelAcc = 0; play('tick'); }
  }

  /* ─── ambience ─────────────────────────────────────────────── */
  let water = null, nextBird = 0, nextCricket = 0;
  function startAmbience() {
    if (!ctxOk() || water) return;
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 0.4;
    const g = ac.createGain(); g.gain.value = 0.035;
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.18;
    const lg = ac.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(g.gain);
    src.connect(f); f.connect(g); g.connect(ambBus);
    src.start(); lfo.start();
    water = { src, g };
  }
  function ambienceTick() {
    if (!ctxOk() || !soundOn) return;
    const now = ac.currentTime;
    if (light < 0.7 && now > nextBird) {
      nextBird = now + 5 + Math.random() * 9;
      const base = 2200 + Math.random() * 1400;
      const n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) tone(base, 0.09, { vol: 0.018, glideTo: base * (1.2 + Math.random() * 0.3), when: i * 0.13, bus: ambBus });
    }
    if (light > 0.78 && now > nextCricket) {
      nextCricket = now + 1.6 + Math.random() * 2;
      for (let i = 0; i < 3; i++) noise(0.04, { filter: 'bandpass', f0: 4800, q: 8, vol: 0.02, when: i * 0.07, bus: ambBus });
    }
  }

  /* ─── music ────────────────────────────────────────────────── */
  const files = {};       // slot → { el, state: 'probe'|'ok'|'missing' }
  let fileEl = null, fileSlot = null, fileVol = 0;
  const STYLE = {
    menue:      { bpm: 64, root: 62, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], pluck: 0.22, bass: [0], vol: 0.8 },
    teich:      { bpm: 76, root: 62, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], pluck: 0.42, bass: [0, 4], vol: 0.8 },
    riesenwels: { bpm: 92, root: 50, scale: [0, 2, 3, 7, 10], prog: [[0, 3, 7], [-2, 2, 5], [3, 7, 10], [5, 8, 12]], pluck: 0.3, bass: [0, 2, 4, 6], vol: 0.85 },
    abschluss:  { bpm: 60, root: 55, scale: [0, 2, 4, 7, 9], prog: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], pluck: 0.55, bass: [0], arp: true, vol: 0.85 },
  };
  let step = 0, nextT = 0, genOn = false;

  function setMood(slot) {
    if (slot !== null && !SLOTS.includes(slot)) slot = null;
    if (slot === mood) return;
    mood = slot;
    applyMood();
  }

  function applyMood() {
    if (!unlocked) return;
    // file first, if it exists
    if (mood && musicOn) probe(mood);
    const f = mood && files[mood];
    const useFile = !!(f && f.state === 'ok');
    if (fileEl && (fileSlot !== mood || !useFile || !musicOn)) { fadeOutFile(); }
    if (useFile && musicOn && fileSlot !== mood) {
      fileEl = f.el; fileSlot = mood; fileVol = 0;
      try { fileEl.currentTime = 0; fileEl.volume = 0; const p = fileEl.play(); if (p) p.catch(() => {}); } catch (_) {}
    }
    genOn = !!(mood && musicOn && !useFile && !(f && f.state === 'probe'));
    if (genOn && ac) { nextT = Math.max(nextT, ac.currentTime + 0.1); }
  }

  function probe(slot) {
    if (files[slot]) return;
    const el = new Audio();
    files[slot] = { el, state: 'probe' };
    el.loop = true; el.preload = 'auto';
    const done = (ok) => {
      if (files[slot].state !== 'probe') return;
      files[slot].state = ok ? 'ok' : 'missing';
      applyMood();
    };
    el.addEventListener('canplaythrough', () => done(true), { once: true });
    el.addEventListener('error', () => done(false), { once: true });
    setTimeout(() => done(false), 4000);   // never wait forever for a slow file
    el.src = MUSIC_DIR + slot + '.mp3';
  }

  const fading = [];
  function fadeOutFile() {
    if (fileEl) fading.push({ el: fileEl, v: fileEl.volume });
    fileEl = null; fileSlot = null;
  }

  function musicTick(dt) {
    const target = (musicOn ? 1 : 0) * (ducked ? 0.35 : 1);
    if (musicBus && ac) musicBus.gain.setTargetAtTime(0.55 * target, ac.currentTime, 0.25);
    if (fileEl) {
      fileVol += (0.6 * target - fileVol) * Math.min(1, dt * 2);
      try { fileEl.volume = Math.max(0, Math.min(1, fileVol)); } catch (_) {}
    }
    for (let i = fading.length - 1; i >= 0; i--) {
      const f = fading[i];
      f.v -= dt * 0.6;
      if (f.v <= 0) { try { f.el.pause(); } catch (_) {} fading.splice(i, 1); }
      else { try { f.el.volume = f.v; } catch (_) {} }
    }
    if (genOn && ctxOk()) schedule();
  }

  function schedule() {
    const st = STYLE[mood];
    if (!st) return;
    const eighth = 60 / st.bpm / 2;
    if (nextT < ac.currentTime - 0.2) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.35) {
      const bar = Math.floor(step / 8) % st.prog.length;
      const pos = step % 8;
      const chord = st.prog[bar];
      const w = nextT - ac.currentTime;
      if (pos === 0) {
        chord.forEach((n, i) => tone(midi(st.root + n), eighth * 8.4, { type: 'triangle', vol: 0.028 * st.vol, attack: 0.6, lp: 900 + light * -300, when: w + i * 0.02, bus: musicBus }));
      }
      if (st.bass.includes(pos)) tone(midi(st.root - 12 + chord[0]), eighth * 1.6, { type: 'sine', vol: 0.06 * st.vol, attack: 0.02, when: w, bus: musicBus });
      let n = null;
      if (st.arp) { if (pos % 2 === 0) n = chord[(pos / 2) % chord.length] + 12; }
      else if (Math.random() < st.pluck) n = st.scale[Math.floor(Math.random() * st.scale.length)] + 12 * (Math.random() < 0.3 ? 2 : 1);
      if (n !== null) tone(midi(st.root + n), eighth * 2.4, { type: 'triangle', vol: 0.04 * st.vol, attack: 0.008, lp: 2600, when: w, bus: musicBus });
      step++;
      nextT += eighth * (pos % 2 === 0 ? 1.04 : 0.96);   // a touch of swing
    }
  }

  /* ─── controls ─────────────────────────────────────────────── */
  function setSound(on) {
    soundOn = !!on;
    if (sfxBus && ac) { sfxBus.gain.setTargetAtTime(soundOn ? 1 : 0, ac.currentTime, 0.05); ambBus.gain.setTargetAtTime(soundOn ? 1 : 0, ac.currentTime, 0.2); }
  }
  function setMusic(on) { musicOn = !!on; applyMood(); }
  function duck(on) { ducked = !!on; }
  function setLight(v) { light = v; }
  function tick(dt) { if (!unlocked) return; musicTick(dt); ambienceTick(); }
  function suspend() { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); if (fileEl) try { fileEl.pause(); } catch (_) {} }
  function resume() { if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); if (fileEl && musicOn) try { const p = fileEl.play(); if (p) p.catch(() => {}); } catch (_) {} }
  function status() { return { unlocked, soundOn, musicOn, mood, files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.state])), generative: genOn }; }

  return { init, unlock, play, reel, setMood, setSound, setMusic, duck, setLight, tick, suspend, resume, status, SLOTS };
})();

if (typeof window !== 'undefined') window.FPAudio = FPAudio;
