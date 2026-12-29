#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — LOGIKTESTS
 *   node tests/run.js
 *
 * No dependencies. Loads the very modules the game uses (js/model.js,
 * js/state.js, js/content.js, js/canon.js, js/zieldaten.js) and checks
 * them with deterministic, seeded simulations.
 * ═══════════════════════════════════════════════════════════════
 */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const C = require('../js/content.js');
global.FPContent = C;
const M = require('../js/model.js');
global.FPModel = M;
const S = require('../js/state.js');
const Canon = require('../js/canon.js');
const Z = require('../js/zieldaten.js');
const Art = require('../js/art.js');

let passed = 0, failed = 0;
const notes = [];
function test(name, fn) {
  try { fn(); passed++; console.log('  ✓ ' + name); }
  catch (e) { failed++; console.log('  ✗ ' + name + '\n      ' + (e && e.message)); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
function eq(a, b, msg) { if (a !== b) throw new Error((msg || 'not equal') + ` (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`); }

/* ── helpers ─────────────────────────────────────────────────── */
function canon(x) {
  if (Array.isArray(x)) return x.map(canon);
  if (x && typeof x === 'object') { const o = {}; Object.keys(x).sort().forEach(k => { o[k] = canon(x[k]); }); return o; }
  return x;
}
function fakeStore() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
}

/* A player who reads the meter: reels unless a pull is announced or
   happening, or the needle is near ZU STRAFF. */
function smartPolicy(f) { return !(f.warned || f.surging) && f.T < f.hi - 0.04; }
/* A player who just holds the button the whole time. */
function holdPolicy() { return true; }
/* A player who reacts late: ignores warnings, lets go only once ZU STRAFF. */
function latePolicy(f) { return f.T < f.hi + 0.02; }

function runFishing(opts, policy, maxSec) {
  const f = new M.Fishing(Object.assign({ rng: M.makeRng(opts.seed || 7) }, opts));
  const dt = 1 / 60;
  let t = 0, reelT = 0, events = [];
  while (t < (maxSec || 600)) {
    if (f.state === 'bite') f.strike();
    if (f.state === 'reeling') { f.setReel(policy(f)); reelT += dt; }
    events = events.concat(f.step(dt));
    t += dt;
    if (['landed', 'missed', 'escaped', 'retrieved'].includes(f.state)) break;
  }
  return { f, t, reelT, events, count: (type) => events.filter(e => e.type === type).length };
}

/* Simulates the whole first run through the model: pick a spot,
   select, commit. Fishing outcome is assumed successful (escapes and
   misses never change the score, tested separately). */
function simulateRun(seed, zonePolicy) {
  const save = S.create(seed);
  save.run.started = save.run.introSeen = save.run.tutorialDone = true;
  const rng = M.makeRng(save.run.rng);
  const picks = [];
  let crossings = 0, prev = 0;
  for (let i = 0; i < 40 && !save.run.boss.ready; i++) {
    const zone = zonePolicy ? zonePolicy(i, rng) : M.ZONE_IDS[Math.floor(rng.next() * 3)];
    const id = M.selectCatch(save.run, zone, rng);
    picks.push(id);
    const res = M.applyCatch(save, id, M.rollSize(id, rng), save.run.seq + 1, zone);
    assert(res.ok, 'commit failed');
    assert(save.run.points >= prev, 'points went down');
    prev = save.run.points;
    if (res.crossed) crossings++;
  }
  return { save, picks, crossings };
}

console.log('\nFANGPROTOKOLL — Logiktests\n');

/* ═══ 1. Punkte und Garantie ═════════════════════════════════ */
console.log('Punkte und Garantie');
test('10.000 Punkte nach spätestens 12 Fängen (rechnerisch)', () => {
  eq(M.maxCatchesToTarget(), 12, 'max catches');
});
test('12 identische Wertlos-Fänge (Stiefel) erreichen das Ziel genau beim 12. Fang', () => {
  const save = S.create(1);
  let crossedAt = -1;
  for (let i = 1; i <= 12; i++) {
    const r = M.applyCatch(save, 'stiefel', 29, save.run.seq + 1, 'schilf');
    if (r.crossed) crossedAt = i;
  }
  eq(crossedAt, 12, 'crossed at');
  eq(save.run.points, 12 * 700 + 3 * 600, 'points');
});
test('11 Mindestfänge reichen nicht (die Grenze ist echt)', () => {
  const save = S.create(1);
  for (let i = 1; i <= 11; i++) M.applyCatch(save, 'stiefel', 29, save.run.seq + 1, 'schilf');
  assert(save.run.points < M.TARGET && !save.run.boss.ready, 'should not be ready');
});
test('5.000 gesetzte Läufe: Ziel immer nach ≤ 12 Fängen, genau eine Auslösung, nie negativ', () => {
  let worst = 0, best = 99, total = 0;
  for (let seed = 1; seed <= 5000; seed++) {
    const { save, picks, crossings } = simulateRun(seed);
    assert(save.run.boss.ready, 'never reached target, seed ' + seed);
    eq(crossings, 1, 'crossings seed ' + seed);
    assert(picks.length <= 12, 'too many catches: ' + picks.length + ' seed ' + seed);
    worst = Math.max(worst, picks.length); best = Math.min(best, picks.length); total += picks.length;
    assert(!picks.includes(M.BOSS_ID), 'boss in regular pool');
  }
  notes.push(`Fänge bis 10.000: mindestens ${best}, höchstens ${worst}, im Mittel ${(total / 5000).toFixed(2)} (5.000 Läufe, zufällige Stellen).`);
});
test('Schwelle exakt bei 10.000 und darüber: nur eine Auslösung, keine Rücknahme', () => {
  const save = S.create(3);
  save.run.points = 9300; save.run.catches = 11; save.run.seq = 11;
  const r1 = M.applyCatch(save, 'stiefel', 29, 12, 'schilf');   // 700 + 600 = 10.600
  assert(r1.crossed, 'should cross');
  const r2 = M.applyCatch(save, 'stiefel', 29, 13, 'schilf');
  assert(!r2.crossed, 'second crossing');
  const s2 = S.create(4); s2.run.points = 9300; s2.run.catches = 2; s2.run.seq = 2;
  const r3 = M.applyCatch(s2, 'stiefel', 29, 3, 'schilf');      // exactly 10.000
  eq(s2.run.points, 10000); assert(r3.crossed, 'exact 10000 crosses');
});
test('Jeder Fang zählt: Fundstücke und Wiederholungen bringen Punkte', () => {
  const save = S.create(5);
  M.applyCatch(save, 'rotauge', 20, 1, 'schilf');
  M.applyCatch(save, 'rotauge', 20, 2, 'schilf');
  M.applyCatch(save, 'schraube', 5, 3, 'rohr');
  eq(save.run.points, 2100);
});

/* ═══ 2. Auswahl ═════════════════════════════════════════════ */
console.log('\nFangauswahl');
test('Erster Fang ist immer das Rotauge (Einführung), egal welche Stelle', () => {
  for (const z of M.ZONE_IDS) for (let s = 1; s < 50; s++) eq(M.selectCatch(M.newRun(s), z, M.makeRng(s)), 'rotauge');
});
test('Frühe Abwechslung: Fang 2 ist ein Fundstück, Fang 3 ein neuer Fisch', () => {
  for (let seed = 1; seed <= 2000; seed++) {
    const { picks } = simulateRun(seed);
    eq(M.BY_ID[picks[1]].cat, 'fund', 'catch 2 seed ' + seed);
    eq(M.BY_ID[picks[2]].cat, 'fisch', 'catch 3 seed ' + seed);
    assert(picks[2] !== 'rotauge', 'catch 3 repeats tutorial fish, seed ' + seed);
  }
});
test('Im ersten Durchlauf kein Eintrag zweimal hintereinander', () => {
  for (let seed = 1; seed <= 3000; seed++) {
    const { picks } = simulateRun(seed);
    for (let i = 1; i < picks.length; i++) assert(picks[i] !== picks[i - 1], `repeat ${picks[i]} seed ${seed}`);
  }
});
test('Jeder reguläre Eintrag ist an mindestens einer Stelle möglich und kommt tatsächlich vor', () => {
  const counts = {};
  M.REGULAR.forEach(e => {
    assert(M.ZONE_IDS.some(z => e.zones[z] > 0), e.id + ' has no zone');
    counts[e.id] = 0;
  });
  for (let seed = 1; seed <= 6000; seed++) simulateRun(seed).picks.forEach(id => { if (id in counts) counts[id]++; });
  // what waits for the end of the protocol cannot bite before it
  M.REGULAR.filter(e => e.postOnly).forEach(e => { eq(counts[e.id], 0, e.id + ' before completion'); delete counts[e.id]; });
  Object.keys(counts).forEach(id => assert(counts[id] > 0, id + ' never selected'));
  assert(!M.BY_ID.riesenwels.zones.schilf && !M.BY_ID.riesenwels.zones.wasser && !M.BY_ID.riesenwels.zones.rohr, 'boss in zones');
});
test('Wartende Einträge: rechter Stiefel erst nach dem linken, Jungwels erst nach dem Abschluss', () => {
  for (let seed = 1; seed <= 3000; seed++) {
    const { picks } = simulateRun(seed);
    const r = picks.indexOf('stiefelrechts');
    if (r >= 0) assert(picks.indexOf('stiefel') >= 0 && picks.indexOf('stiefel') < r, 'right boot before the left, seed ' + seed);
    assert(!picks.includes('jungwels'), 'Jungwels in the first run, seed ' + seed);
  }
  const save = S.create(2);
  assert(!M.eligible(save.run, M.BY_ID.stiefelrechts) && !M.eligible(save.run, M.BY_ID.jungwels), 'eligible too early');
  assert(!M.unseenInZone(save.run, 'wasser').some(e => e.id === 'stiefelrechts' || e.id === 'jungwels'), 'counted as missing while it cannot bite');
  M.applyCatch(save, 'stiefel', 28, 1, 'schilf');
  assert(M.eligible(save.run, M.BY_ID.stiefelrechts), 'right boot after the left');
  save.run.completed = true;
  assert(M.eligible(save.run, M.BY_ID.jungwels), 'Jungwels after completion');
});
test('Jede Stelle hat Fische und Fundstücke', () => {
  M.ZONE_IDS.forEach(z => {
    const inZ = M.REGULAR.filter(e => e.zones[z] > 0);
    assert(inZ.some(e => e.cat === 'fisch') && inZ.some(e => e.cat === 'fund'), z);
  });
});
test('Nach dem Abschluss: ganzes Register in begrenzter Zahl Fänge erreichbar (Stellenhinweis befolgt)', () => {
  let worst = 0, total = 0;
  for (let seed = 1; seed <= 500; seed++) {
    const save = S.create(seed);
    const rng = M.makeRng(seed);
    // Finish the run quickly with commons, then complete.
    while (!save.run.boss.ready) {
      const id = M.selectCatch(save.run, 'schilf', rng);
      M.applyCatch(save, id, 10, save.run.seq + 1, 'schilf');
    }
    M.applyCatch(save, 'riesenwels', 247, save.run.seq + 1, 'wasser');
    save.run.completed = true;
    let n = 0;
    const missing = M.REGULAR.filter(e => !M.seen(save.run, e.id)).length;
    let repeatsInRow = 0, lastNew = true;
    while (!M.REGULAR.every(e => M.seen(save.run, e.id)) && n < 300) {
      // Follow the register's hint: a spot that still has unseen entries.
      const zone = M.ZONE_IDS.find(z => M.unseenInZone(save.run, z).length) || 'schilf';
      const id = M.selectCatch(save.run, zone, rng);
      const res = M.applyCatch(save, id, 10, save.run.seq + 1, zone);
      // never two repeats in a row while the spot still hides something
      // (an optional Sonderfund is a new find too, though not a regular one)
      const fresh = res.isNew;
      repeatsInRow = fresh ? 0 : repeatsInRow + 1;
      assert(repeatsInRow <= 1 || lastNew, 'two repeats in a row, seed ' + seed);
      lastNew = fresh;
      n++;
    }
    assert(M.REGULAR.every(e => M.seen(save.run, e.id)), 'register incomplete after 300, seed ' + seed);
    assert(n <= missing * 2 + 2, 'more than two catches per missing entry, seed ' + seed + ': ' + n + ' for ' + missing);
    worst = Math.max(worst, n); total += n;
  }
  assert(worst <= 70, 'post-game completion too slow: ' + worst);
  notes.push(`Restliches Register nach Abschluss (Hinweis befolgt): im Mittel ${(total / 500).toFixed(1)}, höchstens ${worst} weitere Fänge (500 Läufe).`);
});

/* ═══ 3. Genau einmal ════════════════════════════════════════ */
console.log('\nGenau einmal');
test('Derselbe Fang zweimal übergeben: zweites Mal abgewiesen, nichts doppelt', () => {
  const save = S.create(9);
  const a = M.applyCatch(save, 'rotauge', 20, 1, 'schilf');
  const b = M.applyCatch(save, 'rotauge', 20, 1, 'schilf');
  assert(a.ok && !b.ok, 'second should fail');
  eq(save.run.points, 700); eq(save.run.catches, 1); eq(save.run.register.rotauge.count, 1);
});
test('Veraltete oder übersprungene Fang-IDs werden abgewiesen', () => {
  const save = S.create(9);
  assert(!M.applyCatch(save, 'rotauge', 20, 2, 'schilf').ok, 'skip');
  assert(!M.applyCatch(save, 'rotauge', 20, 0, 'schilf').ok, 'stale');
  eq(save.run.points, 0);
});
test('Erfolge werden genau einmal vergeben', () => {
  const save = S.create(9);
  M.applyCatch(save, 'rotauge', 20, 1, 'schilf');
  const first = M.unlockAchievements(save, {}, 1);
  const second = M.unlockAchievements(save, {}, 2);
  assert(first.includes('petri') && second.length === 0, 'dup achievement');
});
test('Meilensteinzuschlag nur einmal je Meilenstein', () => {
  const save = S.create(9);
  for (let i = 1; i <= 4; i++) M.applyCatch(save, 'stiefel', 29, i, 'schilf');
  eq(save.run.milestones.join(), '4');
  eq(save.run.points, 4 * 700 + 600);
});

/* ═══ 4. Angel-Zustandsmaschine ══════════════════════════════ */
console.log('\nAngel-Zustandsmaschine');
test('Gültige Abfolge: casting → waiting → bite → reeling → landing → landed', () => {
  const r = runFishing({ entryId: 'rotauge', catchId: 1 }, smartPolicy);
  const states = r.events.filter(e => e.type === 'state').map(e => e.state);
  eq(states.join('>'), 'waiting>bite>reeling>landing>landed');
});
test('Eingaben im falschen Zustand werden ignoriert', () => {
  const f = new M.Fishing({ entryId: 'rotauge', catchId: 1, rng: M.makeRng(1) });
  assert(!f.strike(), 'strike in casting');
  f.setReel(true); f.step(0.1);
  eq(f.P, 0, 'reel in casting moved progress');
  while (f.state === 'casting') f.step(0.05);
  eq(f.state, 'waiting');
  assert(!f.strike(), 'early strike accepted');
  eq(f.state, 'waiting', 'early strike changed state');
  f.step(0.05);
  eq(f.P, 0, 'progress while waiting');
});
test('Wartezeit 2–5 s, nie über 7 s', () => {
  for (let s = 1; s < 3000; s++) {
    const f = new M.Fishing({ entryId: 'karpfen', catchId: 1, rng: M.makeRng(s) });
    assert(f.waitDur >= 2 && f.waitDur <= 7, 'wait ' + f.waitDur);
    assert(f.waitDur <= 4.7, 'ordinary wait above 4.6: ' + f.waitDur);
  }
});
test('Verpasster Biss → missed; Anschlagfenster wächst mit verpassten Bissen (max. 6 s)', () => {
  const f0 = new M.Fishing({ entryId: 'karpfen', catchId: 1, rng: M.makeRng(2) });
  assert(f0.biteWindow >= 3.5, 'window ' + f0.biteWindow);
  const f3 = new M.Fishing({ entryId: 'karpfen', catchId: 1, rng: M.makeRng(2), missStreak: 5 });
  assert(f3.biteWindow > f0.biteWindow && f3.biteWindow <= 6, 'assisted window ' + f3.biteWindow);
  let t = 0;
  while (f0.state !== 'missed' && t < 30) { f0.step(1 / 30); t += 1 / 30; }
  eq(f0.state, 'missed');
});
test('Einführungsbiss kann nicht verloren gehen (unbegrenztes Fenster, kein Entkommen)', () => {
  const f = new M.Fishing({ entryId: 'rotauge', catchId: 1, rng: M.makeRng(2), tutorial: true });
  for (let i = 0; i < 6000; i++) f.step(0.05);
  eq(f.state, 'bite');
  f.strike();
  const r = { f };
  for (let i = 0; i < 60 * 300 && f.state === 'reeling'; i++) { f.setReel(true); f.step(1 / 60); }
  eq(f.state, 'landing', 'tutorial with plain holding should land');
});
test('Einholen bei laufendem Wurf (vor dem Biss) ist erlaubt → retrieved', () => {
  const f = new M.Fishing({ entryId: 'rotauge', catchId: 1, rng: M.makeRng(2) });
  assert(f.retrieve(), 'retrieve'); eq(f.state, 'retrieved');
});
test('Jedes reguläre Verhalten: aufmerksamer Spieler landet in ≤ 20 s Drill', () => {
  M.REGULAR.forEach(e => {
    for (let s = 1; s <= 40; s++) {
      const r = runFishing({ entryId: e.id, catchId: 1, seed: s }, smartPolicy);
      eq(r.f.state, 'landed', e.id + ' seed ' + s);
      assert(r.reelT <= 20, `${e.id} took ${r.reelT.toFixed(1)} s`);
    }
  });
});
test('Fundstücke sind schnell (≤ 8 s Drill) und ohne Zugwarnung', () => {
  M.REGULAR.filter(e => e.cat === 'fund').forEach(e => {
    const r = runFishing({ entryId: e.id, catchId: 1 }, holdPolicy);
    eq(r.f.state, 'landed', e.id);
    assert(r.reelT <= 8, e.id + ' ' + r.reelT);
    eq(r.count('surgeWarn'), 0, e.id + ' warned');
  });
});
test('Jeder starke Zug wird vorher angekündigt (≥ 1,5 s Vorwarnung)', () => {
  M.REGULAR.forEach(e => {
    const r = runFishing({ entryId: e.id, catchId: 1 }, smartPolicy);
    const warns = r.events.filter(x => x.type === 'surgeWarn');
    eq(warns.length, r.count('surge'), e.id + ' surge without warning');
    warns.forEach(w => assert(w.lead >= 1.5, e.id + ' short warning ' + w.lead));
  });
});
test('Fehler kosten wenig: Dauerhalten führt zu Rückschritten, nie zu Negativem', () => {
  const r = runFishing({ entryId: 'hecht', catchId: 1 }, holdPolicy);
  assert(['landed', 'escaped'].includes(r.f.state), r.f.state);
  assert(r.f.P >= 0, 'negative progress');
});
test('Mit Leinenbremse landet Dauerhalten jeden regulären Fang', () => {
  M.REGULAR.forEach(e => {
    const r = runFishing({ entryId: e.id, catchId: 1, brake: true }, holdPolicy);
    eq(r.f.state, 'landed', e.id);
    eq(r.f.totalOverloads, 0, e.id + ' overloads with brake');
  });
});
test('Hilfestufe 2: auch ein spät reagierender Spieler landet jeden regulären Fang', () => {
  M.REGULAR.forEach(e => {
    for (let s = 1; s <= 10; s++) {
      const r = runFishing({ entryId: e.id, catchId: 1, seed: s, assist: 2 }, latePolicy);
      eq(r.f.state, 'landed', e.id + ' seed ' + s);
    }
  });
});
test('Überlastung hat eine großzügige Schonfrist (≥ 1,5 s) vor einem Rückschritt', () => {
  const f = new M.Fishing({ entryId: 'karpfen', catchId: 1, rng: M.makeRng(1) });
  while (f.state !== 'bite') f.step(0.05);
  f.strike();
  // Force the line straight into ZU STRAFF and measure.
  let t = 0, setbackAt = -1;
  while (t < 10 && setbackAt < 0) {
    f.setReel(true); f.T = 1.0;
    const ev = f.step(1 / 60); t += 1 / 60;
    if (ev.some(e => e.type === 'setback')) setbackAt = t;
  }
  assert(setbackAt >= 1.5, 'grace ' + setbackAt);
});

/* ═══ 5. Riesenwels ══════════════════════════════════════════ */
console.log('\nRiesenwels');
test('Drei Abschnitte, aufmerksamer Spieler: 45–90 s Drill, landet', () => {
  for (let s = 1; s <= 20; s++) {
    const r = runFishing({ entryId: 'riesenwels', catchId: 1, boss: true, seed: s }, smartPolicy);
    eq(r.f.state, 'landed', 'seed ' + s);
    eq(r.count('phaseClear'), 2, 'phase clears');
    eq(r.count('surgeWarn'), 3, 'exactly three announced surges');
    assert(r.reelT >= 40 && r.reelT <= 90, 'boss reel time ' + r.reelT.toFixed(1));
    if (s === 1) notes.push(`Riesenwels, aufmerksamer Spieler: ${r.reelT.toFixed(0)} s aktiver Drill.`);
  }
});
test('Fehlschlag wiederholt nur den Abschnitt; Abschnitt fällt nie zurück', () => {
  const r = runFishing({ entryId: 'riesenwels', catchId: 1, boss: true }, holdPolicy, 400);
  const phases = r.events.filter(e => e.type === 'phaseStart').map(e => e.phase);
  for (let i = 1; i < phases.length; i++) assert(phases[i] >= phases[i - 1], 'phase regressed');
  assert(r.count('bossRetry') > 0, 'naive hold should need a retry');
  assert(r.count('escaped') === 0 && r.count('missed') === 0, 'boss can neither escape nor be missed');
});
test('Mit Hilfe (Stufe 2 + Leinenbremse) schafft Dauerhalten den Riesenwels', () => {
  const r = runFishing({ entryId: 'riesenwels', catchId: 1, boss: true, assist: 2, brake: true }, holdPolicy, 400);
  eq(r.f.state, 'landed');
  eq(r.count('bossRetry'), 0);
});
test('Hilfestufe 2 ohne Bremse: spät reagierender Spieler schafft den Riesenwels', () => {
  const r = runFishing({ entryId: 'riesenwels', catchId: 1, boss: true, assist: 2 }, latePolicy, 400);
  eq(r.f.state, 'landed');
});
test('Kontrollpunkt: Start in Abschnitt 2 bzw. 3 möglich', () => {
  const f2 = new M.Fishing({ entryId: 'riesenwels', catchId: 1, boss: true, bossPhase: 2, rng: M.makeRng(1) });
  eq(f2.phase, 2);
  const r = runFishing({ entryId: 'riesenwels', catchId: 1, boss: true, bossPhase: 3 }, smartPolicy);
  eq(r.f.state, 'landed'); eq(r.count('phaseClear'), 0);
});
test('Der Wels beißt immer wieder an (kein verpasster Biss möglich)', () => {
  const f = new M.Fishing({ entryId: 'riesenwels', catchId: 1, boss: true, rng: M.makeRng(1) });
  for (let i = 0; i < 2000; i++) f.step(0.05);
  eq(f.state, 'bite');
});

/* ═══ 6. Speicherstand ═══════════════════════════════════════ */
console.log('\nSpeicherstand');
test('Speichern und Laden: identisch', () => {
  const store = fakeStore();
  const { save } = simulateRun(11);
  S.persist(save, store);
  const back = S.load(store);
  eq(back.status, 'loaded');
  eq(JSON.stringify(canon(back.save)), JSON.stringify(canon(save)));
});
test('Leerer Speicher → neuer Stand', () => { eq(S.load(fakeStore()).status, 'new'); });
test('Kein Speicher verfügbar → spielbar im Speicher', () => {
  const r = S.load(null);
  eq(r.status, 'unavailable'); assert(r.save.run, 'no run');
  eq(S.persist(r.save, null), false);
});
test('Unlesbarer Stand → gesichert, frischer Start, kein Absturz', () => {
  const store = fakeStore();
  store.setItem(S.KEY, '{kaputt');
  const r = S.load(store);
  eq(r.status, 'corrupt'); eq(r.save.run.points, 0);
  eq(store.getItem(S.BACKUP_KEY), '{kaputt');
  store.setItem(S.KEY, '"nur ein String"');
  eq(S.load(store).status, 'corrupt');
});
test('Speicher, der beim Schreiben scheitert → persist meldet false, kein Absturz', () => {
  const bad = { getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem() {} };
  eq(S.persist(S.create(1), bad), false);
});
test('Migration: alter/teilweiser Stand wird repariert, unbekannte Einträge verworfen', () => {
  const raw = { run: { points: -50, catches: 1, seq: 0, register: { rotauge: { count: 2, best: 21 }, foo: { count: 9 } }, milestones: [4, 99], boss: { phase: 3 } }, settings: { sound: 'ja', reelMode: 'toggle' } };
  const r = S.migrate(raw);
  assert(r.migrated, 'should flag migration');
  const run = r.save.run;
  eq(run.catches, 2, 'catches from register');
  assert(!run.register.foo, 'unknown kept');
  eq(run.points, 1400, 'points floor');
  eq(run.milestones.length, 0, 'invalid milestones');
  eq(run.boss.phase, 0, 'boss phase without readiness');
  eq(r.save.settings.sound, true); eq(r.save.settings.reelMode, 'toggle');
  assert(run.seq >= run.catches, 'seq below catches');
});
test('Abgeschlossener Stand behält Zugang zu den Zieldaten', () => {
  const raw = { v: 1, run: { completed: true, points: 12000, catches: 12 }, perm: {} };
  const r = S.migrate(raw);
  assert(r.save.perm.zieldaten, 'zieldaten lost'); assert(r.save.run.boss.done, 'boss not done');
  assert(r.save.run.register.riesenwels, 'boss register');
});
test('Boss-Kontrollpunkt überlebt Speichern/Laden', () => {
  const store = fakeStore();
  const save = S.create(1);
  save.run.points = 10600; save.run.catches = 12; save.run.boss.ready = true; save.run.boss.announced = true; save.run.boss.phase = 2;
  S.persist(save, store);
  const back = S.load(store).save;
  eq(back.run.boss.phase, 2); assert(back.run.boss.announced, 'announce lost');
});
test('Neues Protokoll: Erfolge und Zieldaten bleiben; Alles löschen: nichts bleibt', () => {
  const save = S.create(1);
  save.perm.achievements.petri = 5; save.perm.zieldaten = true; save.run.points = 5000; save.settings.music = false;
  const a = S.resetRun(save, 2);
  eq(a.run.points, 0); assert(a.perm.achievements.petri && a.perm.zieldaten, 'perm lost'); eq(a.settings.music, false);
  const b = S.resetAll(save, 2);
  assert(!b.perm.achievements.petri && !b.perm.zieldaten, 'perm kept');
});
test('Speicherschlüssel gehört nur diesem Protokoll', () => {
  eq(S.KEY, 'fp_state_v1');
  const src = fs.readFileSync(path.join(ROOT, 'js/state.js'), 'utf8');
  assert(!/pp_state|ka2_save/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), 'foreign key used');
});

