/* ==========================================================================
   Englisch-Trainer Klasse 3 — Flex & Flory 3 (Britisches Englisch)
   Unit 1: Colours, Numbers & All about me (6 Themen)
   Unit 2: School things (5 Themen)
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
      id: 'en1_aboutme',
      title: 'All about me!',
      shortTitle: 'All about me',
      pages: 'Questions & Answers',
      desc: "What's your name? How old are you? Favourite colour & I like / I don't like.",
      badge: '💬',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'en1_anglicisms',
      title: 'We speak English!',
      shortTitle: 'Anglicisms',
      pages: 'English is everywhere',
      desc: 'Alltagswörter: skateboard, sandwich, hamburger, cupcake, teddy bear, tablet …',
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
    }
  ];

  const ALL_TOPICS = TOPICS_U1.concat(TOPICS_U2);

  /* ---------- Vokabel- & Datenlisten (exakt aus den 31 Blättern) ---------- */

  const COLOURS = [
    { en: 'red', de: 'rot', hex: '#ef4444', accept: ['red'] },
    { en: 'yellow', de: 'gelb', hex: '#eab308', accept: ['yellow'] },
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
    { a: 'blue', aHex: '#3b82f6', b: 'yellow', bHex: '#eab308', res: 'green', resHex: '#22c55e', de: 'grün', accept: ['green'] },
    { a: 'yellow', aHex: '#eab308', b: 'red', bHex: '#ef4444', res: 'orange', resHex: '#f97316', de: 'orange', accept: ['orange'] },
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
    { q: "What's your name?", a: 'My name is Tom.', de: 'Frage nach dem Namen' },
    { q: 'How old are you?', a: "I'm eight years old.", de: 'Frage nach dem Alter' },
    { q: 'How old are you?', a: "I'm nine years old.", de: 'Frage nach dem Alter' },
    { q: 'What is your favourite colour?', a: 'My favourite colour is blue.', de: 'Frage nach der Lieblingsfarbe' },
    { q: 'What is your favourite colour?', a: 'My favourite colours are pink and purple.', de: 'Frage nach den Lieblingsfarben' },
    { q: 'What do you like?', a: 'I like football and music.', de: 'Frage, was man mag' },
    { q: 'What do you like?', a: 'I like cupcakes and swimming.', de: 'Frage, was man mag' },
    { q: "What don't you like?", a: "I don't like spiders.", de: 'Frage, was man nicht mag' },
    { q: "What don't you like?", a: "I don't like ketchup.", de: 'Frage, was man nicht mag' }
  ];

  const ANGLICISMS = [
    { en: 'basketball', de: 'Basketball', icon: '🏀', accept: ['basketball'] },
    { en: 'skateboard', de: 'Skateboard', icon: '🛹', accept: ['skateboard'] },
    { en: 'sandwich', de: 'Sandwich (Dreiecksbrot)', icon: '🥪', accept: ['sandwich'] },
    { en: 'hamburger', de: 'Hamburger (rundes Brötchen)', icon: '🍔', accept: ['hamburger', 'burger'] },
    { en: 'hot dog', de: 'Hot Dog (Würstchen im Brötchen)', icon: '🌭', accept: ['hot dog', 'hotdog'] },
    { en: 'cupcake', de: 'Cupcake (Törtchen mit Haube)', icon: '🧁', accept: ['cupcake'] },
    { en: 'donut', de: 'Donut (Kringel)', icon: '🍩', accept: ['donut', 'doughnut'] },
    { en: 'popcorn', de: 'Popcorn', icon: '🍿', accept: ['popcorn'] },
    { en: 'teddy bear', de: 'Teddybär', icon: '🧸', accept: ['teddy bear', 'teddybear'] },
    { en: 'tablet', de: 'Tablet', icon: '📱', accept: ['tablet'] },
    { en: 'computer', de: 'Computer', icon: '🖥️', accept: ['computer'] },
    { en: 'T-shirt', de: 'T-Shirt', icon: '👕', accept: ['t-shirt', 'tshirt'] },
    { en: 'pullover', de: 'Pullover', icon: '🧥', accept: ['pullover'] },
    { en: 'inline-skates', de: 'Inliner / Inline-Skates', icon: '🛼', accept: ['inline-skates', 'inline skates', 'inliner'] },
    { en: 'mountain bike', de: 'Mountainbike', icon: '🚵', accept: ['mountain bike', 'mountainbike'] },
    { en: 'kiwi', de: 'Kiwi', icon: '🥝', accept: ['kiwi'] },
    { en: 'yoga', de: 'Yoga', icon: '🧘', accept: ['yoga'] },
    { en: 'ketchup', de: 'Ketchup', icon: '🍅', accept: ['ketchup'] },
    { en: 'toaster', de: 'Toaster', icon: '🍞', accept: ['toaster'] },
    { en: 'poster', de: 'Poster', icon: '🖼️', accept: ['poster'] }
  ];

  const PENCIL_CASE = [
    { en: 'ruler', de: 'Lineal', icon: '📏', accept: ['ruler'] },
    { en: 'rubber', de: 'Radiergummi', icon: '🧽', accept: ['rubber'] },
    { en: 'pencil', de: 'Bleistift', icon: '✏️', accept: ['pencil'] },
    { en: 'pencil sharpener', de: 'Anspitzer', icon: '🪚', accept: ['pencil sharpener', 'sharpener'] },
    { en: 'glue stick', de: 'Klebestift', icon: '🧴', accept: ['glue stick', 'gluestick', 'glue'] },
    { en: 'felt tip', de: 'Filzstift', icon: '🖍️', accept: ['felt tip', 'felttip', 'felt-tip'] },
    { en: 'coloured pencil', de: 'Buntstift', icon: '🎨', accept: ['coloured pencil', 'colored pencil', 'colours', 'colors'] },
    { en: 'scissors', de: 'Schere', icon: '✂️', accept: ['scissors'] },
    { en: 'pen', de: 'Füller / Kugelschreiber', icon: '🖊️', accept: ['pen'] }
  ];

  const SCHOOL_BAG = [
    { en: 'school bag', de: 'Schulranzen / Schultasche', icon: '🎒', accept: ['school bag', 'schoolbag'] },
    { en: 'lunch box', de: 'Brotdose', icon: '🍱', accept: ['lunch box', 'lunchbox'] },
    { en: 'book', de: 'Buch', icon: '📘', accept: ['book'] },
    { en: 'exercise book', de: 'Schulheft', icon: '📓', accept: ['exercise book', 'exercisebook'] },
    { en: 'pencil case', de: 'Federmäppchen', icon: '👝', accept: ['pencil case', 'pencilcase'] },
    { en: 'folder', de: 'Schnellhefter / Mappe', icon: '📂', accept: ['folder'] },
    { en: 'water bottle', de: 'Trinkflasche', icon: '🧴', accept: ['water bottle', 'waterbottle'] },
    { en: 'sticky tape', de: 'Klebeband / Tesafilm', icon: '🎞️', accept: ['sticky tape', 'stickytape'] }
  ];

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
    return `<button type="button" class="audio-play-btn" data-speech="${safe}" data-lang="en-GB" data-rate="0.86">🔊 ${label || 'Listen (Anhören)'}</button>`;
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

  function genColours(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const mode = isEasy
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
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.9rem;margin:0.4rem 0;">${swatchHtml(item.hex, item.border)} ${audioButtonHtml(item.en, 'Anhören')}</div>`,
        speechText: item.en,
        speechLang: 'en-GB',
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
      tag: 'Read and match (Colours)',
      prompt: mode === 'de_to_en'
        ? `What colour is „${item.de}“ in English?`
        : 'Look at the colour. – Welche Farbe ist das auf Englisch?',
      hint: `Tippe auf Anhören oder überlege: Wie heißt „${item.de}“ auf Englisch?`,
      visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.9rem;margin:0.4rem 0;">${swatchHtml(item.hex, item.border)} ${audioButtonHtml(item.en, 'Anhören')}</div>`,
      speechText: item.en,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle([item.en, ...distractors]),
      expected: item.en,
      explain: `${item.en} = ${item.de}.`
    };
  }

  function genNumbers(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const pool = forceTricky ? NUMBERS.filter((x) => TRICKY_NUMBERS.includes(x.n)) : NUMBERS;
    const item = pick(pool);
    const mode = isEasy
      ? pick(['word_to_digit', 'digit_to_word_mc'])
      : forceTricky
        ? pick(['digit_to_word_write', 'word_to_digit_input'])
        : pick(['word_to_digit_input', 'digit_to_word_mc', 'digit_to_word_write']);

    if (mode === 'word_to_digit_input') {
      return {
        topicId: 'en1_numbers',
        tag: 'Read and write the number',
        prompt: 'Read and write the number. – Schreibe die passende Ziffer.',
        hint: `Höre dir „${item.en}“ an und tippe die Zahl von 0 bis 20 ein.`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;"><span class="book-chip" style="font-size:1.35rem;">${item.en}</span> ${audioButtonHtml(item.en, 'Anhören')}</div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        type: 'single_number',
        expected: item.n,
        explain: `${item.en} = ${item.n}.`
      };
    }

    if (mode === 'word_to_digit') {
      const dist = shuffle(NUMBERS.filter((x) => x.n !== item.n)).slice(0, 3).map((x) => String(x.n));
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
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;"><span class="book-chip num" style="font-size:1.6rem;">${item.n}</span> ${audioButtonHtml(item.en, 'Anhören')}</div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        type: 'text_input',
        placeholder: `${item.en[0]}…`,
        expected: item.en,
        accept: [item.en],
        caseSensitive: false,
        explain: `${item.n} heißt auf Englisch „${item.en}“.`
      };
    }

    const dist = shuffle(NUMBERS.filter((x) => x.n !== item.n)).slice(0, 3).map((x) => x.en);
    return {
      topicId: 'en1_numbers',
      tag: 'Match the number word',
      prompt: 'Choose the right word! – Wie heißt diese Zahl auf Englisch?',
      hint: `Zähle im Kopf auf Englisch bis ${item.n} oder höre dir das Wort an.`,
      visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;"><span class="book-chip num" style="font-size:1.6rem;">${item.n}</span> ${audioButtonHtml(item.en, 'Anhören')}</div>`,
      speechText: item.en,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle([item.en, ...dist]),
      expected: item.en,
      explain: `${item.n} = ${item.en}.`
    };
  }

  function genNeighbours(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const mid = randInt(1, 19);
    const missingPos = pick(['left', 'center', 'right']);
    const leftWord = NUMBERS[mid - 1].en;
    const midWord = NUMBERS[mid].en;
    const rightWord = NUMBERS[mid + 1].en;
    const answerObj = missingPos === 'left' ? NUMBERS[mid - 1] : missingPos === 'center' ? NUMBERS[mid] : NUMBERS[mid + 1];

    const cL = missingPos === 'left' ? '?' : leftWord;
    const cM = missingPos === 'center' ? '?' : midWord;
    const cR = missingPos === 'right' ? '?' : rightWord;
    const tableHtml = `
      <div class="book-table" style="max-width:420px;margin:0.4rem auto;">
        <div class="book-table-head">− 1</div>
        <div class="book-table-head">Number</div>
        <div class="book-table-head">+ 1</div>
        <div class="book-table-cell"><span class="book-table-center">${cL}</span></div>
        <div class="book-table-cell"><span class="book-table-center">${cM}</span></div>
        <div class="book-table-cell"><span class="book-table-center">${cR}</span></div>
      </div>`;

    if (!isEasy && forceTricky) {
      return {
        topicId: 'en1_neighbours',
        tag: 'Number Neighbours',
        prompt: 'What number is the neighbour? – Schreibe die fehlende Zahl auf Englisch.',
        hint: `Zähle weiter: ${leftWord} (${mid - 1}) – ${midWord} (${mid}) – ${rightWord} (${mid + 1}). Anfangsbuchstabe: ${answerObj.en[0]}…`,
        visualHtml: tableHtml,
        type: 'text_input',
        placeholder: `${answerObj.en[0]}…`,
        expected: answerObj.en,
        accept: [answerObj.en],
        caseSensitive: false,
        explain: `Die Reihe lautet: ${leftWord} – ${midWord} – ${rightWord}.`
      };
    }

    const near = NUMBERS.filter((x) => x.n !== answerObj.n && Math.abs(x.n - answerObj.n) <= 4);
    const dist = shuffle(near).slice(0, 3).map((x) => x.en);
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

  function genListenNumbers(forceTricky) {
    const pool = forceTricky
      ? NUMBERS.filter((x) => [0, 2, 3, 6, 7, 12, 13, 14, 15, 16, 17, 18, 19, 20].includes(x.n))
      : NUMBERS;
    const item = pick(pool);
    return {
      topicId: 'en1_listen',
      tag: 'Listen and write the number',
      prompt: 'Listen and write the number! – Höre zu und tippe die Zahl (0–20) ein.',
      hint: `Tippe noch einmal auf „Anhören“. Achte genau auf den Unterschied z. B. bei twelve (12) / thirteen (13) oder two (2) / three (3).`,
      visualHtml: `<div style="text-align:center;margin:0.5rem 0;">${audioButtonHtml(item.en, 'Zahl anhören (en-GB)')}</div>`,
      speechText: item.en,
      speechLang: 'en-GB',
      autoSpeak: true,
      type: 'single_number',
      expected: item.n,
      explain: `Das gehörte Wort war „${item.en}“ = ${item.n}.`
    };
  }

  function genAboutMe(forceTricky) {
    const item = pick(ABOUT_ME);
    const reverse = forceTricky || Math.random() < 0.45;
    if (reverse) {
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

  function genAnglicisms(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const item = pick(ANGLICISMS);
    if (!isEasy && forceTricky) {
      return {
        topicId: 'en1_anglicisms',
        tag: 'Write Anglicisms',
        prompt: 'I speak English! – Schreibe das englische Wort.',
        hint: `Deutsch: ${item.de} · Anfang: ${firstLetterMask(item.en)}`,
        visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><div style="font-size:2.8rem;line-height:1.1;">${item.icon}</div><div style="margin-top:0.35rem;font-weight:700;color:var(--ink-soft);">${item.de}</div><div style="margin-top:0.45rem;">${audioButtonHtml(item.en, 'Anhören')}</div></div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        type: 'text_input',
        placeholder: `${item.en[0]}…`,
        expected: item.en,
        accept: item.accept,
        caseSensitive: false,
        explain: `${item.icon} ${item.de} = ${item.en}.`
      };
    }
    const dist = shuffle(ANGLICISMS.filter((x) => x.en !== item.en)).slice(0, 3).map((x) => x.en);
    return {
      topicId: 'en1_anglicisms',
      tag: 'I speak English!',
      prompt: 'What is the English word? – Welches Wort passt?',
      hint: `Schau genau hin: ${item.de}.`,
      visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><div style="font-size:2.8rem;line-height:1.1;">${item.icon}</div><div style="margin-top:0.35rem;font-weight:700;color:var(--ink-soft);">${item.de}</div><div style="margin-top:0.45rem;">${audioButtonHtml(item.en, 'Anhören')}</div></div>`,
      speechText: item.en,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle([item.en, ...dist]),
      expected: item.en,
      explain: `${item.icon} ${item.de} heißt „${item.en}“.`
    };
  }

  /* ---------- Generatoren Unit 2: School things ---------- */

  function genSchoolVocab(topicId, pool, tagLabel, forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const item = pick(pool);
    const mode = isEasy
      ? pick(['de_to_en', 'en_to_de'])
      : forceTricky
        ? pick(['write_en', 'de_to_en'])
        : pick(['de_to_en', 'en_to_de', 'write_en']);

    if (mode === 'write_en') {
      return {
        topicId,
        tag: `${tagLabel} (Write)`,
        prompt: 'Write the English word! – Schreibe das englische Wort.',
        hint: `Deutsch: ${item.de} · Hilfe: ${firstLetterMask(item.en)}`,
        visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><div style="font-size:2.6rem;line-height:1.1;">${item.icon}</div><div style="margin-top:0.35rem;font-weight:700;">${item.de}</div><div style="margin-top:0.45rem;">${audioButtonHtml(item.en, 'Anhören')}</div></div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        type: 'text_input',
        placeholder: `${item.en[0]}…`,
        expected: item.en,
        accept: item.accept,
        caseSensitive: false,
        explain: `${item.de} heißt auf Englisch „${item.en}“.`
      };
    }

    if (mode === 'en_to_de') {
      const dist = shuffle(pool.filter((x) => x.en !== item.en)).slice(0, 3).map((x) => x.de);
      return {
        topicId,
        tag: tagLabel,
        prompt: 'Read and match! – Was bedeutet dieses Wort auf Deutsch?',
        hint: `Höre dir „${item.en}“ noch einmal genau an.`,
        visualHtml: `<div style="display:flex;align-items:center;justify-content:center;gap:0.8rem;flex-wrap:wrap;margin:0.4rem 0;"><span class="book-chip" style="font-size:1.2rem;">${item.en}</span> ${audioButtonHtml(item.en, 'Anhören')}</div>`,
        speechText: item.en,
        speechLang: 'en-GB',
        type: 'multiple_choice',
        options: shuffle([item.de, ...dist]),
        expected: item.de,
        explain: `${item.en} = ${item.de}.`
      };
    }

    const dist = shuffle(pool.filter((x) => x.en !== item.en)).slice(0, 3).map((x) => x.en);
    return {
      topicId,
      tag: tagLabel,
      prompt: 'What is it in English? – Wie heißt das auf Englisch?',
      hint: `Tippe auf Anhören oder überlege: Wie heißt „${item.de}“?`,
      visualHtml: `<div style="text-align:center;margin:0.4rem 0;"><div style="font-size:2.6rem;line-height:1.1;">${item.icon}</div><div style="margin-top:0.35rem;font-weight:700;">${item.de}</div><div style="margin-top:0.45rem;">${audioButtonHtml(item.en, 'Anhören')}</div></div>`,
      speechText: item.en,
      speechLang: 'en-GB',
      type: 'multiple_choice',
      options: shuffle([item.en, ...dist]),
      expected: item.en,
      explain: `${item.de} = ${item.en}.`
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

  /* ---------- Dispatcher ---------- */

  function generateQuestion(topicId, forceTricky) {
    switch (topicId) {
      case 'en1_colours': return genColours(forceTricky);
      case 'en1_numbers': return genNumbers(forceTricky);
      case 'en1_neighbours': return genNeighbours(forceTricky);
      case 'en1_listen': return genListenNumbers(forceTricky);
      case 'en1_aboutme': return genAboutMe(forceTricky);
      case 'en1_anglicisms': return genAnglicisms(forceTricky);
      case 'en2_pencilcase': return genSchoolVocab('en2_pencilcase', PENCIL_CASE, 'In my pencil case', forceTricky);
      case 'en2_schoolbag': return genSchoolVocab('en2_schoolbag', SCHOOL_BAG, 'In my school bag', forceTricky);
      case 'en2_riddles': return genSchoolRiddles(forceTricky);
      case 'en2_scrambled': return genScrambled(forceTricky);
      case 'en2_readcount': return genReadCount(forceTricky);
      default: return genColours(false);
    }
  }

  function questionSignature(q) {
    return `${q.topicId}|${q.tag}|${q.prompt}|${q.expected}|${q.speechText || ''}`;
  }

  function pickUniqueQuestion(topicId, forceTricky, blocked) {
    let cand = null;
    for (let i = 0; i < 60; i++) {
      cand = generateQuestion(topicId, i < 20 ? forceTricky : false);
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

  function generateSession(modeId, reviewItems, excludeSet) {
    const blocked = new Set(excludeSet || []);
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
      list.push(pickUniqueQuestion(modeId, ft, blocked));
    }
    return list;
  }

  global.TeachSubjects = global.TeachSubjects || {};
  global.TeachSubjects.englisch = {
    id: 'englisch',
    name: 'Englisch',
    icon: '🇬🇧',
    subtitle: 'Flex & Flory 3 · Klasse 3',
    accent: '#4f46e5',
    accentDark: '#4338ca',
    accentSoft: '#eef2ff',
    UNITS,
    TOPICS: ALL_TOPICS,
    setDifficulty,
    getDifficulty,
    questionSignature,
    diagnoseError,
    buildStep2Html,
    generateSimilarQuestion,
    generateSession
  };
})(window);
