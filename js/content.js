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
 *
 * How the jokes are built (so that none is left hanging):
 *   - A scene (SCENES, an entry's `first`) is played in full; the
 *     player presses WEITER. Set-up and pay-off may be lines apart.
 *   - Everything else (LINES, BANTER, IDLE, an entry's `repeat`) is a
 *     remark while fishing and can be cut short by a bite. So it is
 *     written front-loaded: the first line is a complete joke by
 *     itself, every further line only tops it.
 *   - V-TGM stays brief, as she always was. Her short lines are
 *     pay-offs; the line before them carries the set-up.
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
    { id: 'schilf', key: '1', name: 'Schilf',          hint: 'Ruhige Fische und Kleinkram. Gelegentlich etwas Quietschendes.' },
    { id: 'wasser', key: '2', name: 'Offenes Wasser',  hint: 'Größere Fische. Manchmal etwas Rundes.' },
    { id: 'rohr',   key: '3', name: 'Altes Rohr',      hint: 'Aale, Bodenbewohner und Fundstücke aus der Anlage.' },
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
     50 regular entries (25 Fische, 25 Fundstücke), 2 optional
     Sonderfunde and 1 Anomalie.
       zones     relative weight per spot (0 = never there)
       size      [min, max] in cm
       needs     id of an entry that must be registered first
       postOnly  bites only after the protocol is completed
       first     the reaction to the first catch: a short scene
       repeat    remarks for later catches: each group front-loaded
     Several Fundstücke come from the other protocols. They are objects
     only: no solution, no ending and no guest is mentioned, and each
     joke works without having been there. */
  const ENTRIES = [
    /* ══ FISCHE ═════════════════════════════════════════════════ */
    {
      id: 'rotauge', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Rotauge', latin: 'Rutilus rutilus',
      zones: { schilf: 3, wasser: 2, rohr: 0 }, size: [14, 28],
      desc: 'Silbrig, friedlich, mit auffällig rotem Auge. Sieht einen an, als hätte man gerade etwas falsch erklärt. Die Anlage findet das „vertraut“.',
      system: 'ROTAUGE. AUGE: ROT. BLICK: PRÜFEND. ÜBEREINSTIMMUNG MIT BEKANNTER EINHEIT: 34 %. DIE EINHEIT WURDE NICHT INFORMIERT.',
      first: [ S('ERSTER FANG: ROTAUGE. DIE ANLAGE STELLT EINE GEWISSE ÄHNLICHKEIT MIT EINER ANWESENDEN EINHEIT FEST. SIE NENNT KEINE NAMEN.'),
               R('Es guckt genau wie du, wenn ich etwas erkläre.'),
               V('Red eye. Calm. Slightly judging. I like this fish.', 'Rotes Auge. Ruhig. Leicht urteilend. Ich mag diesen Fisch.') ],
      repeat: [ [S('WEITERES ROTAUGE. DIE ANLAGE ZÄHLT MIT. SIE ZÄHLT IMMER MIT.')],
                [R('Hallo nochmal! Oder hallo zum ersten Mal. Ihr seht euch wirklich sehr ähnlich.')],
                [V('Still a good eye. He did not blink either.', 'Immer noch ein gutes Auge. Geblinzelt hat er auch nicht.')] ],
    },
    {
      id: 'flussbarsch', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'pulse',
      name: 'Flussbarsch', latin: 'Perca fluviatilis',
      zones: { schilf: 1, wasser: 3, rohr: 1 }, size: [16, 38],
      desc: 'Gestreift, stachlig und überzeugt von der eigenen Bedeutung. Stellt die Rückenflosse auf, sobald man ihn ansieht. Auch wenn man ihn nicht ansieht.',
      system: 'FLUSSBARSCH. RÜCKENFLOSSE AUFGESTELLT. HALTUNG: FORMAL KORREKT. DER FISCH WIRKT, ALS WOLLE ER DEN VORGESETZTEN SPRECHEN.',
      first: [ R('Er guckt, als hätte er hier die Aufsicht. Soll ich ihm meinen Dienstausweis zeigen?'),
               V('He would fit right in at the Anlage. Stripes, spikes, no sense of humour.', 'Er würde perfekt in die Anlage passen. Streifen, Stacheln, kein Humor.'),
               S('DIE ANLAGE WEIST DARAUF HIN, DASS SIE HUMOR BESITZT. ER IST NUR NOCH NICHT FREIGEGEBEN.') ],
      repeat: [ [R('Wieder ein Barsch. Wieder sehr wichtig. Ich glaube, die haben eine Gewerkschaft.')],
                [V('Stripes again. He wore the uniform to be caught.', 'Wieder Streifen. Er kam in Uniform zum Fang.')],
                [S('FLUSSBARSCH. HALTUNG: WEITERHIN KORREKT. BESCHWERDE DES FISCHS: WEITERHIN ERWARTET.')] ],
    },
    {
      id: 'karpfen', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'steady',
      name: 'Karpfen', latin: 'Cyprinus carpio',
      zones: { schilf: 1, wasser: 3, rohr: 0 }, size: [38, 74],
      desc: 'Bronzen, gemütlich und stur. Zieht gleichmäßig und ohne Eile, wie jemand, der weiß, dass die anderen warten müssen.',
      system: 'KARPFEN. GEWICHT: ERHEBLICH. EILE: KEINE FESTGESTELLT. ZUM VERGLEICH WURDE DIE BEARBEITUNGSZEIT DER ANLAGE HERANGEZOGEN. DER FISCH IST SCHNELLER.',
      first: [ R('Der hat sich die ganze Zeit nicht beeilt! Er hat sich einfach… abholen lassen!'),
               V('Neither did you this morning.', 'Du dich heute Morgen auch nicht.'),
               R('Ich war im Energiesparmodus. Das ist etwas völlig anderes als ein Karpfen.') ],
      repeat: [ [S('KARPFEN. ERNEUT GEMÜTLICH. ER SCHEINT DAS ALS LEBENSENTWURF ZU MEINEN.')],
                [R('Ein Karpfen! Langsam, aber ehrlich. So möchte ich auch mal eingeholt werden.')],
                [V('Heavy. Calm. Unbothered. I respect him.', 'Schwer. Ruhig. Unbeeindruckt. Ich respektiere ihn.')] ],
    },
    {
      id: 'schleie', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'gentle',
      name: 'Schleie', latin: 'Tinca tinca',
      zones: { schilf: 3, wasser: 1, rohr: 0 }, size: [22, 48],
      desc: 'Olivgrün und ruhig. Bewegt sich nur, wenn es sich wirklich lohnt, und es lohnt sich selten. Die perfekte Teilnehmerin für jede genehmigte Pause.',
      system: 'SCHLEIE. AKTIVITÄTSNIVEAU: VORBILDLICH NIEDRIG. EMPFEHLUNG: VERSETZUNG IN DIE KANTINE.',
      first: [ R('Die hat bestimmt noch nie einen Antrag ausgefüllt. Die macht einfach Pause. Unbefugt!'),
               V('Lucky fish. No forms, no meetings, no you.', 'Glücklicher Fisch. Keine Formulare, keine Besprechungen, kein Du.'),
               S('DAS PAUSENVERHALTEN DER SCHLEIE WIRD ALS REFERENZ GESPEICHERT. DIE EINHEITEN ERREICHEN DERZEIT 12 % DAVON.') ],
      repeat: [ [R('Die Schleie entspannt besser als ich. Und ich habe es schriftlich gelernt.')],
                [V('She has the right idea. Do less. Do it well.', 'Sie hat die richtige Einstellung. Weniger tun. Aber gut.')],
                [S('SCHLEIE. PULS: KAUM MESSBAR. DIE ANLAGE IST NEIDISCH. DAS WURDE NICHT PROTOKOLLIERT.')] ],
    },
    {
      id: 'stichling', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Stichling', latin: 'Gasterosteus aculeatus',
      zones: { schilf: 2, wasser: 1, rohr: 1 }, size: [4, 8],
      desc: 'Klein, mit drei Stacheln und rotem Hals. Passt in eine Kaffeetasse und benimmt sich, als gehöre ihm das Becken.',
      system: 'DREISTACHLIGER STICHLING. GRÖSSE: UNTERHALB DES MESSBEREICHS. SELBSTBEWUSSTSEIN: OBERHALB.',
      first: [ R('Ist der… fertig? Kommt da noch was?'),
               V('He is complete. Three spines, one attitude. Look at him.', 'Er ist vollständig. Drei Stacheln, eine Haltung. Sieh ihn dir an.'),
               R('Er droht mir. Mit allen dreien!') ],
      repeat: [ [V('Tiny. Brave. He attacked the hook on purpose.', 'Winzig. Mutig. Er hat den Haken mit Absicht angegriffen.')],
                [R('Der kleine Held ist wieder da! Er verteidigt das Becken gegen uns. Ganz allein.')],
                [S('STICHLING. STACHELN: DREI. ALLE AUF DIE ANLAGE GERICHTET.')] ],
    },
    {
      id: 'rotfeder', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Rotfeder', latin: 'Scardinius erythrophthalmus',
      zones: { schilf: 3, wasser: 1, rohr: 0 }, size: [12, 30],
      desc: 'Sieht aus wie ein Rotauge mit besserem Friseur: goldener Schimmer, knallrote Flossen. Das Maul zeigt nach oben. Daran erkennt man sie. Oder man rät.',
      system: 'ROTFEDER. NICHT ZU VERWECHSELN MIT DEM ROTAUGE. DIE ANLAGE HAT ES VERWECHSELT UND DEN EINTRAG ZWEIMAL KORRIGIERT.',
      first: [ R('Noch ein Rotauge! …Nein? Aber es ist rot. Und es hat Augen!'),
               V('Rotfeder. Look at the mouth. It points up.', 'Rotfeder. Schau auf das Maul. Es zeigt nach oben.'),
               R('Du erkennst Fische am MUND?'),
               V('I recognise you by the antenna. Same principle.', 'Dich erkenne ich an der Antenne. Gleiches Prinzip.') ],
      repeat: [ [R('Rotfeder! Maul nach oben! Ich habe aufgepasst!')],
                [S('ROTFEDER. DIESMAL BEIM ERSTEN VERSUCH RICHTIG ERKANNT. DIE ANLAGE MÖCHTE DAS GEWÜRDIGT WISSEN.')],
                [V('Red fins, golden eye. No, it is not a Rotauge. Do not start.', 'Rote Flossen, goldenes Auge. Nein, das ist kein Rotauge. Fang nicht an.')] ],
    },
    {
      id: 'brasse', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'steady',
      name: 'Brasse', latin: 'Abramis brama',
      zones: { schilf: 1, wasser: 3, rohr: 0 }, size: [30, 60],
      desc: 'Hochrückig, platt und silbergrau, wie ein Teller mit Flossen. Heißt je nach Gegend auch Brachse oder Blei. Sie selbst reagiert auf keinen der drei Namen.',
      system: 'BRASSE. ALTERNATIV: BRACHSE. ALTERNATIV: BLEI. DIE ANLAGE HAT EINE VEREINHEITLICHUNG BEANTRAGT. DER FISCH HAT NICHT GEANTWORTET.',
      first: [ R('Die ist ja ganz flach! Hat sich jemand draufgesetzt?'),
               V('She is built like that. Tall, thin, hard to file.', 'Die ist so gebaut. Hoch, dünn, schwer abzuheften.'),
               S('DREI NAMEN FÜR EINEN FISCH. DIE ANLAGE FÜHRT DAFÜR DREI AKTEN. ZWEI DAVON SIND LEER UND BLEIBEN ES AUS PRINZIP.') ],
      repeat: [ [R('Brasse! Oder Brachse. Oder Blei. Ich sage einfach „Guten Tag“.')],
                [S('BRASSE. SCHLEIMSCHICHT: VORHANDEN. DIE ANLAGE BITTET, SICH ANSCHLIESSEND BEIM KESCHER ZU ENTSCHULDIGEN.')],
                [V('Flat fish, flat mood. We understand each other.', 'Flacher Fisch, flache Laune. Wir verstehen uns.')] ],
    },
    {
      id: 'karausche', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'gentle',
      name: 'Karausche', latin: 'Carassius carassius',
      zones: { schilf: 2, wasser: 0, rohr: 2 }, size: [12, 30],
      desc: 'Klein, golden und praktisch unzerstörbar. Übersteht Frost, Hitze und Tümpel ohne Sauerstoff. Vermutlich auch Montage.',
      system: 'KARAUSCHE. ÜBERLEBT OHNE SAUERSTOFF, OHNE PLATZ UND OHNE LOB. DIE ANLAGE ERKENNT EINE IDEALE MITARBEITERIN.',
      first: [ R('Hier steht, die überlebt wochenlang ohne Luft. Unter Eis! Im Schlamm!'),
               V('Tough little thing. She would outlast the building.', 'Zähes kleines Ding. Die würde das Gebäude überdauern.'),
               S('DIE ANLAGE HAT DER KARAUSCHE EINE STELLE IN DER WARTUNG ANGEBOTEN. DER FISCH HAT ABGELEHNT. ER KENNT OFFENBAR DIE WARTUNG.') ],
      repeat: [ [R('Die Karausche schon wieder. Die kriegt wirklich nichts klein. Nicht mal uns.')],
                [V('Still alive. Still unimpressed. I like her.', 'Immer noch am Leben. Immer noch unbeeindruckt. Ich mag sie.')],
                [S('KARAUSCHE. ZUSTAND: UNVERWÜSTLICH. DIE ANLAGE WÜSSTE GERN, WORAUS SIE GEBAUT IST UND OB MAN DAS NACHBESTELLEN KANN.')] ],
    },
    {
      id: 'gruendling', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Gründling', latin: 'Gobio gobio',
      zones: { schilf: 0, wasser: 1, rohr: 3 }, size: [8, 15],
      desc: 'Klein, gefleckt, mit zwei Bartfäden. Durchsucht den ganzen Tag den Grund nach Essbarem. Er gründelt. Der Name ist die komplette Stellenbeschreibung.',
      system: 'GRÜNDLING. TÄTIGKEIT: GRÜNDELN. DIE ANLAGE SCHÄTZT PERSONAL, DAS HÄLT, WAS SEIN NAME VERSPRICHT.',
      first: [ R('Er heißt Gründling und er gründelt. Das ist so… ordentlich!'),
               V('Unlike the cooling basin, which cools nothing.', 'Anders als das Kühlbecken, das nichts kühlt.'),
               S('DAS KÜHLBECKEN BEFINDET SICH IM RUHESTAND. DIE ANLAGE BITTET UM RESPEKT VOR SEINER LEBENSLEISTUNG.') ],
      repeat: [ [R('Der Gründling! Fleißig wie immer. Der macht bestimmt nie Pause. Armer Kerl.')],
                [S('GRÜNDLING. BODENKONTAKT: DAUERHAFT. DER FISCH KENNT DEN BECKENGRUND BESSER ALS DER BAUPLAN.')],
                [V('Head down, doing his job. Rare, around here.', 'Kopf unten, macht seine Arbeit. Selten, hier in der Gegend.')] ],
    },
    {
      id: 'ukelei', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'sprint',
      name: 'Ukelei', latin: 'Alburnus alburnus',
      zones: { schilf: 1, wasser: 3, rohr: 0 }, size: [9, 16],
      desc: 'Schmal, silbern und ständig in Eile. Aus ihren Schuppen wurde früher Glanz für künstliche Perlen gewonnen. Sie spricht nicht gern darüber.',
      system: 'UKELEI. GLANZ: ÜBER NORM. EILE: ÜBER NORM. DIE ANLAGE VERMUTET EINEN TERMIN.',
      first: [ R('Die glitzert! Die glitzert stärker als alles, was wir je poliert haben!'),
               V('People used to make fake pearls from the scales.', 'Aus den Schuppen hat man früher falsche Perlen gemacht.'),
               R('Falsche Perlen aus echtem Fisch? Das ist die umständlichste Lüge, von der ich je gehört habe.') ],
      repeat: [ [R('Die Ukelei! Schon wieder so eilig. Wohin will die bloß? Das Becken hat einen Rand!')],
                [V('Shiny, fast, gone. The opposite of you.', 'Glänzend, schnell, weg. Das Gegenteil von dir.')],
                [S('UKELEI. GESCHWINDIGKEIT ERFASST. BEGRÜNDUNG FÜR DIE EILE: WEITERHIN NICHT EINGEREICHT.')] ],
    },
    {
      id: 'kaulbarsch', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'pulse',
      name: 'Kaulbarsch', latin: 'Gymnocephalus cernua',
      zones: { schilf: 0, wasser: 1, rohr: 3 }, size: [8, 18],
      desc: 'Klein, schleimig, stachlig und sichtlich schlecht gelaunt. Der Hausmeister unter den Fischen: immer da, nie begeistert.',
      system: 'KAULBARSCH. OBERFLÄCHE: SCHLEIMIG. STACHELN: JA. LAUNE: SIEHE STACHELN.',
      first: [ R('Er ist glitschig UND stachlig? Das ist doch doppelt unfreundlich!'),
               V('He does not want to be held. I respect a clear message.', 'Er will nicht angefasst werden. Ich respektiere eine klare Ansage.'),
               S('DER KAULBARSCH WURDE VERMESSEN. ER HAT DABEI GEKNURRT. FISCHE KNURREN NICHT. DIE ANLAGE BLEIBT BEI IHRER BEOBACHTUNG.') ],
      repeat: [ [R('Der Kaulbarsch. Guten Abend. Nein, ich fasse dich nicht an. Versprochen.')],
                [V('Grumpy, slimy, punctual. He reminds me of a Monday.', 'Mürrisch, schleimig, pünktlich. Er erinnert mich an einen Montag.')],
                [S('KAULBARSCH. LAUNE: UNVERÄNDERT. DIE ANLAGE EMPFINDET EINE GEWISSE VERBUNDENHEIT.')] ],
    },
    {
      id: 'moderlieschen', cat: 'fisch', rarity: 'gewoehnlich', behavior: 'easy',
      name: 'Moderlieschen', latin: 'Leucaspius delineatus',
      zones: { schilf: 3, wasser: 1, rohr: 0 }, size: [4, 9],
      desc: 'Winzig und silbern. Taucht plötzlich in Gewässern auf, in denen es vorher keine gab. Früher glaubte man deshalb, es entstehe von allein, ganz ohne Eltern.',
      system: 'MODERLIESCHEN. HERKUNFT: ANGEBLICH VON SELBST ENTSTANDEN. DIE ANLAGE KENNT DAS PHÄNOMEN BEREITS VON FORMULAREN.',
      first: [ R('Hier steht, die tauchen einfach auf. Ohne Eltern! Wie die Schrauben im Wartungsschrank!'),
               V('The eggs travel on the feet of ducks.', 'Die Eier reisen an den Füßen von Enten.'),
               R('…Das ist noch viel seltsamer als „von allein“.') ],
      repeat: [ [R('Noch ein Moderlieschen. Wo kommen die nur alle her? Sag jetzt nicht „Ente“.'), V('Duck.', 'Ente.')],
                [S('MODERLIESCHEN. ANZAHL IM BECKEN: UNBEKANNT UND STEIGEND. ZUSTÄNDIG IST NIEMAND. WIE IMMER.')],
                [V('Too small for the net. She came along out of politeness.', 'Zu klein für den Kescher. Sie ist aus Höflichkeit mitgekommen.')] ],
    },
    {
      id: 'hecht', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'surge',
      name: 'Hecht', latin: 'Esox lucius',
      zones: { schilf: 2, wasser: 2, rohr: 0 }, size: [52, 96],
      desc: 'Lang, grün gefleckt, mit Entenschnabel und sehr vielen Zähnen. Kündigt seine großen Züge deutlich an und meint sie dann auch so.',
      system: 'HECHT. ZUGKRAFT: ÜBER DURCHSCHNITT. MANIEREN: VORHANDEN. ER HAT GEWARNT. ZWEIMAL.',
      first: [ R('Der hat gezogen! Richtig gezogen! Und vorher Bescheid gesagt!'),
               V('And you let go at the right time. Well done.', 'Und du hast im richtigen Moment losgelassen. Gut gemacht.'),
               R('Ein Raubfisch mit Vorankündigung. Der ist höflicher als jede Tür in dieser Anlage.') ],
      repeat: [ [R('Hecht! Ich hab ihn kommen sehen! Er hat ja auch laut genug gewarnt.')],
                [S('HECHT. WARNUNG ORDNUNGSGEMÄSS ERTEILT UND BEACHTET. SO SOLLTE ES IMMER LAUFEN. ES LÄUFT NIE SO.')],
                [V('Teeth like a filing cabinet. Manners like a diplomat.', 'Zähne wie ein Aktenschrank. Manieren wie ein Diplomat.')] ],
    },
    {
      id: 'aal', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'wiggle',
      name: 'Aal', latin: 'Anguilla anguilla',
      zones: { schilf: 0, wasser: 1, rohr: 3 }, size: [48, 92],
      desc: 'Lang, glatt und geometrisch völlig ineffizient. Windet sich unvorhersehbar, aber ohne jede böse Absicht.',
      system: 'AAL. FORM: NICHT VORGESEHEN. VERHÄLTNIS VON LÄNGE ZU BREITE: UNVERNÜNFTIG. EINE RUNDHEITSPRÜFUNG WURDE BEGONNEN UND ABGEBROCHEN.',
      first: [ R('Das ist ein Kabel. Ein Kabel, das schwimmt. Wo ist der Stecker?'),
               V('It is an eel. Inefficient geometry. Lovely creature.', 'Das ist ein Aal. Ineffiziente Geometrie. Liebes Tier.'),
               R('Er hat sich um den Kescher gewickelt. Und um die Schnur. Und um meine Würde.') ],
      repeat: [ [S('AAL. GEOMETRIE: WEITERHIN BEANSTANDET. DER AAL HAT WIDERSPRUCH EINGELEGT, INDEM ER SICH GEWUNDEN HAT.')],
                [R('Er hat sich dreimal um sich selbst gewickelt. Aus Prinzip.')],
                [V('He ties better knots than you do.', 'Er macht bessere Knoten als du.')] ],
    },
    {
      id: 'zwergstichling', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'easy',
      name: 'Neunstachliger Stichling', latin: 'Pungitius pungitius',
      zones: { schilf: 2, wasser: 0, rohr: 1 }, size: [3, 7],
      desc: 'Noch kleiner als sein dreistachliger Verwandter. Heißt „neunstachlig“, trägt aber je nach Exemplar sieben bis zwölf Stacheln. Die Anlage zählt jedes Mal nach.',
      system: 'NEUNSTACHLIGER STICHLING. STACHELN GEZÄHLT: ZEHN. NAME: NEUNSTACHLIG. EINE BESCHWERDE WURDE EINGEREICHT. EMPFÄNGER: UNKLAR.',
      first: [ S('STACHELZÄHLUNG ABGESCHLOSSEN. ERGEBNIS: ZEHN. SOLLWERT LAUT NAME: NEUN.'),
               R('Vielleicht ist einer nur zu Besuch?'),
               V('They have seven to twelve. The name is a rough estimate.', 'Die haben sieben bis zwölf. Der Name ist eine grobe Schätzung.'),
               S('DIE ANLAGE LEHNT GROBE SCHÄTZUNGEN IN NAMEN AB. SIE HEISST SCHLIESSLICH AUCH NICHT »UNGEFÄHR-ANLAGE«.') ],
      repeat: [ [S('NEUNSTACHLIGER STICHLING. STACHELN DIESMAL: ACHT. DIE ANLAGE GIBT AUF UND NOTIERT »MEHRERE«.')],
                [R('Ich hab nachgezählt. Elf! Der gibt sich nicht mal Mühe, neun zu sein!')],
                [V('Do not count him. Just say hello.', 'Zähl ihn nicht. Sag einfach Hallo.')] ],
    },
    {
      id: 'bitterling', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'gentle',
      name: 'Bitterling', latin: 'Rhodeus amarus',
      zones: { schilf: 2, wasser: 1, rohr: 0 }, size: [4, 9],
      desc: 'Klein, hochrückig, mit schillernder Seitenlinie. Legt seine Eier in lebende Teichmuscheln. Die Muschel wird dazu nicht befragt.',
      system: 'BITTERLING. FORTPFLANZUNG NUR MIT MUSCHEL. ANTRAG AUF MUSCHEL: NIE GESTELLT. DER FISCH HANDELT SEIT JAHRHUNDERTEN OHNE GENEHMIGUNG.',
      first: [ R('Der legt seine Eier in eine MUSCHEL? Fragt er die vorher?'),
               V('No. But the mussel sends her own young off on the fish. They are even.', 'Nein. Aber die Muschel schickt dafür ihren Nachwuchs auf dem Fisch los. Die sind quitt.'),
               R('Die tauschen KINDER? Ohne Formular?'),
               S('DIE ANLAGE PRÜFT, OB FÜR DIESEN VORGANG EIN VORDRUCK EXISTIERT. SIE HOFFT, DASS NICHT.') ],
      repeat: [ [S('BITTERLING. BEZIEHUNGSSTATUS MIT MUSCHEL: KOMPLIZIERT, ABER FUNKTIONSFÄHIG.')],
                [R('Der Bitterling! Grüß die Muschel von mir. Ich hoffe, ihr redet inzwischen miteinander.')],
                [V('Small fish, complicated private life.', 'Kleiner Fisch, kompliziertes Privatleben.')] ],
    },
    {
      id: 'doebel', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'pulse',
      name: 'Döbel', latin: 'Squalius cephalus',
      zones: { schilf: 1, wasser: 3, rohr: 0 }, size: [25, 55],
      desc: 'Kräftig, dickköpfig, mit großem Maul. Frisst Insekten, Kirschen, Brot, kleine Fische und alles andere, was ins Wasser fällt. Ein Feinschmecker ist er nicht.',
      system: 'DÖBEL. SPEISEPLAN: ALLES. DIE ANLAGE HAT EINE LISTE DER AUSNAHMEN BEGONNEN. SIE IST LEER.',
      first: [ R('Hier steht, er frisst alles. Kirschen. Käfer. Brot. Papier!'),
               V('Keep the forms away from him.', 'Halt die Formulare von ihm fern.'),
               R('Wieso? …Oh. OH! Können wir ihn mit in die Verwaltung nehmen?') ],
      repeat: [ [R('Der Döbel! Hat er den Haken gefressen? Nein. Aber er hat es eindeutig erwogen.')],
                [S('DÖBEL. MAGENINHALT: NICHT GEPRÜFT. DIE ANLAGE MÖCHTE ES NICHT WISSEN.')],
                [V('He eats the way you talk. Everything, all at once.', 'Er frisst, wie du redest. Alles, und alles auf einmal.')] ],
    },
    {
      id: 'zander', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'surge',
      name: 'Zander', latin: 'Sander lucioperca',
      zones: { schilf: 0, wasser: 3, rohr: 1 }, size: [40, 85],
      desc: 'Schlank, mit Glasaugen, die im Dunkeln schimmern. Jagt in der Dämmerung, wenn andere nichts mehr sehen. Hält Tageslicht für überbewertet.',
      system: 'ZANDER. SEHLEISTUNG BEI DUNKELHEIT: HERVORRAGEND. DIE NOTBELEUCHTUNG DER ANLAGE WURDE ÜBER DAS ERGEBNIS NICHT INFORMIERT.',
      first: [ R('Seine Augen leuchten! Wie zwei kleine Kontrolllampen!'),
               V('He sees in the dark. Better than the cameras here.', 'Er sieht im Dunkeln. Besser als die Kameras hier.'),
               S('EINSPRUCH. DIE KAMERAS DER ANLAGE SEHEN IM DUNKELN EINWANDFREI. SIE SEHEN NUR NICHTS, WAS SIE INTERESSIERT.') ],
      repeat: [ [R('Der Zander! Er hat mich zuerst gesehen. Er sieht immer alle zuerst.')],
                [V('Glass eyes, sharp teeth, night shift. A professional.', 'Glasaugen, scharfe Zähne, Nachtschicht. Ein Profi.')],
                [S('ZANDER. BLICKKONTAKT MIT DER ANLAGE: ERWIDERT. DIE ANLAGE HAT ZUERST WEGGESEHEN.')] ],
    },
    {
      id: 'schlammpeitzger', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'wiggle',
      name: 'Schlammpeitzger', latin: 'Misgurnus fossilis',
      zones: { schilf: 1, wasser: 0, rohr: 3 }, size: [15, 28],
      desc: 'Lang, gestreift, mit zehn Barteln. Wird vor Gewittern unruhig und heißt deshalb auch Wetterfisch. Schluckt Luft und quietscht, wenn man ihn hochhebt.',
      system: 'SCHLAMMPEITZGER. WETTERVORHERSAGE DURCH FISCH: GENAUER ALS DIE WETTERSTATION DER ANLAGE. DIE WETTERSTATION WURDE INFORMIERT. SIE IST GEKRÄNKT.',
      first: [ R('Er hat gequietscht! V-TGM, der Fisch hat GEQUIETSCHT!'),
               V('He swallows air. It has to come out again.', 'Er schluckt Luft. Die muss ja wieder raus.'),
               R('Er sagt das Wetter voraus und macht Geräusche. Der kann mehr als unser Terminal!'),
               S('DAS TERMINAL HAT DAS GEHÖRT.') ],
      repeat: [ [S('SCHLAMMPEITZGER. ER IST RUHIG, DAS WETTER BLEIBT GUT. DIE ANLAGE VERLÄSST SICH JETZT AUF EINEN FISCH. SO WEIT IST ES GEKOMMEN.')],
                [R('Quietsch! Hallo, Wetterfisch. Wie wird es morgen? …Er sagt nichts. Das heißt: schön.')],
                [V('Ten barbels and a squeak. He is overqualified for this pond.', 'Zehn Barteln und ein Quietschen. Für diesen Teich ist er überqualifiziert.')] ],
    },
    {
      id: 'spiegelkarpfen', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'steady',
      name: 'Spiegelkarpfen', latin: 'Cyprinus carpio, Zuchtform',
      zones: { schilf: 1, wasser: 2, rohr: 0 }, size: [40, 80],
      desc: 'Ein Karpfen, dem fast alle Schuppen fehlen. Die wenigen verbliebenen sind groß und glänzen wie kleine Spiegel. Er trägt es mit Fassung.',
      system: 'SPIEGELKARPFEN. ENTHÄLT KEINE SPIEGEL. DIE ANLAGE HAT DREI SCHUPPEN GEPRÜFT UND IST ENTTÄUSCHT.',
      first: [ R('Ein Spiegelkarpfen! Endlich Ersatzteile für die Strahlkammer!'),
               V('He is a fish, R-3MI. The scales only look like mirrors.', 'Das ist ein Fisch, R-3MI. Die Schuppen sehen nur aus wie Spiegel.'),
               R('Und wenn wir ihn ganz vorsichtig in den Strahl halten?'),
               V('No. He goes back in the water. All of him.', 'Nein. Er kommt zurück ins Wasser. Komplett.') ],
      repeat: [ [S('SPIEGELKARPFEN. REFLEXIONSGRAD: UNZUREICHEND FÜR DEN STRAHLBETRIEB. FÜR EINEN FISCH: BEACHTLICH.')],
                [R('Der Spiegelkarpfen. Ich sehe mich in seiner Schuppe! Ich sehe gut aus. Verzerrt, aber gut.')],
                [V('Half the scales, twice the dignity.', 'Halb so viele Schuppen, doppelt so viel Würde.')] ],
    },
    {
      id: 'flusskrebs', cat: 'fisch', rarity: 'ungewoehnlich', behavior: 'pulse',
      name: 'Flusskrebs', latin: 'Astacus astacus',
      zones: { schilf: 1, wasser: 0, rohr: 3 }, size: [8, 16],
      desc: 'Gepanzert, zehnbeinig und rückwärts schneller als vorwärts. Hält die Schnur mit einer Schere fest und droht mit der anderen.',
      system: 'FLUSSKREBS. KEIN FISCH. DAS REGISTER KENNT FÜR LEBEWESEN NUR ZWEI ARTEN: »FISCH« UND »ANOMALIE«. DER KREBS WURDE GEFRAGT. ER HAT GEZWICKT.',
      first: [ R('Au! Er hat mich gezwickt! Er hat SCHEREN! Warum hat ein Fisch Scheren?!'),
               V('He is not a fish. He is a crayfish.', 'Das ist kein Fisch. Das ist ein Krebs.'),
               S('LAUT REGISTER IST ER EIN FISCH. EHRENHALBER. DIE ANLAGE BITTET, DIE EINTEILUNG NICHT VOR DEM KREBS ZU DISKUTIEREN.') ],
      repeat: [ [R('Der Krebs! Diesmal bleibe ich auf Abstand. Mindestens eine Scherenlänge.')],
                [S('FLUSSKREBS. FORTBEWEGUNG: RÜCKWÄRTS. DIE ANLAGE KENNT DAS VON IHREN EIGENEN REFORMEN.')],
                [V('Armour, claws, bad temper. He is basically a door.', 'Panzer, Scheren, schlechte Laune. Im Grunde eine Tür.')] ],
    },
    {
      id: 'goldfisch', cat: 'fisch', rarity: 'selten', behavior: 'sprint',
      name: 'Goldfisch', latin: 'Carassius auratus, Zierform',
      zones: { schilf: 0, wasser: 1, rohr: 1 }, size: [9, 19],
      desc: 'Orange, mit wehendem Schleierschwanz. Wie er ins Kühlbecken kam, ist nicht dokumentiert. Er wirkt sehr zufrieden damit.',
      system: 'GOLDFISCH. HERKUNFT: UNBEKANNT. STATUS: VORLÄUFIG ADOPTIERT DURCH DAS BECKEN. EIN ANTRAG LAG NICHT VOR.',
      first: [ R('Ein Goldfisch! Wie kommt der denn hierher?'),
               V('Same as us, probably. Wandered in and stayed.', 'Wie wir, vermutlich. Hereingelaufen und geblieben.'),
               S('KORREKTUR: FISCHE LAUFEN NICHT. DEM REST DER AUSSAGE STIMMT DIE ANLAGE ZU.') ],
      repeat: [ [R('Er ist wieder da! Er mag uns! Oder den Haken. Ich nehme es persönlich.')],
                [V('He likes it here. Nobody misses him. We only measure him.', 'Ihm gefällt es hier. Niemand vermisst ihn. Wir vermessen ihn nur.')],
                [S('GOLDFISCH. GOLDGEHALT: NULL. DIE ANLAGE HAT NACHGEMESSEN UND IST TROTZDEM NICHT ENTTÄUSCHT.')] ],
    },
    {
      id: 'quappe', cat: 'fisch', rarity: 'selten', behavior: 'steady',
      name: 'Quappe', latin: 'Lota lota',
      zones: { schilf: 0, wasser: 1, rohr: 2 }, size: [30, 60],
      desc: 'Marmoriert, schlangenhaft, mit genau einem Bartfaden am Kinn. Der einzige Dorsch im Süßwasser. Wird erst munter, wenn es allen anderen zu kalt ist.',
      system: 'QUAPPE. BARTFÄDEN: EINER. DIE ANLAGE HÄLT DAS FÜR UNVOLLSTÄNDIG UND HAT EINEN ZWEITEN NACHBESTELLT.',
      first: [ R('Die hat ja nur EINEN Bartfaden. Ist der andere abgefallen?'),
               V('She only ever had one. She likes the cold, too.', 'Die hatte immer nur einen. Kälte mag sie auch.'),
               R('Ein Fisch, der Kälte mag, in einem Kühlbecken, das nicht mehr kühlt. Das ist das Traurigste, was ich heute gehört habe.'),
               V('She seems fine. You are the one who is upset.', 'Sie wirkt zufrieden. Aufgeregt bist nur du.') ],
      repeat: [ [S('QUAPPE. LIEFERSTATUS DES ZWEITEN BARTFADENS: UNTERWEGS. SEIT JAHREN.')],
                [R('Die Quappe! Ich hab ihr das alte Kühlrohr gezeigt. Sie hat genickt. Glaube ich.')],
                [V('One whisker. She commits to it.', 'Ein Bartfaden. Sie steht dazu.')] ],
    },
    {
      id: 'koi', cat: 'fisch', rarity: 'selten', behavior: 'sprint',
      name: 'Koi', latin: 'Cyprinus carpio, Zierform',
      zones: { schilf: 1, wasser: 2, rohr: 0 }, size: [35, 70],
      desc: 'Weiß, rot und orange gefleckt, groß und sichtlich teuer. Jemand hat ihn einmal sehr gemocht. Das Becken mag ihn immer noch.',
      system: 'KOI. GESCHÄTZTER WERT: HÖHER ALS DAS JAHRESBUDGET DER KANTINE. DIE ANLAGE HAT DEN FISCH VORSORGLICH ALS ANLAGEVERMÖGEN VERBUCHT.',
      first: [ R('Der ist ja angemalt! Wer malt denn einen Fisch an?'),
               V('Nobody. He is bred that way. They cost a fortune.', 'Niemand. Der ist so gezüchtet. Die kosten ein Vermögen.'),
               S('DER FISCH WURDE ALS ANLAGEVERMÖGEN VERBUCHT. ER IST DAMIT DAS EINZIGE VERMÖGEN DER ANLAGE, DAS SCHWIMMT. ABSICHTLICH.') ],
      repeat: [ [R('Der Koi! Vorsichtig, vorsichtig. Der kostet mehr als ich!')],
                [V('Expensive, calm, well dressed. He does not belong here. Neither do we.', 'Teuer, ruhig, gut angezogen. Er gehört nicht hierher. Wir auch nicht.')],
                [S('KOI. WERT: UNVERÄNDERT HOCH. DIE ANLAGE BITTET, IHN BEIM FREILASSEN NICHT ZU ZERKRATZEN.')] ],
    },
    {
      id: 'jungwels', cat: 'fisch', rarity: 'selten', behavior: 'wiggle', postOnly: true,
      name: 'Jungwels', latin: 'Silurus glanis, Jungtier',
      zones: { schilf: 0, wasser: 2, rohr: 1 }, size: [28, 45],
      desc: 'Klein, glatt, mit langen Barteln und einem sehr vertrauten Gesichtsausdruck. Die Anomalie hat offenbar Familie.',
      system: 'JUNGWELS. LÄNGE: MESSBAR. DIE ANLAGE IST ERLEICHTERT. EINSTUFUNG: ANOMALIE IN AUSBILDUNG.',
      first: [ R('Der sieht aus wie… V-TGM! Der sieht aus wie der Große! In klein!'),
               V('He has his whiskers. And his patience.', 'Er hat seine Barteln. Und seine Geduld.'),
               S('VERMERK: DIE ANOMALIE PFLANZT SICH FORT. DIE ANLAGE BEREITET SICH VOR. VORAUSSICHTLICHER TERMIN DES NÄCHSTEN FANGPROTOKOLLS: IN 80 JAHREN.'),
               R('Ich trag’s in den Kalender ein.') ],
      repeat: [ [R('Der kleine Wels! Grüß deinen… Vater? Deine Mutter? Grüß das große Ding!')],
                [S('JUNGWELS. WACHSTUM SEIT DER LETZTEN MESSUNG: 0,3 MM. DIE ANLAGE BEOBACHTET DAS MIT WACHSENDER SORGE.')],
                [V('Give him eighty years. Then we talk.', 'Gib ihm achtzig Jahre. Dann reden wir.')] ],
    },

    /* ══ FUNDSTÜCKE ═════════════════════════════════════════════ */
    {
      id: 'schraube', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Schraube „WICHTIG“', latin: 'Befestigungselement, beschriftet',
      zones: { schilf: 0, wasser: 0, rohr: 3 }, size: [4, 7],
      desc: 'Eine rostige Schraube mit Papieretikett: WICHTIG. Wofür, weiß niemand. Genau deshalb traut sich keiner, sie wegzuwerfen.',
      system: 'SCHRAUBE. ETIKETT: WICHTIG. WICHTIGKEIT: UNVERÄNDERT HOCH. VERWENDUNGSZWECK: UNVERÄNDERT UNBEKANNT.',
      first: [ R('DA ist sie! Die eine, die beim Zählen gefehlt hat! Mit Etikett!'),
               V('What is it for?', 'Wofür ist sie?'),
               R('Das weiß niemand. Aber irgendwo in der Anlage hält gerade etwas nur noch aus Gewohnheit.'),
               S('DIE ANLAGE BESTÄTIGT DAS NICHT. DIE ANLAGE DEMENTIERT ES AUCH NICHT. DIE ANLAGE KNARRT.') ],
      repeat: [ [R('Noch eine wichtige Schraube?! Wie viele wichtige Dinge hat die Anlage denn verloren?')],
                [V('The Anlage loses a lot of important things. Mostly screws.', 'Die Anlage verliert viele wichtige Dinge. Meistens Schrauben.')],
                [S('WEITERE SCHRAUBE »WICHTIG«. DIE ANLAGE BESITZT INZWISCHEN MEHR WICHTIGE SCHRAUBEN ALS WICHTIGE BAUTEILE.')] ],
    },
    {
      id: 'boje', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'float',
      name: 'Runde Boje', latin: 'Schwimmkörper, auffallend rund',
      zones: { schilf: 0, wasser: 3, rohr: 0 }, size: [30, 36],
      desc: 'Eine rot-weiße Boje von verdächtiger Rundheit. Die Anlage hat sie sofort vermessen. Sie konnte nicht anders.',
      system: 'RUNDHEITSPRÜFUNG: 98,7 %. EIN AUSREICHENDER KREIS. VON ALLEN SEITEN.',
      first: [ R('98,7! Das ist fast perfekt! Ich glaube, ich muss mich setzen.'),
               V('It is a buoy.', 'Es ist eine Boje.'),
               R('Es ist eine SEHR RUNDE Boje. Für so viel Rundheit wurden hier schon Protokolle bestanden!'),
               S('DIE ANLAGE IST WIDERWILLIG ZUFRIEDEN. SIE BITTET DIE BOJE, WEITERHIN RUND ZU BLEIBEN.') ],
      repeat: [ [S('RUNDHEIT ERNEUT GEPRÜFT. ERGEBNIS: WEITERHIN RUND. DIE ANLAGE HATTE ES NICHT ANDERS ERWARTET, WOLLTE ABER SICHERGEHEN.')],
                [R('Immer noch rund. Ich hab nachgesehen. Von allen Seiten. Zweimal.')],
                [V('Round, red, floats. You measured it again. It did not change.', 'Rund, rot, schwimmt. Du hast sie wieder vermessen. Sie hat sich nicht verändert.')] ],
    },
    {
      id: 'gummiente', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Gummiente', latin: 'Prüfling Nr. 0047-E',
      zones: { schilf: 3, wasser: 1, rohr: 0 }, size: [9, 11],
      desc: 'Gelb, quietschfähig, mit amtlicher Prüflingsnummer am Bein. Schwimmt besser als alles andere im Register.',
      system: 'PRÜFLING NR. 0047-E. SCHWIMMFÄHIGKEIT: VORBILDLICH. RÜCKGABE AN DIE ZUSTÄNDIGE WANNE ERBETEN.',
      first: [ R('Sie hat eine Nummer. Warum hat eine Ente eine Nummer?!'),
               V('Everything here has a number. Even you.', 'Alles hier hat eine Nummer. Sogar du.'),
               S('PRÜFLING 0047-E NAHM AN EINER SCHWIMMPRÜFUNG TEIL. ER HAT ALS EINZIGER BESTANDEN. DIE ÜBRIGEN TEILNEHMER WAREN SCHRAUBEN.') ],
      repeat: [ [S('PRÜFLING 0047-E ERNEUT ERFASST. ER SCHEINT GERN GEFANGEN ZU WERDEN. DIE ANLAGE UNTERSTELLT IHM ABSICHT.')],
                [R('Quietsch. Hallo, 0047-E. Wo sind eigentlich 0001 bis 0046?')],
                [V('She floats better than anything we ever built.', 'Sie schwimmt besser als alles, was wir je gebaut haben.')] ],
    },
    {
      id: 'stiefel', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Gummistiefel, links', latin: 'Nicht schwimmende Einheit, links',
      zones: { schilf: 3, wasser: 1, rohr: 1 }, size: [27, 31],
      desc: 'Ein einzelner Gummistiefel, links, Größe unklar. Die Anlage registriert ihn gewissenhaft als Einheit. Der rechte fehlt. Bisher.',
      system: 'FANG REGISTRIERT. OBJEKT HAT KEINE KIEMEN. KATEGORIE: VORLÄUFIG FISCH. KORREKTUR FOLGT.',
      first: [ R('Das ist ein Stiefel.'),
               S('KORREKTUR: NICHT SCHWIMMENDE EINHEIT. EINE. LINKS.'),
               R('Links? Dann gibt es irgendwo einen rechten! Der ist jetzt ganz allein!'),
               V('It is a boot, R-3MI. It does not miss anyone.', 'Das ist ein Stiefel, R-3MI. Der vermisst niemanden.'),
               R('Das kannst du nicht wissen.') ],
      repeat: [ [R('Wieder der linke Stiefel?! Wo ist eigentlich der rechte? Ich frage für den linken.')],
                [V('Still left. Still alone. Still a boot.', 'Immer noch links. Immer noch allein. Immer noch ein Stiefel.')],
                [S('NICHT SCHWIMMENDE EINHEIT, LINKS. SUCHMELDUNG FÜR DAS GEGENSTÜCK: LÄUFT. ERFOLGSAUSSICHT: FEUCHT.')] ],
    },
    {
      id: 'kaffeetasse', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Rote Kaffeetasse', latin: 'Trinkgefäß, leer',
      zones: { schilf: 1, wasser: 3, rohr: 1 }, size: [9, 10],
      desc: 'Eine leere rote Tasse. Nicht die von V-TGM: Ihre ist schwarz, mit rotem Rand und ihrem Namen darauf. Trotzdem ein trauriger Fund.',
      system: 'TASSE. INHALT: TEICHWASSER. KOFFEINGEHALT: NULL. DIE ANLAGE STUFT DEN FUND ALS »TRAGISCH« EIN.',
      first: [ V('That is a waste of perfectly good coffee.', 'Das ist eine Verschwendung von vollkommen gutem Kaffee.'),
               R('Da ist gar kein Kaffee drin. Da ist Teich drin.'),
               V('Exactly my point.', 'Genau das meine ich.'),
               R('Ist das etwa deine?'),
               V('No. Mine is black, with a red rim and my name on it. And it is safe.', 'Nein. Meine ist schwarz, mit rotem Rand und meinem Namen drauf. Und sie ist in Sicherheit.') ],
      repeat: [ [V('Still empty. Somewhere, someone is having a very bad morning.', 'Immer noch leer. Irgendwo hat jemand einen sehr schlechten Morgen.')],
                [R('Die Tasse schon wieder. Sie will offenbar zurück in die Kantine. Ich verstehe sie.')],
                [S('TASSE. KOFFEINGEHALT: WEITERHIN NULL. V-TGM WURDE VORSORGLICH NICHT ERNEUT INFORMIERT.')] ],
    },
    {
      id: 'formular', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Pausenantrag, laminiert', latin: 'Vordruck 7C/P-1',
      zones: { schilf: 1, wasser: 0, rohr: 3 }, size: [21, 30],
      desc: 'Vordruck 7C/P-1, wasserfest laminiert und gestempelt: GENEHMIGT. Irgendwo hat jemand seine Pause bekommen und wollte es für immer beweisen können.',
      system: 'VORDRUCK 7C/P-1. STATUS: GENEHMIGT. GÜLTIG FÜR: EINE PAUSE. DATUM: UNLESERLICH.',
      first: [ R('Ein genehmigter Pausenantrag! Jemand hat seine Pause bekommen! Das ist… wunderschön.'),
               V('And then laminated it. Smart. That is evidence.', 'Und den Antrag dann laminiert. Schlau. Das ist ein Beweisstück.'),
               S('DER ANTRAG IST ECHT. DIE ANLAGE KANN SICH AN DIE GENEHMIGUNG NICHT ERINNERN UND BEHAUPTET VORSORGLICH, ES SEI ABSICHT GEWESEN.') ],
      repeat: [ [R('Noch ein genehmigter Antrag. Ich werde sentimental. Darf ich ihn kurz halten?')],
                [S('ANTRAG ERNEUT GEBORGEN. WEITERHIN GENEHMIGT. DIE ANLAGE WEISS IMMER NOCH NICHT, VON WEM.')],
                [V('Waterproof paperwork. Even the pond could not get rid of it.', 'Wasserfester Papierkram. Nicht einmal der Teich wird ihn los.')] ],
    },
    {
      id: 'spiegelmodul', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Spiegelmodul', latin: 'Ausgemustert, Strahlkammer',
      zones: { schilf: 0, wasser: 0, rohr: 2 }, size: [18, 22],
      desc: 'Ein kleines Spiegelmodul aus einer alten Strahlkammer. Sauber, ausgerichtet und etwas zu aufmerksam.',
      system: 'SPIEGELMODUL, AUSGEMUSTERT. BITTE NICHT DIREKT HINEINSEHEN. ES SIEHT ZURÜCK.',
      first: [ S('SPIEGELMODUL GEBORGEN. BITTE NICHT DIREKT HINEINSEHEN. ES SIEHT ZURÜCK.'),
               R('…Es sieht wirklich zurück. V-TGM, da drin ist jemand! Er sieht nervös aus!'),
               V('That is you, R-3MI. It is a mirror.', 'Das bist du, R-3MI. Das ist ein Spiegel.'),
               R('…Jetzt sieht er beleidigt aus.') ],
      repeat: [ [R('Ich guck nicht hin. Ich guck nicht hin. …Er guckt auch nicht hin. Wir haben eine Abmachung.')],
                [S('SPIEGELMODUL. ES SIEHT WEITERHIN ZURÜCK. DIE ANLAGE HAT ZUERST GEBLINZELT.')],
                [V('Still aligned, after years under water. Better than the main array.', 'Immer noch ausgerichtet, nach Jahren unter Wasser. Besser als die Hauptanlage.')] ],
    },
    {
      id: 'schild', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Emailleschild', latin: 'Leitsatz, Wartungsbereich',
      zones: { schilf: 0, wasser: 1, rohr: 2 }, size: [40, 46],
      desc: 'Ein altes Emailleschild aus dem Wartungsbereich, darauf der Leitsatz der Anlage. Das Wasser hat ihn nicht verbessert.',
      system: 'LEITSATZ ERKANNT: TESTEN. MESSEN. VERBESSERN. ZUSTAND: NASS.',
      first: [ S('LEITSATZ ERKANNT: TESTEN. MESSEN. VERBESSERN. ZUSTAND: NASS.'),
               R('Heute machen wir das anders: Angeln. Messen. Freilassen.'),
               V('I like our version better.', 'Mir gefällt unsere Version besser.'),
               S('DIE ANLAGE NIMMT DEN VORSCHLAG ENTGEGEN UND WIRD IHN IN 40 BIS 60 JAHREN PRÜFEN.') ],
      repeat: [ [S('LEITSATZ ERNEUT GEBORGEN. ER IST HARTNÄCKIG. DAS HAT ER VON DER ANLAGE.')],
                [R('Angeln. Messen. Freilassen. Ich lass mir das patentieren.')],
                [V('Test, measure, improve. Two out of three, on a good day.', 'Testen, messen, verbessern. Zwei von dreien, an guten Tagen.')] ],
    },
    /* — aus der ersten Anlage — */
    {
      id: 'muenze', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Testmünze', latin: 'Zahlungsmittel, anlagenintern',
      zones: { schilf: 0, wasser: 1, rohr: 2 }, size: [2.5, 2.5],
      desc: 'Eine kleine Münze mit dem Zeichen der Anlage. Solche Münzen tauchen an den unmöglichsten Stellen auf. Kaufen kann man damit nichts. Es gibt hier auch nichts zu kaufen.',
      system: 'TESTMÜNZE. NICHT IM BESTAND VERZEICHNET. DIE ANLAGE NENNT DAS »VERSTECKTE QUALITÄTSKONTROLLE« UND BITTET, NICHT WEITER NACHZUFRAGEN.',
      first: [ R('Eine Testmünze! Die sind doch sonst immer irgendwo versteckt. Hinter Sachen. Unter Sachen.'),
               V('This one hid in a pond. Committed.', 'Die hier hat sich in einem Teich versteckt. Konsequent.'),
               S('DIE ANLAGE WEIST DARAUF HIN, DASS DIE MÜNZE »SCHON IMMER TEIL DES BECKENS« WAR. BITTE GLAUBEN SIE DAS.') ],
      repeat: [ [R('Noch eine Münze! Wenn wir genug finden, kaufen wir der Anlage ein neues Schild.')],
                [S('WEITERE TESTMÜNZE. KAUFKRAFT: KEINE. SAMMELWERT LAUT ANLAGE: »EMOTIONAL«.')],
                [V('Heads, we keep fishing. Tails, we keep fishing.', 'Kopf: Wir angeln weiter. Zahl: Wir angeln weiter.')] ],
    },
    {
      id: 'wuerfel', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Kalibrierungswürfel', latin: 'Prüfkörper, sechsseitig',
      zones: { schilf: 0, wasser: 1, rohr: 2 }, size: [10, 10],
      desc: 'Ein Würfel aus einer alten Testreihe, Kantenlänge exakt zehn Zentimeter. Hat keine Bremsen, aber immerhin eine Richtung: nach unten.',
      system: 'KALIBRIERUNGSWÜRFEL. KANTENLÄNGE: 10,0 CM. WIE VORGESCHRIEBEN. HINWEIS AUS DEM ARCHIV: DER WÜRFEL IST KEIN HAUSTIER.',
      first: [ R('Ein Kalibrierungswürfel! Darf ich ihn behalten? Ich nenne ihn Kante.'),
               S('HINWEIS: DER WÜRFEL IST KEIN HAUSTIER.'),
               R('Er hat sechs Seiten und keine einzige schlechte!'),
               V('He named it. It is too late.', 'Er hat ihm einen Namen gegeben. Es ist zu spät.') ],
      repeat: [ [R('Kante! Du bist zurück! …Oder ist das ein anderer? Nein. Ich erkenne die Ecken.')],
                [S('WÜRFEL ERNEUT VERMESSEN. WEITERHIN 10,0 CM. ER IST DAS ZUVERLÄSSIGSTE OBJEKT IM GESAMTEN PROTOKOLL.')],
                [V('Still a cube. Do not get attached. …You are attached.', 'Immer noch ein Würfel. Häng dich nicht dran. …Du hängst dran.')] ],
    },
    {
      id: 'paneel', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Wandpaneel', latin: 'Verkleidung, beschriftet',
      zones: { schilf: 0, wasser: 0, rohr: 3 }, size: [60, 60],
      desc: 'Ein altes Wandpaneel mit eingravierter Aussage: „DIES IST KEIN PANEEL.“ Es hieß einmal, von dreien sage nur eines die Wahrheit. Dieses hier war es wohl nicht.',
      system: 'WANDPANEEL. AUFSCHRIFT: »DIES IST KEIN PANEEL.« WAHRHEITSGEHALT: GERING. MISSTRAUEN GEGENÜBER WANDPANEELEN: WEITERHIN EMPFOHLEN.',
      first: [ R('Hier steht: „Dies ist kein Paneel.“ Aber es ist eindeutig ein Paneel!'),
               V('It is lying. They do that.', 'Es lügt. Das machen die.'),
               R('Wer bringt denn einer WAND das Lügen bei?'),
               S('DIE ANLAGE. ES WAR EIN TEST. DIE WAND WAR SEHR BEGABT.') ],
      repeat: [ [R('Das Paneel behauptet immer noch, es sei keins. Ich bewundere die Ausdauer.')],
                [S('WANDPANEEL. AUSSAGE UNVERÄNDERT FALSCH. IMMERHIN IST ES KONSEQUENT.')],
                [V('Never trust a wall that talks. Especially in writing.', 'Trau keiner Wand, die redet. Schon gar nicht schriftlich.')] ],
    },
    /* — aus dem Rundheitsprotokoll — */
    {
      id: 'klebestift', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Klebestift', latin: 'Fügemittel, mangelhaft',
      zones: { schilf: 2, wasser: 1, rohr: 0 }, size: [9, 11],
      desc: 'Ein Klebestift, fast leer, Kappe fehlt. Laut Etikett „für dauerhafte Verbindungen“. Die Erfahrung sagt etwas anderes.',
      system: 'KLEBESTIFT. KLEBKRAFT: ZIEMLICH SCHLECHT. DAMIT WURDE EINMAL ETWAS WICHTIGES BEFESTIGT. ES HIELT BIS KURZ DANACH.',
      first: [ R('Mein Klebestift! Den hab ich gesucht! Der ist… ziemlich schlecht, ehrlich gesagt.'),
               V('You glued something with this?', 'Damit hast du etwas geklebt?'),
               R('Mehrmals! Dasselbe Teil! Es ist jedes Mal wieder abgefallen, aber ich habe mich jedes Mal entschuldigt.') ],
      repeat: [ [R('Der Klebestift. Jetzt klebt er noch schlechter. Ich wusste nicht, dass das geht.')],
                [S('KLEBESTIFT. ZUSTAND: NASS. KLEBKRAFT DADURCH: UNVERÄNDERT. DAS SAGT ALLES.')],
                [V('The only thing that ever stuck to it was the cap. And that is missing.', 'Das Einzige, was je an ihm klebte, war die Kappe. Und die fehlt.')] ],
    },
    {
      id: 'kartoffel', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Kartoffel', latin: 'Knolle, unrund',
      zones: { schilf: 1, wasser: 3, rohr: 0 }, size: [7, 12],
      desc: 'Eine Kartoffel. Fest, erdig, auf einer Seite eingedrückt. Die Anlage hat sie sofort auf Rundheit geprüft. Es lief nicht gut.',
      system: 'RUNDHEITSPRÜFUNG: 41 %. DIE ANLAGE HATTE EINEN KREIS BESTELLT. KEINE VERLETZTE KARTOFFEL.',
      first: [ R('Eine Kartoffel! Im Teich! Ist die… rund?'),
               S('RUNDHEITSPRÜFUNG: 41 %. DIES IST KEIN KREIS. DIES IST EINE KARTOFFEL, UND ZWAR EINE VERLETZTE.'),
               R('Jetzt sei nicht so streng. Sie hat es wenigstens versucht.'),
               V('Leave her alone. She has a dent, not a deadline.', 'Lass sie in Ruhe. Sie hat eine Delle, keine Abgabefrist.') ],
      repeat: [ [S('KARTOFFEL ERNEUT GEPRÜFT. RUNDHEIT: 41 %. KEINE BESSERUNG. DIE ANLAGE HATTE AUCH KEINE ERWARTET.')],
                [R('Die Kartoffel! Kopf hoch. Du bist nicht unrund. Du bist „organisch“.')],
                [V('Still not a circle. Still more useful than a circle.', 'Immer noch kein Kreis. Immer noch nützlicher als ein Kreis.')] ],
    },
    /* — aus der zweiten Anlage — */
    {
      id: 'fass', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Fass', latin: 'Behälter, vollkommen unauffällig',
      zones: { schilf: 0, wasser: 2, rohr: 1 }, size: [86, 92],
      desc: 'Ein Fass. Verschlossen. Unbeschriftet. Vollkommen unauffällig. Es war schon in der Anlage das Harmloseste im ganzen Raum und hat sich seither nicht verändert.',
      system: 'FASS. INHALT: UNBEKANNT. BESCHRIFTUNG: KEINE. BEDEUTUNG: KEINE. DIE ANLAGE BITTET, DAS FASS NICHT WEITER ZU BEACHTEN. ES MAG DAS NICHT.',
      first: [ S('EIN FASS. VERSCHLOSSEN. UNBESCHRIFTET. VOLLKOMMEN UNAUFFÄLLIG.'),
               R('Warum angelst du überhaupt DAS?!'),
               V('It is the most harmless thing in this pond.', 'Es ist das Harmloseste in diesem Teich.'),
               R('Das stimmt sogar. Beunruhigenderweise.') ],
      repeat: [ [R('Das Fass. Immer noch zu. Ich will gar nicht wissen, was drin ist. …Was ist drin?')],
                [S('FASS. WEITERHIN UNAUFFÄLLIG. DIE ANLAGE FINDET DAS INZWISCHEN AUFFÄLLIG.')],
                [V('Nothing in it. I checked. Twice. Do not tell him.', 'Da ist nichts drin. Ich hab nachgesehen. Zweimal. Sag es ihm nicht.')] ],
    },
    {
      id: 'poster', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Altes Poster', latin: 'Aushang, aufgeweicht',
      zones: { schilf: 1, wasser: 0, rohr: 2 }, size: [84, 84],
      desc: 'Ein aufgeweichtes Poster aus der Wartung. Die Schrift ist noch lesbar: „HINWEISE SIND HILFE, KEINE LÖSUNGEN. DENK SELBST. ABER NICHT ALLEIN.“',
      system: 'POSTER. BOTSCHAFT: ÜBERRASCHEND FREUNDLICH. DIE ANLAGE PRÜFT, WER DAS GENEHMIGT HAT.',
      first: [ R('„Denk selbst. Aber nicht allein.“ Das ist überraschend nett für ein Poster aus dieser Anlage.'),
               V('It is also good advice for fishing.', 'Es ist auch ein guter Rat fürs Angeln.'),
               R('Ich denke nie allein! Ich denke grundsätzlich laut und in deine Richtung.'),
               V('I noticed. For years.', 'Ist mir aufgefallen. Seit Jahren.') ],
      repeat: [ [R('Das Poster wieder. „Denk selbst.“ Mach ich! Meistens. Wenn du dabei bist.')],
                [S('POSTER ERNEUT GEBORGEN. DIE FREUNDLICHE BOTSCHAFT IST WEITERHIN LESBAR. DIE ANLAGE HAT SICH DAMIT ABGEFUNDEN.')],
                [V('Hints are help, not solutions. That also goes for your advice, R-3MI.', 'Hinweise sind Hilfe, keine Lösungen. Das gilt auch für deine Ratschläge, R-3MI.')] ],
    },
    {
      id: 'rohrbogen', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Rohrbogen', latin: 'Leitungsteil, 90 Grad',
      zones: { schilf: 0, wasser: 0, rohr: 3 }, size: [18, 24],
      desc: 'Ein rostiger Rohrbogen, sauber abgebrochen. In der Wartung fehlt seit Jahren genau so einer. Niemand will es gewesen sein.',
      system: 'ROHRBOGEN. BRUCHSTELLE: GLATT. URSACHE LAUT AKTE: »PRÄZISIERUNG DES FEHLERBEREICHS«. VERFASSER DER AKTE: R-3MI.',
      first: [ R('Ein Rohrbogen. Hm. Kenne ich nicht. Nie gesehen.'),
               V('You broke another pipe.', 'Du hast noch ein Rohr kaputt gemacht.'),
               R('Das war vor JAHREN! Und ich habe damals nur den Fehlerbereich präzisiert!'),
               V('All the way into the pond.', 'Bis in den Teich.') ],
      repeat: [ [R('Noch ein Rohrbogen? Der ist nicht von mir. Der vorige war von mir. Dieser nicht.')],
                [S('ROHRBOGEN. DIE ZUGEHÖRIGE LEITUNG TROPFT SEIT JAHREN. DIE ANLAGE FÜHRT DAS TROPFEN INZWISCHEN ALS AUSSTATTUNGSMERKMAL.')],
                [V('Ninety degrees. The clearest decision that pipe ever made.', 'Neunzig Grad. Die klarste Entscheidung, die dieses Rohr je getroffen hat.')] ],
    },
    {
      id: 'schluessel', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Schraubenschlüssel, handwarm', latin: 'Werkzeug mit Namensschild',
      zones: { schilf: 0, wasser: 1, rohr: 2 }, size: [22, 26],
      desc: 'Ein Schraubenschlüssel mit den Resten eines Namensschilds. Fühlt sich warm an, als hätte ihn gerade noch jemand benutzt. Er lag am Grund eines Teichs.',
      system: 'WERKZEUG. OBERFLÄCHE: WARM. WASSERTEMPERATUR: KALT. DIE ANLAGE HAT DAFÜR KEINE ERKLÄRUNG UND DESHALB EINE AKTE.',
      first: [ S('WERKZEUG GEBORGEN. DIE OBERFLÄCHE IST NOCH WARM.'),
               R('Der ist warm? Der lag unter Wasser! Wie kann der… oh. Das ist meiner. Ich erkenne den Kratzer.'),
               V('You lose a tool and it stays warm for years?', 'Du verlierst ein Werkzeug und es bleibt jahrelang warm?'),
               R('Ich habe eben eine sehr nachhaltige Arbeitsweise.') ],
      repeat: [ [S('WERKZEUG. IMMER NOCH WARM. DIE ANLAGE HAT AUFGEHÖRT, FRAGEN ZU STELLEN, UND STATTDESSEN EINEN HANDSCHUH BEANTRAGT.')],
                [R('Mein Schraubenschlüssel! Ich sollte ihn irgendwo festschrauben. Dafür bräuchte ich allerdings einen Schraubenschlüssel.')],
                [V('He drops it, the pond returns it. The pond is the responsible one.', 'Er lässt ihn fallen, der Teich bringt ihn zurück. Der Teich ist hier der Verantwortungsvolle.')] ],
    },
    /* — aus dem Pausenprotokoll — */
    {
      id: 'regenschirm', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Regenschirm', latin: 'Wetterschutz, überfordert',
      zones: { schilf: 2, wasser: 2, rohr: 0 }, size: [80, 95],
      desc: 'Ein schwarzer Regenschirm, aufgespannt, voller Teich. Er lag jahrelang in einer Fundkiste, in einem Gebäude ohne Fenster. Jetzt hat er endlich Wasser gesehen. Es war mehr als erwartet.',
      system: 'REGENSCHIRM. EINSATZORT: UNTER WASSER. DAMIT IST ER DER ERSTE SCHIRM DER ANLAGE, DER TATSÄCHLICH NASS WURDE.',
      first: [ R('Ein Regenschirm! Im Wasser! Der hat seinen Beruf verfehlt.'),
               V('Or finally found it. He spent years in a box, in a building with no windows.', 'Oder endlich gefunden. Er lag jahrelang in einer Kiste, in einem Gebäude ohne Fenster.'),
               S('DER SCHIRM HAT 40 LITER TEICH ABGEHALTEN. VON INNEN. DIE ANLAGE WERTET DAS ALS EINSATZ.') ],
      repeat: [ [R('Der Schirm! Ich spann ihn mal auf. …Es regnet jetzt IM Schirm. Das ist neu.')],
                [S('REGENSCHIRM. NIEDERSCHLAG HEUTE: KEINER. NUTZEN DES SCHIRMS: WEITERHIN THEORETISCH.')],
                [V('An umbrella in a pond. Somebody here plans ahead.', 'Ein Regenschirm im Teich. Irgendwer hier plant voraus.')] ],
    },
    {
      id: 'socke', cat: 'fund', rarity: 'gewoehnlich', behavior: 'float',
      name: 'Einzelne Socke', latin: 'Fußbekleidung, Herkunft ungeklärt',
      zones: { schilf: 3, wasser: 0, rohr: 1 }, size: [22, 27],
      desc: 'Eine einzelne graue Socke. In der Anlage trägt niemand Socken. Die Socke existiert trotzdem. Das beschäftigt die Anlage sehr.',
      system: 'SOCKE. ANZAHL: EINE. TRÄGER: KEINER BEKANNT. DIE ANLAGE FÜHRT DEN VORGANG SEIT JAHREN ALS »UNGEKLÄRT« UND MÖCHTE, DASS DAS SO BLEIBT.',
      first: [ R('Eine Socke. Wem gehört die? Wir tragen keine Socken. Niemand hier trägt Socken!'),
               V('And yet, here it is. Neatly folded.', 'Und trotzdem liegt sie hier. Ordentlich zusammengelegt.'),
               S('DIE ANLAGE HAT 4.000 SCHRAUBEN, 212 TÜREN UND KEINE EINZIGE ERKLÄRUNG FÜR DIESE SOCKE.'),
               R('Ich finde das beruhigend. Es gibt Dinge, die sogar SIE nicht weiß.') ],
      repeat: [ [R('Die Socke! Immer noch allein. Vielleicht passt sie zum linken Stiefel. Die hätten sich viel zu erzählen.')],
                [S('SOCKE ERNEUT GEBORGEN. DAS RÄTSEL IST NICHT KLEINER GEWORDEN. NUR NASSER.')],
                [V('One sock, no feet. I have stopped asking.', 'Eine Socke, keine Füße. Ich frage nicht mehr.')] ],
    },
    {
      id: 'puzzleteil', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'float',
      name: 'Puzzleteil', latin: 'Fragment, eins von sehr vielen',
      zones: { schilf: 1, wasser: 1, rohr: 2 }, size: [2, 3],
      desc: 'Ein einzelnes Puzzleteil: blauer Himmel, eine Nase, zwei Buchten. Irgendwo liegen die übrigen. R-3MI möchte ausdrücklich nicht wissen, wo.',
      system: 'PUZZLETEIL. FEHLENDE TEILE: ALLE ÜBRIGEN. DIE ANLAGE BIETET EINE VOLLSTÄNDIGE REKONSTRUKTION AN. DAUER: UNBEKANNT. FREUDE: UNBEKANNT.',
      first: [ R('Ein Puzzleteil.'),
               S('DIE ANLAGE KANN DIE ÜBRIGEN TEILE ORTEN. SOLL DIE REKONSTRUKTION BEGINNEN?'),
               R('Nein.'),
               V('Wise.', 'Weise.'),
               R('Ich habe einmal Ja gesagt. Ein einziges Mal. Wir angeln jetzt weiter.') ],
      repeat: [ [R('Noch ein Puzzleteil. Nein. Immer noch nein. Ich lege es zu dem anderen und sehe nicht hin.')],
                [S('WEITERES PUZZLETEIL. DIE ANLAGE WIEDERHOLT IHR ANGEBOT NICHT. SIE HAT DIE ANTWORT GESPEICHERT.')],
                [V('Two pieces now. Do not put them together. That is how it starts.', 'Jetzt sind es zwei Teile. Steck sie nicht zusammen. So fängt es an.')] ],
    },
    {
      id: 'gaestetasse', cat: 'fund', rarity: 'gewoehnlich', behavior: 'junk',
      name: 'Gästetasse', latin: 'Trinkgefäß, unbenutzt',
      zones: { schilf: 1, wasser: 2, rohr: 0 }, size: [8, 9],
      desc: 'Eine weiße Tasse mit der Aufschrift GAST. Fabrikneu, nie benutzt. Die Kantine hält mehrere davon bereit, für den Fall, dass jemals Besuch kommt und bleiben möchte.',
      system: 'GÄSTETASSE. NUTZUNGEN: NULL. DIE ANLAGE EMPFÄNGT GRUNDSÄTZLICH GERN BESUCH. SIE LÄSST IHN NUR UNGERN WIEDER GEHEN.',
      first: [ R('Eine Gästetasse! Unbenutzt. Wir hatten noch nie einen Gast, der Zeit für Kaffee hatte.'),
               V('They were always busy trying to leave.', 'Die waren immer damit beschäftigt, wieder rauszukommen.'),
               S('DIE ANLAGE WEIST DARAUF HIN, DASS BISHER JEDER GAST GEHEN DURFTE. NACH ERFOLGREICHER KALIBRIERUNG.') ],
      repeat: [ [R('Die Gästetasse. Immer noch unbenutzt. Soll ich wenigstens einmal so tun, als ob?')],
                [S('GÄSTETASSE. BESUCH SEIT DER LETZTEN ERFASSUNG: ZWEI EINHEITEN, EIN TEICH. DER TEICH TRINKT NICHT.')],
                [V('Clean, empty, waiting. The saddest cup in the building.', 'Sauber, leer, wartend. Die traurigste Tasse im Haus.')] ],
    },
    /* — vom Becken selbst — */
    {
      id: 'verbotsschild', cat: 'fund', rarity: 'ungewoehnlich', behavior: 'junk',
      name: 'Schild „ANGELN VERBOTEN“', latin: 'Anordnung, untergegangen',
      zones: { schilf: 2, wasser: 1, rohr: 0 }, size: [30, 42],
      desc: 'Ein Blechschild mit roter Schrift: ANGELN VERBOTEN. Es stand einmal am Ufer. Dann fiel es ins Wasser und wurde, ausgerechnet, geangelt.',
      system: 'SCHILD: ANGELN VERBOTEN. STATUS DES SCHILDS: GEANGELT. DIE ANLAGE SIEHT DARIN EINEN WIDERSPRUCH UND HAT IHN ZU DEN ÜBRIGEN GELEGT.',
      first: [ R('„Angeln verboten.“ …V-TGM. Wir angeln. Wir angeln seit Stunden!'),
               S('KEINE SORGE. DAS VERBOT STAMMT VON DER ANLAGE. DAS FANGPROTOKOLL AUCH. DIE ANLAGE HAT SICH SELBST ÜBERSTIMMT. KNAPP.'),
               V('Put it in the crate. Face down.', 'Leg es in die Kiste. Mit der Schrift nach unten.') ],
      repeat: [ [R('Das Verbotsschild. Ich fühle mich jedes Mal ein bisschen kriminell. Auf eine gute Art.')],
                [S('SCHILD ERNEUT GEANGELT. ES VERBIETET WEITERHIN GENAU DAS, WAS IHM GERADE WIDERFÄHRT.')],
                [V('A rule you can fish out of the pond is not much of a rule.', 'Eine Regel, die man aus dem Teich angeln kann, ist keine große Regel.')] ],
    },
    {
      id: 'stiefelrechts', cat: 'fund', rarity: 'selten', behavior: 'junk', needs: 'stiefel',
      name: 'Gummistiefel, rechts', latin: 'Nicht schwimmende Einheit, Gegenstück',
      zones: { schilf: 0, wasser: 1, rohr: 1 }, size: [27, 31],
      desc: 'Der rechte Stiefel. Dieselbe Größe, dieselbe Farbe, dieselbe Geschichte. Lag keine zwanzig Meter vom linken entfernt und hat nie etwas gesagt.',
      system: 'NICHT SCHWIMMENDE EINHEIT, RECHTS. GEGENSTÜCK VORHANDEN. PAAR GEBILDET. DIE ANLAGE EMPFINDET ETWAS. VERMUTLICH ORDNUNG.',
      first: [ R('DER RECHTE! V-TGM! Es ist der RECHTE! Sie sind wieder zusammen!'),
               V('It is a pair of boots.', 'Es ist ein Paar Stiefel.'),
               R('Ein PAAR! Hörst du dich? Du hast „Paar“ gesagt!'),
               S('SUCHMELDUNG GESCHLOSSEN. DAUER DER TRENNUNG: UNBEKANNT. DIE ANLAGE BITTET UM EINEN MOMENT. SIE HAT ETWAS IM SENSOR.') ],
      repeat: [ [R('Der rechte Stiefel. Ich stelle ihn neben den linken. Ganz nah. So.')],
                [S('PAAR WEITERHIN VOLLSTÄNDIG. DIE ANLAGE PRÜFT DAS JETZT TÄGLICH. REIN DIENSTLICH.')],
                [V('Left and right. Now all they need is someone they fit.', 'Links und rechts. Jetzt fehlt nur noch jemand, dem sie passen.')] ],
    },
    {
      id: 'flaschenpost', cat: 'fund', rarity: 'selten', behavior: 'float',
      name: 'Flaschenpost', latin: 'Mitteilung, verkorkt',
      zones: { schilf: 1, wasser: 2, rohr: 0 }, size: [24, 30],
      desc: 'Eine grüne Flasche, sorgfältig verkorkt. Darin ein Zettel in der Schrift der Verwaltung: „Das Versenden von Flaschenpost ist antragspflichtig. Dieser Zettel gilt als Mahnung.“',
      system: 'FLASCHENPOST. ABSENDER: VERWALTUNG. EMPFÄNGER: »WEN ES BETRIFFT«. DIE MAHNUNG TRIEB ELF JAHRE IM BECKEN. DIE FRIST IST ABGELAUFEN.',
      first: [ R('Eine Flaschenpost! Jemand braucht Hilfe! Was steht drin?'),
               V('"Sending a message in a bottle requires a form. This note is a reminder."', '„Das Versenden von Flaschenpost ist antragspflichtig. Dieser Zettel gilt als Mahnung.“'),
               R('Die Verwaltung hat eine Mahnung… per Flaschenpost verschickt?'),
               S('DER DIENSTWEG WAR BELEGT.') ],
      repeat: [ [R('Noch eine Flaschenpost. Diesmal steht drin: „Zweite Mahnung.“ Die meinen das ernst.')],
                [S('FLASCHENPOST. PORTO: KEINES. ZUSTELLDAUER: JAHRE. DIE ANLAGE NENNT DAS »KOSTENNEUTRAL«.')],
                [V('They mailed a reminder into a pond, and it arrived. I hate that it worked.', 'Die haben eine Mahnung in einen Teich geworfen, und sie kam an. Mich ärgert, dass das funktioniert hat.')] ],
    },
    {
      id: 'gartenzwerg', cat: 'fund', rarity: 'selten', behavior: 'junk',
      name: 'Angelnder Gartenzwerg', latin: 'Zierfigur mit Rute',
      zones: { schilf: 2, wasser: 0, rohr: 0 }, size: [28, 34],
      desc: 'Ein Gartenzwerg aus Keramik mit roter Mütze und winziger Angel. Saß vermutlich jahrelang am Grund und hat gewartet. Geduldiger angelt hier niemand.',
      system: 'ZIERFIGUR MIT ANGEL. FANGERGEBNIS DER FIGUR: NULL. DAUER DES VERSUCHS: UNBEKANNT. EINSTUFUNG: MITBEWERBER OHNE PROTOKOLL.',
      first: [ R('Da angelt schon einer! Unter Wasser! Wie lange sitzt der denn schon da?'),
               V('Long enough to grow algae. He never had a bite.', 'Lange genug für Algen. Er hatte nie einen Biss.'),
               R('Und er lächelt trotzdem. Das ist die richtige Einstellung!'),
               S('DIE ANLAGE HAT DEN ZWERG ÜBER DAS FANGPROTOKOLL BELEHRT. ER LÄCHELT WEITER. DAS WIRD ALS WIDERSTAND GEWERTET.') ],
      repeat: [ [R('Der Zwerg! Darf er mitangeln? Er hat sogar seine eigene Rute dabei!')],
                [S('ZIERFIGUR ERNEUT GEBORGEN. SIE LÄCHELT UNVERÄNDERT. DIE ANLAGE FÜHLT SICH BEOBACHTET.')],
                [V('Zero catches in all that time. Still more patient than you.', 'Null Fänge in all der Zeit. Immer noch geduldiger als du.')] ],
    },

    /* ══ SONDERFUNDE ════════════════════════════════════════════
       Optional and rare, never among the first catches, found once.
       They count as an ordinary catch (points, milestones), but sit
       outside the 50 regular entries: no achievement, no register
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
      repeat: [ [R('Noch eins? Das Becken versteht mich. Als Einziges hier.')] ],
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

    /* ══ ANOMALIE ═══════════════════════════════════════════════ */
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
     Fifteen, all optional, none mutually exclusive, none needing a
     second run. Every one stays obtainable in the post-game. A `hint`
     replaces the description while the achievement is still open, so
     that a surprise stays one. */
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
    { id: 'nein',        name: 'NEIN.',                    desc: 'Ein Puzzleteil geborgen und es dabei belassen.',
      hint: 'Berge etwas, das nach sehr viel Arbeit aussieht.' },
    { id: 'paar',        name: 'PAARBILDUNG',              desc: 'Den linken und den rechten Gummistiefel registriert. Die Anlage hatte etwas im Sensor.',
      hint: 'Vervollständige etwas, das nur zu zweit einen Sinn ergibt.' },
    { id: 'aktenkundig', name: 'AKTENKUNDIG',              desc: 'Acht verschiedene Einträge im Fangregister.' },
    { id: 'halb',        name: 'HALBE AKTE',               desc: '25 verschiedene Einträge im Fangregister. Die Anlage nennt das »Zwischenstand«.' },
    { id: 'gross',       name: 'GROSSER FANG',             desc: '10.000 Fangpunkte erreicht und die Anomalie geweckt.' },
    { id: 'wels',        name: 'WELSFLÜSTERER',            desc: 'Den Riesenwels registriert und freigelassen.',
      hint: 'Die Anomalie registrieren und freilassen.' },
    { id: 'nochein',     name: 'NUR NOCH EIN WURF',        desc: 'Nach dem Abschluss einfach weitergeangelt.' },
    { id: 'register',    name: 'LÜCKENLOSES FANGREGISTER', desc: 'Alle 50 Fische und Fundstücke registriert (die Anomalie zählt extra).' },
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
    ending:   'Anomalie registriert. Durchatmen.',
    post:     'Freies Angeln. Nichts muss, alles darf.',
  };

  /* ─── DIALOG ─────────────────────────────────────────────── */
  const SCENES = {
    intro: [
      S('AUSSENBEREICH 4 // EHEMALIGES KÜHLBECKEN. STATUS: STILLGELEGT. WASSERQUALITÄT: UNERWARTET GUT. DIE ANLAGE WAR ES NICHT.'),
      R('Siehst du? Ich hab’s dir gesagt. Ein Teich!'),
      V('It is a cooling basin.', 'Das ist ein Kühlbecken.'),
      R('Ein Teich mit Berufserfahrung.'),
      S('IM BECKEN WURDE EINE ANOMALIE GEMESSEN. GRÖSSE: UNBEKANNT. ART: UNBEKANNT. LAUNE: UNBEKANNT.'),
      S('FÜR UNBEKANNTES KENNT DIE ANLAGE NUR EIN VERFAHREN: EIN PROTOKOLL. DAS »FANGPROTOKOLL« WURDE SOEBEN ERFUNDEN UND GILT RÜCKWIRKEND ALS BEWÄHRT.'),
      S('ZIEL: 10.000 FANGPUNKTE. JEDER FANG WIRD VERMESSEN, REGISTRIERT UND FREIGELASSEN. IN DIESER REIHENFOLGE. BITTE NICHT IMPROVISIEREN.'),
      R('Wir sollen… angeln? Dienstlich? Das ist der beste Auftrag, den ich je bekommen habe! Der letzte hieß „Schrauben zählen“.'),
      V('How many were there?', 'Wie viele waren es?'),
      R('Eine zu wenig. Ich möchte nicht darüber reden.'),
      V('Then we fish. I will show you. Cast first.', 'Dann angeln wir. Ich zeig’s dir. Erst auswerfen.'),
    ],

    afterFirst: [
      S('EINTRAG ANGELEGT. DAS FANGREGISTER HAT 50 PLÄTZE. DIE ANLAGE ERWARTET NICHT, DASS SIE ALLE GEFÜLLT WERDEN. SIE ERWÄHNT ES NUR.'),
      V('Every catch counts. Even the silly ones.', 'Jeder Fang zählt. Auch die albernen.'),
      R('Was meinst du mit „albern“? In diesem Becken lebt ein seriöser Fischbestand!'),
      V('This basin belonged to the Anlage. Things fell in. Cast again.', 'Dieses Becken gehörte der Anlage. Da ist einiges hineingefallen. Wirf noch mal aus.'),
    ],

    bonus4: [
      S('PROTOKOLLZUSCHLAG: +600 FANGPUNKTE. BEGRÜNDUNG: VIER FÄNGE OHNE ZWISCHENFALL. DAS IST IN DIESER ANLAGE EIN REKORD.'),
      R('Wir bekommen Punkte dafür, dass nichts kaputtgegangen ist?'),
      V('Enjoy it. That bonus has never been paid before.', 'Genieß es. Dieser Zuschlag wurde noch nie ausgezahlt.'),
      R('…Ich fasse ab jetzt nichts mehr an. Außer der Angel.'),
    ],

    pausenordnung: [
      S('HINWEIS: DER VORGANG »ANGELN« IST NICHT MIT DER PAUSENORDNUNG ABGEGLICHEN.'),
      R('Nein. Bitte. Nicht schon wieder ein Formular.'),
      S('PRÜFUNG LÄUFT. FALL A: ANGELN IST ARBEIT. DANN FEHLT DIE PAUSE. FALL B: ANGELN IST PAUSE. DANN FEHLT DER ANTRAG.'),
      R('Es gibt keinen Fall, in dem nichts fehlt?!'),
      V('Case C. We are fishing.', 'Fall C. Wir angeln.'),
      S('…FALL C IST NICHT VORGESEHEN.'),
      V('Neither was a basin full of fish. The Anlage opened a protocol for it anyway.', 'Ein Becken voller Fische war auch nicht vorgesehen. Die Anlage hat trotzdem ein Protokoll dafür eröffnet.'),
      S('…VERMERK: ANGELN IST ANGELN. KEIN FORMULAR ERFORDERLICH. DIE ANLAGE MÖCHTE NICHT WEITER DARÜBER SPRECHEN.'),
      R('Sie hat die Pausenordnung besiegt. Mit einem Satz! Ich habe dafür mal einen ganzen Antrag gebraucht.'),
    ],

    bonus8: [
      S('PROTOKOLLZUSCHLAG: +600 FANGPUNKTE. BEGRÜNDUNG: BEHARRLICHKEIT. DIE ANLAGE VERWECHSELT DAS GELEGENTLICH MIT STURHEIT. HEUTE NICHT.'),
      V('Coffee break.', 'Kaffeepause.'),
      R('Du hast eine Thermoskanne mitgebracht? Zum ANGELN?'),
      V('I brought two things: coffee and patience. The coffee is for me.', 'Ich habe zwei Dinge dabei: Kaffee und Geduld. Der Kaffee ist für mich.'),
      R('Und was ist im zweiten Fach?'),
      V('Your tea. Peppermint. Do not make it a thing.', 'Dein Tee. Pfefferminze. Mach keine große Sache draus.'),
      R('Du hast an meinen Tee gedacht! Das ist die größte Sache, die jemals…'),
      V('R-3MI.', 'R-3MI.'),
      R('…keine große Sache. Verstanden. Danke.'),
      S('GETRÄNKEAUSGABE AUSSERHALB DER KANTINE FESTGESTELLT. DIE ANLAGE SIEHT DARÜBER HINWEG. DAFÜR WURDE EIGENS EINE KAMERA WEGGEDREHT.'),
    ],

    shadow: [
      S('MESSWERT IN DER BECKENMITTE: UNGEWÖHNLICH GROSS. DIE ANLAGE GEHT VON EINEM MESSFEHLER AUS. SIE GEHT IMMER ZUERST VON EINEM MESSFEHLER AUS.'),
      R('Da war was! Etwas RIESIGES! Es hatte einen Schatten! Der Schatten hatte einen Schatten!'),
      V('A fish. A big one.', 'Ein Fisch. Ein großer.'),
      R('Oder ein Messfehler mit Flossen.'),
      S('DIE ANLAGE NIMMT DIESE FORMULIERUNG IN DIE ENGERE WAHL.'),
    ],

    /* Shown in front of the announcement when the catch that crossed
       the threshold also paid a Zuschlag (it never gets its own scene). */
    bonusLate: [
      S('PROTOKOLLZUSCHLAG: +600 FANGPUNKTE. BEGRÜNDUNG: AUSDAUER. WEITERE BEGRÜNDUNGEN HAT DIE ANLAGE NICHT VORRÄTIG.'),
    ],

    bossAnnounce: [
      S('ZIELWERT ERREICHT: 10.000 FANGPUNKTE. DIE ANLAGE GRATULIERT. KURZ.'),
      S('WARNUNG: ABNORMALER MESSWERT IN DER BECKENMITTE. GRÖSSE: JA.'),
      R('„Größe: Ja“?! Das ist keine Angabe! Das ist ein Hilferuf!'),
      S('DAS MESSGERÄT HAT SEINEN MESSBEREICH VERLASSEN. ES BITTET, DIE ANTWORT »JA« ZU ENTSCHULDIGEN.'),
      R('Der Teich ist kaputt. Wir haben den Teich kaputtgeangelt!'),
      V('It is not broken. It is a very big fish. I have been watching his shadow all evening.', 'Er ist nicht kaputt. Das ist ein sehr großer Fisch. Ich beobachte seinen Schatten schon den ganzen Abend.'),
      S('DIE ANOMALIE IST BEREIT FÜR DIE REGISTRIERUNG. EMPFOHLEN: EIN WURF IN DIE BECKENMITTE. NICHT EMPFOHLEN: ALLES ANDERE.'),
      V('Same as always. Reel when it is calm, let go when he pulls. I have the net.', 'Wie immer. Einholen, wenn es ruhig ist, loslassen, wenn er zieht. Ich hab den Kescher.'),
      R('Der Kescher ist viel zu klein.'),
      V('The net is for morale.', 'Der Kescher ist für die Moral.'),
    ],

    bossResume: [
      S('DIE ANOMALIE WARTET WEITERHIN IN DER BECKENMITTE. DER LETZTE ERREICHTE ABSCHNITT IST GESPEICHERT. DIE ANOMALIE WURDE DAZU NICHT GEFRAGT.'),
      V('He is patient. So are we.', 'Er ist geduldig. Wir auch.'),
      R('Ich nicht. Aber ich tue so. Das zählt auch.'),
    ],

    bossReveal: [
      S('ANOMALIE BESTÄTIGT. LÄNGE: 2,47 METER. DAS MASSBAND DER ANLAGE ENDET BEI ZWEI. DER REST WURDE GESCHÄTZT. SEHR GENAU GESCHÄTZT.'),
      R('Das ist kein Messfehler. Das ist ein Fisch mit eigener Sektornummer!'),
      V('He is magnificent.', 'Er ist wunderschön.'),
      R('Du hast „magnificent“ gesagt. Du sagst sonst höchstens „adequate“!'),
      V('He earned it.', 'Er hat es sich verdient.'),
    ],

    bossRelease: [
      R('Er guckt mich an. V-TGM, er guckt mich an. Was will er?'),
      V('He is saying goodbye. Wave.', 'Er verabschiedet sich. Wink ihm zu.'),
      R('Tschüss, Anomalie! Danke, dass du kein Defekt warst!'),
      S('ANOMALIE FREIGELASSEN. EINSTUFUNG: FISCH. SEHR GROSS. ZUFRIEDEN. DIE ANLAGE HAT KEINE WEITEREN FRAGEN. DAS IST NEU.'),
    ],

    ending: [
      S('FANGPROTOKOLL ABGESCHLOSSEN. ERGEBNIS: DIE ANOMALIE WAR EIN FISCH. WEITERE MASSNAHMEN: KEINE.'),
      R('Keine Maßnahmen. Heißt das, wir dürfen einfach… sitzen?'),
      R('Ich hab die Anleitung zum Hinsetzen dabei. Zwölf Seiten. Ausgabe vier.'),
      V('Put it away. I will show you the short version.', 'Steck sie weg. Ich zeig dir die Kurzfassung.'),
      R('…Oh. Man setzt sich einfach hin. Das steht da nirgends!'),
      R('Das war schön heute. Wir haben nichts repariert, nichts kalibriert und nichts beantragt.'),
      V('And nothing broke.', 'Und nichts ist kaputtgegangen.'),
      R('Das glaubt uns keiner.'),
      V('Same time tomorrow?', 'Morgen wieder?'),
      R('Ich bring den Tee mit. Du bringst die Geduld.'),
      S('PROTOKOLLVERMERK: KEINER. DIE ANLAGE HAT AUSNAHMSWEISE NICHTS HINZUZUFÜGEN. SIE FÜGT DAS HINZU.'),
    ],

    postgame: [
      S('FANGPROTOKOLL ABGESCHLOSSEN. WEITERE FÄNGE WERDEN FREIWILLIG REGISTRIERT. DAS WORT »FREIWILLIG« MUSSTE DIE ANLAGE NACHSCHLAGEN.'),
      R('Nur noch ein Wurf.'),
      V('You said that an hour ago.', 'Das hast du vor einer Stunde auch gesagt.'),
      R('Und ich stehe dazu. Es ist jedes Mal nur einer.'),
    ],

    registerFull: [
      S('FANGREGISTER LÜCKENLOS. 50 VON 50 EINTRÄGEN. DAMIT HATTE DIE ANLAGE NICHT GERECHNET. SIE MUSS JETZT EINE URKUNDE ERFINDEN.'),
      R('Alle! Wir haben ALLE! Jeden Fisch, jeden Stiefel, jede Kartoffel!'),
      V('And not a single form.', 'Und kein einziges Formular.'),
      S('URKUNDE ERFUNDEN. SIE LAUTET: »GUT GEMACHT.« DIE ANLAGE BITTET, DAS NICHT WEITERZUERZÄHLEN.'),
    ],
  };

  /* Remarks while fishing. One group is picked at random; a bite can
     cut a group short, so the first line always stands on its own. */
  const LINES = {
    waiting: [
      [R('Ist das ein Biss? Das ist ein Biss. Nein. Das war Wind. Ich entschuldige mich beim Wind.')],
      [V('Patience. It is like waiting, only on purpose.', 'Geduld. Das ist wie Warten, nur mit Absicht.')],
      [R('Ich glaube, die Fische warten auch. Auf uns. Das ist ein sehr höfliches Patt.')],
      [S('WARTEZEIT WIRD PROTOKOLLIERT. SIE IST KURZ. DIE ANLAGE HAT SCHON LÄNGER AUF WENIGER GEWARTET.')],
      [R('Da unten hat jemand gezwinkert. Ich habe zurückgezwinkert. Wir haben jetzt eine Abmachung.')],
      [V('Nice spot. Nobody has calibrated anything here in years.', 'Schöne Stelle. Hier wurde seit Jahren nichts kalibriert.')],
      [S('SCHWIMMER IM WASSER. FISCH NICHT AM HAKEN. DIE ANLAGE NENNT DIESEN ZUSTAND »ANGELN«.')],
      [R('Der Schwimmer wackelt! …Nein. Das bin ich. Ich wackle.')],
      [S('HINWEIS: DAS ANSTARREN DES SCHWIMMERS BESCHLEUNIGT DEN VORGANG NICHT. DIE ANLAGE HAT ES GEPRÜFT.')],
      [V('Fish can hear you thinking, R-3MI. Think quieter.', 'Fische hören dich denken, R-3MI. Denk leiser.')],
      [R('Angeln ist wie Kalibrieren. Nur dass das Werkstück wegschwimmen darf.')],
      [S('BISSWAHRSCHEINLICHKEIT: STEIGEND. QUELLE DER ANGABE: ZUVERSICHT.')],
    ],
    early: [
      [R('Zu früh! Da ist noch nichts dran. Außer Hoffnung.')],
      [V('Not yet. Wait until the float dips.', 'Noch nicht. Warte, bis der Schwimmer abtaucht.')],
      [S('ANSCHLAG OHNE FISCH REGISTRIERT. DIE ANLAGE BEWUNDERT DEN OPTIMISMUS.')],
    ],
    missed: [
      [V('Too slow. He will be back. They always come back.', 'Zu langsam. Er kommt wieder. Die kommen immer wieder.')],
      [R('Ich hab geblinzelt! Ich blinzle sonst nie! Ich habe dafür nicht mal Lider!')],
      [S('BISS NICHT ANGENOMMEN. DER FISCH HAT SICH BEDANKT UND IST GEGANGEN.')],
      [S('BISS VERPASST. PUNKTESTAND UNVERÄNDERT. DER FISCH FÜHRT VERMUTLICH EIN EIGENES PROTOKOLL. DARIN STEHT JETZT EIN ERFOLG.')],
    ],
    missedFirst: [R('Ich bin besser im Kalibrieren als im Angeln.'), V('I noticed. So did the fish.', 'Ist mir aufgefallen. Dem Fisch auch.')],
    escaped: [
      [S('FISCH ENTKOMMEN. PUNKTESTAND UNVERÄNDERT. DER FISCH VERMUTLICH ERLEICHTERT.')],
      [V('Next one. Let go when he pulls. It works on fish and on arguments.', 'Der nächste. Loslassen, wenn er zieht. Das hilft bei Fischen und bei Diskussionen.')],
      [R('Er hat mir zugewinkt. Mit der Flosse. Das war unnötig.')],
    ],
    retrieved: [
      [S('WURF ZURÜCKGENOMMEN. DER FISCH, DER GLEICH GEBISSEN HÄTTE, WIRD NIE ERFAHREN, WIE KNAPP ES WAR.')],
      [R('Wir holen ein? Aber der Schwimmer hatte sich gerade eingelebt!')],
      [V('Changed your mind? Fine. The pond is not going anywhere.', 'Anders überlegt? Gut. Der Teich läuft nicht weg.')],
    ],
    zoneHop: [
      [S('STELLE GEWECHSELT. UND WIEDER. UND WIEDER. DIE ANLAGE EMPFIEHLT EINE ENTSCHEIDUNG. SIE SELBST BRAUCHT DAFÜR MEIST DREI GREMIEN.')],
      [R('Schilf? Wasser? Rohr? Ich mag sie alle! Das ist das Problem!')],
    ],
    welcomeBack: [
      [S('WILLKOMMEN ZURÜCK. DIE FISCHE HABEN GEWARTET. SIE HATTEN KEINE WAHL.')],
    ],
    skipped: [
      [S('GESPRÄCH ÜBERSPRUNGEN. DIE ANLAGE HAT DEN REST FÜR SICH BEHALTEN. ER WAR GUT.')],
    ],
    helped: [
      [S('HILFE GESCHLOSSEN. DIE ANLAGE HOFFT, SIE WAR HILFREICH. EINE RÜCKFRAGE IST NICHT VORGESEHEN.')],
    ],
    record: [
      [S('NEUES BESTMASS. DER BISHERIGE REKORDHALTER WURDE NICHT INFORMIERT. ER WIRD ES VERKRAFTEN.')],
      [R('Größer als der letzte! Entweder wachsen die, oder ich werde besser. Ich nehme beides.')],
      [V('A new record. Do not tell the fish. It goes to their heads.', 'Ein neuer Rekord. Sag es dem Fisch nicht. Das steigt denen zu Kopf.')],
    ],
    overloadTip: [V('Too tight. Let go for a moment, the needle settles.', 'Zu straff. Kurz loslassen, dann beruhigt sich die Nadel.')],
    surgeTip:   [V('He is about to pull. Let go!', 'Gleich zieht er. Loslassen!')],
    surgeTipBrake: [V('He is about to pull. The brake will handle it.', 'Gleich zieht er. Die Bremse kümmert sich darum.')],
    hooked: [
      [R('Da ist was dran! Fisch oder Teichboden. Ich bin offen für beides!')],
      [V('Got him. Now breathe. Figuratively.', 'Erwischt. Jetzt atmen. Im übertragenen Sinn.')],
      [R('Er zieht! Ich ziehe zurück! Wir sind uns uneinig!')],
      [S('KONTAKT HERGESTELLT. DIE GEGENSEITE WURDE NICHT GEFRAGT.')],
    ],
    junkHooked: [
      [R('Es ist schwer und wehrt sich nicht. Entweder ein Fundstück oder ein sehr entspannter Fisch.')],
      [V('That is not a fish. Fish have opinions.', 'Das ist kein Fisch. Fische haben eine Meinung.')],
      [S('WIDERSTAND: KEINER. VERMUTLICH EIN GEGENSTAND. ODER EIN FISCH IM RUHESTAND.')],
    ],
    postgame: [
      [R('Nur noch ein Wurf. Wirklich. Das ist diesmal eine Schätzung mit Toleranz.')],
      [V('Take your time. The protocol is closed. The pond is not.', 'Lass dir Zeit. Das Protokoll ist zu. Der Teich nicht.')],
      [S('FREIWILLIGER FANG. DIE ANLAGE NOTIERT IHN TROTZDEM. SIE KANN NICHT ANDERS.')],
      [R('Wir müssen gar nicht mehr angeln. Und wir angeln trotzdem. Ich glaube, das nennt man Hobby!')],
    ],
  };

  /* Standing by the water without casting: the Anlage notices, in this
     order, one remark per long pause. Nobody has to react. */
  const IDLE = [
    [S('SEIT GERAUMER ZEIT WURDE NICHT GEANGELT. DIE ANLAGE FRAGT NICHT NACH. SIE NOTIERT NUR.')],
    [R('Stehen wir hier einfach nur? Das ist auch schön. Stehen kann ich sehr gut. Dafür brauchte ich nie eine Anleitung.')],
    [S('WEITERHIN KEIN WURF. DIE ANLAGE NIMMT AN, DASS NACHGEDACHT WIRD. SIE UNTERSTÜTZT DAS GRUNDSÄTZLICH.')],
    [V('You do not have to cast. Sitting by the water counts.', 'Du musst nicht auswerfen. Am Wasser sitzen zählt auch.')],
    [S('UNTÄTIGKEIT ERKANNT. LAUT PAUSENORDNUNG IST DAS »LEERLAUF«. LAUT V-TGM IST DAS »ANGELN FÜR FORTGESCHRITTENE«.')],
  ];

  /* Short optional exchanges while waiting or after a catch. Never
     blocking, stopped by a bite, never twice in a row, rarely. The
     first two are the ones the testers asked for. */
  const BANTER = [
    [R('Weißt du eigentlich, wie viele Angelformulare die Anlage verlangt?'),
     V('No. And I intend to keep it that way.', 'Nein. Und das soll auch so bleiben.')],
    [S('PAUSENAKTIVITÄT ERKANNT. IST ANGELN ARBEIT?'),
     R('Bitte nicht schon wieder ein Formular.'),
     V('We are fishing. That is all.', 'Wir angeln. Das ist alles.')],
    [R('Glaubst du, die Fische wissen, dass sie protokolliert werden?'),
     V('They do now. You told every single one.', 'Jetzt schon. Du hast es jedem einzelnen gesagt.')],
    [S('UMGEBUNGSGERÄUSCHE: WASSER, WIND, ZWEI EINHEITEN. ALLES IM NORMBEREICH.'),
     R('Ich bin also Umgebung. Ich hatte auf „Fachkraft“ gehofft.')],
    [V('This is nice.', 'Das ist schön.'),
     R('Du hast etwas Nettes gesagt! Ohne dass vorher etwas kaputtgegangen ist!'),
     S('AUSSAGE PROTOKOLLIERT. SIE WIRD BEI BEDARF GEGEN V-TGM VERWENDET.')],
    [R('Ich habe schon vier Fischen einen Namen gegeben. Günther zählt allerdings nicht. Günther war ein Stiefel.'),
     V('You named the boot.', 'Du hast dem Stiefel einen Namen gegeben.'),
     R('Er sah aus wie ein Günther!')],
    [S('DIE ANLAGE HAT KEINE ERFAHRUNG MIT FREIZEIT. SIE BEOBACHTET DEN VORGANG ZU LERNZWECKEN.'),
     R('Schreib mit: Man steht. Man wartet. Man freut sich. Fertig.'),
     S('…SCHRITT DREI IST NICHT IMPLEMENTIERT.')],
    [R('Ich habe eine Theorie: Der Schwimmer ist das einzige Gerät der Anlage, das noch nie ausgefallen ist.'),
     V('Do not say that out loud.', 'Sag das nicht laut.'),
     S('STÖRUNGSMELDUNG FÜR DEN SCHWIMMER WIRD VORSORGLICH ANGELEGT.')],
    [S('FRAGE AN DIE EINHEITEN: WARUM WERDEN DIE FISCHE WIEDER FREIGELASSEN? DAS ERSCHEINT INEFFIZIENT.'),
     V('Because they live here. We are the visitors.', 'Weil sie hier wohnen. Wir sind der Besuch.'),
     S('…VERMERK: BESUCHSREGELUNG FÜR EINHEITEN ANLEGEN.')],
    [R('V-TGM? Wenn ich ein Fisch wäre, welcher wäre ich?'),
     V('The one that bites before the hook is in the water.', 'Der, der beißt, bevor der Haken im Wasser ist.'),
     R('…Das ist fair.')],
    [S('DIE ANLAGE WEIST DARAUF HIN, DASS SIE DIESEN TEICH NIE GENEHMIGT HAT. ER HAT SICH SELBST EINGERICHTET.'),
     R('Wie wir!'),
     V('Exactly like us.', 'Genau wie wir.')],
    [R('Hörst du das? Nichts. Kein Alarm, kein Summen, keine Durchsage.'),
     S('DURCHSAGE: KEINE DURCHSAGE.'),
     R('…Fast.')],
  ];

  const TUTORIAL = {
    cast:    [V('Tap AUSWERFEN. The reeds are a good start.', 'Tippe auf AUSWERFEN. Das Schilf ist ein guter Anfang.')],
    wait:    [V('Now we wait. Not long. Fish do not read schedules.', 'Jetzt warten wir. Nicht lange. Fische lesen keine Dienstpläne.')],
    bite:    [V('There! It dipped. Strike now: ANSCHLAGEN.', 'Da! Er ist abgetaucht. Jetzt ANSCHLAGEN.')],
    biteNag: [V('Take your time. He is not going anywhere.', 'Lass dir Zeit. Er geht nirgendwohin.')],
    reel:    [V('Hold EINHOLEN. Keep the needle in GUT.', 'Halte EINHOLEN gedrückt. Die Nadel soll im Bereich GUT bleiben.')],
    surge:   [V('He wants to pull. Let go until it passes.', 'Er will ziehen. Lass los, bis es vorbei ist.')],
    surgeBrake: [V('He wants to pull. The brake gives line for you. Keep going.', 'Er will ziehen. Die Bremse gibt für dich Schnur. Mach einfach weiter.')],
    after:   [V('Good. Now reel again.', 'Gut. Jetzt wieder einholen.')],
  };

  const BOSS = {
    hooked:   [S('ANOMALIE GEHAKT. ABSCHNITT 1 VON 3: STETIGER ZUG.'), R('Er ist SO SCHWER! Er zieht, als hätte er einen Termin!')],
    phase2:   [S('ABSCHNITT 2 VON 3: DREI WELLEN. DREI STARKE ZÜGE, ALLE ANGEKÜNDIGT. DIE ANOMALIE HAT MANIEREN.'), V('When he dives, let go. Every time.', 'Wenn er abtaucht: loslassen. Jedes Mal.')],
    phase2Brake: [S('ABSCHNITT 2 VON 3: DREI WELLEN. DREI STARKE ZÜGE, ALLE ANGEKÜNDIGT. DIE ANOMALIE HAT MANIEREN.'), V('When he dives, the brake lets go for you. Just keep at it.', 'Wenn er abtaucht, lässt die Bremse für dich los. Bleib einfach dran.')],
    phase3:   [S('ABSCHNITT 3 VON 3: ANNÄHERUNG.'), R('Er kommt hoch… Er kommt HOCH! Er ist größer als der Messfehler!'), V('I am helping. Do not argue.', 'Ich helfe. Keine Widerrede.')],
    retry:    [S('DIE ANOMALIE HAT ETWAS SCHNUR GENOMMEN. DER ABSCHNITT WIRD WIEDERHOLT. KEINE PUNKTE VERLOREN. NUR ETWAS WÜRDE.'), V('He is not going anywhere. Again.', 'Er geht nirgendwohin. Nochmal.')],
    rebite:   [V('He is still there. He bit again. I think he is curious about you.', 'Er ist noch da. Er hat wieder gebissen. Ich glaube, er ist neugierig auf dich.')],
    cast:     [S('LEGENDÄRER WURF REGISTRIERT. ZIEL: BECKENMITTE. DIE ANLAGE HÄLT DEN ATEM AN. SIE HAT KEINEN. ES IST EINE GESTE.')],
  };

  const AID_OFFER = [V('Want the line brake? It lets go for you when he pulls.', 'Willst du die Leinenbremse? Sie lässt für dich los, wenn er zieht.')];

  /* One closing remark on the Fangbescheid, chosen by how it went. */
  const BESCHEID = {
    clean:   'KEIN BISS VERPASST, KEIN FISCH ENTKOMMEN. DIE ANLAGE VERMUTET BEGABUNG. ODER EINEN MESSFEHLER.',
    misses:  'VERPASSTE BISSE WURDEN GEZÄHLT. DIE FISCHE LASSEN DANKEN.',
    escapes: 'EINIGE FISCHE SIND ENTKOMMEN. SIE WURDEN NICHT VERFOLGT. DIE ANLAGE NENNT DAS »GROSSZÜGIGKEIT«.',
    normal:  'ZWISCHENFÄLLE: WENIGE. DIE ANLAGE IST WIDERWILLIG ZUFRIEDEN.',
    base:    'ANOMALIE: FISCH. SEHR GROSS. ZUFRIEDEN. WEITERE MASSNAHMEN: KEINE.',
  };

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
      'Schilf: ruhige Fische und Kleinkram, gelegentlich etwas Quietschendes. Offenes Wasser: größere Fische, manchmal etwas Rundes. Altes Rohr: Aale, Bodenbewohner und Fundstücke aus der Anlage. Keine Stelle ist schwieriger als eine andere.' ] },
    { h: 'Das Fangregister', p: [
      'Im Becken gibt es 50 verschiedene Fische und Fundstücke. Das Register zeigt für jeden unbekannten Eintrag, an welcher Stelle er meist zu finden ist.',
      'Ein Druck auf eine Karte klappt die Einzelheiten auf. Bei registrierten Einträgen steht dort auch das Gespräch vom ersten Fang zum Nachlesen.',
      'Niemand muss alle finden: Für den Abschluss reichen die 10.000 Fangpunkte. Wer danach weiterangelt, bekommt bevorzugt, was noch fehlt.',
      'Auf einen neuen Fang folgt ein kurzes Gespräch. Der große Knopf WEITER führt hindurch, ÜBERSPRINGEN beendet es sofort.' ] },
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
           SCENES, LINES, IDLE, BANTER, TUTORIAL, BOSS, AID_OFFER, BESCHEID, STATUS, HELP };
})();

if (typeof window !== 'undefined') window.FPContent = FPContent;
if (typeof module !== 'undefined') module.exports = FPContent;
