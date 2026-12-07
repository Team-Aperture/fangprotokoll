/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — R-3MI UND V-TGM
 * Team_Aperture
 *
 * The two units, drawn on the scene canvas in poses, following the
 * designs established in KA-II (assets/portraits there; read, not
 * copied): R-3MI tall and slender, egg-shaped off-white head with one
 * green eye, antenna, black limbs, a green tank on his back. V-TGM a
 * smaller off-white sphere with one large red eye, stubby black limbs
 * with red accents and a red tank on her back.
 *
 * Coordinates: origin at the feet, y up is negative, R-3MI ≈ 214
 * units tall, V-TGM ≈ 118. The caller translates/scales/flips.
 * Every pose value is a number the scene eases towards, so changes
 * read as movement rather than jumps.
 * ═══════════════════════════════════════════════════════════════
 */

const FPRobots = (() => {
  'use strict';

  const SHELL = '#ddd7c8', SHELL_SH = '#a8a190', SHELL_HI = '#f6f2e8';
  const LIMB = '#1d2023', LIMB_HI = '#3b4147', JOINT = '#2b3035';
  const GREEN = '#2ecf62', RED = '#e3412f';

  function ik(sx, sy, tx, ty, a, b, bendSign) {
    let dx = tx - sx, dy = ty - sy;
    let d = Math.hypot(dx, dy) || 0.001;
    const maxD = a + b - 0.5;
    if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
    const cosA = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
    const ang = Math.atan2(dy, dx) + bendSign * Math.acos(cosA);
    return { ex: sx + Math.cos(ang) * a, ey: sy + Math.sin(ang) * a, hx: sx + dx, hy: sy + dy };
  }

  function limb(ctx, pts, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  }
  function dot(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function glowEye(ctx, x, y, r, color, scaleY, glow) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, scaleY);
    ctx.shadowColor = color; ctx.shadowBlur = glow;
    dot(ctx, 0, 0, r, color);
    ctx.shadowBlur = 0;
    dot(ctx, 0, 0, r * 0.45, '#fffbe8');
    ctx.restore();
  }

  /* ═══ R-3MI ═════════════════════════════════════════════════════
     pose: { bob, lean, headTilt, eyeX, eyeY, eyeScale, antenna,
             handF:[x,y], handB:[x,y], sit, glow, cup }
     Returns world-local hand positions for the scene. */
  function drawR3MI(ctx, p, t) {
    const sit = p.sit || 0;
    const bob = p.bob || 0;
    const hipY = -98 + bob + sit * 86;
    const hipX = sit * 6;

    // ── legs (back leg first) ──
    const legs = [
      { off: -7, col: '#15181a', plate: SHELL_SH },
      { off: 6, col: LIMB, plate: SHELL },
    ];
    legs.forEach((L, i) => {
      const hx = hipX + L.off * 0.6, hy = hipY;
      let kx, ky, fx, fy;
      if (sit > 0.5) { kx = hx + 38; ky = hy + 2 + i * 2; fx = kx + 4 + Math.sin(t * 1.3 + i) * 3; fy = ky + 46; }
      else { kx = hx + 4 + L.off * 0.2; ky = hy + 46; fx = L.off * 0.9; fy = -6; }
      limb(ctx, [hx, hy, kx, ky, fx, fy], 9, L.col);
      // thigh plate
      ctx.save(); ctx.translate((hx + kx) / 2, (hy + ky) / 2); ctx.rotate(Math.atan2(ky - hy, kx - hx) - Math.PI / 2);
      ctx.fillStyle = L.plate; roundRect(ctx, -7, -16, 14, 30, 6); ctx.fill(); ctx.restore();
      dot(ctx, kx, ky, 6.5, JOINT); dot(ctx, kx, ky, 3, i ? GREEN : '#1a5e33');
      // boot
      ctx.fillStyle = L.col; roundRect(ctx, fx - 9, fy - 4, 22, 9, 4); ctx.fill();
    });

    // ── torso, rotated by lean around the hip ──
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(p.lean || 0);

    // back tank with hoses
    ctx.save();
    ctx.globalAlpha = 0.92;
    const tg = ctx.createLinearGradient(-36, 0, -18, 0);
    tg.addColorStop(0, '#1b6a37'); tg.addColorStop(0.5, '#4ee886'); tg.addColorStop(1, '#1b6a37');
    ctx.fillStyle = tg; roundRect(ctx, -36, -72, 16, 40, 5); ctx.fill();
    ctx.fillStyle = 'rgba(220,255,230,.5)'; ctx.fillRect(-32, -64 + Math.sin(t * 2) * 2, 2, 24);
    ctx.restore();
    ctx.fillStyle = LIMB; roundRect(ctx, -38, -76, 20, 6, 2); ctx.fill(); roundRect(ctx, -38, -34, 20, 6, 2); ctx.fill();
    ctx.strokeStyle = '#1f7a40'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -76); ctx.bezierCurveTo(-36, -100, -20, -108, -8, -98); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, -32); ctx.bezierCurveTo(-40, -20, -20, 4, -8, -8); ctx.stroke();

    // pelvis + abdomen
    ctx.fillStyle = LIMB; roundRect(ctx, -14, -12, 28, 16, 6); ctx.fill();
    ctx.fillStyle = '#25292d'; roundRect(ctx, -9, -34, 18, 24, 5); ctx.fill();
    ctx.fillStyle = '#2d3c4a'; for (let i = 0; i < 3; i++) { ctx.fillRect(-6, -30 + i * 6, 12, 3); }
    // chest plate
    const cg = ctx.createLinearGradient(-20, -64, 22, -40);
    cg.addColorStop(0, SHELL_HI); cg.addColorStop(0.6, SHELL); cg.addColorStop(1, SHELL_SH);
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(-18, -66); ctx.quadraticCurveTo(0, -72, 20, -66); ctx.lineTo(14, -34); ctx.quadraticCurveTo(0, -30, -12, -34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,55,45,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(2, -70); ctx.lineTo(1, -33); ctx.stroke();
    // chest light
    ctx.save(); ctx.shadowColor = GREEN; ctx.shadowBlur = 8 * (p.glow || 1);
    ctx.fillStyle = GREEN; roundRect(ctx, 6, -52, 5, 9, 1.5); ctx.fill(); ctx.restore();

    // neck
    ctx.fillStyle = LIMB; roundRect(ctx, -3, -82, 8, 14, 3); ctx.fill();

    // head
    ctx.save();
    ctx.translate(3, -96);
    ctx.rotate(p.headTilt || 0);
    // antenna
    const aw = Math.sin(t * 9) * (p.antenna || 0) * 0.25;
    ctx.save(); ctx.translate(-6, -20); ctx.rotate(-0.25 + aw);
    ctx.strokeStyle = LIMB; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20); ctx.stroke();
    ctx.save(); ctx.shadowColor = GREEN; ctx.shadowBlur = 6; dot(ctx, 0, -22, 3.2, GREEN); ctx.restore();
    ctx.restore();
    // egg
    const hg = ctx.createRadialGradient(-6, -10, 4, 0, 0, 28);
    hg.addColorStop(0, SHELL_HI); hg.addColorStop(0.65, SHELL); hg.addColorStop(1, SHELL_SH);
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 24, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,36,30,.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 24, 0.12, -1.2, 1.4); ctx.stroke();
    ctx.fillStyle = 'rgba(30,30,30,.55)'; ctx.beginPath(); ctx.ellipse(-12, 4, 4, 9, 0.1, 0, Math.PI * 2); ctx.fill();
    // eye
    const ex = 9 + (p.eyeX || 0) * 2.5, ey = -1 + (p.eyeY || 0) * 2.5;
    dot(ctx, 9, -1, 10.5, '#20262a');
    dot(ctx, 9, -1, 8.6, '#0d1a12');
    glowEye(ctx, ex, ey, 6.2 * (p.eyeScale || 1), GREEN, p.blink ? 0.12 : 1, 12 * (p.glow || 1));
    ctx.restore();

    ctx.restore(); // torso frame

    // ── arms (computed in unrotated local space) ──
    const rot = (x, y) => {
      const c = Math.cos(p.lean || 0), s = Math.sin(p.lean || 0);
      return [hipX + x * c - y * s, hipY + x * s + y * c];
    };
    const sB = rot(-8, -62), sF = rot(12, -62);
    const hb = p.handB || [14, -112], hf = p.handF || [30, -124];
    const aB = ik(sB[0], sB[1], hb[0], hb[1], 34, 32, 1);
    const aF = ik(sF[0], sF[1], hf[0], hf[1], 34, 32, 1);
    // back arm behind the chest is drawn before? It is drawn after for the grip to read clearly.
    limb(ctx, [sB[0], sB[1], aB.ex, aB.ey, aB.hx, aB.hy], 7, '#15181a');
    dot(ctx, aB.ex, aB.ey, 5, JOINT);
    dot(ctx, aB.hx, aB.hy, 5.2, '#15181a');
    limb(ctx, [sF[0], sF[1], aF.ex, aF.ey, aF.hx, aF.hy], 7.5, LIMB);
    dot(ctx, sF[0], sF[1], 7, JOINT); dot(ctx, sF[0], sF[1], 3, GREEN);
    dot(ctx, aF.ex, aF.ey, 5, JOINT);
    dot(ctx, aF.hx, aF.hy, 5.6, LIMB);

    if (p.cup) drawCup(ctx, aF.hx + 2, aF.hy - 4, '#3f6b3a', t, true);

    return { hf: [aF.hx, aF.hy], hb: [aB.hx, aB.hy], head: [3, hipY - 96 + 98 - 98] };
  }

  /* ═══ V-TGM ═════════════════════════════════════════════════════ */
  function drawVTGM(ctx, p, t) {
    const sit = p.sit || 0;
    const bob = p.bob || 0;
    const cy = -72 + bob + sit * 38;

    // legs
    [[-11, '#15181a'], [10, LIMB]].forEach(([off, col], i) => {
      const hx = off, hy = cy + 26;
      let kx, ky, fx, fy;
      if (sit > 0.5) { kx = hx + 22; ky = hy + 6; fx = kx + 2 + Math.sin(t * 1.1 + i * 2) * 3; fy = ky + 26; }
      else { kx = hx + 2; ky = hy + 18; fx = off * 1.1; fy = -5; }
      limb(ctx, [hx, hy, kx, ky, fx, fy], 11, col);
      // red ring segments
      ctx.strokeStyle = '#a32c22'; ctx.lineWidth = 2.2;
      for (let k = 1; k <= 2; k++) { const u = k / 3; const x = hx + (kx - hx) * u, y = hy + (ky - hy) * u; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.stroke(); }
      dot(ctx, kx, ky, 6.5, JOINT); dot(ctx, kx, ky, 2.6, RED);
      ctx.fillStyle = col; roundRect(ctx, fx - 10, fy - 5, 22, 10, 4); ctx.fill();
    });

    // far arm (behind the body): its shoulder sits towards the front of
    // the sphere; the near arm hangs from the red side joint at the back,
    // as a sphere seen three-quarter from the side would show them
    const sB = [20, cy + 8], sF = [-22, cy + 4];
    const hb = p.handB || [24, cy + 40], hf = p.handF || [-16, cy + 42];
    const aB = ik(sB[0], sB[1], hb[0], hb[1], 22, 22, 1);
    limb(ctx, [sB[0], sB[1], aB.ex, aB.ey, aB.hx, aB.hy], 8, '#15181a');
    dot(ctx, aB.hx, aB.hy, 6, '#15181a');

    // tank + hose
    ctx.save(); ctx.globalAlpha = 0.95;
    const tg = ctx.createLinearGradient(-52, 0, -34, 0);
    tg.addColorStop(0, '#6e1a12'); tg.addColorStop(0.5, '#ff6a52'); tg.addColorStop(1, '#6e1a12');
    ctx.fillStyle = tg; roundRect(ctx, -52, cy - 20, 16, 34, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,210,.45)'; ctx.fillRect(-48, cy - 14 + Math.sin(t * 1.7) * 2, 2, 22);
    ctx.restore();
    ctx.fillStyle = LIMB; roundRect(ctx, -54, cy - 24, 20, 6, 2); ctx.fill(); roundRect(ctx, -54, cy + 12, 20, 6, 2); ctx.fill();
    ctx.strokeStyle = '#7a1f17'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, cy - 24); ctx.bezierCurveTo(-44, cy - 50, -14, cy - 52, -6, cy - 33); ctx.stroke();

    // body sphere
    const r = 33;
    const bg = ctx.createRadialGradient(-10, cy - 14, 6, 0, cy, r + 4);
    bg.addColorStop(0, SHELL_HI); bg.addColorStop(0.6, SHELL); bg.addColorStop(1, SHELL_SH);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,36,30,.32)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, cy, r, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r + 4, cy + 6); ctx.quadraticCurveTo(0, cy + 14, r - 4, cy + 6); ctx.stroke();
    // top slit light
    ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 6; ctx.fillStyle = RED; roundRect(ctx, -2, cy - 31, 12, 4, 2); ctx.fill(); ctx.restore();
    // eye socket + eye
    const ex0 = 13, ey0 = cy - 2;
    dot(ctx, ex0, ey0, 16, '#25292d');
    ctx.strokeStyle = '#8e231c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(ex0, ey0, 13.5, 0, Math.PI * 2); ctx.stroke();
    dot(ctx, ex0, ey0, 12, '#140808');
    glowEye(ctx, ex0 + (p.eyeX || 0) * 3, ey0 + (p.eyeY || 0) * 3, 7 * (p.eyeScale || 1), RED, p.blink ? 0.12 : (p.squint ? 0.55 : 1), 14 * (p.glow || 1));

    // near arm, from the side joint
    const aF = ik(sF[0], sF[1], hf[0], hf[1], 22, 22, 1);
    limb(ctx, [sF[0], sF[1], aF.ex, aF.ey, aF.hx, aF.hy], 8.5, LIMB);
    dot(ctx, sF[0], sF[1], 7, JOINT); dot(ctx, sF[0], sF[1], 2.8, RED);
    dot(ctx, aF.ex, aF.ey, 5, JOINT);
    dot(ctx, aF.hx, aF.hy, 6.4, LIMB);

    if (p.cup) drawCup(ctx, aF.hx + 2, aF.hy - 5, '#1a1310', t, false);
    return { hf: [aF.hx, aF.hy], hb: [aB.hx, aB.hy] };
  }

  function drawCup(ctx, x, y, color, t, tea) {
    ctx.fillStyle = tea ? '#e9e4d4' : '#16110e';
    ctx.beginPath(); ctx.moveTo(x - 6, y - 8); ctx.lineTo(x + 6, y - 8); ctx.lineTo(x + 5, y + 4); ctx.lineTo(x - 5, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tea ? '#8a6a2c' : '#4a2a14'; ctx.fillRect(x - 5, y - 8, 10, 2);
    if (!tea) { ctx.strokeStyle = '#c0322c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 6, y - 8); ctx.lineTo(x + 6, y - 8); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.6 + i * 0.5) % 1;
      ctx.globalAlpha = (1 - ph) * 0.6;
      ctx.beginPath(); ctx.moveTo(x - 2 + i * 4, y - 10 - ph * 14);
      ctx.quadraticCurveTo(x + 2 + i * 4, y - 14 - ph * 14, x - 1 + i * 4, y - 18 - ph * 14); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  /* ═══ PORTRAITS for the dialogue strip (SVG) ═══════════════════ */
  const PORTRAIT = {
    'R-3MI': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" fill="#0d1a14"/>
      <line x1="26" y1="14" x2="22" y2="3" stroke="#1d2023" stroke-width="2.4"/><circle cx="22" cy="3" r="3" fill="${GREEN}"/>
      <ellipse cx="32" cy="34" rx="19" ry="23" fill="${SHELL}" transform="rotate(7 32 34)"/>
      <ellipse cx="18" cy="38" rx="3.5" ry="8" fill="rgba(30,30,30,.5)"/>
      <circle cx="39" cy="33" r="10" fill="#20262a"/><circle cx="39" cy="33" r="6.4" fill="${GREEN}" class="pe"/><circle cx="39" cy="33" r="2.6" fill="#fffbe8"/>
      <path d="M26 56 h14 v8 h-14z" fill="#1d2023"/></svg>`,
    'V-TGM': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" fill="#1a0e0d"/>
      <rect x="3" y="16" width="10" height="24" rx="3" fill="#b8392c" opacity=".85"/>
      <path d="M8 16 Q8 4 24 8" stroke="#7a1f17" stroke-width="4" fill="none"/>
      <circle cx="34" cy="36" r="24" fill="${SHELL}"/>
      <rect x="30" y="13" width="10" height="3.5" rx="1.7" fill="${RED}"/>
      <circle cx="40" cy="37" r="12" fill="#25292d"/><circle cx="40" cy="37" r="9" fill="#140808"/>
      <circle cx="40" cy="37" r="5.4" fill="${RED}" class="pe"/><circle cx="40" cy="37" r="2.2" fill="#fffbe8"/></svg>`,
    'SYSTEM': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" fill="#08121c"/>
      <rect x="10" y="10" width="44" height="44" rx="6" fill="none" stroke="#4a9ce0" stroke-width="2"/>
      <rect x="17" y="22" width="30" height="3" rx="1.5" fill="#4a9ce0" opacity=".8"/>
      <rect x="17" y="31" width="22" height="3" rx="1.5" fill="#4a9ce0" opacity=".6"/>
      <rect x="17" y="40" width="26" height="3" rx="1.5" fill="#4a9ce0" opacity=".7"/></svg>`,
  };

  return { drawR3MI, drawVTGM, drawCup, roundRect, PORTRAIT, colors: { GREEN, RED, SHELL } };
})();

if (typeof window !== 'undefined') window.FPRobots = FPRobots;
