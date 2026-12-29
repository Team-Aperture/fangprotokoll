/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — OBERFLÄCHE
 * Team_Aperture
 *
 * The parts of the screen that are real HTML: HUD, controls, the
 * spots on the water, the cue bubble, toasts and every overlay
 * (menu, register, help, settings, achievements, confirm, reveal,
 * Fangbescheid). This module renders and manages focus; it decides
 * nothing about the game. game.js calls it.
 *
 * Overlays are a stack. Opening one remembers what had focus and
 * moves focus inside; Tab stays inside; closing returns focus.
 * ═══════════════════════════════════════════════════════════════
 */

const FPUI = (() => {
  'use strict';

  const C = FPContent, M = FPModel;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const cm = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',') + ' cm';

  let el = {};
  const stack = [];          // [{ id, opener, onEscape, onClose }]
  const unviewed = new Set();
  let regFilter = 'alle', regSel = null;
  let lastSave = null;

  function init() {
    ['hud', 'hudPointsText', 'hudBar', 'hudCatches', 'hudGoal', 'controls', 'status', 'zonePicker', 'reel', 'warn', 'warnText',
     'tensionWord', 'meter', 'zLocker', 'zGut', 'zStraff', 'needle', 'loadBar', 'distLabel', 'distBar', 'distText',
     'btnPrimary', 'primaryLabel', 'primaryHint', 'btnSecondary', 'zoneLayer', 'cue', 'cueText', 'toasts',
     'liveRegion', 'liveAlert', 'title', 'titleActions', 'storageNote', 'menuList', 'registerLead', 'registerTabs',
     'registerGrid', 'registerDetail', 'helpBody', 'settingsList', 'achList', 'confirmTitle', 'confirmText',
     'confirmNo', 'confirmYes', 'aidText', 'aidNo', 'aidYes', 'revealCard', 'revealBody', 'revealNew', 'revealCat', 'revealRarity',
     'revealArt', 'revealName', 'revealLatin', 'revealSize', 'revealPoints', 'revealCount', 'revealBonus', 'revealRecord',
     'revealSystem', 'revealDesc', 'revealBtn', 'resTable', 'resNote', 'zieldatenBox', 'zdValue', 'zdHint',
     'resContinue', 'resCopy', 'resMenu', 'pausedResume'].forEach(id => { el[id] = $(id); });

    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => {
      const ov = b.closest('.overlay');
      if (ov) close(ov.id);
    }));
    document.addEventListener('keydown', trapTab, true);

    // the catch card: if its text is longer than the screen, it scrolls
    // under a button that stays put
    el.revealBody.addEventListener('scroll', revealFit, { passive: true });
    window.addEventListener('resize', () => { if (!$('reveal').hidden) revealFit(); });
    // a late web font changes how long the text is
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!$('reveal').hidden) revealFit(); }).catch(() => {});
    window.addEventListener('resize', () => { if (regSel && !$('register').hidden && !el.registerDetail.hidden) placeDetail(); });
    $('reveal').addEventListener('keydown', (ev) => {
      const b = el.revealBody;
      if (b.scrollHeight - b.clientHeight < 2) return;
      const step = { ArrowDown: 48, ArrowUp: -48, PageDown: b.clientHeight * 0.8, PageUp: -b.clientHeight * 0.8, Home: -1e6, End: 1e6 }[ev.key];
      if (step) { b.scrollTop += step; ev.preventDefault(); }
    });
  }

  /* ═══ OVERLAY STACK ═══════════════════════════════════════════ */
  function focusables(root) {
    return Array.from(root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
      .filter(n => !n.disabled && !n.hidden && n.offsetParent !== null && !n.closest('[hidden]'));
  }

  function open(id, opts) {
    opts = opts || {};
    const node = $(id);
    if (!node) return;
    const existing = stack.findIndex(s => s.id === id);
    if (existing >= 0) stack.splice(existing, 1);
    stack.push({ id, opener: document.activeElement, onEscape: opts.onEscape, onClose: opts.onClose });
    node.hidden = false;
    document.body.classList.add('overlay-open');
    holdToasts();
    const f = opts.focus ? $(opts.focus) : focusables(node)[0];
    if (f) try { f.focus({ preventScroll: true }); } catch (_) { f.focus(); }
    const sheet = node.querySelector('.sheet');
    if (sheet) sheet.scrollTop = 0;
  }

  function close(id) {
    const i = stack.findIndex(s => s.id === id);
    const node = $(id);
    if (node) node.hidden = true;
    if (i < 0) return;
    const s = stack.splice(i, 1)[0];
    if (!stack.length) document.body.classList.remove('overlay-open');
    if (s.opener && document.contains(s.opener) && s.opener.offsetParent !== null) {
      try { s.opener.focus({ preventScroll: true }); } catch (_) {}
    } else if (stack.length) {
      const f = focusables($(stack[stack.length - 1].id))[0];
      if (f) f.focus();
    }
    if (s.onClose) s.onClose();
  }

  function closeAll() { while (stack.length) close(stack[stack.length - 1].id); }
  function top() { return stack.length ? stack[stack.length - 1].id : null; }
  function isOpen(id) { return stack.some(s => s.id === id); }
  function count() { return stack.length; }

  function escape() {
    const s = stack[stack.length - 1];
    if (!s) return false;
    if (s.onEscape === false) return true;
    if (typeof s.onEscape === 'function') { s.onEscape(); return true; }
    close(s.id);
    return true;
  }

  function trapTab(e) {
    if (e.key !== 'Tab' || !stack.length) return;
    const root = $(top());
    const list = focusables(root);
    if (!list.length) { e.preventDefault(); return; }
    const first = list[0], last = list[list.length - 1];
    if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ═══ ANNOUNCE / TOAST ════════════════════════════════════════ */
  function announce(text, assertive) {
    const n = assertive ? el.liveAlert : el.liveRegion;
    n.textContent = '';
    // a fresh text node so repeated messages are read again
    requestAnimationFrame(() => { n.textContent = text; });
  }

  /* Toasts wait while any overlay is open (the game is paused then), so
     they never cover a card or a sheet; the ones already showing go back
     in line and are not read out twice. */
  const toastQueue = [];
  function covered() { return stack.length > 0; }
  function toast(title, text, kind, secs, said) {
    const args = [title, text, kind, secs, said];
    if (covered()) { toastQueue.push(args); return; }
    const t = document.createElement('div');
    t.className = 'toast' + (kind ? ' toast-' + kind : '');
    t.innerHTML = '<b>' + esc(title) + '</b>' + esc(text || '');
    t._args = [title, text, kind, secs, true];
    el.toasts.appendChild(t);
    while (el.toasts.children.length > 3) el.toasts.removeChild(el.toasts.firstChild);
    t._life = secs || 4.5;
    if (!said) announce(title + ': ' + (text || ''));
  }
  function holdToasts() {
    const shown = Array.from(el.toasts.children);
    shown.forEach(t => t.remove());
    toastQueue.unshift(...shown.filter(t => t._life > 1).map(t => t._args));
  }
  let toastGap = 0;
  function tickToasts(dt) {
    toastGap -= dt;
    if (toastQueue.length && !covered() && toastGap <= 0) { toast.apply(null, toastQueue.shift()); toastGap = 0.35; }
    Array.from(el.toasts.children).forEach(t => {
      t._life -= dt;
      if (t._life <= 0) t.remove();
      else if (t._life < 0.4) t.style.opacity = String(t._life / 0.4);
    });
  }

  /* ═══ HUD ═════════════════════════════════════════════════════ */
  let shownPoints = -1;
  function hud(save) {
    lastSave = save;
    const run = save.run;
    const p = run.points;
    if (p !== shownPoints) {
      el.hudPointsText.textContent = fmt(p) + ' / ' + fmt(M.TARGET);
      el.hudBar.style.width = Math.min(100, (p / M.TARGET) * 100) + '%';
      el.hudBar.parentNode.classList.toggle('done', p >= M.TARGET);
      if (shownPoints >= 0 && p > shownPoints) { el.hud.classList.add('bump'); setTimeout(() => el.hud.classList.remove('bump'), 900); }
      shownPoints = p;
    }
    el.hudCatches.textContent = String(run.catches + (run.boss.done ? 1 : 0));
  }
  function goal(text) { if (el.hudGoal.textContent !== text) el.hudGoal.textContent = text; }
  function showChrome(hudOn, controlsOn) {
    el.hud.classList.toggle('hidden', !hudOn);
    el.controls.classList.toggle('hidden', !controlsOn);
  }

  /* ═══ CONTROLS ════════════════════════════════════════════════ */
  function status(text) { if (el.status.textContent !== text) el.status.textContent = text; }

  let pKind = '', pLabel = '';
  function primary(kind, label, hint, pressed) {
    if (kind !== pKind) { el.btnPrimary.dataset.kind = kind; pKind = kind; }
    if (label !== pLabel) { el.primaryLabel.textContent = label; pLabel = label; }
    const h = hint == null ? '' : hint;
    if (el.primaryHint.textContent !== h) el.primaryHint.textContent = h;
    if (pressed == null) el.btnPrimary.removeAttribute('aria-pressed');
    else el.btnPrimary.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    el.btnPrimary.disabled = kind === 'none';
  }
  function held(on) { el.btnPrimary.classList.toggle('held', !!on); }
  /* The automatic brake is giving line: shown on the button, without
     changing what the button says the player asked for. */
  let brakingNow = false;
  function braking(on) {
    on = !!on;
    if (on === brakingNow) return false;
    brakingNow = on;
    el.btnPrimary.classList.toggle('braking', on);
    return true;
  }
  function secondary(label) {
    if (!label) { el.btnSecondary.classList.add('hidden'); return; }
    el.btnSecondary.classList.remove('hidden');
    if (el.btnSecondary.textContent !== label) el.btnSecondary.textContent = label;
  }

  /* Zone picker (bottom) and zone marks (on the water): one choice, two places. */
  let zonesBuilt = false;
  function buildZones(onPick) {
    if (zonesBuilt) return;
    zonesBuilt = true;
    C.ZONES.forEach(z => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'zone-opt'; b.setAttribute('role', 'radio');
      b.dataset.zone = z.id;
      b.setAttribute('aria-label', z.name + '. ' + z.hint + ' Taste ' + z.key + '.');
      b.innerHTML = '<span class="zo-name">' + esc(z.name.toUpperCase()) + '</span><span class="zo-key" aria-hidden="true">TASTE ' + z.key + '</span>';
      b.addEventListener('click', () => onPick(z.id, 'picker'));
      el.zonePicker.appendChild(b);

      const m = document.createElement('button');
      m.type = 'button'; m.className = 'zone-mark'; m.dataset.zone = z.id;
      m.setAttribute('aria-label', 'Stelle ' + z.name);
      m.tabIndex = -1;    // the radio group below is the keyboard path; this is for fingers and mice
      m.innerHTML = '<span class="zm-dot" aria-hidden="true"></span><span class="zm-label">' + esc(z.name) + '</span>';
      m.addEventListener('click', () => onPick(z.id, 'mark'));
      el.zoneLayer.appendChild(m);
    });
  }
  function zones(selected, visible) {
    el.zonePicker.classList.toggle('hidden', !visible);
    el.zonePicker.querySelectorAll('.zone-opt').forEach(b => {
      const on = b.dataset.zone === selected;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    el.zoneLayer.querySelectorAll('.zone-mark').forEach(m => m.setAttribute('aria-pressed', m.dataset.zone === selected ? 'true' : 'false'));
    el.zoneLayer.classList.toggle('hidden', !visible);
  }
  function focusZone(id) { const b = el.zonePicker.querySelector('[data-zone="' + id + '"]'); if (b) b.focus(); }
  let lastPlace = '';
  function placeZones(L) {
    if (!L) return;
    const key = Object.values(L.zones).map(p => p.x.toFixed(0) + ',' + p.y.toFixed(0)).join(';');
    if (key === lastPlace) return;
    lastPlace = key;
    el.zoneLayer.querySelectorAll('.zone-mark').forEach(m => {
      const p = L.zones[m.dataset.zone];
      m.style.left = p.x + 'px'; m.style.top = (p.y - 26) + 'px';
    });
  }

  function reelPanel(on) { el.reel.hidden = !on; }

  /* The meter: zones scale with the current assist level. */
  const SPAN = 1.1;
  let meterKey = '';
  function meter(f) {
    const lo = M.TUNE.lo, hi = f.hi;
    const k = lo.toFixed(2) + hi.toFixed(2);
    if (k !== meterKey) {
      meterKey = k;
      el.zLocker.style.width = (lo / SPAN * 100) + '%';
      el.zGut.style.width = ((hi - lo) / SPAN * 100) + '%';
      el.zStraff.style.width = ((SPAN - hi) / SPAN * 100) + '%';
    }
    const x = Math.max(0, Math.min(1, f.T / SPAN));
    el.needle.style.transform = 'translateX(' + (x * el.meter.clientWidth).toFixed(1) + 'px)';
    const z = f.zoneOfTension;
    const word = z === 'straff' ? 'ZU STRAFF' : z === 'locker' ? 'LOCKER' : 'GUT';
    if (el.tensionWord.textContent !== word) {
      el.tensionWord.textContent = word;
      el.meter.setAttribute('aria-valuetext', word);
    }
    el.meter.setAttribute('aria-valuenow', String(Math.round(x * 100)));
    el.meter.classList.toggle('over', z === 'straff');
    el.loadBar.style.width = Math.min(100, (f.overload / f.grace) * 100) + '%';
    const label = f.boss ? 'ABSCHNITT ' + f.phase + '/3' : 'SCHNUR';
    if (el.distLabel.textContent !== label) el.distLabel.textContent = label;
    el.distBar.style.width = (f.P * 100).toFixed(1) + '%';
    el.distText.textContent = Math.floor(f.P * 100) + ' %';
  }

  let warnState = null;
  function warn(state) {
    if (state === warnState) return;
    warnState = state;
    el.warn.hidden = !state;
    el.warn.classList.toggle('active', state === 'surge');
    el.warn.classList.toggle('brake', state === 'brake');
    // the manual warning is an alert; the brake banner is visual only,
    // the polite status line carries its message (no double reading)
    if (state === 'brake') { el.warn.removeAttribute('role'); el.warn.setAttribute('aria-hidden', 'true'); }
    else { el.warn.setAttribute('role', 'alert'); el.warn.removeAttribute('aria-hidden'); }
    el.warnText.textContent = state === 'surge' ? 'ER ZIEHT — SCHNUR GEBEN!'
      : state === 'brake' ? 'LEINENBREMSE AKTIV — Schnur wird automatisch gegeben'
      : 'ZUG KOMMT — LOSLASSEN!';
  }

  /* The cue bubble near the float or the fish, kept inside the water area. */
  function cue(text, kind, x, y, bounds) {
    if (!text) { el.cue.classList.remove('on'); return; }
    if (el.cueText.textContent !== text) el.cueText.textContent = text;
    el.cue.classList.add('on');
    el.cue.classList.toggle('warn', kind === 'warn');
    el.cue.classList.toggle('surge', kind === 'surge');
    el.cue.classList.toggle('brake', kind === 'brake');
    const w = el.cue.offsetWidth || 120, h = el.cue.offsetHeight || 44;
    const minY = (bounds && bounds.top || 0) + 6, maxY = (bounds && bounds.bottom || window.innerHeight) - h - 6;
    const cx = Math.max(6, Math.min(window.innerWidth - w - 6, x - w / 2));
    const cy = Math.max(minY, Math.min(maxY, y - h - 34));
    el.cue.style.transform = 'translate(' + cx.toFixed(0) + 'px,' + cy.toFixed(0) + 'px)';
  }

  /* ═══ TITLE / MENU ════════════════════════════════════════════ */
  function renderButtons(container, items) {
    container.innerHTML = '';
    items.forEach(it => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ka-btn' + (it.cls ? ' ' + it.cls : '');
      b.textContent = it.label;
      if (it.id) b.id = it.id;
      if (it.dialog) b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', it.on);
      container.appendChild(b);
    });
  }
  function showTitle(items, note) {
    renderButtons(el.titleActions, items);
    el.storageNote.classList.toggle('hidden', !note);
    if (note) el.storageNote.textContent = note;
    $('title').hidden = false;
    const f = el.titleActions.querySelector('button');
    if (f) f.focus({ preventScroll: true });
  }
  function hideTitle() { $('title').hidden = true; }
  function renderMenu(items) { renderButtons(el.menuList, items); }

  /* ═══ FANGREGISTER ════════════════════════════════════════════
     Fifty regular entries, in a fixed order, so that a silhouette
     keeps its place from the first look to the last catch. Three
     kinds of entry keep their picture to themselves until it is their
     turn: the Anomalie, and the two that cannot bite yet (see
     FPModel.eligible). Optional Sonderfunde appear only once found:
     no empty slots to chase. */
  const TABS = [
    { id: 'alle', label: 'ALLE', test: e => !e.special && e.cat !== 'anomalie', count: true },
    { id: 'fisch', label: 'FISCHE', test: e => e.cat === 'fisch', count: true },
    { id: 'fund', label: 'FUNDSTÜCKE', test: e => e.cat === 'fund' && !e.special, count: true },
    { id: 'anomalie', label: 'ANOMALIE', test: e => e.cat === 'anomalie' },
    { id: 'sonder', label: 'SONDERFUNDE', test: e => !!e.special, only: run => M.specialCount(run) > 0 },
  ];
  function zoneHint(e) {
    if (e.cat === 'anomalie') return 'Beckenmitte';
    const best = Object.entries(e.zones).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]);
    return best.map(([z]) => C.ZONES.find(x => x.id === z).name).slice(0, 2).join(', ');
  }
  /* What an unknown entry may say about itself. */
  function whereHint(run, e) {
    if (e.cat === 'anomalie') return run.boss.announced ? 'Wartet in der Beckenmitte' : 'Ungeklärt';
    if (e.postOnly && !run.completed) return 'Erst nach dem Abschluss';
    if (!M.eligible(run, e)) return 'Zeigt sich erst später';
    return 'Meist: ' + zoneHint(e);
  }
  function secret(run, e) { return e.cat === 'anomalie' || !M.eligible(run, e); }
  function markNew(id) { unviewed.add(id); }

  /* fresh: the register has just been opened (not merely redrawn), so it
     starts at the top with nothing unfolded. */
  function renderRegister(save, fresh) {
    lastSave = save;
    if (fresh) regSel = null;
    const run = save.run;
    const n = M.discoveredCount(run, false), total = M.REGULAR.length;
    const boss = M.seen(run, M.BOSS_ID), extra = M.specialCount(run);
    el.registerLead.textContent = 'Registriert: ' + n + ' / ' + total + ' reguläre Einträge · Anomalie ' + (boss ? 'registriert' : 'separat') +
      (extra ? ' · ' + extra + (extra === 1 ? ' Sonderfund (optional)' : ' Sonderfunde (optional)') : '') + '.' +
      (n < total ? ' Unbekannte Einträge zeigen, wo sie meist zu finden sind.' : ' Lückenlos.');
    el.registerTabs.innerHTML = '';
    const tabs = TABS.filter(t => !t.only || t.only(run));
    if (!tabs.some(t => t.id === regFilter)) regFilter = 'alle';
    tabs.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', t.id === regFilter ? 'true' : 'false');
      let label = t.label;
      if (t.count) {
        const list = M.REGULAR.filter(t.test);
        const have = list.filter(e => M.seen(run, e.id)).length;
        label += ' ' + have + '/' + list.length;
        b.setAttribute('aria-label', t.label + ': ' + have + ' von ' + list.length + ' registriert');
      }
      b.textContent = label;
      b.addEventListener('click', () => { regFilter = t.id; regSel = null; renderRegister(save); el.registerTabs.querySelector('[aria-selected="true"]').focus(); });
      el.registerTabs.appendChild(b);
    });
    const filt = tabs.find(t => t.id === regFilter).test;
    // the panel with the details lives inside the grid, next to its card;
    // park it outside while the cards are rebuilt
    el.registerGrid.after(el.registerDetail);
    el.registerGrid.innerHTML = '';
    el.registerGrid.setAttribute('role', 'group');
    el.registerGrid.setAttribute('aria-label', 'Einträge');
    C.ENTRIES.filter(filt).filter(e => !e.special || M.seen(run, e.id)).forEach(e => {
      const r = run.register[e.id];
      const known = !!(r && r.count > 0);
      const hide = !known && secret(run, e);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'reg-card' + (known ? '' : ' unknown') + (hide ? ' secret' : '');
      b.setAttribute('aria-expanded', 'false');
      b.dataset.id = e.id;
      const name = known ? e.name : '???';
      const meta = known ? (r.count + '× · ' + (e.cat === 'fund' ? 'geborgen' : 'bis ' + cm(r.best))) : whereHint(run, e);
      b.setAttribute('aria-label', (known ? e.name + ', ' + C.CATS[e.cat].label + ', ' + r.count + ' mal registriert'
                                          : 'Unbekannter Eintrag, ' + C.CATS[e.cat].label + '. ' + whereHint(run, e)) +
                                   (unviewed.has(e.id) ? ', neu' : ''));
      b.innerHTML = '<span class="reg-art" aria-hidden="true">' + FPArt.svg(hide ? 'unbekannt' : e.id) + '</span>' +
        '<span class="reg-name">' + esc(name) + '</span><span class="reg-meta">' + esc(meta) + '</span>' +
        (unviewed.has(e.id) ? '<span class="reg-new" aria-hidden="true">NEU</span>' : '');
      // a second press on the same card folds the details away again
      b.addEventListener('click', () => { regSel = regSel === e.id ? null : e.id; renderDetail(save, true); });
      el.registerGrid.appendChild(b);
    });
    renderDetail(save);
  }

  /* The conversation of the first catch, to read again at leisure. */
  function talkHtml(lines) {
    if (!lines || !lines.length) return '';
    const q = { 'R-3MI': ['„', '“'], 'V-TGM': ['“', '”'], 'SYSTEM': ['', ''] };
    return '<div class="rd-talk"><h4>BEIM ERSTEN FANG</h4>' + lines.map(l => {
      const m = q[l.s] || q.SYSTEM;
      return '<p class="rd-line" data-speaker="' + esc(l.s) + '"><b>' + esc(l.s) + '</b> <span' + (l.s === 'V-TGM' ? ' lang="en"' : '') + '>' +
        esc(m[0] + l.t + m[1]) + '</span>' + (l.sub ? ' <i>' + esc(l.sub) + '</i>' : '') + '</p>';
    }).join('') + '</div>';
  }

  /* The details open in place: under the row of the card that was pressed,
     across the whole width. With 50 cards a panel at the very end of the
     list would be a long way from the card it belongs to. */
  function placeDetail() {
    const d = el.registerDetail, grid = el.registerGrid;
    const card = regSel ? grid.querySelector('.reg-card[data-id="' + regSel + '"]') : null;
    grid.after(d);                                   // out of the grid, so that the rows can be read
    if (!card) return null;
    // not laid out (the register is closed): rows cannot be read yet, so stay
    // with the card; registerOpened() sorts it out once the list is visible
    if (card.offsetParent === null) { card.after(d); return card; }
    let last = card;
    for (let n = card.nextElementSibling; n && n.offsetTop === card.offsetTop; n = n.nextElementSibling) last = n;
    last.after(d);
    return card;
  }

  function renderDetail(save, byUser) {
    const d = el.registerDetail;
    const run = save.run;
    el.registerGrid.querySelectorAll('.reg-card').forEach(c => {
      const on = c.dataset.id === regSel;
      c.classList.toggle('open', on);
      c.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    const e = regSel ? M.BY_ID[regSel] : null;
    if (!e || !placeDetail()) { regSel = null; d.hidden = true; d.innerHTML = ''; el.registerGrid.after(d); return; }
    const r = run.register[regSel];
    const known = !!(r && r.count > 0);
    d.hidden = false;
    d.setAttribute('role', 'region');
    d.setAttribute('aria-live', 'polite');
    d.setAttribute('aria-label', known ? 'Eintrag: ' + e.name : 'Unbekannter Eintrag');
    const fold = '<button class="ka-btn small rd-close" type="button">ZUKLAPPEN</button>';
    if (!known) {
      const hide = secret(run, e);
      d.innerHTML = '<div class="rd-art' + (hide ? '' : ' rd-shadow') + '" aria-hidden="true">' + FPArt.svg(hide ? 'unbekannt' : e.id) + '</div>' +
        '<div><h3>Noch nicht registriert</h3><p class="rd-sys">' + esc(C.CATS[e.cat].label) + ' · ' + esc(C.RARITY[e.rarity].icon + ' ' + C.RARITY[e.rarity].label) + '</p>' +
        '<p class="rd-desc">' + esc(whereHint(run, e)) + '.</p>' + fold + '</div>';
    } else {
      d.innerHTML = '<div class="rd-art" aria-hidden="true">' + FPArt.svg(e.id) + '</div>' +
        '<div><h3>' + esc(e.name) + '</h3><p class="rd-latin">' + esc(e.latin) + '</p>' +
        '<p class="rd-sys">' + esc(e.system) + '</p><p class="rd-desc">' + esc(e.desc) + '</p>' +
        '<p class="rd-stats">' + esc(C.CATS[e.cat].label) + ' · ' + esc(C.RARITY[e.rarity].icon + ' ' + C.RARITY[e.rarity].label) +
        ' · ' + r.count + '× registriert' + (e.cat !== 'fund' && r.best ? ' · Bestmaß ' + cm(r.best) : '') + ' · Erstfang Nr. ' + r.first + '</p>' +
        talkHtml(e.first) + fold + '</div>';
    }
    const id = regSel;
    d.querySelector('.rd-close').addEventListener('click', () => {
      regSel = null; renderDetail(save);
      const c = el.registerGrid.querySelector('.reg-card[data-id="' + id + '"]');
      if (c) { try { c.focus({ preventScroll: true }); } catch (_) { c.focus(); } if (c.scrollIntoView) c.scrollIntoView({ block: 'nearest' }); }
    });
    // only when someone asked for it: bring the panel into view (a tall one from its top)
    if (byUser && d.scrollIntoView) d.scrollIntoView({ block: 'nearest' });
  }
  function registerOpened() {
    if (regSel && !el.registerDetail.hidden) placeDetail();
    setTimeout(() => unviewed.clear(), 0);
  }

  /* ═══ HILFE ═══════════════════════════════════════════════════ */
  function renderHelp() {
    el.helpBody.innerHTML = C.HELP.map(s => {
      let html = '<h3>' + esc(s.h.toUpperCase()) + '</h3>' + s.p.map(p => '<p>' + esc(p) + '</p>').join('');
      if (s.h === 'Die Spannungsanzeige') {
        html += '<div class="help-meter" aria-hidden="true"><div class="z-locker" style="width:23%">LOCKER</div><div class="z-gut" style="width:47%">GUT</div><div class="z-straff" style="width:30%">ZU STRAFF</div></div>';
      }
      return html;
    }).join('');
  }

  /* ═══ EINSTELLUNGEN ═══════════════════════════════════════════ */
  const SETTINGS = [
    { key: 'sound', name: 'Geräusche', desc: 'Effekte und Umgebung. Jedes Geräusch hat auch ein sichtbares Zeichen.',
      opts: [[true, 'AN'], [false, 'AUS']] },
    { key: 'music', name: 'Musik', desc: 'Wird während Gesprächen leiser.', opts: [[true, 'AN'], [false, 'AUS']] },
    { key: 'reelMode', name: 'Einholen', desc: '„Halten“: gedrückt halten. „Umschalten“: einmal tippen für an, nochmal für aus.',
      opts: [['hold', 'HALTEN'], ['toggle', 'UMSCHALTEN']] },
    { key: 'motion', name: 'Bewegung', desc: '„System“ folgt der Einstellung des Geräts. „Reduziert“ beruhigt Wellen, Wippen und Animationen.',
      opts: [['auto', 'SYSTEM'], ['reduced', 'REDUZIERT'], ['full', 'VOLL']] },
    { key: 'assist', name: 'Angelhilfe', desc: '„Automatisch“ hilft nach Schwierigkeiten. „Immer an“: breiterer Bereich GUT, sanftere Züge, längere Warnungen.',
      opts: [['auto', 'AUTOMATISCH'], ['on', 'IMMER AN']] },
    { key: 'brake', name: 'Leinenbremse', desc: 'Lässt bei Zügen und zu straffer Schnur automatisch los.',
      opts: [[false, 'AUS'], [true, 'AN']] },
  ];
  function renderSettings(save, onChange) {
    el.settingsList.innerHTML = '';
    SETTINGS.forEach(s => {
      const row = document.createElement('div');
      row.className = 'setting';
      const id = 'set-' + s.key;
      row.innerHTML = '<div><div class="setting-name" id="' + id + '-n">' + esc(s.name) + '</div><div class="setting-desc" id="' + id + '-d">' + esc(s.desc) + '</div></div>';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ka-btn small'; b.id = id;
      b.setAttribute('aria-describedby', id + '-d');
      const label = () => {
        const i = s.opts.findIndex(o => o[0] === save.settings[s.key]);
        const o = s.opts[i < 0 ? 0 : i];
        b.textContent = o[1];
        b.setAttribute('aria-label', s.name + ': ' + o[1] + '. Ändern.');
      };
      label();
      b.addEventListener('click', () => {
        const i = s.opts.findIndex(o => o[0] === save.settings[s.key]);
        const nv = s.opts[(i + 1) % s.opts.length][0];
        save.settings[s.key] = nv;
        label();
        onChange(s.key, nv);
      });
      row.appendChild(b);
      el.settingsList.appendChild(row);
    });
  }

  /* ═══ ERFOLGE ═════════════════════════════════════════════════ */
  function renderAchievements(save) {
    const got = save.perm.achievements;
    const n = C.ACHIEVEMENTS.filter(a => got[a.id]).length;
    el.achList.innerHTML = C.ACHIEVEMENTS.map(a => {
      const g = !!got[a.id];
      return '<li class="ach' + (g ? ' got' : '') + '"><span class="ach-mark" aria-hidden="true">' + (g ? '✔' : '○') + '</span>' +
        '<div><div class="ach-name">' + esc(a.name) + '</div><div class="ach-desc">' + esc(g || !a.hint ? a.desc : a.hint) + '</div>' +
        '<div class="ach-state">' + (g ? 'ERREICHT' : 'OFFEN') + '</div></div></li>';
    }).join('');
    el.achList.setAttribute('aria-label', n + ' von ' + C.ACHIEVEMENTS.length + ' Erfolgen erreicht');
  }

  /* ═══ CONFIRM / AID ═══════════════════════════════════════════ */
  function confirm(title, text, yesLabel, onYes, onNo) {
    $('confirmTitle').textContent = title;
    el.confirmText.textContent = text;
    el.confirmYes.textContent = yesLabel || 'JA';
    const cleanup = () => { el.confirmYes.onclick = null; el.confirmNo.onclick = null; };
    el.confirmYes.onclick = () => { cleanup(); close('confirm'); onYes && onYes(); };
    el.confirmNo.onclick = () => { cleanup(); close('confirm'); onNo && onNo(); };
    open('confirm', { focus: 'confirmNo', onEscape: () => el.confirmNo.onclick() });
  }

  function aid(text, onYes, onNo) {
    el.aidText.textContent = text;
    el.aidYes.onclick = () => { close('aid'); onYes && onYes(); };
    el.aidNo.onclick = () => { close('aid'); onNo && onNo(); };
    open('aid', { focus: 'aidYes', onEscape: () => el.aidNo.onclick() });
  }

  /* ═══ REVEAL ══════════════════════════════════════════════════ */
  /* Marks the card while text is still waiting below the fold. */
  function revealFit() {
    const b = el.revealBody;
    const rest = b.scrollHeight - b.clientHeight - b.scrollTop;
    el.revealCard.classList.toggle('more', rest > 2);
    // a text that scrolls can be reached and moved with the keyboard
    if (b.scrollHeight - b.clientHeight > 2) { b.tabIndex = 0; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Angaben zum Fang'); }
    else { b.removeAttribute('tabindex'); b.removeAttribute('role'); b.removeAttribute('aria-label'); }
  }

  function reveal(res, size, onBtn) {
    const e = res.entry;
    const rar = C.RARITY[e.rarity];
    el.revealCard.classList.toggle('legend', e.cat === 'anomalie');
    el.revealNew.hidden = !res.isNew;
    el.revealCat.textContent = C.CATS[e.cat].label;
    el.revealRarity.textContent = rar.icon + ' ' + rar.label;
    el.revealRarity.className = 'badge r-' + e.rarity;
    el.revealArt.innerHTML = FPArt.svg(e.id);
    el.revealName.textContent = e.name;
    el.revealLatin.textContent = e.latin || '';
    el.revealSize.textContent = cm(size);
    el.revealPoints.textContent = '+' + fmt(res.gained);
    el.revealCount.textContent = res.count + '×';
    if (res.bonus) {
      el.revealBonus.hidden = false;
      el.revealBonus.textContent = 'PROTOKOLLZUSCHLAG +' + fmt(res.bonus) + ' · STAND ' + fmt(res.points);
    } else if (res.crossed) {
      el.revealBonus.hidden = false;
      el.revealBonus.textContent = 'ZIELWERT ERREICHT · ' + fmt(res.points) + ' FANGPUNKTE';
    } else el.revealBonus.hidden = true;
    el.revealRecord.hidden = !res.record;
    if (res.record) el.revealRecord.textContent = '★ NEUER PERSÖNLICHER REKORD! ' + cm(res.prevBest) + ' → ' + cm(size);
    el.revealSystem.textContent = e.system;
    el.revealDesc.textContent = e.desc;
    el.revealBtn.textContent = e.cat === 'fund' ? 'IN DIE FUNDKISTE' : 'FREILASSEN';
    el.revealBtn.onclick = () => { el.revealBtn.onclick = null; close('reveal'); onBtn(); };
    open('reveal', { focus: 'revealBtn', onEscape: () => el.revealBtn.onclick && el.revealBtn.onclick() });
    el.revealBody.scrollTop = 0;
    revealFit();
    announce((res.isNew ? 'Neu registriert: ' : 'Registriert: ') + e.name + '. ' + cm(size) + '. Plus ' + res.gained + ' Fangpunkte' +
      (res.bonus ? ', Protokollzuschlag plus ' + res.bonus : '') + '. Stand ' + res.points + '.' +
      (res.record ? ' Neuer persönlicher Rekord, vorher ' + cm(res.prevBest) + '.' : ''));
  }

  /* ═══ FANGBESCHEID ════════════════════════════════════════════ */
  function playTime(ms) {
    const m = Math.max(1, Math.round(ms / 60000));
    return m + ' Min.';
  }
  function results(save, h) {
    const run = save.run;
    const rows = [
      ['Fangpunkte', fmt(run.points)],
      ['Registrierte Fänge', String(run.catches + (run.boss.done ? 1 : 0))],
      ['Fangregister', M.discoveredCount(run, false) + ' / ' + M.REGULAR.length + (M.seen(run, M.BOSS_ID) ? ' + Anomalie' : '')],
      ...(M.specialCount(run) ? [['Sonderfunde', String(M.specialCount(run))]] : []),
      ['Größter Fisch', run.largest ? M.BY_ID[run.largest.id].name + ', ' + cm(run.largest.size) : '—'],
      ['Riesenwels', run.register[M.BOSS_ID] ? cm(run.register[M.BOSS_ID].best) + ', freigelassen' : '—'],
      ['Erfolge', C.ACHIEVEMENTS.filter(a => save.perm.achievements[a.id]).length + ' / ' + C.ACHIEVEMENTS.length],
      ['Angelzeit', playTime(run.playMs)],
    ];
    el.resTable.innerHTML = rows.map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('');
    // one closing remark, by how the protocol went (never a grade)
    const B = C.BESCHEID, a = run.assist || {};
    const remark = (!a.misses && !a.escapes) ? B.clean : a.escapes >= 2 ? B.escapes : a.misses >= 3 ? B.misses : B.normal;
    el.resNote.textContent = B.base + ' ' + remark;
    const unlocked = !!save.perm.zieldaten;
    el.zieldatenBox.hidden = !unlocked;
    if (unlocked) {
      const v = FPZieldaten.reveal() || '';
      const parts = v.split(' · ');
      el.zdValue.innerHTML = parts.map(p => '<span class="zd-half">' + esc(p) + '</span>').join(' · ');
      el.zdValue.setAttribute('aria-label', 'Zieldaten: ' + v + '. Zum Kopieren aktivieren.');
      el.zdHint.textContent = 'Zum Kopieren antippen';
      el.zdValue.onclick = () => copy(v, ok => {
        el.zdHint.textContent = ok ? 'Kopiert.' : 'Kopieren nicht möglich. Der Text ist markiert.';
        if (!ok) selectNode(el.zdValue);
        announce(ok ? 'Zieldaten kopiert.' : 'Kopieren nicht möglich.');
        h.onCopied && h.onCopied(ok);
      });
    } else {
      el.zdValue.textContent = '';
      el.zdValue.onclick = null;
    }
    el.resContinue.onclick = () => h.onContinue();
    el.resMenu.onclick = () => h.onMenu();
    // feedback stays on the button: no toast may cover the Fangbescheid
    el.resCopy.textContent = 'PROTOKOLLAUSZUG KOPIEREN';
    el.resCopy.onclick = () => copy(shareText(save), ok => {
      el.resCopy.textContent = ok ? 'PROTOKOLLAUSZUG KOPIERT ✓' : 'KOPIEREN HIER NICHT MÖGLICH';
      announce(ok ? 'Protokollauszug in der Zwischenablage.' : 'Die Zwischenablage ist hier nicht verfügbar.');
    });
    open('results', { focus: unlocked ? 'zdValue' : 'resContinue', onEscape: false });
  }

  /* The share text never contains the Zieldaten. */
  function shareText(save) {
    const run = save.run;
    return 'Die Kalibrierungsanlage: Fangprotokoll — abgeschlossen. ' + fmt(run.points) + ' Fangpunkte, ' +
      (run.catches + (run.boss.done ? 1 : 0)) + ' Fänge, Fangregister ' + M.discoveredCount(run, false) + '/' + M.REGULAR.length +
      '. Die Anomalie war ein Fisch. Ein sehr großer.';
  }

  function selectNode(n) {
    try { const r = document.createRange(); r.selectNodeContents(n); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (_) {}
  }
  function copy(text, cb) {
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy');
        ta.remove(); cb(!!ok);
      } catch (_) { cb(false); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => cb(true), fallback);
    else fallback();
  }

  return {
    init, open, close, closeAll, top, isOpen, count, escape, announce, toast, tickToasts,
    hud, goal, showChrome, status, primary, held, braking, secondary, buildZones, zones, focusZone, placeZones,
    reelPanel, meter, warn, cue, showTitle, hideTitle, renderMenu, renderRegister, registerOpened, markNew,
    renderHelp, renderSettings, renderAchievements, confirm, aid, reveal, results, shareText, fmt, el: () => el,
  };
})();

if (typeof window !== 'undefined') window.FPUI = FPUI;
