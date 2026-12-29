/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — DAS BECKEN
 * Team_Aperture
 *
 * The scene, drawn on one canvas, every frame, by elapsed time:
 *
 *   sky and light   afternoon → golden hour → dusk → night, driven by
 *                   progress through the protocol (not by a clock)
 *   the Anlage      on the horizon: cooling tower, chimney, halls,
 *                   gantry, lit windows — reflected in the water
 *   the basin       water, ripples, reeds, lily pads, the old pipe,
 *                   fish shadows, fireflies after dark
 *   the platform    planks, lamp, crates, Fundkiste, thermos
 *   the units       R-3MI with the rod, V-TGM with the net or a cup
 *   the catch       float, line, bent rod, the fish under the water,
 *                   the landing, the release
 *
 * Layout is computed from the window and the space the HUD and the
 * controls take, so the platform and the spots are never hidden
 * behind the interface, in portrait or landscape.
 *
 * Decorative motion is scaled down with reduced motion; gameplay
 * feedback (float, line, fish) never disappears.
 * ═══════════════════════════════════════════════════════════════
 */

const FPScene = (() => {
  'use strict';

  let cv, ctx, W = 0, H = 0, dpr = 1;
  let insetTop = 0, insetBottom = 0;
  let L = null;
  let time = 0;
  let light = 0.1, lightTarget = 0.1;
  let reduced = false;
  let farCache = null, farKey = '';
  let monoFont = '';
  const imgs = {};
  const ripples = [], drops = [], ambientFish = [], fireflies = [], clouds = [], puffs = [];
  let seedR = 12345;
  const rnd = () => { seedR = (seedR * 1664525 + 1013904223) >>> 0; return seedR / 4294967296; };

  /* ─── colour keys ─────────────────────────────────────────── */
  const KEYS = [
    { t: 0.00, top: '#7c9ba3', mid: '#a9bcb4', hor: '#dcd6bd', water: '#5a878b', deep: '#173238', haze: '#b6c2b2', sil: '#4d5d61', shore: '#3c4a33', sun: '#fff3d0' },
    { t: 0.50, top: '#6a7d95', mid: '#c2a786', hor: '#f0c489', water: '#638585', deep: '#162c32', haze: '#d4b089', sil: '#3e4550', shore: '#33392a', sun: '#ffd28e' },
    { t: 0.80, top: '#2e395a', mid: '#775d76', hor: '#d38a6b', water: '#3b5661', deep: '#0f1e27', haze: '#97717e', sil: '#252937', shore: '#1d2420', sun: '#ff9a6a' },
    { t: 1.00, top: '#0a1124', mid: '#19203b', hor: '#363d5c', water: '#1a2a38', deep: '#060c14', haze: '#283048', sil: '#0f131d', shore: '#0c110f', sun: '#cfe0ff' },
  ];
  /* Reads '#rrggbb' and 'rgb(r,g,b)' alike: the palette itself is made
     of mixed colours, and mixing one of those again must not turn it
     black. */
  function hex(c) {
    if (c[0] !== '#') { const m = c.match(/[\d.]+/g) || [0, 0, 0]; return [Math.round(+m[0]), Math.round(+m[1]), Math.round(+m[2])]; }
    const n = parseInt(c.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(a, b, t) { const A = hex(a), B = hex(b); return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`; }
  function rgba(c, a) { const m = c.match(/\d+/g) || hex(c); return `rgba(${m[0]},${m[1]},${m[2]},${a})`; }
  function pal(v) {
    let i = 0;
    while (i < KEYS.length - 2 && v > KEYS[i + 1].t) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = Math.max(0, Math.min(1, (v - a.t) / (b.t - a.t)));
    const o = {};
    Object.keys(a).forEach(k => { if (k !== 't') o[k] = mix(a[k], b[k], t); });
    return o;
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);

  /* ═══ SETUP ═══════════════════════════════════════════════════ */
  function init(canvas) {
    cv = canvas;
    ctx = cv.getContext('2d');
    for (let i = 0; i < 6; i++) clouds.push({ x: rnd(), y: 0.15 + rnd() * 0.6, w: 0.18 + rnd() * 0.22, h: 0.05 + rnd() * 0.05, s: 0.004 + rnd() * 0.006 });
    for (let i = 0; i < 3; i++) ambientFish.push({ u: rnd(), v: 0.3 + rnd() * 0.5, a: rnd() * 6.28, s: 0.02 + rnd() * 0.02, size: 0.6 + rnd() * 0.6, ph: rnd() * 10 });
    for (let i = 0; i < 22; i++) fireflies.push({ u: rnd(), v: rnd(), ph: rnd() * 10, sp: 0.4 + rnd() * 0.6 });
    resize();
  }

  function setReduced(on) { reduced = !!on; }
  function setInsets(top, bottom) {
    if (Math.abs(top - insetTop) < 1 && Math.abs(bottom - insetBottom) < 1) return;
    insetTop = top; insetBottom = bottom; computeLayout();
  }
  function resize() {
    if (!cv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    computeLayout();
  }

  function computeLayout() {
    const a = W / H;
    const t = smooth(0.72, 1.3, a);
    const yBot = H - insetBottom;
    const usable = Math.max(120, yBot - insetTop);
    const horizon = lerp(insetTop + usable * 0.17, Math.max(insetTop + usable * 0.30, H * 0.30), t);
    const deckY = yBot - lerp(4, 6, t);
    const band = deckY - horizon;
    const rH = clamp(lerp(band * 0.36, band * 0.62, t), 70, 250);
    const s = rH / 240;
    const zoneTop = horizon + Math.max(18, band * 0.06);
    const zoneBotP = deckY - rH * 1.02;
    const zoneBotL = deckY - band * 0.12;
    const zb = lerp(zoneBotP, zoneBotL, t);
    const zy = (f) => zoneTop + (zb - zoneTop) * f;
    const zones = {
      schilf: { x: W * lerp(0.40, 0.50, t), y: zy(lerp(0.66, 0.58, t)) },
      wasser: { x: W * lerp(0.62, 0.68, t), y: zy(lerp(0.20, 0.26, t)) },
      rohr:   { x: W * lerp(0.86, 0.87, t), y: zy(lerp(0.56, 0.52, t)) },
    };
    const boss = { x: W * lerp(0.56, 0.64, t), y: zy(0.40) };
    const r3 = { x: W * lerp(0.24, 0.29, t), y: deckY, face: 1 };
    const vt = { x: W * lerp(0.72, 0.12, t), y: deckY, face: t < 0.5 ? -1 : 1 };
    const deckX0 = -20, deckX1 = t > 0.5 ? W * 0.40 : W + 20;
    // where the platform's far edge meets the water, just behind the units
    const edgeY = deckY - Math.max(10, rH * 0.07);
    const landing = t > 0.5
      ? { x: deckX1 + Math.max(40, rH * 0.3), y: edgeY - band * 0.05 }
      : { x: (r3.x + vt.x) / 2 + rH * 0.05, y: edgeY - Math.max(10, band * 0.04) };
    landing.x = clamp(landing.x, 40, W - 40);
    L = { t, horizon, deckY, edgeY, band, rH, s, zones, boss, r3, vt, deckX0, deckX1, landing, yBot,
          lamp: { x: t > 0.5 ? W * 0.37 : W * 0.07, y: deckY },
          crate: { x: t > 0.5 ? W * 0.02 : W - rH * 0.30, y: deckY },
          pipe: { x: W * lerp(1.0, 0.985, t), y: zones.rohr.y - band * 0.07 } };
    farKey = '';
  }

  function anchors() { return L; }

  function image(id) {
    if (imgs[id]) return imgs[id];
    const svg = (typeof FPArt !== 'undefined') ? FPArt.svg(id) : '';
    if (!svg) return null;
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    imgs[id] = img;
    return img;
  }

  /* ═══ EFFECTS API ═════════════════════════════════════════════ */
  function ripple(x, y, strength) {
    ripples.push({ x, y, r: 2, max: 18 + 40 * (strength || 0.5), a: 0.7 * Math.min(1, 0.4 + (strength || 0.5)), w: 1.2 + (strength || 0.5) });
    if (ripples.length > 40) ripples.shift();
  }
  function splash(x, y, size) {
    size = size || 1;
    const n = Math.round((reduced ? 6 : 14) * size);
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (rnd() - 0.5) * 1.8;
      const sp = (60 + rnd() * 120) * size;
      drops.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.7 + rnd() * 0.4, y0: y });
    }
    ripple(x, y, 0.6 * size); ripple(x, y, 0.9 * size);
  }

  /* ═══ FAR LAYER (cached): sky, Anlage, shore ══════════════════ */
  function buildFar(P) {
    const c = farCache || document.createElement('canvas');
    const cw = Math.round(W * dpr), ch = Math.round((L.horizon + 4) * dpr);
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, L.horizon + 4);
    const hz = L.horizon;
    // sky
    const sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, P.top); sky.addColorStop(0.6, P.mid); sky.addColorStop(1, P.hor);
    g.fillStyle = sky; g.fillRect(0, 0, W, hz + 4);
    // sun / moon glow
    const sx = W * lerp(0.72, 0.30, smooth(0.6, 1, light)), sy = hz * lerp(0.62, 0.30, smooth(0.5, 1, light));
    const sg = g.createRadialGradient(sx, sy, 2, sx, sy, Math.max(W, hz) * 0.5);
    sg.addColorStop(0, rgba(P.sun, light > 0.92 ? 0.5 : 0.55)); sg.addColorStop(0.12, rgba(P.sun, 0.18)); sg.addColorStop(1, rgba(P.sun, 0));
    g.fillStyle = sg; g.fillRect(0, 0, W, hz);
    if (light > 0.86) {
      g.fillStyle = 'rgba(235,240,255,.9)'; g.beginPath(); g.arc(sx, sy, Math.max(5, hz * 0.05), 0, Math.PI * 2); g.fill();
      g.fillStyle = rgba(P.top, 1); g.beginPath(); g.arc(sx + hz * 0.018, sy - hz * 0.01, Math.max(5, hz * 0.05), 0, Math.PI * 2); g.fill();
      let s2 = 99;
      const r2 = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
      for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(230,236,255,${0.25 + r2() * 0.6 * smooth(0.86, 1, light)})`; g.fillRect(r2() * W, r2() * hz * 0.8, 1.4, 1.4); }
    }

    // the Anlage: far hazy layer, then nearer silhouettes
    const base = hz;
    const u = Math.max(0.6, Math.min(W, 1400) / 1000) * clamp(hz / 260, 0.55, 1.2);
    const far = mix(P.sil, P.haze, 0.55), near = P.sil;
    g.fillStyle = far;
    let x = -10;
    let s3 = 7;
    const r3 = () => { s3 = (s3 * 48271) % 2147483647; return s3 / 2147483647; };
    while (x < W + 20) { const w = (30 + r3() * 70) * u, h = (14 + r3() * 26) * u; g.fillRect(x, base - h, w, h); x += w * 0.9; }

    g.fillStyle = near;
    // cooling tower (hyperboloid)
    const tx = W * lerp(0.80, 0.78, L.t), tw = 70 * u, th = 92 * u;
    g.beginPath();
    g.moveTo(tx - tw * 0.55, base); g.quadraticCurveTo(tx - tw * 0.22, base - th * 0.55, tx - tw * 0.36, base - th);
    g.lineTo(tx + tw * 0.36, base - th); g.quadraticCurveTo(tx + tw * 0.22, base - th * 0.55, tx + tw * 0.55, base); g.closePath(); g.fill();
    g.strokeStyle = rgba(P.haze, 0.25); g.lineWidth = 1;
    for (let k = 1; k < 5; k++) { const yy = base - th * k / 5; g.beginPath(); g.moveTo(tx - tw * 0.3, yy); g.lineTo(tx + tw * 0.3, yy); g.stroke(); }
    // halls with saw-tooth roofs
    const hx = W * lerp(0.18, 0.42, L.t);
    g.fillStyle = near;
    g.fillRect(hx, base - 34 * u, 120 * u, 34 * u);
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(hx + k * 24 * u, base - 34 * u); g.lineTo(hx + k * 24 * u + 24 * u, base - 46 * u); g.lineTo(hx + k * 24 * u + 24 * u, base - 34 * u); g.fill(); }
    g.fillRect(hx + 130 * u, base - 58 * u, 54 * u, 58 * u);
    // chimney
    const cx = hx + 160 * u;
    g.fillRect(cx - 5 * u, base - 118 * u, 10 * u, 70 * u);
    // gantry
    const gx = W * lerp(0.62, 0.60, L.t);
    g.strokeStyle = near; g.lineWidth = 3 * u;
    g.beginPath(); g.moveTo(gx, base); g.lineTo(gx, base - 70 * u); g.lineTo(gx + 90 * u, base - 70 * u); g.moveTo(gx + 70 * u, base - 70 * u); g.lineTo(gx + 70 * u, base); g.stroke();
    g.lineWidth = 1.2 * u;
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(gx, base - k * 12 * u); g.lineTo(gx + 8 * u, base - k * 12 * u - 12 * u); g.stroke(); }
    // pipe run along the far shore
    g.strokeStyle = mix(P.sil, P.haze, 0.25); g.lineWidth = 4 * u;
    g.beginPath(); g.moveTo(0, base - 8 * u); g.lineTo(W, base - 10 * u); g.stroke();
    // windows (amber after golden hour)
    const lit = smooth(0.45, 0.75, light);
    if (lit > 0.01) {
      g.fillStyle = `rgba(255,196,110,${0.85 * lit})`;
      for (let k = 0; k < 18; k++) { const wx = hx + 6 * u + (k % 9) * 13 * u, wy = base - 26 * u + Math.floor(k / 9) * 10 * u; if ((k * 7) % 5 !== 0) g.fillRect(wx, wy, 5 * u, 4 * u); }
      for (let k = 0; k < 6; k++) g.fillRect(hx + 136 * u + (k % 3) * 15 * u, base - 50 * u + Math.floor(k / 3) * 14 * u, 6 * u, 5 * u);
    }
    // haze over the horizon
    const hzg = g.createLinearGradient(0, base - 40 * u, 0, base);
    hzg.addColorStop(0, rgba(P.haze, 0)); hzg.addColorStop(1, rgba(P.haze, 0.45));
    g.fillStyle = hzg; g.fillRect(0, base - 40 * u, W, 40 * u);
    // far shore: mossy band with tree blobs and fence posts
    g.fillStyle = P.shore;
    g.beginPath(); g.moveTo(0, base + 4);
    for (let xx = 0; xx <= W + 10; xx += 10) g.lineTo(xx, base - 6 - Math.abs(Math.sin(xx * 0.013) * 7 + Math.sin(xx * 0.041) * 4) * u);
    g.lineTo(W, base + 4); g.closePath(); g.fill();
    // bushes along the far bank: clumps in the haze, no two alike
    let s4 = 31;
    const r4 = () => { s4 = (s4 * 48271) % 2147483647; return s4 / 2147483647; };
    for (let k = 0; k < 12; k++) {
      const bx = (k + 0.15 + r4() * 0.7) / 12 * W;
      const bw = (9 + r4() * 13) * u, bh = (6 + r4() * 8) * u;
      g.fillStyle = mix(P.shore, P.haze, 0.16 + r4() * 0.14);
      for (let j = 0; j < 3; j++) {
        const mid = j === 1;
        g.beginPath();
        g.ellipse(bx + (j - 1) * bw * 0.62, base - 4 * u - bh * (mid ? 0.8 : 0.45), bw * (mid ? 0.78 : 0.6), bh * (mid ? 1 : 0.72), 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.strokeStyle = mix(P.shore, P.haze, 0.3); g.lineWidth = 1;
    for (let xx = W * 0.05; xx < W * 0.5; xx += 16 * u) { g.beginPath(); g.moveTo(xx, base - 2); g.lineTo(xx, base - 9 * u); g.stroke(); }
    g.beginPath(); g.moveTo(W * 0.05, base - 7 * u); g.lineTo(W * 0.5, base - 7 * u); g.stroke();
    // warning sign on the far shore
    const wsx = W * lerp(0.08, 0.66, L.t);
    g.fillStyle = mix(P.sil, '#000000', 0.2); g.fillRect(wsx - 1, base - 18 * u, 2, 16 * u);
    g.fillStyle = mix('#e0a23a', P.haze, 0.45); g.fillRect(wsx - 10 * u, base - 24 * u, 20 * u, 10 * u);
    return c;
  }

  /* ═══ FRAME ═══════════════════════════════════════════════════ */
  function frame(dt, v) {
    if (!ctx || !L) return;
    time += dt;
    const k = 1 - Math.exp(-dt * 0.8);
    light += (lightTarget - light) * k;
    const P = pal(light);
    const key = W + 'x' + H + ':' + L.horizon.toFixed(0) + ':' + light.toFixed(2);
    if (key !== farKey) { farCache = buildFar(P); farKey = key; }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(farCache, 0, 0, W, L.horizon + 4);
    drawClouds(P, dt);
    drawChimneyLight();
    drawWater(P);
    drawFacilityReflections();
    drawAmbientFish(P, dt);
    drawPipe(P);
    drawReeds(P, false);
    if (v.bossShadow) drawBossShadow(P, v.bossShadow);
    drawRipples(dt);
    drawCatch(P, v, dt);
    drawDeck(P, v);
    drawUnits(P, v, dt);
    drawFront(P, v, dt);
    drawDrops(dt);
    if (light > 0.8) drawFireflies(P, dt);
    drawVignette();
  }

  function drawClouds(P, dt) {
    const hz = L.horizon;
    clouds.forEach(c => {
      if (!reduced) c.x += c.s * dt * 0.5;
      if (c.x > 1.3) c.x = -0.3;
      const cx = c.x * W, cy = c.y * hz * 0.8, w = c.w * W, h = c.h * hz * 2.2;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, w * 0.5);
      g.addColorStop(0, rgba(P.hor, 0.28 * (1 - light * 0.6))); g.addColorStop(1, rgba(P.hor, 0));
      ctx.fillStyle = g;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, h / w); ctx.translate(-cx, -cy);
      ctx.beginPath(); ctx.arc(cx, cy, w * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
  }
  function drawChimneyLight() {
    const u = Math.max(0.6, Math.min(W, 1400) / 1000) * clamp(L.horizon / 260, 0.55, 1.2);
    const hx = W * lerp(0.18, 0.42, L.t);
    const x = hx + 160 * u, y = L.horizon - 120 * u;
    const on = reduced || (time % 2) < 1;      // no blinking with reduced motion
    if (on) { ctx.fillStyle = 'rgba(255,70,50,.9)'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,70,50,.25)'; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
    // cooling tower vapour
    const tx = W * lerp(0.80, 0.78, L.t), ty = L.horizon - 92 * u;
    if (puffs.length < 10 && rnd() < 0.03) puffs.push({ x: tx + (rnd() - 0.5) * 30 * u, y: ty, r: 10 * u, a: 0.22 });
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.y -= (reduced ? 2 : 6) * 0.016; p.x += 2 * 0.016; p.r += 4 * 0.016; p.a -= 0.012 * 0.6;
      if (p.a <= 0) { puffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(230,228,220,${p.a * (1 - light * 0.7)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawWater(P) {
    const hz = L.horizon;
    const g = ctx.createLinearGradient(0, hz, 0, H);
    g.addColorStop(0, mix(P.hor, P.water, 0.55)); g.addColorStop(0.18, P.water); g.addColorStop(1, P.deep);
    ctx.fillStyle = g; ctx.fillRect(0, hz, W, H - hz);

    // reflection of the far layer, wavering in slices
    const reflH = Math.min(hz, (H - hz) * 0.6);
    const slices = reduced ? 10 : 22;
    ctx.save();
    for (let i = 0; i < slices; i++) {
      ctx.globalAlpha = 0.34 * Math.pow(1 - i / slices, 1.5);
      const y0 = (i / slices) * reflH, y1 = ((i + 1) / slices) * reflH;
      const off = Math.sin(time * 1.1 + i * 0.7) * (1 + i * 0.25) * (reduced ? 0.3 : 1);
      const sy = (hz - y1) * dpr, sh = (y1 - y0) * dpr;
      if (sy < 0) break;
      ctx.save();
      ctx.translate(off, hz + y0 + (y1 - y0));
      ctx.scale(1, -1);
      ctx.drawImage(farCache, 0, sy, farCache.width, Math.max(1, sh), 0, 0, W, y1 - y0);
      ctx.restore();
    }
    ctx.restore();
    // horizon line
    ctx.fillStyle = rgba(P.hor, 0.35); ctx.fillRect(0, hz, W, 1.5);

    // sun/lamp glitter
    ctx.strokeStyle = rgba(P.hor, 0.38);
    ctx.lineWidth = 1;
    const n = reduced ? 30 : 60;
    for (let i = 0; i < n; i++) {
      const fy = ((i * 0.618) % 1);
      const y = hz + 6 + Math.pow(fy, 1.6) * (H - hz - 10);
      const persp = 0.3 + (y - hz) / (H - hz);
      const x = ((i * 137.5) % W) + Math.sin(time * 0.6 + i) * 14 * (reduced ? 0.2 : 1);
      const w = (6 + (i % 5) * 4) * persp;
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time * 1.3 + i * 1.7));
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // lamp reflection on the water
    const lampOn = smooth(0.5, 0.65, light);
    if (lampOn > 0) {
      const lx = L.lamp.x;
      for (let i = 0; i < 9; i++) {
        const y = L.edgeY - 6 - i * 7;
        if (y < hz) break;
        ctx.fillStyle = `rgba(255,200,120,${0.22 * lampOn * (1 - i / 9)})`;
        const w = 10 + Math.sin(time * 2 + i) * 4;
        ctx.fillRect(lx - w / 2 + Math.sin(time * 1.6 + i * 1.3) * 3, y, w, 2);
      }
    }

    // lily pads near the reeds
    const z = L.zones.schilf;
    ctx.fillStyle = mix(P.shore, '#6a8a40', 0.5);
    [[-0.11, 0.04, 1], [-0.06, 0.09, 0.8], [0.07, 0.07, 0.7]].forEach(([dx, dy, s]) => {
      const x = z.x + dx * W, y = z.y + dy * L.band;
      const r = 9 * s * (0.6 + (y - hz) / L.band);
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.35, 0, 0.3, Math.PI * 2); ctx.lineTo(x, y); ctx.fill();
    });
  }

  /* As the protocol fills, the light goes from afternoon to dusk and
     the Anlage switches its lights on: the lit hall windows and the
     beacon lay soft streaks on the water. Static with reduced motion. */
  function drawFacilityReflections() {
    const lit = smooth(0.45, 0.75, light);
    if (lit < 0.02) return;
    const hz = L.horizon;
    const u = Math.max(0.6, Math.min(W, 1400) / 1000) * clamp(hz / 260, 0.55, 1.2);
    const hx = W * lerp(0.18, 0.42, L.t);
    const room = Math.min(L.band * 0.45, 70 * u);
    const wob = (i, f) => reduced ? 0 : Math.sin(time * f + i * 1.7);
    // hall windows: a band of amber dashes under the halls
    for (let i = 0; i < 8; i++) {
      const y = hz + 4 + i * room / 8;
      const a = 0.26 * lit * (1 - i / 8);
      ctx.fillStyle = `rgba(255,196,110,${a.toFixed(3)})`;
      for (let k = 0; k < 3; k++) {
        const x = hx + (12 + k * 38) * u + wob(i + k, 1.4) * 3;
        const w = (18 + (i % 3) * 5) * u * (1 + wob(i * 2 + k, 0.9) * 0.15);
        ctx.fillRect(x, y, w, 1.6);
      }
      ctx.fillRect(hx + 138 * u + wob(i, 1.2) * 2, y, 36 * u, 1.6);
    }
    // the beacon on the chimney: a thin red streak
    const bx = hx + 160 * u;
    const on = reduced ? 1 : ((time % 2) < 1 ? 1 : 0.35);
    for (let i = 0; i < 10; i++) {
      const y = hz + 3 + i * room / 7;
      ctx.fillStyle = `rgba(255,80,60,${(0.3 * lit * on * (1 - i / 10)).toFixed(3)})`;
      ctx.fillRect(bx - 3 + wob(i, 1.8) * 2, y, 6, 1.4);
    }
  }

  function drawAmbientFish(P, dt) {
    const hz = L.horizon;
    ambientFish.forEach(f => {
      if (!reduced) { f.a += Math.sin(time * 0.3 + f.ph) * 0.3 * dt; f.u += Math.cos(f.a) * f.s * dt; f.v += Math.sin(f.a) * f.s * dt * 0.5; }
      if (f.u < 0.05 || f.u > 0.95) f.a = Math.PI - f.a;
      if (f.v < 0.15 || f.v > 0.85) f.a = -f.a;
      f.u = clamp(f.u, 0.04, 0.96); f.v = clamp(f.v, 0.14, 0.86);
      const x = f.u * W, y = hz + f.v * (L.deckY - hz) * 0.85;
      if (x > L.deckX0 && x < L.deckX1 && y > L.edgeY - 6) return;
      const sc = (0.4 + (y - hz) / L.band) * f.size * L.s * 2.2;
      ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(f.a) >= 0 ? 1 : -1, 0.42);
      ctx.fillStyle = 'rgba(5,15,20,.16)';
      ctx.beginPath(); ctx.ellipse(0, 0, 22 * sc, 7 * sc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-20 * sc, 0); ctx.lineTo(-32 * sc, -7 * sc + Math.sin(time * 4 + f.ph) * 2 * sc); ctx.lineTo(-32 * sc, 7 * sc); ctx.fill();
      ctx.restore();
    });
  }

  function drawPipe(P) {
    const p = L.pipe, r = clamp(L.rH * 0.13, 16, 38);
    // concrete bank wall
    ctx.fillStyle = mix(P.sil, '#6b6a62', 0.45);
    ctx.beginPath(); ctx.moveTo(p.x - r * 1.7, p.y + r * 0.85); ctx.lineTo(p.x - r * 1.45, p.y - r * 1.5);
    ctx.lineTo(p.x + r * 2, p.y - r * 1.6); ctx.lineTo(p.x + r * 2, p.y + r * 0.85); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix(P.sil, '#000000', 0.25);
    ctx.fillRect(p.x - r * 1.7, p.y + r * 0.8, r * 3.7, 3);
    // rust streak
    ctx.fillStyle = 'rgba(140,70,30,.35)'; ctx.fillRect(p.x - r * 0.3, p.y + r * 0.4, r * 0.5, r * 0.5);
    // pipe mouth
    ctx.fillStyle = mix(P.sil, '#8a887c', 0.4);
    ctx.beginPath(); ctx.ellipse(p.x - r * 0.4, p.y, r * 0.9, r * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#05080a';
    ctx.beginPath(); ctx.ellipse(p.x - r * 0.35, p.y + 2, r * 0.66, r * 0.54, 0, 0, Math.PI * 2); ctx.fill();
    // trickle
    ctx.strokeStyle = rgba(P.hor, 0.5); ctx.lineWidth = 2;
    const tw = Math.sin(time * 5) * 1.5;
    ctx.beginPath(); ctx.moveTo(p.x - r * 0.5, p.y + r * 0.45); ctx.quadraticCurveTo(p.x - r * 0.7 + tw, p.y + r * 0.9, p.x - r * 0.75, p.y + r * 1.15); ctx.stroke();
    if (!reduced && rnd() < 0.04) ripple(p.x - r * 0.75, p.y + r * 1.2, 0.15);
    // sign
    ctx.fillStyle = '#d9cfae'; ctx.fillRect(p.x - r * 1.45, p.y - r * 1.35, r * 0.95, r * 0.42);
    if (!monoFont) monoFont = getComputedStyle(document.body).getPropertyValue('--font-mono') || 'monospace';
    ctx.fillStyle = '#2c3a48'; ctx.font = `${Math.max(7, r * 0.2)}px ${monoFont}`;
    ctx.textBaseline = 'middle'; ctx.fillText('AUSLASS 4-B', p.x - r * 1.4, p.y - r * 1.14, r * 0.85);
  }

  function reedCluster(cx, cy, n, h, P, seed, front) {
    let s = seed;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * h * 1.6;
      const y = cy + (r() - 0.3) * h * 0.25;
      const hh = h * (0.55 + r() * 0.6);
      const sway = Math.sin(time * (0.8 + r() * 0.5) + x * 0.02) * hh * 0.06 * (reduced ? 0.25 : 1);
      ctx.strokeStyle = front ? mix(P.shore, '#000000', 0.2) : mix(P.shore, '#6f8a46', 0.35 + r() * 0.2);
      ctx.lineWidth = Math.max(1.2, h * 0.025);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 0.4, y - hh * 0.5, x + sway, y - hh); ctx.stroke();
      if (r() < 0.35) {
        ctx.fillStyle = mix('#5a3a1c', P.shore, 0.3);
        ctx.beginPath(); ctx.ellipse(x + sway * 0.95, y - hh * 0.9, h * 0.022 + 1, h * 0.07, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  function drawReeds(P) {
    const z = L.zones.schilf;
    const h = Math.max(30, L.band * 0.22) * (0.6 + (z.y - L.horizon) / L.band * 0.6);
    reedCluster(z.x - W * 0.07, z.y - 4, 18, h, P, 11);
    reedCluster(z.x + W * 0.045, z.y - 10, 10, h * 0.8, P, 23);
    // far bank reeds left
    reedCluster(W * 0.03, L.horizon + L.band * 0.22, 14, h * 0.8, P, 37);
  }

  /* The Riesenwels as a shadow under the surface: drifting round the
     middle of the basin while it waits (pos omitted), or at the end of
     the line while it is reeled in. Drawn flat on the water, larger the
     nearer it comes, thrashing during a surge. */
  function drawBossShadow(P, a, pos) {
    const b = L.boss;
    const persp = (y) => 0.35 + (y - L.horizon) / Math.max(1, L.band) * 0.6;
    let x, y, rx;
    if (pos) {
      x = pos.x; y = pos.y + Math.max(4, L.band * 0.02);
      rx = Math.min(W * 0.32, L.band * 0.28 * persp(y) / persp(b.y));
    } else {
      x = b.x + Math.sin(time * 0.35) * L.band * 0.08; y = b.y + Math.cos(time * 0.3) * L.band * 0.035;
      rx = L.band * 0.28;
    }
    const ry = rx * 0.25;
    const thrash = pos && pos.surging && !reduced ? Math.sin(time * 16) * 0.12 : 0;
    const dir = pos ? (pos.tail || -1) : -1;           // which side the tail is on
    const sway = reduced ? 0 : Math.sin(time * (pos ? 2.4 : 1.1)) * 0.06 + thrash;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(sway);
    ctx.fillStyle = `rgba(4,10,12,${0.32 * a})`;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    const tw = reduced ? 0 : Math.sin(time * (pos ? 7 : 2)) * ry * 0.35;
    ctx.beginPath(); ctx.moveTo(dir * rx * 0.9, 0); ctx.lineTo(dir * rx * 1.35, -ry * 0.9 + tw); ctx.lineTo(dir * rx * 1.35, ry * 0.9 + tw); ctx.fill();
    // whiskers on the far side from the tail
    ctx.strokeStyle = `rgba(4,10,12,${0.26 * a})`; ctx.lineWidth = Math.max(1.5, ry * 0.12);
    ctx.beginPath(); ctx.moveTo(-dir * rx * 0.92, -ry * 0.2); ctx.quadraticCurveTo(-dir * rx * 1.15, -ry * 0.6, -dir * rx * 1.25, -ry * 0.1 + tw * 0.5);
    ctx.moveTo(-dir * rx * 0.92, ry * 0.2); ctx.quadraticCurveTo(-dir * rx * 1.12, ry * 0.7, -dir * rx * 1.22, ry * 0.4 - tw * 0.5); ctx.stroke();
    ctx.restore();
    if (!reduced && rnd() < (pos ? 0.05 : 0.02) * a) ripple(x + (rnd() - 0.5) * rx, y, pos ? 1.1 : 0.9);
  }

  function drawRipples(dt) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.r += (20 + r.max * 0.6) * dt; r.a -= dt * 0.55;
      if (r.a <= 0 || r.r > r.max * 2.2) { ripples.splice(i, 1); continue; }
      const persp = 0.35 + (r.y - L.horizon) / Math.max(1, L.band) * 0.6;
      ctx.strokeStyle = `rgba(230,240,240,${r.a})`; ctx.lineWidth = r.w;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * persp * 1.4, r.r * persp * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawDrops(dt) {
    ctx.fillStyle = 'rgba(225,240,240,.85)';
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.vy += 420 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
      if (d.life <= 0 || (d.vy > 0 && d.y > d.y0 + 4)) { drops.splice(i, 1); continue; }
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawFireflies(P, dt) {
    const a = smooth(0.8, 1, light);
    fireflies.forEach(f => {
      if (!reduced) f.ph += dt * f.sp;
      const x = (f.u * W + Math.sin(f.ph * 0.7) * 30) % W;
      const y = L.horizon + 10 + f.v * L.band * 0.7 + Math.cos(f.ph) * 12;
      const blink = reduced ? 0.6 : Math.max(0, Math.sin(f.ph * 2.3));
      ctx.fillStyle = `rgba(214,255,140,${0.9 * a * blink})`;
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(214,255,140,${0.18 * a * blink})`;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    });
  }

  /* ─── platform ───────────────────────────────────────────── */
  function drawDeck(P, v) {
    const y = L.deckY, top = L.edgeY, x0 = L.deckX0, x1 = L.deckX1;
    const wood = mix('#86643f', P.shore, 0.30), woodD = mix('#3e2c1c', P.shore, 0.35);
    // posts into the water along the open side
    if (L.t > 0.5) {
      for (let py = top + 6; py < H; py += Math.max(60, L.rH * 0.5)) {
        ctx.fillStyle = woodD; ctx.fillRect(x1 - 2, py, 12, 26);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x1 + 10, py + 22, 10, 6);
      }
    }
    // the platform surface, from its far edge down to the viewer
    const g = ctx.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, wood); g.addColorStop(1, mix(woodD, '#000000', 0.25));
    ctx.fillStyle = g;
    ctx.fillRect(x0, top, x1 - x0, H - top);
    // boards converge slightly towards the water
    const vx = (x0 + x1) / 2, vy = top - (H - top) * 3;
    ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1;
    const span = x1 - x0, n = Math.max(6, Math.round(span / 30));
    for (let i = 0; i <= n; i++) {
      const bx = x0 + (i / n) * span;
      const k = (H - top) / (H - vy);
      ctx.beginPath(); ctx.moveTo(vx + (bx - vx) * (1 - k), top); ctx.lineTo(bx, H); ctx.stroke();
    }
    // cross seams, further apart nearer the viewer
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    for (let i = 1; i < 8; i++) {
      const yy = top + (H - top) * Math.pow(i / 8, 1.6);
      ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
    }
    // the edge: a light lip and a metal rim
    ctx.fillStyle = 'rgba(255,240,210,.12)'; ctx.fillRect(x0, top, x1 - x0, 2);
    ctx.fillStyle = mix('#3a444a', P.shore, 0.3); ctx.fillRect(x0, top - 3, x1 - x0, 3);
    if (L.t > 0.5) { ctx.fillStyle = mix('#2a1e14', P.shore, 0.3); ctx.fillRect(x1, top - 3, 8, H - top + 3); }
    // the units' shadows
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.ellipse(L.r3.x, y + 2, L.rH * 0.14, L.rH * 0.03, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L.vt.x, y + 2, L.rH * 0.13, L.rH * 0.03, 0, 0, Math.PI * 2); ctx.fill();

    // lamp post
    const lp = L.lamp, lh = L.rH * 1.25;
    ctx.fillStyle = '#20262a'; ctx.fillRect(lp.x - 3, y - lh, 6, lh);
    ctx.fillRect(lp.x - 3, y - lh, 26 * L.s * 2, 5);
    const bx = lp.x + 22 * L.s * 2, by = y - lh + 8;
    ctx.fillStyle = '#20262a'; ctx.beginPath(); ctx.moveTo(bx - 10, by - 3); ctx.lineTo(bx + 10, by - 3); ctx.lineTo(bx + 6, by + 6); ctx.lineTo(bx - 6, by + 6); ctx.fill();
    const lampLit = smooth(0.5, 0.65, light);
    const on = reduced ? lampLit : lampLit * (0.92 + Math.sin(time * 13) * 0.03 + (rnd() < 0.01 ? -0.3 : 0));
    ctx.fillStyle = on > 0.05 ? `rgba(255,214,140,${0.6 + 0.4 * on})` : '#6a6a5a';
    ctx.beginPath(); ctx.arc(bx, by + 6, 4, 0, Math.PI * 2); ctx.fill();
    if (on > 0.05) {
      const lg = ctx.createRadialGradient(bx, by + 6, 2, bx, by + 6, L.rH * 1.4);
      lg.addColorStop(0, `rgba(255,200,120,${0.35 * on})`); lg.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(bx, by + 6, L.rH * 1.4, 0, Math.PI * 2); ctx.fill();
      // moths
      for (let i = 0; i < 3; i++) {
        const a = time * (2 + i) + i * 2;
        ctx.fillStyle = `rgba(255,240,210,${0.7 * on})`;
        ctx.fillRect(bx + Math.cos(a) * (10 + i * 5), by + 10 + Math.sin(a * 1.3) * (6 + i * 3), 2, 2);
      }
    }

    // crate (Fundkiste), thermos, tackle box near V-TGM
    const c = L.crate, cs = L.rH * 0.26;
    const cx = clamp(c.x, 4, W - cs * 1.3 - 4);
    drawCrateItems(cx, y - cs, cs * 1.3, cs, v.crate || []);
    ctx.fillStyle = mix('#8a6a40', P.shore, 0.3); ctx.fillRect(cx, y - cs, cs * 1.3, cs);
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(cx, y - cs, cs * 1.3, cs);
    ctx.beginPath(); ctx.moveTo(cx, y - cs * 0.5); ctx.lineTo(cx + cs * 1.3, y - cs * 0.5); ctx.stroke();
    ctx.fillStyle = 'rgba(240,230,200,.8)'; ctx.font = `${Math.max(7, cs * 0.17)}px monospace`; ctx.textBaseline = 'middle';
    ctx.fillText('FUNDKISTE', cx + cs * 0.08, y - cs * 0.75, cs * 1.14);
    L.crateTop = { x: cx + cs * 0.65, y: y - cs };
    drawCrateRim(cx, y - cs, cs * 1.3, cs, v.crate || []);
    // thermos
    if (v.drinks) {
      const tx = clamp(L.vt.x + L.vt.face * L.rH * 0.30, 10, W - 20), th = L.rH * 0.16;
      ctx.fillStyle = '#2a4a58'; ctx.fillRect(tx - th * 0.18, y - th, th * 0.36, th);
      ctx.fillStyle = '#c0322c'; ctx.fillRect(tx - th * 0.2, y - th - th * 0.18, th * 0.4, th * 0.18);
    }
  }

  /* The Fundkiste fills up: one of each recovered find sticks out of
     it, in the order found. A new arrival hops in; what was already
     there on load (or after a reload) simply is there. Fish never. */
  const crateSince = {};
  let crateReady = false;
  function crateSlots(x0, top, w, h, ids) {
    const n = ids.length, iw = Math.min(w * 0.62, h * 1.25);
    return ids.map((id, i) => {
      const slot = n === 1 ? 0.5 : i / (n - 1);
      return { id, x: x0 + w * (0.22 + slot * 0.56), y: top + iw * 0.02 - (i % 2) * h * 0.1, w: iw, rot: ((i * 37) % 7 - 3) * 0.08 };
    });
  }
  function drawCrateItems(x0, top, w, h, ids) {
    if (!crateReady) { ids.forEach(id => { crateSince[id] = -1; }); crateReady = true; }
    Object.keys(crateSince).forEach(id => { if (!ids.includes(id)) delete crateSince[id]; });   // a new protocol empties it
    crateSlots(x0, top, w, h, ids).forEach(s => {
      if (crateSince[s.id] === undefined) crateSince[s.id] = time;
      const img = image(s.id);
      if (!img || !img.complete) return;
      const t0 = crateSince[s.id];
      const k = t0 < 0 || reduced ? 1 : clamp((time - t0) / 0.55, 0, 1);
      const hop = (1 - ease(k)) * h * 0.6 + Math.sin(k * Math.PI) * h * 0.12;
      ctx.save();
      ctx.translate(s.x, s.y - hop);
      ctx.rotate(s.rot * k);
      ctx.drawImage(img, -s.w / 2, -s.w * 0.3, s.w, s.w * 0.6);
      ctx.restore();
    });
  }
  function drawCrateRim(x0, top, w, h, ids) {
    if (!ids.length) return;
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(x0 + 2, top, w - 4, 2);
  }

  function drawFront(P, v, dt) {
    // foreground reed tufts at the deck corners
    if (L.t > 0.5) reedCluster(L.deckX1 + 22, L.deckY + 4, 8, L.rH * 0.35, P, 51, true);
  }

  function drawVignette() {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.8);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.35 + light * 0.2})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  /* ═══ UNITS, ROD, LINE, CATCH ═════════════════════════════════
     Pose values ease towards targets set from the view. */
  const R = { bob: 0, lean: 0, headTilt: 0, eyeX: 0.5, eyeY: 0, eyeScale: 1, antenna: 0, rod: -1.1, bend: 0, cheer: 0, sit: 0, cup: 0 };
  const V = { bob: 0, eyeX: 0, eyeY: 0, eyeScale: 1, cheer: 0, sit: 0, cup: 0, net: 0, sip: 0, squint: 0, rodHelp: 0 };
  let rodTip = { x: 0, y: 0 }, grip = { x: 0, y: 0 };
  let castFrom = null;
  let bobberPos = { x: 0, y: 0 };
  let fishPos = null;
  let blinkR = 0, blinkV = 0;

  function approach(o, key, target, rate, dt) { o[key] += (target - o[key]) * (1 - Math.exp(-rate * dt)); }

  function drawUnits(P, v, dt) {
    const s = L.s, ph = v.phase;
    const target = v.target || L.zones[v.zone || 'schilf'];
    const happy = v.celebrate > 0;

    // ── R-3MI targets ──
    let rodT = -1.15, leanT = 0, eyeXT = 0.4, eyeYT = -0.2, eyeST = 1, antT = 0.2, cheerT = 0, bendT = 0, headT = 0;
    if (v.mode === 'ending') { rodT = -0.4; }
    if (ph === 'casting') {
      const u = v.castT || 0;
      rodT = u < 0.35 ? lerp(-1.2, -2.3, u / 0.35) : u < 0.6 ? lerp(-2.3, -0.45, (u - 0.35) / 0.25) : lerp(-0.45, aimAngle(target) * 0.4 - 0.75, (u - 0.6) / 0.4);
      leanT = u < 0.35 ? -0.12 : 0.1; antT = 1;
    } else if (ph === 'waiting') {
      rodT = aimAngle(target) * 0.4 - 0.75; eyeXT = 0.8; eyeYT = 0.3; antT = 0.3;
    } else if (ph === 'bite') {
      rodT = aimAngle(target) * 0.4 - 0.75 + Math.sin(time * 30) * 0.02; eyeST = 1.35; antT = 1.6; eyeXT = 0.9; eyeYT = 0.4;
    } else if (ph === 'reeling' || ph === 'phaseclear' || ph === 'bossretry') {
      const T = v.T || 0;
      rodT = -1.0 - T * 0.25; leanT = -0.06 - T * 0.16; bendT = T; eyeXT = 0.9; eyeYT = 0.5; antT = v.surging ? 2 : 0.6;
      if (v.surging) leanT -= 0.05 * Math.sin(time * 18);
    } else if (ph === 'landing') {
      rodT = -1.35; leanT = -0.1; bendT = 0.3; eyeYT = 0.2; antT = 1;
    } else if (ph === 'reveal' || ph === 'release') {
      rodT = -1.3; eyeXT = v.mode === 'play' ? (L.landing.x > L.r3.x ? 0.8 : -0.8) : 0.4; eyeYT = -0.2; antT = 0.8;
    } else if (ph === 'missed' || ph === 'escaped') {
      rodT = -0.8; leanT = 0.08; eyeYT = 0.7; eyeST = 0.8; headT = 0.15;
    }
    if (happy) { cheerT = clamp(v.celebrate, 0, 1); antT = 2; eyeST = 1.15; }
    approach(R, 'rod', rodT, ph === 'casting' ? 14 : 5, dt);
    approach(R, 'lean', leanT, 6, dt);
    approach(R, 'eyeX', eyeXT, 6, dt); approach(R, 'eyeY', eyeYT, 6, dt);
    approach(R, 'eyeScale', eyeST, 8, dt); approach(R, 'antenna', antT, 4, dt);
    approach(R, 'bend', bendT, 8, dt); approach(R, 'cheer', cheerT, 6, dt);
    approach(R, 'headTilt', headT, 4, dt);
    approach(R, 'sit', v.mode === 'ending' ? 1 : 0, 3, dt);
    approach(R, 'cup', (v.mode === 'ending' || v.mode === 'menu') ? 1 : 0, 3, dt);
    R.bob = reduced ? 0 : Math.sin(time * 1.6) * 1.2 + (happy ? -Math.abs(Math.sin(time * 9)) * 6 * R.cheer : 0);

    // ── V-TGM targets ──
    let netT = 0, vCheer = 0, vEyeX = 0.3, vEyeY = 0, vCup = v.drinks ? 1 : 0, vSquint = 0, rodHelpT = 0;
    if (ph === 'reeling' || ph === 'phaseclear' || ph === 'bossretry') { vEyeX = 1; vEyeY = 0.4; vCup = 0; netT = v.P > 0.6 ? 1 : 0; if (v.boss && v.bossPhase === 3) { rodHelpT = 1; netT = 0; } }
    if (ph === 'landing') { netT = 1; vCup = 0; vEyeY = 0.3; }
    if (ph === 'reveal') { netT = v.boss ? 0 : 1; vCup = 0; vCheer = v.boss ? 1 : 0; }
    if (ph === 'bite' || ph === 'waiting') { vEyeX = 1; vEyeY = 0.4; }
    if (ph === 'missed' || ph === 'escaped') vSquint = 1;
    if (v.speaking === 'V-TGM' && !happy) vSquint = 0;
    if (v.mode === 'ending' || v.mode === 'menu') { vCup = 1; netT = 0; }
    if (happy && !v.boss) vCheer = 0.5;
    approach(V, 'net', netT, 5, dt); approach(V, 'cheer', vCheer, 5, dt);
    approach(V, 'eyeX', vEyeX * L.vt.face, 5, dt); approach(V, 'eyeY', vEyeY, 5, dt);
    approach(V, 'cup', vCup, 4, dt); approach(V, 'squint', vSquint, 5, dt);
    approach(V, 'sit', v.mode === 'ending' ? 1 : 0, 3, dt);
    approach(V, 'rodHelp', rodHelpT, 4, dt);
    V.bob = reduced ? 0 : Math.sin(time * 2.1 + 1) * 1.4 + (V.cheer > 0.5 && !reduced ? -Math.abs(Math.sin(time * 8)) * 4 : 0);
    V.sip = V.cup > 0.5 ? (Math.sin(time * 0.5) > 0.85 ? 1 : 0) : 0;

    // blinking
    blinkR -= dt; blinkV -= dt;
    if (blinkR < -3.5 - rnd() * 3) blinkR = 0.12;
    if (blinkV < -4 - rnd() * 4) blinkV = 0.12;

    // ── grip and rod (world) ──
    const r3 = L.r3;
    const sitShift = R.sit * 86;
    const gripLocal = [26, -124 + sitShift];
    if (R.cheer > 0.5) { gripLocal[0] = 18; gripLocal[1] = -150 + sitShift; }
    grip = { x: r3.x + gripLocal[0] * s, y: r3.y + gripLocal[1] * s };
    const rodLen = L.rH * 1.08;
    const rodA = R.rod;
    const dir = { x: Math.cos(rodA), y: Math.sin(rodA) };
    const bendA = R.bend * 0.55;
    const tipA = rodA + bendA * (fishPos && fishPos.x < grip.x ? -1 : 1);
    rodTip = { x: grip.x + Math.cos(tipA) * rodLen, y: grip.y + Math.sin(tipA) * rodLen };
    const handF = gripLocal, handB = [gripLocal[0] - dir.x * 16, gripLocal[1] - dir.y * 16];

    // R-3MI hands: rod in play, cup in menu/ending
    let rHandF = handF, rHandB = handB;
    if (v.mode !== 'play') { rHandF = [24, -140 + sitShift]; rHandB = [-6, -104 + sitShift]; }
    if (R.cheer > 0.5) { rHandB = [-14, -214]; }

    // ── V-TGM ──
    const vt = L.vt;
    const vs = s;
    const vcy = -72 + V.sit * 38;
    // F is the near arm (from the side joint at her back, drawn in front),
    // B the far arm (shoulder towards her front, drawn behind the body)
    let vHandF = [-16, vcy + 42], vHandB = [24, vcy + 40];
    if (V.cup > 0.5) { vHandF = V.sip ? [20, vcy + 10] : [4, vcy + 16]; }
    if (V.net > 0.5) { vHandF = [16, vcy + 8]; vHandB = [38, vcy + 18]; }
    if (V.cheer > 0.5) { vHandF = [-30, vcy - 44]; vHandB = [30, vcy - 46]; }
    if (V.rodHelp > 0.5) {
      // the far hand grabs the rod above R-3MI's hands, the near one follows
      const gx = grip.x + dir.x * L.rH * 0.22, gy = grip.y + dir.y * L.rH * 0.22;
      vHandB = [(gx - vt.x) / vs * vt.face, (gy - vt.y) / vs];
      vHandF = [20, vcy + 2];
    }

    // draw order: whoever is further left first (they never overlap much)
    const drawV = () => {
      ctx.save(); ctx.translate(vt.x, vt.y); ctx.scale(vs * vt.face, vs);
      const out = FPRobots.drawVTGM(ctx, { bob: V.bob, eyeX: V.eyeX * vt.face, eyeY: V.eyeY, eyeScale: 1, handF: vHandF, handB: vHandB, sit: V.sit, cup: V.cup > 0.5 && V.net < 0.5 && V.rodHelp < 0.5, blink: blinkV > 0, squint: V.squint > 0.5, glow: v.speaking === 'V-TGM' ? 1.8 : 1 }, time);
      ctx.restore();
      if (V.net > 0.05) drawNet(vt.x + out.hf[0] * vs * vt.face, vt.y + out.hf[1] * vs, V.net, v);
    };
    const drawR = () => {
      if (v.mode === 'play') drawRod(rodLen, rodA, tipA);
      ctx.save(); ctx.translate(r3.x, r3.y); ctx.scale(s, s);
      FPRobots.drawR3MI(ctx, { bob: R.bob, lean: R.lean, headTilt: R.headTilt, eyeX: R.eyeX, eyeY: R.eyeY, eyeScale: R.eyeScale, antenna: R.antenna, handF: rHandF, handB: rHandB, sit: R.sit, cup: R.cup > 0.5 && v.mode !== 'play', blink: blinkR > 0, glow: v.speaking === 'R-3MI' ? 1.8 : 1 }, time);
      ctx.restore();
    };
    if (vt.x < r3.x) { drawV(); drawR(); } else { drawR(); drawV(); }
  }

  function aimAngle(target) {
    const g = grip.x ? grip : { x: L.r3.x, y: L.r3.y - L.rH * 0.5 };
    return Math.atan2(target.y - g.y, target.x - g.x);
  }

  function drawRod(len, a, tipA) {
    const bx = grip.x - Math.cos(a) * len * 0.12, by = grip.y - Math.sin(a) * len * 0.12;
    const mx = grip.x + Math.cos(a) * len * 0.55, my = grip.y + Math.sin(a) * len * 0.55;
    ctx.strokeStyle = '#2b2620'; ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3, L.rH * 0.022);
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(grip.x, grip.y); ctx.stroke();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = Math.max(2, L.rH * 0.013);
    ctx.beginPath(); ctx.moveTo(grip.x, grip.y); ctx.quadraticCurveTo(mx, my, rodTip.x, rodTip.y); ctx.stroke();
    // reel
    ctx.fillStyle = '#9aa3a8'; ctx.beginPath(); ctx.arc(grip.x - Math.cos(a) * len * 0.05, grip.y - Math.sin(a) * len * 0.05 + 5, Math.max(3, L.rH * 0.025), 0, Math.PI * 2); ctx.fill();
    // red tip
    ctx.fillStyle = '#d23a2c'; ctx.beginPath(); ctx.arc(rodTip.x, rodTip.y, 2, 0, Math.PI * 2); ctx.fill();
  }

  function drawLine(to, tension) {
    const dx = to.x - rodTip.x, dy = to.y - rodTip.y;
    const dist = Math.hypot(dx, dy);
    const sag = (1 - clamp(tension * 1.6, 0, 1)) * dist * 0.16;
    ctx.strokeStyle = 'rgba(235,235,225,.75)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y);
    ctx.quadraticCurveTo(rodTip.x + dx * 0.5, rodTip.y + dy * 0.5 + sag, to.x, to.y); ctx.stroke();
  }

  function drawBobber(x, y, sub) {
    const r = Math.max(4, L.rH * 0.03);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 1 - sub * 0.6;
    ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#d23a2c'; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d2023'; ctx.fillRect(-0.8, -r * 2.2, 1.6, r * 1.3);
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.strokeStyle = 'rgba(230,240,240,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y + 1, r * 1.8, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
  }

  function drawFishShadow(x, y, entry, ang, big) {
    const e = entry || {};
    const scale = big ? L.rH * 0.012 : L.rH * 0.0035 * (e.cat === 'fund' ? 0.9 : Math.min(2.2, 0.8 + (e.size ? (e.size[0] + e.size[1]) / 120 : 0.5)));
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, 0.45);
    ctx.fillStyle = big ? 'rgba(3,8,10,.55)' : 'rgba(3,10,12,.45)';
    if (e.cat === 'fund') { ctx.beginPath(); ctx.ellipse(0, 0, 14 * scale, 10 * scale, 0, 0, Math.PI * 2); ctx.fill(); }
    else {
      ctx.beginPath(); ctx.ellipse(0, 0, 24 * scale, 8 * scale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-20 * scale, 0); ctx.lineTo(-34 * scale, -9 * scale + Math.sin(time * 9) * 3 * scale); ctx.lineTo(-34 * scale, 9 * scale); ctx.fill();
    }
    ctx.restore();
  }

  function drawNet(hx, hy, a, v) {
    const tx = L.landing.x, ty = L.landing.y - L.rH * 0.05;
    const x = lerp(hx + 10, tx, a), y = lerp(hy + 10, ty, a);
    ctx.strokeStyle = '#3a3026'; ctx.lineWidth = Math.max(2, L.rH * 0.014);
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x, y); ctx.stroke();
    const r = L.rH * 0.11;
    ctx.strokeStyle = '#8a8f92'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,200,190,.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + r * 1.4, x + r, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.2); ctx.lineTo(x, y + r * 0.9); ctx.lineTo(x + r * 0.5, y + r * 0.2); ctx.stroke();
  }

  function drawCatch(P, v, dt) {
    if (v.mode !== 'play') { castFrom = null; fishPos = null; return; }
    const ph = v.phase;
    const target = v.target || L.zones[v.zone || 'schilf'];
    const entry = v.entryId && FPModel.BY_ID[v.entryId];

    if (ph === 'casting') {
      const u = v.castT || 0;
      if (u < 0.55) { castFrom = null; return; }
      const k = ease((u - 0.55) / 0.45);
      if (!castFrom) castFrom = { x: rodTip.x, y: rodTip.y };
      const arc = Math.max(40, Math.hypot(target.x - castFrom.x, target.y - castFrom.y) * 0.4);
      const x = lerp(castFrom.x, target.x, k), y = lerp(castFrom.y, target.y, k) - arc * 4 * k * (1 - k);
      bobberPos = { x, y };
      drawLine(bobberPos, 0.6);
      drawBobber(x, y, 0);
      return;
    }
    castFrom = null;
    if (ph === 'waiting' || ph === 'bite') {
      let dip = 0;
      if (v.nibbleT > 0) dip = Math.sin(clamp(v.nibbleT, 0, 1) * Math.PI) * 4;
      if (ph === 'bite') dip = 6 + Math.abs(Math.sin(time * 11)) * 5;
      const y = target.y + (reduced ? 0 : Math.sin(time * 2.2) * 1.4) + dip;
      bobberPos = { x: target.x, y };
      // a shadow approaching underneath during the wait
      if (ph === 'waiting' && v.waitT > 0.35 && !v.boss) {
        const k = clamp((v.waitT - 0.35) / 0.65, 0, 1);
        drawFishShadow(lerp(target.x - L.rH * 0.5, target.x - 6, k), target.y + 10, entry, 0, false);
      }
      if (ph === 'bite' && !reduced && rnd() < dt * 3) ripple(target.x, target.y + 2, 0.5);
      drawLine(bobberPos, 0.15);
      drawBobber(bobberPos.x, bobberPos.y, ph === 'bite' ? 0.5 : 0);
      return;
    }
    if (ph === 'reeling' || ph === 'phaseclear' || ph === 'bossretry') {
      const prog = v.boss ? v.totalP : v.P;
      const k = ease(prog * 0.95);
      const dest = L.landing;
      const wob = Math.sin(time * 3.1) * L.band * 0.03 * (0.4 + (v.T || 0));
      const sx = v.surging ? Math.sin(time * 14) * 6 : 0;
      const start = v.boss ? L.boss : target;
      const x = lerp(start.x, dest.x, k) + wob + sx;
      const y = lerp(start.y, dest.y, k) + (v.surging ? 4 : 0);
      const ang = Math.atan2(start.y - dest.y, start.x - dest.x);
      fishPos = { x, y };
      if (v.boss) drawBossShadow(P, 0.95, { x, y, surging: v.surging, tail: start.x < dest.x ? -1 : 1 });
      else drawFishShadow(x, y + 6, entry, ang, false);
      if (v.surging && !reduced && rnd() < dt * 8) splash(x + (rnd() - 0.5) * 20, y, v.boss ? 1.4 : 0.7);
      if (!reduced && rnd() < dt * 1.2) ripple(x, y, 0.3);
      if (v.boss && v.bossPhase === 3 && v.P > 0.4) {
        // the head breaks the surface
        const img = image('riesenwels');
        const wv = L.rH * 1.4 * (0.6 + v.P * 0.4);
        if (img && img.complete) {
          ctx.save(); ctx.beginPath(); ctx.rect(x - wv, y - wv, wv * 2, wv + 4); ctx.clip();
          ctx.drawImage(img, x - wv * 0.2, y - wv * 0.18 * v.P, wv, wv * 0.6); ctx.restore();
        }
      }
      drawLine({ x, y }, v.T || 0);
      return;
    }
    if (ph === 'landing' || ph === 'reveal') {
      const k = ph === 'landing' ? ease(v.landT || 0) : 1;
      const img = entry && image(entry.id);
      const big = entry && entry.cat === 'anomalie';
      const w = big ? Math.min(W * 0.8, L.rH * 2.4) : L.rH * (entry && entry.cat === 'fund' ? 0.42 : 0.55);
      const x = L.landing.x, y = lerp(L.landing.y + 10, L.landing.y - L.rH * (big ? 0.7 : 0.45), k);
      if (img && img.complete) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(time * 3) * 0.05 * (reduced ? 0.2 : 1));
        ctx.drawImage(img, -w / 2, -w * 0.3, w, w * 0.6);
        ctx.restore();
      }
      if (ph === 'landing' && !reduced && rnd() < dt * 10) drops.push({ x: x + (rnd() - 0.5) * w * 0.5, y: y + w * 0.2, vx: 0, vy: 30, life: 0.6, y0: L.landing.y + 12 });
      if (!big) drawLine({ x, y: y - w * 0.1 }, 0.9);
      return;
    }
    if (ph === 'release') {
      const k = clamp(v.releaseT || 0, 0, 1);
      const img = entry && image(entry.id);
      const big = entry && entry.cat === 'anomalie';
      const w = big ? Math.min(W * 0.8, L.rH * 2.4) : L.rH * (entry && entry.cat === 'fund' ? 0.42 : 0.55);
      let x, y, alpha = 1;
      const from = { x: L.landing.x, y: L.landing.y - L.rH * (big ? 0.7 : 0.45) };
      if (entry && entry.cat === 'fund') {
        const to = L.crateTop || { x: L.vt.x, y: L.deckY - 20 };
        x = lerp(from.x, to.x, k); y = lerp(from.y, to.y, k) - Math.sin(k * Math.PI) * L.rH * 0.4;
        alpha = 1 - smooth(0.8, 1, k);
      } else {
        x = from.x + (big ? k * W * 0.1 : 0); y = lerp(from.y, L.landing.y + 20, ease(k));
        alpha = 1 - smooth(0.55, 0.9, k);
      }
      if (img && img.complete && alpha > 0) {
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
        const sc = entry && entry.cat === 'fund' ? lerp(1, 0.5, k) : 1;
        ctx.drawImage(img, -w / 2 * sc, -w * 0.3 * sc, w * sc, w * 0.6 * sc); ctx.restore();
      }
      if (entry && entry.cat !== 'fund' && k > 0.5) drawFishShadow(lerp(L.landing.x, L.landing.x + (big ? W * 0.3 : L.rH), (k - 0.5) * 2), L.landing.y + 14, big ? null : entry, 0, big);
    }
  }

  function setLight(v) { lightTarget = clamp(v, 0, 1); }
  function snapLight(v) { light = lightTarget = clamp(v, 0, 1); farKey = ''; }
  function bobber() { return bobberPos; }
  function fish() { return fishPos; }
  function tip() { return rodTip; }

  return { init, resize, setInsets, setReduced, frame, anchors, ripple, splash, setLight, snapLight, bobber, fish, tip, image };
})();

if (typeof window !== 'undefined') window.FPScene = FPScene;
