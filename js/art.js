/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — FANGBILDER
 * Team_Aperture
 *
 * Every entry in the Fangregister is drawn here as a small inline SVG,
 * original to this project. One silhouette per entry, deliberately
 * different from each other, so that the unknown-entry silhouettes in
 * the register are already recognisable as "a long one", "a round
 * one", "something with a label".
 *
 * Gradient ids carry the entry id as a prefix: several of these can
 * sit in one document at once (register grid + reveal card).
 * ═══════════════════════════════════════════════════════════════
 */

const FPArt = (() => {
  'use strict';

  const OUT = '#18201f';

  const ART = {
    rotauge: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="rotauge-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4f6c78"/><stop offset=".45" stop-color="#bfd0d3"/><stop offset="1" stop-color="#eef2ea"/></linearGradient></defs>
  <path d="M148 58 L182 34 L173 60 L182 86 Z" fill="#b5584b" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M86 33 L103 16 L119 35 Z" fill="#a9564a" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M92 85 L101 100 L112 86 Z" fill="#c2604f" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M28 60 C52 27 124 25 152 58 C124 93 54 93 28 60 Z" fill="url(#rotauge-g)" stroke="${OUT}" stroke-width="2.8"/>
  <path d="M62 44 Q71 60 62 77" fill="none" stroke="#3a4b52" stroke-width="2"/>
  <g fill="none" stroke="#8fa3a8" stroke-width="1.4" opacity=".7">
    <path d="M80 52 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0"/><path d="M80 63 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0"/></g>
  <path d="M66 70 L57 85 L77 75 Z" fill="#c2604f" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
  <circle cx="46" cy="55" r="8.5" fill="#cf2e26" stroke="${OUT}" stroke-width="2"/>
  <circle cx="46" cy="55" r="3.6" fill="#111"/><circle cx="44.4" cy="53.4" r="1.4" fill="#fff"/>
  <path d="M29 61 L37 62" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
</svg>`,

    flussbarsch: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="flussbarsch-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4f6a2e"/><stop offset=".5" stop-color="#a7b357"/><stop offset="1" stop-color="#e8e3b8"/></linearGradient></defs>
  <path d="M150 62 L183 40 L176 64 L183 88 Z" fill="#c8662e" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M62 38 L66 14 L74 32 L80 10 L86 31 L93 11 L98 32 L105 15 L110 36 Z" fill="#6b7a3a" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="102" cy="27" r="4" fill="#1a1a14"/>
  <path d="M114 38 Q128 22 140 44 Z" fill="#7b8a45" stroke="${OUT}" stroke-width="2.2"/>
  <path d="M96 90 L104 107 L116 91 Z" fill="#e0602a" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M30 64 C40 30 120 22 154 62 C128 98 52 100 30 64 Z" fill="url(#flussbarsch-g)" stroke="${OUT}" stroke-width="2.8"/>
  <g fill="#2f3d1b" opacity=".72">
    <path d="M70 36 Q74 62 68 92 L76 93 Q82 62 78 34 Z"/><path d="M90 31 Q95 62 89 95 L97 95 Q103 62 98 30 Z"/>
    <path d="M110 33 Q115 62 109 93 L117 91 Q123 62 118 36 Z"/><path d="M129 40 Q133 62 128 86 L135 83 Q139 62 136 45 Z"/></g>
  <path d="M60 72 L50 88 L72 78 Z" fill="#e0602a" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M56 46 Q64 64 56 82" fill="none" stroke="#2f3d1b" stroke-width="2"/>
  <circle cx="44" cy="56" r="7.5" fill="#e6c34a" stroke="${OUT}" stroke-width="2"/>
  <circle cx="44" cy="56" r="3.4" fill="#111"/><circle cx="42.6" cy="54.6" r="1.2" fill="#fff"/>
  <path d="M30 66 L39 66" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
</svg>`,

    karpfen: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="karpfen-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6b4a1f"/><stop offset=".5" stop-color="#c49a45"/><stop offset="1" stop-color="#ecd9a0"/></linearGradient></defs>
  <path d="M152 60 L186 30 L178 60 L186 92 Z" fill="#8a5a28" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M70 26 L82 12 L140 30 L132 38 Z" fill="#7a5226" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M104 94 L112 110 L124 94 Z" fill="#8a5a28" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M24 64 C34 18 132 14 156 60 C132 106 40 108 24 64 Z" fill="url(#karpfen-g)" stroke="${OUT}" stroke-width="2.8"/>
  <g fill="none" stroke="#7a5226" stroke-width="1.6" opacity=".75">
    <path d="M72 38 a8 8 0 0 0 0 14 M88 34 a8 8 0 0 0 0 14 M104 34 a8 8 0 0 0 0 14 M120 38 a8 8 0 0 0 0 14 M136 46 a7 7 0 0 0 0 12"/>
    <path d="M72 54 a8 8 0 0 0 0 14 M88 52 a8 8 0 0 0 0 14 M104 52 a8 8 0 0 0 0 14 M120 54 a8 8 0 0 0 0 14 M136 58 a7 7 0 0 0 0 12"/>
    <path d="M80 70 a8 8 0 0 0 0 14 M96 70 a8 8 0 0 0 0 14 M112 70 a8 8 0 0 0 0 14 M128 70 a7 7 0 0 0 0 12"/></g>
  <path d="M54 44 Q63 64 54 86" fill="none" stroke="#5a3a18" stroke-width="2.2"/>
  <path d="M60 76 L50 92 L72 82 Z" fill="#8a5a28" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M26 70 Q18 78 14 88 M28 72 Q24 80 24 90" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
  <circle cx="42" cy="54" r="6.5" fill="#d8b85a" stroke="${OUT}" stroke-width="2"/>
  <circle cx="42" cy="54" r="3" fill="#111"/><circle cx="40.8" cy="52.8" r="1.1" fill="#fff"/>
  <path d="M25 66 Q30 70 35 67" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
</svg>`,

    schleie: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="schleie-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2f3f1c"/><stop offset=".55" stop-color="#6f8034"/><stop offset="1" stop-color="#c2b56a"/></linearGradient>
    <radialGradient id="schleie-s" cx=".4" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <path d="M148 60 Q170 34 186 38 Q178 60 186 84 Q170 88 148 62 Z" fill="#4a5a24" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M88 32 Q102 12 118 33 Z" fill="#4a5a24" stroke="${OUT}" stroke-width="2.4"/>
  <path d="M98 88 Q108 108 120 88 Z" fill="#4a5a24" stroke="${OUT}" stroke-width="2.4"/>
  <path d="M28 62 C46 30 126 28 152 60 C126 92 48 94 28 62 Z" fill="url(#schleie-g)" stroke="${OUT}" stroke-width="2.8"/>
  <path d="M28 62 C46 30 126 28 152 60 C126 92 48 94 28 62 Z" fill="url(#schleie-s)"/>
  <path d="M66 74 Q56 92 70 90 Q78 84 74 74 Z" fill="#4a5a24" stroke="${OUT}" stroke-width="2"/>
  <path d="M60 46 Q68 62 60 78" fill="none" stroke="#2a3412" stroke-width="2"/>
  <circle cx="45" cy="57" r="6" fill="#d9682e" stroke="${OUT}" stroke-width="2"/>
  <circle cx="45" cy="57" r="2.6" fill="#111"/><circle cx="44" cy="56" r="1" fill="#fff"/>
  <path d="M29 64 Q34 67 38 65 M31 66 Q27 72 26 76" fill="none" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>
</svg>`,

    stichling: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="stichling-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4c6352"/><stop offset=".55" stop-color="#a9bba2"/><stop offset="1" stop-color="#e6ece0"/></linearGradient></defs>
  <g transform="translate(46 26) scale(.56)">
    <path d="M150 60 L182 40 L176 62 L182 84 Z" fill="#7e9a84" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M70 34 L76 6 L82 34 Z M92 32 L98 2 L104 32 Z M118 36 L123 16 L128 38 Z" fill="#d8dccd" stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M26 62 C46 30 124 30 152 60 C124 92 46 94 26 62 Z" fill="url(#stichling-g)" stroke="${OUT}" stroke-width="3.8"/>
    <path d="M30 64 C40 76 58 84 76 84 L76 66 Z" fill="#d8402f" opacity=".85"/>
    <path d="M60 78 L70 104 L76 80 Z" fill="#d8dccd" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="44" cy="54" r="9" fill="#c9d8e0" stroke="${OUT}" stroke-width="3"/>
    <circle cx="44" cy="54" r="4.5" fill="#111"/><circle cx="42" cy="52" r="1.6" fill="#fff"/>
  </g>
  <g font-family="monospace" font-size="9" fill="#6c7a72"><path d="M44 104 H156" stroke="#6c7a72" stroke-width="1.2"/><path d="M44 100 V108 M156 100 V108" stroke="#6c7a72" stroke-width="1.2"/></g>
</svg>`,

    hecht: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="hecht-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2c4a26"/><stop offset=".55" stop-color="#6f8f45"/><stop offset="1" stop-color="#e2e3b6"/></linearGradient></defs>
  <path d="M166 60 L194 42 L188 61 L194 80 Z" fill="#5c6d2f" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M138 50 L150 38 L162 52 Z" fill="#5c6d2f" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M138 70 L150 84 L160 70 Z" fill="#5c6d2f" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M8 62 L30 54 C60 44 130 46 168 58 C130 74 60 78 30 70 Z" fill="url(#hecht-g)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
  <g fill="#e9e3a6" opacity=".8">
    <ellipse cx="70" cy="56" rx="3" ry="2"/><ellipse cx="84" cy="53" rx="3" ry="2"/><ellipse cx="98" cy="54" rx="3" ry="2"/><ellipse cx="112" cy="55" rx="3" ry="2"/><ellipse cx="126" cy="56" rx="3" ry="2"/>
    <ellipse cx="76" cy="62" rx="3" ry="2"/><ellipse cx="90" cy="61" rx="3" ry="2"/><ellipse cx="104" cy="61" rx="3" ry="2"/><ellipse cx="118" cy="61" rx="3" ry="2"/><ellipse cx="140" cy="60" rx="3" ry="2"/></g>
  <path d="M10 63 L30 63" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M48 52 Q54 62 48 72" fill="none" stroke="#2c4a26" stroke-width="2"/>
  <path d="M60 68 L54 80 L70 72 Z" fill="#5c6d2f" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>
  <circle cx="36" cy="57" r="4.6" fill="#e4c64e" stroke="${OUT}" stroke-width="1.8"/>
  <circle cx="36" cy="57" r="2.1" fill="#111"/><circle cx="35.2" cy="56.2" r=".8" fill="#fff"/>
</svg>`,

    aal: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="aal-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a3420"/><stop offset=".6" stop-color="#6e6438"/><stop offset="1" stop-color="#d6cf9c"/></linearGradient></defs>
  <path d="M20 58 C40 40 58 42 72 56 C88 72 104 76 120 60 C136 44 154 42 168 54 C176 60 184 64 190 62
           C186 72 176 74 168 70 C154 60 140 62 126 74 C108 90 86 88 70 72 C58 60 42 58 28 68 Z"
        fill="url(#aal-g)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M60 50 C80 64 100 72 118 56 C134 42 156 38 176 54" fill="none" stroke="#2a2614" stroke-width="2" opacity=".6"/>
  <path d="M36 60 L42 54 L44 62 Z" fill="#6e6438" stroke="${OUT}" stroke-width="1.6"/>
  <circle cx="27" cy="58" r="3.4" fill="#d9d2a0" stroke="${OUT}" stroke-width="1.6"/>
  <circle cx="27" cy="58" r="1.6" fill="#111"/>
  <path d="M20 60 Q23 62 26 62" fill="none" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/>
</svg>`,

    goldfisch: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="goldfisch-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e0661c"/><stop offset=".6" stop-color="#f5a03a"/><stop offset="1" stop-color="#ffe0a8"/></linearGradient></defs>
  <path d="M120 58 C140 30 168 18 188 26 C170 40 166 50 176 60 C166 70 170 82 188 96 C168 102 140 88 120 64 Z"
        fill="#f6b25a" fill-opacity=".85" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M132 50 C150 44 164 38 178 34 M132 62 C150 62 160 64 176 62 M132 70 C148 78 160 84 176 90" fill="none" stroke="#c96a1c" stroke-width="1.4" opacity=".7"/>
  <path d="M70 30 Q88 8 104 30 Z" fill="#f08a2c" stroke="${OUT}" stroke-width="2.3"/>
  <path d="M44 61 C50 30 110 26 128 60 C110 94 50 92 44 61 Z" fill="url(#goldfisch-g)" stroke="${OUT}" stroke-width="2.8"/>
  <path d="M84 40 Q96 46 92 60 Q84 56 80 46 Z" fill="#fff4e0" opacity=".85"/>
  <path d="M72 74 Q66 92 82 86 Z" fill="#f08a2c" stroke="${OUT}" stroke-width="2"/>
  <circle cx="60" cy="55" r="7.5" fill="#fff" stroke="${OUT}" stroke-width="2"/>
  <circle cx="61" cy="55" r="4" fill="#111"/><circle cx="59.6" cy="53.4" r="1.4" fill="#fff"/>
  <path d="M45 64 Q49 67 53 64" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
</svg>`,

    schraube: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="schraube-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#a8642e"/><stop offset=".5" stop-color="#7a4520"/><stop offset="1" stop-color="#4a2a14"/></linearGradient></defs>
  <g transform="rotate(-24 100 60)">
    <rect x="34" y="50" width="96" height="20" rx="3" fill="url(#schraube-g)" stroke="${OUT}" stroke-width="2.5"/>
    <g stroke="#3a200e" stroke-width="2.4"><path d="M44 50 L52 70 M56 50 L64 70 M68 50 L76 70 M80 50 L88 70 M92 50 L100 70 M104 50 L112 70 M116 50 L124 70"/></g>
    <path d="M130 50 L148 60 L130 70 Z" fill="#6a3c1a" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M16 40 L34 40 L40 60 L34 80 L16 80 L10 60 Z" fill="#9a5a28" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M14 60 L36 60" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path d="M74 52 Q92 72 112 80" fill="none" stroke="#c8b98a" stroke-width="1.6"/>
  <g transform="rotate(8 140 88)">
    <rect x="108" y="74" width="72" height="30" rx="2" fill="#efe4c2" stroke="${OUT}" stroke-width="2.2"/>
    <circle cx="114" cy="80" r="2.4" fill="none" stroke="${OUT}" stroke-width="1.4"/>
    <text x="144" y="95" text-anchor="middle" font-family="monospace" font-weight="700" font-size="15" fill="#b2261d" letter-spacing="1" textLength="58" lengthAdjust="spacingAndGlyphs">WICHTIG</text>
  </g>
</svg>`,

    boje: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="boje-g" cx=".38" cy=".32" r=".75">
    <stop offset="0" stop-color="#ff7f6e"/><stop offset=".55" stop-color="#d23a2c"/><stop offset="1" stop-color="#7d1d16"/></radialGradient>
    <clipPath id="boje-c"><circle cx="100" cy="64" r="44"/></clipPath></defs>
  <circle cx="100" cy="64" r="44" fill="url(#boje-g)"/>
  <g clip-path="url(#boje-c)"><rect x="50" y="54" width="100" height="18" fill="#f3efe4"/><rect x="50" y="54" width="100" height="18" fill="#000" opacity=".06"/></g>
  <circle cx="100" cy="64" r="44" fill="none" stroke="${OUT}" stroke-width="2.8"/>
  <ellipse cx="84" cy="44" rx="12" ry="7" fill="#fff" opacity=".45" transform="rotate(-30 84 44)"/>
  <path d="M92 20 Q100 6 108 20" fill="none" stroke="#5a6266" stroke-width="5" stroke-linecap="round"/>
  <path d="M92 20 Q100 6 108 20" fill="none" stroke="${OUT}" stroke-width="1.4"/>
  <g font-family="monospace" font-size="9" fill="#6c7a72"><circle cx="100" cy="64" r="52" fill="none" stroke="#6c7a72" stroke-width="1" stroke-dasharray="3 4"/></g>
</svg>`,

    gummiente: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="gummiente-g" cx=".4" cy=".3" r=".8">
    <stop offset="0" stop-color="#fff2a0"/><stop offset=".6" stop-color="#f6cf2e"/><stop offset="1" stop-color="#c9971a"/></radialGradient></defs>
  <path d="M56 70 C52 52 66 44 84 50 C96 54 104 54 120 46 C132 40 140 44 140 54 C150 54 154 66 146 78 C136 98 72 102 60 86 Z"
        fill="url(#gummiente-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <circle cx="76" cy="40" r="22" fill="url(#gummiente-g)" stroke="${OUT}" stroke-width="2.8"/>
  <path d="M54 42 C42 40 36 46 38 50 C44 52 52 52 58 48 Z" fill="#f08a1c" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="70" cy="34" r="3.8" fill="#111"/><circle cx="68.8" cy="32.8" r="1.3" fill="#fff"/>
  <path d="M96 66 C108 60 122 62 130 70" fill="none" stroke="#c9971a" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M110 92 L118 106" stroke="#c8b98a" stroke-width="1.6"/>
  <g transform="rotate(-6 132 108)">
    <rect x="112" y="98" width="52" height="18" rx="2" fill="#efe4c2" stroke="${OUT}" stroke-width="2"/>
    <text x="138" y="111" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#2c3a48" textLength="34" lengthAdjust="spacingAndGlyphs">0047-E</text>
  </g>
</svg>`,

    stiefel: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="stiefel-g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2a3a24"/><stop offset=".5" stop-color="#4a6238"/><stop offset="1" stop-color="#22301c"/></linearGradient></defs>
  <path d="M74 10 L116 10 L118 72 C140 74 162 80 166 94 L168 106 L64 106 L64 84 C66 64 70 40 74 10 Z"
        fill="url(#stiefel-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M72 18 L118 18" stroke="#1a2414" stroke-width="3"/>
  <path d="M64 98 L168 98" stroke="#1a2414" stroke-width="5"/>
  <path d="M90 40 L94 60 M102 30 L100 54" stroke="#6a8250" stroke-width="2" opacity=".5" stroke-linecap="round"/>
  <path d="M118 12 C130 30 120 46 134 64 C142 74 132 84 140 96" fill="none" stroke="#5f8a3a" stroke-width="3" stroke-linecap="round"/>
  <path d="M128 40 Q138 36 140 28 M132 70 Q144 70 148 62" fill="none" stroke="#5f8a3a" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M150 108 Q152 114 150 118" stroke="#8ab0c0" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="86" cy="114" r="2.4" fill="#8ab0c0"/>
</svg>`,

    kaffeetasse: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="kaffeetasse-g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8e1f18"/><stop offset=".45" stop-color="#d23a2c"/><stop offset="1" stop-color="#7a1a14"/></linearGradient></defs>
  <path d="M128 44 C156 40 160 84 128 82" fill="none" stroke="${OUT}" stroke-width="13" stroke-linecap="round"/>
  <path d="M128 44 C156 40 160 84 128 82" fill="none" stroke="#b02c22" stroke-width="8" stroke-linecap="round"/>
  <path d="M58 30 L136 30 L128 98 C126 106 68 106 66 98 Z" fill="url(#kaffeetasse-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <ellipse cx="97" cy="30" rx="39" ry="9" fill="#2a1410" stroke="${OUT}" stroke-width="2.6"/>
  <ellipse cx="97" cy="32" rx="30" ry="5" fill="#3e3a2c" opacity=".8"/>
  <path d="M72 44 L76 92" stroke="#fff" stroke-width="4" opacity=".22" stroke-linecap="round"/>
  <path d="M110 104 Q112 110 110 114" stroke="#8ab0c0" stroke-width="2.6" stroke-linecap="round"/>
</svg>`,

    formular: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="formular-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".4" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>
  <g transform="rotate(-7 100 60)">
    <rect x="52" y="8" width="96" height="108" rx="6" fill="#dfe9ec" stroke="${OUT}" stroke-width="2.6"/>
    <rect x="58" y="14" width="84" height="96" fill="#f3ecd6"/>
    <text x="64" y="28" font-family="monospace" font-size="9" font-weight="700" fill="#2c3a48" textLength="70" lengthAdjust="spacingAndGlyphs">VORDRUCK 7C/P-1</text>
    <g stroke="#9aa6ac" stroke-width="1.6"><path d="M64 38 H136 M64 48 H128 M64 58 H136 M64 68 H120 M64 78 H132 M64 88 H112"/></g>
    <g transform="rotate(-14 100 70)">
      <rect x="66" y="58" width="70" height="22" rx="2" fill="none" stroke="#b2261d" stroke-width="2.6"/>
      <text x="101" y="74" text-anchor="middle" font-family="monospace" font-weight="700" font-size="12" fill="#b2261d" letter-spacing="1" textLength="60" lengthAdjust="spacingAndGlyphs">GENEHMIGT</text>
    </g>
    <rect x="52" y="8" width="96" height="108" rx="6" fill="url(#formular-g)"/>
  </g>
</svg>`,

    spiegelmodul: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="spiegelmodul-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e4f2f6"/><stop offset=".35" stop-color="#8fb6c6"/><stop offset=".6" stop-color="#cfe6ee"/><stop offset="1" stop-color="#5d8496"/></linearGradient></defs>
  <rect x="94" y="80" width="12" height="30" fill="#5a646a" stroke="${OUT}" stroke-width="2.2"/>
  <rect x="70" y="104" width="60" height="10" rx="2" fill="#4a5258" stroke="${OUT}" stroke-width="2.2"/>
  <path d="M100 8 L142 30 L142 74 L100 96 L58 74 L58 30 Z" fill="#6a747a" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M100 16 L134 34 L134 70 L100 88 L66 70 L66 34 Z" fill="url(#spiegelmodul-g)" stroke="#2a3238" stroke-width="1.6"/>
  <path d="M78 34 L94 26 M74 46 L104 30" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>
  <circle cx="108" cy="58" r="7" fill="#2ecf62" opacity=".55"/><circle cx="108" cy="58" r="3" fill="#dfffe8" opacity=".9"/>
  <circle cx="64" cy="31" r="2" fill="#2a3238"/><circle cx="136" cy="31" r="2" fill="#2a3238"/>
</svg>`,

    schild: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="schild-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f0ece0"/><stop offset="1" stop-color="#cfc8b4"/></linearGradient></defs>
  <g transform="rotate(4 100 60)">
    <path d="M22 22 L172 18 L178 96 L26 102 Z" fill="url(#schild-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M30 28 L164 25 L169 89 L34 94 Z" fill="none" stroke="#2c4a6a" stroke-width="2.6"/>
    <g font-family="monospace" font-weight="700" font-size="14" fill="#2c4a6a" text-anchor="middle" letter-spacing="1">
      <text x="100" y="48" textLength="62" lengthAdjust="spacingAndGlyphs">TESTEN.</text><text x="100" y="66" textLength="62" lengthAdjust="spacingAndGlyphs">MESSEN.</text><text x="101" y="84" textLength="98" lengthAdjust="spacingAndGlyphs">VERBESSERN.</text></g>
    <path d="M22 22 L40 22 L30 36 Z" fill="#3a2a1a"/><path d="M178 96 L160 97 L172 84 Z" fill="#3a2a1a"/>
    <g fill="#9a5a28" opacity=".55"><circle cx="150" cy="40" r="4"/><circle cx="46" cy="80" r="5"/><circle cx="156" cy="86" r="3"/></g>
    <circle cx="30" cy="62" r="3" fill="#6a6a60"/><circle cx="170" cy="56" r="3" fill="#6a6a60"/>
  </g>
</svg>`,

    teepaeckchen: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="teepaeckchen-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".6"/><stop offset=".35" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>
  <g transform="rotate(6 100 60)">
    <path d="M56 22 L144 22 L144 104 L56 104 Z" fill="#6f8f5a" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M56 22 L144 22 L144 34 L56 34 Z" fill="#c9d6b8" stroke="${OUT}" stroke-width="2.2"/>
    <g stroke="#7d8e6a" stroke-width="1.4"><path d="M60 28 H140"/></g>
    <g stroke="#c9d6b8" stroke-width="1.2" opacity=".8"><path d="M56 99 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5"/></g>
    <rect x="70" y="46" width="60" height="38" rx="4" fill="#efe6c8" stroke="${OUT}" stroke-width="2"/>
    <path d="M86 70 C86 58 114 58 114 70 L112 76 L88 76 Z" fill="#fff" stroke="#3e4a36" stroke-width="2"/>
    <path d="M114 64 C122 64 122 72 113 72" fill="none" stroke="#3e4a36" stroke-width="2"/>
    <path d="M94 56 q3 -5 0 -9 M102 56 q3 -5 0 -9" fill="none" stroke="#8a9a76" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="56" y="22" width="88" height="82" fill="url(#teepaeckchen-g)"/>
  </g>
</svg>`,

    wartungsblatt: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <g transform="rotate(5 100 60)">
    <path d="M58 8 L140 8 L144 30 L138 52 L145 78 L139 112 L60 112 L55 84 L61 60 L54 34 Z" fill="#d6d2bd" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M58 8 L140 8 L144 30 L138 52 L145 78 L139 112 L60 112 L55 84 L61 60 L54 34 Z" fill="#9fb4b8" opacity=".25"/>
    <text x="66" y="22" font-family="monospace" font-size="8" font-weight="700" fill="#3a4448" textLength="64" lengthAdjust="spacingAndGlyphs">VORGANG: ÜBERGABE</text>
    <text x="66" y="32" font-family="monospace" font-size="7" fill="#7a3a2c" textLength="64" lengthAdjust="spacingAndGlyphs">FREIGABE AUSSTEHEND</text>
    <g fill="#1d2324"><rect x="66" y="40" width="62" height="7"/><rect x="66" y="51" width="44" height="7"/><rect x="66" y="62" width="66" height="7"/><rect x="66" y="73" width="30" height="7"/><rect x="102" y="73" width="26" height="7"/><rect x="66" y="84" width="54" height="7"/></g>
    <ellipse cx="118" cy="96" rx="20" ry="11" fill="#8fa6aa" opacity=".35"/>
    <ellipse cx="80" cy="50" rx="16" ry="20" fill="#8fa6aa" opacity=".25"/>
  </g>
</svg>`,

    riesenwels: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="riesenwels-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a2a26"/><stop offset=".5" stop-color="#5a5446"/><stop offset="1" stop-color="#c8bc98"/></linearGradient>
    <radialGradient id="riesenwels-s" cx=".3" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <path d="M150 58 C166 50 180 40 196 34 C190 56 190 70 196 90 C180 82 166 74 150 68 Z" fill="#3e3a30" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M60 70 C90 84 130 84 160 66" fill="#4a4538" stroke="${OUT}" stroke-width="2" />
  <path d="M6 66 C8 40 40 30 70 34 C110 38 140 46 160 60 C140 78 110 90 70 92 C36 94 6 86 6 66 Z" fill="url(#riesenwels-g)" stroke="${OUT}" stroke-width="2.8"/>
  <path d="M6 66 C8 40 40 30 70 34 C110 38 140 46 160 60 C140 78 110 90 70 92 C36 94 6 86 6 66 Z" fill="url(#riesenwels-s)"/>
  <g fill="#2a2a24" opacity=".35"><ellipse cx="80" cy="50" rx="7" ry="4"/><ellipse cx="104" cy="56" rx="6" ry="3.5"/><ellipse cx="62" cy="46" rx="5" ry="3"/><ellipse cx="124" cy="60" rx="5" ry="3"/></g>
  <path d="M56 36 L62 26 L70 36 Z" fill="#3e3a30" stroke="${OUT}" stroke-width="2"/>
  <path d="M40 80 Q34 96 50 92 Z" fill="#3e3a30" stroke="${OUT}" stroke-width="2"/>
  <path d="M10 70 C2 60 -4 72 2 88 M12 72 C4 80 8 96 20 104" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M14 76 Q12 86 16 92 M18 77 Q20 86 24 90" fill="none" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M8 72 Q20 80 34 74" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="30" cy="56" r="4.2" fill="#d8cfa6" stroke="${OUT}" stroke-width="1.8"/>
  <circle cx="30.6" cy="56" r="2" fill="#111"/><circle cx="29.8" cy="55.2" r=".8" fill="#fff"/>
</svg>`,
  };

  /* An unknown entry: the same drawing, flattened to a single dark tone
     by CSS (filter: brightness(0)). The shape is the only clue. */

  /* ═══ THE LATER ENTRIES ═══════════════════════════════════════
     Seventeen more fish and seventeen more Fundstücke. The fish share
     one builder (gradient body, fins behind, markings clipped to the
     body, fins in front, eye), so that they read as one family; what
     makes each one itself is its outline and its markings. */
  const ST = `stroke="${OUT}" stroke-linejoin="round"`;
  const RULER = `<path d="M44 104 H156 M44 100 V108 M156 100 V108" fill="none" stroke="#6c7a72" stroke-width="1.2"/>`;

  /* rows of scale arcs: [x of the first, y, how many, step] */
  function arcs(rows, color, r) {
    return `<g fill="none" stroke="${color}" stroke-width="1.5" opacity=".7">` + rows.map(([x, y, n, dx]) => {
      let d = '';
      for (let i = 0; i < n; i++) d += `M${x + i * dx} ${y} a${r} ${r} 0 0 0 0 ${(r * 1.75).toFixed(1)} `;
      return `<path d="${d.trim()}"/>`;
    }).join('') + '</g>';
  }

  function fish(id, o) {
    const e = o.eye, r = e[2], k = o.sw || 1;
    const fins = (list, w) => (list || []).map(f => `<path d="${f[0]}" fill="${f[1]}" ${ST} stroke-width="${(w * k).toFixed(1)}"/>`).join('');
    return `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${o.c[0]}"/><stop offset=".5" stop-color="${o.c[1]}"/><stop offset="1" stop-color="${o.c[2]}"/></linearGradient>
    <clipPath id="${id}-c"><path d="${o.body}"/></clipPath>${o.defs || ''}</defs>
  ${o.wrap ? `<g transform="${o.wrap}">` : '<g>'}
  ${fins(o.back, 2.4)}
  <path d="${o.body}" fill="url(#${id}-g)"/>
  <g clip-path="url(#${id}-c)">${o.marks || ''}</g>
  <path d="${o.body}" fill="none" ${ST} stroke-width="${(2.8 * k).toFixed(1)}"/>
  ${fins(o.front, 2)}
  ${o.gill ? `<path d="${o.gill}" fill="none" stroke="${o.gc || '#1a2018'}" stroke-width="${(2 * k).toFixed(1)}" opacity=".55"/>` : ''}
  <circle cx="${e[0]}" cy="${e[1]}" r="${r}" fill="${e[3]}" stroke="${OUT}" stroke-width="${(2 * k).toFixed(1)}"/>
  <circle cx="${e[0]}" cy="${e[1]}" r="${(r * 0.46).toFixed(1)}" fill="#111"/><circle cx="${(e[0] - r * 0.2).toFixed(1)}" cy="${(e[1] - r * 0.2).toFixed(1)}" r="${(r * 0.17).toFixed(1)}" fill="#fff"/>
  ${o.extra || ''}
  </g>${o.after || ''}
</svg>`;
  }

  Object.assign(ART, {
    /* ── Fische ─────────────────────────────────────────────── */
    rotfeder: fish('rotfeder', {
      c: ['#6d6a2a', '#d8c66c', '#f4eec8'],
      body: 'M28 60 C48 24 126 22 152 58 C124 96 52 94 28 60 Z',
      back: [['M148 58 L184 32 L174 60 L184 88 Z', '#d6402c'], ['M98 31 L116 12 L128 36 Z', '#c9482e'], ['M98 89 L108 106 L122 88 Z', '#d6402c']],
      marks: arcs([[70, 40, 6, 13], [64, 52, 7, 13], [70, 64, 6, 13], [76, 76, 5, 13]], '#8d8436', 7),
      front: [['M64 72 L55 89 L77 79 Z', '#d6402c']],
      gill: 'M60 44 Q68 60 60 78',
      eye: [45, 53, 8, '#e9b93c'],
      extra: `<path d="M28 58 L37 52" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/>`,
    }),
    brasse: fish('brasse', {
      c: ['#4a5560', '#b3bec4', '#eef1ee'],
      body: 'M30 64 C42 10 130 8 156 60 C130 106 50 108 30 64 Z',
      back: [['M152 60 L188 32 L177 60 L188 90 Z', '#59636b'], ['M96 17 L110 3 L122 22 Z', '#59636b'], ['M94 100 L106 116 L146 78 Z', '#59636b']],
      marks: arcs([[66, 26, 6, 13], [60, 40, 7, 13], [56, 54, 8, 13], [60, 68, 7, 13], [66, 82, 6, 13]], '#7b878f', 8),
      front: [['M62 78 L53 95 L75 85 Z', '#7d8890']],
      gill: 'M58 46 Q66 64 58 84',
      eye: [44, 58, 6.5, '#dfe5e8'],
      extra: `<path d="M30 68 Q34 71 38 69" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`,
    }),
    karausche: fish('karausche', {
      c: ['#6b5a1e', '#cfa93e', '#f1dc92'],
      body: 'M32 62 C44 20 124 18 150 60 C124 102 50 102 32 62 Z',
      back: [['M146 60 Q170 36 184 40 Q176 60 184 82 Q170 86 146 62 Z', '#8a6a26'], ['M66 29 Q100 2 136 36 Z', '#8a6a26'], ['M100 96 Q110 113 122 94 Z', '#8a6a26']],
      marks: arcs([[66, 36, 6, 12], [62, 48, 7, 12], [62, 60, 7, 12], [66, 72, 6, 12], [74, 84, 5, 12]], '#8f7426', 7),
      front: [['M64 76 Q55 93 73 88 Z', '#a5822e']],
      gill: 'M60 46 Q68 62 60 80',
      eye: [46, 55, 6.5, '#e6c867'],
      extra: `<path d="M32 64 Q36 67 40 65" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`,
    }),
    gruendling: fish('gruendling', {
      c: ['#5c5a3a', '#b6ad7a', '#efe9cc'],
      body: 'M22 66 C40 44 130 46 162 60 C130 80 46 84 22 66 Z',
      back: [['M158 60 L186 44 L179 61 L186 78 Z', '#8f875a'], ['M86 48 L98 28 L112 49 Z', '#8f875a'], ['M112 77 L120 90 L130 76 Z', '#8f875a']],
      marks: `<g fill="#3d3b22" opacity=".6"><circle cx="62" cy="60" r="4"/><circle cx="78" cy="59" r="4.5"/><circle cx="95" cy="59" r="4.5"/><circle cx="112" cy="60" r="4"/><circle cx="128" cy="61" r="3.6"/><circle cx="142" cy="61" r="3"/></g>`,
      front: [['M58 74 L50 88 L70 80 Z', '#a39a66']],
      gill: 'M52 54 Q58 64 52 76',
      eye: [38, 58, 5.5, '#ddd6a4'],
      extra: `<path d="M24 69 Q19 77 22 84" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/><path d="M22 67 L31 69" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
        <path d="M30 100 H170" stroke="#8a8468" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/>`,
    }),
    ukelei: fish('ukelei', {
      c: ['#3f6b7a', '#d3e3e9', '#ffffff'],
      body: 'M16 60 C44 44 136 44 166 58 C136 74 46 76 16 60 Z',
      back: [['M162 58 L192 40 L183 58 L192 77 Z', '#9fb8c2'], ['M108 47 L118 32 L128 48 Z', '#7fa0ad'], ['M110 72 L118 86 L142 69 Z', '#9fb8c2']],
      marks: `<path d="M34 56 L160 56" stroke="#fff" stroke-width="3" opacity=".8"/><g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"><path d="M70 50 l8 -3 M96 49 l8 -3 M122 50 l8 -3"/></g>`,
      front: [['M56 68 L50 80 L66 72 Z', '#9fb8c2']],
      gill: 'M48 52 Q54 60 48 69',
      eye: [34, 57, 5.5, '#f2f7f8'],
      extra: `<path d="M16 59 L25 54" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
        <g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M150 24 v12 M144 30 h12"/><path d="M84 88 v10 M79 93 h10"/><path d="M40 28 v8 M36 32 h8"/></g>`,
    }),
    kaulbarsch: fish('kaulbarsch', {
      c: ['#4e4a26', '#a89d58', '#e8e2b8'],
      body: 'M32 64 C44 32 118 28 152 60 C122 94 52 96 32 64 Z',
      back: [['M148 60 L180 42 L174 62 L180 84 Z', '#8a8040'],
             ['M60 40 L62 14 L72 32 L78 10 L87 30 L94 10 L101 31 L110 16 L114 36 L126 24 L140 48 Z', '#6f6a34'],
             ['M102 88 L108 104 L120 88 Z', '#8a8040']],
      marks: `<g fill="#2e2b14" opacity=".55"><circle cx="72" cy="46" r="3"/><circle cx="86" cy="42" r="3.4"/><circle cx="100" cy="44" r="3"/><circle cx="114" cy="48" r="3"/><circle cx="80" cy="58" r="3"/><circle cx="96" cy="58" r="3.4"/><circle cx="112" cy="60" r="3"/><circle cx="128" cy="58" r="2.6"/><circle cx="88" cy="72" r="2.6"/><circle cx="104" cy="74" r="2.6"/></g>`,
      front: [['M62 76 L54 92 L76 82 Z', '#a39a50']],
      gill: 'M62 46 Q70 62 62 80',
      eye: [49, 55, 8.5, '#d3c680'],
      extra: `<path d="M34 71 Q41 65 47 70" fill="none" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/><path d="M38 43 L59 49" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`,
    }),
    moderlieschen: fish('moderlieschen', {
      wrap: 'translate(38 22) scale(.62)', sw: 1.4,
      c: ['#4a6a78', '#c9d9de', '#f4f8f6'],
      body: 'M20 60 C46 40 134 40 164 58 C134 78 48 80 20 60 Z',
      back: [['M160 58 L190 38 L182 58 L190 80 Z', '#9db5bd'], ['M96 43 L108 24 L120 44 Z', '#8aa5ae'], ['M104 75 L114 92 L134 73 Z', '#9db5bd']],
      marks: `<path d="M40 58 L160 58" stroke="#5f8fa3" stroke-width="6" opacity=".7"/>`,
      gill: 'M54 50 Q60 60 54 71',
      eye: [38, 56, 8, '#eef4f5'],
      extra: `<path d="M20 59 L30 54" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`,
      after: RULER,
    }),
    zwergstichling: fish('zwergstichling', {
      wrap: 'translate(44 26) scale(.58)', sw: 1.4,
      c: ['#42563a', '#9fb086', '#e8eed8'],
      body: 'M22 62 C46 36 130 38 162 60 C130 84 48 88 22 62 Z',
      back: [['M158 60 L190 42 L183 61 L190 80 Z', '#7e9470'],
             ['M46 50 L49 28 L56 46 Z M58 44 L61 22 L68 42 Z M70 41 L73 19 L80 40 Z M82 40 L85 18 L92 39 Z M94 39 L97 17 L104 39 Z M106 40 L109 18 L116 40 Z M118 41 L121 21 L128 43 Z M130 44 L133 25 L139 46 Z M141 47 L144 30 L149 50 Z M151 51 L153 37 L158 55 Z', '#dfe4d2'],
             ['M108 80 L116 98 L132 78 Z', '#7e9470']],
      gill: 'M54 50 Q60 62 54 74',
      eye: [40, 58, 8, '#d5e0d0'],
      extra: `<path d="M22 62 L32 60" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`,
      after: RULER + `<text x="146" y="28" font-family="monospace" font-weight="700" font-size="13" fill="#c8322a">×10?</text>`,
    }),
    bitterling: fish('bitterling', {
      wrap: 'translate(34 20) scale(.66)', sw: 1.3,
      c: ['#5a6a7a', '#cfc6d6', '#f6e9ee'],
      body: 'M30 62 C44 20 122 18 150 60 C122 100 50 100 30 62 Z',
      back: [['M146 60 L180 36 L172 60 L180 86 Z', '#c96a6a'], ['M82 26 Q104 4 126 34 Z', '#b9788a'], ['M96 94 Q108 112 122 92 Z', '#c96a6a']],
      marks: arcs([[66, 36, 6, 12], [62, 48, 7, 12], [62, 60, 7, 12], [66, 72, 6, 12]], '#8d8aa0', 7) +
        `<path d="M94 60 L150 60" stroke="#1fb3a3" stroke-width="7" stroke-linecap="round" opacity=".9"/>`,
      front: [['M64 76 L56 90 L76 82 Z', '#c96a6a']],
      gill: 'M58 46 Q66 62 58 80',
      eye: [45, 55, 7, '#e9e2ee'],
      extra: `<path d="M30 63 Q34 66 38 64" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/>`,
      after: RULER,
    }),
    doebel: fish('doebel', {
      c: ['#4a4f3a', '#aba981', '#eeebd2'],
      body: 'M16 62 C36 34 130 36 162 58 C130 86 40 90 16 62 Z',
      back: [['M158 58 L190 38 L182 59 L190 80 Z', '#5e6048'], ['M92 40 L106 22 L120 43 Z', '#5e6048'], ['M108 82 L118 98 L132 79 Z', '#d2562c']],
      marks: `<g fill="none" stroke="#3c4030" stroke-width="1.4" opacity=".55"><path d="M50 44 L150 76 M60 40 L156 70 M74 38 L160 64 M44 52 L138 82 M150 44 L56 80 M140 42 L48 74 M126 40 L44 66 M156 50 L72 84"/></g>`,
      front: [['M62 76 L54 92 L76 82 Z', '#d2562c']],
      gill: 'M56 46 Q66 62 56 80',
      eye: [38, 55, 6, '#d9d5a8'],
      extra: `<path d="M17 63 Q27 71 38 66" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`,
    }),
    zander: fish('zander', {
      c: ['#3c4a3a', '#92a07a', '#e6e8d0'],
      body: 'M8 62 L28 53 C60 40 134 42 168 58 C132 80 60 82 28 71 Z',
      back: [['M164 58 L194 40 L186 59 L194 78 Z', '#5d6a50'],
             ['M58 47 L62 22 L72 40 L78 20 L88 40 L94 22 L102 44 Z', '#5d6a50'], ['M110 44 L122 26 L146 50 Z', '#6d7a5e'],
             ['M118 76 L128 92 L142 74 Z', '#5d6a50']],
      defs: `<radialGradient id="zander-e" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bff4ff" stop-opacity=".75"/><stop offset="1" stop-color="#bff4ff" stop-opacity="0"/></radialGradient>`,
      marks: `<g fill="#263022" opacity=".5"><path d="M64 40 L72 40 L68 72 L60 70 Z M82 38 L90 38 L86 74 L78 74 Z M100 38 L108 39 L104 76 L96 76 Z M118 40 L126 42 L122 76 L114 78 Z M136 44 L143 46 L140 72 L133 74 Z"/></g>`,
      front: [['M58 70 L52 84 L70 76 Z', '#6d7a5e']],
      gill: 'M48 50 Q56 62 48 74',
      eye: [36, 57, 6.5, '#e2fbff'],
      extra: `<circle cx="36" cy="57" r="15" fill="url(#zander-e)"/><path d="M10 63 L31 65" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/><path d="M14 63.4 l2 4 l2 -4 Z M21 63.8 l2 4 l2 -4 Z" fill="#fff" stroke="${OUT}" stroke-width=".8"/>`,
    }),
    schlammpeitzger: fish('schlammpeitzger', {
      c: ['#4a3a1c', '#b38d3c', '#ead79c'],
      body: 'M18 58 C34 44 60 44 80 54 C100 64 118 66 138 58 C152 52 168 52 182 58 C188 62 188 68 180 70 C166 72 152 72 138 76 C116 84 96 82 76 72 C58 64 40 64 26 70 C16 70 13 63 18 58 Z',
      back: [['M112 61 L122 47 L134 59 Z', '#8a6a2a']],
      marks: `<path d="M22 60 C44 51 62 54 80 62 C100 72 120 72 140 66 C156 60 170 60 184 63" fill="none" stroke="#2e220e" stroke-width="3.4" opacity=".65"/>
        <path d="M28 67 C46 60 62 62 78 70 C98 80 120 78 140 72 C156 68 170 67 182 68" fill="none" stroke="#2e220e" stroke-width="1.6" opacity=".5"/>`,
      front: [['M46 66 L42 79 L56 70 Z', '#8a6a2a']],
      eye: [28, 57, 4, '#e2d6a0'],
      extra: `<g fill="none" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"><path d="M17 60 q-8 -2 -10 -8 M16 62 q-9 0 -12 -3 M16 64 q-8 3 -11 8 M18 66 q-5 5 -5 11 M21 68 q-2 6 0 11"/></g>
        <g fill="none" stroke="#8ab0c0" stroke-width="2" stroke-linecap="round"><path d="M30 34 q5 -6 0 -12 M40 38 q5 -6 0 -12"/></g>`,
    }),
    spiegelkarpfen: fish('spiegelkarpfen', {
      c: ['#5c4a2c', '#b9995c', '#ecdcae'],
      body: 'M24 64 C34 18 132 14 156 60 C132 106 40 108 24 64 Z',
      back: [['M152 60 L186 30 L178 60 L186 92 Z', '#7d5c30'], ['M70 26 L82 12 L140 30 L132 38 Z', '#7d5c30'], ['M104 94 L112 110 L124 94 Z', '#7d5c30']],
      defs: `<linearGradient id="spiegelkarpfen-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6fbfc"/><stop offset=".5" stop-color="#a9c4cc"/><stop offset="1" stop-color="#e9f3f5"/></linearGradient>`,
      marks: `<g fill="url(#spiegelkarpfen-m)" stroke="${OUT}" stroke-width="1.6"><ellipse cx="74" cy="60" rx="8" ry="10"/><ellipse cx="92" cy="61" rx="8.5" ry="10.5"/><ellipse cx="111" cy="61" rx="8" ry="10"/><ellipse cx="128" cy="61" rx="7" ry="8.5"/><ellipse cx="142" cy="60" rx="5" ry="6"/><ellipse cx="88" cy="36" rx="6" ry="6.5"/><ellipse cx="104" cy="35" rx="6" ry="6.5"/></g>
        <g stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".95"><path d="M70 55 l3 -3 M88 56 l3 -3 M107 56 l3 -3 M125 57 l3 -3"/></g>`,
      front: [['M60 78 L50 94 L72 84 Z', '#7d5c30']],
      gill: 'M54 44 Q63 64 54 86',
      eye: [42, 54, 6.5, '#d8b85a'],
      extra: `<path d="M26 70 Q18 78 14 88 M28 72 Q24 80 24 90" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/><path d="M25 66 Q30 70 35 67" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`,
    }),
    flusskrebs: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="flusskrebs-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a2a18"/><stop offset=".55" stop-color="#a5502c"/><stop offset="1" stop-color="#d98a52"/></linearGradient></defs>
  <path d="M74 54 C52 32 32 22 10 20 M74 60 C54 50 38 46 20 48" fill="none" stroke="#c07a4a" stroke-width="2" stroke-linecap="round"/>
  <g fill="none" stroke="${OUT}" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"><path d="M94 78 L86 96 L78 102 M106 80 L102 100 L94 106 M118 80 L118 100 L112 108 M130 78 L134 96 L130 104"/></g>
  <g fill="none" stroke="#8a4324" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M94 78 L86 96 L78 102 M106 80 L102 100 L94 106 M118 80 L118 100 L112 108 M130 78 L134 96 L130 104"/></g>
  <path d="M88 54 L62 40 M88 70 L62 84" fill="none" stroke="${OUT}" stroke-width="11" stroke-linecap="round"/>
  <path d="M88 54 L62 40 M88 70 L62 84" fill="none" stroke="#9a4a28" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M66 42 C60 30 46 26 36 26 L16 16 L30 30 L14 36 L36 40 C46 46 60 48 66 42 Z" fill="url(#flusskrebs-g)" ${ST} stroke-width="2.6"/>
  <path d="M66 82 C60 94 46 98 36 98 L16 108 L30 94 L14 88 L36 84 C46 78 60 76 66 82 Z" fill="url(#flusskrebs-g)" ${ST} stroke-width="2.6"/>
  <path d="M166 62 L188 44 L192 56 L192 68 L188 80 Z" fill="#8a4324" ${ST} stroke-width="2.4"/>
  <path d="M178 52 L190 62 L178 72" fill="none" stroke="${OUT}" stroke-width="1.6"/>
  <path d="M120 47 C138 45 156 50 170 56 L170 68 C156 74 138 79 120 77 Z" fill="url(#flusskrebs-g)" ${ST} stroke-width="2.6"/>
  <path d="M133 46.5 L133 78 M146 48.5 L146 76 M158 52 L158 72" fill="none" stroke="${OUT}" stroke-width="1.8"/>
  <path d="M70 62 C72 42 104 38 124 46 L124 78 C104 86 72 82 70 62 Z" fill="url(#flusskrebs-g)" ${ST} stroke-width="2.8"/>
  <path d="M100 43 Q93 62 100 81" fill="none" stroke="#4a2212" stroke-width="2" opacity=".7"/>
  <path d="M82 50 Q96 46 112 50" fill="none" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/>
  <path d="M72 55 L54 62 L72 69 Z" fill="#8a4324" ${ST} stroke-width="2.2"/>
  <circle cx="68" cy="51" r="4" fill="#111" stroke="${OUT}" stroke-width="1.6"/><circle cx="66.8" cy="49.8" r="1.2" fill="#fff"/>
  <circle cx="68" cy="73" r="4" fill="#111" stroke="${OUT}" stroke-width="1.6"/><circle cx="66.8" cy="71.8" r="1.2" fill="#fff"/>
</svg>`,
    quappe: fish('quappe', {
      c: ['#4a4028', '#9c8c56', '#e8deb4'],
      body: 'M12 62 C22 44 58 42 96 49 C130 54 158 56 176 58 C186 60 186 64 176 66 C158 68 130 72 96 76 C58 82 22 80 12 62 Z',
      back: [['M70 46 L80 33 L92 48 Z', '#6e6238'], ['M96 49 Q138 30 176 58 Z', '#6e6238'], ['M100 76 Q140 96 176 66 Z', '#6e6238'], ['M172 62 Q190 48 195 62 Q190 76 172 62 Z', '#6e6238']],
      marks: `<g fill="#2e2814" opacity=".45"><path d="M40 52 q8 -4 14 2 q-4 8 -12 6 Z M64 60 q10 -6 18 2 q-6 8 -16 6 Z M92 54 q8 -2 12 4 q-4 6 -12 4 Z M112 62 q10 -4 16 2 q-6 6 -14 6 Z M136 58 q8 -2 12 3 q-4 5 -12 3 Z M50 68 q8 -2 12 4 q-6 4 -12 2 Z M84 70 q8 -2 12 3 q-4 5 -12 3 Z"/></g>`,
      front: [['M50 72 L44 88 L62 78 Z', '#857846']],
      gill: 'M40 50 Q48 62 40 76',
      eye: [26, 56, 5, '#e2d8a6'],
      extra: `<path d="M13 64 Q22 70 32 67" fill="none" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/><path d="M19 70 Q15 82 20 92" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/>`,
    }),
    koi: fish('koi', {
      c: ['#f3efe6', '#ffffff', '#f2ece0'],
      body: 'M24 64 C36 22 130 18 156 60 C130 102 42 104 24 64 Z',
      back: [['M152 60 Q176 30 190 34 Q180 60 190 88 Q176 92 152 62 Z', '#f6f1e8'], ['M74 28 L86 12 L138 32 L130 40 Z', '#f0e9dc'], ['M104 92 Q112 110 126 92 Z', '#f6f1e8']],
      marks: `<g fill="#e2472a"><path d="M40 30 C58 22 74 30 70 46 C64 60 44 58 36 48 Z"/><path d="M88 22 C112 18 128 34 118 52 C106 66 84 58 82 42 Z"/><path d="M100 72 C116 66 134 74 128 90 C114 100 98 92 100 72 Z"/><path d="M140 44 C152 44 158 56 152 66 C142 66 136 56 140 44 Z"/></g>
        <path d="M60 64 C70 60 80 66 78 76 C70 82 58 78 60 64 Z" fill="#f08a2c"/>
        <g fill="#1d1d1d"><circle cx="96" cy="48" r="3.4"/><circle cx="66" cy="38" r="2.6"/><circle cx="114" cy="80" r="3"/><circle cx="132" cy="56" r="2.2"/></g>`,
      front: [['M60 78 L50 94 L72 84 Z', '#f6f1e8']],
      gill: 'M54 46 Q63 64 54 84', gc: '#8a7d68',
      eye: [42, 56, 6, '#f6f2ea'],
      extra: `<path d="M26 70 Q18 78 16 86 M28 72 Q25 80 26 88" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/><path d="M25 66 Q30 70 35 67" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`,
    }),
    jungwels: fish('jungwels', {
      c: ['#34342e', '#6a6454', '#d2c6a2'],
      body: 'M20 66 C20 44 46 36 72 40 C106 44 136 50 158 60 C136 76 106 86 72 88 C42 90 20 86 20 66 Z',
      back: [['M152 58 C166 50 176 44 190 40 C185 56 185 68 190 84 C176 78 166 72 152 66 Z', '#46423a'], ['M70 80 C96 92 128 88 156 66 L150 62 C126 74 98 76 72 72 Z', '#514c40'], ['M62 42 L68 30 L78 42 Z', '#46423a']],
      marks: `<g fill="#26261f" opacity=".35"><ellipse cx="84" cy="54" rx="7" ry="4"/><ellipse cx="108" cy="60" rx="6" ry="3.5"/><ellipse cx="66" cy="50" rx="5" ry="3"/><ellipse cx="128" cy="62" rx="5" ry="3"/></g>`,
      front: [['M50 80 Q44 96 60 92 Z', '#46423a']],
      eye: [40, 57, 6.5, '#e0d6aa'],
      extra: `<path d="M24 70 C14 58 6 68 10 86 M26 73 C16 80 20 96 32 102" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/><path d="M30 78 Q28 86 31 92 M35 79 Q36 86 40 90" fill="none" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/><path d="M22 72 Q32 81 46 74" fill="none" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/>`,
    }),

    /* ── Fundstücke ─────────────────────────────────────────── */
    muenze: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="muenze-g" cx=".38" cy=".3" r=".8">
    <stop offset="0" stop-color="#f6e08e"/><stop offset=".55" stop-color="#c99a36"/><stop offset="1" stop-color="#7a5a1c"/></radialGradient></defs>
  <circle cx="104" cy="65" r="44" fill="#5a4214" stroke="${OUT}" stroke-width="2.6"/>
  <circle cx="100" cy="59" r="44" fill="url(#muenze-g)" stroke="${OUT}" stroke-width="2.8"/>
  <circle cx="100" cy="59" r="35" fill="none" stroke="#8a6a22" stroke-width="2"/>
  <path d="M78 66 A24 24 0 0 1 122 66" fill="none" stroke="#6a4e16" stroke-width="3.4" stroke-linecap="round"/>
  <g stroke="#6a4e16" stroke-width="2.4" stroke-linecap="round"><path d="M79 54 l4.5 3 M89 45 l2.5 4.5 M100 42 v5.5 M111 45 l-2.5 4.5 M121 54 l-4.5 3"/></g>
  <path d="M100 66 L114 48" stroke="#6a4e16" stroke-width="3.2" stroke-linecap="round"/><circle cx="100" cy="66" r="3.6" fill="#6a4e16"/>
  <text x="100" y="86" text-anchor="middle" font-family="monospace" font-weight="700" font-size="10" fill="#6a4e16" letter-spacing="3" textLength="34" lengthAdjust="spacingAndGlyphs">TEST</text>
  <path d="M72 38 Q84 24 100 23" fill="none" stroke="#fff" stroke-width="3.4" opacity=".5" stroke-linecap="round"/>
  <path d="M138 104 Q140 110 138 114" stroke="#8ab0c0" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
    wuerfel: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <path d="M100 12 L152 37 L100 62 L48 37 Z" fill="#d5dee2" ${ST} stroke-width="2.8"/>
  <path d="M48 37 L100 62 L100 114 L48 89 Z" fill="#a3b4bc" ${ST} stroke-width="2.8"/>
  <path d="M100 62 L152 37 L152 89 L100 114 Z" fill="#7f9199" ${ST} stroke-width="2.8"/>
  <path d="M100 21 L134 37 L100 53 L66 37 Z" fill="none" stroke="#8fa0a8" stroke-width="1.8"/>
  <path d="M56 49 L92 66.5 L92 102 L56 84.5 Z" fill="none" stroke="#6f838c" stroke-width="1.8"/>
  <path d="M108 66.5 L144 49 L144 84.5 L108 102 Z" fill="none" stroke="#5c6f78" stroke-width="1.8"/>
  <g stroke="${OUT}" stroke-width="1.5" stroke-linecap="round"><path d="M100 70 h-7 M100 78 h-5 M100 86 h-7 M100 94 h-5 M100 102 h-7"/></g>
  <path d="M94 37 h12 M100 31 v12" stroke="#7b8d95" stroke-width="2" stroke-linecap="round"/>
  <text transform="matrix(1 .48 0 1 0 0)" x="60" y="52" font-family="monospace" font-weight="700" font-size="13" fill="#2c3a48" textLength="30" lengthAdjust="spacingAndGlyphs">10,0</text>
  <text transform="matrix(1 -.48 0 1 0 0)" x="116" y="138" font-family="monospace" font-weight="700" font-size="13" fill="#1d262c" textLength="15" lengthAdjust="spacingAndGlyphs">cm</text>
  <path d="M56 30 L96 11" stroke="#fff" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>
</svg>`,
    paneel: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="paneel-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7c95a2"/><stop offset=".5" stop-color="#5a727f"/><stop offset="1" stop-color="#3f535e"/></linearGradient></defs>
  <g transform="rotate(-5 100 60)">
    <rect x="30" y="14" width="140" height="92" rx="4" fill="url(#paneel-g)" stroke="${OUT}" stroke-width="2.8"/>
    <rect x="42" y="26" width="116" height="68" rx="2" fill="none" stroke="#8fa9b6" stroke-width="1.6" opacity=".8"/>
    <g fill="#2c3a44" stroke="${OUT}" stroke-width="1.2"><circle cx="37" cy="21" r="3"/><circle cx="163" cy="21" r="3"/><circle cx="37" cy="99" r="3"/><circle cx="163" cy="99" r="3"/></g>
    <text x="100" y="56" text-anchor="middle" font-family="monospace" font-weight="700" font-size="14" fill="#e6f0f4" letter-spacing="1" textLength="104" lengthAdjust="spacingAndGlyphs">DIES IST KEIN</text>
    <text x="100" y="78" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18" fill="#e6f0f4" letter-spacing="2" textLength="76" lengthAdjust="spacingAndGlyphs">PANEEL.</text>
    <path d="M48 100 C60 92 66 98 78 90" fill="none" stroke="#5f8a3a" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M128 20 L152 34" stroke="#c9d6dc" stroke-width="1.4" opacity=".6"/>
  </g>
</svg>`,
    klebestift: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="klebestift-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f08a7c"/><stop offset=".45" stop-color="#d8402f"/><stop offset="1" stop-color="#8e231c"/></linearGradient></defs>
  <g transform="rotate(-26 100 60)">
    <rect x="144" y="49" width="22" height="24" rx="5" fill="#f8f6ee" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M150 50 L164 70" stroke="#d9d4c4" stroke-width="2"/>
    <rect x="48" y="42" width="92" height="38" rx="5" fill="#efeadc" stroke="${OUT}" stroke-width="2.8"/>
    <rect x="62" y="42" width="56" height="38" fill="url(#klebestift-g)" stroke="${OUT}" stroke-width="2"/>
    <text x="90" y="67" text-anchor="middle" font-family="monospace" font-weight="700" font-size="14" fill="#fff" letter-spacing="1" textLength="44" lengthAdjust="spacingAndGlyphs">KLEBT</text>
    <rect x="136" y="45" width="12" height="32" rx="2" fill="#cfc9ba" stroke="${OUT}" stroke-width="2.2"/>
    <rect x="38" y="40" width="14" height="42" rx="3" fill="#b5372a" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M56 48 H134" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/>
  </g>
  <text x="140" y="104" text-anchor="middle" font-family="monospace" font-size="10" fill="#8a9aa2" letter-spacing="1" textLength="70" lengthAdjust="spacingAndGlyphs">(nicht mehr)</text>
</svg>`,
    kartoffel: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="kartoffel-g" cx=".4" cy=".3" r=".8">
    <stop offset="0" stop-color="#e2c58c"/><stop offset=".6" stop-color="#b8935a"/><stop offset="1" stop-color="#7c5c30"/></radialGradient></defs>
  <path d="M40 66 C34 38 66 18 104 22 C140 24 172 40 164 70 C158 96 122 106 92 102 C62 100 46 90 40 66 Z" fill="url(#kartoffel-g)" stroke="${OUT}" stroke-width="2.8"/>
  <path d="M160 46 Q144 58 158 74" fill="none" stroke="#6a4c26" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <g fill="#5e4320"><ellipse cx="66" cy="50" rx="3.4" ry="2.2"/><ellipse cx="88" cy="82" rx="3" ry="2"/><ellipse cx="128" cy="40" rx="3" ry="2"/><ellipse cx="60" cy="78" rx="2.4" ry="1.6"/></g>
  <g fill="none" stroke="#5e4320" stroke-width="1.4" stroke-linecap="round"><path d="M61 46 q5 -4 10 0 M84 78 q4 -3 8 0 M124 36 q4 -3 8 0"/></g>
  <g transform="rotate(-24 112 64)">
    <rect x="84" y="55" width="56" height="18" rx="8" fill="#f0d6b6" stroke="${OUT}" stroke-width="2"/>
    <rect x="102" y="55" width="20" height="18" fill="#fbf3e6" stroke="${OUT}" stroke-width="1.4"/>
    <g fill="#c9a983"><circle cx="91" cy="60" r="1.2"/><circle cx="96" cy="67" r="1.2"/><circle cx="128" cy="60" r="1.2"/><circle cx="133" cy="67" r="1.2"/></g>
  </g>
  <path d="M70 34 Q86 26 102 28" fill="none" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>
</svg>`,
    fass: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="fass-g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#33464f"/><stop offset=".35" stop-color="#7f97a2"/><stop offset=".7" stop-color="#4f6772"/><stop offset="1" stop-color="#2a3a42"/></linearGradient></defs>
  <path d="M58 22 L142 22 L142 98 C142 110 58 110 58 98 Z" fill="url(#fass-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M58 46 C58 56 142 56 142 46 M58 74 C58 84 142 84 142 74" fill="none" stroke="${OUT}" stroke-width="2.4"/>
  <path d="M58 43 C58 53 142 53 142 43 M58 71 C58 81 142 81 142 71" fill="none" stroke="#9db3bd" stroke-width="1.6" opacity=".7"/>
  <ellipse cx="100" cy="22" rx="42" ry="10" fill="#5d7682" stroke="${OUT}" stroke-width="2.8"/>
  <ellipse cx="100" cy="22" rx="33" ry="6.5" fill="none" stroke="#3a4d57" stroke-width="1.8"/>
  <ellipse cx="118" cy="21" rx="5" ry="2.4" fill="#2a3a42" stroke="${OUT}" stroke-width="1.4"/>
  <path d="M72 34 L72 94" stroke="#fff" stroke-width="5" opacity=".14" stroke-linecap="round"/>
  <path d="M120 58 q8 4 6 12 q-6 4 -10 -2 Z" fill="#8a4a22" opacity=".6"/>
  <path d="M150 104 Q152 110 150 114" stroke="#8ab0c0" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
    poster: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <g transform="rotate(4 100 60)">
    <path d="M40 12 L158 10 L162 34 L157 58 L163 84 L159 110 L46 110 L38 84 L44 58 L37 34 Z" fill="#e9e2c9" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse cx="126" cy="94" rx="24" ry="12" fill="#8fa6aa" opacity=".3"/>
    <ellipse cx="62" cy="40" rx="18" ry="22" fill="#8fa6aa" opacity=".22"/>
    <rect x="52" y="20" width="98" height="9" fill="#2c3a48"/>
    <text x="101" y="45" text-anchor="middle" font-family="monospace" font-weight="700" font-size="8.6" fill="#2c3a48" textLength="92" lengthAdjust="spacingAndGlyphs">HINWEISE SIND HILFE,</text>
    <text x="101" y="56" text-anchor="middle" font-family="monospace" font-weight="700" font-size="8.6" fill="#2c3a48" textLength="70" lengthAdjust="spacingAndGlyphs">KEINE LÖSUNGEN.</text>
    <text x="101" y="77" text-anchor="middle" font-family="monospace" font-weight="700" font-size="13" fill="#b2261d" textLength="86" lengthAdjust="spacingAndGlyphs">DENK SELBST.</text>
    <text x="101" y="92" text-anchor="middle" font-family="monospace" font-weight="700" font-size="8.6" fill="#2c3a48" textLength="84" lengthAdjust="spacingAndGlyphs">ABER NICHT ALLEIN.</text>
    <path d="M159 110 L146 110 L160 96 Z" fill="#cfc7ab" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>
  </g>
</svg>`,
    rohrbogen: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <path d="M62 104 L62 74 A44 44 0 0 1 106 30 L150 30" fill="none" stroke="${OUT}" stroke-width="36" stroke-linejoin="round"/>
  <path d="M62 104 L62 74 A44 44 0 0 1 106 30 L150 30" fill="none" stroke="#8f4f26" stroke-width="30"/>
  <path d="M54 104 L54 74 A52 52 0 0 1 106 22 L150 22" fill="none" stroke="#c98652" stroke-width="5" opacity=".7"/>
  <path d="M72 104 L72 76 A34 34 0 0 1 106 42 L150 42" fill="none" stroke="#5e3216" stroke-width="5" opacity=".6"/>
  <rect x="38" y="98" width="48" height="14" rx="2" fill="#6a3a1a" stroke="${OUT}" stroke-width="2.6"/>
  <g fill="#3a2010"><circle cx="46" cy="105" r="2.4"/><circle cx="78" cy="105" r="2.4"/></g>
  <path d="M148 12 L156 18 L148 24 L157 30 L148 36 L156 42 L148 48 L140 48 L140 12 Z" fill="#8f4f26" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <g fill="#5e3216" opacity=".7"><circle cx="84" cy="52" r="4"/><circle cx="112" cy="34" r="3"/><circle cx="64" cy="82" r="3.4"/></g>
  <path d="M166 22 l8 -6 M168 32 h10 M166 42 l8 6" stroke="#c8322a" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
    schluessel: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="schluessel-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#dfe6ea"/><stop offset=".5" stop-color="#93a3ad"/><stop offset="1" stop-color="#5b6a74"/></linearGradient></defs>
  <g fill="none" stroke="#e58a3a" stroke-width="2.6" stroke-linecap="round" opacity=".85"><path d="M118 34 q5 -6 0 -12 q-5 -6 0 -12 M134 40 q5 -6 0 -12 q-5 -6 0 -12 M150 48 q5 -6 0 -12 q-5 -6 0 -12"/></g>
  <g transform="rotate(-30 100 66)">
    <rect x="50" y="58" width="100" height="16" rx="4" fill="url(#schluessel-g)" stroke="${OUT}" stroke-width="2.6"/>
    <path d="M56 56 L50 46 L38 42 L24 46 L22 58 L38 58 L42 62 L42 70 L38 74 L22 74 L24 86 L38 90 L50 86 L56 76 Z" fill="url(#schluessel-g)" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="160" cy="66" r="15" fill="url(#schluessel-g)" stroke="${OUT}" stroke-width="2.6"/>
    <circle cx="160" cy="66" r="6.5" fill="#1d262c" stroke="${OUT}" stroke-width="2"/>
    <path d="M62 62 H140" stroke="#fff" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>
    <path d="M104 74 Q102 86 108 92" fill="none" stroke="#c8b98a" stroke-width="1.8"/>
    <g transform="rotate(12 118 98)"><rect x="98" y="88" width="40" height="18" rx="2" fill="#efe4c2" stroke="${OUT}" stroke-width="2"/>
      <path d="M104 95 q4 -4 8 0 t8 0 t8 0 M104 101 q3 -3 6 0 t6 0" fill="none" stroke="#7a8590" stroke-width="1.6" stroke-linecap="round"/></g>
  </g>
</svg>`,
    regenschirm: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="regenschirm-g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#4a545c"/><stop offset=".5" stop-color="#262c31"/><stop offset="1" stop-color="#14181b"/></linearGradient></defs>
  <g transform="rotate(16 100 62)">
    <path d="M100 12 L100 104" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>
    <path d="M100 12 L100 104" stroke="#8a7a66" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M100 102 q0 13 -10 13 q-9 0 -9 -9" fill="none" stroke="${OUT}" stroke-width="7" stroke-linecap="round"/>
    <path d="M100 102 q0 13 -10 13 q-9 0 -9 -9" fill="none" stroke="#9a5f2c" stroke-width="4" stroke-linecap="round"/>
    <path d="M22 66 C28 30 68 12 100 12 C132 12 172 30 178 66 C168 57 156 57 148 66 C140 57 126 57 118 66 C110 57 90 57 82 66 C74 57 60 57 52 66 C44 57 32 57 22 66 Z" fill="url(#regenschirm-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M100 12 L52 66 M100 12 L82 66 M100 12 L118 66 M100 12 L148 66" fill="none" stroke="#5a656d" stroke-width="1.6"/>
    <path d="M40 46 C52 30 70 22 88 19" fill="none" stroke="#fff" stroke-width="3" opacity=".22" stroke-linecap="round"/>
    <path d="M100 12 L100 3" stroke="${OUT}" stroke-width="3.4" stroke-linecap="round"/>
  </g>
  <g fill="#8ab0c0"><path d="M40 86 q3 6 0 9 q-3 -3 0 -9 Z"/><path d="M64 96 q3 6 0 9 q-3 -3 0 -9 Z"/><path d="M150 92 q3 6 0 9 q-3 -3 0 -9 Z"/></g>
</svg>`,
    socke: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="socke-g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#7a8288"/><stop offset=".5" stop-color="#a3abb1"/><stop offset="1" stop-color="#6f777d"/></linearGradient></defs>
  <path d="M72 14 L114 14 L114 58 C114 70 122 76 138 82 C160 90 162 110 140 110 L106 110 C86 110 72 98 72 80 Z" fill="url(#socke-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M72 78 C72 98 84 110 104 110 C92 104 86 94 88 80 Z" fill="#5d656b" opacity=".8"/>
  <path d="M136 82 C158 90 162 110 140 110 C150 104 150 92 136 82 Z" fill="#5d656b" opacity=".8"/>
  <rect x="69" y="10" width="48" height="18" rx="4" fill="#676f75" stroke="${OUT}" stroke-width="2.6"/>
  <g stroke="#4a5258" stroke-width="2"><path d="M78 12 V26 M86 12 V26 M94 12 V26 M102 12 V26 M110 12 V26"/></g>
  <path d="M80 36 V70" stroke="#fff" stroke-width="3" opacity=".2" stroke-linecap="round"/>
  <path d="M118 46 q10 2 12 10" fill="none" stroke="#8a9aa2" stroke-width="1.6" stroke-dasharray="2 4" stroke-linecap="round"/>
  <text x="150" y="40" text-anchor="middle" font-family="monospace" font-weight="700" font-size="22" fill="#8a9aa2">?</text>
  <path d="M98 112 Q100 117 98 120" stroke="#8ab0c0" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
    puzzleteil: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="puzzleteil-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4f8fcf"/><stop offset="1" stop-color="#9fcdea"/></linearGradient>
    <clipPath id="puzzleteil-c"><path d="M70 30 L94 30 C96 24 90 22 91 17 A9 9 0 1 1 109 17 C110 22 104 24 106 30 L130 30 L130 54 C136 56 138 50 143 51 A9 9 0 1 1 143 69 C138 70 136 64 130 66 L130 90 L106 90 C104 84 110 82 109 77 A9 9 0 1 0 91 77 C90 82 96 84 94 90 L70 90 L70 66 C76 64 78 70 83 69 A9 9 0 1 0 83 51 C78 50 76 56 70 54 Z"/></clipPath></defs>
  <g transform="rotate(10 104 56)">
    <path transform="translate(4 5)" d="M70 30 L94 30 C96 24 90 22 91 17 A9 9 0 1 1 109 17 C110 22 104 24 106 30 L130 30 L130 54 C136 56 138 50 143 51 A9 9 0 1 1 143 69 C138 70 136 64 130 66 L130 90 L106 90 C104 84 110 82 109 77 A9 9 0 1 0 91 77 C90 82 96 84 94 90 L70 90 L70 66 C76 64 78 70 83 69 A9 9 0 1 0 83 51 C78 50 76 56 70 54 Z" fill="#8a6a44" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M70 30 L94 30 C96 24 90 22 91 17 A9 9 0 1 1 109 17 C110 22 104 24 106 30 L130 30 L130 54 C136 56 138 50 143 51 A9 9 0 1 1 143 69 C138 70 136 64 130 66 L130 90 L106 90 C104 84 110 82 109 77 A9 9 0 1 0 91 77 C90 82 96 84 94 90 L70 90 L70 66 C76 64 78 70 83 69 A9 9 0 1 0 83 51 C78 50 76 56 70 54 Z" fill="url(#puzzleteil-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
    <g clip-path="url(#puzzleteil-c)" fill="#fff" opacity=".9"><ellipse cx="112" cy="42" rx="13" ry="6"/><ellipse cx="121" cy="38" rx="8" ry="5"/><ellipse cx="146" cy="62" rx="7" ry="4"/></g>
  </g>
</svg>`,
    gaestetasse: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="gaestetasse-g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#b9c2c8"/><stop offset=".4" stop-color="#ffffff"/><stop offset="1" stop-color="#aab4ba"/></linearGradient></defs>
  <path d="M128 44 C156 40 160 84 128 82" fill="none" stroke="${OUT}" stroke-width="13" stroke-linecap="round"/>
  <path d="M128 44 C156 40 160 84 128 82" fill="none" stroke="#e6ebee" stroke-width="8" stroke-linecap="round"/>
  <path d="M58 30 L136 30 L128 98 C126 106 68 106 66 98 Z" fill="url(#gaestetasse-g)" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <ellipse cx="97" cy="30" rx="39" ry="9" fill="#dfe5e8" stroke="${OUT}" stroke-width="2.6"/>
  <ellipse cx="97" cy="32" rx="30" ry="5" fill="#b4bec4"/>
  <path d="M60 40 L134 40" stroke="#4a9ce0" stroke-width="2.4" opacity=".9"/>
  <text x="97" y="78" text-anchor="middle" font-family="monospace" font-weight="700" font-size="20" fill="#3a82c4" letter-spacing="2" textLength="50" lengthAdjust="spacingAndGlyphs">GAST</text>
  <g stroke="#f2c26b" stroke-width="2.4" stroke-linecap="round"><path d="M152 22 v10 M147 27 h10"/><path d="M40 60 v8 M36 64 h8"/></g>
</svg>`,
    verbotsschild: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <g transform="rotate(-6 100 60)">
    <rect x="95" y="74" width="10" height="44" fill="#6a5a48" stroke="${OUT}" stroke-width="2.4"/>
    <rect x="26" y="16" width="148" height="62" rx="4" fill="#f1efe6" stroke="${OUT}" stroke-width="2.8"/>
    <rect x="33" y="23" width="134" height="48" rx="2" fill="none" stroke="#c8322a" stroke-width="3.2"/>
    <text x="100" y="45" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18" fill="#c8322a" letter-spacing="3" textLength="80" lengthAdjust="spacingAndGlyphs">ANGELN</text>
    <text x="100" y="65" text-anchor="middle" font-family="monospace" font-weight="700" font-size="18" fill="#c8322a" letter-spacing="2" textLength="100" lengthAdjust="spacingAndGlyphs">VERBOTEN</text>
    <path d="M174 16 L158 16 L174 32 Z" fill="#cfcbbd" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M30 74 C44 66 52 76 64 68" fill="none" stroke="#5f8a3a" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  </g>
  <path d="M40 0 L44 20" stroke="#dfe6ea" stroke-width="1.4"/>
  <path d="M44 20 q2 10 -5 10 q-6 0 -5 -7" fill="none" stroke="#b9c2c8" stroke-width="2.4" stroke-linecap="round"/>
</svg>`,
    flaschenpost: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="flaschenpost-g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd0a0"/><stop offset=".5" stop-color="#3f8a5a"/><stop offset="1" stop-color="#24553a"/></linearGradient></defs>
  <g transform="rotate(-22 100 60)">
    <rect x="62" y="48" width="60" height="24" rx="3" fill="#f3ecd6" stroke="${OUT}" stroke-width="1.8"/>
    <g stroke="#7a8590" stroke-width="1.6" stroke-linecap="round"><path d="M68 55 H98 M68 61 H108 M68 67 H92"/></g>
    <rect x="102" y="48" width="7" height="24" fill="#c8322a" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M40 40 H132 C146 42 150 52 162 53 L162 67 C150 68 146 78 132 80 H40 C32 80 26 74 26 66 V54 C26 46 32 40 40 40 Z" fill="url(#flaschenpost-g)" fill-opacity=".62" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
    <rect x="160" y="50" width="9" height="20" rx="2" fill="#3f8a5a" stroke="${OUT}" stroke-width="2.4"/>
    <rect x="169" y="53" width="13" height="14" rx="2" fill="#c9a66a" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M36 48 H126" stroke="#fff" stroke-width="3.4" opacity=".5" stroke-linecap="round"/>
  </g>
  <path d="M20 104 q10 -6 20 0 t20 0 t20 0" fill="none" stroke="#8ab0c0" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
</svg>`,
    gartenzwerg: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <path d="M132 80 L180 26" stroke="${OUT}" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M132 80 L180 26" stroke="#9a6a34" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M180 26 L180 82" stroke="#dfe6ea" stroke-width="1.3"/>
  <circle cx="180" cy="86" r="5" fill="#f1efe6" stroke="${OUT}" stroke-width="1.8"/><path d="M175 86 a5 5 0 0 1 10 0 Z" fill="#c8322a"/>
  <path d="M74 72 C64 86 64 102 70 110 L126 110 C132 102 132 86 122 72 Z" fill="#3a6a9a" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <ellipse cx="82" cy="110" rx="14" ry="7" fill="#4a3a2a" stroke="${OUT}" stroke-width="2.4"/>
  <ellipse cx="116" cy="110" rx="14" ry="7" fill="#4a3a2a" stroke="${OUT}" stroke-width="2.4"/>
  <path d="M116 80 L136 78" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/>
  <path d="M116 80 L136 78" stroke="#3a6a9a" stroke-width="7.5" stroke-linecap="round"/>
  <circle cx="137" cy="78" r="5.5" fill="#e8b990" stroke="${OUT}" stroke-width="2"/>
  <ellipse cx="98" cy="54" rx="19" ry="14" fill="#e8b990" stroke="${OUT}" stroke-width="2.6"/>
  <path d="M79 56 C76 82 90 98 98 100 C106 98 120 82 117 56 C110 66 86 66 79 56 Z" fill="#f4f1ea" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M90 68 Q98 74 106 68" fill="none" stroke="#b9b4a6" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="98" cy="58" r="5" fill="#dd9a78" stroke="${OUT}" stroke-width="1.8"/>
  <path d="M86 51 q3 -3 6 0 M104 51 q3 -3 6 0" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>
  <path d="M104 4 C92 20 80 32 74 46 C90 40 108 40 122 46 C120 30 112 18 104 4 Z" fill="#c8322a" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M88 26 q8 -4 14 2 q-6 6 -14 -2 Z M70 100 q10 -6 18 0 Z" fill="#5f8a3a" opacity=".85"/>
</svg>`,

    /* A placeholder for entries that keep their picture to themselves
       until it is their turn (see FPUI). */
    unbekannt: `
<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
  <rect x="62" y="16" width="76" height="88" rx="10" fill="none" stroke="#5d7684" stroke-width="3" stroke-dasharray="8 6"/>
  <text x="100" y="80" text-anchor="middle" font-family="monospace" font-weight="700" font-size="56" fill="#5d7684">?</text>
</svg>`,
  });

  /* The right boot is the left one, the other way round. */
  ART.stiefelrechts = ART.stiefel.replace(/stiefel-/g, 'stiefelrechts-')
    .replace(/(<svg[^>]*>)/, '$1<g transform="translate(200 0) scale(-1 1)">').replace('</svg>', '</g></svg>');

  function svg(id) { return ART[id] || ''; }

  return { svg, ids: () => Object.keys(ART) };
})();

if (typeof window !== 'undefined') window.FPArt = FPArt;
if (typeof module !== 'undefined') module.exports = FPArt;
