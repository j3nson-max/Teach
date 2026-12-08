/* ==========================================================================
   Lern-Trainer Klasse 3 — Fachmodul ENGLISCH
   Themen: Colors & Numbers, Animals, School, Body & Family, Food & Drinks,
   Listen & Match (Web Speech API en-GB)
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
      id: 'en_colors_numbers',
      title: 'Colors & Numbers',
      shortTitle: 'Colors & Numbers',
      pages: 'Englisch Kl. 3',
      desc: 'Farben und Zahlen auf Englisch hören, erkennen und schreiben.',
      badge: '123',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'en_animals',
      title: 'Animals (Tiere)',
      shortTitle: 'Animals',
      pages: 'Englisch Kl. 3',
      desc: 'Haustiere, Bauernhof- und Zootiere auf Englisch benennen.',
      badge: '🐾',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309'
    },
    {
      id: 'en_school',
      title: 'School & Classroom',
      shortTitle: 'School',
      pages: 'Englisch Kl. 3',
      desc: 'Schulsachen und wichtige Ausdrücke im Klassenzimmer.',
      badge: '🎒',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1'
    },
    {
      id: 'en_body_family',
      title: 'Body & Family',
      shortTitle: 'Body & Family',
      pages: 'Englisch Kl. 3',
      desc: 'Körperteile und Familienmitglieder sicher zuordnen.',
      badge: '👋',
      badgeBg: '#fae8ff',
      badgeColor: '#86198f'
    },
    {
      id: 'en_food',
      title: 'Food & Drinks',
      shortTitle: 'Food & Drinks',
      pages: 'Englisch Kl. 3',
      desc: 'Obst, Essen, Getränke und erste Sätze mit „I like …“.',
      badge: '🍎',
      badgeBg: '#ffedd5',
      badgeColor: '#c2410c'
    },
    {
      id: 'en_listen',
      title: 'Listen & Match (Hörverstehen)',
      shortTitle: 'Listen & Match',
      pages: 'Englisch Kl. 3',
      desc: 'Englisches Wort anhören und das richtige Bild oder Wort finden.',
      badge: '🔊',
      badgeBg: '#ccfbf1',
      badgeColor: '#0f766e'
    }
  ];

  const VOCAB = {
    en_colors_numbers: [
      { en: 'red', de: 'rot', icon: '🔴', level: 'easy' },
      { en: 'blue', de: 'blau', icon: '🔵', level: 'easy' },
      { en: 'green', de: 'grün', icon: '🟢', level: 'easy' },
      { en: 'yellow', de: 'gelb', icon: '🟡', level: 'easy' },
      { en: 'orange', de: 'orange', icon: '🟠', level: 'easy' },
      { en: 'purple', de: 'lila', icon: '🟣', level: 'normal' },
      { en: 'black', de: 'schwarz', icon: '⚫', level: 'easy' },
      { en: 'white', de: 'weiß', icon: '⚪', level: 'easy' },
      { en: 'brown', de: 'braun', icon: '🟤', level: 'normal' },
      { en: 'pink', de: 'rosa', icon: '🩷', level: 'easy' },
      { en: 'three', de: '3', icon: '3️⃣', level: 'easy' },
      { en: 'five', de: '5', icon: '5️⃣', level: 'easy' },
      { en: 'seven', de: '7', icon: '7️⃣', level: 'easy' },
      { en: 'eight', de: '8', icon: '8️⃣', level: 'normal' },
      { en: 'twelve', de: '12', icon: '12', level: 'hard' },
      { en: 'thirteen', de: '13', icon: '13', level: 'hard' },
      { en: 'fifteen', de: '15', icon: '15', level: 'hard' },
      { en: 'twenty', de: '20', icon: '20', level: 'hard' }
    ],
    en_animals: [
      { en: 'dog', de: 'Hund', icon: '🐶', level: 'easy' },
      { en: 'cat', de: 'Katze', icon: '🐱', level: 'easy' },
      { en: 'bird', de: 'Vogel', icon: '🐦', level: 'easy' },
      { en: 'fish', de: 'Fisch', icon: '🐟', level: 'easy' },
      { en: 'horse', de: 'Pferd', icon: '🐴', level: 'normal' },
      { en: 'cow', de: 'Kuh', icon: '🐄', level: 'easy' },
      { en: 'pig', de: 'Schwein', icon: '🐷', level: 'easy' },
      { en: 'sheep', de: 'Schaf', icon: '🐑', level: 'normal' },
      { en: 'rabbit', de: 'Kaninchen', icon: '🐰', level: 'normal' },
      { en: 'mouse', de: 'Maus', icon: '🐭', level: 'normal' },
      { en: 'lion', de: 'Löwe', icon: '🦁', level: 'easy' },
      { en: 'elephant', de: 'Elefant', icon: '🐘', level: 'hard' },
      { en: 'monkey', de: 'Affe', icon: '🐵', level: 'normal' },
      { en: 'frog', de: 'Frosch', icon: '🐸', level: 'easy' },
      { en: 'duck', de: 'Ente', icon: '🦆', level: 'easy' },
      { en: 'turtle', de: 'Schildkröte', icon: '🐢', level: 'hard' }
    ],
    en_school: [
      { en: 'book', de: 'Buch', icon: '📖', level: 'easy' },
      { en: 'pen', de: 'Füller / Stift', icon: '🖊️', level: 'easy' },
      { en: 'pencil', de: 'Bleistift', icon: '✏️', level: 'easy' },
      { en: 'ruler', de: 'Lineal', icon: '📏', level: 'normal' },
      { en: 'rubber', de: 'Radiergummi', icon: '🧽', level: 'hard' },
      { en: 'schoolbag', de: 'Schulranzen', icon: '🎒', level: 'normal' },
      { en: 'scissors', de: 'Schere', icon: '✂️', level: 'hard' },
      { en: 'glue', de: 'Kleber', icon: '🧴', level: 'normal' },
      { en: 'chair', de: 'Stuhl', icon: '🪑', level: 'easy' },
      { en: 'table', de: 'Tisch', icon: '🪵', level: 'easy' },
      { en: 'teacher', de: 'Lehrer/in', icon: '👩‍🏫', level: 'normal' },
      { en: 'pencil case', de: 'Federmäppchen', icon: '👝', level: 'hard' }
    ],
    en_body_family: [
      { en: 'head', de: 'Kopf', icon: '🙂', level: 'easy' },
      { en: 'eye', de: 'Auge', icon: '👁️', level: 'easy' },
      { en: 'ear', de: 'Ohr', icon: '👂', level: 'easy' },
      { en: 'nose', de: 'Nase', icon: '👃', level: 'easy' },
      { en: 'mouth', de: 'Mund', icon: '👄', level: 'normal' },
      { en: 'hand', de: 'Hand', icon: '✋', level: 'easy' },
      { en: 'foot', de: 'Fuß', icon: '🦶', level: 'easy' },
      { en: 'arm', de: 'Arm', icon: '💪', level: 'easy' },
      { en: 'leg', de: 'Bein', icon: '🦵', level: 'easy' },
      { en: 'mum', de: 'Mama', icon: '👩', level: 'easy' },
      { en: 'dad', de: 'Papa', icon: '👨', level: 'easy' },
      { en: 'sister', de: 'Schwester', icon: '👧', level: 'normal' },
      { en: 'brother', de: 'Bruder', icon: '👦', level: 'normal' },
      { en: 'grandma', de: 'Oma', icon: '👵', level: 'normal' },
      { en: 'grandpa', de: 'Opa', icon: '👴', level: 'normal' }
    ],
    en_food: [
      { en: 'apple', de: 'Apfel', icon: '🍎', level: 'easy' },
      { en: 'banana', de: 'Banane', icon: '🍌', level: 'easy' },
      { en: 'bread', de: 'Brot', icon: '🍞', level: 'easy' },
      { en: 'cheese', de: 'Käse', icon: '🧀', level: 'normal' },
      { en: 'milk', de: 'Milch', icon: '🥛', level: 'easy' },
      { en: 'water', de: 'Wasser', icon: '💧', level: 'easy' },
      { en: 'cake', de: 'Kuchen', icon: '🍰', level: 'easy' },
      { en: 'egg', de: 'Ei', icon: '🥚', level: 'easy' },
      { en: 'strawberry', de: 'Erdbeere', icon: '🍓', level: 'hard' },
      { en: 'ice cream', de: 'Eis', icon: '🍦', level: 'normal' },
      { en: 'pizza', de: 'Pizza', icon: '🍕', level: 'easy' },
      { en: 'carrot', de: 'Karotte', icon: '🥕', level: 'normal' }
    ]
  };

  const ALL_VOCAB = [].concat(
    VOCAB.en_colors_numbers,
    VOCAB.en_animals,
    VOCAB.en_school,
    VOCAB.en_body_family,
    VOCAB.en_food
  );

  function filterByDifficulty(list, forceTricky) {
    if (currentDifficulty === 'easy') {
      const easy = list.filter((w) => w.level === 'easy');
      return easy.length >= 4 ? easy : list;
    }
    if (forceTricky || currentDifficulty === 'hard') {
      const harder = list.filter((w) => w.level !== 'easy');
      return harder.length >= 4 ? harder : list;
    }
    return list;
  }

  function genVocabQuestion(topicId, forceTricky) {
    const fullList = VOCAB[topicId] || VOCAB.en_animals;
    const pool = filterByDifficulty(fullList, forceTricky);
    const item = pick(pool);
    const distractors = shuffle(fullList.filter((w) => w.en !== item.en)).slice(0, 3);

    // Auf Knifflig oder gelegentlich auf Buch-Niveau: kurzes englisches Wort eintippen!
    const canType = item.en.indexOf(' ') === -1;
    const doType = canType && (currentDifficulty === 'hard' ? Math.random() < 0.45 : forceTricky && Math.random() < 0.25);

    if (doType) {
      return {
        topicId,
        tag: TOPICS.find((t) => t.id === topicId).shortTitle,
        prompt: 'Wie heißt das auf Englisch? Tippe das Wort ein.',
        hint: `Es beginnt mit „${item.en[0]}“ und hat ${item.en.length} Buchstaben.`,
        speechText: item.en,
        speechLang: 'en-GB',
        visualHtml: `
          <div class="audio-prompt-card">
            <div class="vocab-big-icon" aria-hidden="true">${item.icon}</div>
            <div class="vocab-big-label">${item.de}</div>
            <button type="button" class="btn btn-quiet audio-play-btn" data-speech="${item.en}" data-lang="en-GB" data-rate="0.85">🔊 Englisch anhören</button>
          </div>
        `,
        type: 'text_input',
        caseSensitive: false,
        placeholder: 'English word',
        expected: item.en,
        explain: `${item.icon} ${item.de} = ${item.en}.`
      };
    }

    // Richtung: 50% Bild+Deutsch → Englisch, 50% Englisch+Audio → Deutsch
    const askEnglish = Math.random() < 0.55;
    if (askEnglish) {
      const choices = shuffle([item].concat(distractors)).map((w) => ({
        val: w.en,
        label: w.en
      }));
      return {
        topicId,
        tag: TOPICS.find((t) => t.id === topicId).shortTitle,
        prompt: 'Wie heißt das auf Englisch?',
        hint: `Sprich die Wörter leise mit: ${item.de} (${item.icon}).`,
        visualHtml: `
          <div class="story-card vocab-card">
            <span class="vocab-big-icon" aria-hidden="true">${item.icon}</span>
            <span class="vocab-big-label">${item.de}</span>
          </div>
        `,
        type: 'multiple_choice',
        choices,
        expected: item.en,
        explain: `${item.icon} ${item.de} heißt auf Englisch „${item.en}“.`
      };
    }

    const choices = shuffle([item].concat(distractors)).map((w) => ({
      val: w.de,
      label: `${w.icon} ${w.de}`
    }));
    return {
      topicId,
      tag: TOPICS.find((t) => t.id === topicId).shortTitle,
      prompt: 'Was bedeutet dieses englische Wort?',
      hint: 'Tippe auf „🔊 Anhören“, um die Aussprache zu hören!',
      speechText: item.en,
      speechLang: 'en-GB',
      visualHtml: `
        <div class="audio-prompt-card">
          <div class="vocab-big-label"><strong>${item.en}</strong></div>
          <button type="button" class="btn btn-quiet audio-play-btn" data-speech="${item.en}" data-lang="en-GB" data-rate="0.85">🔊 Anhören</button>
        </div>
      `,
      type: 'multiple_choice',
      choices,
      expected: item.de,
      explain: `„${item.en}“ bedeutet ${item.icon} ${item.de}.`
    };
  }

  function genListenQuestion(forceTricky) {
    const pool = filterByDifficulty(ALL_VOCAB, forceTricky);
    const item = pick(pool);
    const distractors = shuffle(ALL_VOCAB.filter((w) => w.en !== item.en)).slice(0, 3);
    const choices = shuffle([item].concat(distractors)).map((w) => ({
      val: w.en,
      label: `${w.icon} ${w.de}`
    }));

    return {
      topicId: 'en_listen',
      tag: 'Listen & Match',
      prompt: 'Höre genau zu! Welches Bild passt?',
      hint: `Tippe auf „🐢 Langsam“, um das Wort noch deutlicher zu hören. (Anfangsbuchstabe: ${item.en[0].toUpperCase()})`,
      speechText: item.en,
      speechLang: 'en-GB',
      visualHtml: `
        <div class="audio-prompt-card">
          <div class="audio-btn-row">
            <button type="button" class="btn btn-primary audio-play-btn" data-speech="${item.en}" data-lang="en-GB" data-rate="0.88">🔊 Anhören</button>
            <button type="button" class="btn btn-quiet audio-play-btn" data-speech="${item.en}" data-lang="en-GB" data-rate="0.6">🐢 Langsam</button>
          </div>
        </div>
      `,
      type: 'multiple_choice',
      choices,
      expected: item.en,
      explain: `Das Wort war „${item.en}“ → ${item.icon} ${item.de}.`
    };
  }

  function diagnoseError(q, input) {
    if (q.type === 'text_input' && input && typeof input.text === 'string') {
      const exp = String(q.expected);
      return `Fast! Das englische Wort hat ${exp.length} Buchstaben und beginnt mit „${exp[0]}“.`;
    }
    return q.hint || 'Höre noch einmal genau hin und probiere es ein zweites Mal!';
  }

  function buildStep2Html(q) {
    if (!q) return '';
    if (q.type === 'text_input' && typeof q.expected === 'string') {
      const w = q.expected;
      const masked = w[0] + ' ' + '_ '.repeat(Math.max(1, w.length - 2)).trim() + (w.length > 2 ? ' ' + w[w.length - 1] : '');
      return `<div class="hint-step2"><strong>Buchstaben-Hilfe:</strong> <strong class="num">${masked}</strong> (${w.length} Buchstaben)</div>`;
    }
    if (q.speechText) {
      return `<div class="hint-step2"><strong>Tipp:</strong> Das gesuchte englische Wort beginnt mit <strong>„${q.speechText[0].toUpperCase()}“</strong>.</div>`;
    }
    return '';
  }

  function generateQuestion(topicId, forceTricky) {
    const q = topicId === 'en_listen'
      ? genListenQuestion(forceTricky)
      : genVocabQuestion(topicId, forceTricky);
    q.ref = 'Englisch Klasse 3';
    q.exampleHtml = '';
    return q;
  }

  function questionSignature(q) {
    return [q.topicId || '', q.tag || '', q.prompt || '', JSON.stringify(q.expected), q.type || ''].join('|');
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
  global.TeachSubjects.englisch = {
    id: 'englisch',
    name: 'Englisch',
    icon: '🇬🇧',
    subtitle: 'Vokabeln & Hörverstehen · Klasse 3',
    accent: '#0f766e',
    accentDark: '#115e59',
    accentSoft: '#f0fdfa',
    UNITS: [
      {
        id: 'englisch_a1',
        title: 'Unit 1: Basics & Everyday Words',
        shortTitle: 'Unit 1',
        subtitle: 'Unit 1 · Vokabeln & Hörverstehen · Klasse 3',
        storageBucket: 'englisch',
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
