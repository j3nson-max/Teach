/* ==========================================================================
   Englisch-Trainer Klasse 3 — Flex & Flory 3 (Britisches Englisch)
   Unit 1: Colours, Numbers, Lollipop, I find …, All about me & Anglicisms (8 Themen)
   Unit 2: School things inkl. Let's count! (6 Themen)
   ========================================================================== */

(function (global) {
  'use strict';

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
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

  /* ---------- Lernpakete & Themen ---------- */

  const TOPICS_U1 = [
    {
      id: 'en1_colours',
      title: 'Colours & Mixing',
      shortTitle: 'Colours',
      pages: 'Flex & Flory 3 · Colours',
      desc: 'Alle 11 Farben (red bis grey), Mixing colours (blue + yellow → green) & Schreiben.',
      badge: '🎨',
      badgeBg: '#fce7f3',
      badgeColor: '#be185d'
    },
    {
      id: 'en1_numbers',
      title: 'Numbers 0–20',
      shortTitle: 'Numbers 0–20',
      pages: 'Flex & Flory 3 · Numbers',
      desc: 'Zahlen von zero (0) bis twenty (20) lesen, zuordnen und schreiben.',
      badge: '12',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1'
    },
    {
      id: 'en1_neighbours',
      title: 'Number Neighbours',
      shortTitle: 'Neighbours',
      pages: 'What number is the neighbour?',
      desc: 'Nachbarzahlen auf Englisch finden (z. B. nine · ten · eleven).',
      badge: 'V·N',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309'
    },
    {
      id: 'en1_listen',
      title: 'Listen & Write Numbers',
      shortTitle: 'Listen (0–20)',
      pages: 'Revision Test · Aufgabe 1',
      desc: 'Englische Zahl anhören und als Ziffer eintippen (inkl. 0, 2/3, 6/7, 12/13).',
      badge: '🔊',
      badgeBg: '#ede9fe',
      badgeColor: '#6d28d9'
    },
    {
      id: 'en1_lollipop',
      title: 'Read and colour your lollipop!',
      shortTitle: 'Lollipop',
      pages: 'Revision Test · Aufgabe 2',
      desc: '„Number twelve is orange.“ – Zahl und Farbe in einem Satz lesen, finden und schreiben.',
      badge: '🍭',
      badgeBg: '#fce7f3',
      badgeColor: '#9d174d'
    },
    {
      id: 'en1_count',
      title: 'How many can you find?',
      shortTitle: 'I find …',
      pages: 'How many can you find? · Crossword',
      desc: 'Dinge zählen und antworten: „I find eight.“ (one bis twelve).',
      badge: '🔍',
      badgeBg: '#ecfccb',
      badgeColor: '#3f6212'
    },
    {
      id: 'en1_aboutme',
      title: 'All about me!',
      shortTitle: 'All about me',
      pages: 'Questions & Answers',
      desc: "What's your name? How old are you? Favourite colour & I like / I don't like – auch selbst schreiben.",
      badge: '💬',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'en1_anglicisms',
      title: 'We speak English!',
      shortTitle: 'Anglicisms',
      pages: 'English is everywhere · Suchsel',
      desc: 'Alltagswörter: skateboard, muffin, burger, cupcake, teddy bear … + Suchsel (internet, clown, party …).',
      badge: '🍔',
      badgeBg: '#ffedd5',
      badgeColor: '#c2410c'
    }
  ];

  const TOPICS_U2 = [
    {
      id: 'en2_pencilcase',
      title: 'In my pencil case',
      shortTitle: 'Pencil case',
      pages: 'School things · Mäppchen',
      desc: 'ruler, rubber, pencil, sharpener, glue stick, felt tip, coloured pencil, scissors, pen.',
      badge: '✏️',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1'
    },
    {
      id: 'en2_pack_pencilcase',
      title: 'Pack your pencil case!',
      shortTitle: 'Federmappe packen',
      pages: 'Pencil case vs. School bag',
      desc: 'Sortieren & Sätze bilden: Was gehört in die Federmappe (pencil case) und was in den Schulranzen?',
      badge: '🖍️',
      badgeBg: '#fce7f3',
      badgeColor: '#9d174d'
    },
    {
      id: 'en2_schoolbag',
      title: 'In my school bag',
      shortTitle: 'School bag',
      pages: 'School things · Ranzen',
      desc: 'school bag, lunch box, book, exercise book, pencil case, folder, water bottle, sticky tape.',
      badge: '🎒',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'en2_riddles',
      title: 'School Riddles',
      shortTitle: 'Riddles',
      pages: 'Crossword · Find out the words',
      desc: 'Englische Rätsel zu Schulsachen (z. B. „You can use it for drawing straight lines.“).',
      badge: '🧩',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309'
    },
    {
      id: 'en2_scrambled',
      title: 'Scrambled Letters',
      shortTitle: 'Scrambled',
      pages: 'Write the words!',
      desc: 'Buchstabensalat entwirren (z. B. bkoo → book, pneicl → pencil, rleur → ruler).',
      badge: '🔤',
      badgeBg: '#fae8ff',
      badgeColor: '#86198f'
    },
    {
      id: 'en2_readcount',
      title: 'Read, Colour & Count',
      shortTitle: 'Read & Count',
      pages: "Read and colour · Let's count!",
      desc: 'Kurze englische Sätze mit Schulsachen, Farben und Zahlen verstehen.',
      badge: '📖',
      badgeBg: '#f0fdfa',
      badgeColor: '#0f766e'
    },
    {
      id: 'en2_count',
      title: "Let's count!",
      shortTitle: "Let's count",
      pages: "Let's count! · There are …",
      desc: 'Schulsachen auf dem Bild zählen: „There are nine scissors.“ – Zahlwort einsetzen.',
      badge: '🔢',
      badgeBg: '#fef9c3',
      badgeColor: '#a16207'
    }
  ];

  const TOPICS_U3 = [
    {
      id: 'en3_yesno',
      title: "Yes, I do. / No, I don't.",
      shortTitle: 'Yes / No',
      pages: 'Test-Training · Do you like …?',
      desc: "Do you like hotdogs? – Schriftbild von „Yes, I do.“ und „No, I don't.“ sicher üben (Auswählen, Lücken, Schreiben).",
      badge: '🙂',
      badgeBg: '#fce7f3',
      badgeColor: '#be185d'
    },
    {
      id: 'en3_questions',
      title: 'Answer the questions!',
      shortTitle: 'Antworten',
      pages: 'Test-Training · Name, Alter, Farbe',
      desc: "What's your name? How old are you? What's your favourite colour? – Fragen sicher unterscheiden & Sätze schreiben.",
      badge: '💬',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'en3_confusables',
      title: 'pen vs. pencil & rubber vs. ruler',
      shortTitle: 'Verwechsler',
      pages: 'Test-Training · Genau unterscheiden',
      desc: 'Füller (pen) vs. Bleistift (pencil) und Radiergummi (rubber) vs. Lineal (ruler) mit Bild, Audio & Schreiben.',
      badge: '✏️',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1'
    },
    {
      id: 'en3_listen_got',
      title: 'What have they got? (✓ / ✗)',
      shortTitle: 'Listen ✓/✗',
      pages: 'Test-Training · Hörverstehen',
      desc: "Englische Sätze mit „has got / hasn't got“ anhören und pro Schulsache ✓ oder ✗ ankreuzen.",
      badge: '🎧',
      badgeBg: '#ede9fe',
      badgeColor: '#6d28d9'
    },
    {
      id: 'en3_read_match',
      title: "Read and match (I've got …)",
      shortTitle: 'Read & Match',
      pages: 'Test-Training · Genau lesen & zählen',
      desc: "„I've got two pens, two books and one ruler.“ – Genau lesen, zählen und das passende Bild finden.",
      badge: '🔎',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309'
    }
  ];

  const UNITS = [
    {
      id: 'englisch_u1',
      title: 'Unit 1: Colours, Numbers & About me',
      shortTitle: 'Unit 1',
      subtitle: 'Unit 1 · Colours, Numbers 0–20 & All about me · Klasse 3',
      storageBucket: 'englisch',
      TOPICS: TOPICS_U1
    },
    {
      id: 'englisch_u2',
      title: 'Unit 2: School things',
      shortTitle: 'Unit 2',
      subtitle: 'Unit 2 · School things (Pencil case & School bag) · Klasse 3',
      storageBucket: 'englisch_u2',
      TOPICS: TOPICS_U2
    },
    {
      id: 'englisch_u3',
      title: 'Test-Training: Fit für die Arbeit',
      shortTitle: 'Test-Training',
      subtitle: 'Test-Training · Yes/No, Fragen, Verwechsler, Hören & Lesen · Klasse 3',
      storageBucket: 'englisch_u3',
      TOPICS: TOPICS_U3
    }
  ];

  const ALL_TOPICS = TOPICS_U1.concat(TOPICS_U2, TOPICS_U3);

  /* ---------- Vokabel- & Datenlisten (exakt aus den 31 Blättern) ---------- */

  const COLOURS = [
    { en: 'red', de: 'rot', hex: '#ef4444', accept: ['red'] },
    { en: 'yellow', de: 'gelb', hex: '#ffe600', accept: ['yellow'] },
    { en: 'blue', de: 'blau', hex: '#3b82f6', accept: ['blue'] },
    { en: 'green', de: 'grün', hex: '#22c55e', accept: ['green'] },
    { en: 'orange', de: 'orange', hex: '#f97316', accept: ['orange'] },
    { en: 'purple', de: 'lila', hex: '#9333ea', accept: ['purple'] },
    { en: 'brown', de: 'braun', hex: '#92400e', accept: ['brown'] },
    { en: 'pink', de: 'rosa / pink', hex: '#ec4899', accept: ['pink'] },
    { en: 'black', de: 'schwarz', hex: '#1e293b', accept: ['black'] },
    { en: 'white', de: 'weiß', hex: '#ffffff', border: '#94a3b8', accept: ['white'] },
    { en: 'grey', de: 'grau', hex: '#64748b', accept: ['grey', 'gray'] }
  ];

  const COLOUR_MIXES = [
    { a: 'blue', aHex: '#3b82f6', b: 'yellow', bHex: '#ffe600', res: 'green', resHex: '#22c55e', de: 'grün', accept: ['green'] },
    { a: 'yellow', aHex: '#ffe600', b: 'red', bHex: '#ef4444', res: 'orange', resHex: '#f97316', de: 'orange', accept: ['orange'] },
    { a: 'black', aHex: '#1e293b', b: 'white', bHex: '#ffffff', res: 'grey', resHex: '#64748b', de: 'grau', accept: ['grey', 'gray'] },
    { a: 'blue', aHex: '#3b82f6', b: 'red', bHex: '#ef4444', res: 'purple', resHex: '#9333ea', de: 'lila', accept: ['purple'] },
    { a: 'red', aHex: '#ef4444', b: 'white', bHex: '#ffffff', res: 'pink', resHex: '#ec4899', de: 'rosa', accept: ['pink'] }
  ];

  const NUMBERS = [
    { n: 0, en: 'zero' },
    { n: 1, en: 'one' },
    { n: 2, en: 'two' },
    { n: 3, en: 'three' },
    { n: 4, en: 'four' },
    { n: 5, en: 'five' },
    { n: 6, en: 'six' },
    { n: 7, en: 'seven' },
    { n: 8, en: 'eight' },
    { n: 9, en: 'nine' },
    { n: 10, en: 'ten' },
    { n: 11, en: 'eleven' },
    { n: 12, en: 'twelve' },
    { n: 13, en: 'thirteen' },
    { n: 14, en: 'fourteen' },
    { n: 15, en: 'fifteen' },
    { n: 16, en: 'sixteen' },
    { n: 17, en: 'seventeen' },
    { n: 18, en: 'eighteen' },
    { n: 19, en: 'nineteen' },
    { n: 20, en: 'twenty' }
  ];

  const TRICKY_NUMBERS = [0, 2, 3, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  const ABOUT_ME = [
    { q: 'Good morning!', a: 'Hello!', de: 'Begrüßung' },
    { q: "What's your name?", a: 'My name is Emma.', de: 'Frage nach dem Namen' },
    { q: "What's your name?", a: 'My name is Sarah.', de: 'Frage nach dem Namen' },
    { q: "What's your name?", a: 'My name is Tom.', de: 'Frage nach dem Namen' },
    { q: 'How old are you?', a: 'I am eight years old.', de: 'Frage nach dem Alter' },
    { q: 'How old are you?', a: "I'm nine years old.", de: 'Frage nach dem Alter' },
    { q: "What's your favourite colour?", a: 'My favourite colour is blue.', de: 'Frage nach der Lieblingsfarbe' },
    { q: "What's your favourite colour?", a: 'My favourite colours are pink and purple.', de: 'Frage nach den Lieblingsfarben' },
    { q: 'What do you like?', a: 'I like football and music.', de: 'Frage, was man mag' },
    { q: 'What do you like?', a: 'I like cupcakes and swimming.', de: 'Frage, was man mag' },
    { q: "What don't you like?", a: "I don't like spiders.", de: 'Frage, was man nicht mag' },
    { q: "What don't you like?", a: "I don't like ketchup.", de: 'Frage, was man nicht mag' }
  ];

  // Zulässige Schreibweisen beim selbst geschriebenen Fragesatz (Be a question detective!)
  const QUESTION_ACCEPT = {
    "What's your name?": ["What's your name?", 'What is your name?'],
    'How old are you?': ['How old are you?'],
    "What's your favourite colour?": [
      "What's your favourite colour?", 'What is your favourite colour?',
      "What's your favorite color?", 'What is your favorite color?',
      "What's your favourite color?", 'What is your favourite color?'
    ],
    'What do you like?': ['What do you like?'],
    "What don't you like?": ["What don't you like?", 'What do you not like?']
  };

  function iconSvg(inner, size) {
    const px = size || 84;
    const style = size ? 'display:inline-block;vertical-align:middle;' : 'display:block;margin:0 auto;';
    return `<svg viewBox="0 0 80 80" width="${px}" height="${px}" style="${style}" aria-hidden="true">${inner}</svg>`;
  }

  const ANGLICISM_SVGS = {
    muffin: iconSvg(
      '<path d="M18 44 L24 70 L56 70 L62 44 Z" fill="#fcd34d" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M28 46 L31 70 M40 46 L40 70 M52 46 L49 70" stroke="#b45309" stroke-width="2"/>' +
      '<path d="M14 46 C10 30 24 16 40 16 C56 16 70 30 66 46 Z" fill="#a16207" stroke="#713f12" stroke-width="2.5"/>' +
      '<circle cx="30" cy="30" r="3" fill="#3b1d0a"/><circle cx="44" cy="25" r="3" fill="#3b1d0a"/><circle cx="52" cy="36" r="3" fill="#3b1d0a"/>' +
      '<circle cx="36" cy="39" r="3" fill="#3b1d0a"/><circle cx="23" cy="40" r="2.6" fill="#3b1d0a"/>',
      76
    ),
    tablet: iconSvg(
      '<rect x="6" y="16" width="68" height="48" rx="6" fill="#1e293b" stroke="#0f172a" stroke-width="2.5"/>' +
      '<rect x="13" y="21" width="52" height="38" rx="2" fill="#e0f2fe"/>' +
      '<rect x="18" y="26" width="10" height="10" rx="2.5" fill="#ef4444"/>' +
      '<rect x="33" y="26" width="10" height="10" rx="2.5" fill="#22c55e"/>' +
      '<rect x="48" y="26" width="10" height="10" rx="2.5" fill="#f59e0b"/>' +
      '<rect x="18" y="42" width="10" height="10" rx="2.5" fill="#3b82f6"/>' +
      '<rect x="33" y="42" width="10" height="10" rx="2.5" fill="#a855f7"/>' +
      '<rect x="48" y="42" width="10" height="10" rx="2.5" fill="#ec4899"/>' +
      '<circle cx="69.5" cy="40" r="2.3" fill="#94a3b8"/>',
      76
    ),
    pullover: iconSvg(
      '<path d="M27 14 C33 20 47 20 53 14 L67 22 L73 58 L61 60 L56 36 L56 68 L24 68 L24 36 L19 60 L7 58 L13 22 Z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M27 14 C33 22 47 22 53 14" fill="none" stroke="#1e3a8a" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="24" y="34" width="32" height="7" fill="#fef08a"/>' +
      '<rect x="24" y="45" width="32" height="5" fill="#93c5fd"/>' +
      '<rect x="24" y="62" width="32" height="6" rx="1" fill="#1d4ed8"/>' +
      '<rect x="7" y="54" width="12" height="5" rx="1" transform="rotate(8 13 56)" fill="#1d4ed8"/>' +
      '<rect x="61" y="54" width="12" height="5" rx="1" transform="rotate(-8 67 56)" fill="#1d4ed8"/>',
      76
    ),
    inlineskates: iconSvg(
      '<path d="M22 16 L40 16 L42 36 L60 40 C65 41 68 45 68 50 L68 54 L20 54 L20 22 C20 18 21 16 22 16 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M22 28 L41 28 M24 36 L44 36" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="18" y="54" width="52" height="5" rx="2" fill="#475569"/>' +
      '<circle cx="24" cy="64" r="6" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/><circle cx="24" cy="64" r="2.2" fill="#facc15"/>' +
      '<circle cx="38" cy="64" r="6" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/><circle cx="38" cy="64" r="2.2" fill="#facc15"/>' +
      '<circle cx="52" cy="64" r="6" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/><circle cx="52" cy="64" r="2.2" fill="#facc15"/>' +
      '<circle cx="66" cy="64" r="6" fill="#1e293b" stroke="#0f172a" stroke-width="1.5"/><circle cx="66" cy="64" r="2.2" fill="#facc15"/>',
      76
    ),
    ketchup: iconSvg(
      '<polygon points="37,8 43,8 45,18 35,18" fill="#ffffff" stroke="#991b1b" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="32" y="18" width="16" height="7" rx="2" fill="#ffffff" stroke="#991b1b" stroke-width="2"/>' +
      '<path d="M32 25 L25 34 L25 68 C25 71 27 73 30 73 L50 73 C53 73 55 71 55 68 L55 34 L48 25 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<rect x="28" y="40" width="24" height="22" rx="3" fill="#fef2f2" stroke="#991b1b" stroke-width="1.5"/>' +
      '<circle cx="40" cy="53" r="6.5" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>' +
      '<path d="M37 46 L40 48 L43 46 M40 44 L40 48" stroke="#15803d" stroke-width="2" stroke-linecap="round"/>',
      76
    ),
    toaster: iconSvg(
      '<path d="M22 30 C19 20 26 14 34 15 C42 14 49 20 46 30 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>' +
      '<path d="M36 30 C33 18 41 12 49 13 C57 12 63 18 60 30 Z" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>' +
      '<rect x="12" y="28" width="56" height="38" rx="10" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/>' +
      '<rect x="18" y="34" width="38" height="8" rx="3" fill="#e2e8f0"/>' +
      '<rect x="68" y="38" width="6" height="10" rx="2" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>' +
      '<rect x="18" y="66" width="10" height="5" rx="2" fill="#334155"/><rect x="52" y="66" width="10" height="5" rx="2" fill="#334155"/>',
      76
    ),
    poster: iconSvg(
      '<rect x="16" y="10" width="48" height="62" rx="2" fill="#fef9c3" stroke="#64748b" stroke-width="2.5"/>' +
      '<rect x="21" y="15" width="38" height="38" rx="2" fill="#38bdf8"/>' +
      '<polygon points="40,20 43.5,29 53,29 45.5,35 48.5,44 40,38.5 31.5,44 34.5,35 27,29 36.5,29" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>' +
      '<line x1="24" y1="60" x2="56" y2="60" stroke="#334155" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="29" y1="66" x2="51" y2="66" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="20" cy="14" r="3.5" fill="#ef4444"/><circle cx="60" cy="14" r="3.5" fill="#ef4444"/>' +
      '<circle cx="20" cy="68" r="3.5" fill="#ef4444"/><circle cx="60" cy="68" r="3.5" fill="#ef4444"/>',
      76
    ),
    park: iconSvg(
      '<rect x="6" y="10" width="68" height="60" rx="10" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>' +
      '<circle cx="60" cy="22" r="7" fill="#fde047"/>' +
      '<path d="M6 48 Q40 42 74 48 L74 64 C74 67 71 70 68 70 L12 70 C9 70 6 67 6 64 Z" fill="#4ade80"/>' +
      '<rect x="18" y="36" width="5" height="18" fill="#78350f"/><circle cx="20.5" cy="30" r="11" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>' +
      '<rect x="34" y="52" width="26" height="5" rx="1.5" fill="#b45309" stroke="#78350f" stroke-width="1.5"/>' +
      '<rect x="36" y="46" width="22" height="4" rx="1" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>' +
      '<line x1="38" y1="57" x2="38" y2="64" stroke="#451a03" stroke-width="2.5"/><line x1="56" y1="57" x2="56" y2="64" stroke="#451a03" stroke-width="2.5"/>',
      76
    ),
    test: iconSvg(
      '<rect x="16" y="8" width="48" height="64" rx="4" fill="#ffffff" stroke="#475569" stroke-width="2.5"/>' +
      '<line x1="24" y1="20" x2="44" y2="20" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M48 18 L52 22 L59 13" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<line x1="24" y1="34" x2="44" y2="34" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M48 32 L52 36 L59 27" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<line x1="24" y1="48" x2="44" y2="48" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M48 46 L52 50 L59 41" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="52" cy="61" r="8" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>' +
      '<text x="52" y="65" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626" font-family="sans-serif">1</text>',
      76
    ),
    shampoo: iconSvg(
      '<rect x="33" y="12" width="14" height="9" rx="2" fill="#0284c7" stroke="#0369a1" stroke-width="2"/>' +
      '<path d="M27 21 L53 21 L57 32 L55 68 C55 71 53 73 50 73 L30 73 C27 73 25 71 25 68 L23 32 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<ellipse cx="40" cy="48" rx="11" ry="13" fill="#ffffff" opacity="0.9"/>' +
      '<path d="M40 39 C40 39 34 46 34 50 A6 6 0 0 0 46 50 C46 46 40 39 40 39 Z" fill="#0ea5e9"/>' +
      '<circle cx="17" cy="24" r="4.5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.8"/>' +
      '<circle cx="64" cy="20" r="5.5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.8"/>' +
      '<circle cx="67" cy="34" r="3.5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.8"/>',
      76
    )
  };

  const ANGLICISMS = [
    { en: 'basketball', de: 'Korbball-Sport', icon: '🏀', accept: ['basketball'] },
    { en: 'skateboard', de: 'Rollbrett mit 4 Rollen', icon: '🛹', accept: ['skateboard'] },
    { en: 'sandwich', de: 'belegtes Dreiecksbrot', icon: '🥪', accept: ['sandwich'] },
    { en: 'hamburger', alt: 'burger', de: 'rundes Brötchen mit Bulette (kurz: burger)', icon: '🍔', accept: ['hamburger', 'burger'] },
    { en: 'hot dog', de: 'Würstchen im langen Brötchen', icon: '🌭', accept: ['hot dog', 'hotdog'] },
    { en: 'cupcake', de: 'kleines Törtchen MIT bunter Sahnehaube', icon: '🧁', accept: ['cupcake'] },
    { en: 'muffin', de: 'kleiner Rührkuchen OHNE Sahnehaube, mit Schokostückchen', icon: ANGLICISM_SVGS.muffin, accept: ['muffin'] },
    { en: 'donut', de: 'süßer Teig-Kringel', icon: '🍩', accept: ['donut', 'doughnut'] },
    { en: 'popcorn', de: 'Kino-Knabberei aus Mais', icon: '🍿', accept: ['popcorn'] },
    { en: 'teddy bear', de: 'Kuschelbär', icon: '🧸', accept: ['teddy bear', 'teddybear'] },
    { en: 'tablet', de: 'flacher Bildschirm zum Antippen', icon: ANGLICISM_SVGS.tablet, accept: ['tablet'] },
    { en: 'computer', de: 'Rechner mit Bildschirm', icon: '🖥️', accept: ['computer'] },
    { en: 'T-shirt', de: 'kurzärmeliges Oberteil', icon: '👕', accept: ['t-shirt', 'tshirt'] },
    { en: 'pullover', de: 'warmer Strick-Oberteil', icon: ANGLICISM_SVGS.pullover, accept: ['pullover'] },
    { en: 'inline-skates', alt: 'inliner', de: 'Rollschuhe mit Rollen in einer Reihe (auch: inliner)', icon: ANGLICISM_SVGS.inlineskates, accept: ['inline-skates', 'inline skates', 'inliner', 'inliners'] },
    { en: 'mountain bike', de: 'Gelände-Fahrrad', icon: '🚵', accept: ['mountain bike', 'mountainbike'] },
    { en: 'yoga', de: 'Entspannungs- und Dehnübungen', icon: '🧘', accept: ['yoga'] },
    { en: 'ketchup', de: 'rote Tomatensoße', icon: ANGLICISM_SVGS.ketchup, accept: ['ketchup'] },
    { en: 'toaster', de: 'Gerät zum Brotrösten', icon: ANGLICISM_SVGS.toaster, accept: ['toaster'] },
    { en: 'poster', de: 'großes Wandbild', icon: ANGLICISM_SVGS.poster, accept: ['poster'] },
    // Suchsel „Can you find all English/German words?“ – gleiche Wörter in beiden Sprachen
    { en: 'internet', de: 'weltweites Computer-Netz', icon: '🌐', accept: ['internet'], same: true },
    { en: 'park', de: 'Grünanlage mit Bäumen und Wiesen', icon: ANGLICISM_SVGS.park, accept: ['park'], same: true },
    { en: 'test', de: 'Klassenarbeit / Prüfung', icon: ANGLICISM_SVGS.test, accept: ['test'], same: true },
    { en: 'film', de: 'bewegte Bilder im Kino', icon: '🎬', accept: ['film'], same: true },
    { en: 'clown', de: 'lustiger Spaßmacher im Zirkus', icon: '🤡', accept: ['clown'], same: true },
    { en: 'cowboy', de: 'Reiter mit Hut im Wilden Westen', icon: '🤠', accept: ['cowboy'], same: true },
    { en: 'tennis', de: 'Sport mit Schläger und gelbem Ball', icon: '🎾', accept: ['tennis'], same: true },
    { en: 'party', de: 'Feier mit Freunden', icon: '🥳', accept: ['party'], same: true },
    { en: 'winter', de: 'kalte Jahreszeit mit Schnee', icon: '⛄', accept: ['winter'], same: true },
    { en: 'ball', de: 'rundes Spielzeug zum Kicken', icon: '⚽', accept: ['ball'], same: true },
    { en: 'shampoo', de: 'Seife zum Haarewaschen', icon: ANGLICISM_SVGS.shampoo, accept: ['shampoo'], same: true }
  ];

  const PENCIL_CASE = [
    { en: 'ruler', de: 'Lineal', svgKey: 'ruler', accept: ['ruler'] },
    { en: 'rubber', de: 'Radiergummi', svgKey: 'rubber', accept: ['rubber'] },
    { en: 'pencil', de: 'Bleistift', svgKey: 'pencil', accept: ['pencil'] },
    { en: 'pencil sharpener', alt: 'sharpener', de: 'Anspitzer', svgKey: 'sharpener', accept: ['pencil sharpener', 'sharpener'] },
    { en: 'glue stick', alt: 'glue', de: 'Klebestift', svgKey: 'glue', accept: ['glue stick', 'gluestick', 'glue'] },
    { en: 'felt tip', de: 'Filzstift', svgKey: 'felttip', accept: ['felt tip', 'felttip', 'felt-tip'] },
    { en: 'coloured pencil', alt: 'colours', de: 'Buntstift', altDe: 'Buntstifte', svgKey: 'coloured_pencil', accept: ['coloured pencil', 'colored pencil', 'colours', 'colors', 'coloured pencils'] },
    { en: 'scissors', de: 'Schere', svgKey: 'scissors', accept: ['scissors'] },
    { en: 'pen', de: 'Füller', svgKey: 'pen', accept: ['pen'] }
  ];

  const SCHOOL_BAG = [
    { en: 'school bag', de: 'Schulranzen', svgKey: 'schoolbag', accept: ['school bag', 'schoolbag'] },
    { en: 'lunch box', de: 'Brotdose', svgKey: 'lunchbox', accept: ['lunch box', 'lunchbox'] },
    { en: 'book', de: 'Buch', svgKey: 'book', accept: ['book'] },
    { en: 'exercise book', de: 'Schulheft', svgKey: 'exercisebook', accept: ['exercise book', 'exercisebook'] },
    { en: 'pencil case', de: 'Federmäppchen', svgKey: 'pencilcase', accept: ['pencil case', 'pencilcase'] },
    { en: 'folder', de: 'Schnellhefter / Mappe', svgKey: 'folder', accept: ['folder'] },
    { en: 'water bottle', de: 'Trinkflasche', svgKey: 'waterbottle', accept: ['water bottle', 'waterbottle'] },
    { en: 'sticky tape', de: 'Klebeband', svgKey: 'stickytape', accept: ['sticky tape', 'stickytape'] }
  ];

  function schoolSvg(key, size) {
    const px = size || 84;
    const style = size ? 'display:inline-block;vertical-align:middle;' : 'display:block;margin:0 auto;';
    const wrap = (inner) =>
      `<svg viewBox="0 0 80 80" width="${px}" height="${px}" style="${style}" aria-hidden="true">${inner}</svg>`;
    switch (key) {
      case 'ruler':
        return wrap(
          '<rect x="6" y="25" width="68" height="30" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>' +
          '<path d="M14 25v11 M21 25v6 M28 25v11 M35 25v6 M42 25v11 M49 25v6 M56 25v11 M63 25v6 M68 25v11" stroke="#854d0e" stroke-width="2" stroke-linecap="round"/>' +
          '<text x="14" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#854d0e" font-family="sans-serif">0</text>' +
          '<text x="28" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#854d0e" font-family="sans-serif">1</text>' +
          '<text x="42" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#854d0e" font-family="sans-serif">2</text>' +
          '<text x="56" y="48" text-anchor="middle" font-size="9" font-weight="800" fill="#854d0e" font-family="sans-serif">3</text>'
        );
      case 'rubber':
        return wrap(
          '<g transform="rotate(-18 40 40)">' +
          '<rect x="12" y="25" width="34" height="30" rx="4" fill="#fca5a5" stroke="#b91c1c" stroke-width="2.5"/>' +
          '<rect x="44" y="25" width="24" height="30" rx="4" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2.5"/>' +
          '<line x1="44" y1="25" x2="44" y2="55" stroke="#334155" stroke-width="2.5"/>' +
          '</g>'
        );
      case 'pencil':
        return wrap(
          '<g transform="rotate(-32 40 40)">' +
          '<rect x="14" y="32" width="42" height="16" rx="2" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>' +
          '<line x1="14" y1="37" x2="56" y2="37" stroke="#ca8a04" stroke-width="1.5"/>' +
          '<line x1="14" y1="43" x2="56" y2="43" stroke="#ca8a04" stroke-width="1.5"/>' +
          '<polygon points="56,32 70,40 56,48" fill="#fde68a" stroke="#854d0e" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<polygon points="65,37 70,40 65,43" fill="#1e293b"/>' +
          '<rect x="10" y="32" width="7" height="16" rx="2" fill="#f472b6" stroke="#9d174d" stroke-width="2"/>' +
          '<rect x="17" y="32" width="5" height="16" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>' +
          '</g>'
        );
      case 'sharpener':
        // Deutlicher Keil-Anspitzer + langer schräger Bleistift mit rosa Radierer, der im Loch steckt + Holzspan
        return wrap(
          '<g transform="rotate(-14 40 40)">' +
          '<path d="M18 16 C12 8 24 4 30 12 C25 14 24 18 26 22 Z" fill="#fde68a" stroke="#b45309" stroke-width="1.8"/>' +
          '<rect x="44" y="34" width="26" height="12" rx="1.5" fill="#facc15" stroke="#854d0e" stroke-width="2"/>' +
          '<rect x="66" y="34" width="4" height="12" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>' +
          '<rect x="70" y="34" width="6" height="12" rx="2" fill="#f472b6" stroke="#9d174d" stroke-width="1.8"/>' +
          '<path d="M10 24 L46 18 C50 18 52 21 52 25 L52 55 C52 59 50 62 46 62 L10 56 C7 55 5 52 5 49 L5 31 C5 27 7 25 10 24 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<polygon points="15,26 39,23 39,57 15,54" fill="#e2e8f0" stroke="#475569" stroke-width="1.8"/>' +
          '<line x1="20" y1="26" x2="20" y2="54" stroke="#0f172a" stroke-width="2.4"/>' +
          '<circle cx="30" cy="40" r="4" fill="#94a3b8" stroke="#334155" stroke-width="1.8"/>' +
          '<line x1="27.5" y1="40" x2="32.5" y2="40" stroke="#334155" stroke-width="1.6"/>' +
          '<ellipse cx="46" cy="40" rx="4" ry="7" fill="#0f172a"/>' +
          '</g>'
        );
      case 'glue':
        // Klassischer offener Klebestift (wie Pritt/UHU) mit abgerundeter weißer Klebemasse, Rillen-Drehrad & schräger Kappe daneben
        return wrap(
          '<path d="M21 26 L21 15 C21 11 24 9 29 9 C34 9 37 11 37 15 L37 26 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>' +
          '<line x1="25" y1="13" x2="25" y2="23" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>' +
          '<rect x="16" y="25" width="26" height="39" rx="3" fill="#facc15" stroke="#a16207" stroke-width="2.4"/>' +
          '<rect x="16" y="34" width="26" height="14" fill="#ef4444"/>' +
          '<circle cx="29" cy="41" r="4" fill="#fef08a"/>' +
          '<rect x="15" y="61" width="28" height="10" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>' +
          '<path d="M20 62v8 M25 62v8 M30 62v8 M35 62v8 M40 62v8" stroke="#fca5a5" stroke-width="1.4"/>' +
          '<g transform="rotate(14 60 58)">' +
          '<rect x="50" y="42" width="20" height="28" rx="5" fill="#ef4444" stroke="#991b1b" stroke-width="2.4"/>' +
          '<ellipse cx="60" cy="44" rx="8" ry="2.8" fill="#7f1d1d"/>' +
          '</g>'
        );
      case 'felttip':
        // EIN dicker Filzstift mit abgenommener Kappe daneben & breiter gemalter Farblinie (klar getrennt von 3 Holz-Buntstiften!)
        return wrap(
          '<path d="M10 66 Q24 56 38 66 T68 62" fill="none" stroke="#a855f7" stroke-width="5.5" stroke-linecap="round"/>' +
          '<g transform="rotate(-32 34 36)">' +
          '<rect x="8" y="26" width="38" height="16" rx="4" fill="#ffffff" stroke="#6b21a8" stroke-width="2.4"/>' +
          '<rect x="14" y="29" width="26" height="10" rx="2" fill="#a855f7"/>' +
          '<rect x="46" y="29" width="9" height="10" rx="1.5" fill="#e9d5ff" stroke="#6b21a8" stroke-width="2"/>' +
          '<path d="M55 30 L66 32 C69 33 69 35 66 36 L55 38 Z" fill="#a855f7" stroke="#6b21a8" stroke-width="1.8"/>' +
          '</g>' +
          '<g transform="rotate(18 65 26)">' +
          '<rect x="57" y="14" width="14" height="22" rx="4" fill="#a855f7" stroke="#6b21a8" stroke-width="2.2"/>' +
          '<rect x="69" y="17" width="3.5" height="12" rx="1.5" fill="#6b21a8"/>' +
          '</g>'
        );
      case 'coloured_pencil':
        return wrap(
          '<g transform="translate(-14,0)">' +
          '<rect x="26" y="26" width="10" height="42" rx="1.5" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>' +
          '<polygon points="26,26 31,12 36,26" fill="#fde68a" stroke="#991b1b" stroke-width="2" stroke-linejoin="round"/>' +
          '<polygon points="29,17 31,12 33,17" fill="#ef4444"/>' +
          '</g>' +
          '<g transform="translate(0,-3)">' +
          '<rect x="35" y="26" width="10" height="42" rx="1.5" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>' +
          '<polygon points="35,26 40,12 45,26" fill="#fde68a" stroke="#1d4ed8" stroke-width="2" stroke-linejoin="round"/>' +
          '<polygon points="38,17 40,12 42,17" fill="#3b82f6"/>' +
          '</g>' +
          '<g transform="translate(14,0)">' +
          '<rect x="44" y="26" width="10" height="42" rx="1.5" fill="#22c55e" stroke="#15803d" stroke-width="2"/>' +
          '<polygon points="44,26 49,12 54,26" fill="#fde68a" stroke="#15803d" stroke-width="2" stroke-linejoin="round"/>' +
          '<polygon points="47,17 49,12 51,17" fill="#22c55e"/>' +
          '</g>'
        );
      case 'scissors':
        return wrap(
          '<line x1="28" y1="50" x2="62" y2="18" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>' +
          '<line x1="28" y1="30" x2="62" y2="62" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="44" cy="40" r="3.5" fill="#334155"/>' +
          '<circle cx="22" cy="26" r="10" fill="none" stroke="#ef4444" stroke-width="4.5"/>' +
          '<circle cx="22" cy="54" r="10" fill="none" stroke="#ef4444" stroke-width="4.5"/>'
        );
      case 'pen':
        // Echter Füller mit silberner Schreibfeder (Spalt + Loch) und Tintenklecks
        return wrap(
          '<path d="M62 62 C62 62 56 68 56 71 A6 6 0 0 0 68 71 C68 68 62 62 62 62 Z" fill="#2563eb" opacity="0.85"/>' +
          '<g transform="rotate(-35 38 38)">' +
          '<rect x="8" y="32" width="38" height="14" rx="6" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="2.5"/>' +
          '<rect x="44" y="34" width="8" height="10" fill="#facc15" stroke="#854d0e" stroke-width="1.5"/>' +
          '<path d="M52 34 L63 32 L72 39 L63 46 L52 44 Z" fill="#e2e8f0" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>' +
          '<line x1="62" y1="39" x2="72" y2="39" stroke="#1e293b" stroke-width="1.8"/>' +
          '<circle cx="61" cy="39" r="2" fill="#1e293b"/>' +
          '<line x1="16" y1="29" x2="34" y2="29" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>' +
          '</g>'
        );
      case 'schoolbag':
        // Klassischer Schulranzen mit Tragegriff, Schultergurten & Reflektorstreifen
        return wrap(
          '<path d="M18 26 C10 34 10 56 18 62 M62 26 C70 34 70 56 62 62" fill="none" stroke="#991b1b" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M31 20 C31 10, 49 10, 49 20" fill="none" stroke="#991b1b" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="17" y="19" width="46" height="50" rx="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>' +
          '<path d="M17 34 Q40 46 63 34 L63 23 C63 20 60 19 57 19 L23 19 C20 19 17 20 17 23 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2.5"/>' +
          '<rect x="25" y="48" width="30" height="15" rx="4" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>' +
          '<rect x="25" y="54" width="30" height="4" fill="#fef08a"/>' +
          '<rect x="35" y="36" width="10" height="10" rx="2.5" fill="#fde047" stroke="#854d0e" stroke-width="2"/>'
        );
      case 'lunchbox':
        // Deutliche geöffnete Brotdose mit Verschluss-Clip, belegtem Toastbrot (Käse+Salat) & rotem Apfel mit Blatt
        return wrap(
          '<rect x="12" y="10" width="56" height="22" rx="7" fill="#fdba74" stroke="#c2410c" stroke-width="2.4"/>' +
          '<rect x="32" y="10" width="16" height="6" rx="2" fill="#ffffff" stroke="#c2410c" stroke-width="1.8"/>' +
          '<rect x="10" y="32" width="60" height="36" rx="8" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/>' +
          '<rect x="15" y="36" width="50" height="25" rx="5" fill="#fff7ed"/>' +
          '<rect x="19" y="42" width="22" height="16" rx="4" fill="#fde68a" stroke="#92400e" stroke-width="2"/>' +
          '<path d="M19 48 Q24 45 30 48 T41 48" fill="none" stroke="#22c55e" stroke-width="3"/>' +
          '<line x1="20" y1="52" x2="40" y2="52" stroke="#facc15" stroke-width="2.8"/>' +
          '<circle cx="53" cy="51" r="8.5" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>' +
          '<path d="M53 42 L53 38" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/>' +
          '<ellipse cx="57" cy="40" rx="4" ry="2.2" transform="rotate(-25 57 40)" fill="#22c55e"/>' +
          '<rect x="33" y="64" width="14" height="6" rx="2" fill="#ffffff" stroke="#c2410c" stroke-width="1.8"/>'
        );
      case 'book':
        // Leicht geöffnetes Buch mit sichtbaren weißen Seiten & rotem Lesezeichen
        return wrap(
          '<rect x="16" y="12" width="46" height="54" rx="4" fill="#2563eb" stroke="#1e3a8a" stroke-width="2.5"/>' +
          '<rect x="16" y="12" width="9" height="54" rx="2" fill="#1e3a8a"/>' +
          '<path d="M22 60 L62 60 L62 66 L22 66 C18 66 16 64 16 62 C16 60 18 60 22 60 Z" fill="#f8fafc" stroke="#1e3a8a" stroke-width="2"/>' +
          '<line x1="24" y1="63" x2="58" y2="63" stroke="#94a3b8" stroke-width="1.5"/>' +
          '<polygon points="48,65 55,65 55,75 51.5,71 48,75" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>' +
          '<rect x="31" y="23" width="24" height="16" rx="2" fill="#dbeafe" stroke="#1e3a8a" stroke-width="1.5"/>' +
          '<line x1="35" y1="29" x2="51" y2="29" stroke="#1e3a8a" stroke-width="2"/>' +
          '<line x1="35" y1="34" x2="47" y2="34" stroke="#60a5fa" stroke-width="2"/>'
        );
      case 'exercisebook':
        // Aufgeschlagenes liniertes Schulheft mit rotem Rand
        return wrap(
          '<rect x="8" y="16" width="32" height="50" rx="3" fill="#ffffff" stroke="#ca8a04" stroke-width="2.5"/>' +
          '<rect x="40" y="16" width="32" height="50" rx="3" fill="#ffffff" stroke="#ca8a04" stroke-width="2.5"/>' +
          '<line x1="15" y1="18" x2="15" y2="64" stroke="#fca5a5" stroke-width="1.5"/>' +
          '<line x1="65" y1="18" x2="65" y2="64" stroke="#fca5a5" stroke-width="1.5"/>' +
          '<path d="M12 26h24 M12 34h24 M12 42h24 M12 50h24 M12 58h24 M44 26h24 M44 34h24 M44 42h24 M44 50h24 M44 58h24" stroke="#93c5fd" stroke-width="1.8"/>' +
          '<line x1="40" y1="16" x2="40" y2="66" stroke="#a16207" stroke-width="2.5"/>'
        );
      case 'pencilcase':
        // Offenes Federmäppchen mit herausschauendem Bleistift & Lineal
        return wrap(
          '<g transform="rotate(-14 30 28)">' +
          '<rect x="20" y="14" width="12" height="32" rx="1.5" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>' +
          '<path d="M20 20h4 M20 26h4 M20 32h4" stroke="#854d0e" stroke-width="1.5"/>' +
          '</g>' +
          '<g transform="rotate(14 52 28)">' +
          '<rect x="46" y="18" width="9" height="28" fill="#facc15" stroke="#854d0e" stroke-width="2"/>' +
          '<polygon points="46,18 50.5,8 55,18" fill="#fde68a" stroke="#854d0e" stroke-width="2" stroke-linejoin="round"/>' +
          '<polygon points="49,12 50.5,8 52,12" fill="#1e293b"/>' +
          '</g>' +
          '<rect x="10" y="34" width="60" height="32" rx="10" fill="#ec4899" stroke="#9d174d" stroke-width="2.5"/>' +
          '<line x1="12" y1="42" x2="68" y2="42" stroke="#fdf2f8" stroke-width="2.5" stroke-dasharray="4 3"/>' +
          '<circle cx="62" cy="42" r="4.5" fill="#fde047" stroke="#9d174d" stroke-width="2"/>'
        );
      case 'folder':
        // Klassische grüne Mappe / Schnellhefter mit Reiter-Lasche oben links & weißen Arbeitsblättern darin (klar getrennt von book!)
        return wrap(
          '<path d="M10 22 C10 18 13 16 17 16 L32 16 L38 23 L66 23 C69 23 71 25 71 28 L71 62 C71 65 69 67 66 67 L15 67 C12 67 10 65 10 62 Z" fill="#16a34a" stroke="#14532d" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<rect x="18" y="20" width="44" height="34" rx="2" fill="#ffffff" stroke="#94a3b8" stroke-width="1.8"/>' +
          '<line x1="24" y1="27" x2="54" y2="27" stroke="#cbd5e1" stroke-width="2"/>' +
          '<line x1="24" y1="33" x2="48" y2="33" stroke="#cbd5e1" stroke-width="2"/>' +
          '<path d="M10 34 L71 34 L67 63 C66.5 65.5 64.5 67 62 67 L15 67 C12.5 67 10.5 65.5 10 63 Z" fill="#4ade80" stroke="#14532d" stroke-width="2.4" stroke-linejoin="round"/>' +
          '<rect x="26" y="45" width="28" height="10" rx="2" fill="#ffffff" stroke="#14532d" stroke-width="1.6"/>'
        );
      case 'waterbottle':
        // Trinkflasche mit Trinkaufsatz & Wassertropfen-Symbol
        return wrap(
          '<rect x="35" y="7" width="10" height="8" rx="2" fill="#0f172a"/>' +
          '<rect x="29" y="15" width="22" height="8" rx="3" fill="#0284c7" stroke="#0369a1" stroke-width="2"/>' +
          '<rect x="23" y="23" width="34" height="49" rx="10" fill="#bae6fd" stroke="#0369a1" stroke-width="2.5"/>' +
          '<path d="M25 44 Q40 39 55 44 L55 62 Q55 70 47 70 L33 70 Q25 70 25 62 Z" fill="#38bdf8"/>' +
          '<path d="M40 33 C40 33 34 40 34 44 A6 6 0 0 0 46 44 C46 40 40 33 40 33 Z" fill="#ffffff" stroke="#0284c7" stroke-width="1.5"/>'
        );
      case 'stickytape':
        // Klebebandrolle mit ausgezogenem durchsichtigem Klebestreifen & gezackter Abrisskante
        return wrap(
          '<circle cx="32" cy="44" r="22" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>' +
          '<circle cx="32" cy="44" r="10" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>' +
          '<path d="M32 22 L70 22 L67 26 L70 30 L67 34 L48 34" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<line x1="40" y1="27" x2="62" y2="27" stroke="#ffffff" stroke-width="2" opacity="0.8"/>'
        );
      default:
        return '';
    }
  }

  const SCHOOL_RIDDLES = [
    { clue: 'You can write with it. (Made of wood)', ans: 'pencil', de: 'Damit kannst du schreiben (Bleistift).', accept: ['pencil'] },
    { clue: 'A bag that you carry on your back.', ans: 'school bag', de: 'Eine Tasche, die du auf dem Rücken trägst.', accept: ['school bag', 'schoolbag'] },
    { clue: "It's sticky. You can join things together with it.", ans: 'glue stick', de: 'Es klebt. Damit kannst du Dinge zusammenkleben.', accept: ['glue stick', 'gluestick', 'glue'] },
    { clue: 'You can use it for drawing straight lines.', ans: 'ruler', de: 'Damit kannst du gerade Linien zeichnen.', accept: ['ruler'] },
    { clue: 'You can cut paper with them.', ans: 'scissors', de: 'Damit kannst du Papier schneiden.', accept: ['scissors'] },
    { clue: 'You can rub out a mistake with it.', ans: 'rubber', de: 'Damit kannst du einen Fehler wegradieren.', accept: ['rubber'] },
    { clue: 'You use it when your pencil is blunt.', ans: 'pencil sharpener', de: 'Damit spitzt du deinen Bleistift an.', accept: ['pencil sharpener', 'sharpener'] },
    { clue: 'You put your pencils, ruler and rubber inside it.', ans: 'pencil case', de: 'Dort bewahrst du Stifte, Lineal und Radiergummi auf.', accept: ['pencil case', 'pencilcase'] },
    { clue: 'You carry your sandwich and apple in it.', ans: 'lunch box', de: 'Darin nimmst du dein Pausenbrot mit.', accept: ['lunch box', 'lunchbox'] },
    { clue: 'You drink water from it at school.', ans: 'water bottle', de: 'Daraus trinkst du Wasser in der Schule.', accept: ['water bottle', 'waterbottle'] },
    { clue: 'You put your worksheets neatly inside it.', ans: 'folder', de: 'Darin heftest du deine Arbeitsblätter ab.', accept: ['folder'] },
    { clue: 'You read stories or learn from it.', ans: 'book', de: 'Darin liest du Geschichten oder lernst.', accept: ['book'] }
  ];

  const SCRAMBLED_SCHOOL = [
    { scr: 'bkoo', ans: 'book', de: 'Buch', accept: ['book'] },
    { scr: 'pneicl', ans: 'pencil', de: 'Bleistift', accept: ['pencil'] },
    { scr: 'schaogblo', ans: 'school bag', de: 'Schulranzen', accept: ['school bag', 'schoolbag'] },
    { scr: 'rleur', ans: 'ruler', de: 'Lineal', accept: ['ruler'] },
    { scr: 'rbubre', ans: 'rubber', de: 'Radiergummi', accept: ['rubber'] },
    { scr: 'shreeanrp', ans: 'sharpener', de: 'Anspitzer', accept: ['sharpener', 'pencil sharpener'] },
    { scr: 'sissrsco', ans: 'scissors', de: 'Schere', accept: ['scissors'] },
    { scr: 'pnclaisece', ans: 'pencil case', de: 'Federmäppchen', accept: ['pencil case', 'pencilcase'] },
    { scr: 'gule', ans: 'glue', de: 'Kleber', accept: ['glue', 'glue stick'] },
    { scr: 'fodler', ans: 'folder', de: 'Mappe / Schnellhefter', accept: ['folder'] },
    { scr: 'enp', ans: 'pen', de: 'Füller / Stift', accept: ['pen'] },
    { scr: 'lncuh bxo', ans: 'lunch box', de: 'Brotdose', accept: ['lunch box', 'lunchbox'] }
  ];

  const READ_SCENES = [
    {
      text: 'There is a brown ruler and two yellow pencils in the red school bag.',
      q: 'What colour is the school bag?',
      options: ['red', 'brown', 'yellow', 'blue'],
      ans: 'red',
      hint: 'Lies den Satz genau: „… in the red school bag.“'
    },
    {
      text: 'There is a brown ruler and two yellow pencils in the red school bag.',
      q: 'How many yellow pencils are in the school bag?',
      options: ['two', 'three', 'four', 'one'],
      ans: 'two',
      hint: 'Suche die Zahl vor „yellow pencils“.'
    },
    {
      text: 'The scissors are green. One book is red, one book is yellow. The school bag is purple.',
      q: 'What colour are the scissors?',
      options: ['green', 'red', 'yellow', 'purple'],
      ans: 'green',
      hint: 'Lies den ersten Satz: „The scissors are …“'
    },
    {
      text: 'The scissors are green. One book is red, one book is yellow. The school bag is purple.',
      q: 'What colour is the school bag?',
      options: ['purple', 'green', 'red', 'yellow'],
      ans: 'purple',
      hint: 'Lies den letzten Satz: „The school bag is …“'
    },
    {
      text: 'In the blue pencil case, there is a black pencil sharpener and a white rubber. The felt tips are purple, yellow and green.',
      q: 'What colour are the felt tips?',
      options: ['purple, yellow and green', 'black and white', 'blue and black', 'red, yellow and blue'],
      ans: 'purple, yellow and green',
      hint: 'Lies den letzten Satz: „The felt tips are …“'
    },
    {
      text: 'In the blue pencil case, there is a black pencil sharpener and a white rubber. The felt tips are purple, yellow and green.',
      q: 'What colour is the pencil case?',
      options: ['blue', 'black', 'white', 'purple'],
      ans: 'blue',
      hint: 'Welche Farbe steht direkt vor „pencil case“?'
    },
    {
      text: 'In the blue pencil case, there is a black pencil sharpener and a white rubber.',
      q: 'What colour is the rubber?',
      options: ['white', 'black', 'blue', 'grey'],
      ans: 'white',
      hint: 'Suche das Wort „rubber“ am Ende des Satzes.'
    },
    {
      text: 'In the blue pencil case, there is a black pencil sharpener and a white rubber.',
      q: 'What colour is the pencil sharpener?',
      options: ['black', 'white', 'blue', 'brown'],
      ans: 'black',
      hint: 'Welche Farbe steht direkt vor „pencil sharpener“?'
    },
    {
      text: 'There is a pink ruler in the yellow pencil case. The scissors are red. The pencils are blue and orange.',
      q: 'What colour is the ruler?',
      options: ['pink', 'yellow', 'red', 'orange'],
      ans: 'pink',
      hint: 'Lies den ersten Satz: „There is a … ruler“.'
    },
    {
      text: 'There is a pink ruler in the yellow pencil case. The scissors are red. The pencils are blue and orange.',
      q: 'What colour is the pencil case?',
      options: ['yellow', 'pink', 'blue', 'red'],
      ans: 'yellow',
      hint: 'Suche „pencil case“ im ersten Satz.'
    },
    {
      text: 'In the blue school bag, there are orange scissors and red, yellow, blue and green pencils.',
      q: 'What colour are the scissors?',
      options: ['orange', 'blue', 'green', 'red'],
      ans: 'orange',
      hint: 'Welche Farbe steht direkt vor „scissors“?'
    },
    {
      text: 'There are nine scissors, eight pencil cases, ten books and eleven glue sticks.',
      q: 'How many glue sticks are there?',
      options: ['eleven', 'nine', 'ten', 'eight'],
      ans: 'eleven',
      hint: 'Suche das Zahlwort direkt vor „glue sticks“.'
    },
    {
      text: 'There are nine scissors, eight pencil cases, ten books and eleven glue sticks.',
      q: 'How many scissors are there?',
      options: ['nine', 'eight', 'ten', 'eleven'],
      ans: 'nine',
      hint: 'Suche das Zahlwort direkt vor „scissors“.'
    },
    {
      text: 'The school bag is red. The water bottle is green. The folder is orange. The lunch box is purple.',
      q: 'What is green?',
      options: ['water bottle', 'school bag', 'folder', 'lunch box'],
      ans: 'water bottle',
      hint: 'Suche den Satz mit „is green“.'
    },
    {
      text: 'The school bag is red. The water bottle is green. The folder is orange. The lunch box is purple.',
      q: 'What is orange?',
      options: ['folder', 'lunch box', 'water bottle', 'school bag'],
      ans: 'folder',
      hint: 'Suche den Satz mit „is orange“.'
    }
  ];

  /* ---------- Helfer für Visuals ---------- */

  function audioButtonHtml(text, label) {
    const safe = String(text).replace(/"/g, '&quot;');
    return `<button type="button" class="audio-play-btn" data-speech="${safe}" data-lang="en-GB" data-rate="0.60">🔊 ${label || 'Anhören'}</button>`;
  }

  function swatchHtml(hex, border) {
    const b = border ? `border:2.5px solid ${border};` : 'border:2px solid rgba(0,0,0,0.12);';
    return `<span style="display:inline-block;width:44px;height:44px;border-radius:50%;background:${hex};${b}vertical-align:middle;box-shadow:0 2px 6px rgba(0,0,0,0.12);"></span>`;
  }

  function firstLetterMask(word) {
    return word
      .split(' ')
      .map((part) => part[0] + ' _'.repeat(Math.max(1, part.length - 1)))
      .join('   ');
  }

  /* ---------- Generatoren Unit 1 ---------- */

  function genColours(forceTricky, subFilter) {
    const isEasy = currentDifficulty === 'easy';
    const mode =
      subFilter === 'choice'
        ? pick(['swatch_mc', 'mix_mc', 'de_to_en'])
        : subFilter === 'write'
          ? pick(['write_colour', 'write_colour', 'mix_write'])
          : isEasy
            ? pick(['swatch_mc', 'mix_mc', 'de_to_en'])
            : forceTricky
              ? pick(['mix_write', 'write_colour', 'mix_mc'])
              : pick(['swatch_mc', 'mix_mc', 'write_colour', 'de_to_en']);

    if (mode === 'mix_mc' || mode === 'mix_write') {
      const m = pick(COLOUR_MIXES);
      const visual = `
        <div style="display:flex;align-items:center;justify-content:center;gap:0.65rem;flex-wrap:wrap;margin:0.4rem 0;">
          ${swatchHtml(m.aHex, m.a === 'white' ? '#94a3b8' : '')}
          <strong style="font-size:1.05rem;">${m.a}</strong>
          <span style="font-weight:900;font-size:1.2rem;">+</span>
          ${swatchHtml(m.bHex, m.b === 'white' ? '#94a3b8' : '')}
          <strong style="font-size:1.05rem;">${m.b}</strong>
          <span style="font-weight:900;font-size:1.2rem;">→</span>
          <span class="book-chip">?</span>
        </div>`;
      if (mode === 'mix_write') {
        return {
          topicId: 'en1_colours',
          tag: 'Mixing colours',
          prompt: 'Mixing colours! – Schreibe die gemischte Farbe auf Englisch.',
          hint: `${m.a} + ${m.b} ergibt auf Deutsch „${m.de}“. Anfangsbuchstabe: ${m.res[0]}…`,
          visualHtml: visual,
          type: 'text_input',
          placeholder: `${m.res[0]}…`,
          expected: m.res,
          accept: m.accept,
          caseSensitive: false,
          explain: `${m.a} and ${m.b} make ${m.res} (${m.de}).`
        };
      }
      const distractors = shuffle(COLOURS.filter((c) => c.en !== m.res && c.en !== m.a && c.en !== m.b)).slice(0, 3).map((c) => c.en);
      return {
        topicId: 'en1_colours',
        tag: 'Mixing colours',
        prompt: 'Mixing colours! – Welche Farbe entsteht?',
        hint: `Wenn du ${m.a} und ${m.b} mischst, entsteht „${m.de}“.`,
        visualHtml: visual,
        type: 'multiple_choice',
        options: shuffle([m.res, ...distractors]),
        expected: m.res,
        explain: `${m.a} and ${m.b} → ${m.res} (${m.de}).`
      };
    }

    const item = pick(COLOURS);
    if (mode === 'write_colour') {
      return {
        topicId: 'en1_colours',
        tag: 'Write the colour',
        prompt: 'Look and write the colour. – Schreibe die Farbe auf Englisch.',
        hint: `Deutsch: ${item.de} · Hilfe: ${firstLetterMask(item.en)}`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;margin:0.45rem 0;">${swatchHtml(item.hex, item.border)}</div>`,
        type: 'text_input',
        placeholder: `${item.en[0]}…`,
        expected: item.en,
        accept: item.accept,
        caseSensitive: false,
        explain: `${item.de} heißt auf Englisch „${item.en}“.`
      };
    }

    const distractors = shuffle(COLOURS.filter((c) => c.en !== item.en)).slice(0, 3).map((c) => c.en);
    return {
      topicId: 'en1_colours',
      tag: mode === 'de_to_en' ? 'Colours (DE → EN)' : 'Colours (Farbe → EN)',
      prompt: mode === 'de_to_en'
        ? `What colour is „${item.de}“ in English?`
        : 'Look at the colour. – Welche Farbe ist das auf Englisch?',
      hint: `Überlege: Wie heißt „${item.de}“ auf Englisch? Anfangsbuchstabe: ${item.en[0]}…`,
      visualHtml: `<div style="display:flex;align-items:center;justify-content:center;margin:0.45rem 0;">${swatchHtml(item.hex, item.border)}</div>`,
      type: 'multiple_choice',
      options: shuffle([item.en, ...distractors]),
      expected: item.en,
      explain: `${item.en} = ${item.de}.`
    };
  }

  function filterNumbersByRange(list, numRange) {
    if (numRange === '1-10') return list.filter((x) => x.n >= 1 && x.n <= 10);
    if (numRange === '10-20') return list.filter((x) => x.n >= 10 && x.n <= 20);
    return list;
  }

  function genNumbers(forceTricky, subFilter, numRange) {
    const isEasy = currentDifficulty === 'easy';
    const basePool = filterNumbersByRange(NUMBERS, numRange);
    const trickyPool = basePool.filter((x) => TRICKY_NUMBERS.includes(x.n));
    const pool = forceTricky && trickyPool.length > 0 ? trickyPool : basePool;
    const item = pick(pool);
    const mode =
      subFilter === 'choice'
        ? pick(['word_to_digit', 'digit_to_word_mc'])
        : subFilter === 'write'
          ? pick(['digit_to_word_write', 'digit_to_word_write', 'word_to_digit_input'])
          : isEasy
            ? pick(['word_to_digit', 'digit_to_word_mc'])
            : forceTricky
              ? pick(['digit_to_word_write', 'word_to_digit_input'])
              : pick(['word_to_digit_input', 'digit_to_word_mc', 'digit_to_word_write']);

    const rangeLabel = numRange === '1-10' ? '1 bis 10' : numRange === '10-20' ? '10 bis 20' : '0 bis 20';

    if (mode === 'word_to_digit_input') {
      return {
        topicId: 'en1_numbers',
        tag: 'Read and write the number',
        prompt: 'Read and write the number. – Schreibe die passende Ziffer.',
        hint: `Höre dir „${item.en}“ an und tippe die Zahl von ${rangeLabel} ein.`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;"><span class="book-chip" style="font-size:1.35rem;">${item.en}</span> ${audioButtonHtml(item.en, 'Anhören')}</div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        numRange: numRange || 'all',
        type: 'single_number',
        expected: item.n,
        explain: `${item.en} = ${item.n}.`
      };
    }

    if (mode === 'word_to_digit') {
      const dist = shuffle(basePool.filter((x) => x.n !== item.n)).slice(0, 3).map((x) => String(x.n));
      return {
        topicId: 'en1_numbers',
        tag: 'Match the number',
        prompt: 'Read and match. – Welche Zahl passt zum englischen Wort?',
        hint: `Lies oder höre dir „${item.en}“ genau an.`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;"><span class="book-chip" style="font-size:1.35rem;">${item.en}</span> ${audioButtonHtml(item.en, 'Anhören')}</div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        type: 'multiple_choice',
        options: shuffle([String(item.n), ...dist]),
        expected: String(item.n),
        explain: `${item.en} = ${item.n}.`
      };
    }

    if (mode === 'digit_to_word_write') {
      return {
        topicId: 'en1_numbers',
        tag: 'Write the number word',
        prompt: 'Write the English word! – Schreibe das Zahlwort auf Englisch.',
        hint: `Hilfe für ${item.n}: ${firstLetterMask(item.en)}`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;margin:0.4rem 0;"><span class="book-chip num" style="font-size:1.6rem;">${item.n}</span></div>`,
        type: 'text_input',
        placeholder: `${item.en[0]}…`,
        expected: item.en,
        accept: [item.en],
        caseSensitive: false,
        explain: `${item.n} heißt auf Englisch „${item.en}“.`
      };
    }

    const dist = shuffle(basePool.filter((x) => x.n !== item.n)).slice(0, 3).map((x) => x.en);
    return {
      topicId: 'en1_numbers',
      tag: 'Match the number word',
      prompt: 'Choose the right word! – Wie heißt diese Zahl auf Englisch?',
      hint: `Zähle im Kopf auf Englisch bis ${item.n}. Anfangsbuchstabe: ${item.en[0]}…`,
      visualHtml: `<div style="display:flex;align-items:center;justify-content:center;margin:0.4rem 0;"><span class="book-chip num" style="font-size:1.6rem;">${item.n}</span></div>`,
      type: 'multiple_choice',
      options: shuffle([item.en, ...dist]),
      expected: item.en,
      explain: `${item.n} = ${item.en}.`
    };
  }

  function genNeighbours(forceTricky, numRange) {
    const isEasy = currentDifficulty === 'easy';
    const minMid = numRange === '1-10' ? 2 : numRange === '10-20' ? 11 : 1;
    const maxMid = numRange === '1-10' ? 9 : 19;
    const mid = randInt(minMid, maxMid);
    const missingPos = pick(['left', 'center', 'right']);
    const leftWord = NUMBERS[mid - 1].en;
    const midWord = NUMBERS[mid].en;
    const rightWord = NUMBERS[mid + 1].en;
    const answerObj = missingPos === 'left' ? NUMBERS[mid - 1] : missingPos === 'center' ? NUMBERS[mid] : NUMBERS[mid + 1];

    const cL = missingPos === 'left' ? '?' : leftWord;
    const cM = missingPos === 'center' ? '?' : midWord;
    const cR = missingPos === 'right' ? '?' : rightWord;
    const cellSpan = (txt, isMissing) =>
      `<span class="book-table-center is-word${isMissing ? ' is-missing' : ''}">${txt}</span>`;
    const tableHtml = `
      <div class="book-table" style="margin:0.4rem auto;">
        <div class="book-table-head">− 1</div>
        <div class="book-table-head">Number</div>
        <div class="book-table-head">+ 1</div>
        <div class="book-table-cell">${cellSpan(cL, missingPos === 'left')}</div>
        <div class="book-table-cell">${cellSpan(cM, missingPos === 'center')}</div>
        <div class="book-table-cell">${cellSpan(cR, missingPos === 'right')}</div>
      </div>`;

    if (!isEasy && forceTricky) {
      const hL = missingPos === 'left' ? `? (${mid - 1})` : `${leftWord} (${mid - 1})`;
      const hM = missingPos === 'center' ? `? (${mid})` : `${midWord} (${mid})`;
      const hR = missingPos === 'right' ? `? (${mid + 1})` : `${rightWord} (${mid + 1})`;
      return {
        topicId: 'en1_neighbours',
        tag: 'Number Neighbours',
        prompt: 'What number is the neighbour? – Schreibe die fehlende Zahl auf Englisch.',
        hint: `Zähle weiter: ${hL} – ${hM} – ${hR}. Hilfe: ${firstLetterMask(answerObj.en)}`,
        visualHtml: tableHtml,
        type: 'text_input',
        placeholder: `${answerObj.en[0]}…`,
        expected: answerObj.en,
        accept: [answerObj.en],
        caseSensitive: false,
        explain: `Die Reihe lautet: ${leftWord} – ${midWord} – ${rightWord}.`
      };
    }

    const basePool = filterNumbersByRange(NUMBERS, numRange);
    const near = basePool.filter((x) => x.n !== answerObj.n && Math.abs(x.n - answerObj.n) <= 4);
    const dist = shuffle(near.length >= 3 ? near : basePool.filter((x) => x.n !== answerObj.n)).slice(0, 3).map((x) => x.en);
    return {
      topicId: 'en1_neighbours',
      tag: 'Number Neighbours',
      prompt: 'What number is the neighbour? – Welche Zahl fehlt?',
      hint: `Überlege, welche Zahl direkt vor oder nach der gegebenen Zahl kommt.`,
      visualHtml: tableHtml,
      type: 'multiple_choice',
      options: shuffle([answerObj.en, ...dist]),
      expected: answerObj.en,
      explain: `Die richtige Reihe ist: ${leftWord} – ${midWord} – ${rightWord}.`
    };
  }

  function genListenNumbers(forceTricky, numRange) {
    const basePool = filterNumbersByRange(NUMBERS, numRange);
    const trickySet = [0, 2, 3, 6, 7, 12, 13, 14, 15, 16, 17, 18, 19, 20];
    const trickyPool = basePool.filter((x) => trickySet.includes(x.n));
    const pool = forceTricky && trickyPool.length > 0 ? trickyPool : basePool;
    const item = pick(pool);
    const rangeTag = numRange === '1-10' ? '1–10' : numRange === '10-20' ? '10–20' : '0–20';
    return {
      topicId: 'en1_listen',
      tag: 'Listen and write the number',
      prompt: `Listen and write the number! – Höre zu und tippe die Zahl (${rangeTag}) ein.`,
      hint: `Tippe noch einmal auf „Zahl anhören“. Achte genau auf den Unterschied z. B. bei twelve (12) / thirteen (13) oder two (2) / three (3).`,
      visualHtml: `<div style="text-align:center;margin:0.5rem 0;">${audioButtonHtml(item.en, 'Zahl anhören')}</div>`,
      speechText: item.en,
      speechLang: 'en-GB',
      numRange: numRange || 'all',
      autoSpeak: true,
      type: 'single_number',
      expected: item.n,
      explain: `Das gehörte Wort war „${item.en}“ = ${item.n}.`
    };
  }

  function genAboutMe(forceTricky, subFilter) {
    const isEasy = currentDifficulty === 'easy';
    const mode =
      subFilter === 'choice'
        ? pick(['match', 'detective_mc'])
        : subFilter === 'write'
          ? pick(['detective_write', 'detective_write', 'fill_age', 'fill_colour'])
          : isEasy
            ? pick(['match', 'detective_mc'])
            : forceTricky
              ? pick(['detective_write', 'detective_write', 'fill_age', 'fill_colour', 'detective_mc'])
              : pick(['match', 'detective_mc', 'detective_write', 'fill_age', 'fill_colour']);

    if (mode === 'fill_age') {
      const age = pick(NUMBERS.filter((x) => x.n >= 7 && x.n <= 10));
      return {
        topicId: 'en1_aboutme',
        tag: 'How old are you? (Write)',
        prompt: 'How old are you? – Ergänze die Antwort mit dem englischen Zahlwort.',
        hint: `Die Zahl auf dem Kuchen ist ${age.n}. Hilfe: ${firstLetterMask(age.en)}`,
        visualHtml: `
          <div style="text-align:center;margin:0.35rem 0;">
            <div style="font-size:2.6rem;line-height:1.1;">🎂 <span class="book-chip num" style="font-size:1.5rem;vertical-align:middle;">${age.n}</span></div>
            <div class="book-chip" style="margin-top:0.5rem;font-size:1.1rem;">„How old are you?“ – „I am ____ years old.“</div>
          </div>`,
        type: 'text_input',
        placeholder: `${age.en[0]}…`,
        expected: age.en,
        accept: [age.en],
        caseSensitive: false,
        explain: `I am ${age.en} years old. (= I'm ${age.en} years old.)`
      };
    }

    if (mode === 'fill_colour') {
      const c = pick(COLOURS);
      return {
        topicId: 'en1_aboutme',
        tag: "What's your favourite colour? (Write)",
        prompt: "What's your favourite colour? – Schreibe die Farbe auf Englisch.",
        hint: `Die Farbe heißt auf Deutsch „${c.de}“. Hilfe: ${firstLetterMask(c.en)}`,
        visualHtml: `
          <div style="text-align:center;margin:0.35rem 0;">
            <div>${swatchHtml(c.hex, c.border)}</div>
            <div class="book-chip" style="margin-top:0.5rem;font-size:1.1rem;">„My favourite colour is ____.“</div>
          </div>`,
        type: 'text_input',
        placeholder: `${c.en[0]}…`,
        expected: c.en,
        accept: c.accept,
        caseSensitive: false,
        explain: `My favourite colour is ${c.en}. (${c.de})`
      };
    }

    if (mode === 'detective_write') {
      const pool = ABOUT_ME.filter((x) => QUESTION_ACCEPT[x.q]);
      const item = pick(pool);
      const firstWord = item.q.split(' ')[0];
      return {
        topicId: 'en1_aboutme',
        tag: 'Question Detective (Write)',
        prompt: 'Be a question detective! – Schreibe die passende Frage.',
        hint: `Hier geht es um: ${item.de}. Die Frage beginnt mit „${firstWord} …“.`,
        visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><span class="book-chip" style="font-size:1.1rem;">„${item.a}“</span></div>`,
        type: 'text_input',
        placeholder: `${firstWord} …?`,
        expected: item.q,
        accept: QUESTION_ACCEPT[item.q],
        caseSensitive: false,
        explain: `Auf die Frage „${item.q}“ antwortet man: „${item.a}“`
      };
    }

    const item = pick(ABOUT_ME);
    if (mode === 'detective_mc') {
      // Question Detective: Antwort gegeben -> passende Frage finden
      const uniqueQs = [...new Set(ABOUT_ME.map((x) => x.q))].filter((q) => q !== item.q);
      const dist = shuffle(uniqueQs).slice(0, 3);
      return {
        topicId: 'en1_aboutme',
        tag: 'Question Detective',
        prompt: 'Be a question detective! – Welche Frage passt zu dieser Antwort?',
        hint: `Hier geht es um: ${item.de}.`,
        visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><span class="book-chip" style="font-size:1.1rem;">„${item.a}“</span><div style="margin-top:0.5rem;">${audioButtonHtml(item.a, 'Anhören')}</div></div>`,
        speechText: item.a,
        speechLang: 'en-GB',
        type: 'multiple_choice',
        options: shuffle([item.q, ...dist]),
        expected: item.q,
        explain: `Auf „${item.q}“ antwortet man: „${item.a}“`
      };
    }

    const otherAnswers = shuffle(ABOUT_ME.filter((x) => x.q !== item.q)).slice(0, 3).map((x) => x.a);
    return {
      topicId: 'en1_aboutme',
      tag: 'All about me (Match)',
      prompt: 'Read and match! – Welche Antwort passt zur Frage?',
      hint: `Überlege, wonach gefragt wird (${item.de}).`,
      visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><span class="book-chip" style="font-size:1.15rem;">${item.q}</span><div style="margin-top:0.5rem;">${audioButtonHtml(item.q, 'Anhören')}</div></div>`,
      speechText: item.q,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle([item.a, ...otherAnswers]),
      expected: item.a,
      explain: `${item.q} → ${item.a}`
    };
  }

  function genAnglicisms(forceTricky, subFilter) {
    const isEasy = currentDifficulty === 'easy';
    const item = pick(ANGLICISMS);
    const shown = item.alt && Math.random() < 0.4 ? item.alt : item.en;
    const extra = [];
    if (item.alt) extra.push(`Beide Wörter gehen: „${item.en}“ oder „${item.alt}“.`);
    if (item.same) extra.push('Dieses Wort ist auf Englisch und Deutsch gleich!');
    const extraTxt = extra.length ? ' ' + extra.join(' ') : '';
    const visual = `<div style="text-align:center;margin:0.45rem 0;"><div style="font-size:3.2rem;line-height:1.15;">${item.icon}</div></div>`;
    const isWrite = subFilter === 'write' || (subFilter !== 'choice' && !isEasy && forceTricky);
    if (isWrite) {
      return {
        topicId: 'en1_anglicisms',
        tag: 'Write Anglicisms',
        prompt: 'I speak English! – Schreibe das englische Wort zum Bild.',
        hint: `Beschreibung: ${item.de} · Hilfe: ${firstLetterMask(shown)}`,
        visualHtml: visual,
        type: 'text_input',
        placeholder: `${shown[0]}…`,
        expected: shown,
        accept: item.accept,
        caseSensitive: false,
        explain: `Das ist „${shown}“ (${item.de}).${extraTxt}`
      };
    }
    const dist = shuffle(ANGLICISMS.filter((x) => x.en !== item.en)).slice(0, 3).map((x) => x.en);
    return {
      topicId: 'en1_anglicisms',
      tag: item.same ? 'English/German words' : 'I speak English!',
      prompt: 'What is the English word? – Welches Wort passt zum Bild?',
      hint: `Beschreibung: ${item.de}.`,
      visualHtml: visual,
      type: 'multiple_choice',
      options: shuffle([shown, ...dist]),
      expected: shown,
      explain: `Das Bild zeigt „${shown}“ (${item.de}).${extraTxt}`
    };
  }

  /* ---------- Lollipop (Revision Test Aufgabe 2) ---------- */

  function lollipopSvg(nums, colouredNum, colourHex) {
    const cx = 70, cy = 62, r = 56;
    const n = nums.length;
    let wedges = '';
    nums.forEach((num, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const x0 = (cx + r * Math.cos(a0)).toFixed(1), y0 = (cy + r * Math.sin(a0)).toFixed(1);
      const x1 = (cx + r * Math.cos(a1)).toFixed(1), y1 = (cy + r * Math.sin(a1)).toFixed(1);
      const fill = num === colouredNum ? colourHex : '#ffffff';
      wedges += `<path d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1} Z" fill="${fill}" stroke="#334155" stroke-width="2"/>`;
      const am = (a0 + a1) / 2;
      const tx = (cx + 36 * Math.cos(am)).toFixed(1), ty = (cy + 36 * Math.sin(am) + 6).toFixed(1);
      const dark = num === colouredNum && ['#1e293b', '#92400e', '#9333ea', '#3b82f6', '#64748b', '#ef4444'].includes(colourHex);
      wedges += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="16.5" font-weight="900" font-family="sans-serif" fill="${dark ? '#ffffff' : '#1e293b'}">${num}</text>`;
    });
    return `<svg viewBox="0 0 140 162" width="136" height="158" style="display:block;margin:0 auto;" aria-hidden="true">
      <rect x="64" y="116" width="12" height="42" rx="5" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
      ${wedges}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#334155" stroke-width="2.5"/>
    </svg>`;
  }

  function genLollipop(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const nums = shuffle(NUMBERS.filter((x) => x.n <= 12)).slice(0, 8).map((x) => x.n);
    const target = NUMBERS[pick(nums)];
    const colour = pick(COLOURS.filter((c) => c.en !== 'white'));
    const sentence = `Number ${target.en} is ${colour.en}.`;
    const mode = isEasy
      ? pick(['find_number', 'pick_sentence'])
      : forceTricky
        ? pick(['write_colour', 'write_number', 'find_number'])
        : pick(['find_number', 'pick_sentence', 'write_colour', 'write_number']);

    if (mode === 'find_number') {
      const others = shuffle(nums.filter((n) => n !== target.n)).slice(0, 3).map(String);
      return {
        topicId: 'en1_lollipop',
        tag: 'Read and colour your lollipop!',
        prompt: 'Read and colour your lollipop! – Welches Feld malst du an?',
        hint: `Lies das Zahlwort „${target.en}“ und suche die passende Ziffer auf dem Lolli.`,
        visualHtml: `
          <div style="text-align:center;margin:0.3rem 0;">
            <div class="book-chip" style="font-size:1.2rem;">${sentence}</div>
            ${lollipopSvg(nums, null, null)}
          </div>`,
        type: 'multiple_choice',
        options: shuffle([String(target.n), ...others]),
        expected: String(target.n),
        explain: `„${target.en}“ = ${target.n} → Feld ${target.n} wird ${colour.en} (${colour.de}).`
      };
    }

    const visualColoured = lollipopSvg(nums, target.n, colour.hex);

    if (mode === 'write_colour') {
      return {
        topicId: 'en1_lollipop',
        tag: 'Lollipop (Write the colour)',
        prompt: 'Look at the lollipop! – Schreibe die Farbe auf Englisch.',
        hint: `Die Farbe heißt auf Deutsch „${colour.de}“. Hilfe: ${firstLetterMask(colour.en)}`,
        visualHtml: `
          <div style="text-align:center;margin:0.3rem 0;">
            ${visualColoured}
            <div class="book-chip" style="font-size:1.15rem;">Number ${target.en} is ____.</div>
          </div>`,
        type: 'text_input',
        placeholder: `${colour.en[0]}…`,
        expected: colour.en,
        accept: colour.accept,
        caseSensitive: false,
        explain: sentence
      };
    }

    if (mode === 'write_number') {
      return {
        topicId: 'en1_lollipop',
        tag: 'Lollipop (Write the number)',
        prompt: 'Look at the lollipop! – Schreibe das Zahlwort auf Englisch.',
        hint: `Das bunte Feld hat die Zahl ${target.n}. Hilfe: ${firstLetterMask(target.en)}`,
        visualHtml: `
          <div style="text-align:center;margin:0.3rem 0;">
            ${visualColoured}
            <div class="book-chip" style="font-size:1.15rem;">Number ____ is ${colour.en}.</div>
          </div>`,
        type: 'text_input',
        placeholder: `${target.en[0]}…`,
        expected: target.en,
        accept: [target.en],
        caseSensitive: false,
        explain: sentence
      };
    }

    // pick_sentence
    const wrongNum = NUMBERS[pick(nums.filter((n) => n !== target.n))];
    const confusable = { 2: 12, 12: 2, 3: 13, 13: 3, 11: 1, 1: 11, 7: 6, 6: 7, 8: 9, 9: 8, 0: 10, 10: 0, 4: 5, 5: 4 };
    const confNum = NUMBERS[confusable[target.n] !== undefined ? confusable[target.n] : wrongNum.n];
    const wrongColour = pick(COLOURS.filter((c) => c.en !== colour.en && c.en !== 'white'));
    const opts = [
      sentence,
      `Number ${confNum.en} is ${colour.en}.`,
      `Number ${target.en} is ${wrongColour.en}.`,
      `Number ${wrongNum.en === confNum.en ? NUMBERS[(target.n + 4) % 13].en : wrongNum.en} is ${wrongColour.en}.`
    ];
    return {
      topicId: 'en1_lollipop',
      tag: 'Lollipop (Read and match)',
      prompt: 'Look at the lollipop! – Welcher Satz passt?',
      hint: 'Schau auf das bunte Feld: Welche Zahl steht darin und welche Farbe hat es?',
      visualHtml: `<div style="text-align:center;margin:0.3rem 0;">${visualColoured}</div>`,
      type: 'multiple_choice',
      options: shuffle([...new Set(opts)]),
      expected: sentence,
      explain: `${sentence} (${target.n} = ${target.en}, ${colour.de} = ${colour.en})`
    };
  }

  /* ---------- How many can you find? – I find … ---------- */

  const FIND_ITEMS = ['🐞', '⚽', '🌼', '🐌', '🐝', '🍄'];

  function nearNumberWords(n, min, max) {
    const near = NUMBERS.filter((x) => x.n !== n && x.n >= min && x.n <= max && Math.abs(x.n - n) <= 3);
    return shuffle(near).slice(0, 3).map((x) => x.en);
  }

  function genFindCount(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const [targetIcon, other1, other2] = shuffle(FIND_ITEMS);
    const n = randInt(1, 12);
    const target = NUMBERS[n];
    const icons = [];
    for (let i = 0; i < n; i++) icons.push(targetIcon);
    const o1 = randInt(2, 6);
    const o2 = isEasy ? 0 : randInt(1, 5);
    for (let i = 0; i < o1; i++) icons.push(other1);
    for (let i = 0; i < o2; i++) icons.push(other2);
    const grid = `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.35rem;max-width:380px;margin:0.4rem auto;font-size:1.85rem;line-height:1.2;">${shuffle(icons).map((ic) => `<span>${ic}</span>`).join('')}</div>`;
    const visual = `
      <div style="text-align:center;margin:0.3rem 0;">
        <div class="book-chip" style="font-size:1.1rem;">How many <span style="font-size:1.5rem;vertical-align:middle;">${targetIcon}</span> can you find?</div>
        ${grid}
        <div style="font-weight:800;font-size:1.05rem;">I find ____.</div>
      </div>`;
    if (!isEasy && forceTricky) {
      return {
        topicId: 'en1_count',
        tag: 'I find … (Write)',
        prompt: 'How many can you find? – Zähle und schreibe das Zahlwort auf Englisch.',
        hint: `Zähle nur ${targetIcon}. Hilfe: ${firstLetterMask(target.en)}`,
        visualHtml: visual,
        type: 'text_input',
        placeholder: `${target.en[0]}…`,
        expected: target.en,
        accept: [target.en],
        caseSensitive: false,
        explain: `Es sind ${n} ${targetIcon} → I find ${target.en}.`
      };
    }
    return {
      topicId: 'en1_count',
      tag: 'I find …',
      prompt: 'How many can you find? – Zähle und wähle das richtige Zahlwort.',
      hint: `Zähle nur ${targetIcon} – tippe sie mit dem Finger der Reihe nach an.`,
      visualHtml: visual,
      type: 'multiple_choice',
      options: shuffle([target.en, ...nearNumberWords(n, 1, 12)]),
      expected: target.en,
      explain: `Es sind ${n} ${targetIcon} → I find ${target.en}.`
    };
  }

  /* ---------- Generatoren Unit 2: School things ---------- */

  function genSchoolVocab(topicId, pool, tagLabel, forceTricky, subFilter) {
    const isEasy = currentDifficulty === 'easy';
    const item = pick(pool);
    const mode =
      subFilter === 'choice'
        ? pick(['de_to_en', 'en_to_de'])
        : subFilter === 'write'
          ? 'write_en'
          : isEasy
            ? pick(['de_to_en', 'en_to_de'])
            : forceTricky
              ? pick(['write_en', 'de_to_en'])
              : pick(['de_to_en', 'en_to_de', 'write_en']);
    const altNote = item.alt ? ` Auf dem Arbeitsblatt steht auch kurz „${item.alt}“.` : '';

    if (mode === 'write_en') {
      return {
        topicId,
        tag: `${tagLabel} (Write)`,
        prompt: 'Write the English word! – Schreibe das englische Wort zum Bild.',
        hint: `Das Bild zeigt: ${item.de} · Hilfe: ${firstLetterMask(item.en)}`,
        visualHtml: `<div style="text-align:center;margin:0.45rem 0;">${schoolSvg(item.svgKey)}</div>`,
        type: 'text_input',
        placeholder: `${item.en[0]}…`,
        expected: item.en,
        accept: item.accept,
        caseSensitive: false,
        explain: `${item.de} heißt auf Englisch „${item.en}“.${altNote}`
      };
    }

    if (mode === 'en_to_de') {
      const useAlt = item.alt && Math.random() < 0.5;
      const shownEn = useAlt ? item.alt : item.en;
      const expectedDe = useAlt && item.altDe ? item.altDe : item.de;
      const dist = shuffle(pool.filter((x) => x.en !== item.en)).slice(0, 3).map((x) => x.de);
      return {
        topicId,
        tag: `${tagLabel} (EN → DE)`,
        prompt: 'Read and match! – Was bedeutet dieses Wort auf Deutsch?',
        hint: `Höre dir „${shownEn}“ noch einmal genau an.`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;margin:0.4rem 0;"><span class="book-chip" style="font-size:1.2rem;">${shownEn}</span> ${audioButtonHtml(shownEn, 'Anhören')}</div>`,
        speechText: shownEn,
        speechLang: 'en-GB',
        type: 'multiple_choice',
        options: shuffle([expectedDe, ...dist]),
        expected: expectedDe,
        explain: `${shownEn} = ${expectedDe}.${useAlt ? ` (lang: ${item.en})` : altNote}`
      };
    }

    const shown = item.alt && Math.random() < 0.35 ? item.alt : item.en;
    const dist = shuffle(pool.filter((x) => x.en !== item.en)).slice(0, 3).map((x) => x.en);
    return {
      topicId,
      tag: `${tagLabel} (Bild → EN)`,
      prompt: 'What is it in English? – Wie heißt das auf Englisch?',
      hint: `Das Bild zeigt: ${item.de} · Anfangsbuchstabe: ${shown[0]}…`,
      visualHtml: `<div style="text-align:center;margin:0.45rem 0;">${schoolSvg(item.svgKey)}</div>`,
      type: 'multiple_choice',
      options: shuffle([shown, ...dist]),
      expected: shown,
      explain: `${item.de} = ${shown}.${item.alt ? ` Beides geht: „${item.en}“ oder „${item.alt}“.` : ''}`
    };
  }

  /* ---------- Let's count! – There are … ---------- */

  const COUNT_THINGS = [
    { key: 'scissors', one: 'scissors', many: 'scissors', de: 'Scheren' },
    { key: 'pencilcase', one: 'pencil case', many: 'pencil cases', de: 'Federmäppchen' },
    { key: 'book', one: 'book', many: 'books', de: 'Bücher' },
    { key: 'glue', one: 'glue stick', many: 'glue sticks', de: 'Klebestifte' },
    { key: 'pencil', one: 'pencil', many: 'pencils', de: 'Bleistifte' },
    { key: 'exercisebook', one: 'exercise book', many: 'exercise books', de: 'Schulhefte' },
    { key: 'ruler', one: 'ruler', many: 'rulers', de: 'Lineale' },
    { key: 'rubber', one: 'rubber', many: 'rubbers', de: 'Radiergummis' }
  ];

  function genSchoolCount(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const thing = pick(COUNT_THINGS);
    const n = Math.random() < 0.1 ? 1 : randInt(2, 12);
    const target = NUMBERS[n];
    const isOne = n === 1;
    const noun = isOne ? (thing.one === 'scissors' ? 'pair of scissors' : thing.one) : thing.many;
    const frame = isOne ? `There is ____ ${noun}.` : `There are ____ ${noun}.`;
    const full = isOne ? `There is one ${noun}.` : `There are ${target.en} ${noun}.`;
    const other = pick(COUNT_THINGS.filter((t) => t.key !== thing.key));
    const pics = [];
    for (let i = 0; i < n; i++) pics.push(thing.key);
    const extraCount = isEasy ? 0 : randInt(1, 3);
    for (let i = 0; i < extraCount; i++) pics.push(other.key);
    const grid = `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.25rem;max-width:400px;margin:0.4rem auto;">${shuffle(pics).map((k) => schoolSvg(k, 42)).join('')}</div>`;
    const visual = `
      <div style="text-align:center;margin:0.3rem 0;">
        <div class="book-chip" style="font-size:1.1rem;">Count the ${thing.many}!</div>
        ${grid}
        <div style="font-weight:800;font-size:1.08rem;">${frame}</div>
      </div>`;

    if (!isEasy && forceTricky) {
      return {
        topicId: 'en2_count',
        tag: "Let's count! (Write)",
        prompt: "Let's count! – Zähle und schreibe das Zahlwort auf Englisch.",
        hint: `Zähle nur die ${thing.de}. Hilfe: ${firstLetterMask(target.en)}`,
        visualHtml: visual,
        type: 'text_input',
        placeholder: `${target.en[0]}…`,
        expected: target.en,
        accept: [target.en],
        caseSensitive: false,
        explain: full
      };
    }
    return {
      topicId: 'en2_count',
      tag: "Let's count!",
      prompt: "Let's count! – Wie viele sind es? Wähle das richtige Zahlwort.",
      hint: `Zähle nur die ${thing.de} („${thing.many}“).`,
      visualHtml: visual,
      type: 'multiple_choice',
      options: shuffle([target.en, ...nearNumberWords(n, 1, 12)]),
      expected: target.en,
      explain: full
    };
  }

  function genSchoolRiddles(forceTricky) {
    const item = pick(SCHOOL_RIDDLES);
    const isEasy = currentDifficulty === 'easy';
    if (!isEasy && forceTricky) {
      return {
        topicId: 'en2_riddles',
        tag: 'School Riddles',
        prompt: 'Find out the word! – Welches Schul-Wort wird gesucht?',
        hint: `Übersetzung: ${item.de} · Hilfe: ${firstLetterMask(item.ans)}`,
        visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><div class="book-chip" style="font-size:1.05rem;line-height:1.4;">„${item.clue}“</div><div style="margin-top:0.45rem;">${audioButtonHtml(item.clue, 'Rätsel anhören')}</div></div>`,
        speechText: item.clue,
        speechLang: 'en-GB',
        type: 'text_input',
        placeholder: `${item.ans[0]}…`,
        expected: item.ans,
        accept: item.accept,
        caseSensitive: false,
        explain: `„${item.clue}“ → ${item.ans} (${item.de}).`
      };
    }
    const allWords = [...new Set(SCHOOL_RIDDLES.map((r) => r.ans))].filter((w) => w !== item.ans);
    const dist = shuffle(allWords).slice(0, 3);
    return {
      topicId: 'en2_riddles',
      tag: 'School Riddles',
      prompt: 'Find out the word! – Welches Schul-Wort passt zum Rätsel?',
      hint: `Übersetzung: ${item.de}`,
      visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><div class="book-chip" style="font-size:1.05rem;line-height:1.4;">„${item.clue}“</div><div style="margin-top:0.45rem;">${audioButtonHtml(item.clue, 'Rätsel anhören')}</div></div>`,
      speechText: item.clue,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle([item.ans, ...dist]),
      expected: item.ans,
      explain: `„${item.clue}“ → ${item.ans}.`
    };
  }

  function genScrambled(forceTricky) {
    const item = pick(SCRAMBLED_SCHOOL);
    const isEasy = currentDifficulty === 'easy';
    const visual = `
      <div style="text-align:center;margin:0.4rem 0;">
        <span class="book-chip" style="font-size:1.35rem;letter-spacing:0.12em;">${item.scr}</span>
        <div style="margin-top:0.4rem;font-size:0.9rem;color:var(--ink-soft);font-weight:700;">(${item.de})</div>
      </div>`;

    if (isEasy) {
      const dist = shuffle(SCRAMBLED_SCHOOL.filter((x) => x.ans !== item.ans)).slice(0, 3).map((x) => x.ans);
      return {
        topicId: 'en2_scrambled',
        tag: 'Scrambled letters',
        prompt: 'Scrambled letters! – Welches Wort versteckt sich hier?',
        hint: `Es bedeutet „${item.de}“ und fängt mit „${item.ans[0]}“ an.`,
        visualHtml: visual,
        type: 'multiple_choice',
        options: shuffle([item.ans, ...dist]),
        expected: item.ans,
        explain: `Aus „${item.scr}“ wird „${item.ans}“ (${item.de}).`
      };
    }

    return {
      topicId: 'en2_scrambled',
      tag: 'Scrambled letters',
      prompt: 'Scrambled letters! – Ordne die Buchstaben und schreibe das Wort.',
      hint: `Deutsch: ${item.de} · Anfang: ${firstLetterMask(item.ans)}`,
      visualHtml: visual,
      type: 'text_input',
      placeholder: `${item.ans[0]}…`,
      expected: item.ans,
      accept: item.accept,
      caseSensitive: false,
      explain: `Aus „${item.scr}“ wird „${item.ans}“ (${item.de}).`
    };
  }

  function genReadCount() {
    const item = pick(READ_SCENES);
    return {
      topicId: 'en2_readcount',
      tag: 'Read, Colour & Count',
      prompt: `${item.q}`,
      hint: item.hint,
      visualHtml: `
        <div style="text-align:center;margin:0.35rem 0;">
          <div class="book-chip" style="font-size:1.05rem;line-height:1.45;text-align:left;max-width:520px;display:inline-block;">${item.text}</div>
          <div style="margin-top:0.5rem;">${audioButtonHtml(item.text, 'Text anhören')}</div>
        </div>`,
      speechText: item.text,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle(item.options),
      expected: item.ans,
      explain: `Im Text steht die Lösung: ${item.ans}.`
    };
  }

  function genPackPencilCase(forceTricky, subFilter) {
    const isEasy = currentDifficulty === 'easy';
    // Eindeutig große Dinge aus der Schultasche (passen klar NICHT in die Federmappe)
    const bagOnly = SCHOOL_BAG.filter(
      (x) => !['school bag', 'pencil case', 'sticky tape'].includes(x.en)
    );
    const mode =
      subFilter === 'choice'
        ? pick(['sort_where', 'pick_in_case', 'odd_one_out'])
        : subFilter === 'write'
          ? 'write_in_case'
          : isEasy
            ? pick(['sort_where', 'sort_where', 'pick_in_case'])
            : forceTricky
              ? pick(['odd_one_out', 'write_in_case', 'write_in_case', 'pick_in_case'])
              : pick(['sort_where', 'pick_in_case', 'odd_one_out', 'write_in_case']);

    if (mode === 'sort_where') {
      const inCase = Math.random() < 0.55;
      const item = inCase ? pick(PENCIL_CASE) : pick(bagOnly);
      const expected = inCase ? 'In my pencil case' : 'In my school bag';
      return {
        topicId: 'en2_pack_pencilcase',
        tag: 'Pack your pencil case! (Sort)',
        prompt: 'Pack your pencil case! – Wohin gehört das?',
        hint: `„${item.en}“ heißt „${item.de}“. Passt das in die Federmappe (pencil case) oder nur in den Schulranzen (school bag)?`,
        visualHtml: `
          <div style="text-align:center;margin:0.35rem 0;">
            ${schoolSvg(item.svgKey, 108)}
            <div style="margin-top:0.45rem;"><span class="book-chip" style="font-size:1.15rem;">${item.en}</span></div>
            <div style="margin-top:0.45rem;">${audioButtonHtml(item.en, 'Anhören')}</div>
          </div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        feedbackSpeech: item.en,
        type: 'multiple_choice',
        options: ['In my pencil case', 'In my school bag'],
        expected,
        explain: `„${item.en}“ (${item.de}) gehört: ${expected}.`
      };
    }

    function packOptionGridHtml(items) {
      return `
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.5rem;max-width:340px;margin:0.35rem auto;">
          ${items
            .map(
              (x) => `
              <div style="background:var(--bg-soft,#f5eef3);border:1.5px solid var(--line,#ece2e9);border-radius:12px;padding:0.45rem 0.4rem;text-align:center;">
                ${schoolSvg(x.svgKey, 60)}
                <div style="font-size:0.86rem;font-weight:800;color:var(--ink,#2b2330);margin-top:0.2rem;">${x.en}</div>
              </div>`
            )
            .join('')}
        </div>`;
    }

    if (mode === 'pick_in_case') {
      const target = pick(PENCIL_CASE);
      const distItems = shuffle(bagOnly).slice(0, 3);
      const optionItems = shuffle([target, ...distItems]);
      return {
        topicId: 'en2_pack_pencilcase',
        tag: 'In my pencil case? (Find)',
        prompt: 'Which thing goes in my pencil case? – Was gehört IN die Federmappe?',
        hint: 'Schau dir die 4 Bilder an: Drei Dinge gehören in den Schulranzen, genau eins passt in die Federmappe.',
        visualHtml: packOptionGridHtml(optionItems),
        feedbackSpeech: target.en,
        type: 'multiple_choice',
        options: optionItems.map((x) => x.en),
        expected: target.en,
        explain: `„${target.en}“ (${target.de}) gehört in die Federmappe (pencil case).`
      };
    }

    if (mode === 'odd_one_out') {
      const intruder = pick(bagOnly);
      const insideItems = shuffle(PENCIL_CASE).slice(0, 3);
      const optionItems = shuffle([intruder, ...insideItems]);
      return {
        topicId: 'en2_pack_pencilcase',
        tag: 'Not in my pencil case!',
        prompt: 'What does NOT belong in my pencil case? – Was passt NICHT in die Federmappe?',
        hint: 'Schau dir die 4 Bilder an: Drei Dinge gehören in die Federmappe – suche das eine große Ding aus dem Schulranzen!',
        visualHtml: packOptionGridHtml(optionItems),
        feedbackSpeech: intruder.en,
        type: 'multiple_choice',
        options: optionItems.map((x) => x.en),
        expected: intruder.en,
        explain: `„${intruder.en}“ (${intruder.de}) ist zu groß für die Federmappe und gehört in den Schulranzen (school bag).`
      };
    }

    // write_in_case
    const target = pick(PENCIL_CASE);
    const isPlural = target.en === 'scissors';
    const sentence = isPlural
      ? 'In my pencil case, I have got ____.'
      : 'In my pencil case, I have got a ____.';
    return {
      topicId: 'en2_pack_pencilcase',
      tag: 'Pack your pencil case! (Write)',
      prompt: 'Pack your pencil case! – Schreibe das fehlende englische Wort.',
      hint: `Gesucht ist „${target.de}“. Hilfe: ${firstLetterMask(target.en)}`,
      visualHtml: `
        <div style="text-align:center;margin:0.35rem 0;">
          ${schoolSvg(target.svgKey, 104)}
          <div style="margin-top:0.5rem;"><span class="book-chip" style="font-size:1.05rem;">${sentence}</span></div>
        </div>`,
      feedbackSpeech: target.en,
      type: 'text_input',
      placeholder: `${target.en[0]}…`,
      expected: target.en,
      accept: target.accept || [target.en],
      caseSensitive: false,
      explain: `${isPlural ? 'In my pencil case, I have got' : 'In my pencil case, I have got a'} ${target.en}. (${target.de})`
    };
  }

  /* ---------- Generatoren Unit 3: Test-Training (Fit für die Arbeit) ---------- */

  const YESNO_ITEMS = [
    { en: 'hotdogs', de: 'Hotdogs', emoji: '🌭' },
    { en: 'basketball', de: 'Basketball', emoji: '🏀' },
    { en: 'ketchup', de: 'Ketchup', emoji: '🍅' },
    { en: 'tigers', de: 'Tiger', emoji: '🐯' },
    { en: 'teddy bears', de: 'Teddybären', emoji: '🧸' },
    { en: 'cupcakes', de: 'Cupcakes', emoji: '🧁' },
    { en: 'pizza', de: 'Pizza', emoji: '🍕' },
    { en: 'ice cream', de: 'Eis', emoji: '🍦' },
    { en: 'dogs', de: 'Hunde', emoji: '🐶' },
    { en: 'cats', de: 'Katzen', emoji: '🐱' },
    { en: 'apples', de: 'Äpfel', emoji: '🍎' },
    { en: 'football', de: 'Fußball', emoji: '⚽' }
  ];

  function genTestYesNo(forceTricky, subFilter) {
    const item = pick(YESNO_ITEMS);
    const isYes = Math.random() < 0.5;
    const smiley = isYes ? '🙂' : '🙁';
    const smileyText = isYes ? 'Ja (mag ich)' : 'Nein (mag ich nicht)';
    const qText = `Do you like ${item.en}?`;
    const fullAns = isYes ? 'Yes, I do.' : "No, I don't.";
    const isEasy = currentDifficulty === 'easy';
    const mode =
      subFilter === 'choice'
        ? 'choice'
        : subFilter === 'gap'
          ? 'gap'
          : subFilter === 'write'
            ? 'write'
            : isEasy
              ? pick(['choice', 'choice', 'gap'])
              : forceTricky
                ? pick(['write', 'write', 'gap'])
                : pick(['choice', 'gap', 'write']);

    const cardVisual = `
      <div style="text-align:center;margin:0.35rem 0;">
        <div class="book-chip" style="font-size:1.18rem;">${qText}</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:0.9rem;margin:0.55rem 0;">
          <span style="font-size:2.6rem;line-height:1;">${item.emoji}</span>
          <span style="font-size:1.4rem;color:var(--ink-faint);">→</span>
          <span style="font-size:2.6rem;line-height:1;" title="${smileyText}">${smiley}</span>
        </div>
        <div>${audioButtonHtml(qText, 'Anhören')}</div>
      </div>`;

    if (mode === 'choice') {
      return {
        topicId: 'en3_yesno',
        tag: "Do you like …? (Auswählen)",
        prompt: "Do you like …? – Wähle die richtig geschriebene Antwort!",
        hint: isYes
          ? 'Der fröhliche Smiley 🙂 bedeutet „Ja“ → auf Englisch: „Yes, I do.“ (mit Y-e-s und d-o!).'
          : "Der traurige Smiley 🙁 bedeutet „Nein“ → auf Englisch: „No, I don't.“ (mit N-o und d-o-n't!).",
        visualHtml: cardVisual,
        speechText: qText,
        speechLang: 'en-GB',
        feedbackSpeech: fullAns,
        type: 'multiple_choice',
        options: shuffle(['Yes, I do.', "No, I don't.", "Yes, I don't.", 'No, I do.']),
        expected: fullAns,
        explain: `${smiley} ${smileyText} → genau so schreibt man es auf Englisch: „${fullAns}“`
      };
    }

    if (mode === 'gap') {
      const gapVariants = isYes
        ? [
            { shown: 'Yes, I ____.', ans: 'do', accept: ['do'], hint: 'Nach „Yes, I“ kommt das kleine Wort „do“ (d-o).' },
            { shown: '____, I do.', ans: 'Yes', accept: ['Yes', 'yes'], hint: '„Ja“ auf Englisch schreibt man Y-e-s.' }
          ]
        : [
            { shown: 'No, I ____.', ans: "don't", accept: ["don't", 'dont', 'do not'], hint: "Nach „No, I“ kommt „don't“ (d-o-n-'-t)." },
            { shown: "____, I don't.", ans: 'No', accept: ['No', 'no'], hint: '„Nein“ auf Englisch schreibt man N-o.' }
          ];
      const g = pick(gapVariants);
      return {
        topicId: 'en3_yesno',
        tag: "Do you like …? (Lücke)",
        prompt: "Do you like …? – Ergänze das fehlende englische Wort!",
        hint: g.hint,
        visualHtml: `
          ${cardVisual}
          <div style="text-align:center;margin-top:0.45rem;">
            <span class="book-chip" style="font-size:1.25rem;letter-spacing:0.02em;">${g.shown}</span>
          </div>`,
        speechText: qText,
        speechLang: 'en-GB',
        feedbackSpeech: fullAns,
        type: 'text_input',
        placeholder: `${g.ans[0]}…`,
        expected: g.ans,
        accept: g.accept,
        caseSensitive: false,
        explain: `Komplette Antwort: „${fullAns}“`
      };
    }

    // write
    const acceptList = isYes
      ? ['Yes, I do.', 'Yes, I do', 'Yes I do', 'Yes I do.']
      : ["No, I don't.", "No, I don't", "No I don't", 'No, I dont', 'No I dont', 'No, I do not', 'No I do not'];
    return {
      topicId: 'en3_yesno',
      tag: "Do you like …? (Schreiben)",
      prompt: "Do you like …? – Schreibe „Yes, I do.“ oder „No, I don't.“",
      hint: isYes
        ? '🙂 = Yes, I do. (Achte auf die englische Schreibweise: Y-e-s, I d-o!)'
        : "🙁 = No, I don't. (Achte auf die englische Schreibweise: N-o, I d-o-n't!)",
      visualHtml: cardVisual,
      speechText: qText,
      speechLang: 'en-GB',
      feedbackSpeech: fullAns,
      type: 'text_input',
      placeholder: isYes ? 'Yes, …' : 'No, …',
      expected: fullAns,
      accept: acceptList,
      caseSensitive: false,
      explain: `${smiley} Richtig geschrieben: „${fullAns}“`
    };
  }

  function genTestQuestions(forceTricky, subFilter) {
    const names = ['Sophie', 'Mia', 'Ben', 'Tom', 'Lena', 'Tim'];
    const ages = [
      { n: 7, en: 'seven' },
      { n: 8, en: 'eight' },
      { n: 9, en: 'nine' },
      { n: 10, en: 'ten' }
    ];
    const favColours = [
      { en: 'purple', de: 'lila', hex: '#9333ea' },
      { en: 'green', de: 'grün', hex: '#22c55e' },
      { en: 'blue', de: 'blau', hex: '#3b82f6' },
      { en: 'red', de: 'rot', hex: '#ef4444' },
      { en: 'yellow', de: 'gelb', hex: '#ffe600' },
      { en: 'pink', de: 'rosa', hex: '#ec4899' }
    ];
    const isEasy = currentDifficulty === 'easy';
    const mode =
      subFilter === 'choice'
        ? 'choice'
        : subFilter === 'gap'
          ? 'gap'
          : subFilter === 'write'
            ? 'write'
            : isEasy
              ? pick(['choice', 'choice', 'gap'])
              : forceTricky
                ? pick(['write', 'write', 'gap'])
                : pick(['choice', 'gap', 'write']);

    const qKind = pick(['name', 'age', 'colour', 'like']);
    const name = pick(names);
    const age = pick(ages);
    const col = pick(favColours);
    const likeItem = pick(YESNO_ITEMS);
    const likeYes = Math.random() < 0.5;

    const qMap = {
      name: {
        q: "What's your name?",
        de: 'Wie heißt du? (Name)',
        cueHtml: `<span class="book-chip" style="font-size:1.15rem;">🏷️ ${name}</span>`,
        ans: `My name is ${name}.`,
        accept: [`My name is ${name}.`, `My name is ${name}`, `I am ${name}`, `I'm ${name}`],
        gapShown: `My ____ is ${name}.`,
        gapAns: 'name',
        gapAccept: ['name'],
        gapHint: '„Name“ heißt auch auf Englisch „name“ (n-a-m-e).',
        writeHint: `Beginne mit „My name is …“ (M-y  n-a-m-e  i-s  ${name}).`
      },
      age: {
        q: 'How old are you?',
        de: 'Wie alt bist du? (Alter / Zahl!)',
        cueHtml: `<div style="font-size:2.2rem;line-height:1.1;">🎂 <span class="book-chip num" style="font-size:1.4rem;vertical-align:middle;">${age.n}</span></div>`,
        ans: `I'm ${age.en} years old.`,
        accept: [
          `I'm ${age.en} years old.`,
          `I'm ${age.en} years old`,
          `Im ${age.en} years old`,
          `I am ${age.en} years old.`,
          `I am ${age.en} years old`,
          `I'm ${age.n} years old`,
          `I am ${age.n} years old`
        ],
        gapShown: `I'm ____ years old.`,
        gapAns: age.en,
        gapAccept: [age.en],
        gapHint: `Schreibe die Zahl ${age.n} als englisches Wort: ${firstLetterMask(age.en)}.`,
        writeHint: `Beginne mit „I'm ${age.en} years old.“ (oder „I am ${age.en} years old.“).`
      },
      colour: {
        q: "What's your favourite colour?",
        de: 'Was ist deine Lieblingsfarbe? (Farbe!)',
        cueHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.6rem;">${swatchHtml(col.hex)}<span style="font-weight:800;color:var(--ink-soft);">(${col.de})</span></div>`,
        ans: `My favourite colour is ${col.en}.`,
        accept: [
          `My favourite colour is ${col.en}.`,
          `My favourite colour is ${col.en}`,
          `My favorite colour is ${col.en}`,
          `My favourite color is ${col.en}`,
          `My favorite color is ${col.en}`
        ],
        gapShown: `My favourite colour is ____.`,
        gapAns: col.en,
        gapAccept: [col.en],
        gapHint: `Die Farbe „${col.de}“ auf Englisch: ${firstLetterMask(col.en)}.`,
        writeHint: `Beginne mit „My favourite colour is …“ + die Farbe „${col.en}“.`
      },
      like: {
        q: `Do you like ${likeItem.en}?`,
        de: `Magst du ${likeItem.de}? (Yes/No!)`,
        cueHtml: `<div style="font-size:2.3rem;line-height:1;">${likeItem.emoji} → ${likeYes ? '🙂' : '🙁'}</div>`,
        ans: likeYes ? 'Yes, I do.' : "No, I don't.",
        accept: likeYes
          ? ['Yes, I do.', 'Yes, I do', 'Yes I do']
          : ["No, I don't.", "No, I don't", "No I don't", 'No, I dont', 'No I dont'],
        gapShown: likeYes ? 'Yes, I ____.' : 'No, I ____.',
        gapAns: likeYes ? 'do' : "don't",
        gapAccept: likeYes ? ['do'] : ["don't", 'dont'],
        gapHint: likeYes ? 'Bei 🙂: Yes, I do.' : "Bei 🙁: No, I don't.",
        writeHint: likeYes ? 'Bei 🙂 schreibt man: „Yes, I do.“' : "Bei 🙁 schreibt man: „No, I don't.“"
      }
    };

    const cur = qMap[qKind];
    const bubbleHtml = `
      <div style="text-align:center;margin:0.35rem 0;">
        <div class="book-chip" style="font-size:1.18rem;">💬 „${cur.q}“</div>
        <div style="margin-top:0.45rem;">${audioButtonHtml(cur.q, 'Anhören')}</div>
      </div>`;

    if (mode === 'choice') {
      const options = shuffle([
        qMap.name.ans,
        qMap.age.ans,
        qMap.colour.ans,
        qMap.like.ans
      ]);
      return {
        topicId: 'en3_questions',
        tag: 'Answer the questions! (Auswählen)',
        prompt: 'Answer the question! – Welche Antwort passt wirklich zu dieser Frage?',
        hint: `Lies die Frage ganz genau: „${cur.q}“ bedeutet „${cur.de}“.`,
        visualHtml: bubbleHtml,
        speechText: cur.q,
        speechLang: 'en-GB',
        feedbackSpeech: cur.ans,
        type: 'multiple_choice',
        options,
        expected: cur.ans,
        explain: `„${cur.q}“ (${cur.de}) → „${cur.ans}“`
      };
    }

    if (mode === 'gap') {
      return {
        topicId: 'en3_questions',
        tag: 'Answer the questions! (Lücke)',
        prompt: 'Answer the question! – Ergänze das fehlende englische Wort.',
        hint: cur.gapHint,
        visualHtml: `
          ${bubbleHtml}
          <div style="margin:0.5rem 0;text-align:center;">${cur.cueHtml}</div>
          <div style="text-align:center;margin-top:0.45rem;">
            <span class="book-chip" style="font-size:1.15rem;">${cur.gapShown}</span>
          </div>`,
        speechText: cur.q,
        speechLang: 'en-GB',
        feedbackSpeech: cur.ans,
        type: 'text_input',
        placeholder: `${cur.gapAns[0]}…`,
        expected: cur.gapAns,
        accept: cur.gapAccept,
        caseSensitive: false,
        explain: `Komplette Antwort: „${cur.ans}“`
      };
    }

    // write
    return {
      topicId: 'en3_questions',
      tag: 'Answer the questions! (Schreiben)',
      prompt: 'Answer the question! – Schreibe die passende Antwort als englischen Satz.',
      hint: `${cur.de} · ${cur.writeHint}`,
      visualHtml: `
        ${bubbleHtml}
        <div style="margin:0.55rem 0;text-align:center;">${cur.cueHtml}</div>`,
      speechText: cur.q,
      speechLang: 'en-GB',
      feedbackSpeech: cur.ans,
      type: 'text_input',
      placeholder: `${cur.ans.split(' ')[0]} …`,
      expected: cur.ans,
      accept: cur.accept,
      caseSensitive: false,
      explain: `Musterantwort: „${cur.ans}“`
    };
  }

  function genTestConfusables(forceTricky, subFilter) {
    const pairs = [
      {
        a: { en: 'pen', de: 'Füller', svgKey: 'pen', tip: 'pen = Füller (kurzes Wort!)' },
        b: { en: 'pencil', de: 'Bleistift', svgKey: 'pencil', tip: 'pencil = Bleistift (längeres Wort!)' }
      },
      {
        a: { en: 'rubber', de: 'Radiergummi', svgKey: 'rubber', tip: 'rubber = Radiergummi (wie rubbeln/radieren!)' },
        b: { en: 'ruler', de: 'Lineal', svgKey: 'ruler', tip: 'ruler = Lineal (gerade Linien messen!)' }
      },
      {
        a: { en: 'book', de: 'Buch', svgKey: 'book', tip: 'book = dickes Buch' },
        b: { en: 'exercise book', de: 'Schulheft', svgKey: 'exercisebook', tip: 'exercise book = dünnes Schreibheft' }
      }
    ];
    const pair = pick(pairs);
    const target = Math.random() < 0.5 ? pair.a : pair.b;
    const other = target === pair.a ? pair.b : pair.a;
    const extraPool = PENCIL_CASE.concat(SCHOOL_BAG).filter(
      (x) => x.en !== target.en && x.en !== other.en
    );
    const isEasy = currentDifficulty === 'easy';
    const mode =
      subFilter === 'choice'
        ? pick(['pic_mc', 'listen_mc'])
        : subFilter === 'write'
          ? 'write'
          : isEasy
            ? pick(['pic_mc', 'listen_mc'])
            : forceTricky
              ? pick(['write', 'listen_mc', 'pic_mc'])
              : pick(['pic_mc', 'listen_mc', 'write']);

    if (mode === 'listen_mc') {
      const dist = shuffle(extraPool).slice(0, 2).map((x) => x.en);
      return {
        topicId: 'en3_confusables',
        tag: 'Verwechsler (Hören)',
        prompt: 'Listen carefully! – Welches Wort hörst du?',
        hint: `Höre genau hin: ${pair.a.tip} · ${pair.b.tip}`,
        visualHtml: `<div style="text-align:center;margin:0.5rem 0;">${audioButtonHtml(target.en, 'Anhören')}</div>`,
        speechText: target.en,
        speechLang: 'en-GB',
        feedbackSpeech: target.en,
        autoSpeak: true,
        type: 'multiple_choice',
        options: shuffle([target.en, other.en, ...dist]),
        expected: target.en,
        explain: `Das Wort war „${target.en}“ = ${target.de}. (${target.tip})`
      };
    }

    if (mode === 'pic_mc') {
      const dist = shuffle(extraPool).slice(0, 2).map((x) => x.en);
      return {
        topicId: 'en3_confusables',
        tag: 'Verwechsler (Bild)',
        prompt: 'Look closely! – Wie heißt dieses Ding auf Englisch?',
        hint: `Achte auf den Unterschied: ${pair.a.tip} · ${pair.b.tip}`,
        visualHtml: `<div style="text-align:center;margin:0.35rem 0;">${schoolSvg(target.svgKey, 112)}</div>`,
        feedbackSpeech: target.en,
        type: 'multiple_choice',
        options: shuffle([target.en, other.en, ...dist]),
        expected: target.en,
        explain: `${target.de} = „${target.en}“! (${target.tip})`
      };
    }

    // write
    const acceptArr = target.en === 'exercise book' ? ['exercise book', 'exercisebook'] : [target.en];
    return {
      topicId: 'en3_confusables',
      tag: 'Verwechsler (Schreiben)',
      prompt: 'Look and write! – Schreibe das richtige englische Wort.',
      hint: `Das ist „${target.de}“. Merktipp: ${target.tip} · Hilfe: ${firstLetterMask(target.en)}`,
      visualHtml: `<div style="text-align:center;margin:0.35rem 0;">${schoolSvg(target.svgKey, 112)}</div>`,
      feedbackSpeech: target.en,
      type: 'text_input',
      placeholder: `${target.en[0]}…`,
      expected: target.en,
      accept: acceptArr,
      caseSensitive: false,
      explain: `${target.de} = „${target.en}“ (${target.tip})`
    };
  }

  const LISTEN_GOT_SCENES = [
    {
      child: 'Tim',
      pronoun: 'He',
      text: "Tim has got a pen, a rubber and scissors. He hasn't got a ruler.",
      got: ['pen', 'rubber', 'scissors'],
      notGot: ['ruler', 'pencil']
    },
    {
      child: 'Susan',
      pronoun: 'She',
      text: "Susan has got a pen, a rubber and scissors. She hasn't got a pencil.",
      got: ['pen', 'rubber', 'scissors'],
      notGot: ['pencil', 'ruler']
    },
    {
      child: 'Ben',
      pronoun: 'He',
      text: "Ben has got a pencil, a ruler and a book. He hasn't got a rubber.",
      got: ['pencil', 'ruler', 'book'],
      notGot: ['rubber', 'pen']
    },
    {
      child: 'Mia',
      pronoun: 'She',
      text: "Mia has got a pen, a pencil and a ruler. She hasn't got scissors.",
      got: ['pen', 'pencil', 'ruler'],
      notGot: ['scissors', 'rubber']
    },
    {
      child: 'Tim',
      pronoun: 'He',
      text: "Tim has got a pencil, a rubber and a ruler. He hasn't got a pen.",
      got: ['pencil', 'rubber', 'ruler'],
      notGot: ['pen', 'scissors']
    },
    {
      child: 'Susan',
      pronoun: 'She',
      text: "Susan has got a ruler, a rubber and a pen. She hasn't got scissors.",
      got: ['ruler', 'rubber', 'pen'],
      notGot: ['scissors', 'pencil']
    },
    {
      child: 'Ben',
      pronoun: 'He',
      text: "Ben has got a pen, scissors and a rubber. He hasn't got a pencil.",
      got: ['pen', 'scissors', 'rubber'],
      notGot: ['pencil', 'ruler']
    },
    {
      child: 'Mia',
      pronoun: 'She',
      text: "Mia has got a pencil, a rubber and scissors. She hasn't got a ruler.",
      got: ['pencil', 'rubber', 'scissors'],
      notGot: ['ruler', 'pen']
    }
  ];

  function genTestListenGot(forceTricky) {
    const scene = pick(LISTEN_GOT_SCENES);
    const askHas = forceTricky ? Math.random() < 0.45 : Math.random() < 0.55;
    const itemName = askHas ? pick(scene.got) : pick(scene.notGot);
    const itemObj = PENCIL_CASE.concat(SCHOOL_BAG).find((x) => x.en === itemName) || {
      en: itemName,
      de: itemName,
      svgKey: itemName
    };
    const expected = askHas ? '✓ Yes' : '✗ No';
    return {
      topicId: 'en3_listen_got',
      tag: 'What have they got? (Listen ✓ / ✗)',
      prompt: `What has ${scene.child} got? – Hör zu! Hat ${scene.child} dieses Ding?`,
      hint: `Achte auf „has got“ (hat ✓) und „hasn't got“ (hat nicht ✗). Das Bild zeigt: „${itemObj.en}“ (${itemObj.de}).`,
      visualHtml: `
        <div style="text-align:center;margin:0.35rem 0;">
          <div style="margin-bottom:0.55rem;">${audioButtonHtml(scene.text, 'Satz anhören')}</div>
          ${schoolSvg(itemObj.svgKey, 96)}
          <div style="margin-top:0.35rem;"><span class="book-chip" style="font-size:1.08rem;">${itemObj.en}</span></div>
        </div>`,
      speechText: scene.text,
      speechLang: 'en-GB',
      feedbackSpeech: scene.text,
      autoSpeak: true,
      type: 'multiple_choice',
      options: ['✓ Yes', '✗ No'],
      expected,
      explain: `Hörtext: „${scene.text}“ → ${itemObj.en} (${itemObj.de}): ${expected}.`
    };
  }

  function genTestReadMatch() {
    // Exakt wie Aufgabe 4 im Revision Test: 4 ähnliche Sets (pen vs. pencil & Mengen!)
    const sets = [
      {
        text: "I've got three books, two pencils and one pen.",
        items: [
          { svgKey: 'book', count: 3 },
          { svgKey: 'pencil', count: 2 },
          { svgKey: 'pen', count: 1 }
        ],
        de: '3 Bücher, 2 Bleistifte und 1 Füller'
      },
      {
        text: "I've got two books, one rubber and two pens.",
        items: [
          { svgKey: 'book', count: 2 },
          { svgKey: 'rubber', count: 1 },
          { svgKey: 'pen', count: 2 }
        ],
        de: '2 Bücher, 1 Radiergummi und 2 Füller'
      },
      {
        text: "I've got two pens, two books and one ruler.",
        items: [
          { svgKey: 'pen', count: 2 },
          { svgKey: 'book', count: 2 },
          { svgKey: 'ruler', count: 1 }
        ],
        de: '2 Füller, 2 Bücher und 1 Lineal'
      },
      {
        text: "I've got one pencil, two books and one ruler.",
        items: [
          { svgKey: 'pencil', count: 1 },
          { svgKey: 'book', count: 2 },
          { svgKey: 'ruler', count: 1 }
        ],
        de: '1 Bleistift, 2 Bücher und 1 Lineal'
      },
      {
        text: "I've got two pencils, one rubber and one ruler.",
        items: [
          { svgKey: 'pencil', count: 2 },
          { svgKey: 'rubber', count: 1 },
          { svgKey: 'ruler', count: 1 }
        ],
        de: '2 Bleistifte, 1 Radiergummi und 1 Lineal'
      },
      {
        text: "I've got one pen, two rubbers and two books.",
        items: [
          { svgKey: 'pen', count: 1 },
          { svgKey: 'rubber', count: 2 },
          { svgKey: 'book', count: 2 }
        ],
        de: '1 Füller, 2 Radiergummis und 2 Bücher'
      }
    ];

    // Wähle 4 Sets, wobei die beiden kniffligen C/D-Sets (two pens vs. one pencil) besonders oft zusammen auftauchen
    const picked4 = shuffle(sets).slice(0, 4);
    const targetIdx = randInt(0, 3);
    const target = picked4[targetIdx];
    const letters = ['Bild A', 'Bild B', 'Bild C', 'Bild D'];

    const renderMiniSet = (setObj, label) => {
      const icons = setObj.items
        .map((it) => {
          const svgs = Array.from({ length: it.count }, () => schoolSvg(it.svgKey, 34)).join('');
          return `<span style="display:inline-flex;align-items:center;gap:1px;">${svgs}</span>`;
        })
        .join('<span style="width:6px;display:inline-block;"></span>');
      return `
        <div style="background:var(--bg-soft,#f5eef3);border:1.5px solid var(--line,#ece2e9);border-radius:12px;padding:0.45rem 0.4rem;text-align:center;">
          <div style="font-size:0.78rem;font-weight:800;color:var(--accent,#b83b73);margin-bottom:0.25rem;">${label}</div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0.2rem;min-height:42px;">${icons}</div>
        </div>`;
    };

    const gridHtml = `
      <div style="text-align:center;margin:0.3rem 0 0.55rem;">
        <div class="book-chip" style="font-size:1.08rem;">💬 „${target.text}“</div>
        <div style="margin-top:0.4rem;">${audioButtonHtml(target.text, 'Anhören')}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.5rem;max-width:440px;margin:0 auto;">
        ${picked4.map((s, i) => renderMiniSet(s, letters[i])).join('')}
      </div>`;

    return {
      topicId: 'en3_read_match',
      tag: 'Read and match (I\'ve got …)',
      prompt: 'Read and match! – Welches Bild passt genau zum Satz?',
      hint: 'Zähle genau nach und achte auf „pen“ (Füller) vs. „pencil“ (Bleistift) sowie „rubber“ vs. „ruler“!',
      visualHtml: gridHtml,
      speechText: target.text,
      speechLang: 'en-GB',
      feedbackSpeech: target.text,
      type: 'multiple_choice',
      options: letters,
      expected: letters[targetIdx],
      explain: `${letters[targetIdx]} zeigt genau: ${target.de}.`
    };
  }

  /* ---------- Dispatcher ---------- */

  function generateQuestion(topicId, forceTricky, subFilter, numRange) {
    switch (topicId) {
      case 'en1_colours': return genColours(forceTricky, subFilter);
      case 'en1_numbers': return genNumbers(forceTricky, subFilter, numRange);
      case 'en1_neighbours': return genNeighbours(forceTricky, numRange);
      case 'en1_listen': return genListenNumbers(forceTricky, numRange);
      case 'en1_aboutme': return genAboutMe(forceTricky, subFilter);
      case 'en1_anglicisms': return genAnglicisms(forceTricky, subFilter);
      case 'en2_pencilcase': return genSchoolVocab('en2_pencilcase', PENCIL_CASE, 'In my pencil case', forceTricky, subFilter);
      case 'en2_pack_pencilcase': return genPackPencilCase(forceTricky, subFilter);
      case 'en2_schoolbag': return genSchoolVocab('en2_schoolbag', SCHOOL_BAG, 'In my school bag', forceTricky, subFilter);
      case 'en2_riddles': return genSchoolRiddles(forceTricky);
      case 'en2_scrambled': return genScrambled(forceTricky);
      case 'en2_readcount': return genReadCount(forceTricky);
      case 'en1_lollipop': return genLollipop(forceTricky);
      case 'en1_count': return genFindCount(forceTricky);
      case 'en2_count': return genSchoolCount(forceTricky);
      case 'en3_yesno': return genTestYesNo(forceTricky, subFilter);
      case 'en3_questions': return genTestQuestions(forceTricky, subFilter);
      case 'en3_confusables': return genTestConfusables(forceTricky, subFilter);
      case 'en3_listen_got': return genTestListenGot(forceTricky);
      case 'en3_read_match': return genTestReadMatch();
      default: return genColours(false, subFilter);
    }
  }

  function questionSignature(q) {
    return `${q.topicId}|${q.tag}|${q.prompt}|${q.expected}|${q.speechText || ''}`;
  }

  function pickUniqueQuestion(topicId, forceTricky, blocked, subFilter, numRange) {
    let cand = null;
    for (let i = 0; i < 60; i++) {
      cand = generateQuestion(topicId, i < 20 ? forceTricky : false, subFilter, numRange);
      const sig = questionSignature(cand);
      if (!blocked.has(sig)) {
        blocked.add(sig);
        return cand;
      }
    }
    return cand;
  }

  function diagnoseError(q, input) {
    if (q.type === 'text_input') {
      return `Fast! Achte genau auf die englische Schreibweise – tippe bei Bedarf auf „? Hilfe“.`;
    }
    if (q.topicId === 'en1_listen') {
      return 'Höre dir die englische Zahl noch einmal in Ruhe an!';
    }
    return 'Schau dir den Hinweis an oder höre dir das Wort noch einmal an!';
  }

  function buildStep2Html(q) {
    if (q.type === 'text_input' && q.expected) {
      return `<div class="hint-step2"><strong>Buchstaben-Hilfe:</strong> <span class="num">${firstLetterMask(String(q.expected))}</span></div>`;
    }
    return '';
  }

  function generateSimilarQuestion(orig, excludeSet) {
    const blocked = new Set(excludeSet || []);
    return pickUniqueQuestion(orig.topicId, currentDifficulty !== 'easy', blocked);
  }

  function generateSession(modeId, reviewItems, excludeSet, options) {
    const blocked = new Set(excludeSet || []);
    const subFilter = options && options.subFilter ? options.subFilter : 'all';
    const numRange = options && options.numRange ? options.numRange : 'all';
    if (modeId === 'wiederholung' && Array.isArray(reviewItems) && reviewItems.length > 0) {
      return reviewItems.slice(0, 8).map((item) => {
        const q = pickUniqueQuestion(item.topicId, true, blocked);
        q.reviewKey = item.key;
        return q;
      });
    }
    if (modeId === 'probearbeit') {
      const list = [];
      ALL_TOPICS.forEach((t) => {
        list.push(pickUniqueQuestion(t.id, currentDifficulty === 'hard', blocked));
        list.push(pickUniqueQuestion(t.id, currentDifficulty !== 'easy', blocked));
      });
      return list;
    }
    const count = 20;
    const list = [];
    for (let i = 0; i < count; i++) {
      const ft = currentDifficulty === 'easy' ? false : currentDifficulty === 'hard' ? i % 4 !== 0 : i % 3 === 2;
      list.push(pickUniqueQuestion(modeId, ft, blocked, subFilter, numRange));
    }
    return list;
  }

  function buildDeAccept(de) {
    const raw = String(de || '').trim();
    if (!raw) return [];
    const out = [raw];
    const noParen = raw.replace(/\s*\([^)]*\)/g, '').trim();
    if (noParen && noParen !== raw) out.push(noParen);
    noParen.split('/').forEach((part) => {
      const p = part.trim();
      if (p) out.push(p);
    });
    return [...new Set(out)];
  }

  function getVocabList() {
    const list = [];
    COLOURS.forEach((c) => {
      list.push({
        id: `col_${c.en}`,
        en: c.en,
        de: c.de,
        accept: c.accept || [c.en],
        deAccept: buildDeAccept(c.de),
        category: 'colours',
        categoryLabel: 'Farben',
        unit: 'u1',
        visualHtml: `<div style="display:flex;justify-content:center;align-items:center;">${swatchHtml(c.hex, c.border)}</div>`
      });
    });
    NUMBERS.forEach((x) => {
      list.push({
        id: `num_${x.n}`,
        en: x.en,
        de: String(x.n),
        accept: [x.en],
        deAccept: [String(x.n)],
        category: 'numbers',
        categoryLabel: 'Zahlen',
        unit: 'u1',
        visualHtml: `<span class="book-chip num" style="font-size:1.7rem;padding:0.25rem 0.9rem;">${x.n}</span>`
      });
    });
    ANGLICISMS.forEach((a) => {
      const isSvg = typeof a.icon === 'string' && a.icon.trim().startsWith('<svg');
      list.push({
        id: `ang_${a.en.replace(/\s+/g, '_')}`,
        en: a.en,
        de: a.de,
        accept: a.accept || [a.en],
        deAccept: buildDeAccept(a.de),
        category: 'anglicisms',
        categoryLabel: 'Anglizismen',
        unit: 'u1',
        visualHtml: isSvg
          ? `<div style="display:flex;justify-content:center;align-items:center;">${a.icon}</div>`
          : `<div style="font-size:3rem;line-height:1.1;text-align:center;">${a.icon || ''}</div>`
      });
    });
    PENCIL_CASE.forEach((p) => {
      list.push({
        id: `pc_${p.svgKey || p.en.replace(/\s+/g, '_')}`,
        en: p.en,
        de: p.de,
        accept: p.accept || [p.en],
        deAccept: buildDeAccept(p.de),
        category: 'school',
        categoryLabel: 'Federmäppchen',
        unit: 'u2',
        visualHtml: schoolSvg(p.svgKey, 86)
      });
    });
    SCHOOL_BAG.forEach((s) => {
      list.push({
        id: `sb_${s.svgKey || s.en.replace(/\s+/g, '_')}`,
        en: s.en,
        de: s.de,
        accept: s.accept || [s.en],
        deAccept: buildDeAccept(s.de),
        category: 'school',
        categoryLabel: 'Schultasche',
        unit: 'u2',
        visualHtml: schoolSvg(s.svgKey, 86)
      });
    });
    return list;
  }

  global.TeachSubjects = global.TeachSubjects || {};
  global.TeachSubjects.englisch = {
    id: 'englisch',
    name: 'Englisch',
    icon: '🇬🇧',
    subtitle: 'Flex & Flory 3 · Klasse 3',
    accent: '#b83b73',
    accentDark: '#962c5b',
    accentSoft: '#fbe9f1',
    UNITS,
    TOPICS: ALL_TOPICS,
    setDifficulty,
    getDifficulty,
    questionSignature,
    diagnoseError,
    buildStep2Html,
    generateSimilarQuestion,
    generateSession,
    getVocabList
  };
})(window);