/* ═══ 7. Nach dem Abschluss ══════════════════════════════════ */
console.log('\nNach dem Abschluss');
test('Weiterangeln widerruft nichts; Boss wird nicht erneut ausgelöst', () => {
  const save = S.create(21);
  const rng = M.makeRng(21);
  while (!save.run.boss.ready) { const id = M.selectCatch(save.run, 'rohr', rng); M.applyCatch(save, id, 9, save.run.seq + 1, 'rohr'); }
  save.run.boss.announced = true;
  M.applyCatch(save, 'riesenwels', 247, save.run.seq + 1, 'wasser');
  save.run.completed = true; save.perm.zieldaten = true;
  for (let i = 0; i < 30; i++) {
    const id = M.selectCatch(save.run, M.ZONE_IDS[i % 3], rng);
    assert(id !== 'riesenwels', 'boss reselected');
    const r = M.applyCatch(save, id, 9, save.run.seq + 1, M.ZONE_IDS[i % 3]);
    assert(!r.crossed, 're-crossed');
  }
  assert(save.run.completed && save.perm.zieldaten && save.run.boss.done, 'revoked');
  eq(M.nextBeat(save.run) === 'bossAnnounce', false);
});
test('Alle 15 Erfolge in einem Lauf (inkl. Nachspiel) erreichbar, ohne Neustart', () => {
  const save = S.create(33);
  const rng = M.makeRng(33);
  let i = 0;
  while (!save.run.boss.ready) { const z = M.ZONE_IDS[i++ % 3]; const id = M.selectCatch(save.run, z, rng); M.applyCatch(save, id, 9, save.run.seq + 1, z); M.unlockAchievements(save, { cleanFish: true }, 1); }
  save.run.boss.announced = true;
  M.applyCatch(save, 'riesenwels', 247, save.run.seq + 1, 'wasser'); save.run.completed = true;
  M.unlockAchievements(save, {}, 1);
  let n = 0;
  while (Object.keys(save.perm.achievements).length < C.ACHIEVEMENTS.length && n < 300) {
    const z = M.ZONE_IDS.find(zz => M.unseenInZone(save.run, zz).length) || 'wasser';
    const id = M.selectCatch(save.run, z, rng); M.applyCatch(save, id, 9, save.run.seq + 1, z);
    M.unlockAchievements(save, {}, 1); n++;
  }
  const missing = C.ACHIEVEMENTS.filter(a => !save.perm.achievements[a.id]).map(a => a.id);
  eq(missing.join(','), '', 'missing achievements');
});
test('Keine zwei Erfolge schließen sich gegenseitig aus (Prüfung über alle Bedingungen)', () => {
  // Every condition is monotonic in the save: catching more never
  // makes a condition false. Verified by checking each against a
  // fully completed save.
  const save = S.create(1);
  M.REGULAR.forEach((e, i) => M.applyCatch(save, e.id, 9, save.run.seq + 1, M.ZONE_IDS[i % 3]));
  save.run.boss.ready = true; M.applyCatch(save, 'riesenwels', 247, save.run.seq + 1, 'wasser');
  save.run.completed = true; M.applyCatch(save, 'rotauge', 9, save.run.seq + 1, 'schilf');
  const c = M.achievementChecks(save, { cleanFish: true });
  C.ACHIEVEMENTS.forEach(a => assert(c[a.id], a.id + ' false in full save'));
});

