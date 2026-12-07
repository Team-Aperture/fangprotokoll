/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — ZIELDATEN, VERSCHLEIERT
 * Team_Aperture
 *
 * The same approach as Pausenprotokoll's js/zieldaten.js, with its own
 * prefix and salt, so a code made for one protocol never decodes in
 * the other.
 *
 * Whatever a static site can show, a visitor can find in its source.
 * So the Zieldaten are stored ENCODED (a string starting with "FP1:")
 * and decoded only at the moment the finale releases them. Make the
 * string with werkzeuge/zieldaten.html.
 *
 * Honest about what this is: obfuscation, not encryption. Someone who
 * reads this file and runs decode() in the console will get them. It
 * stops the casual peek and a text search, and nothing more.
 * ═══════════════════════════════════════════════════════════════
 */

const FPZieldaten = (() => {
  'use strict';

  /* ▼▼▼ ECHTE ZIELDATEN HIER EINTRAGEN ▼▼▼
     Replace the string below with the code from werkzeuge/zieldaten.html.
     The value shipped here is a PLACEHOLDER (it decodes to zeros).
     Never paste plain values here: see README → Zieldaten. */
  const ZIELDATEN = 'FP1:N9jcE2pSboalU5Mix2PtDa4y3mhAD/wKU/m/vi/I9w==';
  /* ▲▲▲ ECHTE ZIELDATEN HIER EINTRAGEN ▲▲▲ */

  const PREFIX = 'FP1:';
  const SALT = 'Fangprotokoll // Kühlbecken 4 // Riesenwels';

  /* A fixed byte stream: FNV-1a over the salt seeds an xorshift32. */
  function keystream(n) {
    let h = 2166136261;
    for (let i = 0; i < SALT.length; i++) {
      h ^= SALT.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const out = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      h ^= h << 13; h >>>= 0;
      h ^= h >>> 17;
      h ^= h << 5;  h >>>= 0;
      out[i] = h & 255;
    }
    return out;
  }

  function xor(bytes) {
    const k = keystream(bytes.length);
    return bytes.map((b, i) => b ^ k[i]);
  }

  function toB64(bytes) {
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return (typeof btoa === 'function') ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64');
  }
  function fromB64(s) {
    const bin = (typeof atob === 'function') ? atob(s) : Buffer.from(s, 'base64').toString('binary');
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function encode(text) {
    return PREFIX + toB64(xor(new TextEncoder().encode(String(text))));
  }

  function isEncoded(s) { return typeof s === 'string' && s.indexOf(PREFIX) === 0; }

  /* A damaged code says so rather than showing garbage as if it were
     a position. Plain text is refused as well: it would mean the
     values were pasted in readable form, which they must not be. */
  function decode(s) {
    if (!isEncoded(s)) return 'ZIELDATEN NICHT VERSCHLEIERT HINTERLEGT — BITTE DEN BETREIBER INFORMIEREN';
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(xor(fromB64(s.slice(PREFIX.length))));
      if (!text.trim()) throw new Error('empty');
      return text;
    } catch (_) {
      return 'ZIELDATEN BESCHÄDIGT — BITTE DEN BETREIBER INFORMIEREN';
    }
  }

  /* Called only by the finale and by the menu after a completion. */
  function reveal() { return decode(ZIELDATEN); }

  return { encode, decode, isEncoded, reveal, _stored: () => ZIELDATEN };
})();

if (typeof window !== 'undefined') window.FPZieldaten = FPZieldaten;
if (typeof module !== 'undefined') module.exports = FPZieldaten;
