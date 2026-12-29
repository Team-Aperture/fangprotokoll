/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — DIALOG
 * Team_Aperture
 *
 * One strip at the top of the screen, under the HUD. Two modes:
 *
 *   scene     the story talks. The big button reads WEITER; the strip
 *             has ÜBERSPRINGEN. The game waits until it is done.
 *   ambient   a remark while fishing. It cannot be pressed, it never
 *             blocks anything, and it leaves by itself after enough
 *             time to read it. A hint can be held until replaced.
 *             A remark has a kind: 'chatter' (small talk, which a bite
 *             stops and which may ask the bite to wait a moment, see
 *             remaining()), or 'event' (a reaction to what just
 *             happened).
 *
 * Text types in, driven by the game loop (so pausing pauses it too);
 * WEITER first completes the line, then advances. With reduced motion
 * the line appears at once.
 *
 * V-TGM speaks English and always shows the German subtitle. Every
 * line goes through FPCanon.check before it is shown.
 * ═══════════════════════════════════════════════════════════════
 */

const FPDialogue = (() => {
  'use strict';

  const SPK = {
    'R-3MI':  { color: 'var(--accent-r3mi)',   q: ['„', '“'] },
    'V-TGM':  { color: 'var(--accent-vtgm)',   q: ['“', '”'] },
    'SYSTEM': { color: 'var(--accent-system)', q: ['', ''] },
  };
  const CPS = 52;            // characters per second while typing

  let el = {};
  let mode = null;           // 'scene' | 'ambient' | null
  let lines = [], idx = 0;
  let shown = 0, full = '', hold = 0, sticky = false;
  let amb = null;            // kind of the current remark
  let sinceTyped = 0;        // how long the current line has been fully visible
  let skipped = false;
  let onDone = null;
  let reduced = false;
  let live = null;
  let lastHeight = -1;

  function init() {
    el = {
      root: document.getElementById('dlg'),
      portrait: document.getElementById('dlgPortrait'),
      speaker: document.getElementById('dlgSpeaker'),
      text: document.getElementById('dlgText'),
      sub: document.getElementById('dlgSub'),
      skip: document.getElementById('dlgSkip'),
    };
    live = document.getElementById('liveRegion');
    el.skip.addEventListener('click', () => skip());
  }

  function setReduced(on) { reduced = !!on; }

  function quote(line) {
    const s = SPK[line.s] || SPK.SYSTEM;
    return s.q[0] + line.t + s.q[1];
  }

  function show(line) {
    if (typeof FPCanon !== 'undefined') { FPCanon.check(line.t, 'dialog'); if (line.sub) FPCanon.check(line.sub, 'dialog'); }
    const s = SPK[line.s] || SPK.SYSTEM;
    el.root.hidden = false;
    el.root.classList.toggle('ambient', mode === 'ambient');
    el.root.dataset.speaker = line.s;
    el.root.style.setProperty('--spk', s.color);
    el.portrait.innerHTML = (typeof FPRobots !== 'undefined' && FPRobots.PORTRAIT[line.s]) || '';
    el.speaker.textContent = line.s;
    el.text.lang = line.s === 'V-TGM' ? 'en' : 'de';
    full = quote(line);
    shown = reduced ? full.length : 0;
    el.text.textContent = full.slice(0, shown);
    el.sub.textContent = line.sub ? line.sub : '';
    // the last line of a remark stays long enough for anyone; the lines
    // before it make room for the answer once they have been read
    const last = idx >= lines.length - 1;
    hold = (mode === 'ambient' && !last) ? between(line) : Math.min(7, 1.8 + chars(line) * 0.045);
    sinceTyped = 0;
    el.skip.hidden = mode !== 'scene';
    if (live) live.textContent = line.s + ': ' + line.t + (line.sub ? ' — Untertitel: ' + line.sub : '');
    if (typeof FPAudio !== 'undefined') FPAudio.play(line.s === 'R-3MI' ? 'talkR' : line.s === 'V-TGM' ? 'talkV' : 'talkS');
    document.body.classList.add('dlg-up');
    measure();
  }

  /* Reading time, by length (a subtitle counts half: it is read
     instead of the line above it, not in addition). */
  function chars(line) { return line.t.length + (line.sub ? line.sub.length * 0.5 : 0); }
  function between(line) { return Math.max(1.4, Math.min(4.5, 0.7 + chars(line) * 0.03)); }
  function readMin(line) { return Math.max(1.0, Math.min(3.5, 0.5 + chars(line) * 0.028)); }
  function typeTime(line) { return reduced ? 0 : quote(line).length / CPS; }

  function measure() {
    const h = el.root.hidden ? 0 : el.root.offsetHeight;
    if (h !== lastHeight) { lastHeight = h; document.documentElement.style.setProperty('--dlg-h', h + 'px'); }
  }

  function hide() {
    el.root.hidden = true;
    document.body.classList.remove('dlg-up');
    measure();
  }

  /* A scene: the game waits for onDone. */
  function scene(list, done) {
    mode = 'scene';
    lines = (list || []).slice();
    idx = 0; sticky = false; amb = null; skipped = false;
    onDone = done || null;
    if (!lines.length) return finish();
    show(lines[0]);
  }

  /* A remark. Never replaces a scene. */
  function ambient(list, opts) {
    if (mode === 'scene') return false;
    opts = opts || {};
    mode = 'ambient';
    lines = (list || []).slice();
    idx = 0; sticky = !!opts.hold;
    amb = opts.kind || 'event';
    onDone = null;
    if (!lines.length) { clearAmbient(); return false; }
    show(lines[0]);
    return true;
  }

  function clearAmbient() {
    if (mode !== 'ambient') return;
    mode = null; lines = []; sticky = false; amb = null;
    hide();
  }

  /* Seconds until the remark on screen has been read to its end: what
     is still to be typed, the pauses between its lines, and a minimum
     reading time for the last one. 0 for hints and for scenes. */
  function remaining() {
    if (mode !== 'ambient' || sticky || !lines[idx]) return 0;
    let t = typing() ? (full.length - shown) / CPS : 0;
    const lastIdx = lines.length - 1;
    if (idx >= lastIdx) return t + Math.max(0, readMin(lines[idx]) - sinceTyped);
    t += Math.max(0, between(lines[idx]) - sinceTyped);
    for (let i = idx + 1; i < lastIdx; i++) t += typeTime(lines[i]) + between(lines[i]);
    return t + typeTime(lines[lastIdx]) + readMin(lines[lastIdx]);
  }
  function kind() { return mode === 'ambient' ? amb : null; }

  function typing() { return shown < full.length; }

  /* WEITER: complete the line, or go on. */
  function next() {
    if (mode !== 'scene') return false;
    if (typing()) { shown = full.length; el.text.textContent = full; return true; }
    idx += 1;
    if (idx >= lines.length) { finish(); return true; }
    show(lines[idx]);
    return true;
  }

  function skip() {
    if (mode !== 'scene') return false;
    skipped = idx < lines.length - 1;      // skipping the very last line is just reading fast
    finish();
    return true;
  }
  /* Whether the last scene was cut short with ÜBERSPRINGEN (asked once). */
  function wasSkipped() { const v = skipped; skipped = false; return v; }

  /* Leave without running onDone (main menu mid-scene): the scene
     simply plays again next time. */
  function abort() {
    mode = null; lines = []; onDone = null; sticky = false; amb = null;
    hide();
  }

  function finish() {
    const cb = onDone;
    mode = null; lines = []; onDone = null; sticky = false; amb = null;
    hide();
    if (cb) cb();
  }

  function tick(dt) {
    if (!mode) return;
    if (typing()) {
      shown = Math.min(full.length, shown + dt * CPS);
      el.text.textContent = full.slice(0, Math.floor(shown));
      if (!typing()) el.text.textContent = full;
    } else if (mode === 'ambient' && !(sticky && idx === lines.length - 1)) {
      sinceTyped += dt;
      hold -= dt;
      if (hold <= 0) {
        idx += 1;
        if (idx >= lines.length) clearAmbient();
        else show(lines[idx]);
      }
    }
  }

  function active() { return mode; }
  function speaker() { return mode && lines[idx] ? lines[idx].s : null; }

  return { init, setReduced, scene, ambient, clearAmbient, next, skip, abort, tick, active, speaker, measure, remaining, kind, wasSkipped };
})();

if (typeof window !== 'undefined') window.FPDialogue = FPDialogue;