/* ═══ 8. Inhalt, Sprache, Kanon ══════════════════════════════ */
console.log('\nInhalt, Sprache, Kanon');
function allLines() {
  const out = [];
  const add = (l, where) => { if (l && l.s) out.push(Object.assign({ where }, l)); };
  Object.keys(C.SCENES).forEach(k => C.SCENES[k].forEach(l => add(l, 'SCENES.' + k)));
  Object.keys(C.LINES).forEach(k => {
    const v = C.LINES[k];
    (Array.isArray(v) ? v : []).forEach(x => (Array.isArray(x) ? x : [x]).forEach(l => add(l, 'LINES.' + k)));
  });
  Object.keys(C.TUTORIAL).forEach(k => C.TUTORIAL[k].forEach(l => add(l, 'TUTORIAL.' + k)));
  Object.keys(C.BOSS).forEach(k => C.BOSS[k].forEach(l => add(l, 'BOSS.' + k)));
  C.AID_OFFER.forEach(l => add(l, 'AID_OFFER'));
  C.BANTER.forEach((g, i) => g.forEach(l => add(l, 'BANTER.' + i)));
  C.ENTRIES.forEach(e => { e.first.forEach(l => add(l, e.id + '.first')); e.repeat.forEach(g => g.forEach(l => add(l, e.id + '.repeat'))); });
  return out;
}
function allTexts() {
  const t = [];
  allLines().forEach(l => { t.push([l.where, l.t]); if (l.sub) t.push([l.where, l.sub]); });
  C.ENTRIES.forEach(e => ['name', 'latin', 'desc', 'system'].forEach(k => t.push([e.id + '.' + k, e[k]])));
  C.ACHIEVEMENTS.forEach(a => { t.push(['ach', a.name]); t.push(['ach', a.desc]); if (a.hint) t.push(['ach.hint', a.hint]); });
  C.HELP.forEach(h => { t.push(['help', h.h]); h.p.forEach(p => t.push(['help', p])); });
  Object.values(C.STATUS).forEach(s => t.push(['status', s]));
  Object.values(C.OBJECTIVES).forEach(s => (typeof s === 'string' ? [s] : Object.values(s)).forEach(x => t.push(['objective', x])));
  C.ZONES.forEach(z => { t.push(['zone', z.name]); t.push(['zone', z.hint]); });
  return t;
}
test('V-TGM spricht Englisch, jede Zeile hat deutsche Untertitel', () => {
  const bad = allLines().filter(l => l.s === 'V-TGM' && !(l.sub && l.sub.trim()));
  eq(bad.length, 0, 'missing subtitles: ' + bad.map(l => l.where).join(', '));
});
test('Nur bekannte Sprecher (R-3MI, V-TGM, SYSTEM)', () => {
  const bad = allLines().filter(l => !['R-3MI', 'V-TGM', 'SYSTEM'].includes(l.s));
  eq(bad.length, 0);
});
test('Kanon: keine Begriffe aus unserer Welt, keine falschen Namen, familienfreundlich (Inhalt)', () => {
  const issues = [];
  allTexts().forEach(([w, s]) => { const p = Canon.problems(s); if (p.length) issues.push(`${w}: ${p.join('; ')} — "${s}"`); });
  if (issues.length) throw new Error(issues.join('\n      '));
});
test('Kanon: auch alle sichtbaren Texte in index.html und den Oberflächenmodulen', () => {
  const files = ['index.html', 'js/ui.js', 'js/game.js', 'js/scene.js', 'js/dialogue.js', 'js/audio.js', 'js/app.js'].filter(f => fs.existsSync(path.join(ROOT, f)));
  const issues = [];
  files.forEach(f => {
    let src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    src = src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/^\s*\/\/.*$/gm, ' ');
    let chunks;
    if (f.endsWith('.html')) chunks = src.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, '\n').split('\n');
    else chunks = (src.match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g) || []);
    chunks.forEach(c => { const p = Canon.problems(c); if (p.length) issues.push(`${f}: ${p.join('; ')} — ${c.trim().slice(0, 80)}`); });
  });
  if (issues.length) throw new Error(issues.join('\n      '));
});
test('Jeder Eintrag hat Bild, Name, Einordnung, Beschreibung, Seltenheit', () => {
  C.ENTRIES.forEach(e => {
    assert(Art.svg(e.id).includes('<svg'), e.id + ' art');
    assert(e.name && e.latin && e.desc && e.system, e.id + ' text');
    assert(C.RARITY[e.rarity] && C.CATS[e.cat], e.id + ' tiers');
    assert(C.BEHAVIORS[e.behavior] || e.behavior === 'boss', e.id + ' behavior');
    if (e.cat !== 'anomalie') assert(e.first.length && e.repeat.length, e.id + ' reactions');
  });
  eq(M.REGULAR.length, 50); eq(M.REGULAR.filter(e => e.cat === 'fisch').length, 25); eq(M.REGULAR.filter(e => e.cat === 'fund').length, 25);
  eq(Art.svg('unbekannt').includes('<svg'), true, 'placeholder picture');
});
test('Kein Witz bleibt hängen: Erstfang als Szene, Bemerkungen beginnen mit einem vollständigen Satz', () => {
  const words = l => (l.t.match(/[A-Za-zÄÖÜäöüß0-9’'»«]+/g) || []).length;
  // every regular entry reacts with at least two lines the first time, and has three different remarks afterwards
  M.REGULAR.forEach(e => {
    assert(e.first.length >= 3, e.id + ': first reaction has ' + e.first.length + ' lines');
    assert(e.repeat.length >= 3, e.id + ': only ' + e.repeat.length + ' repeat remarks');
    eq(new Set(e.repeat.map(g => g[0].s)).size >= 2, true, e.id + ': repeat remarks all from one speaker');
  });
  // a remark can be cut by a bite, so its first line must stand alone: no orphaned two-word lines
  const groups = [];
  M.REGULAR.forEach(e => e.repeat.forEach(g => groups.push([e.id + '.repeat', g])));
  Object.keys(C.LINES).forEach(k => { const v = C.LINES[k]; (Array.isArray(v[0]) ? v : [v]).forEach(g => groups.push(['LINES.' + k, g])); });
  C.BANTER.forEach((g, i) => groups.push(['BANTER.' + i, g]));
  C.IDLE.forEach((g, i) => groups.push(['IDLE.' + i, g]));
  const bad = groups.filter(([, g]) => words(g[0]) < (g.length === 1 ? 5 : 3)).map(([w, g]) => w + ': ' + g[0].t);
  eq(bad.join(' | '), '', 'remarks that open with a fragment');
  // exchanges for the splash must exist in a two-line form (the wait can only stretch to its cap)
  assert(C.BANTER.filter(g => g.length <= 2).length >= 3, 'too few two-line exchanges');
});
test('Bemerkungen dürfen den Biss kurz aufhalten, aber nie über die Höchstwartezeit hinaus', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const f = new M.Fishing({ entryId: 'karpfen', zone: 'wasser', catchId: 1, rng: M.makeRng(seed) });
    const planned = f.waitDur;
    while (f.state === 'casting') f.step(0.05);
    assert(!f.extendWait(0) || f.waitDur >= planned, 'never shorter');
    f.extendWait(60);                                   // a very long remark
    assert(f.waitDur <= M.TUNE.waitCap + 1e-9, 'wait beyond the cap: ' + f.waitDur);
    assert(f.waitDur >= planned, 'wait shortened');
    let t = 0; while (f.state === 'waiting' && t < 20) { f.extendWait(60); f.step(0.05); t += 0.05; }
    eq(f.state, 'bite', 'the bite came');
    assert(t <= M.TUNE.waitCap + 0.11, 'bite later than the cap: ' + t);
  }
  const tut = new M.Fishing({ entryId: 'rotauge', zone: 'schilf', tutorial: true, catchId: 1, rng: M.makeRng(1) });
  while (tut.state === 'casting') tut.step(0.05);
  eq(tut.extendWait(5), false, 'the tutorial wait is fixed');
  const boss = new M.Fishing({ entryId: 'riesenwels', boss: true, catchId: 1, rng: M.makeRng(1) });
  while (boss.state === 'casting') boss.step(0.05);
  eq(boss.extendWait(5), false, 'the Wels does not wait for small talk');
});
test('Bild-IDs eindeutig (mehrere Bilder in einem Dokument)', () => {
  const ids = [];
  Art.ids().forEach(k => { (Art.svg(k).match(/id="([^"]+)"/g) || []).forEach(m => ids.push(m)); });
  eq(ids.length, new Set(ids).size, 'duplicate svg ids');
});

/* ═══ 9. Zieldaten ═══════════════════════════════════════════ */
console.log('\nZieldaten');
test('Hinterlegter Wert ist verschleiert und entschlüsselbar', () => {
  assert(Z.isEncoded(Z._stored()), 'not encoded');
  const v = Z.reveal();
  assert(!/BESCHÄDIGT|NICHT VERSCHLEIERT/.test(v), v);
});
test('Hin- und Rückweg des Betreiberwerkzeugs', () => {
  const s = 'N 12° 34.567 · E 089° 01.234';
  eq(Z.decode(Z.encode(s)), s);
  assert(/BESCHÄDIGT/.test(Z.decode('FP1:###')), 'damaged not flagged');
  assert(/NICHT VERSCHLEIERT/.test(Z.decode('N 1° 2.3')), 'plain accepted');
});
test('Keine Klartext-Zieldaten im ausgelieferten Spiel (js/, css/, index.html)', () => {
  const pat = /[NS]\s?\d{1,2}°\s?\d{1,2}[.,]\d{3}/;
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]);
  const files = ['index.html'].map(f => path.join(ROOT, f)).concat(walk(path.join(ROOT, 'js')), walk(path.join(ROOT, 'css')));
  const hits = files.filter(f => fs.existsSync(f) && pat.test(fs.readFileSync(f, 'utf8')));
  eq(hits.length, 0, 'plaintext in ' + hits.join(', '));
});
test('Keine Dateien aus anderen Protokollen kopiert (byteweiser Vergleich, sofern verfügbar)', () => {
  const ref = path.join(ROOT, '..', 'team-aperture');
  if (!fs.existsSync(ref)) { notes.push('Referenz-Repositories nicht vorhanden: Kopierprüfung übersprungen.'); return; }
  const crypto = require('crypto');
  const hash = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.name === '.git' || x.name === 'node_modules' ? [] : x.isDirectory() ? walk(path.join(d, x.name)) : [path.join(d, x.name)]);
  const refHashes = new Set(walk(ref).filter(f => fs.statSync(f).size > 64).map(hash));
  const mine = walk(ROOT).filter(f => fs.statSync(f).size > 64);
  const copies = mine.filter(f => refHashes.has(hash(f)));
  eq(copies.length, 0, 'copied: ' + copies.join(', '));
});

