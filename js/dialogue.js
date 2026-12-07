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
    hold = Math.min(7, 1.8 + (line.t.length + (line.sub ? line.sub.length * 0.5 : 0)) * 0.045);
    el.skip.hidden = mode !== 'scene';
    if (live) live.textContent = line.s + ': ' + line.t + (line.sub ? ' — Untertitel: ' + line.sub : '');
    document.body.classList.add('dlg-up');
    measure();
  }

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
    const prev = onDone;
    mode = 'scene';
    lines = (list || []).slice();
    idx = 0; sticky = false;
    onDone = done || null;
    if (prev && prev !== done) { /* a scene replaced another: nothing else waits */ }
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
    onDone = null;
    if (!lines.length) { clearAmbient(); return false; }
    show(lines[0]);
    return true;
  }

  function clearAmbient() {
    if (mode !== 'ambient') return;
    mode = null; lines = []; sticky = false;
    hide();
  }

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
    finish();
    return true;
  }

  /* Leave without running onDone (main menu mid-scene): the scene
     simply plays again next time. */
  function abort() {
    mode = null; lines = []; onDone = null; sticky = false;
    hide();
  }

  function finish() {
    const cb = onDone;
    mode = null; lines = []; onDone = null; sticky = false;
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

  return { init, setReduced, scene, ambient, clearAmbient, next, skip, abort, tick, active, speaker, measure };
})();

if (typeof window !== 'undefined') window.FPDialogue = FPDialogue;
