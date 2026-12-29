/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — END-TO-END-TESTS IM BROWSER
 * Team_Aperture
 *
 * Plays the real page in Chromium (Playwright) through its real
 * buttons and keys: full playthroughs to the Fangbescheid with mouse,
 * keyboard, touch and the toggle reel mode, at phone, tablet and
 * desktop sizes in portrait and landscape; plus reloads mid-catch and
 * mid-finale, menu interruptions, missed bites, reduced motion,
 * corrupt and unavailable storage.
 *
 * Every scenario also checks: no console errors (the expected 404s of
 * empty music slots aside), no horizontal overflow, buttons at least
 * 44 px, dialogue never over the controls, and the Zieldaten absent
 * from the page until the protocol is complete.
 *
 *   node tests/e2e.js            all scenarios
 *   node tests/e2e.js quick      the short ones only
 *   SHOTS=dir node tests/e2e.js  also save screenshots there
 *
 * Needs: Node 18+, the playwright package with Chromium.
 * ═══════════════════════════════════════════════════════════════
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch (_) {
  console.log('Playwright ist nicht installiert — Browsertests übersprungen.');
  process.exit(0);
}

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.SHOTS || '';
const SPEED = 5;
const ONLY = process.argv[2] || '';

/* ─── static server ─────────────────────────────────────────── */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.md': 'text/plain; charset=utf-8' };
function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

/* ─── harness ───────────────────────────────────────────────── */
let passed = 0, failed = 0;
const results = [];
function check(cond, msg) { if (!cond) throw new Error(msg); }

async function newPage(browser, base, o) {
  const ctx = await browser.newContext({
    viewport: o.viewport, deviceScaleFactor: 1, hasTouch: !!o.touch, isMobile: !!o.mobile,
    reducedMotion: o.reduced ? 'reduce' : 'no-preference',
  });
  if (o.init) await ctx.addInitScript(o.init);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => {
    if (m.type() !== 'error' && m.type() !== 'warning') return;
    const t = m.text();
    if (/Failed to load resource.*404/.test(t)) return;          // empty music slots
    errors.push(m.type() + ': ' + t);
  });
  page.on('requestfailed', r => { if (!/assets\/music\//.test(r.url())) errors.push('request failed: ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400 && !/assets\/music\/[a-z]+\.mp3$/.test(r.url())) errors.push('HTTP ' + r.status() + ' ' + r.url()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  const url = base + '/index.html?test&speed=' + (o.speed || SPEED) + (o.seed ? '&seed=' + o.seed : '');
  await page.goto(url);
  await page.waitForFunction(() => window.__fp && document.body.dataset.mode !== 'boot');
  return { ctx, page, errors, url };
}

const snap = (page) => page.evaluate(() => window.__fp.snapshot());
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  // let an opening overlay finish its fade, so the picture shows what a player sees
  if (await page.evaluate(() => document.body.classList.contains('overlay-open'))) await sleep(260);
  await page.screenshot({ path: path.join(SHOTS, name + '.png') });
}

/* Layout checks that hold on every screen at every moment. */
async function layoutChecks(page, where) {
  const r = await page.evaluate(() => {
    const out = { overflow: document.documentElement.scrollWidth - window.innerWidth, small: [], overlap: false, leak: false };
    const vis = (n) => { const s = getComputedStyle(n); const b = n.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0 && !n.closest('[hidden]'); };
    document.querySelectorAll('button').forEach(b => {
      if (!vis(b)) return;
      const r = b.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.small.push((b.id || b.className || b.textContent).slice(0, 30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    });
    const dlg = document.getElementById('dlg'), ctl = document.getElementById('controls');
    if (vis(dlg) && vis(ctl)) {
      const a = dlg.getBoundingClientRect(), c = ctl.getBoundingClientRect();
      out.overlap = a.bottom > c.top + 1;
    }
    // nothing in the HUD row may run into its neighbour
    const hud = document.getElementById('hud');
    if (vis(hud)) {
      const parts = ['hudPointsText', 'hudCatches', 'btnRegister'].map(id => document.getElementById(id))
        .concat([document.querySelector('.hud-points-top .hud-k'), document.querySelector('.hud-catches .hud-k')]).filter(n => n && vis(n));
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
        const a = parts[i].getBoundingClientRect(), b = parts[j].getBoundingClientRect();
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.hudClash = (parts[i].id || parts[i].className) + ' / ' + (parts[j].id || parts[j].className);
      }
    }
    // the catch card: its button must be on screen without scrolling
    // (the card slides in by a few pixels; measured where it comes to rest)
    const rv = document.getElementById('reveal');
    if (rv && !rv.hidden) {
      const card = document.getElementById('revealCard'), btn = document.getElementById('revealBtn');
      const dy = new DOMMatrixReadOnly(getComputedStyle(card).transform).m42 || 0;
      const c = card.getBoundingClientRect(), b = btn.getBoundingClientRect();
      if (b.top - dy < 0 || b.bottom - dy > window.innerHeight + 0.5 || b.bottom > c.bottom + 1 || b.top < c.top - 1) {
        out.revealBtn = 'button ' + Math.round(b.top - dy) + '–' + Math.round(b.bottom - dy) + ', card ' + Math.round(c.top - dy) + '–' + Math.round(c.bottom - dy) + ', screen ' + window.innerHeight;
      }
    }
    const z = FPZieldaten.reveal();
    const done = window.__fp.snapshot().perm.zieldaten;
    if (!done && z && document.documentElement.outerHTML.indexOf(z) >= 0) out.leak = true;
    return out;
  });
  check(r.overflow <= 1, where + ': horizontal overflow ' + r.overflow + 'px');
  check(!r.small.length, where + ': buttons under 44 px: ' + r.small.join(', '));
  check(!r.overlap, where + ': dialogue overlaps the controls');
  check(!r.leak, where + ': Zieldaten in the page before completion');
  check(!r.hudClash, where + ': HUD texts overlap: ' + r.hudClash);
  check(!r.revealBtn, where + ': the catch card hides its button (' + r.revealBtn + ')');
}

/* ─── input drivers ─────────────────────────────────────────── */
function driver(page, kind) {
  let held = false, cdp = null;
  const center = async (sel) => {
    const b = await page.locator(sel).boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  return {
    kind,
    async down() {
      if (held) return;
      if (kind === 'key') { await page.keyboard.down('Space'); }
      else if (kind === 'touch') {
        if (!cdp) cdp = await page.context().newCDPSession(page);
        const c = await center('#btnPrimary');
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] });
      } else { const c = await center('#btnPrimary'); await page.mouse.move(c.x, c.y); await page.mouse.down(); }
      held = true;
    },
    async up() {
      if (!held) return;
      if (kind === 'key') await page.keyboard.up('Space');
      else if (kind === 'touch') await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      else await page.mouse.up();
      held = false;
    },
    async tap() { await this.down(); await sleep(30); await this.up(); },
    async press(sel) {
      if (kind === 'key') { await page.focus(sel); await page.keyboard.press('Enter'); }
      else if (kind === 'touch') { const c = await center(sel); await page.touchscreen.tap(c.x, c.y); }
      else await page.click(sel);
    },
    get held() { return held; },
  };
}