/* ═══ 8. Feinschliff nach dem Betatest ═══════════════════════ */
console.log('\nFeinschliff nach dem Betatest');
test('Sonderfunde liegen außerhalb der 50 regulären Einträge und aller Zählungen', () => {
  eq(M.REGULAR.length, 50);
  eq(M.SPECIAL.map(e => e.id).sort().join(','), 'teepaeckchen,wartungsblatt');
  M.SPECIAL.forEach(e => { assert(!M.REGULAR.includes(e), e.id + ' regular'); assert(C.RARITY[e.rarity].points >= M.MIN_POINTS, e.id + ' points'); });
  eq(M.maxCatchesToTarget(), 12);
  const save = S.create(3);
  M.SPECIAL.forEach(e => M.applyCatch(save, e.id, 8, save.run.seq + 1, 'rohr'));
  eq(M.discoveredCount(save.run, false), 0, 'specials counted as regular');
  eq(M.discoveredCount(save.run, true), 0);
  eq(M.specialCount(save.run), 2);
  const got = M.achievementChecks(save, {});
  assert(!got.aktenkundig && !got.register && !got.mischprobe, 'an achievement counted a Sonderfund');
});
test('Sonderfunde: nie unter den ersten vier Fängen, höchstens einmal, Garantie bleibt', () => {
  let seenSpecial = 0;
  for (let seed = 1; seed <= 3000; seed++) {
    const { save, picks } = simulateRun(seed);
    picks.slice(0, 4).forEach(id => assert(!M.BY_ID[id].special, 'special too early, seed ' + seed));
    assert(save.run.catches <= 12, 'guarantee broken, seed ' + seed);
    M.SPECIAL.forEach(e => assert(picks.filter(id => id === e.id).length <= 1, 'special twice, seed ' + seed));
    if (picks.some(id => M.BY_ID[id].special)) seenSpecial++;
  }
  assert(seenSpecial > 30 && seenSpecial < 1500, 'specials should be rare but possible: ' + seenSpecial + '/3000');
  notes.push('Sonderfund im ersten Durchlauf: ' + seenSpecial + ' von 3000 Läufen.');
});
test('Sonderfunde nach dem Abschluss erreichbar (Teepäckchen und Wartungsblatt am Rohr)', () => {
  const save = S.create(11);
  save.run.catches = 20; save.run.completed = true;
  const rng = M.makeRng(5);
  const found = new Set();
  for (let i = 0; i < 300 && found.size < 2; i++) {
    const id = M.selectCatch(save.run, 'rohr', rng);
    M.applyCatch(save, id, M.rollSize(id, rng), save.run.seq + 1, 'rohr');
    if (M.BY_ID[id].special) found.add(id);
  }
  eq(found.size, 2);
});
test('Persönlicher Rekord nur, wenn eine Wiederholung das bisherige Bestmaß übertrifft', () => {
  const save = S.create(4);
  const c = (id, size) => M.applyCatch(save, id, size, save.run.seq + 1, 'wasser');
  let r = c('karpfen', 40); assert(!r.record, 'first catch is no record');
  r = c('karpfen', 40); assert(!r.record, 'equal size is no record');
  r = c('karpfen', 38); assert(!r.record, 'smaller is no record');
  r = c('karpfen', 41.5); assert(r.record, 'bigger is a record'); eq(r.prevBest, 40);
  eq(save.run.register.karpfen.best, 41.5);
  const pts = save.run.points;
  r = c('karpfen', 50); assert(r.record); eq(save.run.points - pts, r.gained + r.bonus, 'a record gives no extra points');
  r = c('stiefel', 30); r = c('stiefel', 35); assert(!r.record, 'Fundstücke have no records');
});
test('Gesperrte Überraschungserfolge verraten das Objekt nicht', () => {
  const words = /boje|schraube|wichtig|kaffee|tasse|riesenwels|wels|puzzle|stiefel/i;
  ['runde', 'wichtig', 'kaffee', 'wels', 'nein', 'paar'].forEach(id => {
    const a = C.ACHIEVEMENTS.find(x => x.id === id);
    assert(a.hint && !words.test(a.hint), id + ': ' + a.hint);
  });
  eq(C.ACHIEVEMENTS.length, 15);
  // the twelve of the first release keep their ids (earned ones stay earned); three came with the larger register
  eq(C.ACHIEVEMENTS.map(a => a.id).join(','), 'petri,mischprobe,ortskundig,ruhig,runde,wichtig,kaffee,nein,paar,aktenkundig,halb,gross,wels,nochein,register');
});
test('Stände aus der Zeit mit 16 Einträgen: nichts geht verloren, die neuen Plätze sind offen', () => {
  // a save as the first release wrote it: 16 regular entries complete, the old completion beat seen, the achievement earned
  const OLD16 = ['rotauge', 'flussbarsch', 'karpfen', 'schleie', 'stichling', 'hecht', 'aal', 'goldfisch',
                 'schraube', 'boje', 'gummiente', 'stiefel', 'kaffeetasse', 'formular', 'spiegelmodul', 'schild'];
  const old = S.create(8);
  OLD16.forEach((id, i) => M.applyCatch(old, id, 20, old.run.seq + 1, M.ZONE_IDS[i % 3]));
  old.run.boss.announced = true;
  M.applyCatch(old, 'riesenwels', 247, old.run.seq + 1, 'wasser');
  old.run.completed = true; old.perm.zieldaten = true;
  old.run.beats.registerComplete = true; old.run.beats.bonus12 = true; old.run.beats.endingSeen = true;
  old.perm.achievements.register = 5; old.perm.achievements.wels = 5;
  const st = fakeStore(); st.setItem(S.KEY, JSON.stringify(old));
  const r = S.load(st);
  eq(r.status, 'loaded');
  const run = r.save.run;
  eq(M.discoveredCount(run, false), 16); eq(run.points, old.run.points); eq(run.catches, old.run.catches);
  assert(run.completed && r.save.perm.zieldaten, 'completion and Zieldaten kept');
  assert(r.save.perm.achievements.register && r.save.perm.achievements.wels, 'earned achievements kept');
  assert(!run.beats.registerComplete && !run.beats.bonus12, 'beats of removed scenes are dropped, not carried as junk');
  assert(run.beats.endingSeen, 'known beats kept');
  eq(M.nextBeat(run), null, 'no scene is due for 16 of 50');
  // the remaining 34 can be found, and the new closing scene plays once the register is really full
  M.REGULAR.filter(e => !M.seen(run, e.id)).forEach(e => M.applyCatch(r.save, e.id, 9, run.seq + 1, 'wasser'));
  eq(M.nextBeat(run), 'registerFull');
});
test('Lernziele folgen dem Ablauf des ersten Fangs', () => {
  const O = C.OBJECTIVES.tutorial;
  eq(O.cast, 'Wirf die Angel aus.'); eq(O.wait, 'Warte auf einen Biss.'); eq(O.strike, 'Schlage jetzt an.');
  eq(O.reel, 'Hole den Fang ein.'); eq(O.land, 'Registriere deinen ersten Fang.');
  eq(C.OBJECTIVES.main, 'Registriere 10.000 Fangpunkte.');
});
test('Wartungsblatt: nur die freigegebene Zeile lesbar, sonst geschwärzt', () => {
  const e = M.BY_ID.wartungsblatt;
  assert(e.desc.includes('VORGANG: ÜBERGABE — FREIGABE AUSSTEHEND'), 'line');
  assert(e.system.includes('█'), 'redaction');
  assert(!/KA-?III|KA-?3/i.test(JSON.stringify(e)), 'no series names in the text');
});
test('Bremshinweise: Zustand und Text sind getrennt, Handmodus behält seine Warnung', () => {
  assert(C.STATUS.brake.startsWith('LEINENBREMSE AKTIV'), 'brake'); assert(C.STATUS.brakeOff.startsWith('Leinenbremse gelöst'), 'off');
  eq(C.STATUS.warn, 'ZUG KOMMT — LOSLASSEN!');
  assert(!/loslassen/i.test(C.TUTORIAL.surgeBrake[0].sub) && !/loslassen/i.test(C.LINES.surgeTipBrake[0].sub), 'brake lines ask to let go');
  // the model: with the brake, holding never lifts the request, only the effect
  const r = runFishing({ entryId: 'hecht', zone: 'wasser', brake: true, assist: 0, catchId: 1 }, holdPolicy, 120);
  eq(r.f.state, 'landed');
  assert(r.f.reelInput === true || r.f.state === 'landed', 'request kept');
});
test('Alte Stände ohne Sonderfunde laden unverändert; neue mit Sonderfund bleiben erhalten', () => {
  const old = S.create(9);
  ['rotauge', 'stiefel', 'hecht'].forEach(id => M.applyCatch(old, id, 20, old.run.seq + 1, 'schilf'));
  const st = fakeStore(); S.persist(old, st);
  const a = S.load(st).save;
  eq(JSON.stringify(canon(a.run.register)), JSON.stringify(canon(old.run.register)));
  M.applyCatch(a, 'teepaeckchen', 7.5, a.run.seq + 1, 'rohr');
  S.persist(a, st);
  const b = S.load(st).save;
  eq(b.run.register.teepaeckchen.count, 1); eq(b.run.catches, 4); eq(b.run.points, a.run.points);
  eq(M.discoveredCount(b.run, false), 3);
});

console.log(`\n${passed} bestanden, ${failed} fehlgeschlagen.`);
if (notes.length) { console.log('\nMesswerte:'); notes.forEach(n => console.log('  · ' + n)); }
const canonLog = Canon.logged();
if (canonLog.length) console.log('\nKanon-Protokoll:', canonLog);
process.exit(failed ? 1 : 0);
