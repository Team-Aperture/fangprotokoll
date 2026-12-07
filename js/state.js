/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — SPEICHERSTAND
 * Team_Aperture
 *
 * One key: fp_state_v1. No other protocol's keys are read or written.
 *
 *   settings  sound, music, reel mode, motion, assist, line brake
 *   run       everything about the current protocol (see FPModel.newRun)
 *   perm      what survives a "new protocol": achievements, whether
 *             the Zieldaten were ever released, number of completions
 *
 * Saved after every meaningful transition (a catch, a beat, a boss
 * checkpoint, a setting) — never per frame. A catch in flight is
 * never saved: a reload mid-reel returns to the last stable state.
 *
 * load() never throws. Unreadable data is set aside under a backup
 * key and the game starts fresh; no storage at all means the game is
 * played in memory and says so once.
 * ═══════════════════════════════════════════════════════════════
 */

const FPState = (() => {
  'use strict';

  const M = (typeof FPModel !== 'undefined') ? FPModel
          : (typeof require !== 'undefined' ? require('./model.js') : null);
  const C = (typeof FPContent !== 'undefined') ? FPContent
          : (typeof require !== 'undefined' ? require('./content.js') : null);

  const KEY = 'fp_state_v1';
  const BACKUP_KEY = 'fp_state_v1_unlesbar';
  const VERSION = 1;

  function defaultSettings() {
    return { sound: true, music: true, reelMode: 'hold', motion: 'auto', assist: 'auto', brake: false };
  }
  function defaultPerm() { return { achievements: {}, zieldaten: false, completions: 0, firstCompletionMs: 0 }; }

  function create(seed) {
    if (seed == null) seed = (Math.random() * 0xffffffff) >>> 0;
    return { v: VERSION, settings: defaultSettings(), run: M.newRun(seed), perm: defaultPerm() };
  }

  /* ─── normalisation ───────────────────────────────────────────
     Builds a fresh save and copies across only what is valid. Wrong
     types are dropped, numbers are clamped, unknown ids are ignored,
     and contradictions are resolved downwards except where the player
     has visibly earned something (a completed run keeps its access). */
  /* One-time hints that are not scenes but must survive a reload. */
  const EXTRA_BEATS = ['surgeTip', 'overloadTip', 'aidOffered', 'endingSeen'];
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const int = (x, lo, hi, d) => { const n = Math.floor(Number(x)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  const bool = (x, d) => typeof x === 'boolean' ? x : d;
  const oneOf = (x, list, d) => list.includes(x) ? x : d;

  function normalize(raw) {
    const out = create(isObj(raw) && isObj(raw.run) ? int(raw.run.seed, 0, 0xffffffff, undefined) : undefined);
    if (!isObj(raw)) return out;

    if (isObj(raw.settings)) {
      const s = raw.settings, d = out.settings;
      d.sound = bool(s.sound, d.sound);
      d.music = bool(s.music, d.music);
      d.reelMode = oneOf(s.reelMode, ['hold', 'toggle'], d.reelMode);
      d.motion = oneOf(s.motion, ['auto', 'reduced', 'full'], d.motion);
      d.assist = oneOf(s.assist, ['auto', 'on'], d.assist);
      d.brake = bool(s.brake, d.brake);
    }

    if (isObj(raw.perm)) {
      const p = raw.perm, d = out.perm;
      if (isObj(p.achievements)) {
        C.ACHIEVEMENTS.forEach(a => { if (p.achievements[a.id]) d.achievements[a.id] = int(p.achievements[a.id], 1, 8.64e15, 1); });
      }
      d.zieldaten = bool(p.zieldaten, false);
      d.completions = int(p.completions, 0, 1e6, 0);
      d.firstCompletionMs = int(p.firstCompletionMs, 0, 1e12, 0);
    }

    if (isObj(raw.run)) {
      const r = raw.run, d = out.run;
      d.rng = int(r.rng, 1, 0xffffffff, d.rng);
      d.started = bool(r.started, false);
      d.introSeen = bool(r.introSeen, false);
      d.tutorialDone = bool(r.tutorialDone, false);
      d.catches = int(r.catches, 0, 1e6, 0);
      d.seq = int(r.seq, 0, 1e7, 0);
      d.points = int(r.points, 0, 1e9, 0);
      d.sinceNew = int(r.sinceNew, 0, 1e6, 0);
      d.postCatches = int(r.postCatches, 0, 1e6, 0);
      d.playMs = int(r.playMs, 0, 1e12, 0);
      d.lastZone = oneOf(r.lastZone, M.ZONE_IDS, 'schilf');
      if (isObj(r.register)) {
        Object.keys(r.register).forEach(id => {
          if (!M.BY_ID[id] || !isObj(r.register[id])) return;
          const e = r.register[id];
          const count = int(e.count, 0, 1e6, 0);
          if (count > 0) d.register[id] = { count, first: int(e.first, 1, 1e7, 1), best: Math.max(0, Number(e.best) || 0) };
        });
      }
      if (Array.isArray(r.recent)) d.recent = r.recent.filter(id => M.BY_ID[id]).slice(-4);
      if (isObj(r.zonesUsed)) M.ZONE_IDS.forEach(z => { if (r.zonesUsed[z] === true) d.zonesUsed[z] = true; });
      if (isObj(r.zoneCatches)) M.ZONE_IDS.forEach(z => { const n = int(r.zoneCatches[z], 0, 1e6, 0); if (n) d.zoneCatches[z] = n; });
      if (Array.isArray(r.milestones)) d.milestones = r.milestones.map(n => int(n, 0, 1e6, 0)).filter(n => M.MILESTONES[n] && n <= d.catches);
      if (isObj(r.beats)) Object.keys(r.beats).forEach(k => { if (r.beats[k] === true && (C.SCENES[k] || EXTRA_BEATS.includes(k))) d.beats[k] = true; });
      if (isObj(r.assist)) {
        d.assist.missStreak = int(r.assist.missStreak, 0, 99, 0);
        d.assist.trouble = int(r.assist.trouble, 0, 3, 0);
        d.assist.escapes = int(r.assist.escapes, 0, 1e6, 0);
        d.assist.misses = int(r.assist.misses, 0, 1e6, 0);
      }
      if (isObj(r.largest) && M.BY_ID[r.largest.id]) d.largest = { id: r.largest.id, size: Math.max(0, Number(r.largest.size) || 0) };
      if (isObj(r.boss)) {
        d.boss.ready = bool(r.boss.ready, false);
        d.boss.announced = bool(r.boss.announced, false);
        d.boss.phase = int(r.boss.phase, 0, 3, 0);
        d.boss.retries = int(r.boss.retries, 0, 1e4, 0);
        d.boss.done = bool(r.boss.done, false);
      }
      d.completed = bool(r.completed, false);

      // ── consistency ──
      // The register must be able to explain the catch count.
      const regularSum = M.REGULAR.reduce((s, e) => s + (d.register[e.id] ? d.register[e.id].count : 0), 0);
      if (d.catches < regularSum) d.catches = regularSum;
      if (d.seq < d.catches) d.seq = d.catches + (d.boss.done ? 1 : 0);
      // Points can never fall below what the counted catches guarantee.
      let floorPts = 0;
      for (let n = 1; n <= d.catches; n++) floorPts += M.MIN_POINTS + (d.milestones.includes(n) ? M.MILESTONES[n] : 0);
      if (d.points < floorPts) d.points = floorPts;
      if (d.points >= M.TARGET) d.boss.ready = true;
      if (!d.boss.ready) { d.boss.announced = false; d.boss.phase = 0; }
      // A completion that the save records stays a completion.
      if (d.completed) { d.boss.ready = true; d.boss.announced = true; d.boss.done = true; d.boss.phase = 0; }
      if (d.boss.done && !d.register[M.BOSS_ID]) d.register[M.BOSS_ID] = { count: 1, first: d.seq, best: 247 };
      if (d.boss.done && !d.completed) d.completed = true;
      if (d.catches > 0) { d.started = true; d.introSeen = true; d.tutorialDone = true; }
    }

    if (out.run.completed) out.perm.zieldaten = true;
    return out;
  }

  function migrate(raw) {
    if (!isObj(raw)) return { save: create(), migrated: false, ok: false };
    const v = raw.v;
    // v1 is the first published format. Anything else that still looks
    // like a Fangprotokoll save is carried forward field by field.
    const save = normalize(raw);
    return { save, migrated: v !== VERSION, ok: true };
  }

  /* ─── storage ─────────────────────────────────────────────── */
  function storage() {
    try {
      const s = window.localStorage;
      const k = '__fp_probe__';
      s.setItem(k, '1'); s.removeItem(k);
      return s;
    } catch (_) { return null; }
  }

  function load(store) {
    if (store === undefined) store = storage();
    if (!store) return { save: create(), status: 'unavailable' };
    let text = null;
    try { text = store.getItem(KEY); } catch (_) { return { save: create(), status: 'unavailable' }; }
    if (text == null) return { save: create(), status: 'new' };
    let raw;
    try { raw = JSON.parse(text); } catch (_) { raw = undefined; }
    if (!isObj(raw)) {
      try { store.setItem(BACKUP_KEY, String(text).slice(0, 200000)); } catch (_) {}
      return { save: create(), status: 'corrupt' };
    }
    const m = migrate(raw);
    return { save: m.save, status: m.migrated ? 'migrated' : 'loaded' };
  }

  function persist(save, store) {
    if (store === undefined) store = storage();
    if (!store) return false;
    try { store.setItem(KEY, JSON.stringify(save)); return true; }
    catch (_) { return false; }
  }

  /* A new protocol keeps achievements, the released Zieldaten and the
     settings. A complete reset keeps nothing. */
  function resetRun(save, seed) {
    const fresh = create(seed);
    fresh.settings = Object.assign({}, save.settings);
    fresh.perm = JSON.parse(JSON.stringify(save.perm));
    return fresh;
  }
  function resetAll(save, seed) {
    const fresh = create(seed);
    return fresh;
  }

  return { KEY, BACKUP_KEY, VERSION, create, normalize, migrate, load, persist, resetRun, resetAll, storage, defaultSettings };
})();

if (typeof window !== 'undefined') window.FPState = FPState;
if (typeof module !== 'undefined') module.exports = FPState;