/* Plays until `stop(snapshot)` is true. Reels like an attentive
   player: lets go on every warning, keeps the needle in GUT. */
async function play(page, input, o) {
  o = o || {};
  const d = driver(page, input);
  const toggle = !!o.toggle;
  const seen = {};
  let s, zoneTurn = 0, missLeft = o.missFirst ? 1 : 0, missWait = false, missPts = 0, missed = 0;
  const t0 = Date.now();
  while (true) {
    check(Date.now() - t0 < (o.timeout || 240000), 'timeout in state ' + (s && s.ui) + ' / ' + (s && s.overlay));
    s = await snap(page);
    if (o.stop && o.stop(s)) { await d.up(); s.missed = missed; return s; }
    const key = s.overlay || s.ui;
    const seenKey = key + (s.fishing && s.fishing.boss ? ':boss' : '');
    if (!seen[seenKey]) {
      seen[seenKey] = true;
      if (o.onFirst) await o.onFirst(key, s);
      await layoutChecks(page, o.name + ' @' + key);
    }
    if (s.overlay) {
      await d.up();
      if (s.overlay === 'reveal') await d.press('#revealBtn');
      else if (s.overlay === 'aid') await d.press(o.acceptAid ? '#aidYes' : '#aidNo');
      else if (s.overlay === 'paused') await d.press('#pausedResume');
      else if (s.overlay === 'results') { s.missed = missed; return s; }
      else await page.keyboard.press('Escape');
      await sleep(60);
      continue;
    }
    const f = s.fishing;
    switch (s.ui) {
      case 'scene':
        await d.up(); await d.tap(); await sleep(40); break;
      case 'idle': {
        await d.up();
        if (!s.run.boss.ready || s.run.boss.done) {
          const z = (zoneTurn++ % 3) + 1;
          if (input === 'key') await page.keyboard.press(String(z));
          else await d.press('.zone-opt:nth-child(' + z + ')');
        }
        await d.tap(); await sleep(60); break;
      }
      case 'bite':
        if (missLeft > 0 && f && !f.tutorial) { if (!missWait) missPts = s.run.points; missWait = true; await sleep(50); break; }
        if (toggle) { await d.tap(); } else { await d.down(); }
        await sleep(30); break;
      case 'missed':
        if (missWait) { missLeft = 0; missWait = false; check(s.run.points === missPts, 'a missed bite changed the points'); missed++; }
        await d.up(); await sleep(50); break;
      case 'reeling': case 'phaseclear': case 'bossretry': {
        if (!f) break;
        const want = f.state === 'reeling' && !(f.warned || f.surging) && f.T < f.hi - 0.06;
        if (toggle) { if (want !== f.reel && (want || f.T > f.hi - 0.02 || f.warned || f.surging)) await d.tap(); }
        else if (want) await d.down(); else await d.up();
        if (o.onReel) await o.onReel(s);
        await sleep(15); break;
      }
      default:
        if (!toggle) await d.up();
        await sleep(40);
    }
  }
}

async function startFromTitle(page) {
  await page.click('#titleStart, #titleContinue');
}

/* A save one catch away from the threshold, built with the game's own
   model in the page (no hand-made JSON). */
async function nearThreshold(page, ready) {
  await page.evaluate((ready) => {
    const save = FPState.create(4242);
    const r = save.run;
    r.started = r.introSeen = r.tutorialDone = true;
    const rng = FPModel.makeRng(99);
    let id = 1;
    while (true) {
      const zone = FPModel.ZONE_IDS[id % 3];
      const pickId = FPModel.selectCatch(r, zone, rng);
      const pts = r.points + FPModel.pointsFor(pickId) + (FPModel.MILESTONES[r.catches + 1] || 0);
      if (!ready && pts >= FPModel.TARGET) break;
      FPModel.applyCatch(save, pickId, FPModel.rollSize(pickId, rng), id++, zone);
      if (ready && r.boss.ready) break;
    }
    Object.keys(FPContent.SCENES).forEach(k => { if (['afterFirst', 'bonus4', 'bonus8', 'pausenordnung', 'shadow'].includes(k)) r.beats[k] = true; });
    if (ready) { r.boss.announced = true; r.beats.bossAnnounce = true; r.boss.phase = 1; }
    localStorage.setItem(FPState.KEY, JSON.stringify(save));
  }, ready);
  await page.reload();
  await page.waitForFunction(() => window.__fp && document.body.dataset.mode === 'title');
}

/* ═══ SCENARIOS ═════════════════════════════════════════════════ */
const VIEWS = {
  phoneS: { width: 360, height: 640 }, phone: { width: 390, height: 844 }, tablet: { width: 820, height: 1180 },
  laptop: { width: 1280, height: 720 }, desktop: { width: 1920, height: 1080 }, land: { width: 844, height: 390 },
  landS: { width: 640, height: 360 },
};

async function fullRun(browser, base, name, view, input, extra) {
  extra = extra || {};
  const { page, errors, ctx } = await newPage(browser, base, { viewport: view, touch: input === 'touch', mobile: input === 'touch', seed: extra.seed || 7, reduced: extra.reduced });
  await shot(page, name + '-01-title');
  await layoutChecks(page, name + ' title');
  if (extra.toggle) {
    await page.click('#titleActions button:has-text("EINSTELLUNGEN")');
    await page.click('#set-reelMode');
    check((await snap(page)).settings.reelMode === 'toggle', 'toggle not set');
    await page.keyboard.press('Escape');
  }
  if (input === 'key') { await page.focus('#titleStart'); await page.keyboard.press('Enter'); }
  else await startFromTitle(page);
  const shots = {};
  const s = await play(page, input, {
    name, toggle: extra.toggle, missFirst: extra.missFirst,
    onFirst: async (k, s) => {
      const tag = s.fishing && s.fishing.boss ? (k === 'reeling' ? 'boss' : 'boss-' + k) : k;
      if (!shots[tag]) { shots[tag] = 1; await shot(page, name + '-' + tag); }
    },
    onReel: async (s) => {
      const f = s.fishing;
      if (f && f.warned && !shots.warn) { shots.warn = 1; await shot(page, name + '-warn'); }
      if (f && f.boss && f.phase === 1 && f.P > 0.5 && !shots.boss1) { shots.boss1 = 1; await shot(page, name + '-boss1'); }
      if (f && f.boss && f.phase === 3 && f.P > 0.5 && !shots.boss3) { shots.boss3 = 1; await shot(page, name + '-boss3'); }
    },
  });
  check(s.overlay === 'results', 'did not reach the Fangbescheid');
  if (extra.missFirst) check(s.missed === 1, 'the missed-bite path was not exercised');
  check(s.run.completed && s.perm.zieldaten, 'completion not recorded');
  check(s.run.points >= 10000, 'points below target: ' + s.run.points);
  check(s.run.catches <= 12, 'more than 12 catches to the threshold: ' + s.run.catches);
  const z = await page.evaluate(() => ({ shown: document.getElementById('zdValue').textContent, real: FPZieldaten.reveal(), box: !document.getElementById('zieldatenBox').hidden }));
  check(z.box && z.shown.replace(/\s+/g, ' ') === z.real.replace(/\s+/g, ' '), 'Zieldaten not shown correctly');
  const share = await page.evaluate(() => FPUI.shareText({ run: { points: 1, catches: 1, boss: { done: true }, register: {} } }));
  check(share.indexOf(z.real) < 0, 'share text contains the Zieldaten');
  await shot(page, name + '-results');
  await layoutChecks(page, name + ' results');
  // Weiter angeln: the post-game revokes nothing
  await page.click('#resContinue');
  await page.waitForFunction(() => window.__fp.snapshot().ui === 'scene' || window.__fp.snapshot().ui === 'idle');
  const after = await snap(page);
  check(after.run.completed && after.perm.zieldaten, 'post-game revoked completion');
  check(s.canon === 0, 'canon guard logged lines');
  check(!errors.length, 'console: ' + errors.join(' | '));
  await ctx.close();
  return s;
}

