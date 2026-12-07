/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — START
 * Team_Aperture
 *
 * Starts the game once the page is ready. If something essential is
 * missing (a very old browser, a blocked script), the page says so in
 * plain words instead of staying black.
 * ═══════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  function fail(err) {
    const box = document.createElement('div');
    box.className = 'noscript';
    box.setAttribute('role', 'alert');
    box.textContent = 'Das Fangprotokoll konnte nicht starten. Bitte die Seite neu laden oder einen aktuellen Browser verwenden.';
    document.body.appendChild(box);
    if (window.console && console.error) console.error(err);
  }

  function start() {
    try {
      if (typeof FPGame === 'undefined' || !document.createElement('canvas').getContext) throw new Error('missing');
      FPGame.boot();
    } catch (e) { fail(e); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
