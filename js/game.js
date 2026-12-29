/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — SPIELABLAUF
 * Team_Aperture
 *
 * The conductor. It owns the save and the current cast, feeds the
 * model its three inputs (cast, strike, reel on/off), steps it with
 * elapsed time, and tells the scene, the dialogue, the sound and the
 * interface what happened.
 *
 *   title ─→ intro ─→ idle ⇄ cast … catch ─→ reveal ─→ release ─→ beat
 *                      │                                          │
 *                      └──────── 10.000 ─→ Anomalie (3 phases) ───┘
 *                                             └→ ending ─→ Fangbescheid
 *                                                          └→ post-game
 *
 * One rule above all: nothing advances while the game is paused (a
 * menu is open, the tab is hidden). The loop simply stops stepping.
 * ═══════════════════════════════════════════════════════════════
 */

const FPGame = (() => {
  'use strict';

  const C = FPContent, M = FPModel, S = FPState, D = FPDialogue, A = FPAudio, SC = FPScene, UI = FPUI;
  const ACTIVE = ['casting', 'waiting', 'bite', 'reeling', 'phaseclear', 'bossretry', 'landing'];
  const REELING = ['reeling', 'phaseclear', 'bossretry'];

  let save, store, loadStatus;
  let rng;
  let params;
  let speed = 1, test = false;

  let mode = 'boot';         // boot | title | play | ending
  let ui = 'none';           // mirrored to body[data-state]
  let fishing = null;
  let zone = 'schilf';
  let pending = null;        // { t, fn } — a short pause stepped by the loop
  let releaseT = -1;
  let lastRes = null, lastSize = 0;
  let celebrate = 0, nibbleT = 0, shadowFlash = 0;
  let statusHold = 0;
  let biteNag = 0, nagged = false;
  let earlyCooldown = 0;
  let resultsFrom = null;    // 'ending' | 'title' | 'menu'
  let finale = false;        // from the Wels on the hook's last metre to the Fangbescheid
  let idleT = 0, idleNext = 0, idleStage = 0, idleLine = 0;     // standing by the water without casting
  let zoneHops = 0, hopSaid = false, backSaid = false, skipSaid = false, helpSaid = false, retrieveCooldown = 0;

  // inputs
  let ptrDown = false, keyDown = false, clickHold = false, toggleOn = false;
  let lastKeyDownAt = 0;

  let last = 0;
  let ctlMax = 0, ctlKey = '';
  let insetTop = 0, insetBottomNow = 0, lastHH = -1, lastCH = -1;
  let storageWarned = false;

  const rand = () => Math.random();
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const run = () => save.run;

  /* ═══ BOOT ════════════════════════════════════════════════════ */
  function boot() {
    params = new URLSearchParams(location.search);
    test = params.has('test');
    if (test) speed = Math.max(0.25, Math.min(20, parseFloat(params.get('speed')) || 1));

    store = S.storage();
    const loaded = S.load(store);
    save = loaded.save; loadStatus = loaded.status;
    if (loadStatus === 'new' && test && params.get('seed')) save = S.create(parseInt(params.get('seed'), 10) >>> 0);
    rng = M.makeRng(save.run.rng);
    zone = save.run.lastZone || 'schilf';

    UI.init(); D.init(); A.init();
    SC.init(document.getElementById('scene'));
    UI.buildZones(pickZone);
    bindInputs();
    applySettings();
    SC.snapLight(lightFor());

    if (test) exposeTestHooks();
    showTitle();
    last = performance.now();
    requestAnimationFrame(frame);
  }

  function newSeed() {
    if (test && params.get('seed')) return parseInt(params.get('seed'), 10) >>> 0;
    try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; } catch (_) { return (Math.random() * 0xffffffff) >>> 0; }
  }

  function persist() {
    const ok = S.persist(save, store);
    if (!ok && !storageWarned && loadStatus !== 'unavailable') {
      storageWarned = true;
      UI.toast('NICHT GESPEICHERT', 'Dieser Browser speichert gerade nicht. Der Fortschritt gilt bis zum Neuladen.');
    }
    return ok;
  }

  function applySettings() {
    const s = save.settings;
    A.setSound(s.sound); A.setMusic(s.music);
    applyMotion();
  }
  function applyMotion() {
    const m = save.settings.motion;
    const sys = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reduced = m === 'reduced' || (m === 'auto' && sys);
    document.body.classList.toggle('reduced-motion', reduced);
    SC.setReduced(reduced); D.setReduced(reduced);
  }

  function setUI(state) {
    ui = state; document.body.dataset.state = state;
    if (mode === 'play') UI.goal(goalText());    // the goal line follows every step
  }
  function setMode(m) { mode = m; document.body.dataset.mode = m; }

  function bossMode() { const b = run().boss; return b.ready && b.announced && !b.done; }
  function goalText() {
    const r = run();
    if (!r.tutorialDone) {
      const O = C.OBJECTIVES.tutorial;
      switch (ui) {
        case 'casting': case 'waiting': return O.wait;
        case 'bite': return O.strike;
        case 'reeling': return O.reel;
        case 'landing': case 'reveal': case 'release': return O.land;
        default: return O.cast;
      }
    }
    if (bossMode()) return C.OBJECTIVES.boss;
    if (finale) return C.OBJECTIVES.ending;
    if (r.completed) return C.OBJECTIVES.post;
    return C.OBJECTIVES.main;
  }
  function lightFor() {
    const r = run();
    if (mode === 'title') return r.completed ? 0.92 : 0.36;
    if (mode === 'ending') return 1;
    if (r.completed) return 0.95;
    if (r.boss.ready) return 0.88;
    return Math.min(0.8, (r.points / M.TARGET) * 0.82);
  }
  function music() {
    const r = run();
    if (mode === 'title') return 'menue';
    if (mode === 'ending') return 'abschluss';
    if (r.boss.ready && !r.boss.done && r.boss.announced) return 'riesenwels';
    return 'teich';
  }

  /* ═══ TITLE ═══════════════════════════════════════════════════ */
  function showTitle() {
    finale = false;
    abortCast();
    D.abort();
    UI.closeAll();
    setMode('title'); setUI('none');
    UI.showChrome(false, false);
    UI.cue(null);
    A.setMood('menue');
    const r = run();
    const started = r.introSeen || r.catches > 0;
    const items = [];
    const reg = { label: 'FANGREGISTER', on: openRegister, dialog: true };
    const ach = { label: 'ERFOLGE', on: openAchievements, dialog: true };
    const set = { label: 'EINSTELLUNGEN', on: openSettings, dialog: true };
    const help = { label: 'HILFE', on: openHelp, dialog: true };
    const fresh = { label: 'NEUES PROTOKOLL', on: confirmNewRun, dialog: true };
    if (r.completed && !r.beats.endingSeen) {
      items.push({ label: 'WEITER', cls: 'go', id: 'titleContinue', on: () => { enterPlay(); startEnding(); } });
      items.push(reg, ach, set, help, fresh);
    } else if (r.completed) {
      items.push({ label: 'WEITER ANGELN', cls: 'go', id: 'titleContinue', on: () => continuePost() });
      items.push({ label: 'FANGBESCHEID ANSEHEN', id: 'titleResults', on: () => showResults('title'), dialog: true });
      items.push(reg, ach, set, help, fresh);
    } else if (started) {
      items.push({ label: 'WEITER ANGELN', cls: 'go', id: 'titleContinue', on: startPlay });
      items.push(reg, ach, set, help, fresh);
    } else {
      items.push({ label: 'PROTOKOLL STARTEN', cls: 'go', id: 'titleStart', on: startPlay });
      items.push(set, help);
      if (Object.keys(save.perm.achievements).length) items.push(ach);
    }
    let note = '';
    if (loadStatus === 'unavailable') note = 'Dieser Browser speichert nichts. Der Fortschritt bleibt nur bis zum Neuladen erhalten.';
    else if (loadStatus === 'corrupt') note = 'Der gespeicherte Stand war unlesbar und wurde beiseitegelegt. Es beginnt ein neues Protokoll.';
    UI.showTitle(items, note);
  }

  function confirmNewRun() {
    UI.confirm('NEUES PROTOKOLL?',
      'Das Becken beginnt von vorn: Fangpunkte, Fänge und Fangregister werden zurückgesetzt. Erfolge, Einstellungen und bereits freigegebene Zieldaten bleiben erhalten.',
      'NEU BEGINNEN', () => {
        save = S.resetRun(save, newSeed());
        rng = M.makeRng(save.run.rng);
        zone = 'schilf';
        loadStatus = 'loaded';
        persist();
        showTitle();
      });
  }
  function confirmWipe() {
    UI.confirm('ALLES LÖSCHEN?',
      'Fortschritt, Erfolge, Einstellungen und freigegebene Zieldaten werden aus diesem Browser entfernt. Das lässt sich nicht rückgängig machen.',
      'ENDGÜLTIG LÖSCHEN', () => {
        save = S.resetAll(save, newSeed());
        rng = M.makeRng(save.run.rng);
        zone = 'schilf';
        loadStatus = 'loaded';
        persist();
        applySettings();
        showTitle();
      });
  }

  /* ═══ PLAY ════════════════════════════════════════════════════ */
  function enterPlay() {
    A.unlock();
    UI.hideTitle();
    UI.closeAll();
    setMode('play');
    UI.showChrome(true, true);
    UI.hud(save);
    UI.goal(goalText());
    SC.snapLight(lightFor());
    A.setMood(music());
  }

  function startPlay() {
    enterPlay();
    const r = run();
    if (!r.started) { r.started = true; persist(); }
    if (!r.introSeen) {
      scene('intro', () => { r.introSeen = true; persist(); toIdle(); });
    } else if (r.boss.ready && !r.boss.announced && !r.boss.done) {
      announceBoss([]);
    } else if (bossMode()) {
      scene('bossResume', () => toIdle());
    } else toIdle();
  }

  function continuePost() {
    finale = false;
    enterPlay();
    const r = run();
    if (!r.beats.postgame) scene('postgame', () => { r.beats.postgame = true; persist(); toIdle(); });
    else toIdle();
  }

  function announceBoss(prefix) {
    shadowFlash = 1;
    A.play('boss');
    // the catch that crossed the threshold may also have paid a Zuschlag
    const late = lastRes && lastRes.bonus && run().seq === lastRes.seq ? C.SCENES.bonusLate : [];
    scene(prefix.concat(late, C.SCENES.bossAnnounce), () => {
      const r = run();
      r.beats.bossAnnounce = true;
      r.boss.announced = true;
      if (r.boss.phase < 1) r.boss.phase = 1;
      persist();
      A.setMood('riesenwels');
      toIdle();
    });
  }

  function scene(nameOrLines, done) {
    const lines = typeof nameOrLines === 'string' ? C.SCENES[nameOrLines] : nameOrLines;
    setUI('scene');
    UI.zones(zone, false);
    UI.reelPanel(false); UI.warn(null); UI.cue(null);
    UI.secondary(null);
    UI.primary('next', 'WEITER', 'Leertaste');
    UI.status(C.STATUS.scene);
    A.duck(true);
    D.scene(lines, () => {
      A.duck(false);
      const cut = D.wasSkipped();
      if (done) done();
      // skipping is always fine; the Anlage mentions it exactly once
      if (cut && !skipSaid && mode === 'play' && ui === 'idle' && run().tutorialDone && !bossMode() && !D.active() && !UI.count()) {
        skipSaid = true;
        D.ambient(pick(C.LINES.skipped), { kind: 'chatter' });
      }
    });
  }

  function toIdle() {
    fishing = null; releaseT = -1; pending = null;
    releaseInputs();
    setUI('idle');
    UI.reelPanel(false); UI.warn(null); UI.cue(null); UI.secondary(null);
    const boss = bossMode();
    if (boss) {
      UI.zones(zone, false);
      UI.primary('boss', 'AUSWERFEN', 'Beckenmitte');
      UI.status(C.STATUS.idleBoss);
    } else {
      UI.zones(zone, true);
      UI.primary('cast', 'AUSWERFEN', 'Leertaste');
      UI.status(C.STATUS.idle);
    }
    UI.goal(goalText());
    UI.hud(save);
    A.setMood(music());
    idleT = 0; idleNext = IDLE_FIRST;
    if (!run().tutorialDone) D.ambient(C.TUTORIAL.cast, { hold: true });
    if (pendingAid) offerAid();
  }

  function pickZone(id) {
    if (ui !== 'idle' || bossMode() || !M.ZONE_IDS.includes(id)) return;
    if (id !== zone) { A.play('select'); zoneHops += 1; }
    zone = id;
    run().lastZone = id;
    UI.zones(zone, true);
    const z = C.ZONES.find(x => x.id === id);
    // after the protocol the spot says how much it still hides instead
    // (by then everyone knows what lives where)
    let text = z.hint;
    if (run().completed) {
      const n = M.unseenInZone(run(), id).length;
      text = n === 0 ? 'Hier ist alles registriert.' : n === 1 ? 'Hier fehlt noch 1 Eintrag.' : 'Hier fehlen noch ' + n + ' Einträge.';
    }
    UI.status(z.name + ': ' + text);
    statusHold = run().completed ? 4 : 2.5;
    idleT = 0;
    if (zoneHops >= 6 && !hopSaid && !D.active() && run().tutorialDone) { hopSaid = true; D.ambient(pick(C.LINES.zoneHop), { kind: 'chatter' }); }
  }
  function cycleZone(dir) {
    const ids = M.ZONE_IDS;
    pickZone(ids[(ids.indexOf(zone) + dir + ids.length) % ids.length]);
  }

  /* ─── one cast ─────────────────────────────────────────────── */
  function cast() {
    if (ui !== 'idle') return;
    A.unlock();
    const r = run();
    const boss = bossMode();
    const tutorial = !r.tutorialDone && r.catches === 0 && !boss;
    const entryId = boss ? M.BOSS_ID : M.selectCatch(r, zone, rng);
    if (boss && r.boss.phase < 1) r.boss.phase = 1;
    fishing = new M.Fishing({
      entryId, zone, boss, tutorial,
      assist: M.assistLevel(save), brake: save.settings.brake,
      catchId: r.seq + 1, rng, missStreak: r.assist.missStreak, bossPhase: r.boss.phase || 1,
    });
    r.rng = rng.state;
    r.lastZone = zone;
    persist();
    nagged = false; biteNag = 0; toggleOn = false; clickHold = false;
    banterState.casts += 1;
    zoneHops = 0;
    brakeUI.reset();
    A.play('cast');
    setUI('casting');
    UI.zones(zone, false);
    UI.primary('wait', 'WARTEN …', 'noch kein Biss');
    UI.secondary('ZURÜCKHOLEN');
    UI.status(C.STATUS.casting);
    if (tutorial) D.ambient(C.TUTORIAL.wait, { hold: true });
    else if (boss) D.ambient(C.BOSS.cast);
    // otherwise a remark in progress simply goes on over the cast
  }

  function retrieve() {
    if (!fishing || !fishing.retrieve()) return;
    A.play('ui');
    toIdle();
    UI.status(C.STATUS.retrieved + ' ' + C.STATUS.idle);
    statusHold = 2;
    if (run().tutorialDone && !bossMode() && !D.active() && retrieveCooldown <= 0 && rand() < 0.5) {
      retrieveCooldown = 40;
      D.ambient(pick(C.LINES.retrieved), { kind: 'chatter' });
    }
  }

  function abortCast() {
    fishing = null; releaseT = -1; pending = null;
    releaseInputs();
  }

  function target() {
    const L = SC.anchors();
    if (!L) return { x: 0, y: 0 };
    return fishing && fishing.boss ? L.boss : L.zones[fishing ? fishing.zone : zone];
  }

  /* ─── events from the model ────────────────────────────────── */
  let pendingAid = false;
  function maybeAid() {
    const r = run();
    if (save.settings.brake || r.beats.aidOffered) return;
    if (r.assist.escapes >= 2 || r.boss.retries >= 1 || r.assist.misses >= 4) pendingAid = true;
  }
  function offerAid() {
    pendingAid = false;
    const r = run();
    if (save.settings.brake || r.beats.aidOffered) return;
    r.beats.aidOffered = true;
    persist();
    releaseInputs();
    const l = C.AID_OFFER[0];
    UI.aid('V-TGM: „' + l.t + '“ — ' + l.sub + ' (Jederzeit in den Einstellungen änderbar.)', () => {
      save.settings.brake = true;
      if (fishing) fishing.setBrake(true);
      persist();
      UI.toast('LEINENBREMSE AN', 'Halten genügt. Bei Zügen lässt die Bremse von selbst los.');
    });
  }

  function handle(e) {
    const r = run();
    const t = target();
    switch (e.type) {
      case 'splash':
        A.play('splash');
        SC.splash(t.x, t.y, fishing.boss ? 1.4 : 0.8);
        setUI('waiting');
        UI.status(C.STATUS.waiting);
        if (!fishing.tutorial && !fishing.boss && !D.active() && !banter(2)) {
          if (rand() < 0.3) D.ambient(pick(r.completed && rand() < 0.5 ? C.LINES.postgame : C.LINES.waiting), { kind: 'chatter' });
        }
        break;
      case 'nibble':
        A.play('nibble'); nibbleT = 1; SC.ripple(t.x, t.y, 0.25);
        break;
      case 'bite':
        A.play('bite');
        SC.ripple(t.x, t.y, 0.7);
        setUI('bite');
        UI.secondary(null);
        UI.primary('strike', 'ANSCHLAGEN', 'Leertaste');
        UI.status(C.STATUS.bite);
        UI.announce('Biss! Jetzt anschlagen.', true);
        if (fishing.tutorial) D.ambient(C.TUTORIAL.bite, { hold: true });
        else D.clearAmbient();          // chatter never talks over a bite
        break;
      case 'rebite':
        A.play('bite');
        D.ambient(C.BOSS.rebite);
        break;
      case 'early':
        A.play('early');
        if (earlyCooldown <= 0) { D.ambient(pick(C.LINES.early)); earlyCooldown = 6; }
        break;
      case 'missed':
        A.play('miss');
        r.assist.missStreak += 1; r.assist.misses += 1;
        if (r.assist.missStreak >= 2) r.assist.trouble = Math.min(3, r.assist.trouble + 1);
        maybeAid();
        D.ambient(r.assist.misses === 1 ? C.LINES.missedFirst : pick(C.LINES.missed));
        setUI('missed');
        UI.cue(null);
        UI.primary('next', 'NEU AUSWERFEN', 'Leertaste');
        UI.status(C.STATUS.missed);
        UI.announce('Verpasst. Keine Punkte verloren.');
        persist();
        after(1.6, toIdle);
        break;
      case 'hooked':
        A.play('strike');
        r.assist.missStreak = 0;
        setUI('reeling');
        UI.reelPanel(true);
        UI.secondary(null);
        brakeUI.reset();
        refreshReelButton();
        UI.status(reelStatus());
        UI.announce(e.junk ? 'Etwas Schweres hängt dran. Einholen.' : 'Angebissen. Einholen.');
        if (fishing.tutorial) D.ambient(C.TUTORIAL.reel, { hold: true });
        else if (fishing.boss) D.ambient(C.BOSS.hooked);
        else if (rand() < 0.5) D.ambient(pick(e.junk ? C.LINES.junkHooked : C.LINES.hooked));
        break;
      case 'surgeWarn':
        A.play('warn');
        // With the brake on, the banner and status come from syncBrake():
        // nothing asks the player to let go.
        if (!fishing.brake) {
          UI.warn('warn');
          UI.status(C.STATUS.warn);
          UI.announce('Zug kommt. Loslassen!', true);
        }
        if (fishing.tutorial) D.ambient(fishing.brake ? C.TUTORIAL.surgeBrake : C.TUTORIAL.surge, { hold: true });
        else if (!r.beats.surgeTip) { r.beats.surgeTip = true; D.ambient(fishing.brake ? C.LINES.surgeTipBrake : C.LINES.surgeTip); }
        break;
      case 'surge':
        A.play('surge');
        if (!fishing.brake) { UI.warn('surge'); UI.status(C.STATUS.surge); }
        break;
      case 'surgeEnd':
        A.play('surgeEnd');
        if (!fishing.brake) {
          UI.warn(null);
          UI.status(reelStatus());
          UI.announce('Zug vorbei. Weiter einholen.');
        }
        if (fishing.tutorial) D.ambient(C.TUTORIAL.after, { hold: true });
        break;
      case 'setback':
        A.play('setback');
        UI.status('Die Leine hat nachgegeben. Etwas Schnur ist weg, sonst nichts.');
        statusHold = 2.2;
        if (!r.beats.overloadTip) { r.beats.overloadTip = true; D.ambient(C.LINES.overloadTip); }
        break;
      case 'escaped':
        A.play('escape');
        r.assist.escapes += 1; r.assist.trouble = Math.min(3, r.assist.trouble + 1);
        maybeAid();
        D.ambient(pick(C.LINES.escaped));
        setUI('escaped');
        releaseInputs();
        UI.reelPanel(false); UI.warn(null); UI.cue(null);
        UI.primary('next', 'NEU AUSWERFEN', 'Leertaste');
        UI.status(C.STATUS.escaped);
        UI.announce('Entkommen. Keine Punkte verloren.');
        persist();
        after(1.8, toIdle);
        break;
      case 'bossRetry':
        A.play('setback');
        r.boss.retries += 1; r.assist.trouble = Math.min(3, r.assist.trouble + 1);
        maybeAid();
        persist();
        setUI('bossretry');
        UI.warn(null);
        UI.status(C.STATUS.retry);
        D.ambient(C.BOSS.retry);
        UI.announce('Der Abschnitt beginnt neu. Keine Punkte verloren.');
        if (pendingAid) offerAid();
        break;
      case 'phaseClear':
        A.play('phase');
        r.boss.phase = Math.min(3, e.phase + 1);
        persist();    // checkpoint: a reload resumes at the next phase
        setUI('phaseclear');
        UI.warn(null);
        UI.status(C.STATUS.phase);
        celebrate = 0.7;
        UI.toast('ABSCHNITT ' + e.phase + ' VON 3', 'Geschafft. Dieser Stand ist gespeichert.');
        break;
      case 'phaseStart':
        setUI('reeling');
        brakeUI.reset();
        refreshReelButton();
        UI.status(reelStatus());
        if (!e.retry) D.ambient(e.phase === 2 ? (fishing.brake ? C.BOSS.phase2Brake : C.BOSS.phase2) : C.BOSS.phase3);
        if (!e.retry && e.phase === 3) A.play('boss');
        break;
      case 'landing':
        A.play('land');
        setUI('landing');
        releaseInputs();
        UI.reelPanel(false); UI.warn(null);
        UI.primary('none', 'GLEICH DA …', '');
        UI.status(C.STATUS.landing);
        { const L = SC.anchors(); if (L) SC.splash(L.landing.x, L.landing.y, fishing.boss ? 1.8 : 0.9); }
        break;
      case 'landed':
        commit();
        break;
      default: break;
    }
  }

  /* ─── a catch becomes points: once ─────────────────────────── */
  function commit() {
    const f = fishing;
    const r = run();
    const size = M.rollSize(f.entryId, rng);
    r.rng = rng.state;
    const res = M.applyCatch(save, f.entryId, size, f.catchId, f.zone);
    if (!res.ok) { toIdle(); return; }
    if (f.totalOverloads === 0) r.assist.trouble = Math.max(0, r.assist.trouble - 1);
    r.tutorialDone = true;
    if (res.isBoss) {
      finale = true;
      r.completed = true;
      save.perm.zieldaten = true;
      save.perm.completions += 1;
      if (!save.perm.firstCompletionMs) save.perm.firstCompletionMs = Math.max(1, Math.round(r.playMs));
    }
    if (res.isNew) UI.markNew(f.entryId);
    const fresh = M.unlockAchievements(save, { cleanFish: res.entry.cat === 'fisch' && f.totalOverloads === 0 }, Date.now());
    persist();
    UI.hud(save);
    UI.goal(goalText());
    D.clearAmbient();
    A.play(res.isNew ? 'discover' : 'reveal');
    if (res.bonus) A.play('bonus');
    celebrate = (res.isNew || res.bonus || res.isBoss) ? 1 : 0.5;
    fresh.forEach(id => {
      const a = C.ACHIEVEMENTS.find(x => x.id === id);
      UI.toast('ERFOLG', a.name + ' — ' + a.desc, 'ach', 6);
    });
    if (fresh.length) A.play('achieve');
    lastRes = res; lastSize = size; lastRes.seq = r.seq;
    if (res.isBoss) scene('bossReveal', showReveal);
    else showReveal();
  }

  function showReveal() {
    setUI('reveal');
    UI.primary('none', 'REGISTRIERT', '');
    UI.status(C.STATUS.reveal);
    UI.reveal(lastRes, lastSize, startRelease);
  }

  function startRelease() {
    setUI('release');
    releaseT = 0;
    A.play(lastRes.entry.cat === 'fund' ? 'crate' : 'release');
    UI.status(lastRes.entry.cat === 'fund' ? 'Ab in die Fundkiste.' : 'Zurück ins Becken.');
  }

  function afterRelease() {
    releaseT = -1;
    fishing = null;
    const r = run();
    const res = lastRes;
    if (res.isBoss) { scene('bossRelease', startEnding); return; }
    // The reaction to a new entry is a short scene, so its punchline
    // always arrives. Whatever story beat is due follows in the same go.
    const intro = res.isNew ? (res.entry.first || []) : [];
    const beat = M.nextBeat(r);
    if (beat === 'bossAnnounce') { announceBoss(intro); return; }
    if (beat) {
      if (beat === 'shadow') shadowFlash = 1;
      scene(intro.concat(C.SCENES[beat]), () => { r.beats[beat] = true; persist(); toIdle(); });
      return;
    }
    if (intro.length) { scene(intro, toIdle); return; }
    toIdle();
    // a repeat: one remark at most, and it may be cut by the next bite
    if (res.record && rand() < 0.6) D.ambient(pick(C.LINES.record), { kind: 'chatter' });
    else if (res.entry.repeat && res.entry.repeat.length && rand() < 0.55) D.ambient(pick(res.entry.repeat), { kind: 'chatter' });
    else banter();
  }

  /* ─── banter: optional, rare, never twice, stopped by a bite ──
     maxLines keeps an exchange short enough for the place it starts:
     at the splash only two-liners fit before the bite (the wait may
     stretch to its usual cap for them, never beyond). */
  const banterState = { left: [], last: -1, cooldown: 0, casts: 0 };
  function banter(maxLines, sure) {
    const r = run();
    if (!r.tutorialDone || bossMode() || D.active() || UI.count()) return false;
    if (banterState.cooldown > 0 || banterState.casts < 2) return false;
    if (!sure && rand() >= 0.35) return false;
    if (!banterState.left.length) {
      banterState.left = C.BANTER.map((_, i) => i).filter(i => i !== banterState.last);
    }
    const fits = banterState.left.filter(i => !maxLines || C.BANTER[i].length <= maxLines);
    if (!fits.length) return false;
    const i = fits[Math.floor(rand() * fits.length)];
    banterState.left.splice(banterState.left.indexOf(i), 1);
    banterState.last = i; banterState.cooldown = 75; banterState.casts = 0;
    D.ambient(C.BANTER[i], { kind: 'chatter' });
    return true;
  }

  /* Standing by the water without casting. After a while the two start
     talking, or the Anlage remarks on the stillness, in turn. Nobody
     has to react, and a cast simply carries the remark along. */
  const IDLE_FIRST = 16, IDLE_EVERY = 38;
  function lingering(dt) {
    if (ui !== 'idle' || mode !== 'play' || UI.count() || !run().tutorialDone || bossMode()) return;
    if (D.active()) return;
    idleT += dt;
    if (idleT < idleNext) return;
    idleNext = idleT + IDLE_EVERY;
    const turn = idleStage++;
    if (turn % 2 === 1 && banter(0, true)) return;
    if (idleLine < C.IDLE.length) D.ambient(C.IDLE[idleLine++], { kind: 'chatter' });
    else banter(0, true);
  }

  /* ─── the end, and after ───────────────────────────────────── */
  function startEnding() {
    setMode('ending');
    UI.showChrome(false, true);
    A.setMood('abschluss');
    scene('ending', () => { persist(); showResults('ending'); });
  }

  function showResults(from) {
    resultsFrom = from;
    if (!run().beats.endingSeen) { run().beats.endingSeen = true; persist(); }
    if (from !== 'menu') { setUI('results'); UI.showChrome(false, false); }
    if (from === 'ending') A.play('fanfare');
    UI.results(save, {
      onContinue: () => { UI.close('results'); continuePost(); },
      onMenu: () => { UI.close('results'); showTitle(); },
      onCopied: (ok) => { if (ok) A.play('copy'); },
    });
  }

  /* ═══ MENUS ═══════════════════════════════════════════════════ */
  function openMenu() {
    if (mode === 'title') return;
    releaseInputs();
    const items = [
      { label: 'WEITER', cls: 'go', on: () => UI.close('menu') },
      { label: 'FANGREGISTER', on: openRegister, dialog: true },
      { label: 'ERFOLGE', on: openAchievements, dialog: true },
      { label: 'EINSTELLUNGEN', on: openSettings, dialog: true },
      { label: 'HILFE', on: openHelp, dialog: true },
    ];
    if (run().completed) items.push({ label: 'FANGBESCHEID', on: () => showResultsFromMenu(), dialog: true });
    items.push({ label: 'HAUPTMENÜ', on: () => { persist(); showTitle(); } });
    UI.renderMenu(items);
    UI.open('menu');
  }
  function showResultsFromMenu() {
    UI.results(save, {
      onContinue: () => { UI.close('results'); },
      onMenu: () => { UI.close('results'); persist(); showTitle(); },
      onCopied: (ok) => { if (ok) A.play('copy'); },
    });
  }
  function openRegister() { releaseInputs(); UI.renderRegister(save, true); UI.open('register'); UI.registerOpened(); }
  function openHelp() {
    releaseInputs(); UI.renderHelp();
    UI.open('help', { onClose: () => {
      if (helpSaid || mode !== 'play' || ui !== 'idle' || !run().tutorialDone || bossMode() || D.active() || UI.count()) return;
      helpSaid = true;
      D.ambient(pick(C.LINES.helped), { kind: 'chatter' });
    } });
  }
  function openAchievements() { releaseInputs(); UI.renderAchievements(save); UI.open('achievements'); }
  function openSettings() { releaseInputs(); UI.renderSettings(save, onSetting); UI.open('settings'); }

  function onSetting(key, v) {
    persist();
    if (key === 'sound') A.setSound(v);
    else if (key === 'music') A.setMusic(v);
    else if (key === 'motion') applyMotion();
    else if (key === 'assist') { if (fishing) fishing.setAssist(M.assistLevel(save)); }
    else if (key === 'brake') {
      if (fishing) fishing.setBrake(v);
      brakeUI.reset(); UI.warn(null);
      if (REELING.includes(ui)) { refreshReelButton(); UI.status(reelStatus()); }
    }
    else if (key === 'reelMode') releaseInputs();
    if (v !== undefined) A.play('ui');
  }

  /* ═══ INPUT ═══════════════════════════════════════════════════ */
  function reelWanted() {
    if (save.settings.reelMode === 'toggle') return toggleOn;
    return ptrDown || keyDown || clickHold;
  }
  /* The one authoritative reset of the reel request. Any interruption
     (menu, dialog, blur, hidden tab, mode switch, end of a drill) turns
     reeling OFF, in the model and on the button alike: a toggle shows
     EINHOLEN: AUS and needs one tap, a hold needs a fresh press. */
  function releaseInputs() {
    ptrDown = keyDown = clickHold = toggleOn = false;
    if (fishing) fishing.setReel(false);
    syncReelUI();
  }
  function syncReelUI() {
    if (REELING.includes(ui)) refreshReelButton();
    UI.held(fishing && REELING.includes(fishing.state) ? fishing.reelInput : false);
  }
  function reelStatus() {
    return save.settings.reelMode === 'toggle' ? C.STATUS.reelingToggle : C.STATUS.reeling;
  }
  function refreshReelButton() {
    const toggle = save.settings.reelMode === 'toggle';
    const on = toggle ? toggleOn : clickHold;
    const braking = !!(fishing && fishing.braking);
    let hint = toggle ? 'tippen: an/aus' : (clickHold ? 'nochmal: aus' : 'gedrückt halten');
    if (braking) hint = 'Bremse gibt Schnur';
    UI.primary('reel', toggle || clickHold ? (on ? 'EINHOLEN: AN' : 'EINHOLEN: AUS') : 'EINHOLEN', hint, toggle ? toggleOn : null);
    UI.braking(braking);
  }

  /* The automatic line brake, told apart from the reel request: the
     button keeps saying what the player asked for, the banner and the
     status say that the brake is giving line for now. A short hold
     keeps the banner from flickering at the edge of ZU STRAFF. */
  const brakeUI = {
    on: false, t: 0, revert: 0,
    reset() { this.on = false; this.t = 0; this.revert = 0; UI.braking(false); },
  };
  function syncBrake(dt) {
    const f = fishing;
    if (!f || f.state !== 'reeling' || !f.brake) {
      if (brakeUI.on) { brakeUI.on = false; UI.braking(false); }
      return;
    }
    const active = f.braking || f.warned || f.surging;
    if (active) brakeUI.t = 0.8; else brakeUI.t = Math.max(0, brakeUI.t - dt);
    const show = active || brakeUI.t > 0;
    if (show && !brakeUI.on) {
      brakeUI.on = true; brakeUI.revert = 0;
      UI.warn('brake');                         // visual banner; the status line speaks
      UI.status(C.STATUS.brake);
      refreshReelButton();
    } else if (!show && brakeUI.on) {
      brakeUI.on = false;
      UI.warn(null);
      // the status line is a polite live region: this is the one announcement
      UI.status(reelWanted() ? C.STATUS.brakeOff : C.STATUS.brakeIdle);
      brakeUI.revert = 3;
      refreshReelButton();
    } else if (!show && brakeUI.revert > 0) {
      brakeUI.revert -= dt;
      if (brakeUI.revert <= 0) UI.status(reelStatus());
    } else if (show) {
      UI.warn('brake');
      if (UI.braking(!!f.braking)) refreshReelButton();
    }
  }

  /* The primary action. Everything happens on press, not on release,
     so a strike can flow straight into holding the reel. */
  function primaryDown(src) {
    A.unlock();
    if (src === 'ptr') ptrDown = true; else if (src === 'key') keyDown = true;
    switch (ui) {
      case 'scene': D.next(); break;
      case 'idle': cast(); break;
      case 'casting': case 'waiting': if (fishing) fishing.strike(); break;
      case 'bite': if (fishing) fishing.strike(); break;
      case 'reeling': case 'phaseclear': case 'bossretry':
        if (save.settings.reelMode === 'toggle') setReelRequest(!toggleOn);
        else if (src === 'click') { clickHold = !clickHold; refreshReelButton(); }
        break;
      case 'missed': case 'escaped':
        if (pending) { const fn = pending.fn; pending = null; fn(); }
        break;
      default: break;
    }
  }
  function setReelRequest(on) {
    toggleOn = !!on;
    if (fishing) fishing.setReel(REELING.includes(fishing.state) && reelWanted());
    syncReelUI();
    A.play('ui');
  }
  function primaryUp(src) {
    if (src === 'ptr') ptrDown = false; else if (src === 'key') keyDown = false;
  }

  function isPrimaryTarget(t) {
    if (!t || t === document.body || t === document.documentElement) return true;
    if (!t.getClientRects().length) return true;     // focus left on something now hidden
    const b = UI.el().btnPrimary;
    return t === b || t.id === 'scene' || (t.classList && (t.classList.contains('zone-opt') || t.classList.contains('zone-mark')));
  }

  function bindInputs() {
    const el = UI.el();
    const b = el.btnPrimary;
    b.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (_) {}
      if (!b.disabled) primaryDown('ptr');
    });
    const up = () => { if (ptrDown) primaryUp('ptr'); };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    // A click with no pointer or key behind it comes from assistive technology.
    b.addEventListener('click', (e) => {
      if (e.detail === 0 && performance.now() - lastKeyDownAt > 400) { primaryDown('click'); primaryUp('click'); }
    });

    el.btnSecondary.addEventListener('click', () => { if (ui === 'casting' || ui === 'waiting') retrieve(); });
    document.getElementById('btnRegister').addEventListener('click', openRegister);
    document.getElementById('btnHelp').addEventListener('click', openHelp);
    document.getElementById('btnMenu').addEventListener('click', openMenu);
    document.getElementById('btnNewRun').addEventListener('click', confirmNewRun);
    document.getElementById('btnWipe').addEventListener('click', confirmWipe);
    el.pausedResume.addEventListener('click', () => {
      UI.close('paused');
      if (!backSaid && run().tutorialDone && !D.active() && fishing && fishing.state === 'waiting') {
        backSaid = true;
        D.ambient(pick(C.LINES.welcomeBack), { kind: 'chatter' });
      }
    });

    // Zone radios: arrow keys move the choice (and the focus) as in any radio group.
    el.zonePicker.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault(); e.stopPropagation();
        cycleZone(e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1);
        UI.focusZone(zone);
      }
    });

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    window.addEventListener('resize', () => { SC.resize(); ctlKey = ''; });
    window.addEventListener('orientationchange', () => { SC.resize(); ctlKey = ''; });
    window.addEventListener('blur', releaseInputs);
    document.addEventListener('visibilitychange', onVisibility);
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mq.addEventListener) mq.addEventListener('change', applyMotion);
    }
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'Enter') lastKeyDownAt = performance.now();
    if (UI.count()) {
      if (k === 'Escape') { e.preventDefault(); UI.escape(); }
      else if ((k === 'r' || k === 'R') && UI.top() === 'register') { e.preventDefault(); UI.close('register'); }
      else if ((k === 'h' || k === 'H') && UI.top() === 'help') { e.preventDefault(); UI.close('help'); }
      return;
    }
    if (mode === 'title') {
      if (k === 'h' || k === 'H') { e.preventDefault(); openHelp(); }
      return;
    }
    if (k === ' ' || k === 'Enter') {
      if (!isPrimaryTarget(document.activeElement)) return;
      e.preventDefault();
      if (e.repeat || keyDown) return;
      if (!UI.el().btnPrimary.disabled) primaryDown('key');
      return;
    }
    if (e.repeat) return;
    if (k === '1' || k === '2' || k === '3') { pickZone(M.ZONE_IDS[+k - 1]); return; }
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      if (ui === 'idle' && !bossMode()) { e.preventDefault(); cycleZone(k === 'ArrowLeft' ? -1 : 1); }
      return;
    }
    if (k === 'r' || k === 'R') { e.preventDefault(); openRegister(); return; }
    if (k === 'h' || k === 'H') { e.preventDefault(); openHelp(); return; }
    if (k === 'Escape') { e.preventDefault(); openMenu(); return; }
    if (k === 'm' || k === 'M') {
      const on = !(save.settings.sound || save.settings.music);
      save.settings.sound = on; save.settings.music = on;
      A.setSound(on); A.setMusic(on);
      persist();
      UI.toast(on ? 'TON AN' : 'TON AUS', on ? 'Geräusche und Musik sind an.' : 'Geräusche und Musik sind aus. Alle Hinweise bleiben sichtbar.');
    }
  }
  function onKeyUp(e) {
    if (e.key === ' ' || e.key === 'Enter') {
      if (keyDown) { primaryUp('key'); if (isPrimaryTarget(document.activeElement)) e.preventDefault(); }
    }
  }

  function onVisibility() {
    if (document.hidden) {
      releaseInputs();
      A.suspend();
      if (mode === 'play' && fishing && ACTIVE.includes(fishing.state) && !UI.isOpen('paused')) {
        UI.open('paused', { focus: 'pausedResume' });
      }
      persist();
    } else {
      A.resume();
      last = performance.now();
    }
  }

  function after(sec, fn) { pending = { t: sec, fn }; }

  /* ═══ LOOP ════════════════════════════════════════════════════ */
  function frame(now) {
    const real = Math.min(0.25, Math.max(0, (now - last) / 1000));
    last = now;
    const paused = UI.count() > 0 || mode === 'title';
    const dt = real * speed;

    if (!paused) step(dt);
    if (!paused && mode === 'play' && ui !== 'none') run().playMs += real * 1000;
    if (!paused || mode === 'title') D.tick(dt);

    UI.tickToasts(real);
    celebrate = Math.max(0, celebrate - real * 0.6);
    nibbleT = Math.max(0, nibbleT - real * 2.5);
    shadowFlash = Math.max(0, shadowFlash - real * 0.12);
    statusHold = Math.max(0, statusHold - real);
    earlyCooldown = Math.max(0, earlyCooldown - dt);
    if (!paused) {
      banterState.cooldown = Math.max(0, banterState.cooldown - real);
      retrieveCooldown = Math.max(0, retrieveCooldown - real);
      lingering(dt);
    }

    measureInsets();
    const light = lightFor();
    SC.setLight(light);
    A.setLight(light);
    A.tick(real);
    SC.frame(real, view());
    UI.placeZones(SC.anchors());
    drawControls(real);
    requestAnimationFrame(frame);
  }

  function step(dt) {
    if (pending) { pending.t -= dt; if (pending.t <= 0) { const fn = pending.fn; pending = null; fn(); } }
    if (releaseT >= 0) { releaseT += dt / 1.1; if (releaseT >= 1) afterRelease(); }
    if (fishing) {
      // small talk in progress asks the bite to wait until it has been read
      // (the model caps that at the longest wait there ever is)
      if (fishing.state === 'waiting' && D.kind() === 'chatter') fishing.extendWait(D.remaining());
      fishing.setReel(REELING.includes(fishing.state) && reelWanted());
      let left = dt;
      while (left > 1e-6 && fishing) {
        const h = Math.min(0.05, left);
        left -= h;
        const f = fishing;
        const evs = f.step(h);
        for (const e of evs) { if (fishing !== f) break; handle(e); }
        if (!fishing || !ACTIVE.includes(fishing.state)) break;
      }
      if (fishing && fishing.tutorial && fishing.state === 'bite') {
        biteNag += dt;
        if (biteNag > 7 && !nagged) { nagged = true; D.ambient(C.TUTORIAL.biteNag, { hold: true }); }
      }
    }
  }

  function drawControls(dt) {
    const f = fishing;
    if (f && REELING.includes(f.state)) {
      UI.meter(f);
      const on = f.reelInput && !f.braking;
      UI.held(f.reelInput);                 // what the player asked for
      syncBrake(UI.count() ? 0 : dt);
      A.reel(on && f.state === 'reeling' && !f.warned && !f.surging && f.zoneOfTension !== 'straff', f.behavior.reel || 0.1, dt);
    } else { A.reel(false, 0, dt); syncBrake(dt); }

    const bounds = { top: insetTop, bottom: window.innerHeight - insetBottomNow };
    if (f && f.state === 'bite' && UI.count() === 0) {
      const p = SC.bobber(); UI.cue('BISS!', 'bite', p.x, p.y, bounds);
    } else if (f && f.state === 'reeling' && (f.warned || f.surging) && UI.count() === 0) {
      const p = SC.fish() || SC.bobber();
      if (f.brake) UI.cue('BREMSE GIBT SCHNUR', 'brake', p.x, p.y, bounds);
      else UI.cue(f.warned ? 'ZUG KOMMT!' : 'ER ZIEHT!', f.warned ? 'warn' : 'surge', p.x, p.y, bounds);
    } else UI.cue(null);
    if (!statusHold && ui === 'idle') UI.status(bossMode() ? C.STATUS.idleBoss : C.STATUS.idle);
  }

  /* Insets for the scene: the HUD on top, the controls at their
     tallest (reel panel shown) at the bottom, so the platform does not
     jump when a catch starts. Measured again on resize. */
  function measureInsets() {
    const el = UI.el();
    const hudOn = !el.hud.classList.contains('hidden');
    const ctlOn = !el.controls.classList.contains('hidden');
    const hh = hudOn ? el.hud.offsetHeight : 0;
    const key = window.innerWidth + 'x' + window.innerHeight + ':' + ctlOn;
    if (ctlOn && key !== ctlKey) { ctlKey = key; ctlMax = tallestControls(); }
    const ch = ctlOn ? Math.max(ctlMax, el.controls.offsetHeight) : 0;
    insetTop = hh; insetBottomNow = ctlOn ? el.controls.offsetHeight : 0;
    if (hh !== lastHH || ch !== lastCH) {
      lastHH = hh; lastCH = ch;
      const root = document.documentElement.style;
      root.setProperty('--hud-h', hh + 'px');
      root.setProperty('--ctl-h', ch + 'px');
    }
    SC.setInsets(hh, ch);
  }
  function tallestControls() {
    const el = UI.el();
    const c = el.controls, r = el.reel, z = el.zonePicker, w = el.warn;
    const st = { r: r.hidden, z: z.classList.contains('hidden'), w: w.hidden };
    r.hidden = false; z.classList.add('hidden'); w.hidden = true;
    const a = c.offsetHeight;
    r.hidden = true; z.classList.remove('hidden');
    const b = c.offsetHeight;
    r.hidden = st.r; z.classList.toggle('hidden', st.z); w.hidden = st.w;
    return Math.max(a, b);
  }

  /* The Fundkiste shows what has been recovered: one of each, in the
     order found, rebuilt from the register (so a reload shows the same).
     The find that is still on its way to the crate is not in it yet. */
  const CRATE_TOP = 7;
  let crateKey = '', crateList = [];
  function crateContents(r, phase, f) {
    const flying = (phase === 'reveal' || phase === 'release' || phase === 'landing') && f ? f.entryId : null;
    const key = r.seq + ':' + (flying || '');
    if (key !== crateKey) {
      crateKey = key;
      // the latest finds lie on top; the older ones are further down
      crateList = C.ENTRIES.filter(e => e.cat === 'fund' && M.seen(r, e.id) && e.id !== flying)
        .sort((a, b) => r.register[a.id].first - r.register[b.id].first).map(e => e.id).slice(-CRATE_TOP);
    }
    return crateList;
  }

  /* What the scene draws, derived from state every frame. */
  function view() {
    const r = run();
    const f = fishing;
    let phase = 'idle';
    if (f) phase = f.state === 'landed' ? 'reveal' : f.state;
    if (releaseT >= 0) phase = 'release';
    const boss = f ? f.boss : bossMode();
    const L = SC.anchors();
    // the big shadow stays in the water from the announcement until the
    // Riesenwels is hooked; while it is reeled in, the scene draws it at
    // the end of the line instead
    const hooked = !!(f && f.boss && !/^(casting|waiting|bite|missed|retrieved)$/.test(f.state));
    let shadow = 0;
    if (r.boss.ready && !r.boss.done && !hooked) shadow = 0.85;
    if (!hooked) shadow = Math.max(shadow, shadowFlash);
    return {
      mode: mode === 'title' ? 'menu' : mode === 'ending' ? 'ending' : (ui === 'results' ? 'ending' : 'play'),
      phase,
      zone: f ? f.zone : zone,
      target: boss && L ? L.boss : null,
      castT: f && f.state === 'casting' ? f.t / M.TUNE.castDur : 0,
      waitT: f && f.state === 'waiting' ? f.t / f.waitDur : 0,
      nibbleT,
      T: f ? f.T : 0, P: f ? f.P : 0, totalP: f ? f.totalProgress : 0,
      surging: !!(f && f.surging), warned: !!(f && f.warned),
      boss, bossPhase: f ? f.phase : r.boss.phase,
      entryId: f ? f.entryId : null,
      landT: f && f.state === 'landing' ? f.t / M.TUNE.landDur : 0,
      releaseT: Math.max(0, releaseT),
      celebrate,
      speaking: D.speaker(),
      drinks: !!r.beats.bonus8 || r.completed,
      bossShadow: shadow,
      crate: crateContents(r, phase, f),
    };
  }

  /* ═══ TEST HOOKS (only with ?test) ════════════════════════════ */
  function exposeTestHooks() {
    window.__fp = {
      /* start a given exchange as small talk, as the game itself would */
      chatter(i) { return D.ambient(C.BANTER[i], { kind: 'chatter' }); },
      snapshot() {
        const f = fishing, r = run();
        return {
          mode, ui, dialogue: D.active(), overlay: UI.top(), pending: !!pending,
          fishing: f ? { state: f.state, T: f.T, P: f.P, hi: f.hi, lo: M.TUNE.lo, warned: f.warned, surging: f.surging, phase: f.phase,
            boss: f.boss, tutorial: f.tutorial, overload: f.overload, grace: f.grace, reel: f.reelInput, entryId: f.entryId, zone: f.zone,
            tension: f.zoneOfTension, brake: f.brake, braking: f.braking } : null,
          dom: (() => {
            const el = UI.el(), btn = el.btnPrimary;
            return { goal: el.hudGoal.textContent, label: el.primaryLabel.textContent, hint: el.primaryHint.textContent,
              pressed: btn.getAttribute('aria-pressed'), held: btn.classList.contains('held'), braking: btn.classList.contains('braking'),
              kind: btn.dataset.kind, warn: el.warn.hidden ? null : el.warnText.textContent, status: el.status.textContent };
          })(),
          crate: crateList.slice(),
          talk: { kind: D.kind(), speaker: D.speaker(), remaining: D.remaining(), text: document.getElementById('dlgText').textContent },
          wait: f ? { t: f.t, dur: f.waitDur } : null,
          idleStage,
          run: { points: r.points, catches: r.catches, seq: r.seq, completed: r.completed, boss: Object.assign({}, r.boss),
            tutorialDone: r.tutorialDone, introSeen: r.introSeen, register: Object.keys(r.register).length, beats: Object.assign({}, r.beats),
            assist: Object.assign({}, r.assist) },
          settings: Object.assign({}, save.settings),
          perm: { achievements: Object.keys(save.perm.achievements).length, zieldaten: save.perm.zieldaten },
          canon: (typeof FPCanon !== 'undefined') ? FPCanon.logged().length : 0,
          audio: A.status(),
        };
      },
    };
  }

  return { boot };
})();

if (typeof window !== 'undefined') window.FPGame = FPGame;