async function partialRun(browser, base, name, view, input, catches) {
  const { page, errors, ctx } = await newPage(browser, base, { viewport: view, touch: input === 'touch', mobile: input === 'touch', seed: 11 });
  await shot(page, name + '-title');
  await layoutChecks(page, name + ' title');
  await startFromTitle(page);
  const shots = {};
  await play(page, input, { name, stop: s => s.run.catches >= catches && s.ui === 'idle',
    onFirst: async (k) => { if (!shots[k]) { shots[k] = 1; await shot(page, name + '-' + k); } },
    onReel: async (s) => { if (s.fishing && s.fishing.warned && !shots.warn) { shots.warn = 1; await shot(page, name + '-warn'); } } });
  // overlays at this size
  for (const [btn, id] of [['#btnRegister', 'register'], ['#btnHelp', 'help']]) {
    await page.click(btn);
    await page.waitForFunction((id) => window.__fp.snapshot().overlay === id, id);
    await layoutChecks(page, name + ' ' + id);
    await shot(page, name + '-' + id);
    await page.keyboard.press('Escape');
  }
  await page.click('#btnMenu');
  await shot(page, name + '-menu');
  await page.click('#menuList button:has-text("EINSTELLUNGEN")');
  await layoutChecks(page, name + ' settings');
  await shot(page, name + '-settings');
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  check(!errors.length, 'console: ' + errors.join(' | '));
  await ctx.close();
}

