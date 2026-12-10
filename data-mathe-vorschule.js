/* ==========================================================================
   Mathe-Trainer — Kita · Vorschule (5–6 Jahre)
   Zahlenraum 0–10 (auf „Knifflig“ sanft bis 20)
   Vorlesen auf Knopfdruck (🔊) · ausschließlich großes Antippen (Multiple Choice)
   6 Themen: Zählen, Vergleichen, Zahlenreihe, Erstes Plus/Minus, Formen & Muster,
             Groß/Klein · Lang/Kurz · Position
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

  const TOPICS = [
    {
      id: 'mv_count',
      title: 'Zählen & Mengen',
      shortTitle: 'Zählen',
      pages: 'Kita · Vorschule · Mengen',
      desc: 'Bilder, Würfelaugen und Fingerbilder zählen und die passende Zahl antippen.',
      badge: '🎲',
      badgeBg: '#fce7f3',
      badgeColor: '#be185d'
    },
    {
      id: 'mv_compare',
      title: 'Mehr, weniger oder gleich viel',
      shortTitle: 'Mehr / Weniger',
      pages: 'Kita · Vorschule · Vergleichen',
      desc: 'Zwei Bilder vergleichen: Wo sind mehr, wo sind weniger oder gleich viele?',
      badge: '⚖️',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1'
    },
    {
      id: 'mv_sequence',
      title: 'Zahlenreihe & Nachbarn',
      shortTitle: 'Zahlenzug',
      pages: 'Kita · Vorschule · Reihenfolge',
      desc: 'Welche Zahl fehlt im Zahlenzug? Was kommt direkt davor oder danach?',
      badge: '🚂',
      badgeBg: '#fef3c7',
      badgeColor: '#b45309'
    },
    {
      id: 'mv_plusminus',
      title: 'Erstes Plus bis 10',
      shortTitle: 'Plus bis 10',
      pages: 'Kita · Vorschule · Addition bis 10',
      desc: 'Zusammenzählen bis 10 mit bunten Bildern, Würfeln und Ergänzen (ohne Minus).',
      badge: '🍎',
      badgeBg: '#dcfce7',
      badgeColor: '#15803d'
    },
    {
      id: 'mv_shapes',
      title: 'Formen & Muster',
      shortTitle: 'Formen & Muster',
      pages: 'Kita · Vorschule · Geometrie & Logik',
      desc: 'Kreis, Dreieck, Quadrat, Rechteck erkennen und bunte Muster fortsetzen.',
      badge: '🔺',
      badgeBg: '#ede9fe',
      badgeColor: '#6d28d9'
    },
    {
      id: 'mv_size_pos',
      title: 'Groß, Lang & Position',
      shortTitle: 'Größe & Lage',
      pages: 'Kita · Vorschule · Vergleichen & Raum',
      desc: 'Höher oder niedriger? Länger oder kürzer? Schwerer? Wo ist der Ball?',
      badge: '📏',
      badgeBg: '#ffedd5',
      badgeColor: '#c2410c'
    }
  ];

  /* ---------- Helfer ---------- */

  function audioButtonHtml() {
    return '';
  }

  function numberChoices(ans, minVal, maxVal) {
    const set = new Set([ans]);
    const offsets = shuffle([-3, -2, -1, 1, 2, 3, -4, 4]);
    for (const d of offsets) {
      if (set.size >= 4) break;
      const cand = ans + d;
      if (cand >= minVal && cand <= maxVal) set.add(cand);
    }
    let fallback = minVal;
    while (set.size < 4 && fallback <= maxVal) {
      set.add(fallback);
      fallback += 1;
    }
    return shuffle([...set].map(String));
  }

  function dieSvg(n) {
    const dots = {
      1: [[32, 32]],
      2: [[18, 18], [46, 46]],
      3: [[18, 18], [32, 32], [46, 46]],
      4: [[18, 18], [46, 18], [18, 46], [46, 46]],
      5: [[18, 18], [46, 18], [32, 32], [18, 46], [46, 46]],
      6: [[18, 16], [46, 16], [18, 32], [46, 32], [18, 48], [46, 48]]
    }[n] || [[32, 32]];
    return `<svg viewBox="0 0 64 64" width="76" height="76" style="display:inline-block;vertical-align:middle;" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="12" fill="#ffffff" stroke="#334155" stroke-width="3"/>
      ${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.6" fill="var(--accent)"/>`).join('')}
    </svg>`;
  }

  function tenFrameDotsHtml(count, emoji) {
    // Klare 5er-Zeilen (wie im Kita-/Vorschul-Rechenschiffchen)
    const rows = [];
    for (let i = 0; i < count; i += 5) {
      const sliceLen = Math.min(5, count - i);
      rows.push(
        `<div style="display:flex;justify-content:center;gap:0.45rem;margin:0.2rem 0;">${
          Array(sliceLen).fill(`<span style="font-size:2.1rem;line-height:1.15;">${emoji}</span>`).join('')
        }</div>`
      );
    }
    return `<div style="display:inline-block;background:var(--bg-soft);border:2px solid var(--line);border-radius:16px;padding:0.65rem 1rem;">${rows.join('')}</div>`;
  }

  function fingerVisualHtml(n) {
    // Zeigt 1–10 erhobene Finger als klare 5er-Hand-Blöcke (sofort zählbar für 5-Jährige)
    const left = Math.min(5, n);
    const right = Math.max(0, n - 5);
    const hand = (raised) => {
      let fingers = '';
      for (let i = 0; i < 5; i++) {
        const up = i < raised;
        const x = 14 + i * 13;
        const h = up ? (i === 0 ? 22 : i === 2 ? 32 : 28) : 10;
        const y = 44 - h;
        fingers += `<rect x="${x}" y="${y}" width="10" height="${h}" rx="5" fill="${up ? '#fde2c4' : '#e2e8f0'}" stroke="${up ? '#9a3412' : '#94a3b8'}" stroke-width="2"/>`;
      }
      return `<svg viewBox="0 0 92 78" width="96" height="80" style="display:inline-block;vertical-align:middle;" aria-hidden="true">
        ${fingers}
        <rect x="14" y="40" width="62" height="28" rx="12" fill="#fde2c4" stroke="#9a3412" stroke-width="2.2"/>
      </svg>`;
    };
    return `<div style="display:flex;justify-content:center;align-items:center;gap:0.6rem;flex-wrap:wrap;">${hand(left)}${right > 0 ? hand(right) : ''}</div>`;
  }

  const COUNT_OBJS = [
    { icon: '🍎', name: 'Äpfel' },
    { icon: '⭐', name: 'Sterne' },
    { icon: '🎈', name: 'Luftballons' },
    { icon: '🐶', name: 'Hunde' },
    { icon: '🦋', name: 'Schmetterlinge' },
    { icon: '🍓', name: 'Erdbeeren' },
    { icon: '🚗', name: 'Autos' },
    { icon: '🐟', name: 'Fische' },
    { icon: '🌼', name: 'Blumen' }
  ];

  /* ---------- 1. Zählen & Mengen (mv_count) ---------- */

  function genCount(forceTricky) {
    const isEasy = currentDifficulty === 'easy';
    const isHard = currentDifficulty === 'hard';
    const mode = isEasy
      ? pick(['emoji', 'emoji', 'die', 'finger'])
      : isHard || forceTricky
        ? pick(['emoji', 'double_die', 'finger'])
        : pick(['emoji', 'die', 'double_die', 'finger']);

    if (mode === 'die') {
      const n = randInt(1, 6);
      const speech = 'Wie viele Punkte zeigt der Würfel?';
      return {
        topicId: 'mv_count',
        tag: 'Würfel zählen',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: 'Tippe jeden Punkt auf dem Würfel einmal mit dem Finger an und zähle laut mit.',
        visualHtml: `${audioButtonHtml(speech)}<div style="text-align:center;margin:0.3rem 0;">${dieSvg(n)}</div>`,
        type: 'multiple_choice',
        options: numberChoices(n, 1, 6),
        expected: String(n),
        explain: `Auf dem Würfel sind genau ${n} Punkte.`
      };
    }

    if (mode === 'double_die') {
      const a = randInt(1, 6);
      const b = randInt(1, isHard ? 6 : 4);
      const sum = a + b;
      const speech = 'Wie viele Punkte sind auf beiden Würfeln zusammen?';
      return {
        topicId: 'mv_count',
        tag: 'Zwei Würfel zählen',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: `Links sind ${a} Punkte. Zähle einfach die Punkte rechts weiter!`,
        visualHtml: `${audioButtonHtml(speech)}<div style="display:flex;justify-content:center;align-items:center;gap:0.8rem;margin:0.3rem 0;">${dieSvg(a)}${dieSvg(b)}</div>`,
        type: 'multiple_choice',
        options: numberChoices(sum, 2, 12),
        expected: String(sum),
        explain: `${a} Punkte und ${b} Punkte sind zusammen ${sum}.`
      };
    }

    if (mode === 'finger') {
      const n = isEasy ? randInt(1, 5) : randInt(1, 10);
      const speech = 'Wie viele Finger werden hier hochgehalten?';
      return {
        topicId: 'mv_count',
        tag: 'Fingerbilder zählen',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: n > 5 ? 'Eine ganze Hand hat 5 Finger. Zähle an der zweiten Hand weiter!' : 'Zähle alle ausgestreckten Finger.',
        visualHtml: `${audioButtonHtml(speech)}${fingerVisualHtml(n)}`,
        type: 'multiple_choice',
        options: numberChoices(n, 1, 10),
        expected: String(n),
        explain: `Es werden genau ${n} Finger hochgehalten.`
      };
    }

    const obj = pick(COUNT_OBJS);
    const maxN = isEasy ? 6 : isHard ? 18 : 10;
    const minN = isHard ? 6 : 1;
    const n = randInt(minN, maxN);
    const speech = `Wie viele ${obj.name} siehst du hier?`;
    return {
      topicId: 'mv_count',
      tag: 'Bilder zählen',
      prompt: speech,
      speechText: speech,
      speechLang: 'de-DE',
      hint: `Zähle die ${obj.name} Reihe für Reihe (in einer vollen Reihe sind immer 5).`,
      visualHtml: `${audioButtonHtml(speech)}<div style="text-align:center;">${tenFrameDotsHtml(n, obj.icon)}</div>`,
      type: 'multiple_choice',
      options: numberChoices(n, 1, Math.max(10, maxN)),
      expected: String(n),
      explain: `Es sind genau ${n} ${obj.name}.`
    };
  }

  /* ---------- 2. Mehr, weniger oder gleich viel (mv_compare) ---------- */

  function genCompare() {
    const isEasy = currentDifficulty === 'easy';
    const isHard = currentDifficulty === 'hard';
    const obj = pick(COUNT_OBJS);
    const maxN = isEasy ? 6 : isHard ? 12 : 9;
    let left = randInt(1, maxN);
    let right = randInt(1, maxN);
    const makeEqual = Math.random() < 0.25;
    if (makeEqual) {
      right = left;
    } else if (left === right) {
      right = left < maxN ? left + 1 : left - 1;
    }

    const askLess = !makeEqual && Math.random() < 0.45;
    const speech = askLess
      ? `Wo sind weniger ${obj.name}?`
      : `Wo sind mehr ${obj.name} – oder sind es gleich viele?`;
    const expected =
      left === right
        ? '⚖️ Gleich viele'
        : askLess
          ? (left < right ? '⬅️ Links' : '➡️ Rechts')
          : (left > right ? '⬅️ Links' : '➡️ Rechts');

    const box = (title, n) => `
      <div style="flex:1;min-width:130px;max-width:210px;background:var(--bg-soft);border:2px solid var(--line);border-radius:16px;padding:0.55rem 0.6rem;text-align:center;">
        <div style="font-size:0.82rem;font-weight:800;color:var(--ink-soft);margin-bottom:0.35rem;">${title}</div>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.25rem;font-size:1.75rem;line-height:1.15;">
          ${Array(n).fill(`<span>${obj.icon}</span>`).join('')}
        </div>
      </div>`;

    return {
      topicId: 'mv_compare',
      tag: askLess ? 'Wo sind weniger?' : 'Mehr oder gleich viel?',
      prompt: speech,
      speechText: speech,
      speechLang: 'de-DE',
      hint: `Zähle erst links (${left}), dann rechts (${right}) und vergleiche beide Seiten.`,
      visualHtml: `${audioButtonHtml(speech)}<div style="display:flex;justify-content:center;align-items:stretch;gap:0.75rem;flex-wrap:wrap;">${box('⬅️ Links', left)}${box('Rechts ➡️', right)}</div>`,
      type: 'multiple_choice',
      options: ['⬅️ Links', '⚖️ Gleich viele', '➡️ Rechts'],
      expected,
      explain: `Links sind ${left} ${obj.name}, rechts sind ${right} ${obj.name} → ${expected}.`
    };
  }

  /* ---------- 3. Zahlenreihe & Nachbarn (mv_sequence) ---------- */

  function trainHtml(cells) {
    const wagons = cells
      .map((val, idx) => {
        const isQ = val === '?';
        const bg = isQ ? 'var(--accent-soft)' : '#ffffff';
        const col = isQ ? 'var(--accent)' : 'var(--ink)';
        const border = isQ ? '2.5px dashed var(--accent)' : '2px solid var(--line-strong)';
        return `
          <div style="display:flex;align-items:center;">
            ${idx > 0 ? '<span style="font-weight:900;color:var(--ink-faint);margin:0 0.15rem;">–</span>' : ''}
            <div style="min-width:48px;height:52px;border-radius:14px;background:${bg};border:${border};display:flex;align-items:center;justify-content:center;font-size:1.45rem;font-weight:900;color:${col};box-shadow:0 3px 0 rgba(0,0,0,0.06);">${val}</div>
          </div>`;
      })
      .join('');
    return `<div style="display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:0.2rem;margin:0.45rem 0;">
      <span style="font-size:1.85rem;margin-right:0.25rem;" aria-hidden="true">🚂</span>${wagons}
    </div>`;
  }

  function genSequence() {
    const isEasy = currentDifficulty === 'easy';
    const isHard = currentDifficulty === 'hard';
    const maxN = isEasy ? 8 : isHard ? 20 : 10;
    const mode = pick(['train_gap', 'after', 'before']);

    if (mode === 'after') {
      const n = randInt(isEasy ? 1 : 0, maxN - 1);
      const ans = n + 1;
      const speech = `Welche Zahl kommt direkt nach der ${n}?`;
      return {
        topicId: 'mv_sequence',
        tag: 'Zahl danach',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: `Zähle einfach eins weiter: ${n} … und dann?`,
        visualHtml: `${audioButtonHtml(speech)}${trainHtml([n, '?'])}`,
        type: 'multiple_choice',
        options: numberChoices(ans, 0, maxN),
        expected: String(ans),
        explain: `Direkt nach der ${n} kommt die ${ans}.`
      };
    }

    if (mode === 'before') {
      const n = randInt(isEasy ? 2 : 1, maxN);
      const ans = n - 1;
      const speech = `Welche Zahl kommt direkt vor der ${n}?`;
      return {
        topicId: 'mv_sequence',
        tag: 'Zahl davor',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: `Zähle bis ${n}: Welche Zahl sagst du genau davor?`,
        visualHtml: `${audioButtonHtml(speech)}${trainHtml(['?', n])}`,
        type: 'multiple_choice',
        options: numberChoices(ans, 0, maxN),
        expected: String(ans),
        explain: `Direkt vor der ${n} kommt die ${ans}.`
      };
    }

    const start = randInt(isEasy ? 1 : 0, maxN - 3);
    const seq = [start, start + 1, start + 2, start + 3];
    const gapIdx = randInt(1, 2);
    const ans = seq[gapIdx];
    const shown = seq.map((v, i) => (i === gapIdx ? '?' : v));
    const speech = 'Welche Zahl fehlt im Zahlenzug?';
    return {
      topicId: 'mv_sequence',
      tag: 'Zahlenzug',
      prompt: speech,
      speechText: speech,
      speechLang: 'de-DE',
      hint: `Lies den Zug laut von links nach rechts: ${start}, ${gapIdx === 1 ? '…' : start + 1}, …`,
      visualHtml: `${audioButtonHtml(speech)}${trainHtml(shown)}`,
      type: 'multiple_choice',
      options: numberChoices(ans, 0, maxN),
      expected: String(ans),
      explain: `Die richtige Reihe ist: ${seq.join(' – ')}.`
    };
  }

  /* ---------- 4. Erstes Plus bis 10 (mv_plusminus) ---------- */

  function genPlusMinus() {
    const isEasy = currentDifficulty === 'easy';
    const isHard = currentDifficulty === 'hard';
    const maxSum = isEasy ? 6 : 10;
    const obj = pick(COUNT_OBJS);

    const mode = isEasy
      ? 'pictures'
      : isHard
        ? pick(['pictures', 'dice', 'fillup', 'fillup'])
        : pick(['pictures', 'pictures', 'dice']);

    if (mode === 'dice') {
      const a = randInt(1, 6);
      const b = randInt(1, Math.min(6, 10 - a));
      const ans = a + b;
      const speech = `${a} plus ${b}. Wie viele Würfelpunkte sind es zusammen?`;
      return {
        topicId: 'mv_plusminus',
        tag: 'Würfel-Plus',
        prompt: `${a} + ${b} = ?  Wie viele Punkte sind es zusammen?`,
        speechText: speech,
        speechLang: 'de-DE',
        hint: `Zähle erst die ${a} Punkte auf dem linken Würfel und zähle dann rechts weiter!`,
        visualHtml: `${audioButtonHtml(speech)}<div style="display:flex;justify-content:center;align-items:center;gap:0.65rem;flex-wrap:wrap;margin:0.35rem 0;">${dieSvg(a)}<span style="font-size:1.85rem;font-weight:900;color:var(--accent);">+</span>${dieSvg(b)}<span style="font-size:1.85rem;font-weight:900;color:var(--ink-soft);">= ?</span></div>`,
        type: 'multiple_choice',
        options: numberChoices(ans, 2, 10),
        expected: String(ans),
        explain: `${a} + ${b} = ${ans} Punkte.`
      };
    }

    if (mode === 'fillup') {
      const target = Math.random() < 0.65 ? 10 : randInt(6, 9);
      const a = randInt(1, target - 1);
      const ans = target - a;
      const speech = `${a} plus wie viel ist ${target}? Wie viele ${obj.name} fehlen?`;
      const slots = Array.from({ length: target }, (_, i) => {
        if (i < a) {
          return `<span style="width:42px;height:42px;border-radius:10px;background:#ffffff;border:2px solid var(--line-strong);display:inline-flex;align-items:center;justify-content:center;font-size:1.6rem;">${obj.icon}</span>`;
        }
        return `<span style="width:42px;height:42px;border-radius:10px;background:var(--accent-soft);border:2px dashed var(--accent);display:inline-flex;align-items:center;justify-content:center;font-size:1.15rem;font-weight:900;color:var(--accent);">?</span>`;
      });
      const row1 = slots.slice(0, 5).join('');
      const row2 = slots.slice(5).join('');
      return {
        topicId: 'mv_plusminus',
        tag: 'Wie viel fehlt? (bis 10)',
        prompt: `${a} + ? = ${target}  Wie viele ${obj.name} fehlen?`,
        speechText: speech,
        speechLang: 'de-DE',
        hint: `Zähle einfach alle leeren Kästchen mit dem Fragezeichen (?)!`,
        visualHtml: `${audioButtonHtml(speech)}<div style="text-align:center;"><div style="display:inline-flex;flex-direction:column;gap:0.4rem;background:var(--bg-soft);border:2px solid var(--line);border-radius:16px;padding:0.65rem 0.8rem;"><div style="display:flex;justify-content:center;gap:0.35rem;">${row1}</div>${row2 ? `<div style="display:flex;justify-content:center;gap:0.35rem;">${row2}</div>` : ''}</div></div>`,
        type: 'multiple_choice',
        options: numberChoices(ans, 1, 9),
        expected: String(ans),
        explain: `${a} + ${ans} = ${target}. Es fehlen genau ${ans} ${obj.name}.`
      };
    }

    const a = randInt(1, Math.min(maxSum - 1, 6));
    const b = randInt(1, maxSum - a);
    const ans = a + b;
    const speech = `${a} ${obj.name} plus ${b} ${obj.name}. Wie viele sind es zusammen?`;
    const group = (count) => `
      <div style="background:var(--bg-soft);border:2px solid var(--line);border-radius:14px;padding:0.45rem 0.65rem;text-align:center;">
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.2rem;max-width:165px;font-size:1.75rem;line-height:1.15;">
          ${Array(count).fill(`<span>${obj.icon}</span>`).join('')}
        </div>
        <div style="font-weight:900;font-size:1rem;color:var(--ink-soft);margin-top:0.2rem;">${count}</div>
      </div>`;
    return {
      topicId: 'mv_plusminus',
      tag: 'Erstes Plus',
      prompt: `${a} + ${b} = ?  Wie viele ${obj.name} sind es zusammen?`,
      speechText: speech,
      speechLang: 'de-DE',
      hint: `Zähle alle ${obj.name} aus beiden Kästchen zusammen.`,
      visualHtml: `${audioButtonHtml(speech)}<div style="display:flex;justify-content:center;align-items:center;gap:0.55rem;flex-wrap:wrap;">${group(a)}<span style="font-size:1.8rem;font-weight:900;color:var(--accent);">+</span>${group(b)}<span style="font-size:1.8rem;font-weight:900;color:var(--ink-soft);">= ?</span></div>`,
      type: 'multiple_choice',
      options: numberChoices(ans, 2, maxSum),
      expected: String(ans),
      explain: `${a} + ${b} = ${ans} ${obj.name}.`
    };
  }

  /* ---------- 5. Formen & Muster (mv_shapes) ---------- */

  const SHAPES = [
    {
      label: '⭕ Kreis',
      name: 'Kreis',
      hint: 'Ein Kreis ist ganz rund und hat keine Ecken.',
      svg: '<circle cx="50" cy="50" r="36" fill="#ec4899" stroke="#9d174d" stroke-width="3.5"/>'
    },
    {
      label: '🔺 Dreieck',
      name: 'Dreieck',
      hint: 'Zähle die Ecken: Ein Dreieck hat genau 3 Ecken.',
      svg: '<polygon points="50,14 88,82 12,82" fill="#f59e0b" stroke="#b45309" stroke-width="3.5" stroke-linejoin="round"/>'
    },
    {
      label: '🟥 Quadrat',
      name: 'Quadrat',
      hint: 'Alle 4 Seiten sind genau gleich lang!',
      svg: '<rect x="18" y="18" width="64" height="64" rx="3" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3.5"/>'
    },
    {
      label: '▬ Rechteck',
      name: 'Rechteck',
      hint: 'Es hat 4 Ecken, aber zwei Seiten sind lang und zwei Seiten sind kurz.',
      svg: '<rect x="8" y="28" width="84" height="44" rx="3" fill="#22c55e" stroke="#15803d" stroke-width="3.5"/>'
    },
    {
      label: '⭐ Stern',
      name: 'Stern',
      hint: 'Ein Stern hat viele Spitzen und funkelt am Himmel.',
      svg: '<polygon points="50,10 61,36 90,38 68,56 75,85 50,69 25,85 32,56 10,38 39,36" fill="#facc15" stroke="#a16207" stroke-width="3" stroke-linejoin="round"/>'
    },
    {
      label: '❤️ Herz',
      name: 'Herz',
      hint: 'Das ist die Form der Liebe – ein Herz!',
      svg: '<path d="M50 84 C20 62 10 46 10 32 C10 19 20 12 31 12 C40 12 46 18 50 24 C54 18 60 12 69 12 C80 12 90 19 90 32 C90 46 80 62 50 84 Z" fill="#ef4444" stroke="#991b1b" stroke-width="3.5" stroke-linejoin="round"/>'
    }
  ];

  const PATTERN_SETS = [
    ['🔴', '🔵', '🟡', '🟢'],
    ['⭐', '🌙', '☀️', '☁️'],
    ['🍎', '🍌', '🍓', '🍐'],
    ['🐶', '🐱', '🐰', '🐸'],
    ['🔺', '🟦', '🟡', '🟣']
  ];

  function genShapes() {
    const isEasy = currentDifficulty === 'easy';
    const isHard = currentDifficulty === 'hard';
    const isPattern = Math.random() < 0.5;

    if (!isPattern) {
      const item = pick(SHAPES);
      const dist = shuffle(SHAPES.filter((s) => s.label !== item.label)).slice(0, 3).map((s) => s.label);
      const speech = 'Welche Form siehst du hier?';
      return {
        topicId: 'mv_shapes',
        tag: 'Formen erkennen',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: item.hint,
        visualHtml: `${audioButtonHtml(speech)}<div style="text-align:center;margin:0.3rem 0;"><svg viewBox="0 0 100 100" width="118" height="118" style="display:inline-block;" aria-hidden="true">${item.svg}</svg></div>`,
        type: 'multiple_choice',
        options: shuffle([item.label, ...dist]),
        expected: item.label,
        explain: `Diese Form ist ein ${item.name}.`
      };
    }

    const set = shuffle(pick(PATTERN_SETS));
    const [a, b, c, d] = set;
    let seq, ans, hint;
    if (isEasy) {
      // ABAB?
      seq = [a, b, a, b, a];
      ans = b;
      hint = `Schau genau hin: Es wechselt immer zwischen ${a} und ${b}!`;
    } else if (isHard) {
      // ABCABC? oder AABB?
      if (Math.random() < 0.55) {
        seq = [a, b, c, a, b];
        ans = c;
        hint = `Das Muster wiederholt sich in 3er-Schritten: ${a}, ${b}, ${c}!`;
      } else {
        seq = [a, a, b, b, a];
        ans = a;
        hint = `Jedes Zeichen kommt immer zweimal hintereinander vor!`;
      }
    } else {
      // Normal: ABAB? oder AAB?
      if (Math.random() < 0.55) {
        seq = [a, b, a, b];
        ans = a;
        hint = `Immer abwechselnd: ${a}, ${b}, ${a}, ${b} … was kommt jetzt?`;
      } else {
        seq = [a, a, b, a, a];
        ans = b;
        hint = `Erst zweimal ${a}, dann einmal ${b} – und wieder von vorn!`;
      }
    }

    const speech = 'Wie geht das Muster weiter?';
    const rowHtml = seq
      .map((ic) => `<span style="font-size:2rem;line-height:1;">${ic}</span>`)
      .join('') + `<span style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:var(--accent-soft);border:2.5px dashed var(--accent);font-weight:900;font-size:1.4rem;color:var(--accent);">?</span>`;

    return {
      topicId: 'mv_shapes',
      tag: 'Muster fortsetzen',
      prompt: speech,
      speechText: speech,
      speechLang: 'de-DE',
      hint,
      visualHtml: `${audioButtonHtml(speech)}<div style="display:flex;justify-content:center;align-items:center;gap:0.45rem;flex-wrap:wrap;background:var(--bg-soft);border:2px solid var(--line);border-radius:16px;padding:0.7rem 0.9rem;">${rowHtml}</div>`,
      type: 'multiple_choice',
      options: shuffle([a, b, c, d]),
      expected: ans,
      explain: `Nach dem Muster folgt als Nächstes ${ans}.`
    };
  }

  /* ---------- 6. Groß/Klein, Lang/Kurz, Schwer/Leicht & Position (mv_size_pos) ---------- */

  function genSizePos() {
    const mode = pick(['tower', 'pencil', 'ball', 'seesaw', 'position']);

    if (mode === 'tower') {
      const leftHigher = Math.random() < 0.5;
      const askHigher = Math.random() < 0.6;
      const hL = leftHigher ? 66 : 34;
      const hR = leftHigher ? 34 : 66;
      const speech = askHigher ? 'Welcher Turm ist höher?' : 'Welcher Turm ist niedriger?';
      const expected = askHigher ? (leftHigher ? '⬅️ Links' : '➡️ Rechts') : (leftHigher ? '➡️ Rechts' : '⬅️ Links');
      const svg = `<svg viewBox="0 0 220 96" width="230" height="100" style="display:block;margin:0 auto;" aria-hidden="true">
        <line x1="16" y1="84" x2="204" y2="84" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
        <rect x="44" y="${84 - hL}" width="38" height="${hL}" rx="5" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5"/>
        <polygon points="40,${84 - hL} 63,${68 - hL} 86,${84 - hL}" fill="#ef4444" stroke="#991b1b" stroke-width="2" stroke-linejoin="round"/>
        <rect x="138" y="${84 - hR}" width="38" height="${hR}" rx="5" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/>
        <polygon points="134,${84 - hR} 157,${68 - hR} 180,${84 - hR}" fill="#f59e0b" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
      return {
        topicId: 'mv_size_pos',
        tag: 'Höher oder niedriger?',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: 'Vergleiche die Spitzen der beiden Türme miteinander.',
        visualHtml: `${audioButtonHtml(speech)}${svg}`,
        type: 'multiple_choice',
        options: ['⬅️ Links', '➡️ Rechts'],
        expected,
        explain: `Der ${expected === '⬅️ Links' ? 'linke' : 'rechte'} Turm ist ${askHigher ? 'höher' : 'niedriger'}.`
      };
    }

    if (mode === 'pencil') {
      const topLonger = Math.random() < 0.5;
      const askLonger = Math.random() < 0.6;
      const wT = topLonger ? 148 : 80;
      const wB = topLonger ? 80 : 148;
      const speech = askLonger ? 'Welcher Stift ist länger?' : 'Welcher Stift ist kürzer?';
      const expected = askLonger ? (topLonger ? '⬆️ Oben' : '⬇️ Unten') : (topLonger ? '⬇️ Unten' : '⬆️ Oben');
      const pencilRow = (y, w, fill, stroke) => `
        <rect x="24" y="${y}" width="${w}" height="18" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <polygon points="${24 + w},${y} ${42 + w},${y + 9} ${24 + w},${y + 18}" fill="#fde68a" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="${36 + w},${y + 6} ${42 + w},${y + 9} ${36 + w},${y + 12}" fill="#1e293b"/>`;
      const svg = `<svg viewBox="0 0 220 84" width="230" height="88" style="display:block;margin:0 auto;" aria-hidden="true">
        ${pencilRow(14, wT, '#facc15', '#854d0e')}
        ${pencilRow(48, wB, '#ec4899', '#9d174d')}
      </svg>`;
      return {
        topicId: 'mv_size_pos',
        tag: 'Länger oder kürzer?',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: 'Beide Stifte beginnen links an derselben Stelle – schau, welcher weiter nach rechts reicht!',
        visualHtml: `${audioButtonHtml(speech)}${svg}`,
        type: 'multiple_choice',
        options: ['⬆️ Oben', '⬇️ Unten'],
        expected,
        explain: `Der ${expected === '⬆️ Oben' ? 'obere' : 'untere'} Stift ist ${askLonger ? 'länger' : 'kürzer'}.`
      };
    }

    if (mode === 'ball') {
      const leftBigger = Math.random() < 0.5;
      const askBigger = Math.random() < 0.6;
      const rL = leftBigger ? 30 : 16;
      const rR = leftBigger ? 16 : 30;
      const speech = askBigger ? 'Welcher Ball ist größer?' : 'Welcher Ball ist kleiner?';
      const expected = askBigger ? (leftBigger ? '⬅️ Links' : '➡️ Rechts') : (leftBigger ? '➡️ Rechts' : '⬅️ Links');
      const svg = `<svg viewBox="0 0 220 86" width="230" height="90" style="display:block;margin:0 auto;" aria-hidden="true">
        <circle cx="62" cy="44" r="${rL}" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
        <circle cx="158" cy="44" r="${rR}" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2.5"/>
      </svg>`;
      return {
        topicId: 'mv_size_pos',
        tag: 'Größer oder kleiner?',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: 'Vergleiche die beiden Bälle links und rechts.',
        visualHtml: `${audioButtonHtml(speech)}${svg}`,
        type: 'multiple_choice',
        options: ['⬅️ Links', '➡️ Rechts'],
        expected,
        explain: `Der ${expected === '⬅️ Links' ? 'linke' : 'rechte'} Ball ist ${askBigger ? 'größer' : 'kleiner'}.`
      };
    }

    if (mode === 'seesaw') {
      const pairs = [
        { heavy: '🐘', light: '🐭' },
        { heavy: '🍉', light: '🍓' },
        { heavy: '🐻', light: '🦋' }
      ];
      const p = pick(pairs);
      const heavyLeft = Math.random() < 0.5;
      const askHeavy = Math.random() < 0.65;
      const leftIcon = heavyLeft ? p.heavy : p.light;
      const rightIcon = heavyLeft ? p.light : p.heavy;
      const tilt = heavyLeft ? -11 : 11;
      const speech = askHeavy ? 'Was ist schwerer?' : 'Was ist leichter?';
      const expected = askHeavy ? (heavyLeft ? '⬅️ Links' : '➡️ Rechts') : (heavyLeft ? '➡️ Rechts' : '⬅️ Links');
      const svg = `<svg viewBox="0 0 220 96" width="230" height="100" style="display:block;margin:0 auto;" aria-hidden="true">
        <polygon points="110,56 96,86 124,86" fill="#f59e0b" stroke="#b45309" stroke-width="2.5" stroke-linejoin="round"/>
        <g transform="rotate(${tilt} 110 56)">
          <rect x="26" y="51" width="168" height="10" rx="5" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
          <text x="48" y="45" text-anchor="middle" font-size="28">${leftIcon}</text>
          <text x="172" y="45" text-anchor="middle" font-size="28">${rightIcon}</text>
        </g>
      </svg>`;
      return {
        topicId: 'mv_size_pos',
        tag: 'Schwerer oder leichter?',
        prompt: speech,
        speechText: speech,
        speechLang: 'de-DE',
        hint: 'Die schwerere Seite drückt die Wippe nach unten!',
        visualHtml: `${audioButtonHtml(speech)}${svg}`,
        type: 'multiple_choice',
        options: ['⬅️ Links', '➡️ Rechts'],
        expected,
        explain: `Auf der Wippe geht die schwerere Seite nach unten → ${expected}.`
      };
    }

    // Position: Wo ist der rote Ball? (auf / unter / links neben / rechts neben)
    const positions = [
      {
        label: '⬆️ Auf dem Tisch',
        speech: 'Wo ist der rote Ball?',
        hint: 'Schau genau: Liegt der Ball oben auf der Tischplatte?',
        ball: '<circle cx="110" cy="30" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>'
      },
      {
        label: '⬇️ Unter dem Tisch',
        speech: 'Wo ist der rote Ball?',
        hint: 'Schau unter die Tischplatte zwischen die Tischbeine!',
        ball: '<circle cx="110" cy="76" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>'
      },
      {
        label: '⬅️ Links neben dem Tisch',
        speech: 'Wo ist der rote Ball?',
        hint: 'Der Ball liegt auf der linken Seite neben dem Tisch.',
        ball: '<circle cx="34" cy="76" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>'
      },
      {
        label: '➡️ Rechts neben dem Tisch',
        speech: 'Wo ist der rote Ball?',
        hint: 'Der Ball liegt auf der rechten Seite neben dem Tisch.',
        ball: '<circle cx="186" cy="76" r="13" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>'
      }
    ];
    const pos = pick(positions);
    const svg = `<svg viewBox="0 0 220 98" width="230" height="102" style="display:block;margin:0 auto;" aria-hidden="true">
      <line x1="12" y1="90" x2="208" y2="90" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
      <rect x="64" y="43" width="92" height="10" rx="3" fill="#b45309" stroke="#78350f" stroke-width="2.2"/>
      <rect x="72" y="53" width="8" height="36" fill="#92400e"/>
      <rect x="140" y="53" width="8" height="36" fill="#92400e"/>
      ${pos.ball}
    </svg>`;
    return {
      topicId: 'mv_size_pos',
      tag: 'Wo ist der Ball?',
      prompt: pos.speech,
      speechText: pos.speech,
      speechLang: 'de-DE',
      hint: pos.hint,
      visualHtml: `${audioButtonHtml(pos.speech)}${svg}`,
      type: 'multiple_choice',
      options: positions.map((x) => x.label),
      expected: pos.label,
      explain: `Der rote Ball ist: ${pos.label}.`
    };
  }

  /* ---------- Dispatcher ---------- */

  function generateQuestion(topicId, forceTricky) {
    switch (topicId) {
      case 'mv_count': return genCount(forceTricky);
      case 'mv_compare': return genCompare();
      case 'mv_sequence': return genSequence();
      case 'mv_plusminus': return genPlusMinus();
      case 'mv_shapes': return genShapes();
      case 'mv_size_pos': return genSizePos();
      default: return genCount(false);
    }
  }

  function questionSignature(q) {
    return `${q.topicId}|${q.tag}|${q.prompt}|${q.expected}|${q.explain}`;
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

  function diagnoseError() {
    return 'Schau dir das Bild noch einmal ganz in Ruhe an – tippe gern auf „🔊 Vorlesen“ oder „? Hilfe“!';
  }

  function buildStep2Html() {
    return '';
  }

  function generateSimilarQuestion(orig, excludeSet) {
    const blocked = new Set(excludeSet || []);
    return pickUniqueQuestion(orig.topicId, currentDifficulty === 'hard', blocked);
  }

  function generateSession(modeId, reviewItems, excludeSet) {
    const blocked = new Set(excludeSet || []);
    if (modeId === 'wiederholung' && Array.isArray(reviewItems) && reviewItems.length > 0) {
      return reviewItems.slice(0, 8).map((item) => {
        const q = pickUniqueQuestion(item.topicId, false, blocked);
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
    // 10 Aufgaben pro Runde (kindgerecht für 5–6 Jahre)
    const count = 10;
    const list = [];
    for (let i = 0; i < count; i++) {
      const ft = currentDifficulty === 'hard' ? i % 3 !== 0 : false;
      list.push(pickUniqueQuestion(modeId, ft, blocked));
    }
    return list;
  }

  global.TeachUnits = global.TeachUnits || [];
  global.TeachUnits.push({
    id: 'mathe_vorschule',
    subjectId: 'mathe',
    title: 'Kita · Vorschule (Zahlen bis 10)',
    shortTitle: 'Vorschule',
    subtitle: 'Kita · Vorschule (5–6 Jahre) · Zahlen bis 10',
    storageBucket: 'mathe_vorschule',
    accent: '#0284c7',
    accentDark: '#0369a1',
    accentSoft: '#e0f2fe',
    accentRing: 'rgba(2, 132, 199, 0.16)',
    accentGlow: 'rgba(2, 132, 199, 0.28)',
    TOPICS,
    setDifficulty,
    getDifficulty,
    questionSignature,
    diagnoseError,
    buildStep2Html,
    generateSimilarQuestion,
    generateSession
  });
})(window);
