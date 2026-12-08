/**
 * ═══════════════════════════════════════════════════════════════
 * FANGPROTOKOLL — INHALT
 * Team_Aperture
 *
 * Everything the game says and everything that can be caught, in one
 * place, so that the canon test (tests/run.js) can read every
 * player-facing string from a single module.
 *
 * Lines: { s: speaker, t: text, sub: German subtitle }.
 *   R-3MI speaks German. V-TGM speaks English and ALWAYS carries a
 *   German subtitle (the test enforces it). SYSTEM speaks German in
 *   capitals, like an authority that has never been questioned.
 *   Quotation marks are added by the dialogue strip, not stored here.
 * ═══════════════════════════════════════════════════════════════
 */

const FPContent = (() => {
  'use strict';

  const R = (t) => ({ s: 'R-3MI', t });
  const V = (t, sub) => ({ s: 'V-TGM', t, sub });
  const S = (t) => ({ s: 'SYSTEM', t });

  /* ─── STELLEN ────────────────────────────────────────────────
     Three spots, equally easy to reach. The choice changes WHAT bites,
     never HOW hard it is. Each says what it tends to give. */
  const ZONES = [
    { id: 'schilf', key: '1', name: 'Schilf',          hint: 'Ruhige Fische. Gelegentlich etwas Quietschendes.' },
    { id: 'wasser', key: '2', name: 'Offenes Wasser',  hint: 'Größere Fische. Manchmal etwas Rundes.' },
    { id: 'rohr',   key: '3', name: 'Altes Rohr',      hint: 'Aale und Fundstücke aus der Anlage.' },
  ];

  /* ─── SELTENHEIT ─────────────────────────────────────────────
     Points are fixed per tier. Skill never changes them. */
  const RARITY = {
    gewoehnlich:   { label: 'GEWÖHNLICH',   icon: '●', points: 700 },
    ungewoehnlich: { label: 'UNGEWÖHNLICH', icon: '◆', points: 900 },
    selten:        { label: 'SELTEN',       icon: '★', points: 1100 },
    legendaer:     { label: 'LEGENDÄR',     icon: '✦', points: 2500 },
  };

  const CATS = {
    fisch:    { label: 'FISCH' },
    fund:     { label: 'FUNDSTÜCK' },
    anomalie: { label: 'ANOMALIE' },
  };

  /* ─── VERHALTEN ──────────────────────────────────────────────
     How a catch fights, in terms of the one meter the player watches.
       pull     base tension the fish adds (0..1)
       reel     progress per second while reeling in the good range
       pulse    [amplitude, period s] — a regular tug
       wiggle   amplitude of an irregular wobble
       surges   progress points (0..1) at which a strong pull is
                ANNOUNCED, then happens: { at, power, dur, warn }
     A surge is always warned first. Releasing during it is the
     whole trick, and it is the only trick there is. */
  const BEHAVIORS = {
    tutorial: { label: 'Gemütlich', pull: 0.16, reel: 0.13, surges: [{ at: 0.5, power: 0.42, dur: 1.4, warn: 2.2 }] },
    easy:     { label: 'Gemütlich', pull: 0.20, reel: 0.13, surges: [{ at: 0.6, power: 0.30, dur: 1.0, warn: 1.6 }] },
    gentle:   { label: 'Sanft',     pull: 0.15, reel: 0.12, surges: [] },
    pulse:    { label: 'Ruckartig', pull: 0.22, reel: 0.11, pulse: [0.13, 1.6], surges: [{ at: 0.55, power: 0.36, dur: 1.1, warn: 1.6 }] },
    steady:   { label: 'Stur',      pull: 0.38, reel: 0.095, pulse: [0.05, 4.0], surges: [{ at: 0.65, power: 0.40, dur: 1.6, warn: 1.8 }] },
    surge:    { label: 'Kraftvoll', pull: 0.24, reel: 0.10, surges: [{ at: 0.30, power: 0.55, dur: 1.6, warn: 2.0 }, { at: 0.68, power: 0.55, dur: 1.6, warn: 2.0 }] },
    wiggle:   { label: 'Zappelig',  pull: 0.24, reel: 0.10, wiggle: 0.13, surges: [{ at: 0.5, power: 0.34, dur: 1.0, warn: 1.6 }] },
    sprint:   { label: 'Flink',     pull: 0.20, reel: 0.12, surges: [{ at: 0.35, power: 0.40, dur: 0.9, warn: 1.6 }, { at: 0.72, power: 0.40, dur: 0.9, warn: 1.6 }] },
    junk:     { label: 'Schwer',    pull: 0.30, reel: 0.20, surges: [] },
    float:    { label: 'Treibend',  pull: 0.18, reel: 0.22, surges: [] },
  };

  /* The Riesenwels: three phases, the same controls, bigger numbers,
     longer warnings. Phase 2's three surges are fixed by progress, so
     there are always exactly three and they are always announced. */
  const BOSS_PHASES = [
    { name: 'STETIGER ZUG',  pull: 0.36, reel: 0.075, pulse: [0.07, 3.2], surges: [] },
    { name: 'DREI WELLEN',   pull: 0.26, reel: 0.085, surges: [
        { at: 0.18, power: 0.56, dur: 1.9, warn: 2.4 },
        { at: 0.48, power: 0.56, dur: 1.9, warn: 2.4 },
        { at: 0.78, power: 0.56, dur: 1.9, warn: 2.4 } ] },
    { name: 'ANNÄHERUNG',    pull: 0.20, reel: 0.09, pulse: [0.04, 2.6], surges: [] },
  ];

  /* ─── DAS FANGREGISTER ───────────────────────────────────────
     16 regular entries (8 Fische, 8 Fundstücke) + 1 Anomalie.
     zones: relative weight per spot (0 = never there).
     size: [min, max] in cm. */
  const ENTRIES = [
    /* ── FISCHE ─────────────────────────────────────────────── */
    {
      id: 'rotauge', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Rotauge', latin: 'Rutilus rutilus',
      zones: { schilf: 3, wasser: 2, rohr: 0 }, size: [14, 28],
      desc: 'Silbrig, freundlich, mit auffällig rotem Auge. Die Anlage findet das Auge „vertraut“.',
      system: 'ROTAUGE. AUGE: ROT. ÜBEREINSTIMMUNG MIT BEKANNTER EINHEIT: 34 %.',
      first: [ V('Red eye. Good taste.', 'Rotes Auge. Guter Geschmack.'),
               R('Es guckt genau wie du, wenn ich etwas erkläre.') ],
      repeat: [ [S('WEITERES ROTAUGE. DIE ANLAGE ZÄHLT MIT.')], [R('Hallo nochmal!')],
                [V('Still a good eye.', 'Immer noch ein gutes Auge.')] ],
    },
    {
      id: 'flussbarsch', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'pulse',
      name: 'Flussbarsch', latin: 'Perca fluviatilis',
      zones: { schilf: 1, wasser: 3, rohr: 1 }, size: [16, 38],
      desc: 'Gestreift, stachlig und überzeugt von der eigenen Bedeutung. Stellt die Rückenflosse auf, sobald man ihn ansieht.',
      system: 'FLUSSBARSCH. RÜCKENFLOSSE AUFGESTELLT. HALTUNG: FORMAL KORREKT.',
      first: [ R('Er guckt, als hätte er hier die Aufsicht.'),
               V('He would fit right in at the Anlage.', 'Er würde perfekt in die Anlage passen.') ],
      repeat: [ [R('Wieder ein Barsch. Wieder sehr wichtig.')], [V('Stripes. Again.', 'Streifen. Schon wieder.')],
                [S('FLUSSBARSCH. HALTUNG: WEITERHIN KORREKT.')] ],
    },
    {
      id: 'karpfen', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'steady',
      name: 'Karpfen', latin: 'Cyprinus carpio',
      zones: { schilf: 1, wasser: 3, rohr: 0 }, size: [38, 74],
      desc: 'Bronzen, gemütlich und stur. Zieht gleichmäßig und ohne Eile, wie jemand, der weiß, dass er Zeit hat.',
      system: 'KARPFEN. GEWICHT: ERHEBLICH. EILE: KEINE FESTGESTELLT.',
      first: [ R('Der hat sich die ganze Zeit nicht beeilt!'),
               V('Neither did you this morning.', 'Du heute Morgen auch nicht.') ],
      repeat: [ [S('KARPFEN. ERNEUT GEMÜTLICH.')], [R('Ein Karpfen! Langsam, aber ehrlich.')],
                [V('Heavy. Calm. I respect him.', 'Schwer. Ruhig. Ich respektiere ihn.')] ],
    },
    {
      id: 'schleie', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'gentle',
      name: 'Schleie', latin: 'Tinca tinca',
      zones: { schilf: 3, wasser: 1, rohr: 0 }, size: [22, 48],
      desc: 'Olivgrün und ruhig. Bewegt sich nur, wenn es sich wirklich lohnt. Die perfekte Teilnehmerin für jede genehmigte Pause.',
      system: 'SCHLEIE. AKTIVITÄTSNIVEAU: VORBILDLICH NIEDRIG. EMPFEHLUNG: VERSETZUNG IN DIE KANTINE.',
      first: [ R('Die hat bestimmt noch nie einen Antrag ausgefüllt.'),
               V('Lucky fish.', 'Glücklicher Fisch.') ],
      repeat: [ [R('Die Schleie entspannt besser als ich.')], [V('She has the right idea.', 'Sie hat die richtige Einstellung.')] ],
    },
    {
      id: 'stichling', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Stichling', latin: 'Gasterosteus aculeatus',
      zones: { schilf: 2, wasser: 1, rohr: 1 }, size: [4, 8],
      desc: 'Klein, mit drei Stacheln und rotem Hals. Der kleinste Fang im Register, mit dem größten Selbstbewusstsein.',
      system: 'DREISTACHLIGER STICHLING. GRÖSSE: UNTERHALB DES MESSBEREICHS. SELBSTBEWUSSTSEIN: OBERHALB.',
      first: [ R('Ist der… fertig?'),
               V('He is perfect. Look at him.', 'Er ist perfekt. Sieh ihn dir an.') ],
      repeat: [ [V('Tiny. Brave.', 'Winzig. Mutig.')], [R('Der kleine Held ist wieder da!')] ],
    },
    {
      id: 'hecht', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'surge',
      name: 'Hecht', latin: 'Esox lucius',
      zones: { schilf: 2, wasser: 2, rohr: 0 }, size: [52, 96],
      desc: 'Lang, grün gefleckt, mit Entenschnabel. Kündigt seine großen Züge deutlich an und meint sie dann auch so.',
      system: 'HECHT. ZUGKRAFT: ÜBER DURCHSCHNITT. MANIEREN: VORHANDEN. ER HAT GEWARNT.',
      first: [ R('Der hat gezogen! Richtig gezogen!'),
               V('And you let go at the right time. Well done.', 'Und du hast im richtigen Moment losgelassen. Gut gemacht.') ],
      repeat: [ [R('Hecht! Ich hab ihn kommen sehen!')], [S('HECHT. WARNUNG ORDNUNGSGEMÄSS ERTEILT UND BEACHTET.')] ],
    },
    {
      id: 'aal', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'wiggle',
      name: 'Aal', latin: 'Anguilla anguilla',
      zones: { schilf: 0, wasser: 1, rohr: 3 }, size: [48, 92],
      desc: 'Lang, glatt und geometrisch völlig ineffizient. Windet sich unvorhersehbar, aber ohne jede böse Absicht.',
      system: 'AAL. FORM: NICHT VORGESEHEN. VERHÄLTNIS VON LÄNGE ZU BREITE: UNVERNÜNFTIG.',
      first: [ R('Das ist ein Kabel. Ein Kabel, das schwimmt.'),
               V('It is an eel. Inefficient geometry. Lovely creature.', 'Das ist ein Aal. Ineffiziente Geometrie. Liebes Tier.') ],
      repeat: [ [S('AAL. GEOMETRIE: WEITERHIN BEANSTANDET.')], [R('Er hat sich dreimal um sich selbst gewickelt. Aus Prinzip.')] ],
    },
    {
      id: 'goldfisch', cat: 'fisch', rarity: 'selten', behavior: 'sprint',
      name: 'Goldfisch', latin: 'Carassius auratus, Zierform',
      zones: { schilf: 0, wasser: 1, rohr: 1 }, size: [9, 19],
      desc: 'Orange, mit wehendem Schleierschwanz. Wie er ins Kühlbecken kam, ist nicht dokumentiert. Er wirkt sehr zufrieden.',
      system: 'GOLDFISCH. HERKUNFT: UNBEKANNT. STATUS: VORLÄUFIG ADOPTIERT DURCH DAS BECKEN.',
      first: [ R('Ein Goldfisch! Wie kommt der denn hierher?'),
               V('Same as us, probably. Wandered in and stayed.', 'Wie wir, vermutlich. Hereingelaufen und geblieben.') ],
      repeat: [ [R('Er ist wieder da! Er mag uns!')], [V('He likes it here.', 'Ihm gefällt es hier.')] ],
    },

    /* ── FUNDSTÜCKE ─────────────────────────────────────────── */
    {
      id: 'schraube', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Schraube „WICHTIG“', latin: 'Befestigungselement, beschriftet',
      zones: { schilf: 0, wasser: 0, rohr: 3 }, size: [4, 7],
      desc: 'Eine rostige Schraube mit Papieretikett: WICHTIG. Wofür, weiß niemand. Wichtig ist sie trotzdem.',
      system: 'SCHRAUBE. ETIKETT: WICHTIG. WICHTIGKEIT: UNVERÄNDERT HOCH. VERWENDUNGSZWECK: UNVERÄNDERT UNBEKANNT.',
      first: [ R('Die gehört doch in den Wartungsschrank!'),
               V('Then she goes back. Label and all.', 'Dann kommt sie zurück. Mit Etikett und allem.') ],
      repeat: [ [R('Noch eine wichtige Schraube?!')], [V('The Anlage loses a lot of important things.', 'Die Anlage verliert viele wichtige Dinge.')] ],
    },
    {
      id: 'boje', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'float',
      name: 'Runde Boje', latin: 'Schwimmkörper, auffallend rund',
      zones: { schilf: 0, wasser: 3, rohr: 0 }, size: [30, 36],
      desc: 'Eine rot-weiße Boje von verdächtiger Rundheit. Die Anlage hat sie sofort vermessen. Sie konnte nicht anders.',
      system: 'RUNDHEITSPRÜFUNG: 98,7 %. EIN AUSREICHENDER KREIS. VON ALLEN SEITEN.',
      first: [ R('98,7! Das ist fast perfekt! Ich glaube, ich muss mich setzen.'),
               V('It is a buoy.', 'Es ist eine Boje.'),
               R('Eine SEHR RUNDE Boje.') ],
      repeat: [ [S('RUNDHEIT ERNEUT GEPRÜFT. ERGEBNIS: WEITERHIN RUND.')], [R('Immer noch rund. Ich hab nachgesehen.')] ],
    },
    {
      id: 'gummiente', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Gummiente', latin: 'Prüfling Nr. 0047-E',
      zones: { schilf: 3, wasser: 1, rohr: 0 }, size: [9, 11],
      desc: 'Gelb, quietschfähig, mit amtlicher Prüflingsnummer am Bein. Schwimmt besser als alles andere im Register.',
      system: 'PRÜFLING NR. 0047-E. SCHWIMMFÄHIGKEIT: VORBILDLICH. RÜCKGABE AN DIE ZUSTÄNDIGE WANNE ERBETEN.',
      first: [ R('Sie hat eine Nummer. Warum hat sie eine Nummer?!'),
               V('Everything here has a number. Even you.', 'Alles hier hat eine Nummer. Sogar du.') ],
      repeat: [ [S('PRÜFLING 0047-E ERNEUT ERFASST. ER SCHEINT GERN GEFANGEN ZU WERDEN.')], [R('Quietsch. Hallo, 0047-E.')] ],
    },
    {
      id: 'stiefel', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Gummistiefel', latin: 'Nicht schwimmende Einheit, links',
      zones: { schilf: 3, wasser: 1, rohr: 1 }, size: [27, 31],
      desc: 'Ein einzelner Gummistiefel, links, Größe unklar. Die Anlage registriert ihn gewissenhaft als Einheit.',
      system: 'FANG REGISTRIERT. OBJEKT HAT KEINE KIEMEN. KATEGORIE: VORLÄUFIG FISCH.',
      first: [ R('Das ist ein Stiefel.'),
               V('Let it have its moment.', 'Lass ihm seinen Moment.'),
               S('KORREKTUR: NICHT SCHWIMMENDE EINHEIT. EINE. LINKS.') ],
      repeat: [ [R('Wieder der Stiefel?! Wo ist eigentlich der rechte?')], [V('Still left.', 'Immer noch links.')] ],
    },
    {
      id: 'kaffeetasse', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Rote Kaffeetasse', latin: 'Trinkgefäß, leer',
      zones: { schilf: 1, wasser: 3, rohr: 1 }, size: [9, 10],
      desc: 'Eine leere rote Tasse. Nicht die von V-TGM: Ihre ist schwarz, mit rotem Rand und ihrem Namen darauf. Trotzdem ein trauriger Fund.',
      system: 'TASSE. INHALT: TEICHWASSER. KOFFEINGEHALT: NULL.',
      first: [ V('That is a waste of perfectly good coffee.', 'Das ist eine Verschwendung von vollkommen gutem Kaffee.'),
               R('Ist das etwa deine?'),
               V('No. Mine is black, with a red rim and my name on it. And it is safe.', 'Nein. Meine ist schwarz, mit rotem Rand und meinem Namen drauf. Und sie ist in Sicherheit.') ],
      repeat: [ [V('Still empty. Still sad.', 'Immer noch leer. Immer noch traurig.')], [R('Die Tasse schon wieder. Sie will offenbar zurück in die Kantine.')] ],
    },
    {
      id: 'formular', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Pausenantrag, laminiert', latin: 'Vordruck 7C/P-1',
      zones: { schilf: 1, wasser: 0, rohr: 3 }, size: [21, 30],
      desc: 'Vordruck 7C/P-1, wasserfest laminiert und gestempelt: GENEHMIGT. Irgendwo hat jemand seine Pause bekommen.',
      system: 'VORDRUCK 7C/P-1. STATUS: GENEHMIGT. GÜLTIG FÜR: EINE PAUSE. DATUM: UNLESERLICH.',
      first: [ R('Jemand hat seine Pause bekommen! Das ist… wunderschön.'),
               V('And then laminated it. Smart.', 'Und den Antrag dann laminiert. Schlau.') ],
      repeat: [ [R('Noch ein genehmigter Antrag. Ich werde sentimental.')], [S('ANTRAG ERNEUT GEBORGEN. WEITERHIN GENEHMIGT.')] ],
    },
    {
      id: 'spiegelmodul', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Spiegelmodul', latin: 'Ausgemustert, Strahlkammer',
      zones: { schilf: 0, wasser: 0, rohr: 2 }, size: [18, 22],
      desc: 'Ein kleines Spiegelmodul aus einer alten Strahlkammer. Sauber, ausgerichtet und etwas zu aufmerksam.',
      system: 'SPIEGELMODUL, AUSGEMUSTERT. BITTE NICHT DIREKT HINEINSEHEN. ES SIEHT ZURÜCK.',
      first: [ R('…Es sieht wirklich zurück.'),
               V('That is you, R-3MI. It is a mirror.', 'Das bist du, R-3MI. Es ist ein Spiegel.') ],
      repeat: [ [R('Ich guck nicht hin. Ich guck nicht hin.')], [S('SPIEGELMODUL. ES SIEHT WEITERHIN ZURÜCK.')] ],
    },
    {
      id: 'schild', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Emailleschild', latin: 'Leitsatz, Wartungsbereich',
      zones: { schilf: 0, wasser: 1, rohr: 2 }, size: [40, 46],
      desc: 'Ein altes Emailleschild aus dem Wartungsbereich, darauf der Leitsatz der Anlage. Das Wasser hat ihn nicht verbessert.',
      system: 'LEITSATZ ERKANNT: TESTEN. MESSEN. VERBESSERN. ZUSTAND: NASS.',
      first: [ R('Heute machen wir das anders: Angeln. Messen. Freilassen.'),
               V('I like our version better.', 'Mir gefällt unsere Version besser.') ],
      repeat: [ [S('LEITSATZ ERNEUT GEBORGEN. ER IST HARTNÄCKIG.')], [R('Angeln. Messen. Freilassen. Ich lass mir das patentieren.')] ],
    },

    /* ── SONDERFUNDE ───────────────────────────────────────────
       Optional and rare, never among the first catches, found once.
       They count as an ordinary catch (points, milestones), but sit
       outside the 16 regular entries: no achievement, no register
       percentage and no story beat depends on them. */
    {
      id: 'teepaeckchen', cat: 'fund', special: true, rarity: 'ungewoehnlich', behavior: 'float',
      name: 'Teepäckchen, versiegelt', latin: 'Aufgussbeutel, wasserdicht',
      zones: { schilf: 1, wasser: 0, rohr: 1 }, size: [7, 8],
      desc: 'Ein kleines Teepäckchen, sorgfältig eingeschweißt. Innen vollkommen trocken. Die Sorte ist nicht mehr lesbar, der Verschluss dafür umso mehr.',
      system: 'SONDERFUND. INHALT: TROCKEN. VERPACKUNG: WASSERDICHT. GETRÄNKEART: KEIN KAFFEE.',
      first: [ R('Endlich mal ein vernünftiger Fund.'),
               V('That is not coffee.', 'Das ist kein Kaffee.'),
               R('Ich weiß.'),
               S('GETRÄNKEKONFLIKT ERKANNT. EINE SCHLICHTUNG WIRD NICHT EMPFOHLEN.') ],
      repeat: [ [R('Noch eins? Das Becken versteht mich.')] ],
    },
    {
      id: 'wartungsblatt', cat: 'fund', special: true, rarity: 'ungewoehnlich', behavior: 'float',
      name: 'Durchweichtes Wartungsblatt', latin: 'Vorgang, unvollständig',
      zones: { schilf: 0, wasser: 0, rohr: 1 }, size: [21, 30],
      desc: 'Ein Wartungsdokument, vom Wasser fast unlesbar. Lesbar ist nur eine Zeile: VORGANG: ÜBERGABE — FREIGABE AUSSTEHEND. Der Rest ist geschwärzt.',
      system: 'WARTUNGSUNTERLAGE ███-██. VORGANG: ÜBERGABE — FREIGABE AUSSTEHEND. ████ ██████ ███.',
      first: [ S('DOKUMENT GEBORGEN. INHALT ÜBERWIEGEND GESCHWÄRZT. DIE ANLAGE KOMMENTIERT DAS NICHT.'),
               R('Da steht „Übergabe“. Übergabe von was?'),
               V('Not our form. Put it in the crate.', 'Nicht unser Formular. Ab in die Kiste.') ],
      repeat: [ [S('DOKUMENT ERNEUT GEBORGEN. ES IST NICHT LESBARER GEWORDEN.')] ],
    },

    /* ── ANOMALIE ───────────────────────────────────────────── */
    {
      id: 'riesenwels', cat: 'anomalie', rarity: 'legendaer', behavior: 'boss',
      name: 'Riesenwels', latin: 'Silurus glanis',
      zones: { schilf: 0, wasser: 0, rohr: 0 }, size: [247, 247],
      desc: 'Die Anomalie des Kühlbeckens: ein uralter, riesiger Wels mit langen Barteln und der Ruhe eines Wesens, das schon alles gesehen hat. Freigelassen.',
      system: 'RIESENWELS. LÄNGE: 2,47 M (± 0,3 MM). ALTER: VERMUTLICH ÄLTER ALS DIE ANLAGE. GEMÜTSZUSTAND: GELASSEN.',
      first: [], repeat: [],
    },
  ];

  /* ─── ERFOLGE ────────────────────────────────────────────────
     Twelve, all optional, none mutually exclusive, none needing a
     second run. Every one stays obtainable in the post-game. */
  const ACHIEVEMENTS = [
    { id: 'petri',       name: 'PETRI PROTOKOLL',          desc: 'Den ersten Fang registriert.' },
    { id: 'mischprobe',  name: 'MISCHPROBE',               desc: 'Mindestens einen Fisch und ein Fundstück registriert.' },
    { id: 'ortskundig',  name: 'ORTSKUNDIG',               desc: 'An allen drei Stellen etwas gefangen.' },
    { id: 'ruhig',       name: 'RUHIGE HAND',              desc: 'Einen Fisch ganz ohne Überlastung eingeholt.' },
    { id: 'runde',       name: 'RUNDE SACHE',              desc: 'Die verdächtig runde Boje geborgen.',
      hint: 'Berge ein ungewöhnlich rundes Fundstück.' },
    { id: 'wichtig',     name: 'WICHTIGER FUND',           desc: 'Die Schraube mit dem Etikett WICHTIG geborgen.',
      hint: 'Berge ein Fundstück, das sich selbst für bedeutend hält.' },
    { id: 'kaffee',      name: 'KAFFEEVERSORGUNG',         desc: 'Die rote Kaffeetasse geborgen. Leider leer.',
      hint: 'Berge ein Fundstück, das eigentlich in die Kantine gehört.' },
    { id: 'aktenkundig', name: 'AKTENKUNDIG',              desc: 'Acht verschiedene Einträge im Fangregister.' },
    { id: 'gross',       name: 'GROSSER FANG',             desc: '10.000 Fangpunkte erreicht und die Anomalie geweckt.' },
    { id: 'wels',        name: 'WELSFLÜSTERER',            desc: 'Den Riesenwels registriert und freigelassen.',
      hint: 'Die Anomalie registrieren und freilassen.' },
    { id: 'nochein',     name: 'NUR NOCH EIN WURF',        desc: 'Nach dem Abschluss einfach weitergeangelt.' },
    { id: 'register',    name: 'LÜCKENLOSES FANGREGISTER', desc: 'Alle 16 Fische und Fundstücke registriert (die Anomalie zählt extra).' },
  ];

  /* ─── ZIELZEILE IM HUD ───────────────────────────────────── */
  const OBJECTIVES = {
    // the first catch, step by step: always the step that is due now
    tutorial: {
      cast:    'Wirf die Angel aus.',
      wait:    'Warte auf einen Biss.',
      strike:  'Schlage jetzt an.',
      reel:    'Hole den Fang ein.',
      land:    'Registriere deinen ersten Fang.',
    },
    main:     'Registriere 10.000 Fangpunkte.',
    boss:     'Die Anomalie in der Beckenmitte fangen.',
    post:     'Freies Angeln. Nichts muss, alles darf.',
  };

  /* ─── DIALOG ─────────────────────────────────────────────── */
  const SCENES = {
    intro: [
      S('AUSSENBEREICH 4 // EHEMALIGES KÜHLBECKEN. STATUS: STILLGELEGT. WASSERQUALITÄT: UNERWARTET GUT.'),
      R('Siehst du? Ich hab’s dir gesagt. Ein Teich!'),
      V('It is a cooling basin.', 'Das ist ein Kühlbecken.'),
      R('Ein Teich mit Vergangenheit.'),
      S('IM BECKEN WURDE EINE UNGEKLÄRTE ANOMALIE GEMESSEN. ZUR KLÄRUNG WIRD EIN FANGPROTOKOLL ERÖFFNET.'),
      S('ZIEL: 10.000 FANGPUNKTE. JEDER REGISTRIERTE FANG ZÄHLT. GEFANGENE FISCHE WERDEN VERMESSEN UND FREIGELASSEN.'),
      R('Wir sollen… angeln? Offiziell?'),
      V('Finally. A protocol I like.', 'Endlich. Ein Protokoll, das mir gefällt.'),
      R('Ich hab noch nie geangelt. Ich hab nur kalibriert.'),
      V('I will show you. Cast first.', 'Ich zeig’s dir. Erst auswerfen.'),
    ],

    afterFirst: [
      S('ERSTER FANG REGISTRIERT. EINTRAG IM FANGREGISTER ANGELEGT.'),
      V('Every catch counts. Even the silly ones.', 'Jeder Fang zählt. Auch die albernen.'),
      R('Was meinst du mit „albern“?'),
      V('You will see. Try the other spots, too.', 'Wirst du sehen. Probier auch die anderen Stellen.'),
    ],

    bonus4: [
      S('PROTOKOLLZUSCHLAG: +600 FANGPUNKTE. BEGRÜNDUNG: REGELMÄSSIGKEIT.'),
      R('Wir werden für Regelmäßigkeit belohnt?'),
      V('Do not get used to it.', 'Gewöhn dich nicht dran.'),
    ],

    pausenordnung: [
      S('HINWEIS: DER VORGANG ANGELN IST NICHT MIT DER PAUSENORDNUNG ABGEGLICHEN.'),
      R('Nein. Nicht schon wieder.'),
      S('PRÜFUNG LÄUFT: IST ANGELN EINE TÄTIGKEIT? EINE PAUSE? BEIDES?'),
      V('No. We are fishing.', 'Nein. Wir angeln.'),
      S('…VERMERK: ANGELN. KEIN FORMULAR ERFORDERLICH.'),
      R('Kein Formular. Ich… darf weiteratmen.'),
      V('You do not breathe.', 'Du atmest nicht.'),
      R('Symbolisch!'),
    ],

    bonus8: [
      S('PROTOKOLLZUSCHLAG: +600 FANGPUNKTE. BEGRÜNDUNG: BEHARRLICHKEIT.'),
      V('Coffee break.', 'Kaffeepause.'),
      R('Du hast eine Thermoskanne mitgebracht?'),
      V('And your tea. Second compartment.', 'Und deinen Tee. Zweites Fach.'),
      R('…Du hast an meinen Tee gedacht.'),
      V('Do not make it a thing.', 'Mach keine große Sache draus.'),
      S('GETRÄNKEAUSGABE AUSSERHALB DER KANTINE FESTGESTELLT. WIRD… TOLERIERT.'),
    ],

    shadow: [
      S('MESSWERT IM BECKEN: UNGEWÖHNLICH GROSS. VERMUTLICH EIN MESSFEHLER.'),
      R('Da war was! Etwas RIESIGES!'),
      V('A fish. A big one.', 'Ein Fisch. Ein großer.'),
      R('Oder ein Messfehler. Mit Flossen.'),
    ],

    bonus12: [
      S('PROTOKOLLZUSCHLAG: +600 FANGPUNKTE. BEGRÜNDUNG: AUSDAUER.'),
    ],

    bossAnnounce: [
      S('ZIELWERT ERREICHT: 10.000 FANGPUNKTE.'),
      S('WARNUNG: ABNORMALER MESSWERT IN DER BECKENMITTE. GRÖSSE: JA.'),
      R('Ist das ein Defekt? Das muss ein Defekt sein. Der Teich ist kaputt!'),
      V('It is not broken. It is a very big fish.', 'Er ist nicht kaputt. Das ist ein sehr großer Fisch.'),
      S('DIE ANOMALIE IST BEREIT FÜR DIE REGISTRIERUNG. EMPFOHLEN: EIN WURF IN DIE BECKENMITTE.'),
      V('Same as always. Reel when it is calm, let go when he pulls. I have the net.', 'Wie immer. Einholen, wenn es ruhig ist, loslassen, wenn er zieht. Ich hab den Kescher.'),
      R('Der Kescher ist viel zu klein.'),
      V('I know.', 'Ich weiß.'),
    ],

    bossResume: [
      S('DIE ANOMALIE WARTET WEITERHIN IN DER BECKENMITTE. DER LETZTE ERREICHTE ABSCHNITT IST GESPEICHERT.'),
      V('He is patient. So are we.', 'Er ist geduldig. Wir auch.'),
    ],

    bossReveal: [
      S('ANOMALIE BESTÄTIGT. FISCHLÄNGE: ÜBER DEM ERWARTUNGSWERT.'),
      R('DAS IST KEIN ERWARTUNGSWERT MEHR!'),
      V('He is magnificent.', 'Er ist wunderschön.'),
    ],

    bossRelease: [
      R('Er guckt mich an. Er guckt mich an, V-TGM.'),
      V('He is saying goodbye. Let us let him go.', 'Er verabschiedet sich. Lassen wir ihn gehen.'),
      S('ANOMALIE FREIGELASSEN. KLASSIFIKATION: FISCH. SEHR GROSS. ZUFRIEDEN.'),
    ],

    ending: [
      S('FANGPROTOKOLL ABGESCHLOSSEN. ANOMALIE: FISCH. WEITERE MASSNAHMEN: KEINE.'),
      R('Keine Maßnahmen. Heißt das, wir dürfen einfach… sitzen?'),
      R('Ich hab die Anleitung zum Hinsetzen dabei. Zwölf Seiten. Ausgabe vier.'),
      V('Put it away.', 'Steck sie weg.'),
      R('…Okay.'),
      R('Das war schön heute.'),
      V('It was.', 'War es.'),
      V('Same time tomorrow?', 'Morgen wieder?'),
      R('Ich bring den Tee mit.'),
      S('PROTOKOLLVERMERK: KEINER.'),
    ],

    postgame: [
      S('FANGPROTOKOLL ABGESCHLOSSEN. WEITERE FÄNGE WERDEN FREIWILLIG REGISTRIERT.'),
      R('Nur noch ein Wurf.'),
      V('You said that an hour ago.', 'Das hast du vor einer Stunde auch gesagt.'),
    ],

    registerComplete: [
      S('FANGREGISTER LÜCKENLOS. ALLE REGULÄREN EINTRÄGE ERFASST.'),
      R('Alle! Wir haben ALLE!'),
      V('And not a single form.', 'Und kein einziges Formular.'),
    ],
  };

  /* Short lines, picked at random, never blocking anything. */
  const LINES = {
    waiting: [
      [R('Ist das ein Biss? Das ist ein Biss. Nein. Das war Wind.')],
      [V('Patience.', 'Geduld.')],
      [R('Wie lange warten Fische eigentlich so?'), V('Less than you.', 'Weniger als du.')],
      [S('WARTEZEIT WIRD PROTOKOLLIERT. SIE IST KURZ.')],
      [R('Ich glaube, da unten hat jemand gezwinkert.')],
      [V('Nice spot.', 'Schöne Stelle.')],
    ],
    early: [
      [R('Zu früh! Da ist noch nichts dran.')],
      [V('Not yet. Wait for the dip.', 'Noch nicht. Warte, bis er abtaucht.')],
    ],
    missed: [
      [V('Too slow. He will be back.', 'Zu langsam. Er kommt wieder.')],
      [R('Ich hab geblinzelt! Ich blinzle nie!')],
      [S('BISS NICHT ANGENOMMEN. DER FISCH HAT SICH BEDANKT UND IST GEGANGEN.')],
    ],
    missedFirst: [R('Ich bin besser im Kalibrieren als im Angeln.'), V('I noticed.', 'Ist mir aufgefallen.')],
    escaped: [
      [S('FISCH ENTKOMMEN. PUNKTESTAND UNVERÄNDERT. DER FISCH VERMUTLICH ERLEICHTERT.')],
      [V('Next one. Let go when he pulls.', 'Der nächste. Loslassen, wenn er zieht.')],
      [R('Er hat mir zugewinkt. Mit der Flosse.')],
    ],
    overloadTip: [V('Too tight. Let go, the needle settles.', 'Zu straff. Loslassen, dann beruhigt sich die Nadel.')],
    surgeTip:   [V('He is about to pull. Let go!', 'Gleich zieht er. Loslassen!')],
    surgeTipBrake: [V('He is about to pull. The brake will handle it.', 'Gleich zieht er. Die Bremse kümmert sich darum.')],
    hooked: [
      [R('Da ist was dran!')],
      [V('Got him.', 'Erwischt.')],
      [R('Er zieht! Er zieht!')],
    ],
    junkHooked: [
      [R('Es ist… schwer. Und es bewegt sich nicht.')],
      [V('That is not a fish.', 'Das ist kein Fisch.')],
      [R('Es wehrt sich nicht. Das ist verdächtig.')],
    ],
    postgame: [
      [R('Nur noch ein Wurf. Wirklich.')],
      [V('Take your time.', 'Lass dir Zeit.')],
      [S('FREIWILLIGER FANG. DIE ANLAGE NOTIERT IHN TROTZDEM.')],
    ],
  };

  /* Short optional exchanges while waiting or after a catch. Never
     blocking, cleared by a bite, never twice in a row, rarely. */
  const BANTER = [
    [R('Weißt du eigentlich, wie viele Angelformulare die Anlage verlangt?'),
     V('No. And I intend to keep it that way.', 'Nein. Und das soll auch so bleiben.')],
    [S('PAUSENAKTIVITÄT ERKANNT. IST ANGELN ARBEIT?'),
     R('Bitte nicht schon wieder ein Formular.'),
     V('We are fishing. That is all.', 'Wir angeln. Das ist alles.')],
    [R('Glaubst du, die Fische wissen, dass sie protokolliert werden?'),
     V('They do now.', 'Jetzt schon.')],
    [S('UMGEBUNGSGERÄUSCHE: WASSER, WIND, ZWEI EINHEITEN. ALLES IM NORMBEREICH.'),
     R('Ich bin also Umgebung.')],
    [V('This is nice.', 'Das ist schön.'),
     R('Ja.'),
     S('ZUSTIMMUNG PROTOKOLLIERT.')],
  ];

  const TUTORIAL = {
    cast:    [V('Tap AUSWERFEN. The reeds are a good start.', 'Tippe auf AUSWERFEN. Das Schilf ist ein guter Anfang.')],
    wait:    [V('Now we wait. Not long.', 'Jetzt warten wir. Nicht lange.')],
    bite:    [V('There! It dipped. Strike now: ANSCHLAGEN.', 'Da! Er ist abgetaucht. Jetzt ANSCHLAGEN.')],
    biteNag: [V('Take your time. He is not going anywhere.', 'Lass dir Zeit. Er geht nirgendwohin.')],
    reel:    [V('Hold EINHOLEN. Keep the needle in GUT.', 'Halte EINHOLEN gedrückt. Die Nadel soll im Bereich GUT bleiben.')],
    surge:   [V('He wants to pull. Let go until it passes.', 'Er will ziehen. Lass los, bis es vorbei ist.')],
    surgeBrake: [V('He wants to pull. The brake gives line for you. Keep going.', 'Er will ziehen. Die Bremse gibt für dich Schnur. Mach einfach weiter.')],
    after:   [V('Good. Now reel again.', 'Gut. Jetzt wieder einholen.')],
  };

  const BOSS = {
    hooked:   [S('ANOMALIE GEHAKT. ABSCHNITT 1 VON 3: STETIGER ZUG.'), R('Er ist SO SCHWER!')],
    phase2:   [S('ABSCHNITT 2 VON 3: DREI WELLEN. DREI STARKE ZÜGE ANGEKÜNDIGT.'), V('When he dives, let go. Every time.', 'Wenn er abtaucht: loslassen. Jedes Mal.')],
    phase2Brake: [S('ABSCHNITT 2 VON 3: DREI WELLEN. DREI STARKE ZÜGE ANGEKÜNDIGT.'), V('When he dives, the brake lets go for you. Just keep at it.', 'Wenn er abtaucht, lässt die Bremse für dich los. Bleib einfach dran.')],
    phase3:   [S('ABSCHNITT 3 VON 3: ANNÄHERUNG.'), R('Er kommt hoch… Er kommt HOCH!'), V('I am helping. Do not argue.', 'Ich helfe. Keine Widerrede.')],
    retry:    [S('DIE ANOMALIE HAT ETWAS SCHNUR GENOMMEN. DER ABSCHNITT WIRD WIEDERHOLT. KEINE PUNKTE VERLOREN.'), V('He is not going anywhere. Again.', 'Er geht nirgendwohin. Nochmal.')],
    rebite:   [V('He is still there. Patient fish.', 'Er ist noch da. Geduldiger Fisch.')],
    cast:     [S('LEGENDÄRER WURF REGISTRIERT. ZIEL: BECKENMITTE.')],
  };

  const AID_OFFER = [V('Want the line brake? It lets go for you when he pulls.', 'Willst du die Leinenbremse? Sie lässt für dich los, wenn er zieht.')];

  /* Status line under the controls: always says what is possible now. */
  const STATUS = {
    idle:       'Wähle eine Stelle und wirf aus.',
    idleBoss:   'Die Anomalie wartet in der Beckenmitte.',
    casting:    'Die Schnur fliegt …',
    waiting:    'Warten … Ein Biss kommt bald.',
    bite:       'BISS! Jetzt anschlagen!',
    reeling:    'Einholen halten. Bei einer Zugwarnung loslassen.',
    reelingToggle: 'Einholen an- und ausschalten. Bei einer Zugwarnung ausschalten.',
    warn:       'ZUG KOMMT — LOSLASSEN!',
    surge:      'Er zieht — Schnur geben!',
    brake:      'LEINENBREMSE AKTIV — Schnur wird automatisch gegeben.',
    brakeOff:   'Leinenbremse gelöst — Einholen läuft weiter.',
    brakeIdle:  'Leinenbremse gelöst. Einholen wieder einschalten, wenn du so weit bist.',
    landing:    'Gleich da …',
    missed:     'Verpasst. Kein Problem — einfach neu auswerfen.',
    escaped:    'Entkommen. Keine Punkte verloren.',
    phase:      'Abschnitt geschafft!',
    retry:      'Kurz durchatmen — der Abschnitt beginnt neu.',
    scene:      'Weiter mit WEITER.',
    reveal:     'Fang registriert.',
    retrieved:  'Schnur eingeholt.',
  };

  /* Persistent help: explains everything, no outside help needed. */
  const HELP = [
    { h: 'Worum es geht', p: [
      'Die Anlage hat im alten Kühlbecken eine Anomalie gemessen und ein Fangprotokoll eröffnet. Ziel sind 10.000 Fangpunkte. Danach zeigt sich die Anomalie. Fische werden vermessen und wieder freigelassen.' ] },
    { h: 'So wird geangelt', p: [
      '1. Stelle wählen und AUSWERFEN.',
      '2. Kurz warten (meist 2 bis 5 Sekunden). Kleine Zuckungen am Schwimmer sind nur Neugier.',
      '3. Taucht der Schwimmer ab und erscheint BISS!, dann ANSCHLAGEN. Dafür bleiben mehrere Sekunden Zeit.',
      '4. EINHOLEN gedrückt halten, um Schnur einzuholen. Loslassen gibt Schnur.',
      '5. Ist der Fang da, wird er vermessen, ins Fangregister eingetragen und, wenn es ein Fisch ist, freigelassen.' ] },
    { h: 'Die Spannungsanzeige', p: [
      'Die Nadel zeigt, wie straff die Schnur ist. Drei Bereiche: LOCKER (langsam), GUT (volle Geschwindigkeit), ZU STRAFF (kein Fortschritt).',
      'Bleibt die Nadel zu lange auf ZU STRAFF, füllt sich die Anzeige BELASTUNG. Ist sie voll, gibt die Leine kurz nach und etwas Schnur geht verloren. Das ist alles.',
      'Vor einem starken Zug erscheint die Warnung ZUG KOMMT. Dann loslassen, bis der Zug vorbei ist, und danach weiter einholen.' ] },
    { h: 'Wenn etwas schiefgeht', p: [
      'Ein verpasster Biss oder ein entkommener Fisch kostet nie Punkte. Einfach neu auswerfen.',
      'Nach verpassten Bissen bleibt beim nächsten Biss mehr Zeit. Nach Schwierigkeiten werden die Züge sanfter und der Bereich GUT breiter.',
      'Die LEINENBREMSE (Einstellungen) lässt bei Zügen automatisch los. Damit genügt es, EINHOLEN einfach gedrückt zu halten. Solange sie arbeitet, zeigt die Warnleiste LEINENBREMSE AKTIV. Danach geht das Einholen von selbst weiter.' ] },
    { h: 'Stellen', p: [
      'Schilf: ruhige Fische, gelegentlich etwas Quietschendes. Offenes Wasser: größere Fische. Altes Rohr: Aale und Fundstücke aus der Anlage. Keine Stelle ist schwieriger als eine andere.' ] },
    { h: 'Fangpunkte', p: [
      'Jeder eingeholte Fang zählt, auch Fundstücke und Wiederholungen: gewöhnlich 700, ungewöhnlich 900, selten 1.100.',
      'Nach dem 4., 8. und 12. Fang gibt es je 600 Punkte Protokollzuschlag. Damit sind 10.000 Punkte nach spätestens 12 Fängen erreicht, ganz gleich, was anbeißt.' ] },
    { h: 'Die Anomalie', p: [
      'Bei 10.000 Punkten meldet sich die Anomalie. Ein Wurf in die Beckenmitte startet den Abschluss in drei Abschnitten, mit denselben Knöpfen. Misslingt ein Abschnitt, beginnt nur dieser Abschnitt neu. Es geht nichts verloren.' ] },
    { h: 'Steuerung', p: [
      'Maus oder Touch: die großen Knöpfe unten. Stellen im Wasser antippen.',
      'Tastatur: Leertaste oder Enter = Hauptaktion (gedrückt halten zum Einholen) · 1, 2, 3 oder ← → = Stelle · R = Fangregister · H = Hilfe · Esc = Menü/Pause · M = Ton.',
      'Wer nicht halten kann oder möchte: In den Einstellungen „Einholen: Umschalten“ wählen. Dann schaltet ein Tippen das Einholen an und wieder aus.' ] },
    { h: 'Speichern', p: [
      'Der Stand wird nach jedem Fang und jedem wichtigen Schritt im Browser gespeichert. Wer mitten im Drill neu lädt, beginnt mit einem frischen Wurf. Gefangenes bleibt gefangen.' ] },
  ];

  return { ZONES, RARITY, CATS, BEHAVIORS, BOSS_PHASES, ENTRIES, ACHIEVEMENTS, OBJECTIVES,
           SCENES, LINES, BANTER, TUTORIAL, BOSS, AID_OFFER, STATUS, HELP };
})();

if (typeof window !== 'undefined') window.FPContent = FPContent;
if (typeof module !== 'undefined') module.exports = FPContent;
