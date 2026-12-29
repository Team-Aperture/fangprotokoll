/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — MODELL
 * Team_Aperture
 *
 * The game without a screen. Everything that decides an outcome lives
 * here and runs the same in the browser and in Node (tests/run.js):
 *
 *   rng            seeded, its state saved with the run
 *   selectCatch    what bites: shuffled weights, unseen bias,
 *                  duplicate protection, forced early variety
 *   applyCatch     points, milestones, register, threshold — and the
 *                  ONLY place a catch is counted (exactly once, by id)
 *   Fishing        one cast, from the splash to the landing: an
 *                  explicit state machine stepped by elapsed time
 *   achievements   pure checks over the save
 *
 * The page never decides anything itself; it draws what this module
 * says and feeds it three inputs: cast, strike, reel on/off.
 * ═══════════════════════════════════════════════════════════════
 */

const FPModel = (() => {
  'use strict';

  const C = (typeof FPContent !== 'undefined') ? FPContent
          : (typeof require !== 'undefined' ? require('./content.js') : null);

  const TARGET = 10000;
  const MILESTONES = { 4: 600, 8: 600, 12: 600 };
  const ZONE_IDS = C.ZONES.map(z => z.id);
  const BY_ID = {};
  C.ENTRIES.forEach(e => { BY_ID[e.id] = e; });
  const REGULAR = C.ENTRIES.filter(e => e.cat !== 'anomalie' && !e.special);
  // optional Sonderfunde: outside the 50, outside every count and goal
  const SPECIAL = C.ENTRIES.filter(e => e.special);
  const BOSS_ID = 'riesenwels';
  const TUTORIAL_ID = 'rotauge';

  /* ═══ RNG ═════════════════════════════════════════════════════
     mulberry32. Small, fast, and its whole state is one integer, so
     the run can store it and a reload continues the same sequence. */
  function makeRng(seed) {
    let a = (seed >>> 0) || 1;
    const r = {
      next() {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
      range(lo, hi) { return lo + (hi - lo) * r.next(); },
      get state() { return a >>> 0; },
      set state(v) { a = (v >>> 0) || 1; },
    };
    return r;
  }

  function weightedPick(items, weights, rng) {
    let total = 0;
    for (const w of weights) total += Math.max(0, w);
    if (total <= 0) return null;
    let x = rng.next() * total;
    for (let i = 0; i < items.length; i++) {
      x -= Math.max(0, weights[i]);
      if (x < 0) return items[i];
    }
    for (let i = items.length - 1; i >= 0; i--) if (weights[i] > 0) return items[i];
    return null;
  }

  /* ═══ SCORING ═════════════════════════════════════════════════ */
  function pointsFor(entryId) {
    const e = BY_ID[entryId];
    return e ? C.RARITY[e.rarity].points : 0;
  }
  const MIN_POINTS = Math.min(...REGULAR.map(e => C.RARITY[e.rarity].points));

  /* The guarantee, computed rather than claimed: the smallest number
     of landed catches that reaches the target even if every single one
     is worth the minimum. tests/run.js asserts it is 12. */
  function maxCatchesToTarget() {
    let pts = 0;
    for (let n = 1; n < 1000; n++) {
      pts += MIN_POINTS + (MILESTONES[n] || 0);
      if (pts >= TARGET) return n;
    }
    return Infinity;
  }

  /* ═══ RUN ═════════════════════════════════════════════════════ */
  function newRun(seed) {
    return {
      seed: seed >>> 0,
      rng: seed >>> 0 || 1,
      started: false,
      introSeen: false,
      tutorialDone: false,
      points: 0,
      catches: 0,            // landed regular catches
      seq: 0,                // id of the last committed catch (exactly-once guard)
      register: {},          // id → { count, first, best }
      recent: [],            // last ids, for duplicate protection
      zonesUsed: {},
      zoneCatches: {},       // zone → count
      milestones: [],        // catch numbers whose bonus was paid
      beats: {},             // story beats already shown
      sinceNew: 0,           // catches since the last new discovery
      assist: { missStreak: 0, trouble: 0, escapes: 0, misses: 0 },
      boss: { ready: false, announced: false, phase: 0, retries: 0, done: false },
      completed: false,
      postCatches: 0,
      playMs: 0,             // active play time, neutral information only
      largest: null,         // { id, size } largest regular fish
      lastZone: 'schilf',
    };
  }

  function seen(run, id) { return !!(run.register[id] && run.register[id].count > 0); }
  function hasCat(run, cat) { return REGULAR.some(e => e.cat === cat && seen(run, e.id)); }
  function discoveredCount(run, includeBoss) {
    return REGULAR.filter(e => seen(run, e.id)).length + (includeBoss && seen(run, BOSS_ID) ? 1 : 0);
  }
  function specialCount(run) { return SPECIAL.filter(e => seen(run, e.id)).length; }
  /* Two entries wait for something: the right boot for the left one,
     the young Wels for the end of the protocol. Until then they do
     not bite and are not counted as missing at a spot. */
  function eligible(run, e) {
    if (e.needs && !seen(run, e.needs)) return false;
    if (e.postOnly && !run.completed) return false;
    return true;
  }
  function unseenInZone(run, zone) {
    return REGULAR.filter(e => (e.zones[zone] || 0) > 0 && !seen(run, e.id) && eligible(run, e));
  }

  /* ═══ WHAT BITES ══════════════════════════════════════════════
     1. The very first catch is the tutorial Rotauge. Always.
     2. Catch 2 is a Fundstück, catch 3 an interesting fish (unseen,
        preferably not common). Bad luck cannot hide the variety.
     3. Rarely, from the 5th catch on, an optional Sonderfund that
        has not been found yet takes the place of the ordinary pick.
        Found once, never again. Worth at least the minimum points,
        so the twelve-catch guarantee is untouched.
     4. After completion the register fills without a grind: as long
        as the chosen spot still holds something unknown, most catches
        are new, and two repeats never follow each other.
     5. Otherwise: zone weight × rarity × unseen bias, with the last
        two catches excluded in the first run (no instant repeats). */
  const RARITY_W = { gewoehnlich: 1, ungewoehnlich: 0.62, selten: 0.34, legendaer: 0 };

  function selectCatch(run, zone, rng) {
    if (!ZONE_IDS.includes(zone)) zone = 'schilf';
    if (run.catches === 0 && !seen(run, TUTORIAL_ID)) return TUTORIAL_ID;

    const inZone = REGULAR.filter(e => (e.zones[zone] || 0) > 0 && eligible(run, e));
    const pickFrom = (list) => {
      if (!list.length) return null;
      const ws = list.map(e => (e.zones[zone] || 0.5) * (RARITY_W[e.rarity] || 1) * (seen(run, e.id) ? 1 : 3));
      const p = weightedPick(list, ws, rng);
      return p ? p.id : null;
    };

    if (!run.completed) {
      if (run.catches === 1 && !hasCat(run, 'fund')) {
        const funds = inZone.filter(e => e.cat === 'fund');
        const unseenFunds = funds.filter(e => !seen(run, e.id));
        const id = pickFrom(unseenFunds) || pickFrom(funds);
        if (id) return id;
      }
      if (run.catches === 2) {
        const fish = inZone.filter(e => e.cat === 'fisch' && !seen(run, e.id));
        const interesting = fish.filter(e => e.rarity !== 'gewoehnlich');
        const id = pickFrom(interesting) || pickFrom(fish);
        if (id) return id;
      }
    }

    const special = pickSpecial(run, zone, rng);
    if (special) return special;

    if (run.completed) {
      const open = inZone.filter(e => !seen(run, e.id));
      if (open.length && (run.sinceNew >= 1 || rng.next() < POST_NEW)) {
        const id = pickFrom(open);
        if (id) return id;
      }
    }

    const recent = run.completed ? run.recent.slice(-1) : run.recent.slice(-2);
    const weights = inZone.map(e => {
      let w = (e.zones[zone] || 0) * (RARITY_W[e.rarity] || 1);
      if (!seen(run, e.id)) w *= 3;
      if (recent.includes(e.id)) w = 0;
      return w;
    });
    let pick = weightedPick(inZone, weights, rng);
    if (!pick) pick = weightedPick(inZone, inZone.map(e => e.zones[zone] || 0), rng);
    return pick ? pick.id : TUTORIAL_ID;
  }
  const POST_NEW = 0.75;
  const SPECIAL_CHANCE = { run: 0.06, post: 0.12 };
  function pickSpecial(run, zone, rng) {
    if (run.catches < 4) return null;
    const open = SPECIAL.filter(e => (e.zones[zone] || 0) > 0 && !seen(run, e.id));
    if (!open.length) return null;
    if (rng.next() >= (run.completed ? SPECIAL_CHANCE.post : SPECIAL_CHANCE.run)) return null;
    return open[Math.floor(rng.next() * open.length) % open.length].id;
  }

  function rollSize(entryId, rng) {
    const e = BY_ID[entryId];
    if (!e) return 0;
    const [lo, hi] = e.size;
    // A gentle bell: average of two draws, rounded to 0.5 cm.
    const t = (rng.next() + rng.next()) / 2;
    return Math.round((lo + (hi - lo) * t) * 2) / 2;
  }

  /* ═══ COMMIT ══════════════════════════════════════════════════
     The one place a catch becomes points. catchId must be exactly
     run.seq + 1; anything else (a repeated click, a replayed
     animation, a second tab firing late) is refused and changes
     nothing. Returns what happened, for the screen to show. */
  function applyCatch(save, entryId, size, catchId, zone) {
    const run = save.run;
    const e = BY_ID[entryId];
    if (!e) return { ok: false, reason: 'unknown' };
    if (catchId !== run.seq + 1) return { ok: false, reason: 'duplicate' };
    run.seq = catchId;

    const isBoss = e.cat === 'anomalie';
    const isNew = !seen(run, entryId);
    const gained = pointsFor(entryId);
    let bonus = 0;

    if (!isBoss) {
      run.catches += 1;
      const m = MILESTONES[run.catches];
      if (m && !run.milestones.includes(run.catches)) { bonus = m; run.milestones.push(run.catches); }
      if (zone && ZONE_IDS.includes(zone)) {
        run.zonesUsed[zone] = true;
        run.zoneCatches[zone] = (run.zoneCatches[zone] || 0) + 1;
      }
      run.recent.push(entryId);
      if (run.recent.length > 4) run.recent.shift();
      if (run.completed) run.postCatches += 1;
      if (e.cat === 'fisch' && (!run.largest || size > run.largest.size)) run.largest = { id: entryId, size };
    } else {
      run.boss.done = true;
    }

    const prevPoints = run.points;
    run.points = Math.max(0, prevPoints + gained + bonus);

    const r = run.register[entryId] || { count: 0, first: catchId, best: 0 };
    const prevBest = r.count > 0 ? r.best : 0;
    r.count += 1;
    if (size > r.best) r.best = size;
    run.register[entryId] = r;
    run.sinceNew = isNew ? 0 : run.sinceNew + 1;

    // Threshold: exactly once, on the catch that crosses it.
    let crossed = false;
    if (!run.boss.ready && run.points >= TARGET) { run.boss.ready = true; crossed = true; }

    return { ok: true, entry: e, isNew, gained, bonus, crossed, isBoss,
             points: run.points, prevPoints, count: r.count, prevBest,
             // a personal record: a repeat fish that beats the previous best, strictly
             record: e.cat === 'fisch' && r.count > 1 && size > prevBest };
  }

  /* ═══ ASSIST ══════════════════════════════════════════════════
     0 = standard, 1 = gentler, 2 = gentlest. Earned automatically by
     trouble, or chosen permanently in the settings. Never a penalty. */
  function assistLevel(save) {
    if (save.settings && save.settings.assist === 'on') return 2;
    const t = save.run.assist.trouble || 0;
    return Math.max(0, Math.min(2, t >= 3 ? 2 : t >= 1 ? 1 : 0));
  }

  /* ═══ FISHING ═════════════════════════════════════════════════
     One cast, as an explicit state machine:

       casting → waiting → bite → reeling → landing → landed
                    │         └→ missed
                    └→ retrieved           reeling → escaped
       (boss)                              reeling → phaseclear → reeling
                                           reeling → bossretry  → reeling

     step(dt) advances by elapsed seconds and returns the events that
     happened. Inputs: strike(), setReel(on), retrieve(). An input in
     the wrong state is ignored and returns false. Nothing here uses
     wall-clock time or timers; pausing is simply not calling step. */
  const TUNE = {
    castDur: 0.9,
    lo: 0.25,
    hi: [0.75, 0.80, 0.86],
    grace: [1.5, 2.0, 2.7],
    resp: [2.6, 2.2, 1.85],
    warnExtra: [0, 0.4, 0.8],
    surgeScale: [1, 0.86, 0.72],
    maxOverloads: [3, 4, 5],
    reelAdd: 0.32,
    slack: 0.55,
    lowEff: 0.55,
    setback: 0.10,
    fightBack: 0.05,
    landDur: 1.3,
    phaseClearDur: 2.4,
    retryDur: 2.2,
    biteBase: 3.6,
    bitePerMiss: 0.8,
    biteMax: 6.0,
    bossBite: 8.0,
    waitMin: 2.0,
    waitMax: 4.6,
    waitCap: 7.0,
  };

  class Fishing {
    constructor(o) {
      this.entryId = o.entryId;
      this.entry = BY_ID[o.entryId];
      this.zone = o.zone || 'schilf';
      this.boss = !!o.boss;
      this.tutorial = !!o.tutorial;
      this.assist = o.assist || 0;
      this.brake = !!o.brake;
      this.catchId = o.catchId;
      this.rng = o.rng || makeRng(1);
      this.missStreak = o.missStreak || 0;

      this.phase = this.boss ? Math.max(1, Math.min(3, o.bossPhase || 1)) : 0;
      this.behavior = this.boss ? C.BOSS_PHASES[this.phase - 1] : (C.BEHAVIORS[this.tutorial ? 'tutorial' : this.entry.behavior] || C.BEHAVIORS.easy);

      this.state = 'casting';
      this.t = 0;              // time in current state
      this.reelTime = 0;       // time spent in reeling (for pulse/wiggle phase)
      this.T = 0;              // tension 0..1
      this.P = 0;              // progress 0..1 within the phase
      this.overload = 0;       // seconds of accumulated overload
      this.overloads = 0;      // setbacks this catch (this phase, for the boss)
      this.totalOverloads = 0;
      this.reelInput = false;
      this.braking = false;
      this.surgeIdx = 0;
      this.surge = null;       // { stage:'warn'|'active', t, power, dur, warn }
      this.events = [];
      this.waitDur = this.tutorial ? 2.2 : this.boss ? 2.8
        : Math.min(TUNE.waitCap, this.rng.range(TUNE.waitMin, TUNE.waitMax));
      this.nibbles = [];
      if (!this.tutorial && !this.boss) {
        const n = this.rng.next() < 0.6 ? 1 : 2;
        for (let i = 0; i < n; i++) this.nibbles.push(this.rng.range(0.7, Math.max(0.8, this.waitDur - 0.6)));
        this.nibbles.sort((a, b) => a - b);
      }
      this.biteWindow = this.tutorial ? Infinity
        : this.boss ? TUNE.bossBite
        : Math.min(TUNE.biteMax, TUNE.biteBase + TUNE.bitePerMiss * Math.min(3, this.missStreak) + (this.assist >= 2 ? 0.6 : 0));
    }

    emit(type, data) { this.events.push(Object.assign({ type }, data || {})); }
    to(state) { this.state = state; this.t = 0; this.emit('state', { state }); }
    drain() { const e = this.events; this.events = []; return e; }

    get hi() { return TUNE.hi[this.assist] || TUNE.hi[0]; }
    get grace() { return TUNE.grace[this.assist] || TUNE.grace[0]; }
    get escapable() { return !this.tutorial; }
    get maxOverloads() { return TUNE.maxOverloads[this.assist] || 3; }
    get zoneOfTension() { return this.T > this.hi ? 'straff' : this.T < TUNE.lo ? 'locker' : 'gut'; }
    get warned() { return !!(this.surge && this.surge.stage === 'warn'); }
    get surging() { return !!(this.surge && this.surge.stage === 'active'); }
    /* Overall progress across boss phases, for the HUD. */
    get totalProgress() { return this.boss ? ((this.phase - 1) + this.P) / 3 : this.P; }

    setAssist(level) { this.assist = Math.max(0, Math.min(2, level | 0)); }
    setBrake(on) { this.brake = !!on; }

    strike() {
      if (this.state === 'bite') {
        this.T = 0.35;
        this.to('reeling');
        this.emit('hooked', { junk: this.entry && this.entry.cat === 'fund' });
        return true;
      }
      if (this.state === 'waiting') { this.emit('early'); return false; }
      return false;
    }

    setReel(on) {
      on = !!on;
      if (on === this.reelInput) return false;
      this.reelInput = on;
      return true;
    }

    retrieve() {
      if (this.state === 'casting' || this.state === 'waiting') { this.to('retrieved'); return true; }
      return false;
    }

    /* A remark in progress may ask the bite to wait until it has been
       read. Never beyond the cap that every wait obeys, never for the
       tutorial or the Wels, and never shorter than planned. */
    extendWait(seconds) {
      if (this.state !== 'waiting' || this.tutorial || this.boss) return false;
      const want = Math.min(TUNE.waitCap, this.t + Math.max(0, seconds || 0));
      if (want <= this.waitDur) return false;
      this.waitDur = want;
      return true;
    }

    step(dt) {
      if (!(dt > 0)) return this.drain();
      dt = Math.min(dt, 0.1);   // a long frame is split by the caller; never a jump
      this.t += dt;
      switch (this.state) {
        case 'casting':
          if (this.t >= TUNE.castDur) { this.emit('splash'); this.to('waiting'); }
          break;
        case 'waiting':
          while (this.nibbles.length && this.t >= this.nibbles[0]) { this.nibbles.shift(); this.emit('nibble'); }
          if (this.t >= this.waitDur) { this.to('bite'); this.emit('bite', { window: this.biteWindow }); }
          break;
        case 'bite':
          if (this.t >= this.biteWindow) {
            if (this.boss) { this.emit('rebite'); this.t = 0; }   // the Wels simply bites again
            else { this.to('missed'); this.emit('missed'); }
          }
          break;
        case 'reeling': this.stepReel(dt); break;
        case 'phaseclear':
          this.T += (0.2 - this.T) * (1 - Math.exp(-3 * dt));
          if (this.t >= TUNE.phaseClearDur) {
            this.phase += 1;
            this.behavior = C.BOSS_PHASES[this.phase - 1];
            this.P = 0; this.overloads = 0; this.overload = 0; this.surgeIdx = 0; this.surge = null; this.reelTime = 0;
            this.to('reeling');
            this.emit('phaseStart', { phase: this.phase });
          }
          break;
        case 'bossretry':
          this.T += (0.25 - this.T) * (1 - Math.exp(-3 * dt));
          if (this.t >= TUNE.retryDur) {
            this.P = 0; this.overloads = 0; this.overload = 0; this.surgeIdx = 0; this.surge = null; this.reelTime = 0;
            this.T = 0.3;
            this.to('reeling');
            this.emit('phaseStart', { phase: this.phase, retry: true });
          }
          break;
        case 'landing':
          this.T += (0.1 - this.T) * (1 - Math.exp(-4 * dt));
          if (this.t >= TUNE.landDur) { this.to('landed'); this.emit('landed', { entryId: this.entryId }); }
          break;
        default: break;   // terminal: landed, missed, escaped, retrieved
      }
      return this.drain();
    }

    stepReel(dt) {
      const b = this.behavior;
      this.reelTime += dt;
      const a = this.assist;

      // ── surges: announced at a progress point, then pulled ──
      if (!this.surge && b.surges && this.surgeIdx < b.surges.length && this.P >= b.surges[this.surgeIdx].at) {
        const s = b.surges[this.surgeIdx++];
        this.surge = { stage: 'warn', t: 0, power: s.power * (TUNE.surgeScale[a] || 1), dur: s.dur, warn: s.warn + (TUNE.warnExtra[a] || 0) };
        this.emit('surgeWarn', { lead: this.surge.warn, index: this.surgeIdx, total: b.surges.length });
      }
      let surgePull = 0;
      if (this.surge) {
        const s = this.surge;
        s.t += dt;
        if (s.stage === 'warn' && s.t >= s.warn) { s.stage = 'active'; s.t = 0; this.emit('surge', { power: s.power }); }
        else if (s.stage === 'active') {
          const k = Math.min(1, s.t / 0.25) * Math.min(1, Math.max(0, (s.dur - s.t) / 0.3));
          surgePull = s.power * k;
          if (s.t >= s.dur) { this.surge = null; this.emit('surgeEnd'); }
        }
      }

      // ── fish pull ──
      let pull = b.pull;
      if (b.pulse) pull += b.pulse[0] * Math.sin((2 * Math.PI * this.reelTime) / b.pulse[1]);
      if (b.wiggle) pull += b.wiggle * 0.5 * (Math.sin(this.reelTime * 5.3) + Math.sin(this.reelTime * 8.1 + 1.3));
      pull = Math.max(0, pull + surgePull);

      // ── line brake: lets go for the player near the limit ──
      let reeling = this.reelInput;
      if (this.brake) {
        if (reeling && (this.T > this.hi - 0.03 || this.warned || this.surging)) this.braking = true;
        if (this.braking && this.T < this.hi - 0.15 && !this.warned && !this.surging) this.braking = false;
        if (!this.reelInput) this.braking = false;
        if (this.braking) reeling = false;
      }

      // ── tension follows its target smoothly ──
      const target = reeling ? pull + TUNE.reelAdd : pull * TUNE.slack;
      const resp = TUNE.resp[a] || TUNE.resp[0];
      this.T += (target - this.T) * (1 - Math.exp(-resp * dt));
      this.T = Math.max(0, Math.min(1.15, this.T));

      // ── progress ──
      const floor = 0;
      let rate = 0;
      const over = this.T > this.hi;
      if (this.warned) {
        rate = 0;                                   // he braces: nothing to gain, so let go
      } else if (this.surging) {
        rate = reeling ? -TUNE.fightBack : 0;       // fighting the pull loses line; giving line costs nothing
      } else if (reeling && !over) {
        rate = b.reel * (this.T < TUNE.lo ? TUNE.lowEff : 1);
      }
      this.P = Math.max(floor, Math.min(1, this.P + rate * dt));

      // ── overload: only while reeling against a line that is too tight ──
      if (reeling && over) this.overload += dt;
      else this.overload = Math.max(0, this.overload - dt * 1.5);

      if (this.overload >= this.grace) {
        this.overload = 0;
        this.overloads += 1;
        this.totalOverloads += 1;
        this.P = Math.max(floor, this.P - TUNE.setback);
        this.T = 0.42;
        this.emit('setback', { overloads: this.overloads });
        if (this.escapable && this.overloads >= this.maxOverloads) {
          if (this.boss) { this.surge = null; this.to('bossretry'); this.emit('bossRetry', { phase: this.phase }); }
          else { this.to('escaped'); this.emit('escaped'); }
          return;
        }
      }

      if (this.P >= 1) {
        this.surge = null;
        if (this.boss && this.phase < 3) { this.to('phaseclear'); this.emit('phaseClear', { phase: this.phase }); }
        else { this.to('landing'); this.emit('landing'); }
      }
    }
  }

  /* ═══ ACHIEVEMENTS ════════════════════════════════════════════ */
  function achievementChecks(save, ctx) {
    const run = save.run;
    ctx = ctx || {};
    const fishSeen = REGULAR.some(e => e.cat === 'fisch' && seen(run, e.id));
    const fundSeen = REGULAR.some(e => e.cat === 'fund' && seen(run, e.id));
    return {
      petri: run.seq > 0 && discoveredCount(run, true) > 0,
      mischprobe: fishSeen && fundSeen,
      ortskundig: ZONE_IDS.every(z => run.zonesUsed[z]),
      ruhig: !!ctx.cleanFish,
      runde: seen(run, 'boje'),
      wichtig: seen(run, 'schraube'),
      kaffee: seen(run, 'kaffeetasse'),
      nein: seen(run, 'puzzleteil'),
      paar: seen(run, 'stiefel') && seen(run, 'stiefelrechts'),
      aktenkundig: discoveredCount(run, false) >= 8,
      halb: discoveredCount(run, false) >= 25,
      gross: run.boss.ready,
      wels: run.boss.done,
      nochein: run.completed && run.postCatches > 0,
      register: REGULAR.every(e => seen(run, e.id)),
    };
  }
  /* Unlocks into save.perm.achievements; returns the newly unlocked ids. */
  function unlockAchievements(save, ctx, now) {
    const got = achievementChecks(save, ctx);
    const fresh = [];
    C.ACHIEVEMENTS.forEach(a => {
      if (got[a.id] && !save.perm.achievements[a.id]) {
        save.perm.achievements[a.id] = now || 1;
        fresh.push(a.id);
      }
    });
    return fresh;
  }

  /* Which story beat, if any, follows the catch just committed. One at
     a time; the threshold always wins. */
  function nextBeat(run) {
    const b = run.beats;
    if (run.boss.ready && !run.boss.announced && !run.boss.done) return 'bossAnnounce';
    if (run.completed) {
      if (!b.registerFull && REGULAR.every(e => seen(run, e.id))) return 'registerFull';
      return null;
    }
    if (run.catches >= 1 && !b.afterFirst) return 'afterFirst';
    if (run.milestones.includes(4) && !b.bonus4) return 'bonus4';
    if (run.milestones.includes(8) && !b.bonus8) return 'bonus8';
    if (run.catches >= 6 && !b.pausenordnung) return 'pausenordnung';
    if (run.points >= 7000 && !b.shadow) return 'shadow';
    return null;
  }

  return {
    TARGET, MILESTONES, ZONE_IDS, BY_ID, REGULAR, SPECIAL, BOSS_ID, TUTORIAL_ID, TUNE, MIN_POINTS,
    makeRng, weightedPick, pointsFor, maxCatchesToTarget, newRun, seen, hasCat, specialCount,
    discoveredCount, eligible, unseenInZone, selectCatch, rollSize, applyCatch, assistLevel,
    Fishing, achievementChecks, unlockAchievements, nextBeat,
  };
})();

if (typeof window !== 'undefined') window.FPModel = FPModel;
if (typeof module !== 'undefined') module.exports = FPModel;
