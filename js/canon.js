/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — KANONWÄCHTER
 * Team_Aperture
 *
 * Adapted from Pausenprotokoll's js/canon.js (read, not modified).
 * Rules about what may be SAID, kept in one place so the dialogue
 * strip, the register and the test script apply the same list:
 *
 *   1. Nothing from our world that the Kalibrierungsanlage's world
 *      does not have. What the ending releases are Zieldaten in the
 *      sense of that world, and the game never explains them.
 *   2. The two units are R-3MI and V-TGM, and nothing else.
 *   3. Family-friendly, always.
 *
 * Every line that reaches the dialogue strip is checked at runtime
 * (problems are logged, never shown); tests/run.js checks every
 * player-facing string in the repository against the same patterns.
 * ═══════════════════════════════════════════════════════════════
 */

const FPCanon = (() => {
  'use strict';

  const OUT_OF_UNIVERSE = new RegExp('\\b(' + [
    'geo-?cach\\w*', 'cach(?:er|ern|en|es|ing)', 'caches?',
    'muggel\\w*', 'muggles?',
    'ftf', 'stf', 'ttf', 'tftc', 'dnf',
    'favori\\w*punkt\\w*', 'favou?rite points?',
    'gc-?codes?', 'gc[0-9a-z]{4,6}',
    'myster(?:y|ies)\\w*',
    'travel ?bugs?', 'geocoins?',
    'listings?', 'owner', 'checker',
    'needs maintenance',
    'log(?:buch|bücher|books?|eintrag)\\w*',
    'gps', 'terrain\\w*',
    'koordinat\\w*', 'coordinates?',
    'dose', 'döschen', 'container',
  ].join('|') + ')\\b', 'i');

  const NOT_THEIR_NAMES = /\b(remi|amanda)\b/i;

  // Not a profanity filter for the world, a tripwire for this script.
  const NOT_FAMILY_FRIENDLY = /\b(schei(?:ß|ss)\w*|verdammt\w*|arsch\w*|shit|damn\w*|fuck\w*|blut\w*|tot(?:e|en)?|töten|kill\w*)\b/i;

  function problems(text) {
    const t = String(text == null ? '' : text);
    const out = [];
    const m1 = t.match(OUT_OF_UNIVERSE);
    if (m1) out.push('Begriff aus unserer Welt: ' + m1[0]);
    const m2 = t.match(NOT_THEIR_NAMES);
    if (m2) out.push('Anrede ohne Bezeichnung: ' + m2[0]);
    const m3 = t.match(NOT_FAMILY_FRIENDLY);
    if (m3) out.push('Nicht familienfreundlich: ' + m3[0]);
    return out;
  }

  const LOGGED = [];
  function check(text, where) {
    const p = problems(text);
    if (p.length) {
      LOGGED.push({ where: where || '', text: String(text), problems: p });
      try { console.warn('[FANGPROTOKOLL] Kanon: ' + p.join('; ') + ' — "' + text + '"'); } catch (_) {}
    }
    return p;
  }

  return { OUT_OF_UNIVERSE, NOT_THEIR_NAMES, NOT_FAMILY_FRIENDLY, problems, check, logged: () => LOGGED.slice() };
})();

if (typeof window !== 'undefined') window.FPCanon = FPCanon;
if (typeof module !== 'undefined') module.exports = FPCanon;
