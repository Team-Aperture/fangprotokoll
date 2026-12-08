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
    <text x="144" y="95" text-anchor="middle" font-family="monospace" font-weight="700" font-size="15" fill="#b2261d" letter-spacing="1">WICHTIG</text>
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
    <text x="138" y="111" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="#2c3a48">0047-E</text>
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
    <text x="64" y="28" font-family="monospace" font-size="9" font-weight="700" fill="#2c3a48">VORDRUCK 7C/P-1</text>
    <g stroke="#9aa6ac" stroke-width="1.6"><path d="M64 38 H136 M64 48 H128 M64 58 H136 M64 68 H120 M64 78 H132 M64 88 H112"/></g>
    <g transform="rotate(-14 100 70)">
      <rect x="66" y="58" width="70" height="22" rx="2" fill="none" stroke="#b2261d" stroke-width="2.6"/>
      <text x="101" y="74" text-anchor="middle" font-family="monospace" font-weight="700" font-size="12" fill="#b2261d" letter-spacing="1">GENEHMIGT</text>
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
      <text x="100" y="48">TESTEN.</text><text x="100" y="66">MESSEN.</text><text x="101" y="84">VERBESSERN.</text></g>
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
    <text x="66" y="22" font-family="monospace" font-size="8" font-weight="700" fill="#3a4448">VORGANG: ÜBERGABE</text>
    <text x="66" y="32" font-family="monospace" font-size="7" fill="#7a3a2c">FREIGABE AUSSTEHEND</text>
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
  function svg(id) { return ART[id] || ''; }

  return { svg, ids: () => Object.keys(ART) };
})();

if (typeof window !== 'undefined') window.FPArt = FPArt;
if (typeof module !== 'undefined') module.exports = FPArt;
