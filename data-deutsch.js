/* ==========================================================================
   Lern-Trainer Klasse 3 — Fachmodul DEUTSCH
   Themen: Wortarten, Rechtschreibung, Groß-/Kleinschreibung, Satzzeichen,
   Zeitformen (Präsens/Präteritum) & Hör-Diktat (Web Speech API de-DE)
   ========================================================================== */

(function (global) {
  'use strict';

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  let currentDifficulty = 'normal';
  function setDifficulty(level) {
    if (level === 'easy' || level === 'normal' || level === 'hard') currentDifficulty = level;
  }
  function getDifficulty() {
    return currentDifficulty;
  }

  const TOPICS = [
    {
      id: 'de_wortarten',
      title: 'Wortarten erkennen',
      shortTitle: 'Wortarten',
      pages: 'Deutsch Kl. 3',
      desc: 'Nomen (Namenwörter), Verben (Tunwörter) und Adjektive (Wiewörter) sicher unterscheiden.',
      badge: 'N·V·A',
      badgeBg: '#dbeafe',
      badgeColor: '#1d4ed8'
    },
    {
      id: 'de_rechtschreibung',
      title: 'Rechtschreibung üben',
      shortTitle: 'Rechtschreibung',
      pages: 'Deutsch Kl. 3',
      desc: 'ie/i, ck/k, tz/z, Doppelkonsonanten sowie ä/e und äu/eu richtig schreiben.',
      badge: 'ck·ie',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1'
    },
    {
      id: 'de_grossklein',
      title: 'Groß- & Kleinschreibung',
      shortTitle: 'Groß & Klein',
      pages: 'Deutsch Kl. 3',
      desc: 'Nomen mit Begleiter-Probe (der/die/das) und Satzanfänge großschreiben.',
      badge: 'Aa',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'de_satzzeichen',
      title: 'Satzzeichen & Satzarten',
      shortTitle: 'Satzzeichen',
      pages: 'Deutsch Kl. 3',
      desc: 'Aussagesatz (.), Fragesatz (?) und Ausrufesatz (!) sicher erkennen.',
      badge: '. ? !',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309'
    },
    {
      id: 'de_zeitformen',
      title: 'Zeitformen (Gegenwart & Vergangenheit)',
      shortTitle: 'Zeitformen',
      pages: 'Deutsch Kl. 3',
      desc: 'Verben von der Gegenwart (Präsens) in die 1. Vergangenheit (Präteritum) setzen.',
      badge: 'Zeit',
      badgeBg: '#fae8ff',
      badgeColor: '#86198f'
    },
    {
      id: 'de_diktat',
      title: 'Hör-Diktat (Wörter)',
      shortTitle: 'Hör-Diktat',
      pages: 'Deutsch Kl. 3',
      desc: 'Wort anhören, genau auf Groß-/Kleinschreibung und schwierige Stellen achten und eintippen.',
      badge: '🔊',
      badgeBg: '#ffedd5',
      badgeColor: '#c2410c'
    }
  ];

  /* ---------- 1. WORTARTEN ---------- */
  const WORTARTEN_EASY = [
    { word: 'Hund', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: der Hund.' },
    { word: 'Schule', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: die Schule.' },
    { word: 'Apfel', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: der Apfel.' },
    { word: 'Buch', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: das Buch.' },
    { word: 'Tisch', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: der Tisch.' },
    { word: 'Sonne', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: die Sonne.' },
    { word: 'Blume', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: die Blume.' },
    { word: 'Haus', type: 'Nomen', hint: 'Du kannst einen Begleiter davor setzen: das Haus.' },
    { word: 'laufen', type: 'Verb', hint: 'Was tut jemand? Er läuft – ein Tunwort!' },
    { word: 'lesen', type: 'Verb', hint: 'Was tut jemand? Sie liest – ein Tunwort!' },
    { word: 'spielen', type: 'Verb', hint: 'Was tut jemand? Wir spielen – ein Tunwort!' },
    { word: 'malen', type: 'Verb', hint: 'Was tut jemand? Ich male – ein Tunwort!' },
    { word: 'singen', type: 'Verb', hint: 'Was tut jemand? Er singt – ein Tunwort!' },
    { word: 'lachen', type: 'Verb', hint: 'Was tut jemand? Sie lacht – ein Tunwort!' },
    { word: 'schreiben', type: 'Verb', hint: 'Was tut jemand? Ich schreibe – ein Tunwort!' },
    { word: 'springen', type: 'Verb', hint: 'Was tut jemand? Er springt – ein Tunwort!' },
    { word: 'schnell', type: 'Adjektiv', hint: 'Wie ist etwas? schnell, schneller, am schnellsten!' },
    { word: 'groß', type: 'Adjektiv', hint: 'Wie ist etwas? groß, größer, am größten!' },
    { word: 'klein', type: 'Adjektiv', hint: 'Wie ist etwas? klein, kleiner, am kleinsten!' },
    { word: 'warm', type: 'Adjektiv', hint: 'Wie ist etwas? warm, wärmer, am wärmsten!' },
    { word: 'bunt', type: 'Adjektiv', hint: 'Wie ist etwas? bunt, bunter, am buntesten!' },
    { word: 'lustig', type: 'Adjektiv', hint: 'Wie ist etwas? lustig, lustiger, am lustigsten!' },
    { word: 'leise', type: 'Adjektiv', hint: 'Wie ist etwas? leise, leiser, am leisesten!' },
    { word: 'kalt', type: 'Adjektiv', hint: 'Wie ist etwas? kalt, kälter, am kältesten!' }
  ];

  const WORTARTEN_HARD = [
    { word: 'Freude', type: 'Nomen', hint: 'Auch Gefühle sind Nomen: die Freude!' },
    { word: 'Gedanke', type: 'Nomen', hint: 'Begleiter-Probe: der Gedanke → Nomen!' },
    { word: 'Freundschaft', type: 'Nomen', hint: 'Wörter auf -schaft sind immer Nomen: die Freundschaft!' },
    { word: 'Krankheit', type: 'Nomen', hint: 'Wörter auf -heit sind immer Nomen: die Krankheit!' },
    { word: 'Mut', type: 'Nomen', hint: 'Begleiter-Probe: der Mut → Nomen!' },
    { word: 'Wetter', type: 'Nomen', hint: 'Begleiter-Probe: das Wetter → Nomen!' },
    { word: 'Abenteuer', type: 'Nomen', hint: 'Begleiter-Probe: das Abenteuer → Nomen!' },
    { word: 'Nachricht', type: 'Nomen', hint: 'Begleiter-Probe: die Nachricht → Nomen!' },
    { word: 'überlegen', type: 'Verb', hint: 'Was tut man? Man überlegt → Verb!' },
    { word: 'erzählen', type: 'Verb', hint: 'Was tut man? Sie erzählt → Verb!' },
    { word: 'vergessen', type: 'Verb', hint: 'Was tut man? Ich vergesse → Verb!' },
    { word: 'flüstern', type: 'Verb', hint: 'Was tut man? Er flüstert → Verb!' },
    { word: 'entdecken', type: 'Verb', hint: 'Was tut man? Wir entdecken → Verb!' },
    { word: 'schenken', type: 'Verb', hint: 'Was tut man? Sie schenkt → Verb!' },
    { word: 'staunen', type: 'Verb', hint: 'Was tut man? Alle staunen → Verb!' },
    { word: 'klettern', type: 'Verb', hint: 'Was tut man? Er klettert → Verb!' },
    { word: 'vorsichtig', type: 'Adjektiv', hint: 'Wie ist jemand? vorsichtig (Wörter auf -ig sind oft Adjektive)!' },
    { word: 'freundlich', type: 'Adjektiv', hint: 'Wie ist jemand? freundlich (Wörter auf -lich sind oft Adjektive)!' },
    { word: 'neugierig', type: 'Adjektiv', hint: 'Wie ist jemand? neugierig, neugieriger!' },
    { word: 'mutig', type: 'Adjektiv', hint: 'Wie ist jemand? mutig, mutiger, am mutigsten!' },
    { word: 'gemütlich', type: 'Adjektiv', hint: 'Wie ist es? gemütlich, gemütlicher!' },
    { word: 'gefährlich', type: 'Adjektiv', hint: 'Wie ist etwas? gefährlich, gefährlicher!' },
    { word: 'schwierig', type: 'Adjektiv', hint: 'Wie ist eine Aufgabe? schwierig!' },
    { word: 'fröhlich', type: 'Adjektiv', hint: 'Wie ist jemand? fröhlich!' }
  ];

  function genWortarten(forceTricky) {
    const pool = currentDifficulty === 'easy'
      ? WORTARTEN_EASY
      : (forceTricky || currentDifficulty === 'hard')
        ? WORTARTEN_HARD
        : WORTARTEN_EASY.concat(WORTARTEN_HARD);
    const item = pick(pool);
    return {
      topicId: 'de_wortarten',
      tag: 'Wortarten',
      prompt: 'Welche Wortart ist das?',
      hint: item.hint,
      visualHtml: `<div class="story-card word-showcase"><strong>${item.word}</strong></div>`,
      type: 'multiple_choice',
      choices: [
        { val: 'Nomen', label: 'Nomen (Namenwort)' },
        { val: 'Verb', label: 'Verb (Tunwort)' },
        { val: 'Adjektiv', label: 'Adjektiv (Wiewort)' }
      ],
      expected: item.type,
      explain: `„${item.word}“ ist ein ${item.type}. ${item.hint}`
    };
  }

  /* ---------- 2. RECHTSCHREIBUNG ---------- */
  const SPELL_ITEMS = [
    // ie / i
    { gap: 'B__ne', full: 'Biene', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i wird meistens mit ie geschrieben: Biene.', level: 'easy' },
    { gap: 'Sp__l', full: 'Spiel', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i → ie: Spiel.', level: 'easy' },
    { gap: 'Brief', full: 'Brief', gap: 'Br__f', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i → ie: Brief.', level: 'easy' },
    { gap: 'T__r', full: 'Tier', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i → ie: Tier.', level: 'easy' },
    { gap: 'W__se', full: 'Wiese', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i → ie: Wiese.', level: 'easy' },
    { gap: 'l__ben', full: 'lieben', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i → ie: lieben.', level: 'easy' },
    { gap: 'K__nd', full: 'Kind', opts: ['ie', 'i'], ans: 'i', rule: 'Kurzes i → einfaches i: Kind.', level: 'easy' },
    { gap: 'T__sch', full: 'Tisch', opts: ['ie', 'i'], ans: 'i', rule: 'Kurzes i → einfaches i: Tisch.', level: 'easy' },
    { gap: 'T__ger', full: 'Tiger', opts: ['ie', 'i'], ans: 'i', rule: 'Merkwort ohne ie: Tiger!', level: 'hard' },
    { gap: 'Masch__ne', full: 'Maschine', opts: ['ie', 'i'], ans: 'i', rule: 'Merkwort (Fremdwort) ohne ie: Maschine!', level: 'hard' },
    { gap: 'spaz__ren', full: 'spazieren', opts: ['ie', 'i'], ans: 'ie', rule: 'Verben auf -ieren immer mit ie: spazieren.', level: 'hard' },
    { gap: 'v__l', full: 'viel', opts: ['ie', 'i'], ans: 'ie', rule: 'Langes i → ie: viel.', level: 'normal' },
    // ck / k
    { gap: 'Ba__en', full: 'Backen', opts: ['ck', 'k'], ans: 'ck', rule: 'Nach kurzem Vokal steht ck: Backen.', level: 'easy' },
    { gap: 'Zu__er', full: 'Zucker', opts: ['ck', 'k'], ans: 'ck', rule: 'Nach kurzem u steht ck: Zucker.', level: 'easy' },
    { gap: 'Brü__e', full: 'Brücke', opts: ['ck', 'k'], ans: 'ck', rule: 'Nach kurzem ü steht ck: Brücke.', level: 'easy' },
    { gap: 'De__e', full: 'Decke', opts: ['ck', 'k'], ans: 'ck', rule: 'Nach kurzem e steht ck: Decke.', level: 'easy' },
    { gap: 'Wol__e', full: 'Wolke', opts: ['ck', 'k'], ans: 'k', rule: 'Nach l, n, r steht nie ck: Wolke!', level: 'hard' },
    { gap: 'Ban__', full: 'Bank', opts: ['ck', 'k'], ans: 'k', rule: 'Nach l, n, r steht nie ck: Bank!', level: 'hard' },
    { gap: 'star__', full: 'stark', opts: ['ck', 'k'], ans: 'k', rule: 'Nach l, n, r steht nie ck: stark!', level: 'hard' },
    { gap: 'dan__en', full: 'danken', opts: ['ck', 'k'], ans: 'k', rule: 'Nach n steht nie ck: danken!', level: 'hard' },
    // tz / z
    { gap: 'Ka__e', full: 'Katze', opts: ['tz', 'z'], ans: 'tz', rule: 'Nach kurzem Vokal steht tz: Katze.', level: 'easy' },
    { gap: 'Pla__', full: 'Platz', opts: ['tz', 'z'], ans: 'tz', rule: 'Nach kurzem a steht tz: Platz.', level: 'easy' },
    { gap: 'Mü__e', full: 'Mütze', opts: ['tz', 'z'], ans: 'tz', rule: 'Nach kurzem ü steht tz: Mütze.', level: 'easy' },
    { gap: 'si__en', full: 'sitzen', opts: ['tz', 'z'], ans: 'tz', rule: 'Nach kurzem i steht tz: sitzen.', level: 'easy' },
    { gap: 'Her__', full: 'Herz', opts: ['tz', 'z'], ans: 'z', rule: 'Nach l, n, r steht nie tz: Herz!', level: 'hard' },
    { gap: 'Sal__', full: 'Salz', opts: ['tz', 'z'], ans: 'z', rule: 'Nach l, n, r steht nie tz: Salz!', level: 'hard' },
    { gap: 'Pflan__e', full: 'Pflanze', opts: ['tz', 'z'], ans: 'z', rule: 'Nach n steht nie tz: Pflanze!', level: 'hard' },
    { gap: 'tan__en', full: 'tanzen', opts: ['tz', 'z'], ans: 'z', rule: 'Nach n steht nie tz: tanzen!', level: 'hard' },
    // Doppelkonsonanten
    { gap: 'So__e', full: 'Sonne', opts: ['nn', 'n'], ans: 'nn', rule: 'Kurzes o → Doppel-n: Sonne.', level: 'easy' },
    { gap: 'Ba__', full: 'Ball', opts: ['ll', 'l'], ans: 'll', rule: 'Kurzes a → Doppel-l: Ball.', level: 'easy' },
    { gap: 'So__er', full: 'Sommer', opts: ['mm', 'm'], ans: 'mm', rule: 'Kurzes o → Doppel-m: Sommer.', level: 'easy' },
    { gap: 'Wa__er', full: 'Wasser', opts: ['ss', 's'], ans: 'ss', rule: 'Kurzes a → Doppel-s: Wasser.', level: 'easy' },
    { gap: 'Be__', full: 'Bett', opts: ['tt', 't'], ans: 'tt', rule: 'Kurzes e → Doppel-t: Bett.', level: 'easy' },
    { gap: 'schwi__en', full: 'schwimmen', opts: ['mm', 'm'], ans: 'mm', rule: 'Kurzes i → Doppel-m: schwimmen.', level: 'normal' },
    { gap: 'Schlü__el', full: 'Schlüssel', opts: ['ss', 's'], ans: 'ss', rule: 'Kurzes ü → Doppel-s: Schlüssel.', level: 'normal' },
    { gap: 'Blä__er', full: 'Blätter', opts: ['tt', 't'], ans: 'tt', rule: 'Kurzes ä → Doppel-t: Blätter (von Blatt).', level: 'normal' },
    // ä/e & äu/eu (Ableitung!)
    { gap: 'B__me', full: 'Bäume', opts: ['äu', 'eu'], ans: 'äu', rule: 'Ableitung von Baum (au → äu): Bäume!', level: 'normal' },
    { gap: 'M__se', full: 'Mäuse', opts: ['äu', 'eu'], ans: 'äu', rule: 'Ableitung von Maus (au → äu): Mäuse!', level: 'normal' },
    { gap: 'H__ser', full: 'Häuser', opts: ['äu', 'eu'], ans: 'äu', rule: 'Ableitung von Haus (au → äu): Häuser!', level: 'normal' },
    { gap: 'Fr__nd', full: 'Freund', opts: ['äu', 'eu'], ans: 'eu', rule: 'Kein verwandtes Wort mit au → eu: Freund.', level: 'hard' },
    { gap: 'F__er', full: 'Feuer', opts: ['äu', 'eu'], ans: 'eu', rule: 'Kein verwandtes Wort mit au → eu: Feuer.', level: 'normal' },
    { gap: 'H__nde', full: 'Hände', opts: ['ä', 'e'], ans: 'ä', rule: 'Ableitung von Hand (a → ä): Hände!', level: 'easy' },
    { gap: 'B__cker', full: 'Bäcker', opts: ['ä', 'e'], ans: 'ä', rule: 'Ableitung von backen (a → ä): Bäcker!', level: 'normal' },
    { gap: 'f__hrt', full: 'fährt', opts: ['ä', 'e'], ans: 'ä', rule: 'Ableitung von fahren (a → ä): fährt!', level: 'hard' },
    { gap: '__ltern', full: 'Eltern', opts: ['Ä', 'E'], ans: 'E', rule: 'Merkwort mit E (trotz alt): Eltern!', level: 'hard' }
  ];

  function genRechtschreibung(forceTricky) {
    const pool = currentDifficulty === 'easy'
      ? SPELL_ITEMS.filter((s) => s.level === 'easy')
      : (forceTricky || currentDifficulty === 'hard')
        ? SPELL_ITEMS.filter((s) => s.level !== 'easy')
        : SPELL_ITEMS;
    const item = pick(pool);
    const useTyping = currentDifficulty === 'hard' && Math.random() < 0.45;

    if (useTyping) {
      return {
        topicId: 'de_rechtschreibung',
        tag: 'Rechtschreibung',
        prompt: 'Schreibe das Wort vollständig und richtig auf.',
        hint: `Überlege: ${item.opts.join(' oder ')}? (${item.gap})`,
        visualHtml: `<div class="story-card word-showcase"><strong>${item.gap}</strong></div>`,
        type: 'text_input',
        caseSensitive: true,
        placeholder: 'Wort eintippen',
        expected: item.full,
        explain: item.rule
      };
    }

    return {
      topicId: 'de_rechtschreibung',
      tag: 'Rechtschreibung',
      prompt: 'Welche Buchstaben passen in die Lücke?',
      hint: 'Sprich das Wort langsam vor (Silben klatschen) oder suche ein verwandtes Wort!',
      visualHtml: `<div class="story-card word-showcase"><strong>${item.gap}</strong></div>`,
      type: 'multiple_choice',
      choices: shuffle(item.opts).map((o) => ({ val: o, label: o })),
      expected: item.ans,
      explain: `${item.full} — ${item.rule}`
    };
  }

  /* ---------- 3. GROSS- & KLEINSCHREIBUNG ---------- */
  const GK_ITEMS = [
    { sentence: 'Im Garten blüht eine rote ___.', opts: ['Rose', 'rose'], ans: 'Rose', rule: 'Nomen (die Rose) wird großgeschrieben.', level: 'easy' },
    { sentence: 'Mein kleiner Bruder ___ gern Fußball.', opts: ['Spielt', 'spielt'], ans: 'spielt', rule: 'Verb (spielen) im Satz wird kleingeschrieben.', level: 'easy' },
    { sentence: 'Heute ist das Wetter sehr ___.', opts: ['Sonnig', 'sonnig'], ans: 'sonnig', rule: 'Adjektiv (wie ist das Wetter? sonnig) wird kleingeschrieben.', level: 'easy' },
    { sentence: '___ gehen morgen in den Zoo.', opts: ['Wir', 'wir'], ans: 'Wir', rule: 'Am Satzanfang schreibt man immer groß!', level: 'easy' },
    { sentence: 'Auf dem Tisch liegt ein dickes ___.', opts: ['Buch', 'buch'], ans: 'Buch', rule: 'Nomen (das Buch) wird großgeschrieben.', level: 'easy' },
    { sentence: 'Die Kinder ___ ein lustiges Lied.', opts: ['Singen', 'singen'], ans: 'singen', rule: 'Verb (singen) im Satz wird kleingeschrieben.', level: 'easy' },
    { sentence: 'Der ___ Hund rennt über die Wiese.', opts: ['Schnelle', 'schnelle'], ans: 'schnelle', rule: 'Adjektiv vor Nomen (wie ist der Hund? schnell) wird kleingeschrieben!', level: 'normal' },
    { sentence: '___ Kinder freuen sich auf die Ferien.', opts: ['Alle', 'alle'], ans: 'Alle', rule: 'Satzanfänge werden immer großgeschrieben!', level: 'easy' },
    { sentence: 'Sie hat große ___ vor der Klassenarbeit.', opts: ['Angst', 'angst'], ans: 'Angst', rule: 'Gefühle sind Nomen (die Angst) → groß!', level: 'hard' },
    { sentence: 'Mit viel ___ schaffen wir das!', opts: ['Mut', 'mut'], ans: 'Mut', rule: 'Nomen (der Mut) → groß!', level: 'hard' },
    { sentence: 'Das ___ macht mir großen Spaß.', opts: ['Lesen', 'lesen'], ans: 'Lesen', rule: 'Verb mit Begleiter „das“ wird zum Nomen → das Lesen!', level: 'hard' },
    { sentence: 'Beim ___ muss man gut aufpassen.', opts: ['Rechnen', 'rechnen'], ans: 'Rechnen', rule: 'Nach „beim“ (= bei dem) wird das Verb zum Nomen → beim Rechnen!', level: 'hard' },
    { sentence: 'Wir wünschen dir viel ___.', opts: ['Glück', 'glück'], ans: 'Glück', rule: 'Nomen (das Glück) → groß!', level: 'normal' },
    { sentence: 'Der alte Baum hat grüne ___.', opts: ['Blätter', 'blätter'], ans: 'Blätter', rule: 'Nomen (die Blätter) → groß!', level: 'easy' },
    { sentence: 'Im Winter fällt oft weißer ___.', opts: ['Schnee', 'schnee'], ans: 'Schnee', rule: 'Nomen (der Schnee) → groß!', level: 'easy' },
    { sentence: 'Er antwortet sehr ___ auf die Frage.', opts: ['Höflich', 'höflich'], ans: 'höflich', rule: 'Adjektiv (wie antwortet er? höflich) → klein!', level: 'normal' },
    { sentence: 'Zum ___ braucht man Mehl und Eier.', opts: ['Backen', 'backen'], ans: 'Backen', rule: 'Nach „zum“ (= zu dem) wird das Verb zum Nomen → zum Backen!', level: 'hard' },
    { sentence: 'Die ___ scheint warm vom Himmel.', opts: ['Sonne', 'sonne'], ans: 'Sonne', rule: 'Nomen (die Sonne) → groß!', level: 'easy' },
    { sentence: 'Am Nachmittag ___ ich meine Oma.', opts: ['Besuche', 'besuche'], ans: 'besuche', rule: 'Verb (besuchen) im Satz → klein!', level: 'easy' },
    { sentence: 'Das ___ der Vögel klingt schön.', opts: ['Singen', 'singen'], ans: 'Singen', rule: 'Mit Begleiter „das“ wird das Verb großgeschrieben: das Singen!', level: 'hard' }
  ];

  function genGrossKlein(forceTricky) {
    const pool = currentDifficulty === 'easy'
      ? GK_ITEMS.filter((g) => g.level === 'easy')
      : (forceTricky || currentDifficulty === 'hard')
        ? GK_ITEMS.filter((g) => g.level !== 'easy')
        : GK_ITEMS;
    const item = pick(pool);
    return {
      topicId: 'de_grossklein',
      tag: 'Groß- & Kleinschreibung',
      prompt: 'Wähle die richtige Schreibweise für die Lücke.',
      hint: 'Prüfe: Steht das Wort am Satzanfang? Oder passt der / die / das davor?',
      visualHtml: `<div class="story-card">${item.sentence}</div>`,
      type: 'multiple_choice',
      choices: shuffle(item.opts).map((o) => ({ val: o, label: o })),
      expected: item.ans,
      explain: item.rule
    };
  }

  /* ---------- 4. SATZZEICHEN & SATZARTEN ---------- */
  const SATZ_ITEMS = [
    { text: 'Heute scheint die Sonne', sign: '.', kind: 'Aussagesatz' },
    { text: 'Kommst du morgen mit ins Schwimmbad', sign: '?', kind: 'Fragesatz' },
    { text: 'Pass bitte gut auf', sign: '!', kind: 'Ausrufesatz' },
    { text: 'Wann fängt der Film an', sign: '?', kind: 'Fragesatz' },
    { text: 'Unsere Klasse macht einen Ausflug', sign: '.', kind: 'Aussagesatz' },
    { text: 'Hurra, wir haben gewonnen', sign: '!', kind: 'Ausrufesatz' },
    { text: 'Hast du dein Matheheft eingepackt', sign: '?', kind: 'Fragesatz' },
    { text: 'Räum bitte sofort dein Zimmer auf', sign: '!', kind: 'Ausrufesatz' },
    { text: 'Der kleine Igel sucht nach Futter', sign: '.', kind: 'Aussagesatz' },
    { text: 'Wo liegt mein blauer Radiergummi', sign: '?', kind: 'Fragesatz' },
    { text: 'Achtung, die Straße ist glatt', sign: '!', kind: 'Ausrufesatz' },
    { text: 'Im Herbst werden die Blätter bunt', sign: '.', kind: 'Aussagesatz' },
    { text: 'Wie viele Seiten hat das Buch', sign: '?', kind: 'Fragesatz' },
    { text: 'Sei bitte kurz ganz leise', sign: '!', kind: 'Ausrufesatz' },
    { text: 'Mia liest jeden Abend vor dem Schlafen', sign: '.', kind: 'Aussagesatz' },
    { text: 'Warum fliegen manche Vögel in den Süden', sign: '?', kind: 'Fragesatz' },
    { text: 'Das war wirklich fantastisch', sign: '!', kind: 'Ausrufesatz' },
    { text: 'Am Samstag backen wir einen Kuchen', sign: '.', kind: 'Aussagesatz' },
    { text: 'Darf ich mir deinen Stift ausleihen', sign: '?', kind: 'Fragesatz' },
    { text: 'Stopp, warte auf mich', sign: '!', kind: 'Ausrufesatz' }
  ];

  function genSatzzeichen(forceTricky) {
    const item = pick(SATZ_ITEMS);
    const askKind = (forceTricky || currentDifficulty === 'hard') && Math.random() < 0.5;
    if (askKind) {
      return {
        topicId: 'de_satzzeichen',
        tag: 'Satzarten',
        prompt: 'Welche Satzart ist das?',
        hint: 'Wird etwas erzählt (Aussage), gefragt (Frage) oder gerufen/befohlen (Ausruf)?',
        visualHtml: `<div class="story-card">„${item.text}${item.sign}“</div>`,
        type: 'multiple_choice',
        choices: [
          { val: 'Aussagesatz', label: 'Aussagesatz (.)' },
          { val: 'Fragesatz', label: 'Fragesatz (?)' },
          { val: 'Ausrufesatz', label: 'Ausrufesatz (!)' }
        ],
        expected: item.kind,
        explain: `„${item.text}${item.sign}“ ist ein ${item.kind}.`
      };
    }
    return {
      topicId: 'de_satzzeichen',
      tag: 'Satzzeichen',
      prompt: 'Welches Satzzeichen gehört ans Ende?',
      hint: 'Punkt (.) bei einer Aussage, Fragezeichen (?) bei einer Frage, Ausrufezeichen (!) bei einem Ausruf oder Befehl.',
      visualHtml: `<div class="story-card">${item.text} <strong class="num">___</strong></div>`,
      type: 'multiple_choice',
      choices: [
        { val: '.', label: '.' },
        { val: '?', label: '?' },
        { val: '!', label: '!' }
      ],
      expected: item.sign,
      explain: `Es ist ein ${item.kind}: „${item.text}${item.sign}“`
    };
  }

  /* ---------- 5. ZEITFORMEN (PRÄSENS ↔ PRÄTERITUM) ---------- */
  const ZEIT_EASY = [
    { pres: 'ich spiele', past: 'ich spielte', verb: 'spielen', distract: ['ich spiel', 'ich gespielte'] },
    { pres: 'er malt', past: 'er malte', verb: 'malen', distract: ['er maltete', 'er gemalt'] },
    { pres: 'sie lacht', past: 'sie lachte', verb: 'lachen', distract: ['sie lach', 'sie gelacht'] },
    { pres: 'wir lernen', past: 'wir lernten', verb: 'lernen', distract: ['wir lerneten', 'wir gelernt'] },
    { pres: 'er baut', past: 'er baute', verb: 'bauen', distract: ['er bautete', 'er gebaut'] },
    { pres: 'sie kocht', past: 'sie kochte', verb: 'kochen', distract: ['sie koch', 'sie gekocht'] },
    { pres: 'ich frage', past: 'ich fragte', verb: 'fragen', distract: ['ich frug', 'ich gefragt'] },
    { pres: 'wir wandern', past: 'wir wanderten', verb: 'wandern', distract: ['wir wanderen', 'wir gewandert'] },
    { pres: 'er kauft', past: 'er kaufte', verb: 'kaufen', distract: ['er kauf', 'er gekauft'] },
    { pres: 'sie tanzt', past: 'sie tanzte', verb: 'tanzen', distract: ['sie tanz', 'sie getanzt'] }
  ];

  const ZEIT_HARD = [
    { pres: 'er geht', past: 'er ging', verb: 'gehen', distract: ['er gehte', 'er gegang'] },
    { pres: 'sie schreibt', past: 'sie schrieb', verb: 'schreiben', distract: ['sie schreibte', 'sie geschrieb'] },
    { pres: 'ich laufe', past: 'ich lief', verb: 'laufen', distract: ['ich laufte', 'ich lauft'] },
    { pres: 'er schwimmt', past: 'er schwamm', verb: 'schwimmen', distract: ['er schwimmte', 'er geschwamm'] },
    { pres: 'sie liest', past: 'sie las', verb: 'lesen', distract: ['sie leste', 'sie gelas'] },
    { pres: 'wir fahren', past: 'wir fuhren', verb: 'fahren', distract: ['wir fahrten', 'wir gefuhren'] },
    { pres: 'er isst', past: 'er aß', verb: 'essen', distract: ['er esste', 'er geaß'] },
    { pres: 'sie singt', past: 'sie sang', verb: 'singen', distract: ['sie singte', 'sie gesang'] },
    { pres: 'ich sehe', past: 'ich sah', verb: 'sehen', distract: ['ich sehte', 'ich gesah'] },
    { pres: 'er fliegt', past: 'er flog', verb: 'fliegen', distract: ['er fliegte', 'er geflog'] },
    { pres: 'sie kommt', past: 'sie kam', verb: 'kommen', distract: ['sie kommte', 'sie gekam'] },
    { pres: 'er trinkt', past: 'er trank', verb: 'trinken', distract: ['er trinkte', 'er getrank'] },
    { pres: 'ich gebe', past: 'ich gab', verb: 'geben', distract: ['ich gebte', 'ich gegab'] },
    { pres: 'wir finden', past: 'wir fanden', verb: 'finden', distract: ['wir findeten', 'wir gefunden'] }
  ];

  function genZeitformen(forceTricky) {
    const pool = currentDifficulty === 'easy'
      ? ZEIT_EASY
      : (forceTricky || currentDifficulty === 'hard')
        ? ZEIT_HARD
        : ZEIT_EASY.concat(ZEIT_HARD);
    const item = pick(pool);
    return {
      topicId: 'de_zeitformen',
      tag: 'Zeitformen',
      prompt: 'Setze in die Vergangenheit (1. Vergangenheit / Präteritum):',
      hint: `Beginne im Kopf mit „Gestern …“ (Grundform: ${item.verb}).`,
      visualHtml: `<div class="story-card">Heute: <strong>${item.pres}</strong> &nbsp;→&nbsp; Gestern: <strong>___</strong></div>`,
      type: 'multiple_choice',
      choices: shuffle([item.past].concat(item.distract)).map((c) => ({ val: c, label: c })),
      expected: item.past,
      explain: `Gegenwart: ${item.pres} → Vergangenheit: ${item.past}.`
    };
  }

  /* ---------- 6. HÖR-DIKTAT (WEB SPEECH API de-DE) ---------- */
  const DIKTAT_EASY = [
    { word: 'Sonne', sentence: 'Heute scheint die Sonne.', hint: 'Nomen mit Doppel-n (die …)' },
    { word: 'Schule', sentence: 'Wir gehen in die Schule.', hint: 'Nomen mit Sch- (die …)' },
    { word: 'Biene', sentence: 'Eine Biene summt über der Wiese.', hint: 'Nomen mit langem i (ie)' },
    { word: 'Katze', sentence: 'Die kleine Katze schläft.', hint: 'Nomen mit tz' },
    { word: 'Wasser', sentence: 'Ich trinke ein Glas Wasser.', hint: 'Nomen mit Doppel-s' },
    { word: 'Blume', sentence: 'Die bunte Blume riecht gut.', hint: 'Nomen (die …)' },
    { word: 'Apfel', sentence: 'Ich esse einen roten Apfel.', hint: 'Nomen mit pf (der …)' },
    { word: 'spielen', sentence: 'Die Kinder spielen im Garten.', hint: 'Verb → klein, mit ie!' },
    { word: 'lachen', sentence: 'Wir lachen über den Witz.', hint: 'Verb → klein!' },
    { word: 'schnell', sentence: 'Der Hase läuft sehr schnell.', hint: 'Adjektiv → klein, mit Doppel-l!' },
    { word: 'Mütze', sentence: 'Im Winter trage ich eine Mütze.', hint: 'Nomen mit ü und tz' },
    { word: 'Brief', sentence: 'Oma schreibt einen Brief.', hint: 'Nomen mit ie' }
  ];

  const DIKTAT_HARD = [
    { word: 'Freundschaft', sentence: 'Eine gute Freundschaft ist wichtig.', hint: 'Nomen mit eu und -schaft' },
    { word: 'Frühling', sentence: 'Im Frühling blühen viele Blumen.', hint: 'Nomen mit Dehnungs-h (Früh-)' },
    { word: 'Fahrrad', sentence: 'Ich fahre mit dem Fahrrad.', hint: 'Zusammengesetztes Nomen: Fahr + Rad (Doppel-r!)' },
    { word: 'schwimmen', sentence: 'Wir gehen heute schwimmen.', hint: 'Verb → klein, mit Doppel-m' },
    { word: 'Pflanze', sentence: 'Die grüne Pflanze braucht Wasser.', hint: 'Nomen mit Pf- und einfachem z (nach n!)' },
    { word: 'Bäume', sentence: 'Im Wald stehen hohe Bäume.', hint: 'Nomen mit äu (von Baum!)' },
    { word: 'Wolke', sentence: 'Eine weiße Wolke zieht vorbei.', hint: 'Nomen mit einfachem k (nach l!)' },
    { word: 'vorsichtig', sentence: 'Geh bitte vorsichtig über die Straße.', hint: 'Adjektiv → klein, mit v und -ig!' },
    { word: 'Schlüssel', sentence: 'Wo liegt mein Schlüssel?', hint: 'Nomen mit ü und Doppel-s' },
    { word: 'spazieren', sentence: 'Wir gehen im Park spazieren.', hint: 'Verb → klein, mit ie!' },
    { word: 'Abenteuer', sentence: 'Das war ein tolles Abenteuer.', hint: 'Nomen mit eu' },
    { word: 'gefährlich', sentence: 'Glatteis ist sehr gefährlich.', hint: 'Adjektiv → klein, mit ä, Dehnungs-h und -lich!' }
  ];

  function genDiktat(forceTricky) {
    const pool = currentDifficulty === 'easy'
      ? DIKTAT_EASY
      : (forceTricky || currentDifficulty === 'hard')
        ? DIKTAT_HARD
        : DIKTAT_EASY.concat(DIKTAT_HARD);
    const item = pick(pool);
    const maskedSentence = item.sentence.replace(item.word, '_______');
    return {
      topicId: 'de_diktat',
      tag: 'Hör-Diktat',
      prompt: 'Höre das Wort an und schreibe es richtig auf.',
      hint: item.hint,
      speechText: item.word,
      speechSentence: item.sentence,
      speechLang: 'de-DE',
      visualHtml: `
        <div class="audio-prompt-card">
          <div class="audio-btn-row">
            <button type="button" class="btn btn-primary audio-play-btn" data-speech="${item.word}" data-lang="de-DE" data-rate="0.9">🔊 Wort anhören</button>
            <button type="button" class="btn btn-quiet audio-play-btn" data-speech="${item.word}" data-lang="de-DE" data-rate="0.6">🐢 Langsam</button>
          </div>
          <div class="audio-context">${maskedSentence}</div>
        </div>
      `,
      type: 'text_input',
      caseSensitive: true,
      placeholder: 'Wort eintippen',
      expected: item.word,
      explain: `Richtig geschrieben: „${item.word}“ (${item.hint}).`
    };
  }

  /* ---------- Diagnose, Tipps & Factory ---------- */

  function diagnoseError(q, input) {
    if (q.type === 'text_input' && input && typeof input.text === 'string') {
      const usr = input.text.trim();
      const exp = String(q.expected);
      if (usr.toLowerCase() === exp.toLowerCase() && usr !== exp) {
        return exp[0] === exp[0].toUpperCase()
          ? 'Die Buchstaben stimmen schon! Achte auf die Großschreibung am Wortanfang!'
          : 'Die Buchstaben stimmen schon! Dieses Wort wird kleingeschrieben!';
      }
      return q.hint || 'Sprich das Wort langsam in Silben vor und prüfe jeden Buchstaben!';
    }
    return q.hint || 'Lies noch einmal genau und probiere es ein zweites Mal!';
  }

  function buildStep2Html(q) {
    if (!q) return '';
    if (q.topicId === 'de_wortarten') {
      return '<div class="hint-step2"><strong>Merkregel:</strong> <strong>Nomen</strong> = der/die/das davor · <strong>Verb</strong> = Was tut jemand? · <strong>Adjektiv</strong> = Wie ist etwas?</div>';
    }
    if (q.topicId === 'de_rechtschreibung') {
      return '<div class="hint-step2"><strong>Trick:</strong> ① Sprich das Wort langsam: klingt der Vokal kurz (oft Doppelbuchstabe/ck/tz) oder lang (oft ie)? ② Nach <strong>l, n, r</strong> stehen nie ck oder tz!</div>';
    }
    if (q.topicId === 'de_grossklein') {
      return '<div class="hint-step2"><strong>Artikel-Probe:</strong> Passt <em>der, die, das</em> davor oder steht das Wort am Satzanfang? Dann <strong>GROSS</strong>!</div>';
    }
    if (q.topicId === 'de_zeitformen') {
      return '<div class="hint-step2"><strong>Gestern-Probe:</strong> Setze im Kopf „Gestern …“ vor den Satz und höre genau hin.</div>';
    }
    if (q.topicId === 'de_diktat') {
      return `<div class="hint-step2"><strong>Tipp:</strong> Das Wort hat <strong>${String(q.expected).length} Buchstaben</strong> und beginnt mit <strong>„${String(q.expected)[0]}“</strong>.</div>`;
    }
    return '';
  }

  function generateQuestion(topicId, forceTricky) {
    let q;
    switch (topicId) {
      case 'de_wortarten':       q = genWortarten(forceTricky); break;
      case 'de_rechtschreibung': q = genRechtschreibung(forceTricky); break;
      case 'de_grossklein':      q = genGrossKlein(forceTricky); break;
      case 'de_satzzeichen':     q = genSatzzeichen(forceTricky); break;
      case 'de_zeitformen':      q = genZeitformen(forceTricky); break;
      case 'de_diktat':          q = genDiktat(forceTricky); break;
      default:                   q = genWortarten(false);
    }
    q.ref = 'Deutsch Klasse 3';
    q.exampleHtml = '';
    return q;
  }

  function questionSignature(q) {
    return [q.topicId || '', q.tag || '', q.prompt || '', JSON.stringify(q.expected), q.visualHtml || ''].join('|');
  }

  function pickUniqueQuestion(topicId, forceTricky, blocked) {
    let candidate = null;
    for (let i = 0; i < 80; i++) {
      candidate = generateQuestion(topicId, i < 25 ? forceTricky : false);
      const sig = questionSignature(candidate);
      if (!blocked.has(sig)) {
        blocked.add(sig);
        return candidate;
      }
    }
    return candidate;
  }

  function generateSimilarQuestion(orig, excludeSet) {
    const blocked = new Set(excludeSet || []);
    return pickUniqueQuestion(orig.topicId, currentDifficulty !== 'easy', blocked);
  }

  function generateSession(modeId, reviewItems, excludeSet) {
    const blocked = new Set(excludeSet || []);
    if (modeId === 'wiederholung' && Array.isArray(reviewItems) && reviewItems.length > 0) {
      return reviewItems.slice(0, 8).map((item) => {
        const q = pickUniqueQuestion(item.topicId, currentDifficulty !== 'easy', blocked);
        q.reviewKey = item.key;
        return q;
      });
    }
    if (modeId === 'probearbeit') {
      const list = [];
      TOPICS.forEach((t) => {
        list.push(pickUniqueQuestion(t.id, currentDifficulty === 'hard', blocked));
        list.push(pickUniqueQuestion(t.id, currentDifficulty !== 'easy', blocked));
      });
      return list;
    }
    const count = 20;
    const list = [];
    for (let i = 0; i < count; i++) {
      const ft = currentDifficulty === 'easy' ? false : currentDifficulty === 'hard' ? i % 4 !== 0 : i % 3 === 2;
      list.push(pickUniqueQuestion(modeId, ft, blocked));
    }
    return list;
  }

  global.TeachSubjects = global.TeachSubjects || {};
  global.TeachSubjects.deutsch = {
    id: 'deutsch',
    name: 'Deutsch',
    icon: '📖',
    subtitle: 'Wortarten, Rechtschreibung & Diktat · Klasse 3',
    accent: '#b83b73',
    accentDark: '#962c5b',
    accentSoft: '#fbe9f1',
    UNITS: [
      {
        id: 'deutsch_a1',
        title: 'Paket 1: Wortarten & Rechtschreibung',
        shortTitle: 'Paket 1',
        subtitle: 'Paket 1 · Wortarten, Rechtschreibung & Diktat · Klasse 3',
        storageBucket: 'deutsch',
        TOPICS
      }
    ],
    TOPICS,
    setDifficulty,
    getDifficulty,
    questionSignature,
    diagnoseError,
    buildStep2Html,
    generateSimilarQuestion,
    generateSession
  };
})(window);