const SCENARIOS = [
  ['Vollständiger Durchlauf · 390×844 · Maus (halten)', async (b, base) => fullRun(b, base, 'phone-mouse', VIEWS.phone, 'mouse', { missFirst: true })],
  ['Vollständiger Durchlauf · 360×640 · Tastatur (Leertaste halten)', async (b, base) => fullRun(b, base, 'small-key', VIEWS.phoneS, 'key', { seed: 21 })],
  ['Vollständiger Durchlauf · 1280×720 · Maus, Einholen umschalten', async (b, base) => fullRun(b, base, 'laptop-toggle', VIEWS.laptop, 'mouse', { toggle: true, seed: 33 })],
  ['Vollständiger Durchlauf · 844×390 quer · Touch (CDP)', async (b, base) => fullRun(b, base, 'land-touch', VIEWS.land, 'touch', { seed: 44, reduced: true })],
  ['Kurzlauf · 1920×1080 · Maus, Overlays', async (b, base) => partialRun(b, base, 'desktop', VIEWS.desktop, 'mouse', 2), 'quick'],
  ['Kurzlauf · 820×1180 Tablet · Touch, Overlays', async (b, base) => partialRun(b, base, 'tablet', VIEWS.tablet, 'touch', 2), 'quick'],
  ['Kurzlauf · 640×360 quer · Maus, Overlays', async (b, base) => partialRun(b, base, 'landS', VIEWS.landS, 'mouse', 1), 'quick'],

  ['Neuladen mitten im Drill: nichts doppelt, nichts verloren', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.phone, seed: 5 });
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'reload', stop: s => s.run.catches >= 1 && s.ui === 'idle' });
    await play(page, 'mouse', { name: 'reload', stop: s => s.ui === 'reeling' && s.fishing && s.fishing.P > 0.3 });
    const before = await snap(page);
    await page.reload();
    await page.waitForFunction(() => window.__fp && document.body.dataset.mode === 'title');
    let s = await snap(page);
    check(s.run.catches === before.run.catches && s.run.points === before.run.points, 'reload changed the score');
    await startFromTitle(page);
    s = await play(page, 'mouse', { name: 'reload', stop: s => s.run.catches >= before.run.catches + 1 && s.ui === 'idle' });
    check(s.run.seq === s.run.catches, 'commit count mismatch: seq ' + s.run.seq + ' catches ' + s.run.catches);
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Menü unterbricht: im Drill friert alles ein', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.laptop, seed: 6 });
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'menu', stop: s => s.ui === 'reeling' && s.fishing && s.fishing.P > 0.2 && !s.fishing.warned });
    await page.mouse.up();
    await page.keyboard.press('Escape');
    const a = await snap(page);
    check(a.overlay === 'menu', 'menu did not open');
    await sleep(900);
    const c = await snap(page);
    check(Math.abs(c.fishing.P - a.fishing.P) < 1e-9 && c.fishing.state === a.fishing.state, 'progress moved while the menu was open');
    await page.keyboard.press('Escape');
    check((await snap(page)).overlay === null, 'menu did not close');
    // focus returns to whatever opened the dialog
    await page.focus('#btnMenu'); await page.keyboard.press('Enter');
    check((await snap(page)).overlay === 'menu', 'menu button did not open the menu');
    await page.keyboard.press('Escape');
    check(await page.evaluate(() => document.activeElement && document.activeElement.id === 'btnMenu'), 'focus not returned to the menu button');
    // hidden tab pauses with an overlay
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    check((await snap(page)).overlay === 'paused', 'no pause when the tab was hidden');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.click('#pausedResume');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Finale: Neuladen mitten im Riesenwels setzt am Abschnitt fort', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.phone });
    await nearThreshold(page, true);
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'boss-reload', stop: s => s.fishing && s.fishing.boss && s.fishing.phase === 2 && s.fishing.P > 0.1 });
    await page.reload();
    await page.waitForFunction(() => window.__fp && document.body.dataset.mode === 'title');
    let s = await snap(page);
    check(s.run.boss.phase === 2 && !s.run.completed, 'checkpoint not kept: phase ' + s.run.boss.phase);
    await startFromTitle(page);
    s = await play(page, 'mouse', { name: 'boss-reload', stop: s => s.fishing && s.fishing.boss && s.ui === 'reeling' });
    check(s.fishing.phase === 2, 'finale did not resume at phase 2');
    s = await play(page, 'mouse', { name: 'boss-reload' });
    check(s.overlay === 'results' && s.run.completed, 'finale not completed after reload');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Finale: Festhalten bei den Wellen kostet nur den Abschnitt', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.laptop });
    await nearThreshold(page, true);
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'boss-retry', stop: s => s.fishing && s.fishing.boss && s.fishing.phase === 2 && s.ui === 'reeling' });
    const pts = (await snap(page)).run.points;
    // hold through everything in phase 2
    const btn = await page.locator('#btnPrimary').boundingBox();
    await page.mouse.move(btn.x + btn.width / 2, btn.y + btn.height / 2);
    await page.mouse.down();
    let s;
    const t0 = Date.now();
    do { s = await snap(page); await sleep(30); } while (s.ui !== 'bossretry' && s.overlay !== 'aid' && Date.now() - t0 < 60000);
    await page.mouse.up();
    s = await snap(page);
    check(s.ui === 'bossretry' || s.overlay === 'aid', 'holding through the waves never cost the phase');
    check(s.run.points === pts, 'a retry cost points');
    check(s.run.boss.phase === 2, 'retry changed the phase');
    s = await play(page, 'mouse', { name: 'boss-retry', acceptAid: true });
    check(s.run.completed, 'not completed after retry');
    check(s.settings.brake === true, 'aid offer was not applied');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Nach dem Abschluss: Hauptmenü, Fangbescheid erneut, Zieldaten bleiben', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.phone });
    await nearThreshold(page, true);
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'post' });
    await page.click('#resMenu');
    await page.reload();
    await page.waitForFunction(() => window.__fp && document.body.dataset.mode === 'title');
    check(await page.locator('#titleResults').count() === 1, 'no FANGBESCHEID button on the title after completion');
    await page.click('#titleResults');
    let z = await page.evaluate(() => !document.getElementById('zieldatenBox').hidden && document.getElementById('zdValue').textContent.length > 4);
    check(z, 'Zieldaten not shown again');
    await page.click('#zdValue');
    await page.click('#resContinue');
    await play(page, 'mouse', { name: 'post', stop: s => s.run.catches >= 13 && s.ui === 'idle' });
    const s = await snap(page);
    check(s.run.completed && s.perm.zieldaten, 'post-game revoked access');
    // after the protocol a spot says how much it still hides
    await page.keyboard.press('2');
    const hint = (await snap(page)).dom.status;
    check(/^Offenes Wasser: Hier (fehlen noch \d+ Einträge|fehlt noch 1 Eintrag|ist alles registriert)\.$/.test(hint), 'post-game spot hint: ' + hint);
    // …and the entry that waited for the end is now a silhouette with a place
    await page.click('#btnRegister');
    await page.click('#registerTabs .tab:has-text("FISCHE")');
    const jw = await page.evaluate(() => { const c = document.querySelector('#registerGrid [data-id="jungwels"]'); return { secret: c.classList.contains('secret'), text: c.textContent }; });
    check(jw.secret === false || /Jungwels/.test(jw.text), 'Jungwels still hidden after completion: ' + JSON.stringify(jw));
    await page.keyboard.press('Escape');
    // "Neues Protokoll" keeps the released Zieldaten and achievements
    await page.click('#btnMenu');
    await page.click('#menuList button:has-text("EINSTELLUNGEN")');
    await page.click('#btnNewRun');
    await page.click('#confirmYes');
    const n = await snap(page);
    check(!n.run.completed && n.run.points === 0 && n.perm.zieldaten && n.perm.achievements > 0, 'new protocol lost permanent progress');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Speicher beschädigt / nicht verfügbar: klarer Hinweis, Spiel läuft', async (b, base) => {
    let r = await newPage(b, base, { viewport: VIEWS.phone, init: () => { try { localStorage.setItem('fp_state_v1', '{kaputt'); } catch (_) {} } });
    let note = await r.page.evaluate(() => !document.getElementById('storageNote').classList.contains('hidden') && document.getElementById('storageNote').textContent);
    check(note && /unlesbar/.test(note), 'no note for a corrupt save');
    check(await r.page.evaluate(() => localStorage.getItem('fp_state_v1_unlesbar') === '{kaputt'), 'corrupt save not backed up');
    await r.ctx.close();
    r = await newPage(b, base, { viewport: VIEWS.phone, init: () => {
      Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('blocked'); } });
    } });
    note = await r.page.evaluate(() => document.getElementById('storageNote').textContent);
    check(/speichert nichts/.test(note), 'no note for unavailable storage');
    await startFromTitle(r.page);
    await play(r.page, 'mouse', { name: 'nostore', stop: s => s.run.catches >= 1 && s.ui === 'idle' });
    check(!r.errors.length, 'console: ' + r.errors.join(' | '));
    await r.ctx.close();
  }, 'quick'],

  ['Einholen umschalten: Pause, Menüs, Tab, Moduswechsel und Abbruch setzen sauber auf AUS', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.laptop, seed: 6 });
    await page.click('#titleActions button:has-text("EINSTELLUNGEN")');
    await page.click('#set-reelMode');
    await page.keyboard.press('Escape');
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'toggle-pause', toggle: true, stop: s => s.ui === 'reeling' && s.fishing && s.fishing.P > 0.12 && !s.fishing.warned && !s.fishing.surging });
    const d = driver(page, 'mouse');
    const on = async (where) => {
      let s = await snap(page);
      if (!s.fishing.reel) { await d.tap(); await sleep(80); s = await snap(page); }
      check(s.dom.label === 'EINHOLEN: AN' && s.dom.pressed === 'true' && s.fishing.reel && s.dom.held, where + ': not on: ' + JSON.stringify(s.dom) + ' reel ' + s.fishing.reel);
      await shot(page, 'toggle-on-' + where);
    };
    const off = async (where) => {
      await sleep(120);
      const s = await snap(page);
      check(s.dom.label === 'EINHOLEN: AUS' && s.dom.pressed === 'false' && !s.fishing.reel && !s.dom.held,
        where + ': button and reel disagree: ' + JSON.stringify(s.dom) + ' reel ' + s.fishing.reel);
      return s;
    };
    // 1. menu → ERFOLGE → back: the reported bug
    await on('menu');
    await page.keyboard.press('Escape');
    await page.click('#menuList button:has-text("ERFOLGE")');
    const hint = await page.evaluate(() => [...document.querySelectorAll('#achList .ach:not(.got) .ach-desc')].map(n => n.textContent).join(' | '));
    check(!/boje|schraube|wichtig|kaffee|tasse|riesenwels/i.test(hint), 'locked achievement spoils: ' + hint);
    check(/ungewöhnlich rundes Fundstück/.test(hint), 'spoiler-free hint missing');
    await shot(page, 'achievements-locked');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    let s = await off('after menu+ERFOLGE');
    // one tap turns it back on, the model follows
    await on('after-menu');
    // 2. register (R key), help (H key)
    await page.keyboard.press('r'); await page.keyboard.press('Escape');
    await off('after register');
    await on('after-register');
    await page.keyboard.press('h'); await page.keyboard.press('Escape');
    await off('after help');
    // 3. hidden tab → pause overlay → resume
    await on('hidden');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    check((await snap(page)).overlay === 'paused', 'no pause overlay');
    await page.click('#pausedResume');
    await off('after hidden tab');
    // 4. window blur (focus elsewhere)
    await on('blur');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await off('after blur');
    // 5. switching the mode mid-catch: hold mode, no stale toggle
    await on('mode');
    await page.keyboard.press('Escape');
    await page.click('#menuList button:has-text("EINSTELLUNGEN")');
    await page.click('#set-reelMode');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await sleep(120);
    s = await snap(page);
    check(s.settings.reelMode === 'hold' && s.dom.label === 'EINHOLEN' && s.dom.pressed === null && !s.fishing.reel && !s.dom.held, 'after mode switch: ' + JSON.stringify(s.dom));
    // 6. hold mode: a hold interrupted by the menu needs a fresh press
    await d.down(); await sleep(80);
    check((await snap(page)).fishing.reel, 'hold did not reel');
    await page.keyboard.press('Escape');
    await d.up();
    await page.keyboard.press('Escape');
    await sleep(120);
    s = await snap(page);
    check(!s.fishing.reel && !s.dom.held, 'hold survived the menu');
    // pointercancel ends a hold
    await d.down(); await sleep(80);
    await page.evaluate(() => document.getElementById('btnPrimary').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true })));
    await sleep(120);
    check(!(await snap(page)).fishing.reel, 'pointercancel did not end the hold');
    await d.up();
    // and the catch still lands, counted once
    const before = await snap(page);
    s = await play(page, 'mouse', { name: 'toggle-pause', stop: s => s.run.catches > before.run.catches && s.ui === 'idle' });
    check(s.run.seq === s.run.catches && s.run.points > before.run.points, 'catch after interruptions not counted once');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Lernziele, Register-Zeile, Fundkiste, Rekordabzeichen', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.phone, seed: 5 });
    await startFromTitle(page);
    const goals = {};
    let s = await play(page, 'mouse', { name: 'goals', stop: s => {
      if (s.mode === 'play' && s.ui !== 'scene' && !s.overlay && !goals[s.ui]) goals[s.ui] = s.dom.goal;
      return s.ui === 'waiting';
    } });
    // a dialog in between does not leave a stale goal behind
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    check((await snap(page)).dom.goal === 'Warte auf einen Biss.', 'goal after menu: ' + (await snap(page)).dom.goal);
    s = await play(page, 'mouse', { name: 'goals', stop: s => {
      if (s.mode === 'play' && s.ui !== 'scene' && !s.overlay && !goals[s.ui]) goals[s.ui] = s.dom.goal;
      return s.run.catches >= 1 && s.ui === 'idle';
    } });
    const want = { idle: 'Wirf die Angel aus.', waiting: 'Warte auf einen Biss.', bite: 'Schlage jetzt an.', reeling: 'Hole den Fang ein.', landing: 'Registriere deinen ersten Fang.' };
    Object.keys(want).forEach(k => check(goals[k] === want[k], 'goal in ' + k + ': ' + goals[k]));
    check(s.dom.goal === 'Registriere 10.000 Fangpunkte.', 'main goal: ' + s.dom.goal);
    await page.click('#btnRegister');
    const lead = await page.textContent('#registerLead');
    check(/^Registriert: 1 \/ 50 reguläre Einträge · Anomalie separat\./.test(lead), 'register lead: ' + lead);
    // the tabs count, the Anomalie keeps its picture to itself, and the first conversation can be read again
    const tabs = await page.evaluate(() => [...document.querySelectorAll('#registerTabs .tab')].map(t => t.textContent).join(' | '));
    check(/ALLE 1\/50/.test(tabs) && /FISCHE 1\/25/.test(tabs) && /FUNDSTÜCKE 0\/25/.test(tabs), 'tab counts: ' + tabs);
    check(await page.locator('#registerGrid .reg-card').count() === 50, 'the ALLE tab does not show 50 places');
    await page.click('#registerTabs .tab:has-text("ANOMALIE")');
    const anomaly = await page.evaluate(() => { const c = document.querySelector('#registerGrid .reg-card'); return { secret: c.classList.contains('secret'), html: c.innerHTML }; });
    check(anomaly.secret && !/riesenwels-g/.test(anomaly.html) && /Ungeklärt/.test(anomaly.html), 'the register gives the Anomalie away');
    await page.click('#registerTabs .tab:has-text("FISCHE")');
    const waiting = await page.evaluate(() => { const c = document.querySelector('#registerGrid [data-id="jungwels"]'); return c.classList.contains('secret') && c.textContent; });
    check(waiting && /Erst nach dem Abschluss/.test(waiting), 'the entry that waits for the end shows itself: ' + waiting);
    await page.click('#registerGrid [data-id="rotauge"]');
    // with 50 cards the details open in place: right under the row of the card that was pressed
    const place = async (id) => page.evaluate((id) => {
      const d = document.getElementById('registerDetail'), c = document.querySelector('#registerGrid [data-id="' + id + '"]');
      const dr = d.getBoundingClientRect(), cr = c.getBoundingClientRect();
      const after = d.nextElementSibling;
      return { hidden: d.hidden, inGrid: d.parentElement.id === 'registerGrid', gap: Math.round(dr.top - cr.bottom), expanded: c.getAttribute('aria-expanded'),
        sameRowAfter: !!(after && after.classList.contains('reg-card') && Math.abs(after.getBoundingClientRect().top - cr.top) < 2),
        open: document.querySelectorAll('#registerGrid .reg-card.open').length };
    }, id);
    let pl = await place('rotauge');
    check(!pl.hidden && pl.inGrid && pl.gap >= 0 && pl.gap <= 16 && pl.expanded === 'true' && pl.open === 1 && !pl.sameRowAfter, 'details are not under their card: ' + JSON.stringify(pl));
    const talk = await page.textContent('#registerDetail .rd-talk');
    check(/BEIM ERSTEN FANG/.test(talk) && /Es guckt genau wie du/.test(talk) && /Slightly judging/.test(talk) && /Leicht urteilend/.test(talk), 'first conversation not in the register: ' + talk);
    await shot(page, 'register-talk');
    await layoutChecks(page, 'register talk');
    // a second press folds them away; an unknown entry opens the same way and says where to look
    await page.click('#registerGrid [data-id="rotauge"]');
    pl = await place('rotauge');
    check(pl.hidden && !pl.inGrid && pl.expanded === 'false' && pl.open === 0, 'second press does not fold the details: ' + JSON.stringify(pl));
    await page.click('#registerGrid [data-id="hecht"]');
    pl = await place('hecht');
    check(!pl.hidden && pl.inGrid && pl.gap >= 0 && pl.gap <= 16 && !pl.sameRowAfter, 'unknown entry: details not under the card: ' + JSON.stringify(pl));
    const unk = await page.textContent('#registerDetail');
    check(/Noch nicht registriert/.test(unk) && /Meist: /.test(unk) && !/Hecht/.test(unk), 'unknown entry tells too much or too little: ' + unk);
    await layoutChecks(page, 'register unknown');
    await page.click('#registerDetail .rd-close');
    check(await page.evaluate(() => document.getElementById('registerDetail').hidden && document.activeElement.dataset.id === 'hecht'), 'ZUKLAPPEN does not return to the card');
    // leaving the register with an entry open and coming back: a fresh list, nothing left hanging at its end
    await page.click('#registerGrid [data-id="rotauge"]');
    await page.keyboard.press('Escape');
    check((await snap(page)).overlay !== 'register', 'Escape did not close the register');
    await page.click('#btnRegister');
    const back = await page.evaluate(() => {
      const d = document.getElementById('registerDetail');
      return { hidden: d.hidden, open: document.querySelectorAll('#registerGrid .reg-card.open').length, atEnd: d.parentElement.id === 'registerGrid' && !d.nextElementSibling,
        scrollTop: document.querySelector('#register .sheet').scrollTop };
    });
    check(back.hidden && back.open === 0 && !back.atEnd && back.scrollTop === 0, 'the register comes back with stale details: ' + JSON.stringify(back));
    await page.keyboard.press('Escape');
    // catch 2 is a Fundstück: it goes into the crate, and stays there after a reload
    s = await play(page, 'mouse', { name: 'goals', stop: s => s.run.catches >= 2 && s.ui === 'idle' });
    check(s.crate.length === 1, 'crate after the first find: ' + JSON.stringify(s.crate));
    await shot(page, 'crate-1');
    await page.reload();
    await page.waitForFunction(() => window.__fp && document.body.dataset.mode === 'title');
    await sleep(100);
    check(JSON.stringify((await snap(page)).crate) === JSON.stringify(s.crate), 'crate not rebuilt after reload');
    // a save with a Sonderfund and several finds: register tab, lead, crate (no fish)
    await page.evaluate(() => {
      const save = JSON.parse(localStorage.getItem(FPState.KEY));
      ['stiefel', 'gummiente', 'teepaeckchen', 'hecht'].forEach(id => FPModel.applyCatch(save, id, 9, save.run.seq + 1, 'rohr'));
      localStorage.setItem(FPState.KEY, JSON.stringify(save));
      FPState.persist = () => true;   // the page saves its own state when it is hidden by the reload
    });
    await page.reload();
    await page.waitForFunction(() => window.__fp && document.body.dataset.mode === 'title');
    await startFromTitle(page);
    await page.waitForFunction(() => window.__fp.snapshot().ui === 'idle');
    await sleep(200);
    s = await snap(page);
    check(s.crate.includes('teepaeckchen') && s.crate.includes('stiefel') && !s.crate.includes('hecht') && !s.crate.includes('rotauge'), 'crate contents: ' + JSON.stringify(s.crate));
    check(new Set(s.crate).size === s.crate.length, 'duplicates in the crate');
    await shot(page, 'crate-full');
    await page.click('#btnRegister');
    const lead2 = await page.textContent('#registerLead');
    check(/1 Sonderfund \(optional\)/.test(lead2) && /reguläre Einträge/.test(lead2), 'lead with Sonderfund: ' + lead2);
    check(await page.locator('#registerTabs .tab:has-text("SONDERFUNDE")').count() === 1, 'no SONDERFUNDE tab');
    await page.click('#registerTabs .tab:has-text("SONDERFUNDE")');
    check(await page.locator('#registerGrid .reg-card').count() === 1, 'unfound Sonderfund shown as a slot');
    await shot(page, 'register-sonder');
    await layoutChecks(page, 'register sonder');
    await page.keyboard.press('Escape');
    // the record badge on the catch card (drawn by the real reveal)
    await page.evaluate(() => FPUI.reveal({ entry: FPModel.BY_ID.karpfen, isNew: false, gained: 700, bonus: 0, points: 5600, count: 3, record: true, prevBest: 41 }, 46.5, () => {}));
    const rec = await page.evaluate(() => !document.getElementById('revealRecord').hidden && document.getElementById('revealRecord').textContent);
    check(rec && /NEUER PERSÖNLICHER REKORD!/.test(rec) && /41/.test(rec) && /46,5/.test(rec), 'record badge: ' + rec);
    await shot(page, 'record');
    await layoutChecks(page, 'record');
    await page.evaluate(() => FPUI.close('reveal'));
    await page.evaluate(() => FPUI.reveal({ entry: FPModel.BY_ID.karpfen, isNew: false, gained: 700, bonus: 0, points: 6300, count: 4, record: false, prevBest: 46.5 }, 46.5, () => {}));
    check(await page.evaluate(() => document.getElementById('revealRecord').hidden), 'record badge on an equal size');
    await page.evaluate(() => FPUI.close('reveal'));
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Leinenbremse: Hinweis statt Aufforderung, Handmodus behält die Warnung', async (b, base) => {
    // speed 2: the banner's anti-flicker hold is in real time
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.laptop, seed: 8, speed: 2 });
    await page.click('#titleActions button:has-text("EINSTELLUNGEN")');
    await page.click('#set-brake');
    await page.keyboard.press('Escape');
    await startFromTitle(page);
    await play(page, 'mouse', { name: 'brake', stop: s => s.ui === 'reeling' });
    const d = driver(page, 'mouse');
    await d.down();
    let saw = { banner: false, braking: false, released: false, manualText: false };
    const t0 = Date.now();
    let s;
    do {
      s = await snap(page);
      if (s.fishing && (s.fishing.warned || s.fishing.surging || s.fishing.braking)) {
        if (s.dom.warn) {
          check(s.dom.warn === 'LEINENBREMSE AKTIV — Schnur wird automatisch gegeben', 'brake banner: ' + s.dom.warn);
          check(/^LEINENBREMSE AKTIV/.test(s.dom.status) || /^Leinenbremse gelöst/.test(s.dom.status), 'brake status: ' + s.dom.status);
          check(!/LOSLASSEN/i.test(s.dom.status), 'brake asks to let go');
          if (!saw.banner) await shot(page, 'brake-active');
          saw.banner = true;
        }
        if (s.fishing.braking) {
          check(s.dom.braking && s.dom.held && s.dom.label === 'EINHOLEN' && s.dom.hint === 'Bremse gibt Schnur', 'button while braking: ' + JSON.stringify(s.dom));
          saw.braking = true;
        }
      }
      if (/^Leinenbremse gelöst — Einholen läuft weiter/.test(s.dom.status)) saw.released = true;
      await sleep(25);
    } while (s.run.catches < 1 && Date.now() - t0 < 90000);
    await d.up();
    check(saw.banner && saw.braking && saw.released, 'brake messages not all seen: ' + JSON.stringify(saw));
    // brake off: the manual warning is back
    await play(page, 'mouse', { name: 'brake', stop: s => s.ui === 'idle' });
    await page.click('#btnMenu');
    await page.click('#menuList button:has-text("EINSTELLUNGEN")');
    await page.click('#set-brake');
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
    await play(page, 'mouse', { name: 'brake', stop: s => {
      if (s.fishing && s.fishing.warned && s.dom.warn === 'ZUG KOMMT — LOSLASSEN!') saw.manualText = true;
      check(!(s.dom.warn || '').startsWith('LEINENBREMSE'), 'brake banner without the brake');
      return saw.manualText || s.run.catches >= 4;
    } });
    check(saw.manualText, 'manual warning not seen without the brake');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Gespräche: Erstfang als Szene, Bemerkung übersteht den Wurf, Biss beendet sie, Wartezeit bleibt gedeckelt', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.phone, seed: 12 });
    await startFromTitle(page);
    // 1. the reaction to a new entry is a scene: it waits for the player, line by line, and arrives whole
    await play(page, 'mouse', { name: 'talk', stop: s => s.overlay === 'reveal' });
    await page.click('#revealBtn');
    await page.waitForFunction(() => window.__fp.snapshot().ui === 'scene');
    check((await snap(page)).dialogue === 'scene', 'the first reaction is not a scene');
    const lines = [];
    for (let i = 0; i < 16 && (await snap(page)).ui === 'scene'; i++) {
      await page.keyboard.press('Space'); await sleep(50);            // completes the line
      const t = await snap(page);
      if (t.ui !== 'scene') break;
      lines.push(t.talk.speaker + ': ' + t.talk.text);
      if (i === 1) { await shot(page, 'talk-scene'); await layoutChecks(page, 'talk scene'); }
      await page.keyboard.press('Space'); await sleep(50);            // next line
    }
    const all = lines.join(' | ');
    check(/SYSTEM: ERSTER FANG: ROTAUGE/.test(all) && /Es guckt genau wie du/.test(all) && /Slightly judging/.test(all), 'Rotauge reaction incomplete: ' + all);
    check(/Every catch counts/.test(all) && /seriöser Fischbestand/.test(all), 'the beat after the first catch did not follow: ' + all);
    check((await snap(page)).ui === 'idle', 'not back at the water after the scene');
    // 2. two more catches, each new: each answered by a scene (the bot presses WEITER)
    let s = await play(page, 'mouse', { name: 'talk', stop: s => s.run.catches >= 3 && s.ui === 'idle' });
    check(s.run.register === 3, 'three catches, three entries expected, got ' + s.run.register);
    // 3. small talk started at the water goes on over the cast, the bite waits for the answer (never past the cap) and then ends it
    await page.evaluate(() => window.__fp.chatter(0));
    check((await snap(page)).talk.kind === 'chatter', 'small talk did not start');
    const d = driver(page, 'mouse');
    await d.tap();
    let maxWait = 0, answered = false, cutAtBite = null, overCast = false;
    const t0 = Date.now();
    while (Date.now() - t0 < 20000) {
      s = await snap(page);
      if (s.ui === 'casting' && s.talk.kind === 'chatter') overCast = true;
      if (s.ui === 'waiting') { maxWait = Math.max(maxWait, s.wait.dur); if (s.talk.speaker === 'V-TGM') answered = true; }
      if (s.ui === 'bite') { cutAtBite = s.talk.kind; break; }
      await sleep(20);
    }
    check(overCast, 'the cast cut the small talk');
    check(answered, 'the bite came before the answer');
    check(maxWait <= 7.0001, 'the wait went past its cap: ' + maxWait);
    check(cutAtBite === null, 'small talk went on over the bite');
    // 4. skipping a conversation is always possible, loses nothing, and the Anlage mentions it exactly once
    await play(page, 'mouse', { name: 'talk', stop: s => s.overlay === 'reveal' && s.run.catches >= 4 });
    await page.click('#revealBtn');
    await page.waitForFunction(() => window.__fp.snapshot().ui === 'scene');
    await page.click('#dlgSkip');
    await page.waitForFunction(() => /GESPRÄCH ÜBERSPRUNGEN/.test(document.getElementById('dlgText').textContent), null, { timeout: 5000 });
    s = await snap(page);
    check(s.ui === 'idle' && s.talk.kind === 'chatter', 'the remark about skipping blocks something');
    check(s.run.beats.bonus4 === true, 'a skipped beat would play again');
    // 5. standing still for a while: the Anlage notices (game time; the test runs fast)
    const before = s.idleStage;
    await page.waitForFunction((n) => { const x = window.__fp.snapshot(); return x.idleStage > n && x.talk.kind === 'chatter'; }, before, { timeout: 15000 });
    s = await snap(page);
    check(s.ui === 'idle' && !s.overlay, 'the remark blocked something');
    await shot(page, 'talk-idle');
    await layoutChecks(page, 'talk idle');
    // …and a cast still works at once
    await d.tap(); await sleep(150);
    check(['casting', 'waiting'].includes((await snap(page)).ui), 'could not cast while the Anlage was talking');
    check((await snap(page)).canon === 0, 'canon guard logged lines');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],

  ['Fangkarte: bei jedem Eintrag und in jeder Größe bleibt der Knopf erreichbar', async (b, base) => {
    // [width, height, the plain card must fit without scrolling]
    const SIZES = [[390, 844, true], [360, 640, true], [844, 390, true], [640, 360, true], [1280, 720, true], [1366, 650, true], [320, 568, true], [568, 320, true]];
    for (const [w, h, mustFit] of SIZES) {
      const { page, errors, ctx } = await newPage(b, base, { viewport: { width: w, height: h }, touch: true });
      const tag = w + '×' + h;
      await page.click('#titleStart');
      await page.waitForFunction(() => document.body.dataset.mode === 'play');
      const res = await page.evaluate(async () => {
        const out = [];
        const variants = { plain: [0, false], zuschlag: [600, false], both: [600, true] };
        for (const e of FPContent.ENTRIES) for (const v in variants) {
          FPUI.reveal({ entry: e, isNew: true, gained: 900, bonus: variants[v][0], points: 9900, count: 3, record: variants[v][1], prevBest: 41 }, e.size[1], () => {});
          document.getAnimations().forEach(a => { try { a.finish(); } catch (_) {} });
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const card = document.getElementById('revealCard'), body = document.getElementById('revealBody');
          const b = document.getElementById('revealBtn').getBoundingClientRect(), c = card.getBoundingClientRect();
          out.push({ id: e.id, v, scroll: body.scrollHeight - body.clientHeight, more: card.classList.contains('more'),
            wide: body.scrollWidth > body.clientWidth + 1,
            btn: b.height >= 43.5 && b.top >= 0 && b.bottom <= window.innerHeight + 0.5 && b.top >= c.top - 1 && b.bottom <= c.bottom + 1 && c.top >= -0.5 && c.bottom <= window.innerHeight + 0.5 });
          FPUI.close('reveal');
        }
        return out;
      });
      check(res.length === 53 * 3, tag + ': measured ' + res.length + ' cards');
      const hidden = res.filter(r => !r.btn);
      check(!hidden.length, tag + ': button out of reach for ' + hidden.length + ' cards, e.g. ' + hidden.slice(0, 4).map(r => r.id + '/' + r.v).join(', '));
      check(!res.some(r => r.wide), tag + ': a card overflows sideways');
      const wrongHint = res.filter(r => (r.scroll > 2) !== r.more);
      check(!wrongHint.length, tag + ': the hint "more below" is wrong for ' + wrongHint.slice(0, 4).map(r => r.id + '/' + r.v).join(', '));
      if (mustFit) {
        const sc = res.filter(r => r.v === 'plain' && r.scroll > 2);
        check(!sc.length, tag + ': the plain card has to scroll for ' + sc.map(r => r.id + ' ' + r.scroll + 'px').join(', '));
      }
      // a card that does scroll (smallest screen, Zuschlag and record at once):
      // the hint shows, keys move the text, the button answers a finger
      if (w === 320) {
        await page.evaluate(() => { window.__done = 0; const e = FPModel.BY_ID.zwergstichling; FPUI.reveal({ entry: e, isNew: false, gained: 900, bonus: 600, points: 9900, count: 3, record: true, prevBest: 5 }, 7, () => { window.__done++; }); });
        await sleep(450);
        let st = await page.evaluate(() => { const bd = document.getElementById('revealBody'); return { more: document.getElementById('revealCard').classList.contains('more'), top: bd.scrollTop, rest: bd.scrollHeight - bd.clientHeight, focus: document.activeElement && document.activeElement.id, tab: bd.getAttribute('tabindex') }; });
        check(st.rest > 2 && st.more && st.top === 0, tag + ': the long card does not announce more text: ' + JSON.stringify(st));
        check(st.focus === 'revealBtn' && st.tab === '0', tag + ': focus not on the button, or the text cannot be reached by keyboard: ' + JSON.stringify(st));
        await shot(page, 'card-' + w + 'x' + h + '-more');
        await page.keyboard.press('End');
        await sleep(120);
        st = await page.evaluate(() => { const bd = document.getElementById('revealBody'); return { more: document.getElementById('revealCard').classList.contains('more'), left: bd.scrollHeight - bd.clientHeight - bd.scrollTop }; });
        check(st.left <= 2 && !st.more, tag + ': End did not scroll the card to its end: ' + JSON.stringify(st));
        const box = await page.locator('#revealBtn').boundingBox();
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await sleep(80);
        check(await page.evaluate(() => window.__done === 1 && document.getElementById('reveal').hidden), tag + ': the button did not answer a tap');
      } else {
        // the longest card of this size, as a player would see it
        const worst = res.filter(r => r.v === 'plain').sort((a, c) => c.scroll - a.scroll)[0];
        await page.evaluate((id) => { window.__done = 0; const e = FPModel.BY_ID[id]; FPUI.reveal({ entry: e, isNew: true, gained: 900, bonus: 0, points: 900, count: 1, record: false }, e.size[1], () => { window.__done++; }); }, w === 844 ? 'schlammpeitzger' : worst.id);
        await sleep(450);
        await shot(page, 'card-' + w + 'x' + h);
        const box = await page.locator('#revealBtn').boundingBox();
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await sleep(80);
        check(await page.evaluate(() => window.__done === 1 && document.getElementById('reveal').hidden), tag + ': the button did not answer a tap');
      }
      check(!errors.length, tag + ' console: ' + errors.join(' | '));
      await ctx.close();
    }
  }, 'quick'],

  ['Dialogleiste: jede Zeile des Spiels bleibt über der Bedienung und im Bild', async (b, base) => {
    // the tightest screens; every line anywhere in the content, as a scene and as a remark
    for (const [w, h] of [[360, 640], [320, 568], [640, 360], [568, 320]]) {
      const { page, errors, ctx } = await newPage(b, base, { viewport: { width: w, height: h } });
      const tag = w + '×' + h;
      await page.click('#titleStart');
      await page.waitForFunction(() => document.body.dataset.mode === 'play');
      const r = await page.evaluate(async () => {
        const all = [], seen = new Set();
        (function walk(o) {
          if (!o || typeof o !== 'object') return;
          if (typeof o.s === 'string' && typeof o.t === 'string') { const k = o.s + '|' + o.t; if (!seen.has(k)) { seen.add(k); all.push(o); } return; }
          (Array.isArray(o) ? o : Object.values(o)).forEach(walk);
        })(FPContent);
        const dlg = document.getElementById('dlg'), ctl = document.getElementById('controls');
        const out = { n: all.length, bad: [], tallest: 0, closest: 1e9 };
        for (const mode of ['scene', 'ambient']) for (const line of all) {
          FPDialogue.abort();
          if (mode === 'scene') FPDialogue.scene([line], () => {}); else FPDialogue.ambient([line], { sticky: true });
          document.getElementById('dlgText').textContent = line.t;          // typed out
          await new Promise(res => requestAnimationFrame(res));
          const d = dlg.getBoundingClientRect(), c = ctl.getBoundingClientRect();
          out.tallest = Math.max(out.tallest, Math.round(d.height));
          out.closest = Math.min(out.closest, Math.round(c.top - d.bottom));
          if (dlg.hidden || d.bottom > c.top + 1 || d.top < 0 || d.bottom > window.innerHeight || dlg.scrollWidth > dlg.clientWidth + 1) out.bad.push(mode + ' ' + line.s + ': ' + line.t.slice(0, 40));
        }
        FPDialogue.abort();
        return out;
      });
      check(r.n >= 500, tag + ': only ' + r.n + ' lines found');
      check(!r.bad.length, tag + ': ' + r.bad.length + ' lines do not fit, e.g. ' + r.bad.slice(0, 3).join(' | '));
      check(r.tallest <= h * 0.4, tag + ': the dialogue strip takes ' + r.tallest + ' of ' + h + ' px');
      check(!errors.length, tag + ' console: ' + errors.join(' | '));
      await ctx.close();
    }
  }],

  ['Tastatur: Fokus, Esc, Kurztasten, Dialoge schließen sauber', async (b, base) => {
    const { page, errors, ctx } = await newPage(b, base, { viewport: VIEWS.laptop, seed: 9 });
    await page.keyboard.press('Tab');
    check(await page.evaluate(() => document.activeElement && document.activeElement.closest('#titleActions') !== null), 'Tab does not reach the title buttons');
    await page.focus('#titleStart'); await page.keyboard.press('Enter');
    await play(page, 'key', { name: 'keys', stop: s => s.ui === 'idle' });
    await page.keyboard.press('h');
    check((await snap(page)).overlay === 'help', 'H did not open help');
    // Tab stays inside the dialog
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    check(await page.evaluate(() => document.getElementById('help').contains(document.activeElement)), 'focus escaped the dialog');
    await page.keyboard.press('Escape');
    await page.keyboard.press('r');
    check((await snap(page)).overlay === 'register', 'R did not open the register');
    await page.keyboard.press('Escape');
    await page.keyboard.press('3');
    check(await page.evaluate(() => document.querySelector('.zone-opt[data-zone="rohr"]').getAttribute('aria-checked') === 'true'), 'key 3 did not choose the pipe');
    await page.keyboard.press('ArrowLeft');
    check(await page.evaluate(() => document.querySelector('.zone-opt[data-zone="wasser"]').getAttribute('aria-checked') === 'true'), 'arrow did not move the spot');
    await page.keyboard.press('m');
    const s = await snap(page);
    check(!s.settings.sound && !s.settings.music, 'M did not mute');
    check(!errors.length, 'console: ' + errors.join(' | '));
    await ctx.close();
  }, 'quick'],
];

(async () => {
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const browser = await chromium.launch();
  console.log('\nFangprotokoll — Browsertests (Chromium ' + browser.version() + ')\n');
  for (const [name, fn, tag] of SCENARIOS) {
    if (ONLY === 'quick' && tag !== 'quick') continue;
    if (ONLY && ONLY !== 'quick' && !name.toLowerCase().includes(ONLY.toLowerCase())) continue;
    const t = Date.now();
    try { await fn(browser, base); passed++; console.log('  ✓ ' + name + '  (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); }
    catch (e) { failed++; console.log('  ✗ ' + name + '\n      ' + e.message.split('\n')[0]); results.push([name, e]); }
  }
  await browser.close();
  srv.close();
  console.log('\n' + passed + ' bestanden, ' + failed + ' fehlgeschlagen.\n');
  process.exit(failed ? 1 : 0);
})();
