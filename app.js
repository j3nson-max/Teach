/* ==========================================================================
   Mathe-Trainer Klasse 3 — App-Logik & Interaktion
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'mathe_trainer_kl3_v1';
  const APP_VERSION = 'v68';
  const SYNC_PROTO = 2;

  const state = {
    progress: loadProgress(),
    soundOn: true,
    gamificationOn: true,
    mode: null,          // topicId | 'probearbeit' | 'wiederholung'
    isExam: false,
    questions: [],
    index: 0,
    attempts: 0,
    streak: 0,
    checked: false,
    results: [],         // { question, isCorrect, userSummary }
    // Temporärer Eingabe-Zustand für Klick-Aufgaben
    selectedChoice: null,
    selectedCloser: null,
    orderedTiles: []
  };

  /* ---------- Smiley-Sammlung & Persistenz ---------- */

  const SMILEY_GOAL = 20;
  const MAX_PER_TOPIC = 5;
  const SMILEY_POOL = [
    '😊', '😄', '😎', '🥳', '🤩',
    '🤓', '😉', '🥰', '😇', '😁',
    '🤗', '😌', '🤠', '😋', '🧐',
    '😍', '😺', '😸', '😜', '🥹'
  ];
  const TOPIC_MEDALS = [
    { min: 5,  icon: '🥉', name: 'Bronze' },
    { min: 10, icon: '🥈', name: 'Silber' },
    { min: 15, icon: '🥇', name: 'Gold' },
    { min: 25, icon: '💎', name: 'Diamant' }
  ];

  function getTopicMedalInfo(correctCount) {
    const c = Number(correctCount) || 0;
    let current = null;
    let next = null;
    for (let i = 0; i < TOPIC_MEDALS.length; i++) {
      if (c >= TOPIC_MEDALS[i].min) current = TOPIC_MEDALS[i];
      else if (!next) next = TOPIC_MEDALS[i];
    }
    return {
      correct: c,
      current,
      next,
      remaining: next ? next.min - c : 0
    };
  }

  function getSubjectIdForTopic(topicId) {
    if (MatheData && MatheData.getUnitByTopicId) {
      const unit = MatheData.getUnitByTopicId(topicId);
      if (unit && Array.isArray(unit.TOPICS) && unit.TOPICS.some((t) => t.id === topicId)) {
        return unit.storageBucket || unit.id || unit.subjectId || 'mathe';
      }
    }
    if (typeof topicId === 'string') {
      if (topicId.startsWith('de_')) return 'deutsch';
      if (topicId.startsWith('en_')) return 'englisch';
    }
    return 'mathe';
  }

  function getActiveSubjectId() {
    if (MatheData && MatheData.getActiveUnit) {
      const unit = MatheData.getActiveUnit();
      if (unit) return unit.storageBucket || unit.id || unit.subjectId || 'mathe';
    }
    return (MatheData && MatheData.getActiveSubject && MatheData.getActiveSubject().id) || 'mathe';
  }

  function getReviewQueueForSubject(subjectId) {
    if (!subjectId || subjectId === 'mathe') {
      if (!Array.isArray(state.progress.reviewQueue)) state.progress.reviewQueue = [];
      return state.progress.reviewQueue;
    }
    if (!state.progress.subjectReviewQueue || typeof state.progress.subjectReviewQueue !== 'object') {
      state.progress.subjectReviewQueue = {};
    }
    if (!Array.isArray(state.progress.subjectReviewQueue[subjectId])) {
      state.progress.subjectReviewQueue[subjectId] = [];
    }
    return state.progress.subjectReviewQueue[subjectId];
  }

  function getMistakesForSubject(subjectId) {
    if (!subjectId || subjectId === 'mathe') {
      if (!state.progress.mistakes || typeof state.progress.mistakes !== 'object') {
        state.progress.mistakes = {};
      }
      return state.progress.mistakes;
    }
    if (!state.progress.subjectMistakes || typeof state.progress.subjectMistakes !== 'object') {
      state.progress.subjectMistakes = {};
    }
    if (!state.progress.subjectMistakes[subjectId] || typeof state.progress.subjectMistakes[subjectId] !== 'object') {
      state.progress.subjectMistakes[subjectId] = {};
    }
    return state.progress.subjectMistakes[subjectId];
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.reviewQueue)) parsed.reviewQueue = [];
        if (!Array.isArray(parsed.smileys)) parsed.smileys = [];
        if (!parsed.cycleTopics || typeof parsed.cycleTopics !== 'object') parsed.cycleTopics = {};
        if (typeof parsed.cycleExam !== 'number' || Number.isNaN(parsed.cycleExam)) parsed.cycleExam = 0;
        if (!parsed.topics || typeof parsed.topics !== 'object') parsed.topics = {};
        if (!parsed.mistakes || typeof parsed.mistakes !== 'object') parsed.mistakes = {};
        if (!parsed.subjectReviewQueue || typeof parsed.subjectReviewQueue !== 'object') parsed.subjectReviewQueue = {};
        if (!parsed.subjectMistakes || typeof parsed.subjectMistakes !== 'object') parsed.subjectMistakes = {};
        if (!parsed.mistakeTopics || typeof parsed.mistakeTopics !== 'object') parsed.mistakeTopics = {};
        if (!parsed.pausedCorrect || typeof parsed.pausedCorrect !== 'object') parsed.pausedCorrect = {};

        // Migration: Nicht-Mathe-Einträge aus reviewQueue in subjectReviewQueue umziehen,
        // damit die Math-App 100 % sauber bleibt und nur Mathe-Wiederholungen sieht.
        let migrated = false;
        const matheQueue = [];
        parsed.reviewQueue.forEach((item) => {
          if (!item || !item.topicId) return;
          const sid = getSubjectIdForTopic(item.topicId);
          if (sid === 'mathe') {
            matheQueue.push(item);
          } else {
            if (!Array.isArray(parsed.subjectReviewQueue[sid])) parsed.subjectReviewQueue[sid] = [];
            if (!parsed.subjectReviewQueue[sid].some((x) => x.key === item.key)) {
              parsed.subjectReviewQueue[sid].push(item);
              if (parsed.subjectReviewQueue[sid].length > 16) {
                parsed.subjectReviewQueue[sid].shift();
              }
            }
            migrated = true;
          }
        });
        if (migrated) {
          parsed.reviewQueue = matheQueue;
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          } catch (_) {}
        }
        return parsed;
      }
    } catch (_) {}
    return {
      smileys: [],
      cycleTopics: {},
      cycleExam: 0,
      topics: {},
      mistakes: {},
      reviewQueue: [],
      subjectReviewQueue: {},
      subjectMistakes: {},
      mistakeTopics: {},
      pausedCorrect: {}
    };
  }

  function getMedalCorrectCount(topicId) {
    const total = ((state.progress.topics || {})[topicId] || {}).correct || 0;
    const paused = ((state.progress.pausedCorrect || {})[topicId]) || 0;
    return Math.max(0, total - paused);
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch (_) {}
  }

  function getCycleTotal() {
    const ct = state.progress.cycleTopics || {};
    const topicSum = Object.values(ct).reduce((sum, v) => sum + Math.min(MAX_PER_TOPIC, Number(v) || 0), 0);
    const examSum = Number(state.progress.cycleExam) || 0;
    return topicSum + examSum;
  }

  function playSmileyFanfare() {
    if (!state.soundOn || !state.gamificationOn) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
      notes.forEach((freq, i) => {
        const start = audioCtx.currentTime + i * 0.09;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.09, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch (_) {}
  }

  function showSmileyReward(emoji, count, customText) {
    if (!state.gamificationOn) return;
    const modal = document.getElementById('smiley-modal');
    const emojiEl = document.getElementById('smiley-modal-emoji');
    const textEl = document.getElementById('smiley-modal-text');
    if (!modal) return;
    if (emojiEl) emojiEl.textContent = emoji;
    if (textEl) {
      textEl.textContent =
        customText ||
        (count === 1
          ? 'Stark! Du hast deinen 1. Smiley gesammelt (20 richtige Antworten aus verschiedenen Themen).'
          : `Klasse! Das ist schon dein ${count}. Smiley! Die Zählung startet jetzt für den nächsten.`);
    }
    modal.classList.remove('hidden');
    playSmileyFanfare();
  }

  function recordTopicResult(topicId, isCorrect, tag) {
    if (!state.progress.topics[topicId]) {
      state.progress.topics[topicId] = { solved: 0, correct: 0 };
    }
    const prevMedalCorrect = getMedalCorrectCount(topicId);
    const prevMedal = getTopicMedalInfo(prevMedalCorrect).current;
    let unlockedMedal = null;

    state.progress.topics[topicId].solved += 1;
    if (!isCorrect && tag) {
      const sid = getSubjectIdForTopic(topicId);
      const bucket = getMistakesForSubject(sid);
      bucket[tag] = (Number(bucket[tag]) || 0) + 1;
      if (!state.progress.mistakeTopics || typeof state.progress.mistakeTopics !== 'object') {
        state.progress.mistakeTopics = {};
      }
      state.progress.mistakeTopics[tag] = topicId;
    }
    if (isCorrect) {
      state.progress.topics[topicId].correct += 1;
      if (!state.gamificationOn) {
        // Gamification pausiert: Lernstand für Eltern zählt weiter, aber Medaillen, 20er-Zähler & Smileys bleiben eingefroren.
        if (!state.progress.pausedCorrect || typeof state.progress.pausedCorrect !== 'object') {
          state.progress.pausedCorrect = {};
        }
        state.progress.pausedCorrect[topicId] = (Number(state.progress.pausedCorrect[topicId]) || 0) + 1;
        saveProgress();
        return null;
      }

      const newMedal = getTopicMedalInfo(getMedalCorrectCount(topicId)).current;
      if (newMedal && (!prevMedal || newMedal.min > prevMedal.min)) {
        unlockedMedal = newMedal;
      }

      let counted = false;
      if (state.isExam || state.mode === 'schwaechen') {
        // Jede richtige Antwort in der Probearbeit & im Schwächen-Training zählt immer zum Smiley (ohne 5er-Limit)
        state.progress.cycleExam = (Number(state.progress.cycleExam) || 0) + 1;
        counted = true;
      } else {
        const cur = Math.min(MAX_PER_TOPIC, state.progress.cycleTopics[topicId] || 0);
        if (cur < MAX_PER_TOPIC) {
          state.progress.cycleTopics[topicId] = cur + 1;
          counted = true;
        }
      }

      if (counted && getCycleTotal() >= SMILEY_GOAL) {
        const nextEmoji = SMILEY_POOL[state.progress.smileys.length % SMILEY_POOL.length];
        state.progress.smileys.push(nextEmoji);
        state.progress.cycleTopics = {};
        state.progress.cycleExam = 0;
        saveProgress();
        updateSmileyHeader();
        showSmileyReward(nextEmoji, state.progress.smileys.length);
        return unlockedMedal;
      }
    }
    saveProgress();
    updateSmileyHeader();
    return unlockedMedal;
  }

  function creditVocabSmileyPoint() {
    if (!state.gamificationOn) return;
    state.progress.cycleExam = (Number(state.progress.cycleExam) || 0) + 1;
    if (getCycleTotal() >= SMILEY_GOAL) {
      const nextEmoji = SMILEY_POOL[state.progress.smileys.length % SMILEY_POOL.length];
      state.progress.smileys.push(nextEmoji);
      state.progress.cycleTopics = {};
      state.progress.cycleExam = 0;
      saveProgress();
      updateSmileyHeader();
      showSmileyReward(nextEmoji, state.progress.smileys.length);
      return;
    }
    saveProgress();
    updateSmileyHeader();
  }

  function addToReviewQueue(q) {
    const sid = getSubjectIdForTopic(q.topicId);
    const queue = getReviewQueueForSubject(sid);
    const key = `${q.topicId}:${q.tag}`;
    const exists = queue.some((item) => item.key === key);
    if (!exists) {
      queue.push({
        key,
        topicId: q.topicId,
        tag: q.tag,
        addedAt: Date.now()
      });
      if (queue.length > 16) {
        queue.shift();
      }
      saveProgress();
    }
  }

  function removeFromReviewQueue(q) {
    const sid = getSubjectIdForTopic(q.topicId);
    const queue = getReviewQueueForSubject(sid);
    const key = q.reviewKey || `${q.topicId}:${q.tag}`;
    const before = queue.length;
    const filtered = queue.filter((item) => item.key !== key);
    if (filtered.length !== before) {
      if (sid === 'mathe') {
        state.progress.reviewQueue = filtered;
      } else {
        state.progress.subjectReviewQueue[sid] = filtered;
      }
      saveProgress();
    }
  }

  /* ---------- Sanfte Sound-Effekte (Web Audio API) ---------- */

  let audioCtx = null;

  function playTone(isSuccess) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      if (isSuccess) {
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.11); // E5
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } else {
        osc.frequency.setValueAtTime(290, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      }
    } catch (_) {}
  }

  /* ---------- DOM-Referenzen ---------- */

  const el = {
    siteHeader: document.getElementById('site-header'),
    viewHome: document.getElementById('view-home'),
    viewPractice: document.getElementById('view-practice'),
    viewSummary: document.getElementById('view-summary'),
    totalSmileys: document.getElementById('total-smileys'),
    smileyProgressText: document.getElementById('smiley-progress-text'),
    smileyProgressFill: document.getElementById('smiley-progress-fill'),
    smileyShelf: document.getElementById('smiley-shelf'),
    soundBtn: document.getElementById('sound-toggle'),
    soundBtnFocus: document.getElementById('sound-toggle-focus'),
    homeBtn: document.getElementById('home-btn'),
    topicGrid: document.getElementById('topic-grid'),
    startExamBtn: document.getElementById('start-exam-btn'),
    startVocabBtn: document.getElementById('start-vocab-btn'),
    startWeakBtn: document.getElementById('start-weak-btn'),
    startReviewBtn: document.getElementById('start-review-btn'),
    backHomeBtn: document.getElementById('back-home-btn'),
    stepIndicator: document.getElementById('step-indicator'),
    progressFill: document.getElementById('practice-progress-fill'),
    repeatNote: document.getElementById('repeat-note'),
    questionPrompt: document.getElementById('question-prompt'),
    promptAudioBtn: document.getElementById('prompt-audio-btn'),
    hintToggleBtn: document.getElementById('hint-toggle-btn'),
    hintBox: document.getElementById('hint-box'),
    questionVisual: document.getElementById('question-visual'),
    answerArea: document.getElementById('answer-area'),
    feedbackBanner: document.getElementById('feedback-banner'),
    checkBtn: document.getElementById('check-btn'),
    nextBtn: document.getElementById('next-btn'),
    summaryStars: document.getElementById('summary-stars'),
    summaryScore: document.getElementById('summary-score'),
    summaryMsg: document.getElementById('summary-msg'),
    reviewList: document.getElementById('review-list'),
    retryBtn: document.getElementById('retry-btn'),
    summaryHomeBtn: document.getElementById('summary-home-btn'),
    viewLive: document.getElementById('view-live'),
    viewQa: document.getElementById('view-qa'),
    viewVocab: document.getElementById('view-vocab')
  };

  /* ---------- Ansichts-Wechsel ---------- */

  if (/AFT|FireTV|SmartTV|Tesla|QtCarBrowser/i.test(navigator.userAgent || '')) {
    document.body.classList.add('allow-landscape');
  }

  function showView(name) {
    document.body.classList.toggle('live-view-active', name === 'live');
    if (name !== 'practice') document.body.classList.remove('kid-kb-active');
    el.siteHeader.classList.toggle('hidden', name === 'practice' || name === 'live' || name === 'qa' || name === 'vocab');
    el.viewHome.classList.toggle('hidden', name !== 'home');
    el.viewPractice.classList.toggle('hidden', name !== 'practice');
    el.viewSummary.classList.toggle('hidden', name !== 'summary');
    if (el.viewLive) el.viewLive.classList.toggle('hidden', name !== 'live');
    if (el.viewQa) el.viewQa.classList.toggle('hidden', name !== 'qa');
    if (el.viewVocab) el.viewVocab.classList.toggle('hidden', name !== 'vocab');
    if (name === 'home') broadcastLiveHome();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateSmileyHeader() {
    if (el.totalSmileys) {
      el.totalSmileys.textContent = String((state.progress.smileys || []).length);
    }
  }

  /* ---------- Multi-Fach-Steuerung (im Elternbereich) & Sprachausgabe ---------- */

  const SUBJECT_KEY = 'teach_active_subject_v1';
  const UNIT_KEY = 'teach_active_units_v1';

  function loadSavedUnits() {
    try {
      const raw = localStorage.getItem(UNIT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  }

  function saveActiveUnit(subjectId, unitId) {
    try {
      const map = loadSavedUnits();
      map[subjectId] = unitId;
      localStorage.setItem(UNIT_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function applySubjectTheme(subj) {
    if (!subj) return;
    const activeUnit = MatheData.getActiveUnit ? MatheData.getActiveUnit(subj.id) : null;
    const accent = (activeUnit && activeUnit.accent) || subj.accent || '#b83b73';
    const accentDark = (activeUnit && activeUnit.accentDark) || subj.accentDark || '#962c5b';
    const accentSoft = (activeUnit && activeUnit.accentSoft) || subj.accentSoft || '#fbe9f1';
    const accentRing = (activeUnit && activeUnit.accentRing) || 'rgba(184, 59, 115, 0.15)';
    const accentGlow = (activeUnit && activeUnit.accentGlow) || 'rgba(184, 59, 115, 0.28)';
    const root = document.documentElement.style;
    root.setProperty('--accent', accent);
    root.setProperty('--accent-dark', accentDark);
    root.setProperty('--accent-hover', accentDark);
    root.setProperty('--accent-soft', accentSoft);
    root.setProperty('--accent-ring', accentRing);
    root.setProperty('--accent-glow', accentGlow);
    root.setProperty('--bg-page', '#fdf9fb');
    root.setProperty('--bg-soft', '#f5eef3');
    root.setProperty('--bg-soft-hover', '#ece1ea');
    root.setProperty('--line', '#ece2e9');
    root.setProperty('--line-strong', '#d8cad4');
    root.setProperty('--shadow-card', '0 8px 30px rgba(90, 32, 66, 0.055)');
    root.setProperty('--shadow-hover', '0 10px 26px rgba(90, 32, 66, 0.09)');

    let metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) {
      metaTheme = document.createElement('meta');
      metaTheme.setAttribute('name', 'theme-color');
      document.head.appendChild(metaTheme);
    }
    metaTheme.setAttribute('content', accent);
  }

  function getActiveReviewQueue() {
    const activeIds = new Set((MatheData.TOPICS || []).map((t) => t.id));
    const queue = getReviewQueueForSubject(getActiveSubjectId());
    return queue.filter((item) => activeIds.has(item.topicId));
  }

  function switchUnit(unitId, persist) {
    const activeSubj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : null;
    const sid = (activeSubj && activeSubj.id) || 'mathe';
    if (MatheData.setActiveUnit) MatheData.setActiveUnit(sid, unitId);
    if (persist) saveActiveUnit(sid, unitId);
    applySubjectTheme(activeSubj);
    renderHome();
    renderSubjectPicker();
    renderParentStats();
  }

  function switchSubject(subjectId, persist) {
    if (MatheData.setActiveSubject) MatheData.setActiveSubject(subjectId);
    const savedUnits = loadSavedUnits();
    if (savedUnits[subjectId] && MatheData.setActiveUnit) {
      MatheData.setActiveUnit(subjectId, savedUnits[subjectId]);
    }
    if (persist) {
      try { localStorage.setItem(SUBJECT_KEY, subjectId); } catch (_) {}
    }
    const subj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : null;
    applySubjectTheme(subj);
    renderHome();
    renderSubjectPicker();
    renderParentStats();
  }

  (function initSubject() {
    let saved = 'mathe';
    try {
      const v = localStorage.getItem(SUBJECT_KEY);
      if (v) saved = v;
    } catch (_) {}
    if (MatheData.setActiveSubject) MatheData.setActiveSubject(saved);
    const savedUnits = loadSavedUnits();
    if (MatheData.setActiveUnit) {
      Object.keys(savedUnits).forEach((sid) => {
        MatheData.setActiveUnit(sid, savedUnits[sid]);
      });
    }
    const subj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : null;
    applySubjectTheme(subj);
  })();

  function renderUnitPicker() {
    const box = document.getElementById('unit-picker-list');
    if (!box || !MatheData.getUnits) return;
    const activeSubj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : null;
    const sid = (activeSubj && activeSubj.id) || 'mathe';
    const units = MatheData.getUnits(sid);
    const activeUnit = MatheData.getActiveUnit ? MatheData.getActiveUnit(sid) : units[0];
    const activeUnitId = activeUnit ? activeUnit.id : '';

    box.innerHTML = units
      .map((u) => {
        const active = u.id === activeUnitId;
        const count = Array.isArray(u.TOPICS) ? u.TOPICS.length : 0;
        return `<button type="button" class="unit-picker-btn ${active ? 'is-active' : ''}" data-unit-pick="${u.id}" aria-pressed="${active}"><span>${u.title}</span><span class="unit-picker-meta">${count} Themen</span></button>`;
      })
      .join('');

    box.querySelectorAll('[data-unit-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchUnit(btn.dataset.unitPick, true);
      });
    });
  }

  function renderSubjectPicker() {
    const box = document.getElementById('subject-picker-list');
    if (!box || !MatheData.SUBJECTS) return;
    const activeId = MatheData.getActiveSubject ? MatheData.getActiveSubject().id : 'mathe';
    box.innerHTML = MatheData.SUBJECTS.map((s) => {
      const active = s.id === activeId;
      return `<button type="button" class="subject-picker-btn ${active ? 'is-active' : ''}" data-subj-pick="${s.id}" aria-pressed="${active}"><span class="subj-icon">${s.icon}</span><span>${s.name}</span></button>`;
    }).join('');
    box.querySelectorAll('[data-subj-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSubject(btn.dataset.subjPick, true);
      });
    });

    renderUnitPicker();

    const statsHeading = document.getElementById('parent-stats-heading');
    const printDesc = document.getElementById('parent-print-desc');
    const resetSubjBtn = document.getElementById('parent-reset-subject-btn');
    const activeSubj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : null;
    const activeUnit = MatheData.getActiveUnit ? MatheData.getActiveUnit() : null;
    const unitLabel = activeUnit ? `${activeSubj ? activeSubj.name + ' · ' : ''}${activeUnit.shortTitle || activeUnit.title}` : (activeSubj ? activeSubj.name : 'Mathe');
    if (statsHeading) {
      statsHeading.textContent = `Lernstand & Schwächen (${unitLabel})`;
    }
    if (printDesc && activeSubj) {
      printDesc.textContent = `Erstellt eine frische Probearbeit für ${unitLabel} (${MatheData.TOPICS.length * 2} Aufgaben) zum Rechnen auf Papier – inklusive Lösungsblatt.`;
    }
    if (resetSubjBtn) {
      resetSubjBtn.textContent = `Nur „${unitLabel}“ zurücksetzen`;
    }
  }

  function setActiveParentTab(tabId) {
    const tabsBar = document.getElementById('parent-tabs');
    if (!tabsBar) return;
    tabsBar.querySelectorAll('.parent-tab-btn').forEach((btn) => {
      const active = btn.dataset.ptab === tabId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('[data-ptab-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.ptabPanel !== tabId);
    });
    if (tabId === 'stats') renderParentStats();
  }

  (function initParentTabs() {
    const tabsBar = document.getElementById('parent-tabs');
    if (!tabsBar) return;
    tabsBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.parent-tab-btn');
      if (!btn || !btn.dataset.ptab) return;
      setActiveParentTab(btn.dataset.ptab);
    });
  })();

  const EN_VOICE_KEY = 'teach_en_voice_v1';
  let cachedVoices = [];
  let speakTimer = null;

  function refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) cachedVoices = list;
    } catch (_) {}
    return cachedVoices;
  }

  function loadSavedEnVoice() {
    try { return localStorage.getItem(EN_VOICE_KEY) || ''; } catch (_) { return ''; }
  }

  function scoreVoice(v, targetLang) {
    const lang = String(v.lang || '').replace('_', '-').toLowerCase();
    const target = String(targetLang || 'de-DE').replace('_', '-').toLowerCase();
    const prefix = target.slice(0, 2);
    if (!lang.startsWith(prefix)) return -999;

    let score = 0;
    const name = String(v.name || '');
    const lower = name.toLowerCase();

    if (lang === target) score += 60;
    else if (prefix === 'en' && lang.startsWith('en-gb')) score += 55;
    else if (prefix === 'en' && lang.startsWith('en-us')) score += 25;
    else score += 10;

    if (prefix === 'en') {
      if (lower.includes('google uk english female')) score += 55;
      else if (lower.includes('google uk english male')) score += 50;
      else if (lower.includes('google uk english')) score += 48;
      else if (lower.includes('google')) score += 28;
      if (/(natural|neural|online|enhanced|premium)/i.test(name)) score += 42;
      if (/(serena|daniel|martha|kate|libby|sonia|ryan|samantha|ava|allison)/i.test(name)) score += 34;
    } else if (prefix === 'de') {
      if (lower.includes('google deutsch')) score += 50;
      if (/(natural|neural|online|enhanced|premium)/i.test(name)) score += 40;
      if (/(anna|helena|katja|conrad|amala|vicki)/i.test(name)) score += 30;
    }

    if (v.localService === false) score += 12;
    if (/(espeak|compact|novelty|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox)/i.test(name)) {
      score -= 80;
    }
    return score;
  }

  function pickBestVoice(lang) {
    const voices = refreshVoices();
    if (!voices.length) return null;
    const isEn = String(lang || '').toLowerCase().startsWith('en');
    if (isEn) {
      const saved = loadSavedEnVoice();
      if (saved) {
        const exact = voices.find((v) => v.voiceURI === saved || v.name === saved);
        if (exact) return exact;
      }
    }
    let best = null;
    let bestScore = -999;
    voices.forEach((v) => {
      const s = scoreVoice(v, lang);
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    });
    return bestScore > -900 ? best : null;
  }

  const enVoiceSelect = document.getElementById('en-voice-select');
  const enVoiceTestBtn = document.getElementById('en-voice-test-btn');

  function populateEnglishVoicePicker() {
    if (!enVoiceSelect) return;
    const voices = refreshVoices();
    const enVoices = voices
      .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
      .sort((a, b) => scoreVoice(b, 'en-GB') - scoreVoice(a, 'en-GB'));
    const saved = loadSavedEnVoice();
    enVoiceSelect.innerHTML =
      '<option value="">Automatisch (beste UK-Stimme)</option>' +
      enVoices
        .map((v) => {
          const val = String(v.voiceURI || v.name).replace(/"/g, '&quot;');
          const label = `${v.name} (${v.lang})`;
          const sel = saved && (v.voiceURI === saved || v.name === saved) ? ' selected' : '';
          return `<option value="${val}"${sel}>${label}</option>`;
        })
        .join('');
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    refreshVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        refreshVoices();
        populateEnglishVoicePicker();
      });
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        refreshVoices();
        populateEnglishVoicePicker();
      };
    }
  }

  if (enVoiceSelect) {
    enVoiceSelect.addEventListener('change', () => {
      try {
        if (enVoiceSelect.value) localStorage.setItem(EN_VOICE_KEY, enVoiceSelect.value);
        else localStorage.removeItem(EN_VOICE_KEY);
      } catch (_) {}
      speakText('Hello! Number twelve is purple.', 'en-GB', 0.78);
    });
  }

  if (enVoiceTestBtn) {
    enVoiceTestBtn.addEventListener('click', () => {
      speakText('Hello! Number twelve is purple. Pencil sharpener.', 'en-GB', 0.78, enVoiceTestBtn);
    });
  }

  let enAudioManifest = null;
  let activeAudioEl = null;

  function loadEnAudioManifest() {
    if (typeof fetch !== 'function') return;
    fetch('./audio/en/manifest.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data === 'object') enAudioManifest = data;
      })
      .catch(() => {});
  }
  loadEnAudioManifest();

  function stopActiveAudio() {
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
  }

  function speakText(text, lang, rate, triggerBtn) {
    if (!text || typeof window === 'undefined') return;
    try {
      if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
      stopActiveAudio();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      document.querySelectorAll('.audio-play-btn.is-speaking').forEach((b) => b.classList.remove('is-speaking'));

      const targetLang = lang || 'de-DE';
      const isEn = String(targetLang).toLowerCase().startsWith('en');
      const finalRate = typeof rate === 'number' && !Number.isNaN(rate) ? rate : (isEn ? 0.62 : 0.9);

      // Für Englisch zuerst echte menschliche Neural-MP3-Datei abspielen (native 1.0× ohne metallisches Time-Stretching!)
      if (isEn && enAudioManifest) {
        const key = String(text).toLowerCase().trim().replace(/\s+/g, ' ');
        const entry = enAudioManifest[key];
        if (entry && entry.file) {
          const audio = new Audio(`./${entry.file}`);
          audio.playbackRate = 1.0;
          activeAudioEl = audio;
          if (triggerBtn) triggerBtn.classList.add('is-speaking');
          const cleanup = () => {
            if (activeAudioEl === audio) activeAudioEl = null;
            if (triggerBtn) triggerBtn.classList.remove('is-speaking');
          };
          audio.onended = cleanup;
          audio.onerror = () => {
            cleanup();
            speakViaSpeechSynthesis(text, targetLang, finalRate, triggerBtn);
          };
          const p = audio.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              cleanup();
              speakViaSpeechSynthesis(text, targetLang, finalRate, triggerBtn);
            });
          }
          return;
        }
      }

      speakViaSpeechSynthesis(text, targetLang, finalRate, triggerBtn);
    } catch (_) {}
  }

  function speakViaSpeechSynthesis(text, targetLang, finalRate, triggerBtn) {
    if (!('speechSynthesis' in window)) return;
    speakTimer = setTimeout(() => {
      speakTimer = null;
      try {
        const u = new SpeechSynthesisUtterance(String(text));
        const voice = pickBestVoice(targetLang);
        if (voice) {
          u.voice = voice;
          u.lang = voice.lang || targetLang;
        } else {
          u.lang = targetLang;
        }
        u.rate = finalRate;
        u.pitch = 1.0;
        u.volume = 1.0;
        if (triggerBtn) {
          triggerBtn.classList.add('is-speaking');
          const clearCls = () => triggerBtn.classList.remove('is-speaking');
          u.onend = clearCls;
          u.onerror = clearCls;
        }
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }, 45);
  }

  function handleAudioBtnClick(e) {
    const btn = e.target.closest('.audio-play-btn');
    if (!btn) return;
    const txt = btn.dataset.speech || '';
    const lang = btn.dataset.lang || 'de-DE';
    const rate = parseFloat(btn.dataset.rate);
    speakText(txt, lang, Number.isNaN(rate) ? undefined : rate, btn);
  }

  if (el.questionVisual) el.questionVisual.addEventListener('click', handleAudioBtnClick);
  if (el.feedbackBanner) el.feedbackBanner.addEventListener('click', handleAudioBtnClick);
  if (el.promptAudioBtn) {
    el.promptAudioBtn.addEventListener('click', () => {
      const txt = el.promptAudioBtn.dataset.speech || '';
      const lang = el.promptAudioBtn.dataset.lang || 'de-DE';
      const rate = parseFloat(el.promptAudioBtn.dataset.rate);
      if (txt) speakText(txt, lang, Number.isNaN(rate) ? undefined : rate, el.promptAudioBtn);
    });
  }

  /* ---------- Startseite rendern ---------- */

  function renderHome() {
    updateSmileyHeader();
    const activeSubj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : { id: 'mathe', name: 'Mathe', subtitle: 'Klasse 3', TOPICS: MatheData.TOPICS };
    const activeUnit = MatheData.getActiveUnit ? MatheData.getActiveUnit() : null;

    const homeTitle = document.getElementById('home-title');
    const homeSub = document.getElementById('home-subtitle');
    const sectionLabel = document.getElementById('section-label');
    if (homeTitle) homeTitle.textContent = `Fit für ${activeSubj.name}`;
    if (homeSub) homeSub.textContent = (activeUnit && activeUnit.subtitle) || activeSubj.subtitle || 'Wähle ein Thema aus oder starte eine gemischte Probearbeit.';
    if (sectionLabel) {
      const unitPrefix = activeUnit && activeUnit.shortTitle ? activeUnit.shortTitle : activeSubj.name;
      sectionLabel.textContent = state.gamificationOn
        ? `${unitPrefix} · max. 5 Punkte pro Thema`
        : `${unitPrefix} · Themen`;
    }
    if (el.startExamBtn) {
      const savedExam = getResumableSession('probearbeit');
      el.startExamBtn.textContent =
        savedExam && savedExam.index > 0
          ? `Probearbeit fortsetzen (${savedExam.index + 1}/${savedExam.questions.length})`
          : `Probearbeit (${MatheData.TOPICS.length * 2} Aufgaben)`;
    }
    if (el.startVocabBtn) {
      const isEn = activeSubj && activeSubj.id === 'englisch';
      el.startVocabBtn.classList.toggle('hidden', !isEn);
      if (isEn && typeof getVocabMasterySummary === 'function') {
        const ms = getVocabMasterySummary();
        el.startVocabBtn.textContent =
          ms.total > 0 ? `🗂️ Vokabeltrainer (${ms.secure}/${ms.total} sicher)` : '🗂️ Vokabeltrainer';
      }
    }

    // Smiley-Fortschritt & gesammelte Smileys
    const cycleTotal = getCycleTotal();
    if (el.smileyProgressText) {
      el.smileyProgressText.textContent = `${cycleTotal} / ${SMILEY_GOAL}`;
    }
    if (el.smileyProgressFill) {
      el.smileyProgressFill.style.width = `${Math.min(100, Math.round((cycleTotal / SMILEY_GOAL) * 100))}%`;
    }
    if (el.smileyShelf) {
      const list = state.progress.smileys || [];
      if (list.length === 0) {
        el.smileyShelf.innerHTML =
          '<span class="smiley-shelf-hint">Sammle 20 richtige Antworten (max. 5 pro Thema · Probearbeit zählt immer!) für deinen 1. Smiley!</span>';
      } else {
        el.smileyShelf.innerHTML = list
          .map((emoji) => `<span class="smiley-chip" aria-label="Gesammelter Smiley">${emoji}</span>`)
          .join('');
      }
    }

    // Schwächen-Button anzeigen, sobald im aktiven Lernpaket Schwächen oder Fehler vorhanden sind
    const weakInfo = getWeaknessSummary();
    if (el.startWeakBtn) {
      el.startWeakBtn.classList.toggle('hidden', !weakInfo.hasWeaknesses);
      const savedWeak = getResumableSession('schwaechen');
      el.startWeakBtn.textContent =
        savedWeak && savedWeak.index > 0
          ? `🎯 Schwächen fortsetzen (${savedWeak.index + 1}/${savedWeak.questions.length})`
          : '🎯 Schwächen üben';
    }

    // Wiederholungskiste anzeigen (gefiltert auf das aktive Fach)
    const revCount = getActiveReviewQueue().length;
    if (el.startReviewBtn) {
      el.startReviewBtn.classList.toggle('hidden', revCount === 0);
      const savedRev = revCount > 0 ? getResumableSession('wiederholung') : null;
      el.startReviewBtn.textContent =
        savedRev && savedRev.index > 0
          ? `Wiederholen fortsetzen (${savedRev.index + 1}/${savedRev.questions.length})`
          : `Wiederholen (${revCount})`;
    }

    el.topicGrid.innerHTML = MatheData.TOPICS.map((t) => {
      const cycleCount = Math.min(MAX_PER_TOPIC, (state.progress.cycleTopics || {})[t.id] || 0);
      const isFull = cycleCount >= MAX_PER_TOPIC;
      const cls = isFull ? 'is-full' : cycleCount > 0 ? 'has-stars' : '';
      const badge = isFull ? `${cycleCount}/${MAX_PER_TOPIC} ✓` : `${cycleCount}/${MAX_PER_TOPIC}`;
      const topicCorrect = getMedalCorrectCount(t.id);
      const medal = getTopicMedalInfo(topicCorrect).current;
      const medalHtml = medal
        ? `<span class="topic-medal" title="${medal.name} (${topicCorrect} richtig)">${medal.icon}</span>`
        : '';
      const savedTopic = getResumableSession(t.id);
      const resumeHtml =
        savedTopic && savedTopic.index > 0
          ? `<span class="topic-resume num">Weiter · ${savedTopic.index + 1}/${savedTopic.questions.length}</span>`
          : '';
      return `
        <button class="topic-card" type="button" data-topic="${t.id}" id="topic-card-${t.id}">
          <div class="topic-card-main">
            <div class="topic-title-row">
              <h3 class="topic-title">${t.shortTitle}</h3>
              ${resumeHtml}
            </div>
            <p class="topic-desc">${t.desc}</p>
          </div>
          <div class="topic-badges">
            ${medalHtml}
            <span class="topic-stat ${cls} num">${badge}</span>
          </div>
        </button>
      `;
    }).join('');

    el.topicGrid.querySelectorAll('.topic-card').forEach((btn) => {
      btn.addEventListener('click', () => startSession(btn.dataset.topic));
    });
  }

  /* ---------- Schwächen-Analyse & gezielter Aufgaben-Generator ---------- */

  function resolveTopicForTag(tag) {
    if (!tag) return null;
    const activeIds = new Set((MatheData.TOPICS || []).map((t) => t.id));
    const map = (state.progress && state.progress.mistakeTopics) || {};
    if (map[tag] && activeIds.has(map[tag])) return map[tag];

    const revMatch = getActiveReviewQueue().find((item) => item && item.tag === tag && activeIds.has(item.topicId));
    if (revMatch) return revMatch.topicId;

    // Fallback für ältere Fehler-Tags ohne gespeicherte topicId: aktive Themen kurz abtasten
    for (let i = 0; i < (MatheData.TOPICS || []).length; i++) {
      const t = MatheData.TOPICS[i];
      try {
        const sample = MatheData.generateSession(t.id, [], new Set());
        if (Array.isArray(sample) && sample.some((q) => q && q.tag === tag)) {
          if (!state.progress.mistakeTopics) state.progress.mistakeTopics = {};
          state.progress.mistakeTopics[tag] = t.id;
          return t.id;
        }
      } catch (_) {}
    }
    return null;
  }

  function getWeaknessSummary() {
    const topics = state.progress.topics || {};
    const activeTopics = MatheData.TOPICS || [];
    const topicStats = activeTopics.map((t) => {
      const rec = topics[t.id] || { solved: 0, correct: 0 };
      const solved = Number(rec.solved) || 0;
      const correct = Number(rec.correct) || 0;
      const pct = solved > 0 ? Math.round((correct / solved) * 100) : null;
      return { id: t.id, shortTitle: t.shortTitle, solved, correct, pct };
    });

    const weakTopics = topicStats
      .filter((t) => t.pct !== null && t.pct < 85)
      .sort((a, b) => a.pct - b.pct || b.solved - a.solved);

    const mistakes = Object.entries(getMistakesForSubject(getActiveSubjectId()) || {})
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);

    const reviewItems = getActiveReviewQueue();
    const hasWeaknesses = weakTopics.length > 0 || mistakes.length > 0 || reviewItems.length > 0;
    return { topicStats, weakTopics, mistakes, reviewItems, hasWeaknesses };
  }

  function generateWeaknessQuestions(count, targetTag) {
    const total = count || 12;
    const blocked = new Set(sessionSolved);
    const list = [];

    function tryPush(q) {
      if (!q) return false;
      const sig = MatheData.questionSignature ? MatheData.questionSignature(q) : JSON.stringify(q);
      if (blocked.has(sig)) return false;
      blocked.add(sig);
      list.push(q);
      return true;
    }

    // Fall A: Gezieltes Einzel-Training für einen bestimmten Fehler-Typ (Chip in 📊 Stand)
    if (targetTag) {
      const tid = resolveTopicForTag(targetTag);
      const fallbackTid = tid || ((MatheData.TOPICS && MatheData.TOPICS[0]) ? MatheData.TOPICS[0].id : null);
      if (fallbackTid) {
        for (let i = 0; i < total * 3 && list.length < total; i++) {
          const q = MatheData.generateSimilarQuestion({ topicId: fallbackTid, tag: targetTag, expected: null }, blocked);
          tryPush(q);
        }
        // Falls weniger eindeutige Varianten existieren, ohne sessionSolved-Sperre auffüllen
        if (list.length < total) {
          const localBlocked = new Set(list.map((q) => (MatheData.questionSignature ? MatheData.questionSignature(q) : JSON.stringify(q))));
          for (let i = 0; i < total * 3 && list.length < total; i++) {
            const q = MatheData.generateSimilarQuestion({ topicId: fallbackTid, tag: targetTag, expected: null }, localBlocked);
            if (q) {
              const sig = MatheData.questionSignature ? MatheData.questionSignature(q) : JSON.stringify(q);
              if (!localBlocked.has(sig)) {
                localBlocked.add(sig);
                list.push(q);
              }
            }
          }
        }
      }
      return list;
    }

    // Fall B: Automatischer Schwächen-Mix (gewichtet nach häufigsten Fehler-Typen & schwächsten Themen)
    const info = getWeaknessSummary();

    // 1. Konkrete häufige Fehler-Typen (bis zu ~50 % der Runde)
    const tagBudget = info.weakTopics.length > 0 ? Math.min(6, Math.ceil(total / 2)) : total;
    const tagPool = [];
    info.mistakes.slice(0, 5).forEach(([tag, cnt]) => {
      const tid = resolveTopicForTag(tag);
      if (tid) tagPool.push({ tag, topicId: tid, weight: Math.min(4, Number(cnt) || 1) });
    });
    if (tagPool.length === 0 && info.reviewItems.length > 0) {
      info.reviewItems.slice(0, 6).forEach((item) => {
        tagPool.push({ tag: item.tag, topicId: item.topicId, weight: 2 });
      });
    }

    let safety = 0;
    while (list.length < tagBudget && tagPool.length > 0 && safety < 40) {
      safety++;
      const entry = tagPool[(safety - 1) % tagPool.length];
      const q = MatheData.generateSimilarQuestion({ topicId: entry.topicId, tag: entry.tag, expected: null }, blocked);
      tryPush(q);
    }

    // 2. Schwächste Themen gewichtet auffüllen (niedrigste %-Quote bekommt mehr Aufgaben)
    const topicCandidates =
      info.weakTopics.length > 0
        ? info.weakTopics
        : info.topicStats
            .slice()
            .sort((a, b) => (a.pct === null ? 50 : a.pct) - (b.pct === null ? 50 : b.pct));

    const weightedIds = [];
    topicCandidates.forEach((t, idx) => {
      const copies = t.pct !== null && t.pct < 65 ? 3 : idx < 2 ? 2 : 1;
      for (let c = 0; c < copies; c++) weightedIds.push(t.id);
    });

    let wi = 0;
    let topicSafety = 0;
    while (list.length < total && weightedIds.length > 0 && topicSafety < 50) {
      topicSafety++;
      const tid = weightedIds[wi % weightedIds.length];
      wi++;
      const batch = MatheData.generateSession(tid, [], blocked);
      if (Array.isArray(batch) && batch.length > 0) {
        tryPush(batch[0]);
      }
    }

    // 3. Sicherheits-Fallback: falls durch sessionSolved-Sperre noch Plätze offen sind
    if (list.length < total && MatheData.TOPICS && MatheData.TOPICS.length > 0) {
      const fallbackTid = (topicCandidates[0] && topicCandidates[0].id) || MatheData.TOPICS[0].id;
      const batch = MatheData.generateSession(fallbackTid, [], new Set());
      for (let i = 0; i < batch.length && list.length < total; i++) {
        list.push(batch[i]);
      }
    }

    // Leicht mischen, damit nicht alle identischen Typen direkt hintereinander stehen
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list.slice(0, total);
  }

  function updatePracticeMetaRow() {
    const row = document.getElementById('practice-meta-row');
    const goalEl = document.getElementById('practice-medal-goal');
    const streakEl = document.getElementById('practice-streak');
    if (!row || !goalEl) return;

    if (state.mode === 'schwaechen') {
      goalEl.textContent = state.weakTargetTag
        ? `🎯 Gezielt: ${state.weakTargetTag}`
        : state.gamificationOn
          ? '🎯 Schwächen-Training · jede Richtige zählt zum Smiley'
          : '🎯 Schwächen-Training';
      if (streakEl) {
        if (state.gamificationOn && state.streak >= 3) {
          streakEl.textContent = `🔥 ${state.streak} in Folge`;
          streakEl.classList.remove('hidden');
        } else {
          streakEl.classList.add('hidden');
        }
      }
      row.classList.remove('hidden');
      return;
    }

    if (!state.gamificationOn || state.isExam || state.mode === 'wiederholung' || !state.mode) {
      row.classList.add('hidden');
      return;
    }

    const topicCorrect = getMedalCorrectCount(state.mode);
    const info = getTopicMedalInfo(topicCorrect);
    if (info.next) {
      const prefix = info.current ? `${info.current.icon} ${info.current.name} · ` : '';
      goalEl.textContent = `${prefix}Noch ${info.remaining} bis ${info.next.name} ${info.next.icon}`;
    } else {
      goalEl.textContent = `💎 Diamant · ${info.correct} richtig`;
    }

    if (streakEl) {
      if (state.streak >= 3) {
        streakEl.textContent = `🔥 ${state.streak} in Folge`;
        streakEl.classList.remove('hidden');
      } else {
        streakEl.classList.add('hidden');
      }
    }
    row.classList.remove('hidden');
  }

  /* ---------- Themen-Unterfilter (z. B. Runden: Alle / Zehner / Hunderter / Rückwärts) ---------- */

  const TOPIC_SUBFILTERS = {
    runden: [
      { id: 'all', label: 'Alle' },
      { id: 'zehner', label: 'Auf Zehner' },
      { id: 'hunderter', label: 'Auf Hunderter' },
      { id: 'rueckwaerts', label: 'Rückwärts' }
    ],
    nachbarzahlen: [
      { id: 'all', label: 'Alle' },
      { id: 'vn', label: 'V / N' },
      { id: 'nz', label: 'Nachbarzehner' },
      { id: 'nh', label: 'Nachbarhunderter' }
    ],
    en1_colours: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en1_numbers: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en1_aboutme: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en1_anglicisms: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en2_pencilcase: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en2_pack_pencilcase: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en2_schoolbag: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ],
    en3_yesno: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'gap', label: 'Lücken' },
      { id: 'write', label: 'Schreiben' }
    ],
    en3_questions: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'gap', label: 'Lücken' },
      { id: 'write', label: 'Schreiben' }
    ],
    en3_confusables: [
      { id: 'all', label: 'Alle' },
      { id: 'choice', label: 'Auswählen' },
      { id: 'write', label: 'Schreiben' }
    ]
  };

  const NUM_INPUT_MODE_KEY = 'teach_num_input_mode_v1';
  state.numberInputMode = (function () {
    try {
      const v = localStorage.getItem(NUM_INPUT_MODE_KEY);
      if (v === 'choice' || v === 'keyboard') return v;
    } catch (_) {}
    return 'keyboard';
  })();

  function setNumberInputMode(mode) {
    if (mode !== 'keyboard' && mode !== 'choice') return;
    state.numberInputMode = mode;
    try { localStorage.setItem(NUM_INPUT_MODE_KEY, mode); } catch (_) {}
  }

  const TEXT_KB_MODE_KEY = 'teach_text_kb_mode_v1';
  state.textKbMode = (function () {
    try {
      const v = localStorage.getItem(TEXT_KB_MODE_KEY);
      if (v === 'kid' || v === 'system') return v;
    } catch (_) {}
    return isTouchViewport() ? 'kid' : 'system';
  })();

  function setTextKbMode(mode) {
    if (mode !== 'kid' && mode !== 'system') return;
    state.textKbMode = mode;
    try { localStorage.setItem(TEXT_KB_MODE_KEY, mode); } catch (_) {}
  }

  function isGermanTextKeyboard(q) {
    return Boolean(
      q &&
        (q.caseSensitive ||
          (q.topicId && q.topicId.startsWith('de_')) ||
          state.subjectId === 'deutsch')
    );
  }

  function mountKidKeyboard(hostEl, inputEl, opts) {
    if (!hostEl || !inputEl) return;
    const isGerman = Boolean(opts && opts.isGerman);
    const onChange = opts && typeof opts.onChange === 'function' ? opts.onChange : null;
    let shiftOn = false;

    inputEl.readOnly = true;
    inputEl.setAttribute('inputmode', 'none');
    inputEl.classList.add('kid-kb-target');

    const keyBtn = (ch, extraClass) =>
      `<button type="button" class="kid-kb-key${extraClass ? ' ' + extraClass : ''}" data-kb-char="${ch}">${ch}</button>`;

    const umlautRowHtml = isGerman
      ? `<div class="kid-kb-row kid-kb-row-umlaut">${['ä', 'ö', 'ü', 'ß'].map((c) => keyBtn(c, 'kid-kb-umlaut')).join('')}</div>`
      : '';

    const row1Html = `<div class="kid-kb-row">${['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'].map((c) => keyBtn(c)).join('')}</div>`;
    const row2Html = `<div class="kid-kb-row kid-kb-row-mid">${['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'].map((c) => keyBtn(c)).join('')}</div>`;
    const row3Keys = ['y', 'x', 'c', 'v', 'b', 'n', 'm'].map((c) => keyBtn(c)).join('');
    const shiftBtnHtml = isGerman
      ? `<button type="button" class="kid-kb-key kid-kb-fn kid-kb-shift" data-kb-action="shift" aria-pressed="false" aria-label="Großschreibung">⇧</button>`
      : '';
    const row3Html = `<div class="kid-kb-row kid-kb-row-bot">${shiftBtnHtml}${row3Keys}<button type="button" class="kid-kb-key kid-kb-fn kid-kb-backspace" data-kb-action="backspace" aria-label="Löschen">⌫</button></div>`;

    const aposHtml = isGerman
      ? ''
      : `<button type="button" class="kid-kb-key kid-kb-fn kid-kb-apos" data-kb-char="'" aria-label="Apostroph">'</button>`;
    const row4Html = `<div class="kid-kb-row kid-kb-row-space">${aposHtml}<button type="button" class="kid-kb-key kid-kb-fn kid-kb-space" data-kb-action="space">Leerzeichen</button><button type="button" class="kid-kb-key kid-kb-fn kid-kb-clear" data-kb-action="clear" aria-label="Alles löschen">Leeren</button></div>`;

    hostEl.innerHTML = `<div class="kid-kb${isGerman ? ' is-german' : ''}" role="group" aria-label="Kinder-Tastatur">${umlautRowHtml}${row1Html}${row2Html}${row3Html}${row4Html}</div>`;

    const kbEl = hostEl.querySelector('.kid-kb');
    const shiftBtn = kbEl ? kbEl.querySelector('[data-kb-action="shift"]') : null;

    function updateShiftVisuals() {
      if (!kbEl) return;
      kbEl.querySelectorAll('[data-kb-char]').forEach((btn) => {
        const base = btn.dataset.kbChar;
        if (base === "'" || base === 'ß') return;
        btn.textContent = shiftOn ? base.toUpperCase() : base;
      });
      if (shiftBtn) {
        shiftBtn.classList.toggle('is-active', shiftOn);
        shiftBtn.setAttribute('aria-pressed', shiftOn ? 'true' : 'false');
      }
    }

    function clearWrongIfNeeded() {
      if (inputEl.classList.contains('is-wrong')) {
        inputEl.value = '';
        inputEl.classList.remove('is-wrong');
      }
    }

    function applyAction(btn) {
      if (!btn || inputEl.disabled) return;
      const action = btn.dataset.kbAction;
      const ch = btn.dataset.kbChar;

      if (action === 'shift') {
        shiftOn = !shiftOn;
        updateShiftVisuals();
        return;
      }

      if (action === 'backspace') {
        if (inputEl.classList.contains('is-wrong')) {
          inputEl.value = '';
          inputEl.classList.remove('is-wrong');
        } else if (inputEl.value.length > 0) {
          inputEl.value = inputEl.value.slice(0, -1);
        }
        if (onChange) onChange();
        return;
      }

      if (action === 'clear') {
        inputEl.value = '';
        inputEl.classList.remove('is-wrong');
        if (onChange) onChange();
        return;
      }

      if (action === 'space') {
        clearWrongIfNeeded();
        if (inputEl.value.length > 0 && !inputEl.value.endsWith(' ')) {
          inputEl.value += ' ';
          if (onChange) onChange();
        }
        return;
      }

      if (ch) {
        clearWrongIfNeeded();
        const out = shiftOn && ch !== "'" && ch !== 'ß' ? ch.toUpperCase() : ch;
        inputEl.value += out;
        if (shiftOn) {
          shiftOn = false;
          updateShiftVisuals();
        }
        if (onChange) onChange();
      }
    }

    if (kbEl) {
      let holdTimer = null;
      let repeatTimer = null;
      let holdTriggered = false;

      const stopRepeat = () => {
        clearTimeout(holdTimer);
        clearInterval(repeatTimer);
        holdTimer = null;
        repeatTimer = null;
      };

      const bsBtn = kbEl.querySelector('[data-kb-action="backspace"]');
      if (bsBtn) {
        bsBtn.addEventListener('pointerdown', () => {
          if (inputEl.disabled) return;
          holdTriggered = false;
          stopRepeat();
          holdTimer = setTimeout(() => {
            holdTriggered = true;
            repeatTimer = setInterval(() => {
              if (inputEl.disabled || inputEl.value.length === 0) {
                stopRepeat();
                return;
              }
              inputEl.value = inputEl.value.slice(0, -1);
              if (onChange) onChange();
            }, 95);
          }, 420);
        });
        bsBtn.addEventListener('pointerup', stopRepeat);
        bsBtn.addEventListener('pointerleave', stopRepeat);
        bsBtn.addEventListener('pointercancel', stopRepeat);
      }

      kbEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.kid-kb-key');
        if (!btn) return;
        if (btn.dataset.kbAction === 'backspace' && holdTriggered) {
          holdTriggered = false;
          return;
        }
        applyAction(btn);
      });
    }
  }

  const NUMERIC_INPUT_TYPES = new Set([
    'single_number',
    'custom_qs',
    'hze_input',
    'zerlegung',
    'neighbors',
    'calc_and_qs',
    'div_rest'
  ]);

  function isKidNumpadActiveForQuestion(q) {
    if (!q || !NUMERIC_INPUT_TYPES.has(q.type)) return false;
    if (q.type === 'single_number' && state.numberInputMode === 'choice') return false;
    return state.textKbMode === 'kid';
  }

  function mountKidNumpad(hostEl, inputs, opts) {
    if (!hostEl || !Array.isArray(inputs) || inputs.length === 0) return;
    const onChange = opts && typeof opts.onChange === 'function' ? opts.onChange : null;
    const isMulti = inputs.length > 1;
    let activeIdx = Math.max(0, inputs.findIndex((n) => !n.disabled));

    const setActive = (idx) => {
      if (idx < 0 || idx >= inputs.length || inputs[idx].disabled) return;
      activeIdx = idx;
      inputs.forEach((n, i) => {
        n.classList.toggle('is-kb-active', i === activeIdx && !n.disabled);
      });
    };

    inputs.forEach((inp, idx) => {
      inp.readOnly = true;
      inp.setAttribute('inputmode', 'none');
      inp.classList.add('kid-kb-target');
      inp.addEventListener('click', () => {
        if (inp.disabled) return;
        if (inp.classList.contains('is-wrong')) {
          inp.value = '';
          inp.classList.remove('is-wrong');
          if (onChange) onChange();
        }
        setActive(idx);
      });
    });

    setActive(activeIdx);

    const digitBtn = (d) =>
      `<button type="button" class="kid-kb-key kid-num-key" data-kb-digit="${d}">${d}</button>`;

    const nextRowHtml = isMulti
      ? `<div class="kid-kb-row"><button type="button" class="kid-kb-key kid-kb-fn kid-num-next" data-kb-action="next">Nächstes Feld →</button></div>`
      : '';

    hostEl.innerHTML = `
      <div class="kid-kb kid-numpad" role="group" aria-label="Kinder-Ziffernblock">
        <div class="kid-kb-row">${digitBtn('1')}${digitBtn('2')}${digitBtn('3')}</div>
        <div class="kid-kb-row">${digitBtn('4')}${digitBtn('5')}${digitBtn('6')}</div>
        <div class="kid-kb-row">${digitBtn('7')}${digitBtn('8')}${digitBtn('9')}</div>
        <div class="kid-kb-row">
          <button type="button" class="kid-kb-key kid-kb-fn kid-num-clear" data-kb-action="clear" aria-label="Feld leeren">Leeren</button>
          ${digitBtn('0')}
          <button type="button" class="kid-kb-key kid-kb-fn kid-kb-backspace kid-num-bs" data-kb-action="backspace" aria-label="Löschen">⌫</button>
        </div>
        ${nextRowHtml}
      </div>
    `;

    hostEl._focusFirstWrong = () => {
      const wrongIdx = inputs.findIndex((n) => !n.disabled && n.classList.contains('is-wrong'));
      if (wrongIdx !== -1) {
        setActive(wrongIdx);
      } else {
        const firstEnabled = inputs.findIndex((n) => !n.disabled);
        if (firstEnabled !== -1) setActive(firstEnabled);
      }
    };

    const advanceField = () => {
      for (let step = 1; step <= inputs.length; step++) {
        const cand = (activeIdx + step) % inputs.length;
        if (!inputs[cand].disabled) {
          setActive(cand);
          return;
        }
      }
    };

    const getCur = () => {
      if (inputs[activeIdx] && !inputs[activeIdx].disabled) return inputs[activeIdx];
      const nextIdx = inputs.findIndex((n) => !n.disabled);
      if (nextIdx === -1) return null;
      setActive(nextIdx);
      return inputs[nextIdx];
    };

    const applyAction = (btn) => {
      const cur = getCur();
      if (!cur) return;
      const action = btn.dataset.kbAction;
      const digit = btn.dataset.kbDigit;

      if (action === 'next') {
        advanceField();
        return;
      }

      if (action === 'clear') {
        cur.value = '';
        cur.classList.remove('is-wrong');
        if (onChange) onChange();
        return;
      }

      if (action === 'backspace') {
        if (cur.classList.contains('is-wrong')) {
          cur.value = '';
          cur.classList.remove('is-wrong');
          if (onChange) onChange();
          return;
        }
        if (cur.value.length > 0) {
          cur.value = cur.value.slice(0, -1);
          if (onChange) onChange();
        } else if (isMulti) {
          for (let i = activeIdx - 1; i >= 0; i--) {
            if (!inputs[i].disabled) {
              setActive(i);
              break;
            }
          }
        }
        return;
      }

      if (digit !== undefined) {
        if (cur.classList.contains('is-wrong')) {
          cur.value = '';
          cur.classList.remove('is-wrong');
        }
        const isSingleDigit = ['ans-h', 'ans-z', 'ans-e'].includes(cur.id);
        if (isSingleDigit) {
          cur.value = digit;
          if (onChange) onChange();
          const nextIdx = inputs.findIndex((n, i) => i > activeIdx && !n.disabled);
          if (nextIdx !== -1) setActive(nextIdx);
        } else if (cur.value.length < 6) {
          cur.value += digit;
          if (onChange) onChange();
        }
      }
    };

    const kbEl = hostEl.querySelector('.kid-kb');
    if (kbEl) {
      let holdTimer = null;
      let repeatTimer = null;
      let holdTriggered = false;

      const stopRepeat = () => {
        clearTimeout(holdTimer);
        clearInterval(repeatTimer);
        holdTimer = null;
        repeatTimer = null;
      };

      const bsBtn = kbEl.querySelector('[data-kb-action="backspace"]');
      if (bsBtn) {
        bsBtn.addEventListener('pointerdown', () => {
          const cur = getCur();
          if (!cur) return;
          holdTriggered = false;
          stopRepeat();
          holdTimer = setTimeout(() => {
            holdTriggered = true;
            repeatTimer = setInterval(() => {
              const c = getCur();
              if (!c || c.value.length === 0) {
                stopRepeat();
                return;
              }
              c.value = c.value.slice(0, -1);
              if (onChange) onChange();
            }, 95);
          }, 420);
        });
        bsBtn.addEventListener('pointerup', stopRepeat);
        bsBtn.addEventListener('pointerleave', stopRepeat);
        bsBtn.addEventListener('pointercancel', stopRepeat);
      }

      kbEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.kid-kb-key');
        if (!btn) return;
        if (btn.dataset.kbAction === 'backspace' && holdTriggered) {
          holdTriggered = false;
          return;
        }
        applyAction(btn);
      });
    }
  }

  const EN_NUMBER_RANGE_TOPICS = new Set(['en1_numbers', 'en1_neighbours', 'en1_listen']);
  const EN_NUMBER_RANGE_OPTS = [
    { id: 'all', label: '0–20' },
    { id: '1-10', label: '1–10' },
    { id: '10-20', label: '10–20' }
  ];

  function buildNumberChoices(q) {
    if (Array.isArray(q._numChoices) && q._numChoices.length >= 4) return q._numChoices;
    const ans = Number(q.expected);
    const set = new Set([ans]);
    const isSmall = (q.topicId && q.topicId.startsWith('en')) || (ans >= 0 && ans <= 20 && !q.inlinePrefix);
    const minVal = q.numRange === '1-10' ? 1 : q.numRange === '10-20' ? 10 : 0;
    const maxVal = q.numRange === '1-10' ? 10 : isSmall ? 20 : Math.max(1000, ans + 50);

    const candidates = [];
    if (isSmall) {
      const conf = { 0: [1, 10], 2: [3, 12], 3: [2, 13], 4: [5, 14], 5: [4, 15], 6: [7, 16], 7: [6, 17], 8: [9, 18], 9: [8, 19], 10: [0, 20], 11: [1, 12], 12: [13, 2, 20], 13: [12, 3, 14], 14: [4, 13, 15], 15: [5, 14, 16], 16: [6, 15, 17], 17: [7, 16, 18], 18: [8, 17, 19], 19: [9, 18, 20], 20: [12, 10, 19] };
      if (conf[ans]) candidates.push(...conf[ans]);
      candidates.push(ans - 1, ans + 1, ans - 2, ans + 2, ans - 3, ans + 3);
    } else if (ans >= 100 && ans % 100 === 0) {
      candidates.push(ans - 100, ans + 100, ans - 200, ans + 200, ans - 10, ans + 10);
    } else if (ans >= 20 && ans % 10 === 0) {
      candidates.push(ans - 10, ans + 10, ans - 20, ans + 20, ans - 100, ans + 100);
    } else {
      const s = String(ans);
      if (s.length === 2 && s[0] !== s[1]) candidates.push(Number(s[1] + s[0]));
      if (s.length === 3 && s[1] !== s[2]) candidates.push(Number(s[0] + s[2] + s[1]));
      candidates.push(ans - 1, ans + 1, ans - 10, ans + 10, ans - 2, ans + 2, ans - 100, ans + 100);
    }

    // Mischen der Kandidaten
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    for (let i = 0; i < candidates.length && set.size < 4; i++) {
      const c = candidates[i];
      if (Number.isInteger(c) && c >= minVal && c <= maxVal) set.add(c);
    }
    let step = 1;
    while (set.size < 4 && step < 50) {
      if (ans + step <= maxVal) set.add(ans + step);
      if (set.size < 4 && ans - step >= minVal) set.add(ans - step);
      step += 1;
    }
    const arr = [...set].map(String);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    q._numChoices = arr;
    return arr;
  }

  function renderTopicSubfilterBar() {
    const bar = document.getElementById('topic-subfilter-bar');
    if (!bar) return;
    const opts = !state.isExam && state.mode && TOPIC_SUBFILTERS[state.mode];
    const showEnRange = !state.isExam && state.mode && EN_NUMBER_RANGE_TOPICS.has(state.mode);
    const curQ = state.questions && state.questions[state.index];
    const isSingleNum = Boolean(curQ && curQ.type === 'single_number');
    const isOtherNum = Boolean(curQ && !isSingleNum && NUMERIC_INPUT_TYPES.has(curQ.type));
    const showTextKbMode = Boolean(curQ && curQ.type === 'text_input');

    if (!opts && !showEnRange && !isSingleNum && !isOtherNum && !showTextKbMode) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const parts = [];
    if (opts) {
      const active = state.subFilter || 'all';
      parts.push(
        opts
          .map(
            (o) =>
              `<button type="button" class="subfilter-btn ${o.id === active ? 'is-active' : ''}" data-subfilter="${o.id}" aria-pressed="${o.id === active}">${o.label}</button>`
          )
          .join('')
      );
    }
    if (showEnRange) {
      if (parts.length > 0) parts.push('<span class="subfilter-sep" aria-hidden="true"></span>');
      const activeRange = state.numRange || 'all';
      parts.push(
        EN_NUMBER_RANGE_OPTS.map(
          (o) =>
            `<button type="button" class="subfilter-btn ${o.id === activeRange ? 'is-active' : ''}" data-num-range="${o.id}" aria-pressed="${o.id === activeRange}">${o.label}</button>`
        ).join('')
      );
    }
    if (isSingleNum) {
      if (parts.length > 0) parts.push('<span class="subfilter-sep" aria-hidden="true"></span>');
      const activeNumUi =
        state.numberInputMode === 'choice'
          ? 'choice'
          : state.textKbMode === 'kid'
            ? 'kid'
            : 'system';
      parts.push(
        `<button type="button" class="subfilter-btn ${activeNumUi === 'kid' ? 'is-active' : ''}" data-num-ui="kid" aria-pressed="${activeNumUi === 'kid'}">🔢 Kinder-Tastatur</button>` +
        `<button type="button" class="subfilter-btn ${activeNumUi === 'choice' ? 'is-active' : ''}" data-num-ui="choice" aria-pressed="${activeNumUi === 'choice'}">☑️ Auswahl</button>` +
        `<button type="button" class="subfilter-btn ${activeNumUi === 'system' ? 'is-active' : ''}" data-num-ui="system" aria-pressed="${activeNumUi === 'system'}">⌨️ System</button>`
      );
    }
    if (isOtherNum) {
      if (parts.length > 0) parts.push('<span class="subfilter-sep" aria-hidden="true"></span>');
      const km = state.textKbMode || 'kid';
      parts.push(
        `<button type="button" class="subfilter-btn ${km === 'kid' ? 'is-active' : ''}" data-text-kb-mode="kid" aria-pressed="${km === 'kid'}">🔢 Kinder-Tastatur</button>` +
        `<button type="button" class="subfilter-btn ${km === 'system' ? 'is-active' : ''}" data-text-kb-mode="system" aria-pressed="${km === 'system'}">⌨️ System</button>`
      );
    }
    if (showTextKbMode) {
      if (parts.length > 0) parts.push('<span class="subfilter-sep" aria-hidden="true"></span>');
      const km = state.textKbMode || 'kid';
      parts.push(
        `<button type="button" class="subfilter-btn ${km === 'kid' ? 'is-active' : ''}" data-text-kb-mode="kid" aria-pressed="${km === 'kid'}">🔤 Kinder-Tastatur</button>` +
        `<button type="button" class="subfilter-btn ${km === 'system' ? 'is-active' : ''}" data-text-kb-mode="system" aria-pressed="${km === 'system'}">⌨️ System</button>`
      );
    }

    bar.innerHTML = parts.join('');
    bar.classList.remove('hidden');

    const preserveAndRerender = (q, focusSystem) => {
      const saved = {};
      el.answerArea.querySelectorAll('input').forEach((inp) => {
        if (!inp.id) return;
        saved[inp.id] = {
          val: inp.value,
          wrong: inp.classList.contains('is-wrong'),
          correct: inp.classList.contains('is-correct'),
          disabled: inp.disabled
        };
      });
      renderAnswerUI(q);
      enhanceInputs();
      let firstEnabled = null;
      el.answerArea.querySelectorAll('input').forEach((inp) => {
        const rec = inp.id && saved[inp.id];
        if (rec) {
          inp.value = rec.val;
          if (rec.wrong) inp.classList.add('is-wrong');
          if (rec.correct) inp.classList.add('is-correct');
          if (rec.disabled) inp.disabled = true;
        }
        if (!firstEnabled && !inp.disabled) firstEnabled = inp;
      });
      if (focusSystem && firstEnabled && !isTouchViewport()) {
        firstEnabled.focus();
      }
      scheduleLiveInputBroadcast(true);
    };

    bar.querySelectorAll('[data-subfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.dataset.subfilter;
        if (nextFilter === state.subFilter) return;
        startSession(state.mode, { subFilter: nextFilter, numRange: state.numRange, forceFresh: true });
      });
    });

    bar.querySelectorAll('[data-num-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextRange = btn.dataset.numRange;
        if (nextRange === (state.numRange || 'all')) return;
        startSession(state.mode, { subFilter: state.subFilter, numRange: nextRange, forceFresh: true });
      });
    });

    bar.querySelectorAll('[data-num-ui]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextUi = btn.dataset.numUi;
        if (nextUi === 'choice') {
          setNumberInputMode('choice');
        } else {
          setNumberInputMode('keyboard');
          setTextKbMode(nextUi);
        }
        const q = state.questions && state.questions[state.index];
        if (q && q.type === 'single_number' && !state.checked) {
          state.selectedChoice = null;
          preserveAndRerender(q, nextUi === 'system');
        }
        renderTopicSubfilterBar();
      });
    });

    bar.querySelectorAll('[data-text-kb-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.textKbMode;
        if (nextMode === state.textKbMode) return;
        setTextKbMode(nextMode);
        const q = state.questions && state.questions[state.index];
        if (q && (q.type === 'text_input' || NUMERIC_INPUT_TYPES.has(q.type)) && !state.checked) {
          preserveAndRerender(q, nextMode === 'system');
        }
        renderTopicSubfilterBar();
      });
    });
  }

  /* ---------- Laufende Runden dauerhaft speichern & fortsetzen ---------- */

  const SAVED_SESSIONS_KEY = 'teach_saved_sessions_v1';

  function loadSavedSessions() {
    try {
      const raw = localStorage.getItem(SAVED_SESSIONS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeSavedSessions(map) {
    try {
      const keys = Object.keys(map || {});
      if (keys.length > 40) {
        keys
          .sort((a, b) => ((map[a] && map[a].updatedAt) || 0) - ((map[b] && map[b].updatedAt) || 0))
          .slice(0, keys.length - 40)
          .forEach((k) => { delete map[k]; });
      }
      localStorage.setItem(SAVED_SESSIONS_KEY, JSON.stringify(map || {}));
    } catch (_) {}
  }

  function getSavedSessionKey(modeId, tag) {
    const sid = getActiveSubjectId();
    const activeUnit = MatheData.getActiveUnit ? MatheData.getActiveUnit() : null;
    const uid = (activeUnit && activeUnit.id) || 'default';
    return `${sid}|${uid}|${modeId}${tag ? '|' + tag : ''}`;
  }

  function getResumableSession(modeId, tag) {
    if (!modeId) return null;
    if (modeId === 'wiederholung' && getActiveReviewQueue().length === 0) return null;
    const map = loadSavedSessions();
    const key = getSavedSessionKey(modeId, tag);
    const entry = map[key];
    if (!entry || !Array.isArray(entry.questions) || entry.questions.length === 0) return null;
    if (entry.appVersion !== APP_VERSION) return null;
    const curDiff = MatheData.getDifficulty ? MatheData.getDifficulty() : 'normal';
    if (entry.difficulty && entry.difficulty !== curDiff) return null;
    const idx = Number(entry.index);
    if (!Number.isInteger(idx) || idx < 0 || idx >= entry.questions.length) return null;
    return entry;
  }

  function saveActiveSession() {
    if (!state.mode || !Array.isArray(state.questions) || state.questions.length === 0) return;
    const key = getSavedSessionKey(state.mode, state.weakTargetTag);
    const resumeIndex = state.checked ? state.index + 1 : state.index;
    const map = loadSavedSessions();
    if (resumeIndex >= state.questions.length) {
      if (map[key]) {
        delete map[key];
        writeSavedSessions(map);
      }
      return;
    }
    map[key] = {
      appVersion: APP_VERSION,
      mode: state.mode,
      isExam: Boolean(state.isExam),
      weakTargetTag: state.weakTargetTag || null,
      subFilter: state.subFilter || 'all',
      numRange: state.numRange || 'all',
      difficulty: MatheData.getDifficulty ? MatheData.getDifficulty() : 'normal',
      questions: state.questions,
      index: resumeIndex,
      streak: state.streak || 0,
      results: Array.isArray(state.results) ? state.results : [],
      updatedAt: Date.now()
    };
    writeSavedSessions(map);
  }

  function clearSavedSession(modeId, tag) {
    if (!modeId) return;
    const map = loadSavedSessions();
    const key = getSavedSessionKey(modeId, tag);
    if (map[key]) {
      delete map[key];
      writeSavedSessions(map);
    }
  }

  function clearSavedSessionsForSubject(sid) {
    const map = loadSavedSessions();
    const prefix = `${sid}|`;
    let changed = false;
    Object.keys(map).forEach((k) => {
      if (k.startsWith(prefix)) {
        delete map[k];
        changed = true;
      }
    });
    if (changed) writeSavedSessions(map);
  }

  function clearAllSavedSessions() {
    try { localStorage.removeItem(SAVED_SESSIONS_KEY); } catch (_) {}
  }

  /* ---------- Session starten ---------- */

  const sessionSolved = new Set();

  function startSession(modeId, extraOpt) {
    const targetTag = extraOpt && extraOpt.tag ? extraOpt.tag : null;
    const forceFresh = Boolean(extraOpt && extraOpt.forceFresh);
    const saved = !forceFresh ? getResumableSession(modeId, targetTag) : null;

    if (saved) {
      state.mode = saved.mode;
      state.isExam = Boolean(saved.isExam);
      state.weakTargetTag = saved.weakTargetTag || null;
      state.subFilter = saved.subFilter || 'all';
      state.numRange = saved.numRange || 'all';
      state.questions = saved.questions;
      state.index = saved.index;
      state.streak = saved.streak || 0;
      state.results = Array.isArray(saved.results) ? saved.results : [];
      renderTopicSubfilterBar();
      showView('practice');
      renderQuestion();
      saveActiveSession();
      return;
    }

    state.mode = modeId;
    state.isExam = modeId === 'probearbeit';
    state.weakTargetTag = targetTag;
    state.subFilter = extraOpt && extraOpt.subFilter ? extraOpt.subFilter : 'all';
    state.numRange = extraOpt && extraOpt.numRange ? extraOpt.numRange : 'all';
    if (modeId === 'schwaechen') {
      state.questions = generateWeaknessQuestions(state.weakTargetTag ? 10 : 12, state.weakTargetTag);
    } else {
      state.questions = MatheData.generateSession(modeId, getActiveReviewQueue(), sessionSolved, {
        subFilter: state.subFilter,
        numRange: state.numRange
      });
    }
    state.index = 0;
    state.streak = 0;
    state.results = [];
    renderTopicSubfilterBar();
    showView('practice');
    renderQuestion();
    saveActiveSession();
  }

  /* ---------- Aktuelle Aufgabe rendern ---------- */

  function renderQuestion() {
    const q = state.questions[state.index];
    state.checked = false;
    state.attempts = 0;
    state.selectedChoice = null;
    state.selectedCloser = null;
    state.orderedTiles = [];

    const total = state.questions.length;
    el.stepIndicator.textContent = `${state.index + 1} / ${total}`;
    el.progressFill.style.width = `${Math.round((state.index / total) * 100)}%`;
    updatePracticeMetaRow();

    if (el.repeatNote) {
      el.repeatNote.classList.toggle('hidden', !q.isRepeat);
    }

    el.questionPrompt.textContent = q.prompt;
    if (el.promptAudioBtn) {
      let pSpeech = null;
      if (q.topicId && q.topicId.startsWith('mv_')) {
        pSpeech = { text: q.speechText || q.prompt, lang: 'de-DE', rate: 0.88 };
      } else if (q.topicId && (q.topicId.startsWith('en1_') || q.topicId.startsWith('en2_') || q.topicId.startsWith('en3_'))) {
        const rawP = String(q.prompt || '').trim();
        const enPart = rawP.includes(' – ') ? rawP.split(' – ')[0].trim() : rawP;
        if (enPart && !/[„“äöüÄÖÜß]/.test(enPart)) {
          pSpeech = { text: enPart, lang: 'en-GB', rate: 0.60 };
        }
      }
      if (pSpeech && pSpeech.text) {
        el.promptAudioBtn.classList.remove('hidden');
        el.promptAudioBtn.dataset.speech = pSpeech.text;
        el.promptAudioBtn.dataset.lang = pSpeech.lang;
        el.promptAudioBtn.dataset.rate = String(pSpeech.rate);
      } else {
        el.promptAudioBtn.classList.add('hidden');
        delete el.promptAudioBtn.dataset.speech;
      }
    }
    el.questionVisual.innerHTML = q.visualHtml || '';

    const refEl = document.getElementById('question-ref');
    if (refEl) {
      refEl.textContent = q.ref || '';
    }

    // Interaktive 2-Stufen-Hilfe (Schritt 1: Denkanstoß, Schritt 2: markierter Zwischenschritt + Buch-Beispiel)
    el.hintBox.classList.add('hidden');
    const step2Html = MatheData.buildStep2Html ? MatheData.buildStep2Html(q) : '';
    const hasStep2 = Boolean(step2Html || q.exampleHtml);
    el.hintBox.innerHTML = `
      <div><strong>Schritt 1 · Denkanstoß:</strong> ${q.hint}</div>
      ${
        hasStep2
          ? `
        <div class="hint-step2-actions">
          <button type="button" id="hint-step2-btn" class="btn btn-quiet btn-sm">Schritt 2: Zwischenschritt &amp; Beispiel zeigen →</button>
        </div>
        <div id="hint-step2-wrap" class="hidden">
          ${step2Html}
          ${q.exampleHtml || ''}
        </div>`
          : ''
      }
    `;
    const step2Btn = document.getElementById('hint-step2-btn');
    const step2Wrap = document.getElementById('hint-step2-wrap');
    if (step2Btn && step2Wrap) {
      step2Btn.addEventListener('click', () => {
        step2Wrap.classList.remove('hidden');
        step2Btn.classList.add('hidden');
      });
    }
    el.hintToggleBtn.textContent = '? Hilfe';

    // Feedback & Buttons zurücksetzen
    el.feedbackBanner.classList.add('hidden');
    el.feedbackBanner.className = 'feedback-banner hidden';
    el.checkBtn.classList.remove('hidden');
    el.checkBtn.textContent = 'Prüfen';
    el.checkBtn.disabled = false;
    el.nextBtn.classList.add('hidden');
    el.nextBtn.textContent =
      state.index + 1 === total ? 'Auswertung →' : 'Weiter →';

    renderAnswerUI(q);
    renderTopicSubfilterBar();
    state.fingerTrickOn = false;
    renderFingerTrickState(q);
    enhanceInputs();
    broadcastLiveQuestion('open', '');

    // Erstes Eingabefeld fokussieren (nur am Desktop mit Maus/Tastatur)
    const firstInput = el.answerArea.querySelector('input');
    if (firstInput && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      firstInput.focus();
    }
  }

  /* ---------- Runden: Optionaler Finger-Trick (Zuhalten + Nachbar-Hinweisgeber) ---------- */

  const fingerTrickBtn = document.getElementById('finger-trick-btn');
  const fingerTrickNote = document.getElementById('finger-trick-note');

  function getRoundingFingerInfo(q) {
    if (state.isExam || !q || q.topicId !== 'runden' || q.type !== 'single_number' || !q.inlinePrefix) {
      return null;
    }
    const m = String(q.inlinePrefix).match(/^(\d+)(\s*≈.*)$/);
    if (!m) return null;
    const numStr = m[1];
    const rest = m[2];
    if (q.tag === 'Runde auf Zehner' && numStr.length >= 2) {
      const coverIdx = numStr.length - 2;
      const neighborIdx = numStr.length - 1;
      return {
        numStr,
        rest,
        coverIdx,
        neighborIdx,
        coverDigit: numStr[coverIdx],
        neighborDigit: numStr[neighborIdx],
        placeName: 'Zehnerstelle',
        neighborName: 'Einerstelle'
      };
    }
    if (q.tag === 'Runde auf Hunderter' && numStr.length >= 3) {
      const coverIdx = numStr.length - 3;
      const neighborIdx = numStr.length - 2;
      return {
        numStr,
        rest,
        coverIdx,
        neighborIdx,
        coverDigit: numStr[coverIdx],
        neighborDigit: numStr[neighborIdx],
        placeName: 'Hunderterstelle',
        neighborName: 'Zehnerstelle'
      };
    }
    return null;
  }

  function renderFingerTrickState(q) {
    const info = getRoundingFingerInfo(q);
    if (!info) {
      if (fingerTrickBtn) {
        fingerTrickBtn.classList.add('hidden');
        fingerTrickBtn.classList.remove('is-active');
        fingerTrickBtn.setAttribute('aria-pressed', 'false');
      }
      if (fingerTrickNote) fingerTrickNote.classList.add('hidden');
      return;
    }

    if (fingerTrickBtn) {
      fingerTrickBtn.classList.remove('hidden');
      fingerTrickBtn.classList.toggle('is-active', Boolean(state.fingerTrickOn));
      fingerTrickBtn.setAttribute('aria-pressed', String(Boolean(state.fingerTrickOn)));
    }

    const prefixSpan = document.getElementById('inline-prefix-span');
    if (state.fingerTrickOn) {
      if (prefixSpan) {
        const digitsHtml = info.numStr
          .split('')
          .map((ch, idx) => {
            if (idx === info.coverIdx) {
              return `<span class="ft-digit ft-cover" title="Zuhalten"><span class="ft-finger" aria-hidden="true">👆</span>${ch}</span>`;
            }
            if (idx === info.neighborIdx) {
              return `<span class="ft-digit ft-neighbor" title="Hinweisgeber">${ch}</span>`;
            }
            return `<span class="ft-digit">${ch}</span>`;
          })
          .join('');
        prefixSpan.innerHTML = `${digitsHtml}${info.rest}`;
      }
      if (fingerTrickNote) {
        fingerTrickNote.innerHTML =
          `<strong>👆 Finger-Trick:</strong> Halte die ${info.placeName} (<strong>${info.coverDigit}</strong>) zu. ` +
          `Der Nachbar rechts daneben (<strong>${info.neighborDigit}</strong>, ${info.neighborName}) sagt dir, ` +
          `ob die vordere Zahl gleich bleibt (<strong>0–4</strong>) oder um 1 größer wird (<strong>5–9</strong>).`;
        fingerTrickNote.classList.remove('hidden');
      }
    } else {
      if (prefixSpan) prefixSpan.textContent = q.inlinePrefix;
      if (fingerTrickNote) fingerTrickNote.classList.add('hidden');
    }
  }

  if (fingerTrickBtn) {
    fingerTrickBtn.addEventListener('click', () => {
      const q = state.questions[state.index];
      if (!getRoundingFingerInfo(q)) return;
      state.fingerTrickOn = !state.fingerTrickOn;
      renderFingerTrickState(q);
    });
  }

  /* ---------- Eingabe-Komfort & Tastatur-Scroll ---------- */

  let focusedInput = null;
  const clearFieldBtn = document.getElementById('clear-field-btn');

  if (clearFieldBtn) {
    clearFieldBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (focusedInput && !focusedInput.disabled) {
        focusedInput.value = '';
        focusedInput.classList.remove('is-wrong');
        focusedInput.focus();
        scheduleLiveInputBroadcast();
      }
    });
  }

  function isTouchViewport() {
    return (
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 900
    );
  }

  let kbScrollTimer = null;

  function ensureFocusedInputVisible() {
    if (!focusedInput || !document.body.classList.contains('kb-open')) return;
    const vv = window.visualViewport;
    const visibleTop = vv ? vv.offsetTop + 12 : 12;
    const visibleBottom = vv ? vv.offsetTop + vv.height - 16 : window.innerHeight - 16;

    const rect = focusedInput.getBoundingClientRect();
    if (rect.bottom > visibleBottom) {
      window.scrollBy({ top: rect.bottom - visibleBottom + 10, behavior: 'smooth' });
    } else if (rect.top < visibleTop) {
      window.scrollBy({ top: rect.top - visibleTop - 10, behavior: 'smooth' });
    }
  }

  function updateKbOffset() {
    if (!document.body.classList.contains('kb-open')) {
      document.documentElement.style.setProperty('--kb-offset', '0px');
      document.body.classList.remove('kb-tight');
      return;
    }
    if (window.visualViewport) {
      const vv = window.visualViewport;
      const offset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
      document.documentElement.style.setProperty('--kb-offset', `${Math.round(offset)}px`);
      document.body.classList.toggle('kb-tight', vv.height < 420);
    } else {
      document.body.classList.toggle('kb-tight', window.innerHeight < 420);
    }
    clearTimeout(kbScrollTimer);
    kbScrollTimer = setTimeout(ensureFocusedInputVisible, 90);
  }

  function setKeyboardOpen(open) {
    document.body.classList.toggle('kb-open', open && isTouchViewport());
    updateKbOffset();
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateKbOffset);
    window.visualViewport.addEventListener('scroll', updateKbOffset);
  }
  window.addEventListener('resize', updateKbOffset);

  function enhanceInputs() {
    setKeyboardOpen(false);
    focusedInput = null;
    const inputs = Array.from(el.answerArea.querySelectorAll('input'));
    if (inputs.length === 0) return;

    inputs.forEach((inp, idx) => {
      const isLast = idx === inputs.length - 1;
      const isSingleDigit = ['ans-h', 'ans-z', 'ans-e'].includes(inp.id);
      inp.setAttribute('enterkeyhint', isLast ? 'done' : 'next');
      // Unterdrückt unnötige Autofill-Leisten (Passwörter/Kreditkarte/Standort) auf Android & iOS
      inp.setAttribute('autocomplete', 'off');
      inp.setAttribute('autocorrect', 'off');
      inp.setAttribute('autocapitalize', 'off');
      inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('data-lpignore', 'true');
      inp.setAttribute('data-1p-ignore', 'true');
      inp.setAttribute('data-form-type', 'other');

      inp.addEventListener('focus', () => {
        focusedInput = inp;
        // Falsches Feld nach 1. Versuch beim Antippen sofort leeren (kein Backspace-Gefummel)
        if (inp.classList.contains('is-wrong')) {
          inp.value = '';
          inp.classList.remove('is-wrong');
          scheduleLiveInputBroadcast();
        }
        if (isTouchViewport() && !inp.readOnly) {
          setKeyboardOpen(true);
          // Zwei Zeitpunkte: nach Tastatur-Start (120ms) und nach evtl. Extra-Leiste (380ms)
          setTimeout(() => {
            updateKbOffset();
            ensureFocusedInputVisible();
          }, 120);
          setTimeout(() => {
            updateKbOffset();
            ensureFocusedInputVisible();
          }, 380);
        }
      });

      inp.addEventListener('blur', () => {
        setTimeout(() => {
          const active = document.activeElement;
          const stillInInput = active && el.answerArea.contains(active) && active.tagName === 'INPUT';
          if (!stillInInput) {
            setKeyboardOpen(false);
          }
        }, 80);
      });

      // Einstellige H/Z/E-Felder: neue Ziffer ersetzt alte & springt direkt weiter
      if (isSingleDigit) {
        inp.addEventListener('input', () => {
          const digits = inp.value.replace(/\D/g, '');
          if (digits.length > 1) {
            inp.value = digits.slice(-1);
          }
          if (inp.value.length === 1) {
            const next = inputs.slice(idx + 1).find((n) => !n.disabled);
            if (next) next.focus();
          }
        });
      }

      // Live-Vorschau beim Eintippen von Zahlen (entprellt) aktualisieren
      inp.addEventListener('input', () => {
        scheduleLiveInputBroadcast();
      });

      // Enter / "Weiter" / "Fertig" auf der Tastatur
      inp.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        e.stopPropagation();
        const next = inputs.slice(idx + 1).find((n) => !n.disabled);
        if (next) {
          next.focus();
        } else {
          inp.blur();
          setKeyboardOpen(false);
          if (!state.checked) checkAnswer();
        }
      });
    });
  }

  function renderAnswerUI(q) {
    const isKidText = Boolean(q.type === 'text_input' && state.textKbMode === 'kid');
    const isKidNum = isKidNumpadActiveForQuestion(q);
    const isKidKbActive = isKidText || isKidNum;
    if (el.viewPractice) el.viewPractice.classList.toggle('has-kid-kb', isKidKbActive);
    document.body.classList.toggle('kid-kb-active', isKidKbActive);

    renderAnswerBody(q, isKidText);

    if (isKidNum) {
      const numInputs = Array.from(el.answerArea.querySelectorAll('input'));
      if (numInputs.length > 0) {
        const host = document.createElement('div');
        host.id = 'kid-kb-host';
        host.className = 'kid-kb-host kid-numpad-host';
        el.answerArea.appendChild(host);
        mountKidNumpad(host, numInputs, {
          onChange: () => scheduleLiveInputBroadcast()
        });
      }
    }
  }

  function renderAnswerBody(q, isKidText) {
    if (q.speechText && state.soundOn && (q.autoSpeak || q.topicId === 'de_diktat' || q.topicId === 'en1_listen')) {
      const autoLang = q.speechLang || 'de-DE';
      const autoRate = String(autoLang).toLowerCase().startsWith('en') ? 0.78 : 0.88;
      setTimeout(() => speakText(q.speechText, autoLang, autoRate), 260);
    }

    if (q.type === 'text_input') {
      const useKidKb = isKidText;
      el.answerArea.innerHTML = `
        <div class="input-row">
          <input id="ans-text" class="text-word-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" ${useKidKb ? 'readonly inputmode="none"' : ''} placeholder="${q.placeholder || 'Antwort'}" aria-label="Antwort" />
        </div>
        ${useKidKb ? '<div id="kid-kb-host" class="kid-kb-host"></div>' : ''}
      `;
      if (useKidKb) {
        const inp = document.getElementById('ans-text');
        const host = document.getElementById('kid-kb-host');
        mountKidKeyboard(host, inp, {
          isGerman: isGermanTextKeyboard(q),
          onChange: () => scheduleLiveInputBroadcast()
        });
      }
      return;
    }

    if (q.type === 'single_number' && state.numberInputMode === 'choice') {
      const choices = buildNumberChoices(q);
      const eqRow =
        q.inlinePrefix || q.inlineSuffix
          ? `<div class="inline-math-row num" style="margin-bottom:0.75rem;">${q.inlinePrefix ? `<span id="inline-prefix-span">${q.inlinePrefix}</span>` : ''}<span class="book-chip">?</span>${q.inlineSuffix ? `<span>${q.inlineSuffix}</span>` : ''}</div>`
          : '';
      const unitSuffix = q.unit ? ` ${q.unit}` : '';
      el.answerArea.innerHTML = `
        ${eqRow}
        <div class="choice-grid">
          ${choices
            .map((val) => `<button type="button" class="choice-btn num" data-val="${val}">${val}${unitSuffix}</button>`)
            .join('')}
        </div>
      `;
      el.answerArea.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.checked) return;
          state.selectedChoice = btn.dataset.val;
          el.answerArea.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('selected', 'is-retry'));
          btn.classList.add('selected');
          scheduleLiveInputBroadcast(true);
        });
      });
      return;
    }

    if (q.type === 'single_number' || q.type === 'custom_qs') {
      if (q.inlinePrefix || q.inlineSuffix) {
        el.answerArea.innerHTML = `
          <div class="inline-math-row num">
            ${q.inlinePrefix ? `<span id="inline-prefix-span">${q.inlinePrefix}</span>` : ''}
            <input id="ans-main" class="num-input md" type="number" inputmode="numeric" autocomplete="off" placeholder="?" aria-label="Lösung" />
            ${q.inlineSuffix ? `<span>${q.inlineSuffix}</span>` : ''}
          </div>
        `;
      } else {
        el.answerArea.innerHTML = `
          <div class="input-row">
            <input id="ans-main" class="num-input" type="number" inputmode="numeric" autocomplete="off" placeholder="?" aria-label="Lösung" />
            ${q.unit ? `<span>${q.unit}</span>` : ''}
          </div>
        `;
      }
      return;
    }

    if (q.type === 'hze_input') {
      el.answerArea.innerHTML = `
        <div style="display:flex;justify-content:center;width:100%;">
          <div class="hze-table with-zahl">
            <div class="hze-head">H</div>
            <div class="hze-head">Z</div>
            <div class="hze-head">E</div>
            <div class="hze-head">Zahl</div>
            <div class="hze-cell"><input id="ans-h" class="num-input sm" type="number" inputmode="numeric" min="0" max="9" aria-label="Hunderter" /></div>
            <div class="hze-cell"><input id="ans-z" class="num-input sm" type="number" inputmode="numeric" min="0" max="9" aria-label="Zehner" /></div>
            <div class="hze-cell"><input id="ans-e" class="num-input sm" type="number" inputmode="numeric" min="0" max="9" aria-label="Einer" /></div>
            <div class="hze-cell"><input id="ans-zahl" class="num-input md" type="number" inputmode="numeric" aria-label="Zahl" /></div>
          </div>
        </div>
      `;
      return;
    }

    if (q.type === 'zerlegung') {
      el.answerArea.innerHTML = `
        <div class="inline-math-row num">
          <span>${q.num} =</span>
          <input id="ans-hval" class="num-input md" type="number" inputmode="numeric" placeholder="H" aria-label="Hunderterwert" />
          <span>+</span>
          <input id="ans-zval" class="num-input md" type="number" inputmode="numeric" placeholder="Z" aria-label="Zehnerwert" />
          <span>+</span>
          <input id="ans-eval" class="num-input sm" type="number" inputmode="numeric" placeholder="E" aria-label="Einerwert" />
        </div>
      `;
      return;
    }

    if (q.type === 'compare') {
      el.answerArea.innerHTML = `
        <div class="compare-stage">
          <div class="compare-num num">${q.left}</div>
          <div id="compare-slot" class="compare-slot">?</div>
          <div class="compare-num num">${q.right}</div>
        </div>
        <div class="choice-grid">
          <button type="button" class="choice-btn" data-val="<">&lt;</button>
          <button type="button" class="choice-btn" data-val="=">=</button>
          <button type="button" class="choice-btn" data-val=">">&gt;</button>
        </div>
      `;
      el.answerArea.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.checked) return;
          state.selectedChoice = btn.dataset.val;
          el.answerArea.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('selected', 'is-retry'));
          btn.classList.add('selected');
          const slot = document.getElementById('compare-slot');
          slot.textContent = btn.dataset.val;
          slot.classList.add('filled');
          scheduleLiveInputBroadcast(true);
        });
      });
      return;
    }

    if (q.type === 'multiple_choice') {
      el.answerArea.innerHTML = `
        <div class="choice-grid">
          ${q.options
            .map((opt) => `<button type="button" class="choice-btn num" data-val="${opt}">${opt}</button>`)
            .join('')}
        </div>
      `;
      el.answerArea.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.checked) return;
          state.selectedChoice = btn.dataset.val;
          el.answerArea.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('selected', 'is-retry'));
          btn.classList.add('selected');
          scheduleLiveInputBroadcast(true);
        });
      });
      return;
    }

    if (q.type === 'order') {
      const isDesc = q.direction === 'desc';
      el.answerArea.innerHTML = `
        <div>
          <span class="order-direction-banner ${isDesc ? 'desc' : 'asc'}">
            ${isDesc ? '↓ Größte Zahl zuerst' : '↑ Kleinste Zahl zuerst'}
          </span>
        </div>
        <div id="order-slots" class="order-slots" aria-label="Deine Reihenfolge">
          <span style="color:var(--ink-soft);font-weight:700;font-size:0.9rem;">Zahlen unten der Reihe nach antippen …</span>
        </div>
        <div id="order-pool" class="choice-grid">
          ${q.tiles
            .map((val, idx) => `<button type="button" class="order-tile num" data-idx="${idx}" data-val="${val}">${val}</button>`)
            .join('')}
        </div>
        <div style="text-align:center;">
          <button type="button" id="order-reset-btn" class="btn btn-quiet">↺ Neu ordnen</button>
        </div>
      `;
      const pool = document.getElementById('order-pool');
      const resetBtn = document.getElementById('order-reset-btn');

      function refreshOrderSlots() {
        const slots = document.getElementById('order-slots');
        if (state.orderedTiles.length === 0) {
          slots.innerHTML =
            '<span style="color:var(--ink-soft);font-weight:700;font-size:0.9rem;">Zahlen unten der Reihe nach antippen …</span>';
        } else {
          slots.innerHTML = state.orderedTiles
            .map(
              (item, pos) =>
                `<button type="button" class="order-tile placed num" data-pos="${pos}" title="Antippen zum Entfernen">${item.val}</button>`
            )
            .join('');
          slots.querySelectorAll('.order-tile.placed').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (state.checked) return;
              const removed = state.orderedTiles.splice(Number(btn.dataset.pos), 1)[0];
              const origBtn = pool.querySelector(`[data-idx="${removed.idx}"]`);
              if (origBtn) origBtn.classList.remove('used');
              refreshOrderSlots();
            });
          });
        }
        scheduleLiveInputBroadcast(true);
      }

      pool.querySelectorAll('.order-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.checked || btn.classList.contains('used')) return;
          btn.classList.add('used');
          state.orderedTiles.push({ idx: btn.dataset.idx, val: Number(btn.dataset.val) });
          refreshOrderSlots();
        });
      });

      resetBtn.addEventListener('click', () => {
        if (state.checked) return;
        state.orderedTiles = [];
        pool.querySelectorAll('.order-tile').forEach((b) => b.classList.remove('used'));
        refreshOrderSlots();
      });
      return;
    }

    if (q.type === 'neighbors') {
      const gp = q.givenPos || 'center';
      const cellLeft =
        gp === 'left'
          ? `<span class="book-table-center num">${q.left}</span>`
          : `<input id="ans-left" class="num-input md" type="number" inputmode="numeric" placeholder="?" aria-label="${q.leftLabel} links" />`;
      const cellCenter =
        gp === 'center'
          ? `<span class="book-table-center num">${q.center}</span>`
          : `<input id="ans-center" class="num-input md" type="number" inputmode="numeric" placeholder="?" aria-label="${q.centerLabel || 'Z'} Mitte" />`;
      const cellRight =
        gp === 'right'
          ? `<span class="book-table-center num">${q.right}</span>`
          : `<input id="ans-right" class="num-input md" type="number" inputmode="numeric" placeholder="?" aria-label="${q.rightLabel} rechts" />`;

      el.answerArea.innerHTML = `
        <div class="book-table">
          <div class="book-table-head">${q.leftLabel}</div>
          <div class="book-table-head">${q.centerLabel || 'Z'}</div>
          <div class="book-table-head">${q.rightLabel}</div>
          <div class="book-table-cell">${cellLeft}</div>
          <div class="book-table-cell">${cellCenter}</div>
          <div class="book-table-cell">${cellRight}</div>
        </div>
        ${
          q.askCloser
            ? `
          <div class="closer-picker">
            <p>${q.closerQuestion}</p>
            <div class="choice-grid">
              <button type="button" class="choice-btn" data-closer="left">← links (${q.leftLabel})</button>
              <button type="button" class="choice-btn" data-closer="right">rechts (${q.rightLabel}) →</button>
            </div>
          </div>`
            : ''
        }
      `;
      if (q.askCloser) {
        el.answerArea.querySelectorAll('[data-closer]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (state.checked) return;
            state.selectedCloser = btn.dataset.closer;
            el.answerArea.querySelectorAll('[data-closer]').forEach((b) => b.classList.remove('selected'));
            btn.classList.add('selected');
          });
        });
      }
      return;
    }

    if (q.type === 'calc_and_qs') {
      el.answerArea.innerHTML = `
        <div class="inline-math-row num">
          <span>${q.expr} =</span>
          <input id="ans-res" class="num-input md" type="number" inputmode="numeric" placeholder="?" aria-label="Ergebnis" />
          <span style="margin-left:0.5rem;">Qs:</span>
          <input id="ans-qs" class="num-input sm" type="number" inputmode="numeric" placeholder="?" aria-label="Quersumme" />
        </div>
      `;
      return;
    }

    if (q.type === 'div_rest') {
      el.answerArea.innerHTML = `
        <div class="inline-math-row num">
          <span>${q.expr} =</span>
          <input id="ans-q" class="num-input sm" type="number" inputmode="numeric" placeholder="?" aria-label="Ergebnis" />
          <span>R</span>
          <input id="ans-r" class="num-input sm" type="number" inputmode="numeric" placeholder="?" aria-label="Rest" />
        </div>
      `;
    }
  }

  /* ---------- Antwort prüfen ---------- */

  function numVal(id) {
    const inp = document.getElementById(id);
    if (!inp || inp.value.trim() === '') return null;
    return Number(inp.value.trim());
  }

  function markInput(id, ok, lock) {
    const inp = document.getElementById(id);
    if (!inp) return;
    inp.classList.remove('is-correct', 'is-wrong');
    inp.classList.add(ok ? 'is-correct' : 'is-wrong');
    if (lock || ok) {
      inp.disabled = true;
    } else {
      inp.disabled = false;
      inp.addEventListener(
        'input',
        () => inp.classList.remove('is-wrong'),
        { once: true }
      );
    }
  }

  function checkAnswer() {
    if (state.checked) return;
    const q = state.questions[state.index];
    let isCorrect = false;
    let userSummary = '';
    let incomplete = false;
    let inputData = {};
    const fieldChecks = []; // [{ id, ok }]

    const isNumChoice = q.type === 'single_number' && state.numberInputMode === 'choice';
    if (isNumChoice) {
      if (!state.selectedChoice) incomplete = true;
      else {
        const v = Number(state.selectedChoice);
        isCorrect = v === q.expected;
        userSummary = `${v}${q.unit ? ' ' + q.unit : ''}`;
        inputData = { val: v };
      }
    } else if (q.type === 'single_number') {
      const v = numVal('ans-main');
      if (v === null) incomplete = true;
      else {
        isCorrect = v === q.expected;
        userSummary = `${v}${q.unit ? ' ' + q.unit : ''}`;
        inputData = { val: v };
        fieldChecks.push({ id: 'ans-main', ok: isCorrect });
      }
    } else if (q.type === 'custom_qs') {
      const v = numVal('ans-main');
      if (v === null) incomplete = true;
      else {
        isCorrect = v >= 1 && v <= 1000 && MatheData.quersumme(v) === q.targetQs;
        userSummary = `${v} (Qs = ${MatheData.quersumme(Math.abs(v))})`;
        inputData = { val: v };
        fieldChecks.push({ id: 'ans-main', ok: isCorrect });
      }
    } else if (q.type === 'hze_input') {
      const h = numVal('ans-h');
      const z = numVal('ans-z');
      const e = numVal('ans-e');
      const zahl = numVal('ans-zahl');
      if (h === null || z === null || e === null || zahl === null) incomplete = true;
      else {
        const okH = h === q.expected.h;
        const okZ = z === q.expected.z;
        const okE = e === q.expected.e;
        const okZahl = zahl === q.expected.zahl;
        isCorrect = okH && okZ && okE && okZahl;
        userSummary = `H:${h}, Z:${z}, E:${e} → ${zahl}`;
        inputData = { h, z, e, zahl };
        fieldChecks.push(
          { id: 'ans-h', ok: okH },
          { id: 'ans-z', ok: okZ },
          { id: 'ans-e', ok: okE },
          { id: 'ans-zahl', ok: okZahl }
        );
      }
    } else if (q.type === 'zerlegung') {
      const hVal = numVal('ans-hval');
      const zVal = numVal('ans-zval');
      const eVal = numVal('ans-eval');
      if (hVal === null || zVal === null || eVal === null) incomplete = true;
      else {
        const okH = hVal === q.expected.hVal;
        const okZ = zVal === q.expected.zVal;
        const okE = eVal === q.expected.eVal;
        isCorrect = okH && okZ && okE;
        userSummary = `${hVal} + ${zVal} + ${eVal}`;
        inputData = { hVal, zVal, eVal };
        fieldChecks.push(
          { id: 'ans-hval', ok: okH },
          { id: 'ans-zval', ok: okZ },
          { id: 'ans-eval', ok: okE }
        );
      }
    } else if (q.type === 'compare' || q.type === 'multiple_choice') {
      if (!state.selectedChoice) incomplete = true;
      else {
        isCorrect = state.selectedChoice === q.expected;
        userSummary = state.selectedChoice;
        inputData = { choice: state.selectedChoice };
      }
    } else if (q.type === 'order') {
      if (state.orderedTiles.length < q.expected.length) incomplete = true;
      else {
        const vals = state.orderedTiles.map((t) => t.val);
        isCorrect = vals.every((v, i) => v === q.expected[i]);
        userSummary = vals.join(', ');
        inputData = { vals };
      }
    } else if (q.type === 'neighbors') {
      const gp = q.givenPos || 'center';
      if (gp === 'left') {
        const c = numVal('ans-center');
        const r = numVal('ans-right');
        if (c === null || r === null) incomplete = true;
        else {
          const okMid = c === q.expected.center;
          const okR = r === q.expected.right;
          isCorrect = okMid && okR;
          userSummary = `${q.left} | ${c} | ${r}`;
          inputData = { center: c, right: r };
          fieldChecks.push({ id: 'ans-center', ok: okMid }, { id: 'ans-right', ok: okR });
        }
      } else if (gp === 'right') {
        const l = numVal('ans-left');
        const c = numVal('ans-center');
        if (l === null || c === null) incomplete = true;
        else {
          const okL = l === q.expected.left;
          const okMid = c === q.expected.center;
          isCorrect = okL && okMid;
          userSummary = `${l} | ${c} | ${q.right}`;
          inputData = { left: l, center: c };
          fieldChecks.push({ id: 'ans-left', ok: okL }, { id: 'ans-center', ok: okMid });
        }
      } else {
        const l = numVal('ans-left');
        const r = numVal('ans-right');
        if (l === null || r === null || (q.askCloser && !state.selectedCloser)) incomplete = true;
        else {
          const okL = l === q.expected.left;
          const okR = r === q.expected.right;
          const okC = !q.askCloser || state.selectedCloser === q.expected.closer;
          isCorrect = okL && okR && okC;
          userSummary = `${l} | ${q.center} | ${r}`;
          inputData = { left: l, right: r, closer: state.selectedCloser };
          fieldChecks.push({ id: 'ans-left', ok: okL }, { id: 'ans-right', ok: okR });
        }
      }
    } else if (q.type === 'calc_and_qs') {
      const res = numVal('ans-res');
      const qs = numVal('ans-qs');
      if (res === null || qs === null) incomplete = true;
      else {
        const okRes = res === q.expected.res;
        const okQs = qs === q.expected.qs;
        isCorrect = okRes && okQs;
        userSummary = `Ergebnis ${res}, Qs ${qs}`;
        inputData = { res, qs };
        fieldChecks.push(
          { id: 'ans-res', ok: okRes },
          { id: 'ans-qs', ok: okQs }
        );
      }
    } else if (q.type === 'text_input') {
      const inp = document.getElementById('ans-text');
      const raw = inp ? inp.value.trim().replace(/\s+/g, ' ') : '';
      if (!raw) incomplete = true;
      else {
        const candidates = Array.isArray(q.accept) && q.accept.length > 0 ? q.accept : [q.expected];
        const normTxt = (s) =>
          String(s)
            .trim()
            .replace(/[’‘`´]/g, "'")
            .replace(/\s*[.!?]+$/, '')
            .replace(/\s+/g, ' ');
        const rawN = normTxt(raw);
        isCorrect = candidates.some((c) => {
          const exp = normTxt(c);
          return q.caseSensitive ? rawN === exp : rawN.toLowerCase() === exp.toLowerCase();
        });
        userSummary = raw;
        inputData = { text: raw };
        fieldChecks.push({ id: 'ans-text', ok: isCorrect });
      }
    } else if (q.type === 'div_rest') {
      const qVal = numVal('ans-q');
      let rVal = numVal('ans-r');
      // Wenn kein Rest bleibt (R 0), zählt auch ein leeres Rest-Feld als 0
      if (qVal !== null && rVal === null && q.expected.r === 0) {
        rVal = 0;
      }
      if (qVal === null || rVal === null) incomplete = true;
      else {
        const okQ = qVal === q.expected.q;
        const okR = rVal === q.expected.r;
        isCorrect = okQ && okR;
        userSummary = `${qVal} R ${rVal}`;
        inputData = { q: qVal, r: rVal };
        fieldChecks.push(
          { id: 'ans-q', ok: okQ },
          { id: 'ans-r', ok: okR }
        );
      }
    }

    if (incomplete) {
      el.feedbackBanner.className = 'feedback-banner retry';
      el.feedbackBanner.innerHTML =
        '<strong>Noch nicht ganz fertig!</strong> Fülle bitte alle Felder aus oder wähle eine Antwort.';
      return;
    }

    // Tastatur beim Prüfen schließen, damit Hinweis & Ergebnis komplett sichtbar sind
    if (document.activeElement && document.activeElement.tagName === 'INPUT') {
      document.activeElement.blur();
    }
    setKeyboardOpen(false);

    state.attempts += 1;

    // 1. Fehler im Übungsmodus → Zweiter Versuch mit gezieltem Diagnose-Hinweis!
    if (!isCorrect && !state.isExam && state.attempts === 1) {
      state.streak = 0;
      updatePracticeMetaRow();
      playTone(false);
      fieldChecks.forEach((f) => markInput(f.id, f.ok, false));
      const hintMsg = MatheData.diagnoseError(q, inputData);
      if (q.type === 'compare' || q.type === 'multiple_choice' || isNumChoice) {
        el.answerArea.querySelectorAll('.choice-btn').forEach((btn) => {
          btn.classList.toggle('is-retry', btn.dataset.val === state.selectedChoice);
        });
      }
      el.feedbackBanner.className = 'feedback-banner retry';
      el.feedbackBanner.innerHTML = `<strong>Probiere es noch einmal!</strong> ${hintMsg}`;
      el.checkBtn.textContent = 'Nochmal prüfen';
      broadcastLiveQuestion('retry', userSummary);

      // Am Desktop direkt fokussieren; auf Touch-Geräten erst Hinweis lesen lassen
      // (beim Antippen leert sich das falsche Feld dann automatisch!)
      if (!isTouchViewport()) {
        const firstWrong = fieldChecks.find((f) => !f.ok);
        if (firstWrong) {
          const inp = document.getElementById(firstWrong.id);
          if (inp) {
            inp.focus();
            inp.select();
          }
        }
      }
      const kbHost = document.getElementById('kid-kb-host');
      if (kbHost && typeof kbHost._focusFirstWrong === 'function') {
        kbHost._focusFirstWrong();
      }
      return;
    }

    // Endgültige Auswertung (richtig, Probearbeit oder 2. Versuch)
    fieldChecks.forEach((f) => markInput(f.id, f.ok, true));
    el.answerArea.querySelectorAll('.kid-kb-key').forEach((btn) => {
      btn.disabled = true;
    });
    el.answerArea.querySelectorAll('.is-kb-active').forEach((inp) => {
      inp.classList.remove('is-kb-active');
    });
    if (q.type === 'compare' || q.type === 'multiple_choice' || isNumChoice) {
      const expStr = String(q.expected);
      el.answerArea.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.disabled = true;
        btn.classList.remove('is-retry');
        if (btn.dataset.val === expStr) btn.classList.add('is-correct');
        else if (btn.dataset.val === state.selectedChoice && !isCorrect) btn.classList.add('is-wrong');
      });
    }
    if (q.type === 'neighbors' && q.askCloser) {
      const okC = state.selectedCloser === q.expected.closer;
      el.answerArea.querySelectorAll('[data-closer]').forEach((btn) => {
        btn.disabled = true;
        if (btn.dataset.closer === q.expected.closer) btn.classList.add('is-correct');
        else if (btn.dataset.closer === state.selectedCloser && !okC) btn.classList.add('is-wrong');
      });
    }

    state.checked = true;
    state.results.push({ question: q, isCorrect, userSummary });
    state.streak = isCorrect ? state.streak + 1 : 0;
    const unlockedMedal = recordTopicResult(q.topicId, isCorrect, q.tag);
    updatePracticeMetaRow();
    if (unlockedMedal) {
      playSmileyFanfare();
    } else {
      playTone(isCorrect);
    }

    if (isCorrect) {
      sessionSolved.add(MatheData.questionSignature(q));
    }

    // Wiederholungskiste & Runden-Wiederholung pflegen
    if (!isCorrect) {
      addToReviewQueue(q);
      if (!state.isExam && !q.isRepeat) {
        const excludeSet = new Set(sessionSolved);
        state.questions.forEach((sq) => excludeSet.add(MatheData.questionSignature(sq)));
        const retryQ = MatheData.generateSimilarQuestion(q, excludeSet);
        retryQ.isRepeat = true;
        state.questions.push(retryQ);
        el.stepIndicator.textContent = `${state.index + 1} / ${state.questions.length}`;
      }
    } else if (state.attempts === 1) {
      removeFromReviewQueue(q);
    }

    broadcastLiveQuestion(isCorrect ? 'ok' : 'fail', userSummary);

    let enFeedbackAudioHtml = '';
    if (q.topicId && (q.topicId.startsWith('en1_') || q.topicId.startsWith('en2_') || q.topicId.startsWith('en3_'))) {
      let enSpeech = q.feedbackSpeech || '';
      if (!enSpeech) {
        if (q.speechText && q.speechLang && q.speechLang.toLowerCase().startsWith('en') && /^\d+$/.test(String(q.expected))) {
          enSpeech = q.speechText;
        } else if (typeof q.expected === 'string' && !/^\d+$/.test(q.expected) && q.tag !== 'In my pencil case' && q.tag !== 'In my school bag') {
          enSpeech = q.expected;
        } else if (q.speechText && q.speechLang && q.speechLang.toLowerCase().startsWith('en')) {
          enSpeech = q.speechText;
        } else if (typeof q.expected === 'string' && /^[a-zA-Z0-9\s'.,!?-]+$/.test(q.expected)) {
          enSpeech = q.expected;
        }
      }
      if (enSpeech) {
        const safeEn = String(enSpeech).replace(/"/g, '&quot;');
        enFeedbackAudioHtml = `<div class="feedback-audio-row"><button type="button" class="audio-play-btn" data-speech="${safeEn}" data-lang="en-GB" data-rate="0.60">🔊 Anhören</button></div>`;
      }
    }

    el.feedbackBanner.className = `feedback-banner ${isCorrect ? 'success' : 'error'}`;
    if (isCorrect) {
      const cheers =
        state.attempts === 2
          ? ['Stark! Beim zweiten Versuch geklappt!', 'Genau richtig verbessert!']
          : ['Super gelöst!', 'Genau hingeschaut!', 'Klasse gerechnet!', 'Stark gemacht!'];
      const cheer = cheers[state.index % cheers.length];
      let medalBannerHtml = '';
      if (unlockedMedal) {
        const tObj = MatheData.TOPICS.find((t) => t.id === q.topicId);
        const tName = tObj ? tObj.shortTitle : 'diesem Thema';
        medalBannerHtml = `<div class="medal-unlock">${unlockedMedal.icon} Stark! <strong>${unlockedMedal.name}</strong> in „${tName}“ freigeschaltet!</div>`;
      }
      el.feedbackBanner.innerHTML = `<strong>★ ${cheer}</strong> ${q.explain}${medalBannerHtml}${enFeedbackAudioHtml}`;
    } else {
      const solText = formatPrintExpected(q);
      const solHtml = solText
        ? `<div class="feedback-solution-box"><span class="feedback-solution-label">✓ Richtige Antwort</span><div class="feedback-solution-value">${escapeHtmlQa(solText)}</div></div>`
        : '';
      el.feedbackBanner.innerHTML = `${solHtml}<div class="feedback-explain">${q.explain}</div>${enFeedbackAudioHtml}`;
    }

    el.nextBtn.textContent =
      state.index + 1 === state.questions.length ? 'Auswertung →' : 'Weiter →';
    el.checkBtn.classList.add('hidden');
    el.nextBtn.classList.remove('hidden');
    saveActiveSession();
    el.nextBtn.focus();
  }

  function nextQuestion() {
    if (state.index + 1 < state.questions.length) {
      state.index += 1;
      renderQuestion();
      saveActiveSession();
    } else {
      renderSummary();
    }
  }

  /* ---------- Auswertung rendern ---------- */

  function renderSummary() {
    clearSavedSession(state.mode, state.weakTargetTag);
    el.progressFill.style.width = '100%';
    const total = state.results.length;
    const correct = state.results.filter((r) => r.isCorrect).length;
    const ratio = total > 0 ? correct / total : 0;

    const perfectExam = state.isExam && total > 0 && correct === total;
    let summaryFace = '😊';
    let msg = 'Guter Start! Übe die markierten Aufgaben einfach noch einmal.';
    if (perfectExam) {
      summaryFace = '🥳';
      msg = 'Wahnsinn! Fehlerfreie Probearbeit – dafür gibt es direkt einen Smiley!';
    } else if (ratio >= 0.9) {
      summaryFace = '🥳';
      msg = 'Fantastisch! Du bist bestens für die Mathearbeit vorbereitet!';
    } else if (ratio >= 0.7) {
      summaryFace = '😎';
      msg = 'Sehr gut gemacht! Noch ein kleines bisschen Übung und alles sitzt perfekt.';
    }

    el.summaryStars.textContent = summaryFace;
    el.summaryScore.textContent = `${correct} von ${total} Aufgaben richtig`;
    el.summaryMsg.textContent = msg;

    el.reviewList.innerHTML = state.results
      .map(
        (r, i) => `
        <div class="review-item ${r.isCorrect ? 'ok' : 'fail'}">
          <div class="review-item-title">
            ${r.isCorrect ? '✓' : '✗'} Aufgabe ${i + 1}: ${r.question.tag}
          </div>
          <div class="review-item-detail">
            Deine Antwort: <strong>${r.userSummary}</strong> · ${r.question.explain}
          </div>
        </div>
      `
      )
      .join('');

    showView('summary');

    if (perfectExam && state.gamificationOn) {
      const nextEmoji = SMILEY_POOL[state.progress.smileys.length % SMILEY_POOL.length];
      state.progress.smileys.push(nextEmoji);
      saveProgress();
      updateSmileyHeader();
      const count = state.progress.smileys.length;
      showSmileyReward(
        nextEmoji,
        count,
        `Wahnsinn! Fehlerfreie Probearbeit (${total} von ${total}) – dafür gibt es direkt deinen ${count}. Smiley!`
      );
    }
  }

  /* ---------- Smiley-Glückwunsch-Modal ---------- */

  const smileyModal = document.getElementById('smiley-modal');
  const smileyModalClose = document.getElementById('smiley-modal-close');
  function closeSmileyModal() {
    if (smileyModal) smileyModal.classList.add('hidden');
  }
  if (smileyModalClose) smileyModalClose.addEventListener('click', closeSmileyModal);
  if (smileyModal) {
    smileyModal.addEventListener('click', (e) => {
      if (e.target === smileyModal) closeSmileyModal();
    });
  }

  /* ---------- Versteckter Elternbereich (5× auf das „3“-Logo tippen) ---------- */

  const parentModal = document.getElementById('parent-modal');
  const parentStatsBox = document.getElementById('parent-stats-box');
  const parentPrintBtn = document.getElementById('parent-print-btn');
  const parentPrintWeakBtn = document.getElementById('parent-print-weak-btn');
  const parentCancelBtn = document.getElementById('parent-cancel-btn');
  const parentResetSubjectBtn = document.getElementById('parent-reset-subject-btn');
  const parentResetBtn = document.getElementById('parent-reset-btn');
  const printSheet = document.getElementById('print-sheet');
  let logoTapCount = 0;
  let logoTapTimer = null;

  function renderParentStats() {
    if (!parentStatsBox) return;
    const topics = state.progress.topics || {};
    let totalSolved = 0;
    let totalCorrect = 0;

    const rows = MatheData.TOPICS.map((t) => {
      const rec = topics[t.id] || { solved: 0, correct: 0 };
      totalSolved += rec.solved;
      totalCorrect += rec.correct;
      const pct = rec.solved > 0 ? Math.round((rec.correct / rec.solved) * 100) : null;
      const cls =
        pct === null ? 'muted' : pct >= 85 ? 'good' : pct >= 65 ? 'mid' : 'weak';
      const rightTxt =
        pct === null ? 'noch nicht geübt' : `${rec.correct}/${rec.solved} (${pct} %)`;
      return `
        <button type="button" class="pstat-row pstat-row-btn" data-train-topic="${t.id}" title="${t.shortTitle} direkt üben">
          <div class="pstat-head">
            <span class="pstat-name">${t.shortTitle}<span class="pstat-train-cue">Üben ›</span></span>
            <span class="pstat-val ${cls} num">${rightTxt}</span>
          </div>
          <div class="pstat-bar">
            <div class="pstat-fill ${cls}" style="width:${pct === null ? 0 : pct}%"></div>
          </div>
        </button>
      `;
    }).join('');

    const weakInfo = getWeaknessSummary();
    const mistakes = weakInfo.mistakes.slice(0, 6);

    const overallPct = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : null;
    const smileyCount = (state.progress.smileys || []).length;

    const summaryLine =
      totalSolved > 0
        ? `<div class="pstat-summary">Gesamt: <strong class="num">${totalCorrect} / ${totalSolved} (${overallPct} %)</strong> · Smileys: <strong class="num">${smileyCount}</strong></div>`
        : `<div class="pstat-summary">Noch keine Aufgaben gelöst · Smileys: <strong class="num">${smileyCount}</strong></div>`;

    const mistakeHtml =
      mistakes.length > 0
        ? `
          <div class="pstat-mistakes">
            <div class="pstat-mistakes-title">Häufigste Fehler-Typen (antippen zum gezielten Üben):</div>
            <div class="pstat-chips">
              ${mistakes
                .map(
                  ([tag, count]) =>
                    `<button type="button" class="pstat-chip-btn" data-train-tag="${String(tag).replace(/"/g, '&quot;')}">🎯 ${tag} <strong>(${count}×)</strong></button>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    const weakActionHtml = weakInfo.hasWeaknesses
      ? `
        <div class="pstat-weak-action">
          <button type="button" id="parent-start-weak-btn" class="btn btn-weak" style="width:100%;">
            🎯 Schwächen gezielt üben (12 Aufgaben)
          </button>
        </div>`
      : '';

    parentStatsBox.innerHTML = `${summaryLine}<div class="pstat-list">${rows}</div>${mistakeHtml}${weakActionHtml}`;

    if (parentPrintWeakBtn) {
      parentPrintWeakBtn.disabled = !weakInfo.hasWeaknesses;
      parentPrintWeakBtn.style.opacity = weakInfo.hasWeaknesses ? '' : '0.5';
    }

    parentStatsBox.querySelectorAll('[data-train-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.trainTopic;
        closeParentModal();
        startSession(tid);
      });
    });

    parentStatsBox.querySelectorAll('[data-train-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.trainTag;
        closeParentModal();
        startSession('schwaechen', { tag });
      });
    });

    const parentWeakBtn = document.getElementById('parent-start-weak-btn');
    if (parentWeakBtn) {
      parentWeakBtn.addEventListener('click', () => {
        closeParentModal();
        startSession('schwaechen');
      });
    }
  }

  function buildPrintAnswerSpace(q) {
    if (q.type === 'text_input') {
      return '<div class="print-math">Antwort: <span class="print-blank" style="min-width:110pt;"></span></div>';
    }
    if (q.type === 'single_number' || q.type === 'custom_qs') {
      if (q.inlinePrefix || q.inlineSuffix) {
        return `<div class="print-math num">${q.inlinePrefix || ''} <span class="print-blank"></span> ${q.inlineSuffix || ''}</div>`;
      }
      return `<div class="print-math">Antwort: <span class="print-blank"></span> ${q.unit || ''}</div>`;
    }
    if (q.type === 'hze_input') {
      return `
        <table class="print-mini-table">
          <thead><tr><th>H</th><th>Z</th><th>E</th><th>Zahl</th></tr></thead>
          <tbody><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody>
        </table>`;
    }
    if (q.type === 'zerlegung') {
      return `<div class="print-math num">${q.num} = <span class="print-blank sm"></span> + <span class="print-blank sm"></span> + <span class="print-blank sm"></span></div>`;
    }
    if (q.type === 'compare') {
      return `<div class="print-math num">${q.left} <span class="print-circle"></span> ${q.right}</div>`;
    }
    if (q.type === 'multiple_choice') {
      return `<div class="print-choices num">${q.options.map((o) => `<span class="print-choice-box">☐ ${o}</span>`).join('')}</div>`;
    }
    if (q.type === 'order') {
      const dir = q.direction === 'desc' ? 'Größte zuerst' : 'Kleinste zuerst';
      return `
        <div class="print-math num">Zahlen: ${q.tiles.join(' · ')} <span style="font-weight:500;">(${dir})</span></div>
        <div class="print-math">${q.tiles.map(() => '<span class="print-blank sm"></span>').join(' , ')}</div>`;
    }
    if (q.type === 'neighbors') {
      const gp = q.givenPos || 'center';
      const closerLine = q.askCloser
        ? `<div class="print-subline">${q.closerQuestion} <span class="print-blank sm"></span></div>`
        : '';
      const tdL = gp === 'left' ? `<td class="num"><strong>${q.left}</strong></td>` : '<td>&nbsp;</td>';
      const tdC = gp === 'center' ? `<td class="num"><strong>${q.center}</strong></td>` : '<td>&nbsp;</td>';
      const tdR = gp === 'right' ? `<td class="num"><strong>${q.right}</strong></td>` : '<td>&nbsp;</td>';
      return `
        <table class="print-mini-table">
          <thead><tr><th>${q.leftLabel}</th><th>${q.centerLabel || 'Z'}</th><th>${q.rightLabel}</th></tr></thead>
          <tbody><tr>${tdL}${tdC}${tdR}</tr></tbody>
        </table>${closerLine}`;
    }
    if (q.type === 'calc_and_qs') {
      return `<div class="print-math num">${q.expr} = <span class="print-blank sm"></span> &nbsp;&nbsp; Quersumme: <span class="print-blank sm"></span></div>`;
    }
    if (q.type === 'div_rest') {
      return `<div class="print-math num">${q.expr} = <span class="print-blank sm"></span> R <span class="print-blank sm"></span></div>`;
    }
    return '';
  }

  function formatPrintExpected(q) {
    if (q.type === 'hze_input') return `${q.expected.h} H, ${q.expected.z} Z, ${q.expected.e} E → ${q.expected.zahl}`;
    if (q.type === 'zerlegung') return `${q.expected.hVal} + ${q.expected.zVal} + ${q.expected.eVal}`;
    if (q.type === 'order') return q.expected.join(', ');
    if (q.type === 'neighbors') {
      const gp = q.givenPos || 'center';
      if (gp === 'left') return `${q.left} | ${q.expected.center} | ${q.expected.right}`;
      if (gp === 'right') return `${q.expected.left} | ${q.expected.center} | ${q.right}`;
      const c = q.askCloser ? ` (näher: ${q.expected.closer === 'left' ? q.expected.left : q.expected.right})` : '';
      return `${q.expected.left} | ${q.center} | ${q.expected.right}${c}`;
    }
    if (q.type === 'calc_and_qs') return `${q.expected.res} (Qs: ${q.expected.qs})`;
    if (q.type === 'div_rest') return `${q.expected.q} R ${q.expected.r}`;
    if (q.type === 'custom_qs') return `jede Zahl bis 1 000 mit Qs ${q.targetQs}`;
    return `${q.expected}${q.unit ? ' ' + q.unit : ''}`;
  }

  function printProbearbeit(isWeaknessMode) {
    if (!printSheet) return;
    const isWeak = isWeaknessMode === true;
    const qs = isWeak ? generateWeaknessQuestions(12, null) : MatheData.generateSession('probearbeit', [], new Set());
    const today = new Date().toLocaleDateString('de-DE');
    const sheetTitle = isWeak ? 'Schwächen-Training' : 'Probearbeit';

    const tasksHtml = qs
      .map(
        (q, i) => `
        <div class="print-task">
          <div class="print-task-head">
            <span class="print-task-num">${i + 1}.</span>
            <span class="print-task-prompt">${q.prompt}</span>
          </div>
          ${q.visualHtml ? `<div class="print-visual">${q.visualHtml}</div>` : ''}
          ${buildPrintAnswerSpace(q)}
        </div>
      `
      )
      .join('');

    const solutionsHtml = qs
      .map(
        (q, i) => `
        <div class="print-sol-row">
          <strong>${i + 1}. ${q.tag}:</strong>
          <span class="num"><strong>${formatPrintExpected(q)}</strong></span>
          <span class="print-sol-explain">(${q.explain})</span>
        </div>
      `
      )
      .join('');

    const isIosStandalone = Boolean(window.navigator && window.navigator.standalone);
    const previewHint = isIosStandalone
      ? 'Hinweis (iPhone Home-Bildschirm): Tippe auf „Teilen / Drucken“ → Drucken oder „In Dateien sichern“.'
      : 'Tipp fürs iPhone: Im Druckdialog die Vorschau mit zwei Fingern aufziehen → Teilen → „In Dateien sichern“ (PDF).';

    printSheet.innerHTML = `
      <div class="print-preview-bar" role="region" aria-label="Druckansicht">
        <div class="print-preview-actions">
          <button type="button" id="print-back-btn" class="btn btn-quiet">← Zurück</button>
          <button type="button" id="print-now-btn" class="btn btn-primary">Drucken / PDF</button>
          <button type="button" id="print-share-btn" class="btn btn-secondary">Teilen</button>
        </div>
        <div class="print-preview-hint">${previewHint}</div>
      </div>
      <div class="print-page">
        <div class="print-header">
          <div>
            <h1>${(MatheData.getActiveSubject && MatheData.getActiveSubject().name) || 'Mathe'} Klasse 3 — ${sheetTitle}</h1>
            <div class="print-subtitle">${(MatheData.getActiveUnit && MatheData.getActiveUnit() && MatheData.getActiveUnit().subtitle) || (MatheData.getActiveSubject && MatheData.getActiveSubject().subtitle) || 'Klasse 3'} · Niveau: ${({ easy: 'Leicht', normal: 'Buch-Niveau', hard: 'Knifflig' })[MatheData.getDifficulty()] || 'Buch-Niveau'}</div>
          </div>
          <div class="print-meta">
            <div>Name: _______________________</div>
            <div>Datum: ${today} &nbsp;·&nbsp; Punkte: ____ / ${qs.length}</div>
          </div>
        </div>
        <div class="print-grid">${tasksHtml}</div>
      </div>
      <div class="print-solutions-page">
        <h2>Lösungsblatt für Eltern (${sheetTitle} vom ${today})</h2>
        <div class="print-sol-list">${solutionsHtml}</div>
      </div>
    `;

    function exitPrintPreview() {
      document.body.classList.remove('print-preview-mode');
    }

    function exportPrintableHtml() {
      const sheetClone = printSheet.cloneNode(true);
      const bar = sheetClone.querySelector('.print-preview-bar');
      if (bar) bar.remove();
      const cssHref = new URL('styles.css', window.location.href).href;
      const docHtml = `<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mathe Probearbeit (${today})</title><link rel="stylesheet" href="${cssHref}"><style>body{background:#fff;margin:0;padding:12px;}.print-sheet{display:block!important;}</style></head><body><div class="print-sheet">${sheetClone.innerHTML}</div></body></html>`;
      const fileName = `Mathe-Probearbeit-${today.replace(/\./g, '-')}.html`;
      try {
        const file = new File([docHtml], fileName, { type: 'text/html' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ title: `Mathe Probearbeit (${today})`, files: [file] }).catch(() => {});
          return;
        }
      } catch (_) {}
      const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    const backBtn = document.getElementById('print-back-btn');
    const nowBtn = document.getElementById('print-now-btn');
    const shareBtn = document.getElementById('print-share-btn');
    if (backBtn) backBtn.addEventListener('click', exitPrintPreview);
    if (nowBtn) {
      nowBtn.addEventListener('click', () => {
        // Synchron im Click-Handler (wichtig für iOS Safari!)
        window.print();
      });
    }
    if (shareBtn) shareBtn.addEventListener('click', exportPrintableHtml);

    closeParentModal();
    document.body.classList.add('print-preview-mode');
    window.scrollTo(0, 0);

    // Synchroner Layout-Flush + direkter Aufruf von window.print() ohne setTimeout
    // (iOS Safari blockiert window.print() innerhalb von setTimeout!)
    void printSheet.offsetHeight;
    if (!isIosStandalone) {
      try {
        window.print();
      } catch (_) {}
    }
  }

  const parentSmileyDesc = document.getElementById('parent-smiley-desc');
  const parentSmileyShelf = document.getElementById('parent-smiley-shelf');
  const parentSmileyActions = document.getElementById('parent-smiley-actions');
  const parentRedeemOneBtn = document.getElementById('parent-redeem-one-btn');
  const parentRedeemAllBtn = document.getElementById('parent-redeem-all-btn');

  function renderParentSmileys() {
    if (!parentSmileyShelf) return;
    const list = Array.isArray(state.progress.smileys) ? state.progress.smileys : [];
    const count = list.length;
    if (parentSmileyDesc) {
      parentSmileyDesc.textContent =
        count === 0
          ? 'Aktuell sind keine Smileys zum Einlösen vorhanden. Lernstand & der 20er-Zähler bleiben beim Einlösen immer unberührt.'
          : `Aktuell ${count} ${count === 1 ? 'Smiley' : 'Smileys'} gesammelt – tippe einen Smiley an oder nutze die Buttons zum Einlösen (Lernstand & 20er-Zähler bleiben unberührt).`;
    }
    if (parentSmileyActions) {
      parentSmileyActions.classList.toggle('hidden', count === 0);
    }
    if (parentRedeemAllBtn) {
      parentRedeemAllBtn.textContent = count > 1 ? `Alle einlösen (${count})` : 'Alle einlösen';
    }
    if (count === 0) {
      parentSmileyShelf.innerHTML = '';
      parentSmileyShelf.classList.add('hidden');
      return;
    }
    parentSmileyShelf.classList.remove('hidden');
    parentSmileyShelf.innerHTML = list
      .map(
        (emoji, idx) =>
          `<button type="button" class="parent-smiley-chip" data-smiley-idx="${idx}" title="Smiley einlösen / entfernen" aria-label="Smiley ${idx + 1} einlösen">${emoji}<span class="parent-smiley-x" aria-hidden="true">×</span></button>`
      )
      .join('');
    parentSmileyShelf.querySelectorAll('.parent-smiley-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.smileyIdx);
        if (!Array.isArray(state.progress.smileys) || idx < 0 || idx >= state.progress.smileys.length) return;
        state.progress.smileys.splice(idx, 1);
        saveProgress();
        updateSmileyHeader();
        renderHome();
        renderParentStats();
        renderParentSmileys();
      });
    });
  }

  if (parentRedeemOneBtn) {
    parentRedeemOneBtn.addEventListener('click', () => {
      if (!Array.isArray(state.progress.smileys) || state.progress.smileys.length === 0) return;
      state.progress.smileys.pop();
      saveProgress();
      updateSmileyHeader();
      renderHome();
      renderParentStats();
      renderParentSmileys();
    });
  }

  if (parentRedeemAllBtn) {
    parentRedeemAllBtn.addEventListener('click', () => {
      if (!Array.isArray(state.progress.smileys) || state.progress.smileys.length === 0) return;
      state.progress.smileys = [];
      saveProgress();
      updateSmileyHeader();
      renderHome();
      renderParentStats();
      renderParentSmileys();
    });
  }

  let savedScrollBeforeParent = 0;

  function openParentModal() {
    renderParentStats();
    renderSubjectPicker();
    renderParentSmileys();
    if (typeof renderParentCustomVocab === 'function') renderParentCustomVocab();
    populateEnglishVoicePicker();
    setActiveParentTab('settings');
    if (parentModal) {
      savedScrollBeforeParent = window.scrollY || 0;
      document.body.classList.add('parent-modal-open');
      parentModal.classList.remove('hidden');
      window.scrollTo(0, 0);
    }
  }

  function closeParentModal() {
    if (parentModal) parentModal.classList.add('hidden');
    if (document.body.classList.contains('parent-modal-open')) {
      document.body.classList.remove('parent-modal-open');
      window.scrollTo(0, savedScrollBeforeParent);
    }
  }

  /* ---------- Eltern-Prüfansicht (Alle Aufgabentypen verifizieren) ---------- */

  const parentQaOpenBtn = document.getElementById('parent-qa-open-btn');
  const qaBackBtn = document.getElementById('qa-back-btn');
  const qaRerollBtn = document.getElementById('qa-reroll-btn');
  const qaTitleEl = document.getElementById('qa-title');
  const qaSubtitleEl = document.getElementById('qa-subtitle');
  const qaDiffBar = document.getElementById('qa-diff-bar');
  const qaTopicBar = document.getElementById('qa-topic-bar');
  const qaSummaryLine = document.getElementById('qa-summary-line');
  const qaListEl = document.getElementById('qa-list');

  const QA_TYPE_LABELS = {
    multiple_choice: 'Auswahl',
    compare: 'Vergleich',
    text_input: 'Schreiben',
    single_number: 'Zahl eintippen',
    neighbors: 'Nachbarzahlen',
    order: 'Reihenfolge',
    hze_input: 'Stellenwerttafel (H/Z/E)',
    hze_parts: 'Stellenwert (H/Z/E)',
    hze_values: 'Stellenwerte (+)',
    calc_and_qs: 'Rechnen & Quersumme',
    div_rest: 'Teilen mit Rest'
  };
  const QA_DIFF_LABELS = { easy: 'Leicht', normal: 'Buch-Niveau', hard: 'Knifflig' };
  const qaState = { diff: 'all', topic: 'all', items: [], zoomIdx: -1 };
  const qaZoomModal = document.getElementById('qa-zoom-modal');
  const qaZoomBody = document.getElementById('qa-zoom-body');
  const qaZoomCounter = document.getElementById('qa-zoom-counter');
  const qaZoomCloseBtn = document.getElementById('qa-zoom-close-btn');
  const qaZoomPrevBtn = document.getElementById('qa-zoom-prev-btn');
  const qaZoomNextBtn = document.getElementById('qa-zoom-next-btn');

  function formatQaExpected(q) {
    if (!q) return '';
    const exp = q.expected;
    if (exp == null) return '';
    if (q.type === 'order' && Array.isArray(exp)) return exp.join(' · ');
    if (q.type === 'neighbors' && typeof exp === 'object') {
      const l = exp.left != null ? exp.left : q.left;
      const c = exp.center != null ? exp.center : q.center;
      const r = exp.right != null ? exp.right : q.right;
      return `${l} | ${c} | ${r}`;
    }
    if ((q.type === 'hze_input' || q.type === 'hze_parts') && typeof exp === 'object') {
      return `${exp.h} H, ${exp.z} Z, ${exp.e} E = ${exp.zahl}`;
    }
    if (q.type === 'hze_values' && typeof exp === 'object') {
      return `${exp.hVal} + ${exp.zVal} + ${exp.eVal}`;
    }
    if (q.type === 'calc_and_qs' && typeof exp === 'object') {
      return `Ergebnis ${exp.res}, Quersumme ${exp.qs}`;
    }
    if (q.type === 'div_rest' && typeof exp === 'object') {
      return exp.r ? `${exp.q} Rest ${exp.r}` : String(exp.q);
    }
    if (typeof exp === 'object') return JSON.stringify(exp);
    return String(exp);
  }

  function escapeHtmlQa(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function collectQaSamplesForTopic(topicId, diffMode) {
    const diffs = diffMode === 'all' ? ['easy', 'normal', 'hard'] : [diffMode];
    const subOpts = (TOPIC_SUBFILTERS[topicId] || [{ id: 'all' }]).map((o) => o.id);
    const origDiff = MatheData.getDifficulty ? MatheData.getDifficulty() : 'normal';
    const byKey = new Map();

    try {
      diffs.forEach((d) => {
        if (MatheData.setDifficulty) MatheData.setDifficulty(d);
        subOpts.forEach((sf) => {
          const runs = diffMode === 'all' ? 2 : 3;
          for (let r = 0; r < runs; r++) {
            const batch = MatheData.generateSession(topicId, [], new Set(), { subFilter: sf }) || [];
            batch.forEach((q) => {
              if (!q) return;
              const key = `${q.tag || q.topicId}|${q.type}`;
              if (!byKey.has(key)) {
                byKey.set(key, { q, diffs: new Set([d]) });
              } else {
                byKey.get(key).diffs.add(d);
              }
            });
          }
        });
      });
    } finally {
      if (MatheData.setDifficulty) MatheData.setDifficulty(origDiff);
    }

    return [...byKey.values()];
  }

  function renderQaView() {
    if (!qaListEl) return;
    const activeSubj = MatheData.getActiveSubject ? MatheData.getActiveSubject() : { name: 'Mathe' };
    const activeUnit = MatheData.getActiveUnit ? MatheData.getActiveUnit() : null;
    const topics = Array.isArray(MatheData.TOPICS) ? MatheData.TOPICS : [];
    if (qaState.topic !== 'all' && !topics.some((t) => t.id === qaState.topic)) {
      qaState.topic = 'all';
    }

    if (qaTitleEl) {
      qaTitleEl.textContent = `🔎 Prüfansicht · ${activeSubj.name}`;
    }
    if (qaSubtitleEl) {
      qaSubtitleEl.textContent =
        (activeUnit && (activeUnit.title || activeUnit.subtitle)) || activeSubj.subtitle || '';
    }

    if (qaDiffBar) {
      const diffOpts = [
        { id: 'all', label: 'Alle Stufen' },
        { id: 'easy', label: 'Leicht' },
        { id: 'normal', label: 'Buch-Niveau' },
        { id: 'hard', label: 'Knifflig' }
      ];
      qaDiffBar.innerHTML = diffOpts
        .map(
          (o) =>
            `<button type="button" class="qa-chip ${qaState.diff === o.id ? 'is-active' : ''}" data-qa-diff="${o.id}" aria-pressed="${qaState.diff === o.id}">${o.label}</button>`
        )
        .join('');
      qaDiffBar.querySelectorAll('[data-qa-diff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          qaState.diff = btn.dataset.qaDiff;
          renderQaView();
        });
      });
    }

    if (qaTopicBar) {
      const topicOpts = [{ id: 'all', label: 'Alle Themen' }].concat(
        topics.map((t) => ({ id: t.id, label: t.shortTitle || t.title }))
      );
      qaTopicBar.innerHTML = topicOpts
        .map(
          (o) =>
            `<button type="button" class="qa-chip ${qaState.topic === o.id ? 'is-active' : ''}" data-qa-topic="${o.id}" aria-pressed="${qaState.topic === o.id}">${escapeHtmlQa(o.label)}</button>`
        )
        .join('');
      qaTopicBar.querySelectorAll('[data-qa-topic]').forEach((btn) => {
        btn.addEventListener('click', () => {
          qaState.topic = btn.dataset.qaTopic;
          renderQaView();
        });
      });
    }

    const visibleTopics = qaState.topic === 'all' ? topics : topics.filter((t) => t.id === qaState.topic);
    qaState.items = [];

    function buildQaCardHtml(entry, idx, isZoom) {
      const { q, diffs, topicTitle } = entry;
      const typeLabel = QA_TYPE_LABELS[q.type] || q.type;
      const diffBadges = [...diffs]
        .map((d) => `<span class="qa-badge neutral">${QA_DIFF_LABELS[d] || d}</span>`)
        .join('');

      let optionsHtml = '';
      if ((q.type === 'multiple_choice' || q.type === 'compare') && Array.isArray(q.options)) {
        optionsHtml = `<div class="qa-options">${q.options
          .map(
            (opt) =>
              `<span class="qa-opt ${String(opt) === String(q.expected) ? 'is-expected' : ''}">${escapeHtmlQa(opt)}</span>`
          )
          .join('')}</div>`;
      } else if (q.type === 'order' && Array.isArray(q.tiles)) {
        optionsHtml = `<div class="qa-options">${q.tiles
          .map((tile) => `<span class="qa-opt num">${escapeHtmlQa(tile)}</span>`)
          .join('')}</div>`;
      }

      const expectedText = formatQaExpected(q);
      const acceptExtra =
        Array.isArray(q.accept) && q.accept.length > 1
          ? ` <span style="color:var(--ink-soft);">(auch akzeptiert: ${escapeHtmlQa(q.accept.join(', '))})</span>`
          : '';

      return `
        <article class="qa-card">
          <div class="qa-card-meta">
            ${isZoom ? `<span class="qa-badge neutral">${escapeHtmlQa(topicTitle)}</span>` : ''}
            <span class="qa-badge">${escapeHtmlQa(q.tag || topicTitle)}</span>
            <span class="qa-badge neutral">${escapeHtmlQa(typeLabel)}</span>
            ${diffBadges}
            ${isZoom ? '' : `<button type="button" class="qa-zoom-btn" data-qa-zoom="${idx}" aria-label="Aufgabe vergrößern">⤢ Groß</button>`}
          </div>
          <p class="qa-prompt">${escapeHtmlQa(q.prompt)}</p>
          ${q.visualHtml ? `<div class="qa-visual">${q.visualHtml}</div>` : ''}
          ${optionsHtml}
          <div class="qa-answer-box">
            <div><strong>Lösung:</strong> ${escapeHtmlQa(expectedText)}${acceptExtra}</div>
            ${q.explain ? `<div style="margin-top:0.2rem;"><strong>Erklärung:</strong> ${escapeHtmlQa(q.explain)}</div>` : ''}
          </div>
          ${q.hint ? `<div class="qa-hint-line"><strong>? Hilfe:</strong> ${escapeHtmlQa(q.hint)}</div>` : ''}
        </article>
      `;
    }

    const groupsHtml = visibleTopics
      .map((t) => {
        const samples = collectQaSamplesForTopic(t.id, qaState.diff);
        const cardsHtml = samples
          .map(({ q, diffs }) => {
            const entry = { q, diffs, topicTitle: t.title || t.shortTitle };
            const idx = qaState.items.length;
            qaState.items.push(entry);
            return buildQaCardHtml(entry, idx, false);
          })
          .join('');

        return `
          <div class="qa-topic-group">
            <h3 class="qa-topic-heading">
              <span>${escapeHtmlQa(t.title || t.shortTitle)}</span>
              <span class="qa-topic-count">${samples.length} ${samples.length === 1 ? 'Aufgabentyp' : 'Aufgabentypen'}</span>
            </h3>
            ${cardsHtml}
          </div>
        `;
      })
      .join('');

    qaState.buildCard = buildQaCardHtml;

    if (qaSummaryLine) {
      qaSummaryLine.textContent = `${visibleTopics.length} ${visibleTopics.length === 1 ? 'Thema' : 'Themen'} · ${qaState.items.length} verschiedene Aufgabentypen gefunden (Lernstand & Smileys werden nicht verändert)`;
    }
    qaListEl.innerHTML = groupsHtml || '<p class="modal-sub">Keine Aufgaben im aktiven Lernpaket gefunden.</p>';
  }

  function renderQaZoom() {
    if (!qaZoomModal || !qaZoomBody || !qaState.buildCard) return;
    const total = qaState.items.length;
    if (total === 0 || qaState.zoomIdx < 0 || qaState.zoomIdx >= total) {
      closeQaZoom();
      return;
    }
    const entry = qaState.items[qaState.zoomIdx];
    qaZoomBody.innerHTML = qaState.buildCard(entry, qaState.zoomIdx, true);
    if (qaZoomCounter) qaZoomCounter.textContent = `${qaState.zoomIdx + 1} / ${total}`;
    if (qaZoomPrevBtn) qaZoomPrevBtn.disabled = qaState.zoomIdx <= 0;
    if (qaZoomNextBtn) qaZoomNextBtn.disabled = qaState.zoomIdx >= total - 1;
  }

  function openQaZoom(idx) {
    if (!qaZoomModal || idx < 0 || idx >= qaState.items.length) return;
    qaState.zoomIdx = idx;
    renderQaZoom();
    qaZoomModal.classList.remove('hidden');
  }

  function closeQaZoom() {
    if (!qaZoomModal) return;
    qaZoomModal.classList.add('hidden');
    qaState.zoomIdx = -1;
  }

  function openQaView() {
    qaState.diff = 'all';
    qaState.topic = 'all';
    closeQaZoom();
    closeParentModal();
    renderQaView();
    showView('qa');
  }

  if (qaListEl) {
    qaListEl.addEventListener('click', (e) => {
      const zBtn = e.target.closest('[data-qa-zoom]');
      if (zBtn) {
        openQaZoom(Number(zBtn.dataset.qaZoom));
        return;
      }
      handleAudioBtnClick(e);
    });
  }
  if (qaZoomBody) qaZoomBody.addEventListener('click', handleAudioBtnClick);
  if (qaZoomCloseBtn) qaZoomCloseBtn.addEventListener('click', closeQaZoom);
  if (qaZoomPrevBtn) {
    qaZoomPrevBtn.addEventListener('click', () => {
      if (qaState.zoomIdx > 0) {
        qaState.zoomIdx -= 1;
        renderQaZoom();
      }
    });
  }
  if (qaZoomNextBtn) {
    qaZoomNextBtn.addEventListener('click', () => {
      if (qaState.zoomIdx + 1 < qaState.items.length) {
        qaState.zoomIdx += 1;
        renderQaZoom();
      }
    });
  }
  if (qaZoomModal) {
    qaZoomModal.addEventListener('click', (e) => {
      if (e.target === qaZoomModal) closeQaZoom();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && qaZoomModal && !qaZoomModal.classList.contains('hidden')) {
      closeQaZoom();
    }
  });
  if (parentQaOpenBtn) parentQaOpenBtn.addEventListener('click', openQaView);
  if (qaBackBtn) {
    qaBackBtn.addEventListener('click', () => {
      closeQaZoom();
      renderHome();
      showView('home');
    });
  }
  if (qaRerollBtn) {
    qaRerollBtn.addEventListener('click', () => {
      closeQaZoom();
      renderQaView();
    });
  }

  function resetActiveSubjectProgress() {
    sessionSolved.clear();
    const sid = getActiveSubjectId();
    (MatheData.TOPICS || []).forEach((t) => {
      if (state.progress.topics) delete state.progress.topics[t.id];
      if (state.progress.cycleTopics) delete state.progress.cycleTopics[t.id];
      if (state.progress.pausedCorrect) delete state.progress.pausedCorrect[t.id];
    });
    if (sid === 'mathe') {
      state.progress.reviewQueue = [];
      state.progress.mistakes = {};
    } else {
      if (state.progress.subjectReviewQueue) state.progress.subjectReviewQueue[sid] = [];
      if (state.progress.subjectMistakes) state.progress.subjectMistakes[sid] = {};
    }
    clearSavedSessionsForSubject(sid);
    saveProgress();
    closeParentModal();
    renderHome();
    showView('home');
  }

  function resetAllProgress() {
    sessionSolved.clear();
    clearAllSavedSessions();
    state.progress = {
      smileys: [],
      cycleTopics: {},
      cycleExam: 0,
      topics: {},
      mistakes: {},
      reviewQueue: [],
      subjectReviewQueue: {},
      subjectMistakes: {},
      mistakeTopics: {},
      pausedCorrect: {}
    };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    saveProgress();
    closeParentModal();
    renderHome();
    showView('home');
  }

  if (parentPrintBtn) parentPrintBtn.addEventListener('click', () => printProbearbeit(false));
  if (parentPrintWeakBtn) parentPrintWeakBtn.addEventListener('click', () => printProbearbeit(true));
  if (parentCancelBtn) parentCancelBtn.addEventListener('click', closeParentModal);
  if (parentResetSubjectBtn) parentResetSubjectBtn.addEventListener('click', resetActiveSubjectProgress);
  if (parentResetBtn) parentResetBtn.addEventListener('click', resetAllProgress);
  if (parentModal) {
    parentModal.addEventListener('click', (e) => {
      if (e.target === parentModal) closeParentModal();
    });
  }

  /* ---------- Event-Listener ---------- */

  let logoHoldTimer = null;
  let logoHoldTriggered = false;

  function clearLogoHold() {
    if (logoHoldTimer) {
      clearTimeout(logoHoldTimer);
      logoHoldTimer = null;
    }
  }

  el.homeBtn.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    logoHoldTriggered = false;
    clearLogoHold();
    logoHoldTimer = setTimeout(() => {
      logoHoldTimer = null;
      logoHoldTriggered = true;
      logoTapCount = 0;
      clearTimeout(logoTapTimer);
      openParentModal();
    }, 1500);
  });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => {
    el.homeBtn.addEventListener(ev, clearLogoHold);
  });

  el.homeBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  el.homeBtn.addEventListener('click', () => {
    if (logoHoldTriggered) {
      logoHoldTriggered = false;
      return;
    }
    logoTapCount += 1;
    clearTimeout(logoTapTimer);
    if (logoTapCount >= 5) {
      logoTapCount = 0;
      openParentModal();
      return;
    }
    logoTapTimer = setTimeout(() => {
      logoTapCount = 0;
    }, 2500);
    renderHome();
    showView('home');
  });

  el.backHomeBtn.addEventListener('click', () => {
    renderHome();
    showView('home');
  });

  el.summaryHomeBtn.addEventListener('click', () => {
    renderHome();
    showView('home');
  });

  el.startExamBtn.addEventListener('click', () => startSession('probearbeit'));
  if (el.startWeakBtn) {
    el.startWeakBtn.addEventListener('click', () => startSession('schwaechen'));
  }
  if (el.startReviewBtn) {
    el.startReviewBtn.addEventListener('click', () => {
      if (getActiveReviewQueue().length > 0) startSession('wiederholung');
    });
  }
  el.retryBtn.addEventListener('click', () => {
    if (state.mode === 'wiederholung' && getActiveReviewQueue().length === 0) {
      renderHome();
      showView('home');
    } else if (state.mode === 'schwaechen') {
      startSession('schwaechen', state.weakTargetTag ? { tag: state.weakTargetTag, forceFresh: true } : { forceFresh: true });
    } else {
      startSession(state.mode, { forceFresh: true });
    }
  });

  el.hintToggleBtn.addEventListener('click', () => {
    const isHidden = el.hintBox.classList.toggle('hidden');
    el.hintToggleBtn.textContent = isHidden ? '? Hilfe' : 'Hilfe ausblenden';
  });

  el.checkBtn.addEventListener('click', checkAnswer);
  el.nextBtn.addEventListener('click', nextQuestion);

  const SOUND_KEY = 'mathe_kl3_sound_on';

  function applySoundUi() {
    if (!el.soundBtn) return;
    el.soundBtn.setAttribute('aria-pressed', String(state.soundOn));
    el.soundBtn.textContent = state.soundOn ? '🔊 Töne sind an' : '🔇 Töne sind aus';
  }

  function initSound() {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      if (saved === '0') state.soundOn = false;
      else if (saved === '1') state.soundOn = true;
    } catch (_) {}
    applySoundUi();
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    try {
      localStorage.setItem(SOUND_KEY, state.soundOn ? '1' : '0');
    } catch (_) {}
    applySoundUi();
  }

  initSound();
  if (el.soundBtn) el.soundBtn.addEventListener('click', toggleSound);

  /* ---------- Gamification / Ruhiger Lernmodus (Elternbereich, gespeichert) ---------- */
  const GAMIFICATION_KEY = 'teach_gamification_on';
  const gamificationToggleBtn = document.getElementById('gamification-toggle');

  function applyGamificationUi() {
    document.body.classList.toggle('no-gamification', !state.gamificationOn);
    if (gamificationToggleBtn) {
      gamificationToggleBtn.setAttribute('aria-pressed', String(state.gamificationOn));
      gamificationToggleBtn.textContent = state.gamificationOn
        ? '🏆 Gamification ist an'
        : '🎯 Ruhiger Lernmodus (aus)';
    }
    renderHome();
    if (!el.viewPractice.classList.contains('hidden')) {
      updatePracticeMetaRow();
    }
  }

  function initGamification() {
    try {
      const saved = localStorage.getItem(GAMIFICATION_KEY);
      if (saved === '0') state.gamificationOn = false;
      else if (saved === '1') state.gamificationOn = true;
    } catch (_) {}
    applyGamificationUi();
  }

  function toggleGamification() {
    state.gamificationOn = !state.gamificationOn;
    try {
      localStorage.setItem(GAMIFICATION_KEY, state.gamificationOn ? '1' : '0');
    } catch (_) {}
    applyGamificationUi();
  }

  initGamification();
  if (gamificationToggleBtn) gamificationToggleBtn.addEventListener('click', toggleGamification);

  /* ---------- Schwierigkeitsgrad (Elternbereich, global & gespeichert) ---------- */
  const DIFFICULTY_KEY = 'mathe_kl3_difficulty';
  const DIFFICULTY_DESCS = {
    easy: 'Leicht: Glattere Zahlen, weniger 0-Fallen und leichtere 1×1-Reihen – alle Aufgabentypen bleiben gleich.',
    normal: 'Buch-Niveau: Original-Mischung aus Mathebuch & Arbeitsheft. Gilt für Übungen, Probearbeit & Druckblatt.',
    hard: 'Knifflig: Mehr 0-Stellen, Hunderterübergänge, Rückwärts-Tabellen & schwere 1×1-Paare (Prüfungs-Profi).'
  };
  const diffGroup = document.getElementById('difficulty-group');
  const diffDesc = document.getElementById('difficulty-desc');

  function applyDifficulty(level, persist) {
    const clean = level === 'easy' || level === 'hard' ? level : 'normal';
    if (MatheData && MatheData.setDifficulty) {
      MatheData.setDifficulty(clean);
    }
    if (persist) {
      try { localStorage.setItem(DIFFICULTY_KEY, clean); } catch (_) {}
    }
    if (diffGroup) {
      diffGroup.querySelectorAll('.diff-btn').forEach((btn) => {
        const active = btn.dataset.diff === clean;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }
    if (diffDesc) {
      diffDesc.textContent = DIFFICULTY_DESCS[clean] || DIFFICULTY_DESCS.normal;
    }
  }

  (function initDifficulty() {
    let saved = 'normal';
    try {
      const v = localStorage.getItem(DIFFICULTY_KEY);
      if (v === 'easy' || v === 'normal' || v === 'hard') saved = v;
    } catch (_) {}
    applyDifficulty(saved, false);
  })();

  if (diffGroup) {
    diffGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.diff-btn');
      if (!btn || !btn.dataset.diff) return;
      applyDifficulty(btn.dataset.diff, true);
    });
  }

  /* ---------- Großansicht / Tesla-Browser-Modus (A+) ---------- */
  const CAR_MODE_KEY = 'mathe_trainer_car_mode';
  const carBtns = [
    document.getElementById('car-mode-toggle'),
    document.getElementById('car-mode-toggle-focus'),
    document.getElementById('car-mode-toggle-live')
  ].filter(Boolean);

  function applyCarMode(enabled) {
    document.body.classList.toggle('car-mode', enabled);
    carBtns.forEach((btn) => btn.setAttribute('aria-pressed', String(enabled)));
  }

  function initCarMode() {
    let saved = null;
    try {
      saved = localStorage.getItem(CAR_MODE_KEY);
    } catch (_) {}
    const isTesla = /Tesla/i.test(navigator.userAgent || '');
    const enabled = saved !== null ? saved === '1' : isTesla;
    applyCarMode(enabled);
  }

  carBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !document.body.classList.contains('car-mode');
      applyCarMode(next);
      try {
        localStorage.setItem(CAR_MODE_KEY, next ? '1' : '0');
      } catch (_) {}
    });
  });

  /* ---------- Live-Mitlesen (Tablet ↔ Tesla-Browser via MQTT/WSS) ---------- */
  const LIVE_CODE_KEY = 'mathe_trainer_live_code';
  const LIVE_ACTIVE_KEY = 'mathe_trainer_live_active';
  const LIVE_HISTORY_KEY = 'mathe_trainer_live_history_v1';
  const LIVE_HISTORY_MAX = 6;
  let liveHost = null;
  let liveViewer = null;

  function loadLiveHistory() {
    const out = [];
    const seen = new Set();
    const pushCode = (raw) => {
      if (!window.MatheSync) return;
      const c = MatheSync.normalizeCode(raw);
      if (c.length >= 3 && !seen.has(c)) {
        seen.add(c);
        out.push(c);
      }
    };
    try {
      const raw = localStorage.getItem(LIVE_HISTORY_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) arr.forEach(pushCode);
      }
    } catch (_) {}
    try {
      const last = localStorage.getItem(LIVE_CODE_KEY);
      if (last) pushCode(last);
    } catch (_) {}
    return out.slice(0, LIVE_HISTORY_MAX);
  }

  function saveLiveHistory(list) {
    try {
      localStorage.setItem(LIVE_HISTORY_KEY, JSON.stringify(list.slice(0, LIVE_HISTORY_MAX)));
    } catch (_) {}
  }

  function recordLiveHistory(code) {
    if (!window.MatheSync) return;
    const clean = MatheSync.normalizeCode(code);
    if (clean.length < 3) return;
    const prev = loadLiveHistory().filter((c) => c !== clean);
    const next = [clean, ...prev].slice(0, LIVE_HISTORY_MAX);
    saveLiveHistory(next);
    try { localStorage.setItem(LIVE_CODE_KEY, clean); } catch (_) {}
  }

  function removeLiveHistory(code) {
    if (!window.MatheSync) return;
    const clean = MatheSync.normalizeCode(code);
    const next = loadLiveHistory().filter((c) => c !== clean);
    saveLiveHistory(next);
    try {
      const curLast = MatheSync.normalizeCode(localStorage.getItem(LIVE_CODE_KEY));
      if (curLast === clean) {
        if (next.length > 0) localStorage.setItem(LIVE_CODE_KEY, next[0]);
        else localStorage.removeItem(LIVE_CODE_KEY);
      }
    } catch (_) {}
    renderLiveQuickHistory();
  }

  const syncEl = {
    hostOff: document.getElementById('sync-host-off'),
    hostOn: document.getElementById('sync-host-on'),
    startHostBtn: document.getElementById('sync-start-host-btn'),
    stopHostBtn: document.getElementById('sync-stop-host-btn'),
    copyUrlBtn: document.getElementById('sync-copy-url-btn'),
    codeDisplay: document.getElementById('sync-code-display'),
    hostStatus: document.getElementById('sync-host-status'),
    urlDisplay: document.getElementById('sync-url-display'),
    joinInput: document.getElementById('sync-join-input'),
    joinBtn: document.getElementById('sync-join-btn'),
    exitBtn: document.getElementById('live-exit-btn'),
    refreshBtn: document.getElementById('live-refresh-btn'),
    dot: document.getElementById('live-dot'),
    statusText: document.getElementById('live-status-text'),
    step: document.getElementById('live-step'),
    prompt: document.getElementById('live-prompt'),
    visual: document.getElementById('live-visual'),
    math: document.getElementById('live-math'),
    childStatus: document.getElementById('live-child-status'),
    solutionBox: document.getElementById('live-solution-box'),
    solutionBtn: document.getElementById('live-solution-btn'),
    topicLabel: document.getElementById('live-topic-label'),
    ref: document.getElementById('live-ref')
  };

  function getLiveUrl(code) {
    const base = window.location.origin + window.location.pathname;
    return `${base}?live=${code}`;
  }

  let liveInputTimer = null;
  let lastLiveQuestionKey = '';
  let lastHostStatus = 'open';
  let lastHostSummary = '';

  function currentQuestionKey(q) {
    const step = `${state.index + 1} / ${state.questions.length}`;
    return `${step}|${q.prompt || ''}|${q.explain || ''}`;
  }

  function liveInputVal(id) {
    const inp = document.getElementById(id);
    if (!inp) return '';
    return String(inp.value || '').replace(/[^0-9,.\-]/g, '').slice(0, 8);
  }

  function liveTextVal(id) {
    const inp = document.getElementById(id);
    if (!inp) return '';
    return String(inp.value || '')
      .slice(0, 32)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function liveChip(val, placeholder) {
    const ph = placeholder || '?';
    if (val) {
      return `<span class="book-chip" style="border-color:var(--primary);color:var(--primary-dark);">${val}</span>`;
    }
    return `<span class="book-chip">${ph}</span>`;
  }

  function scheduleLiveInputBroadcast(immediate) {
    if (!liveHost || state.checked) return;
    if (liveInputTimer) clearTimeout(liveInputTimer);
    liveInputTimer = setTimeout(() => {
      liveInputTimer = null;
      if (!liveHost || state.checked || !state.questions || !state.questions[state.index]) return;
      const q = state.questions[state.index];
      // Winziges Input-Paket (~150 Bytes statt kompletter SVG-Grafik), nicht retained
      liveHost.publish(
        {
          kind: 'input',
          ts: Date.now(),
          qKey: currentQuestionKey(q),
          mathHtml: buildLiveMathHtml(q)
        },
        { retain: false }
      );
    }, immediate ? 60 : 350);
  }

  function buildLiveMathHtml(q) {
    if (q.type === 'text_input') {
      const val = liveTextVal('ans-text');
      return `<div class="inline-math-row">${liveChip(val)}</div>`;
    }
    if (q.type === 'single_number' || q.type === 'custom_qs') {
      const val = liveInputVal('ans-main');
      if (q.inlinePrefix || q.inlineSuffix) {
        return `<div class="inline-math-row num">${q.inlinePrefix || ''} ${liveChip(val)} ${q.inlineSuffix || ''}</div>`;
      }
      return `<div class="inline-math-row num">${liveChip(val)}${q.unit ? ` <span>${q.unit}</span>` : ''}</div>`;
    }
    if (q.type === 'hze_input') {
      const h = liveInputVal('ans-h') || '?';
      const z = liveInputVal('ans-z') || '?';
      const e = liveInputVal('ans-e') || '?';
      const zahl = liveInputVal('ans-zahl') || '?';
      return `<div style="display:flex;justify-content:center;width:100%;"><div class="hze-table with-zahl"><div class="hze-head">H</div><div class="hze-head">Z</div><div class="hze-head">E</div><div class="hze-head">Zahl</div><div class="hze-cell"><span class="book-table-center num">${h}</span></div><div class="hze-cell"><span class="book-table-center num">${z}</span></div><div class="hze-cell"><span class="book-table-center num">${e}</span></div><div class="hze-cell"><span class="book-table-center num">${zahl}</span></div></div></div>`;
    }
    if (q.type === 'zerlegung') {
      const hv = liveInputVal('ans-hval');
      const zv = liveInputVal('ans-zval');
      const ev = liveInputVal('ans-eval');
      return `<div class="inline-math-row num">${q.num} = ${liveChip(hv, 'H')} + ${liveChip(zv, 'Z')} + ${liveChip(ev, 'E')}</div>`;
    }
    if (q.type === 'compare') {
      const sel = state.selectedChoice || '';
      return `<div class="compare-stage"><div class="compare-num num">${q.left}</div><div class="compare-slot ${sel ? 'filled' : ''}">${sel || '?'}</div><div class="compare-num num">${q.right}</div></div>`;
    }
    if (q.type === 'multiple_choice') {
      return `<div class="choice-grid">${q.options
        .map((o) => {
          const isSel = state.selectedChoice !== null && String(o) === String(state.selectedChoice);
          return `<span class="choice-btn num${isSel ? ' selected' : ''}" style="cursor:default;">${o}</span>`;
        })
        .join('')}</div>`;
    }
    if (q.type === 'order') {
      const dir = q.direction === 'desc' ? '↓ Größte zuerst' : '↑ Kleinste zuerst';
      const usedIdx = new Set((state.orderedTiles || []).map((item) => String(item.idx)));
      const slotsHtml =
        state.orderedTiles && state.orderedTiles.length > 0
          ? `<div class="order-slots" style="margin-bottom:0.65rem;">${state.orderedTiles
              .map((item) => `<span class="order-tile placed num" style="cursor:default;">${item.val}</span>`)
              .join('')}</div>`
          : '';
      return `<div style="margin-bottom:0.7rem;"><span class="order-direction-banner ${q.direction}">${dir}</span></div>${slotsHtml}<div class="choice-grid">${q.tiles
        .map((t, idx) => `<span class="order-tile num${usedIdx.has(String(idx)) ? ' used' : ''}" style="cursor:default;">${t}</span>`)
        .join('')}</div>`;
    }
    if (q.type === 'neighbors') {
      const gp = q.givenPos || 'center';
      const lv = gp === 'left' ? q.left : liveInputVal('ans-left') || '?';
      const cv = gp === 'center' ? q.center : liveInputVal('ans-center') || '?';
      const rv = gp === 'right' ? q.right : liveInputVal('ans-right') || '?';
      return `<div class="book-table"><div class="book-table-head">${q.leftLabel}</div><div class="book-table-head">${q.centerLabel || 'Z'}</div><div class="book-table-head">${q.rightLabel}</div><div class="book-table-cell"><span class="book-table-center num">${lv}</span></div><div class="book-table-cell"><span class="book-table-center num">${cv}</span></div><div class="book-table-cell"><span class="book-table-center num">${rv}</span></div></div>`;
    }
    if (q.type === 'calc_and_qs') {
      const res = liveInputVal('ans-res');
      const qs = liveInputVal('ans-qs');
      return `<div class="inline-math-row num">${q.expr} = ${liveChip(res)} &nbsp;·&nbsp; Qs: ${liveChip(qs)}</div>`;
    }
    if (q.type === 'div_rest') {
      const qv = liveInputVal('ans-q');
      const rv = liveInputVal('ans-r');
      return `<div class="inline-math-row num">${q.expr} = ${liveChip(qv)} R ${liveChip(rv)}</div>`;
    }
    return '';
  }

  function broadcastLiveHome() {
    if (liveInputTimer) { clearTimeout(liveInputTimer); liveInputTimer = null; }
    if (!liveHost) return;
    liveHost.publish({ kind: 'home', ts: Date.now(), appVersion: APP_VERSION, syncProto: SYNC_PROTO });
  }

  function broadcastLiveQuestion(status, userSummary) {
    if (liveInputTimer) { clearTimeout(liveInputTimer); liveInputTimer = null; }
    if (!liveHost || !state.questions || !state.questions[state.index]) return;
    lastHostStatus = status;
    lastHostSummary = userSummary || '';
    const q = state.questions[state.index];
    const topicObj = MatheData.TOPICS.find((t) => t.id === q.topicId);
    liveHost.publish({
      kind: 'question',
      ts: Date.now(),
      appVersion: APP_VERSION,
      syncProto: SYNC_PROTO,
      step: `${state.index + 1} / ${state.questions.length}`,
      topicLabel: topicObj ? topicObj.shortTitle : q.tag,
      prompt: q.prompt,
      visualHtml: q.visualHtml || '',
      mathHtml: buildLiveMathHtml(q),
      ref: q.ref || '',
      explain: q.explain || '',
      status,
      userSummary: userSummary || ''
    });
  }

  function broadcastCurrentHostState() {
    if (!el.viewPractice.classList.contains('hidden')) {
      broadcastLiveQuestion(lastHostStatus || (state.checked ? 'ok' : 'open'), lastHostSummary);
    } else if (el.viewVocab && !el.viewVocab.classList.contains('hidden') && typeof broadcastLiveVocab === 'function') {
      broadcastLiveVocab(vocabState.liveStatus || 'open', vocabState.liveSummary || '');
    } else {
      broadcastLiveHome();
    }
  }

  function startLiveHost(existingCode, opts) {
    if (!window.MatheSync) return;
    stopLiveHost(false);
    const forceNew = Boolean(opts && opts.forceNew);
    let code = forceNew ? '' : MatheSync.normalizeCode(existingCode);
    if (!code && !forceNew) {
      const hist = loadLiveHistory();
      if (hist.length > 0) code = hist[0];
    }
    if (!code) code = MatheSync.generateCode();

    recordLiveHistory(code);
    try {
      localStorage.setItem(LIVE_ACTIVE_KEY, '1');
    } catch (_) {}
    renderLiveQuickHistory();

    const liveUrl = getLiveUrl(code);
    const niceCode = MatheSync.formatCode(code);
    const qrSvg = window.MatheQR ? MatheQR.renderQrSvg(liveUrl, 160) : '';

    if (syncEl.hostOff) syncEl.hostOff.classList.add('hidden');
    if (syncEl.hostOn) syncEl.hostOn.classList.remove('hidden');
    if (syncEl.codeDisplay) syncEl.codeDisplay.textContent = niceCode;
    if (syncEl.urlDisplay) syncEl.urlDisplay.textContent = liveUrl;
    const qrBox = document.getElementById('sync-qr-box');
    if (qrBox && qrSvg) qrBox.innerHTML = qrSvg;

    const qOff = document.getElementById('quick-sync-off');
    const qOn = document.getElementById('quick-sync-on');
    const qCode = document.getElementById('quick-sync-code');
    const qUrl = document.getElementById('quick-sync-url');
    const qQr = document.getElementById('quick-sync-qr');
    const qStatus = document.getElementById('quick-sync-status');
    if (qOff) qOff.classList.add('hidden');
    if (qOn) qOn.classList.remove('hidden');
    if (qCode) qCode.textContent = niceCode;
    if (qUrl) qUrl.textContent = liveUrl;
    if (qQr && qrSvg) qQr.innerHTML = qrSvg;

    const hostIndHome = document.getElementById('host-live-indicator-home');
    const focusLiveBtn = document.getElementById('focus-live-btn');
    const vocabLiveBtn = document.getElementById('vocab-live-btn');

    function updateBadge(badgeEl, st, label) {
      if (!badgeEl) return;
      const badgeText = badgeEl.querySelector('.sync-badge-text');
      const badgeDot = badgeEl.querySelector('.live-dot');
      if (badgeText) badgeText.textContent = label;
      else badgeEl.textContent = label;
      if (badgeDot) {
        badgeDot.classList.remove('online', 'connecting', 'offline');
        if (st === 'connected') badgeDot.classList.add('online');
        else if (st === 'offline') badgeDot.classList.add('offline');
        else badgeDot.classList.add('connecting');
      }
      badgeEl.classList.toggle('ok', st === 'connected');
    }

    function updateHostIndicators(st) {
      const map = { connecting: 'Verbinde …', connected: 'Live verbunden', reconnecting: 'Verbinde neu …', offline: 'Aus' };
      const label = map[st] || st;
      const active = st !== 'offline';
      updateBadge(syncEl.hostStatus, st, label);
      updateBadge(qStatus, st, label);

      [hostIndHome, focusLiveBtn, vocabLiveBtn].forEach((btn) => {
        if (!btn) return;
        btn.classList.toggle('is-live', st === 'connected');
        btn.classList.toggle('is-connecting', active && st !== 'connected');
        btn.title = st === 'connected'
          ? `Live-Teilen aktiv · ${niceCode}`
          : active ? `Live-Teilen: ${label}` : 'Live-Teilen';
        const icon = btn.querySelector('.focus-live-icon');
        const dot = btn.querySelector('.live-dot');
        if (icon) icon.classList.toggle('hidden', active);
        if (dot) {
          dot.classList.toggle('hidden', !active);
          dot.classList.remove('online', 'connecting', 'offline');
          if (st === 'connected') dot.classList.add('online');
          else if (st === 'offline') dot.classList.add('offline');
          else dot.classList.add('connecting');
        }
      });
    }

    function formatLiveDiagText(info) {
      if (!info) return 'Keine Daten';
      const conn = info.connectMs != null ? `${info.connectMs} ms` : '—';
      const ping = info.pingMs != null ? `${info.pingMs} ms` : '—';
      const e2e = info.e2e ? 'AES-GCM ✓' : 'Aus';
      return [
        `Server: ${info.broker} (${info.kind})`,
        `Status: ${info.status} · E2E: ${e2e}`,
        `Aufbau: ${conn} · Ping: ${ping}`,
        `Reconnects: ${info.reconnects} · Fehler: ${info.lastError}`
      ].join('\n');
    }

    const qDiagBody = document.getElementById('quick-sync-diag-body');
    liveHost = MatheSync.createLiveClient({
      role: 'host',
      code,
      onStatus: updateHostIndicators,
      onRequestState: broadcastCurrentHostState,
      onDiag: (info) => {
        if (qDiagBody) qDiagBody.textContent = formatLiveDiagText(info);
      }
    });

    broadcastCurrentHostState();
  }

  function stopLiveHost(clearFlag) {
    if (liveInputTimer) { clearTimeout(liveInputTimer); liveInputTimer = null; }
    if (liveHost) {
      liveHost.stop();
      liveHost = null;
    }
    if (clearFlag !== false) {
      try { localStorage.removeItem(LIVE_ACTIVE_KEY); } catch (_) {}
    }
    if (syncEl.hostOff) syncEl.hostOff.classList.remove('hidden');
    if (syncEl.hostOn) syncEl.hostOn.classList.add('hidden');
    const qOff = document.getElementById('quick-sync-off');
    const qOn = document.getElementById('quick-sync-on');
    if (qOff) qOff.classList.remove('hidden');
    if (qOn) qOn.classList.add('hidden');

    ['host-live-indicator-home', 'focus-live-btn', 'vocab-live-btn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.remove('is-live', 'is-connecting');
      btn.title = 'Live-Teilen';
      const icon = btn.querySelector('.focus-live-icon');
      const dot = btn.querySelector('.live-dot');
      if (icon) icon.classList.remove('hidden');
      if (dot) {
        dot.classList.add('hidden');
        dot.classList.remove('online', 'connecting', 'offline');
      }
    });
  }

  const liveVersionBanner = document.getElementById('live-version-banner');
  const liveVersionText = document.getElementById('live-version-text');
  const liveReloadBtn = document.getElementById('live-reload-btn');

  if (liveReloadBtn) {
    liveReloadBtn.addEventListener('click', () => {
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.update().catch(() => {}))))
          .finally(() => window.location.reload());
      } else {
        window.location.reload();
      }
    });
  }

  function checkLiveVersion(data) {
    if (!data || !liveVersionBanner || !liveVersionText) return true;
    if (data.syncProto && data.syncProto !== SYNC_PROTO) {
      liveVersionText.textContent = `⚠️ Neue Live-Version erforderlich (Host: ${data.appVersion || '?'} · hier: ${APP_VERSION})`;
      liveVersionBanner.classList.remove('hidden');
      if (syncEl.prompt) syncEl.prompt.textContent = 'Bitte tippe oben auf „Neu laden“, um die neue Live-Version zu laden.';
      if (syncEl.visual) syncEl.visual.innerHTML = '';
      if (syncEl.math) syncEl.math.innerHTML = '';
      return false;
    }
    if (data.appVersion && data.appVersion !== APP_VERSION) {
      liveVersionText.textContent = `🔄 Andere Version aktiv (Host: ${data.appVersion} · hier: ${APP_VERSION})`;
      liveVersionBanner.classList.remove('hidden');
      return true;
    }
    if (data.appVersion === APP_VERSION) {
      liveVersionBanner.classList.add('hidden');
    }
    return true;
  }

  function renderLivePayload(data) {
    if (!data || !syncEl.prompt) return;
    if (!checkLiveVersion(data)) return;

    if (data.kind === 'input') {
      if (data.qKey && data.qKey === lastLiveQuestionKey) {
        syncEl.math.innerHTML = data.mathHtml || '';
      } else if (liveViewer && liveViewer.requestState) {
        liveViewer.requestState();
      }
      return;
    }

    if (data.kind === 'home') {
      lastLiveQuestionKey = '';
      if (syncEl.solutionBox) syncEl.solutionBox.classList.add('hidden');
      if (syncEl.solutionBtn) syncEl.solutionBtn.textContent = 'Musterlösung anzeigen';
      syncEl.step.textContent = '';
      syncEl.topicLabel.textContent = '';
      syncEl.prompt.textContent = 'Kind ist auf der Startseite und wählt ein Thema …';
      syncEl.visual.innerHTML = '';
      syncEl.math.innerHTML = '';
      syncEl.ref.textContent = '';
      syncEl.childStatus.classList.add('hidden');
      syncEl.solutionBtn.classList.add('hidden');
      return;
    }

    if (data.kind === 'question') {
      const qKey = `${data.step || ''}|${data.prompt || ''}|${data.explain || ''}`;
      const isNewQuestion = qKey !== lastLiveQuestionKey;
      lastLiveQuestionKey = qKey;

      if (isNewQuestion) {
        if (syncEl.solutionBox) syncEl.solutionBox.classList.add('hidden');
        if (syncEl.solutionBtn) syncEl.solutionBtn.textContent = 'Musterlösung anzeigen';
      }

      syncEl.step.textContent = data.step || '';
      syncEl.topicLabel.textContent = data.topicLabel || '';
      syncEl.prompt.textContent = data.prompt || '';
      syncEl.visual.innerHTML = data.visualHtml || '';
      syncEl.math.innerHTML = data.mathHtml || '';
      syncEl.ref.textContent = data.ref || '';

      if (data.explain) {
        syncEl.solutionBox.innerHTML = `<strong>Musterlösung:</strong> ${data.explain}`;
        syncEl.solutionBtn.classList.remove('hidden');
      } else {
        syncEl.solutionBtn.classList.add('hidden');
      }

      syncEl.childStatus.classList.remove('hidden', 'ok', 'retry', 'fail');
      if (data.status === 'open') {
        syncEl.childStatus.textContent = 'Kind bearbeitet diese Aufgabe …';
      } else if (data.status === 'reveal') {
        syncEl.childStatus.classList.add('retry');
        syncEl.childStatus.textContent = 'Karte aufgedeckt – Kind bewertet selbst …';
      } else if (data.status === 'retry') {
        syncEl.childStatus.classList.add('retry');
        syncEl.childStatus.textContent = `1. Versuch: ${data.userSummary} — probiert es noch einmal`;
      } else if (data.status === 'ok') {
        syncEl.childStatus.classList.add('ok');
        syncEl.childStatus.textContent = `★ Richtig gelöst: ${data.userSummary}`;
      } else if (data.status === 'fail') {
        syncEl.childStatus.classList.add('fail');
        syncEl.childStatus.textContent = `Antwort: ${data.userSummary} — Lösung wurde angezeigt`;
      }
    }
  }

  function startLiveViewer(rawCode) {
    if (!window.MatheSync) return;
    const code = MatheSync.normalizeCode(rawCode);
    if (!code) return;
    if (liveViewer) liveViewer.stop();
    closeParentModal();
    applyCarMode(true);
    showView('live');

    if (syncEl.statusText) syncEl.statusText.textContent = `Verbinde (${MatheSync.formatCode(code)}) …`;
    if (syncEl.prompt) syncEl.prompt.textContent = 'Warte auf Aufgabe …';
    if (syncEl.visual) syncEl.visual.innerHTML = '';
    if (syncEl.math) syncEl.math.innerHTML = '';
    if (syncEl.childStatus) syncEl.childStatus.classList.add('hidden');
    if (syncEl.solutionBtn) syncEl.solutionBtn.classList.add('hidden');
    if (syncEl.solutionBox) syncEl.solutionBox.classList.add('hidden');

    const liveCard = el.viewLive ? el.viewLive.querySelector('.question-card') : null;
    const liveDiagBody = document.getElementById('live-diag-body');
    if (liveCard) liveCard.classList.remove('is-stale');

    liveViewer = MatheSync.createLiveClient({
      role: 'viewer',
      code,
      onStatus: (st) => {
        if (liveCard) {
          liveCard.classList.toggle('is-stale', st !== 'connected' && Boolean(lastLiveQuestionKey));
        }
        if (syncEl.dot) {
          syncEl.dot.classList.remove('online', 'connecting', 'offline');
          if (st === 'connected') syncEl.dot.classList.add('online');
          else if (st === 'host_offline' || st === 'offline') syncEl.dot.classList.add('offline');
          else syncEl.dot.classList.add('connecting');
        }
        if (syncEl.statusText) {
          const nice = MatheSync.formatCode(code);
          if (st === 'connected') syncEl.statusText.textContent = `Live · ${nice}`;
          else if (st === 'waiting_host') syncEl.statusText.textContent = `Warte auf Host · ${nice}`;
          else if (st === 'host_offline') syncEl.statusText.textContent = `Host getrennt · ${nice}`;
          else if (st === 'reconnecting') syncEl.statusText.textContent = `Verbinde neu · ${nice}`;
          else syncEl.statusText.textContent = `Verbinde · ${nice}`;
        }
      },
      onDiag: (info) => {
        if (!liveDiagBody || !info) return;
        const conn = info.connectMs != null ? `${info.connectMs} ms` : '—';
        const ping = info.pingMs != null ? `${info.pingMs} ms` : '—';
        const e2e = info.e2e ? 'AES-GCM ✓' : 'Aus';
        liveDiagBody.textContent = [
          `Server: ${info.broker} (${info.kind})`,
          `Status: ${info.status} · E2E: ${e2e}`,
          `Aufbau: ${conn} · Ping: ${ping}`,
          `Reconnects: ${info.reconnects} · Fehler: ${info.lastError}`
        ].join('\n');
      },
      onMessage: renderLivePayload
    });
  }

  function stopLiveViewer() {
    if (liveViewer) {
      liveViewer.stop();
      liveViewer = null;
    }
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('live')) {
        url.searchParams.delete('live');
        window.history.replaceState({}, '', url.pathname + url.search);
      }
    } catch (_) {}
    renderHome();
    showView('home');
  }

  function copyLiveLink(btn) {
    if (!liveHost) return;
    const u = getLiveUrl(liveHost.code);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(u).then(() => {
        if (btn) {
          btn.textContent = 'Kopiert ✓';
          setTimeout(() => { btn.textContent = 'Link kopieren'; }, 1800);
        }
      }).catch(() => {});
    }
  }

  const liveQuickModal = document.getElementById('live-quick-modal');
  const focusLiveBtnEl = document.getElementById('focus-live-btn');
  const homeLiveBtnEl = document.getElementById('host-live-indicator-home');
  const quickStartBtn = document.getElementById('quick-sync-start-btn');
  const quickStopBtn = document.getElementById('quick-sync-stop-btn');
  const quickCopyBtn = document.getElementById('quick-sync-copy-btn');
  const quickCloseBtn = document.getElementById('quick-sync-close-btn');
  const quickHistoryWrap = document.getElementById('quick-sync-history-wrap');
  const quickHistoryList = document.getElementById('quick-sync-history-list');
  const quickCodeInput = document.getElementById('quick-sync-code-input');
  const quickUseBtn = document.getElementById('quick-sync-use-btn');
  const quickCodeErr = document.getElementById('quick-sync-code-err');
  const quickNewBtn = document.getElementById('quick-sync-new-btn');

  function renderLiveQuickHistory() {
    if (!window.MatheSync) return;
    const hist = loadLiveHistory();
    if (quickStartBtn) {
      quickStartBtn.textContent =
        hist.length > 0
          ? `Fortsetzen: ${MatheSync.formatCode(hist[0])}`
          : 'Live-Teilen starten';
    }
    if (quickNewBtn) {
      quickNewBtn.classList.toggle('hidden', hist.length === 0);
    }
    if (quickHistoryWrap && quickHistoryList) {
      if (hist.length === 0) {
        quickHistoryWrap.classList.add('hidden');
        quickHistoryList.innerHTML = '';
      } else {
        quickHistoryWrap.classList.remove('hidden');
        quickHistoryList.innerHTML = hist
          .map((code) => {
            const nice = MatheSync.formatCode(code);
            return `<span class="quick-sync-chip">
              <button type="button" class="quick-sync-chip-go" data-live-code="${code}" title="Session ${nice} starten">${nice}</button>
              <button type="button" class="quick-sync-chip-del" data-del-code="${code}" aria-label="Code ${nice} entfernen" title="Entfernen">×</button>
            </span>`;
          })
          .join('');
      }
    }
  }

  function startFromQuickCodeInput() {
    if (!quickCodeInput || !window.MatheSync) return;
    const clean = MatheSync.normalizeCode(quickCodeInput.value);
    if (clean.length < 3) {
      if (quickCodeErr) {
        quickCodeErr.textContent = 'Bitte mindestens 3 Zeichen eingeben (z. B. 482-915).';
        quickCodeErr.classList.remove('hidden');
      }
      quickCodeInput.focus();
      return;
    }
    if (quickCodeErr) quickCodeErr.classList.add('hidden');
    quickCodeInput.value = '';
    startLiveHost(clean);
  }

  function openLiveQuickModal() {
    if (!liveQuickModal) return;
    if (quickCodeErr) quickCodeErr.classList.add('hidden');
    renderLiveQuickHistory();
    liveQuickModal.classList.remove('hidden');
  }
  function closeLiveQuickModal() {
    if (!liveQuickModal) return;
    liveQuickModal.classList.add('hidden');
  }

  const vocabLiveBtnEl = document.getElementById('vocab-live-btn');
  if (focusLiveBtnEl) focusLiveBtnEl.addEventListener('click', openLiveQuickModal);
  if (homeLiveBtnEl) homeLiveBtnEl.addEventListener('click', openLiveQuickModal);
  if (vocabLiveBtnEl) vocabLiveBtnEl.addEventListener('click', openLiveQuickModal);
  if (quickStartBtn) quickStartBtn.addEventListener('click', () => startLiveHost());
  if (quickNewBtn) quickNewBtn.addEventListener('click', () => startLiveHost(null, { forceNew: true }));
  if (quickUseBtn) quickUseBtn.addEventListener('click', startFromQuickCodeInput);
  if (quickCodeInput) {
    quickCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        startFromQuickCodeInput();
      }
    });
    quickCodeInput.addEventListener('input', () => {
      if (quickCodeErr) quickCodeErr.classList.add('hidden');
    });
  }
  if (quickHistoryList) {
    quickHistoryList.addEventListener('click', (e) => {
      const goBtn = e.target.closest('[data-live-code]');
      if (goBtn) {
        startLiveHost(goBtn.dataset.liveCode);
        return;
      }
      const delBtn = e.target.closest('[data-del-code]');
      if (delBtn) {
        removeLiveHistory(delBtn.dataset.delCode);
      }
    });
  }
  if (quickStopBtn) quickStopBtn.addEventListener('click', () => {
    stopLiveHost(true);
    renderLiveQuickHistory();
  });
  if (quickCopyBtn) quickCopyBtn.addEventListener('click', () => copyLiveLink(quickCopyBtn));
  if (quickCloseBtn) quickCloseBtn.addEventListener('click', closeLiveQuickModal);
  if (liveQuickModal) {
    liveQuickModal.addEventListener('click', (e) => {
      if (e.target === liveQuickModal) closeLiveQuickModal();
    });
  }

  if (syncEl.startHostBtn) syncEl.startHostBtn.addEventListener('click', () => startLiveHost());
  if (syncEl.stopHostBtn) syncEl.stopHostBtn.addEventListener('click', () => stopLiveHost(true));
  if (syncEl.copyUrlBtn) {
    syncEl.copyUrlBtn.addEventListener('click', () => copyLiveLink(syncEl.copyUrlBtn));
  }
  if (syncEl.joinBtn) {
    syncEl.joinBtn.addEventListener('click', () => {
      const val = syncEl.joinInput ? syncEl.joinInput.value : '';
      if (MatheSync.normalizeCode(val).length >= 3) {
        startLiveViewer(val);
      }
    });
  }
  if (syncEl.exitBtn) syncEl.exitBtn.addEventListener('click', stopLiveViewer);
  if (syncEl.refreshBtn) {
    syncEl.refreshBtn.addEventListener('click', () => {
      if (liveViewer && liveViewer.requestState) {
        liveViewer.requestState();
      }
    });
  }
  if (syncEl.solutionBtn) {
    syncEl.solutionBtn.addEventListener('click', () => {
      const isHidden = syncEl.solutionBox.classList.toggle('hidden');
      syncEl.solutionBtn.textContent = isHidden ? 'Musterlösung anzeigen' : 'Musterlösung ausblenden';
    });
  }

  // Enter-Taste für schnelles Arbeiten am PC/Laptop + Escape für Live-Overlay
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && liveQuickModal && !liveQuickModal.classList.contains('hidden')) {
      closeLiveQuickModal();
      return;
    }
    if (e.key !== 'Enter') return;
    if (liveQuickModal && !liveQuickModal.classList.contains('hidden')) return;
    if (el.viewPractice.classList.contains('hidden')) return;
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    e.preventDefault();
    if (!state.checked) checkAnswer();
    else nextQuestion();
  });

  /* ---------- Service Worker (PWA Offline + automatische Updates) ---------- */
  if ('serviceWorker' in navigator) {
    let hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
              reg.update().catch(() => {});
            }
          });
        })
        .catch(() => {});
    });
  }

  /* ---------- Englisch Vokabeltrainer (Karteikarten · Auswählen · Schreiben · Lernboxen) ---------- */
  const VOCAB_BOXES_KEY = 'teach_en_vocab_boxes_v1';
  const CUSTOM_VOCAB_KEY = 'teach_en_custom_vocab_v1';

  const vocabState = {
    mode: 'flash',      // 'flash' | 'choice' | 'write'
    dir: 'de_en',       // 'de_en' | 'en_de' | 'mix'
    cat: 'all',         // 'all' | 'u1' | 'u2' | 'colours' | 'numbers' | 'anglicisms' | 'school' | 'custom'
    onlyWeak: false,
    currentItem: null,
    currentDir: 'de_en',
    currentChoices: [],
    lastPicked: '',
    liveStatus: 'open',
    liveSummary: '',
    liveQKey: '',
    lastId: null,
    revealed: false,
    answered: false
  };

  function loadVocabBoxes() {
    try {
      const raw = localStorage.getItem(VOCAB_BOXES_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return obj;
      }
    } catch (_) {}
    return {};
  }

  function saveVocabBoxes(boxes) {
    try {
      localStorage.setItem(VOCAB_BOXES_KEY, JSON.stringify(boxes || {}));
    } catch (_) {}
  }

  function loadCustomVocab() {
    try {
      const raw = localStorage.getItem(CUSTOM_VOCAB_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.filter((x) => x && x.en && x.de);
      }
    } catch (_) {}
    return [];
  }

  function saveCustomVocab(list) {
    try {
      localStorage.setItem(CUSTOM_VOCAB_KEY, JSON.stringify(list || []));
    } catch (_) {}
  }

  function getCombinedVocabList() {
    const enSubj = window.TeachSubjects && window.TeachSubjects.englisch;
    const base = enSubj && typeof enSubj.getVocabList === 'function' ? enSubj.getVocabList() : [];
    const custom = loadCustomVocab().map((c, idx) => ({
      id: c.id || `cust_${idx}_${c.en.toLowerCase().replace(/\W+/g, '_')}`,
      en: c.en,
      de: c.de,
      accept: [c.en],
      deAccept: String(c.de).split('/').map((s) => s.trim()).filter(Boolean),
      category: 'custom',
      categoryLabel: 'Eigene',
      unit: 'custom',
      visualHtml: ''
    }));
    return base.concat(custom);
  }

  function getVocabMasterySummary() {
    const all = getCombinedVocabList();
    const boxes = loadVocabBoxes();
    let secure = 0;
    all.forEach((item) => {
      if ((Number(boxes[item.id]) || 0) >= 3) secure += 1;
    });
    return { secure, total: all.length };
  }

  function getFilteredVocabPool() {
    const all = getCombinedVocabList();
    const boxes = loadVocabBoxes();
    let pool = all.filter((item) => {
      if (vocabState.cat === 'all') return true;
      if (vocabState.cat === 'u1' || vocabState.cat === 'u2') return item.unit === vocabState.cat;
      return item.category === vocabState.cat;
    });
    if (vocabState.onlyWeak) {
      const weak = pool.filter((item) => (Number(boxes[item.id]) || 0) < 3);
      if (weak.length > 0) pool = weak;
    }
    return pool;
  }

  function pickNextVocabItem(pool) {
    if (!pool || pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const boxes = loadVocabBoxes();
    const candidates = pool.filter((x) => x.id !== vocabState.lastId);
    const list = candidates.length > 0 ? candidates : pool;
    // Leitner-Gewichtung: Box 1 (unsicher) > Box 0 (neu) > Box 2 (fast sicher) > Box 3 (sicher)
    const weights = list.map((item) => {
      const b = Number(boxes[item.id]) || 0;
      if (b === 1) return 6;
      if (b === 0) return 4;
      if (b === 2) return 2;
      return 1;
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalW;
    for (let i = 0; i < list.length; i += 1) {
      r -= weights[i];
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function updateVocabBox(id, ok) {
    const boxes = loadVocabBoxes();
    const cur = Number(boxes[id]) || 0;
    boxes[id] = ok ? Math.min(3, cur + 1) : 1;
    saveVocabBoxes(boxes);
    renderVocabBoxBar();
  }

  function renderVocabBoxBar() {
    const bar = document.getElementById('vocab-box-bar');
    if (!bar) return;
    const all = getCombinedVocabList().filter((item) => {
      if (vocabState.cat === 'all') return true;
      if (vocabState.cat === 'u1' || vocabState.cat === 'u2') return item.unit === vocabState.cat;
      return item.category === vocabState.cat;
    });
    const boxes = loadVocabBoxes();
    let nNew = 0;
    let nLearn = 0;
    let nSecure = 0;
    all.forEach((item) => {
      const b = Number(boxes[item.id]) || 0;
      if (b === 0) nNew += 1;
      else if (b >= 3) nSecure += 1;
      else nLearn += 1;
    });
    bar.innerHTML = `
      <div class="vocab-box-pill"><strong>${nNew}</strong><span>Neu</span></div>
      <div class="vocab-box-pill is-practice"><strong>${nLearn}</strong><span>Üben (Box 1–2)</span></div>
      <div class="vocab-box-pill is-secure"><strong>${nSecure}</strong><span>Sicher (Box 3)</span></div>
    `;
  }

  function renderVocabFilterBars() {
    const modeBar = document.getElementById('vocab-mode-bar');
    const dirBar = document.getElementById('vocab-dir-bar');
    const catBar = document.getElementById('vocab-cat-bar');
    const weakBtn = document.getElementById('vocab-only-weak-btn');

    if (weakBtn) {
      weakBtn.classList.toggle('is-active', vocabState.onlyWeak);
      weakBtn.textContent = vocabState.onlyWeak ? 'Nur unsichere ✓' : 'Alle Wörter';
    }

    if (modeBar) {
      const modes = [
        { id: 'flash', label: '🃏 Karteikarten' },
        { id: 'choice', label: '☑️ Auswählen' },
        { id: 'write', label: '⌨️ Schreiben' }
      ];
      modeBar.innerHTML = modes
        .map((m) => `<button type="button" class="subfilter-btn${vocabState.mode === m.id ? ' is-active' : ''}" data-vmode="${m.id}">${m.label}</button>`)
        .join('');
    }

    if (dirBar) {
      const dirs = [
        { id: 'de_en', label: 'DE → EN' },
        { id: 'en_de', label: 'EN → DE' },
        { id: 'mix', label: 'Gemischt' }
      ];
      dirBar.innerHTML = dirs
        .map((d) => `<button type="button" class="subfilter-btn${vocabState.dir === d.id ? ' is-active' : ''}" data-vdir="${d.id}">${d.label}</button>`)
        .join('');
    }

    if (catBar) {
      const hasCustom = loadCustomVocab().length > 0;
      if (!hasCustom && vocabState.cat === 'custom') vocabState.cat = 'all';
      const cats = [
        { id: 'all', label: 'Alle' },
        { id: 'u1', label: 'Unit 1' },
        { id: 'u2', label: 'Unit 2' },
        { id: 'colours', label: 'Farben' },
        { id: 'numbers', label: 'Zahlen' },
        { id: 'anglicisms', label: 'Anglizismen' },
        { id: 'school', label: 'Schulsachen' }
      ];
      if (hasCustom) cats.push({ id: 'custom', label: 'Eigene' });
      catBar.innerHTML = cats
        .map((c) => `<button type="button" class="subfilter-btn${vocabState.cat === c.id ? ' is-active' : ''}" data-vcat="${c.id}">${c.label}</button>`)
        .join('');
    }
  }

  function normVocabText(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/\s*[.!?]+$/, '')
      .replace(/\s+/g, ' ');
  }

  function renderVocabAudioBtn(enText) {
    const safe = String(enText || '').replace(/"/g, '&quot;');
    return `<button type="button" class="audio-play-btn" data-speech="${safe}" data-lang="en-GB" data-rate="0.60">🔊 Anhören</button>`;
  }

  function buildLiveVocabMathHtml() {
    const item = vocabState.currentItem;
    if (!item) return '';
    const isDeToEn = vocabState.currentDir === 'de_en';
    const promptText = isDeToEn ? item.de : item.en;
    const targetText = isDeToEn ? item.en : item.de;
    const wordHtml = `<div class="live-vocab-word">${escapeHtmlQa(promptText)}</div>`;

    if (vocabState.mode === 'flash') {
      if (vocabState.revealed) {
        return `${wordHtml}<div style="text-align:center;"><span class="live-vocab-reveal">${escapeHtmlQa(targetText)}</span></div>`;
      }
      return wordHtml;
    }

    if (vocabState.mode === 'choice') {
      const choices = vocabState.currentChoices || [];
      return `${wordHtml}<div class="choice-grid">${choices
        .map((c) => {
          let cls = 'choice-btn';
          if (vocabState.answered) {
            if (c === targetText) cls += ' is-correct';
            else if (c === vocabState.lastPicked) cls += ' is-wrong';
          } else if (vocabState.lastPicked && c === vocabState.lastPicked) {
            cls += ' selected';
          }
          return `<span class="${cls}" style="cursor:default;">${escapeHtmlQa(c)}</span>`;
        })
        .join('')}</div>`;
    }

    // write mode
    const inp = document.getElementById('vocab-write-input');
    const typed = inp ? inp.value.trim() : '';
    return `${wordHtml}<div class="inline-math-row">${liveChip(typed, '…')}</div>`;
  }

  function broadcastLiveVocab(status, userSummary) {
    if (liveInputTimer) { clearTimeout(liveInputTimer); liveInputTimer = null; }
    if (!liveHost || !vocabState.currentItem) return;
    const item = vocabState.currentItem;
    const isDeToEn = vocabState.currentDir === 'de_en';
    const boxes = loadVocabBoxes();
    const boxNum = Number(boxes[item.id]) || 0;
    const ms = getVocabMasterySummary();
    const modeLabel = vocabState.mode === 'flash' ? 'Karteikarten' : vocabState.mode === 'choice' ? 'Auswählen' : 'Schreiben';
    const stepText = `${boxNum === 0 ? 'Neu' : `Box ${boxNum}/3`} · ${ms.secure}/${ms.total} sicher`;
    const promptText = isDeToEn
      ? `Wie heißt „${item.de}“ auf Englisch?`
      : `Was bedeutet „${item.en}“ auf Deutsch?`;
    const explainText = `${item.en} = ${item.de}`;
    const showVisual = isDeToEn || vocabState.revealed || vocabState.answered;

    vocabState.liveStatus = status || 'open';
    vocabState.liveSummary = userSummary || '';
    vocabState.liveQKey = `${stepText}|${promptText}|${explainText}`;

    liveHost.publish({
      kind: 'question',
      ts: Date.now(),
      appVersion: APP_VERSION,
      syncProto: SYNC_PROTO,
      step: stepText,
      topicLabel: `🗂️ Vokabeltrainer · ${item.categoryLabel} (${modeLabel})`,
      prompt: promptText,
      visualHtml: showVisual ? (item.visualHtml || '') : '',
      mathHtml: buildLiveVocabMathHtml(),
      ref: isDeToEn ? 'DE → EN' : 'EN → DE',
      explain: explainText,
      status: vocabState.liveStatus,
      userSummary: vocabState.liveSummary
    });
  }

  function scheduleLiveVocabInputBroadcast() {
    if (!liveHost || vocabState.answered || !vocabState.currentItem) return;
    if (liveInputTimer) clearTimeout(liveInputTimer);
    liveInputTimer = setTimeout(() => {
      liveInputTimer = null;
      if (!liveHost || vocabState.answered || !vocabState.currentItem) return;
      liveHost.publish(
        {
          kind: 'input',
          ts: Date.now(),
          appVersion: APP_VERSION,
          syncProto: SYNC_PROTO,
          qKey: vocabState.liveQKey,
          mathHtml: buildLiveVocabMathHtml()
        },
        { retain: false }
      );
    }, 110);
  }

  function nextVocabCard() {
    const pool = getFilteredVocabPool();
    const item = pickNextVocabItem(pool);
    vocabState.currentItem = item;
    vocabState.lastId = item ? item.id : null;
    vocabState.currentChoices = [];
    vocabState.lastPicked = '';
    vocabState.revealed = false;
    vocabState.answered = false;
    vocabState.liveStatus = 'open';
    vocabState.liveSummary = '';
    vocabState.currentDir =
      vocabState.dir === 'mix'
        ? (Math.random() < 0.5 ? 'de_en' : 'en_de')
        : vocabState.dir;
    renderVocabBoxBar();
    renderVocabCard();
    broadcastLiveVocab('open', '');
  }

  function renderVocabCard() {
    const item = vocabState.currentItem;
    const tagEl = document.getElementById('vocab-cat-tag');
    const boxBadge = document.getElementById('vocab-box-badge');
    const visEl = document.getElementById('vocab-visual');
    const wordEl = document.getElementById('vocab-prompt-word');
    const frontAudioEl = document.getElementById('vocab-front-audio');
    const interactEl = document.getElementById('vocab-interact-area');
    const fbEl = document.getElementById('vocab-feedback');
    const actionRow = document.getElementById('vocab-action-row');
    if (!interactEl || !wordEl) return;

    if (fbEl) {
      fbEl.className = 'feedback-banner hidden';
      fbEl.innerHTML = '';
    }
    if (actionRow) actionRow.classList.add('hidden');

    if (!item) {
      if (tagEl) tagEl.textContent = 'Vokabeltrainer';
      if (boxBadge) boxBadge.textContent = '';
      if (visEl) visEl.innerHTML = '';
      wordEl.textContent = 'Keine Vokabeln in dieser Auswahl.';
      if (frontAudioEl) frontAudioEl.classList.add('hidden');
      interactEl.innerHTML = '';
      return;
    }

    const boxes = loadVocabBoxes();
    const boxNum = Number(boxes[item.id]) || 0;
    const isDeToEn = vocabState.currentDir === 'de_en';
    const promptText = isDeToEn ? item.de : item.en;
    const targetText = isDeToEn ? item.en : item.de;

    if (tagEl) tagEl.textContent = `${item.categoryLabel} · ${isDeToEn ? 'DE → EN' : 'EN → DE'}`;
    if (boxBadge) {
      boxBadge.className = `vocab-box-badge box-${boxNum}`;
      boxBadge.textContent = boxNum === 0 ? 'Neu' : boxNum >= 3 ? 'Box 3 · Sicher' : `Box ${boxNum}`;
    }

    // Bei DE -> EN zeigen wir das Bild/Farbe/Zahl direkt mit; bei EN -> DE erst nach dem Aufdecken/Prüfen, damit das Bild nicht spoilert!
    if (visEl) {
      visEl.innerHTML = isDeToEn ? (item.visualHtml || '') : '';
    }
    wordEl.textContent = promptText;

    if (frontAudioEl) {
      if (!isDeToEn) {
        frontAudioEl.innerHTML = renderVocabAudioBtn(item.en);
        frontAudioEl.classList.remove('hidden');
      } else {
        frontAudioEl.innerHTML = '';
        frontAudioEl.classList.add('hidden');
      }
    }

    if (vocabState.mode === 'flash') {
      if (!vocabState.revealed) {
        interactEl.innerHTML = `
          <button type="button" id="vocab-flip-btn" class="btn btn-primary vocab-flash-flip-btn">
            Antwort aufdecken
          </button>
        `;
      } else {
        if (visEl && !isDeToEn && item.visualHtml) visEl.innerHTML = item.visualHtml;
        interactEl.innerHTML = `
          <div class="vocab-reveal-box">
            <span class="vocab-reveal-label">${isDeToEn ? 'Englisch' : 'Deutsch'}</span>
            <div class="vocab-reveal-word">${escapeHtmlQa(targetText)}</div>
            <div>${renderVocabAudioBtn(item.en)}</div>
          </div>
          <div class="vocab-flash-actions">
            <button type="button" class="btn btn-secondary" data-vflash="again">🔁 Nochmal üben</button>
            <button type="button" class="btn btn-primary" data-vflash="know">✓ Gewusst</button>
          </div>
        `;
      }
      return;
    }

    if (vocabState.mode === 'choice') {
      const all = getCombinedVocabList();
      const sameCat = all.filter((x) => x.id !== item.id && x.category === item.category);
      const otherCat = all.filter((x) => x.id !== item.id && x.category !== item.category);
      const pickDistractors = (src, need, used) => {
        const out = [];
        const copy = src.slice().sort(() => Math.random() - 0.5);
        for (let i = 0; i < copy.length && out.length < need; i += 1) {
          const val = isDeToEn ? copy[i].en : copy[i].de;
          if (!used.has(val.toLowerCase())) {
            used.add(val.toLowerCase());
            out.push(val);
          }
        }
        return out;
      };
      const used = new Set([targetText.toLowerCase()]);
      const dist = pickDistractors(sameCat, 3, used);
      if (dist.length < 3) {
        dist.push(...pickDistractors(otherCat, 3 - dist.length, used));
      }
      const choices = [targetText, ...dist].sort(() => Math.random() - 0.5);
      vocabState.currentChoices = choices;
      interactEl.innerHTML = `
        <div class="choice-grid">
          ${choices.map((c) => `<button type="button" class="choice-btn" data-vchoice="${escapeHtmlQa(c)}">${escapeHtmlQa(c)}</button>`).join('')}
        </div>
      `;
      return;
    }

    // Write mode
    const renderVocabWriteUi = (preserveVal) => {
      const useKidKb = state.textKbMode === 'kid';
      const km = state.textKbMode || 'kid';
      interactEl.innerHTML = `
        <div class="topic-subfilter-bar vocab-kb-bar" role="group" aria-label="Tastatur wählen">
          <button type="button" class="subfilter-btn ${km === 'kid' ? 'is-active' : ''}" data-vkb-mode="kid" aria-pressed="${km === 'kid'}">🔤 Kinder-Tastatur</button>
          <button type="button" class="subfilter-btn ${km === 'system' ? 'is-active' : ''}" data-vkb-mode="system" aria-pressed="${km === 'system'}">⌨️ System</button>
        </div>
        <div class="vocab-write-row">
          <input type="text" id="vocab-write-input" class="num-input vocab-write-input" placeholder="${isDeToEn ? 'Englisches Wort eingeben …' : 'Deutsches Wort eingeben …'}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" ${useKidKb ? 'readonly inputmode="none"' : ''} />
          <button type="button" id="vocab-write-check-btn" class="btn btn-primary">Prüfen</button>
        </div>
        ${useKidKb ? '<div id="vocab-kid-kb-host" class="kid-kb-host"></div>' : ''}
      `;
      const inp = document.getElementById('vocab-write-input');
      if (inp) {
        if (typeof preserveVal === 'string') inp.value = preserveVal;
        inp.addEventListener('input', scheduleLiveVocabInputBroadcast);
        if (useKidKb) {
          const host = document.getElementById('vocab-kid-kb-host');
          mountKidKeyboard(host, inp, {
            isGerman: !isDeToEn,
            onChange: scheduleLiveVocabInputBroadcast
          });
        } else if (!isTouchViewport()) {
          inp.focus();
        }
      }
      interactEl.querySelectorAll('[data-vkb-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (vocabState.answered) return;
          const nextMode = btn.dataset.vkbMode;
          if (nextMode === state.textKbMode) return;
          const curInp = document.getElementById('vocab-write-input');
          const curVal = curInp ? curInp.value : '';
          setTextKbMode(nextMode);
          renderVocabWriteUi(curVal);
        });
      });
    };
    renderVocabWriteUi();
  }

  function finishVocabQuizAnswer(isCorrect, targetText, item, userAnswer) {
    vocabState.answered = true;
    const visEl = document.getElementById('vocab-visual');
    const fbEl = document.getElementById('vocab-feedback');
    const actionRow = document.getElementById('vocab-action-row');
    if (visEl && vocabState.currentDir === 'en_de' && item.visualHtml) {
      visEl.innerHTML = item.visualHtml;
    }
    updateVocabBox(item.id, isCorrect);
    playTone(isCorrect);
    if (isCorrect) creditVocabSmileyPoint();
    broadcastLiveVocab(isCorrect ? 'ok' : 'fail', userAnswer || targetText);

    const audioHtml = `<div class="feedback-audio-row">${renderVocabAudioBtn(item.en)}</div>`;
    if (fbEl) {
      fbEl.className = `feedback-banner ${isCorrect ? 'success' : 'error'}`;
      if (isCorrect) {
        fbEl.innerHTML = `<strong>★ Super gewusst!</strong> ${escapeHtmlQa(item.en)} = ${escapeHtmlQa(item.de)}${audioHtml}`;
      } else {
        fbEl.innerHTML = `<div class="feedback-solution-box"><span class="feedback-solution-label">✓ Richtige Antwort</span><div class="feedback-solution-value">${escapeHtmlQa(targetText)}</div></div><div class="feedback-explain">${escapeHtmlQa(item.en)} = ${escapeHtmlQa(item.de)}</div>${audioHtml}`;
      }
    }
    if (actionRow) actionRow.classList.remove('hidden');
  }

  function checkVocabWrite() {
    if (vocabState.answered || !vocabState.currentItem) return;
    const inp = document.getElementById('vocab-write-input');
    const btn = document.getElementById('vocab-write-check-btn');
    if (!inp) return;
    const rawDisplay = inp.value.trim();
    const raw = normVocabText(rawDisplay);
    if (!raw) {
      if (!inp.readOnly) inp.focus();
      return;
    }
    const item = vocabState.currentItem;
    const isDeToEn = vocabState.currentDir === 'de_en';
    const targetText = isDeToEn ? item.en : item.de;
    const accepted = isDeToEn
      ? (item.accept && item.accept.length > 0 ? item.accept : [item.en])
      : (item.deAccept && item.deAccept.length > 0 ? item.deAccept : [item.de]);
    const isCorrect = accepted.some((a) => normVocabText(a) === raw);
    inp.disabled = true;
    inp.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    if (btn) btn.disabled = true;
    const kbHost = document.getElementById('vocab-kid-kb-host');
    if (kbHost) {
      kbHost.querySelectorAll('.kid-kb-key').forEach((k) => {
        k.disabled = true;
      });
    }
    finishVocabQuizAnswer(isCorrect, targetText, item, rawDisplay);
  }

  function openVocabTrainer() {
    renderVocabFilterBars();
    nextVocabCard();
    showView('vocab');
  }

  function renderParentCustomVocab() {
    const listEl = document.getElementById('parent-vocab-list');
    if (!listEl) return;
    const list = loadCustomVocab();
    if (list.length === 0) {
      listEl.innerHTML = '<div style="font-size:0.82rem;color:var(--ink-faint);">Noch keine eigenen Vokabeln eingetragen.</div>';
      return;
    }
    listEl.innerHTML = list
      .map((item, idx) => `
        <div class="parent-vocab-item">
          <div><strong>${escapeHtmlQa(item.en)}</strong> <span>– ${escapeHtmlQa(item.de)}</span></div>
          <button type="button" class="quick-sync-chip-del" data-del-cvocab="${idx}" aria-label="Entfernen" title="Entfernen">×</button>
        </div>
      `)
      .join('');
  }

  if (el.startVocabBtn) {
    el.startVocabBtn.addEventListener('click', openVocabTrainer);
  }
  const vocabBackBtn = document.getElementById('vocab-back-btn');
  if (vocabBackBtn) {
    vocabBackBtn.addEventListener('click', () => {
      renderHome();
      showView('home');
    });
  }
  const vocabOnlyWeakBtn = document.getElementById('vocab-only-weak-btn');
  if (vocabOnlyWeakBtn) {
    vocabOnlyWeakBtn.addEventListener('click', () => {
      vocabState.onlyWeak = !vocabState.onlyWeak;
      renderVocabFilterBars();
      nextVocabCard();
    });
  }
  function openVocabPrintExport(initialMode) {
    if (!printSheet) return;
    const all = getCombinedVocabList();
    if (!all.length) return;
    const today = new Date().toLocaleDateString('de-DE');

    let printMode =
      initialMode ||
      (vocabState.cat === 'u2' || vocabState.cat === 'school'
        ? 'u2_cards'
        : vocabState.cat === 'numbers'
          ? 'num_10_20'
          : 'all_table');

    function buildAllTableBody() {
      const groupOrder = ['Farben', 'Zahlen', 'Anglizismen', 'Federmäppchen', 'Schultasche', 'Eigene'];
      const groupMap = new Map();
      all.forEach((item) => {
        const label = item.categoryLabel || 'Sonstige';
        if (!groupMap.has(label)) groupMap.set(label, []);
        groupMap.get(label).push(item);
      });
      const orderedLabels = [
        ...groupOrder.filter((l) => groupMap.has(l)),
        ...[...groupMap.keys()].filter((l) => !groupOrder.includes(l))
      ];
      const renderHalfTable = (rows) => `
        <table class="print-vocab-table">
          <thead>
            <tr><th>Englisch</th><th>Deutsch</th><th class="print-vocab-chk">✓</th></tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `<tr>
                  <td class="print-vocab-en">${escapeHtmlQa(r.en)}</td>
                  <td class="print-vocab-de">${escapeHtmlQa(r.de)}</td>
                  <td class="print-vocab-chk">☐</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>`;
      return orderedLabels
        .map((label) => {
          const rows = groupMap.get(label) || [];
          const unitTag = rows[0] && rows[0].unit === 'u1' ? 'Unit 1 · ' : rows[0] && rows[0].unit === 'u2' ? 'Unit 2 · ' : '';
          const mid = Math.ceil(rows.length / 2);
          const leftRows = rows.slice(0, mid);
          const rightRows = rows.slice(mid);
          const bodyHtml =
            rightRows.length > 0
              ? `<div class="print-vocab-grid">${renderHalfTable(leftRows)}${renderHalfTable(rightRows)}</div>`
              : renderHalfTable(leftRows);
          return `
            <section class="print-vocab-section">
              <h2 class="print-vocab-heading">${escapeHtmlQa(unitTag + label)} (${rows.length})</h2>
              ${bodyHtml}
            </section>`;
        })
        .join('');
    }

    function buildUnit2CardsBody() {
      const u2Items = all.filter((item) => item.unit === 'u2');
      const groups = [
        { label: 'Federmäppchen', title: '✏️ In my pencil case (Federmäppchen)' },
        { label: 'Schultasche', title: '🎒 In my school bag (Schultasche)' }
      ];
      return groups
        .map((g) => {
          const rows = u2Items.filter((x) => x.categoryLabel === g.label);
          if (!rows.length) return '';
          return `
            <section class="print-vocab-section">
              <h2 class="print-vocab-heading">${g.title} (${rows.length})</h2>
              <div class="print-vocab-card-grid">
                ${rows
                  .map(
                    (r) => `
                    <div class="print-vocab-card">
                      <span class="print-vocab-card-chk" aria-hidden="true">☐</span>
                      <div class="print-vocab-card-img">${r.visualHtml || ''}</div>
                      <div class="print-vocab-card-en">${escapeHtmlQa(r.en)}</div>
                      <div class="print-vocab-card-de">${escapeHtmlQa(r.de)}</div>
                    </div>`
                  )
                  .join('')}
              </div>
            </section>`;
        })
        .join('');
    }

    function buildNumberVisualSvg(n) {
      // Kindgerechtes 20er-Feld (obere 10er-Reihe + untere Einer-Reihe) + klare Ziffer
      const dots = [];
      for (let i = 0; i < n; i += 1) {
        const row = i < 10 ? 0 : 1;
        const col = i % 10;
        const cx = 10 + col * 10 + (col >= 5 ? 3 : 0);
        const cy = 50 + row * 12;
        const fill = row === 0 ? '#b83b73' : '#0284c7';
        dots.push(`<circle cx="${cx}" cy="${cy}" r="3.6" fill="${fill}"/>`);
      }
      return `<svg viewBox="0 0 116 74" width="165" height="105" style="width:100%!important;height:auto!important;max-width:170px;" aria-hidden="true">
        <rect x="33" y="2" width="50" height="34" rx="10" fill="#fcebf3" stroke="#b83b73" stroke-width="2.2"/>
        <text x="58" y="27" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-size="22" font-weight="800" fill="#962c5b">${n}</text>
        <rect x="3" y="42" width="110" height="28" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>
        <line x1="58" y1="43" x2="58" y2="69" stroke="#cbd5e1" stroke-width="1.1" stroke-dasharray="2 2"/>
        ${dots.join('')}
      </svg>`;
    }

    function buildNumbers10to20CardsBody() {
      const deWords = {
        10: 'zehn', 11: 'elf', 12: 'zwölf', 13: 'dreizehn', 14: 'vierzehn',
        15: 'fünfzehn', 16: 'sechzehn', 17: 'siebzehn', 18: 'achtzehn',
        19: 'neunzehn', 20: 'zwanzig'
      };
      const numItems = all
        .filter((item) => item.category === 'numbers')
        .map((item) => ({ ...item, n: Number(item.de) }))
        .filter((item) => item.n >= 10 && item.n <= 20)
        .sort((a, b) => a.n - b.n);

      return `
        <section class="print-vocab-section">
          <h2 class="print-vocab-heading">🔢 Numbers 10–20 (Zahlen von zehn bis zwanzig)</h2>
          <div class="print-vocab-card-grid">
            ${numItems
              .map(
                (r) => `
                <div class="print-vocab-card">
                  <span class="print-vocab-card-chk" aria-hidden="true">☐</span>
                  <div class="print-vocab-card-img" style="width:100%;height:auto;">${buildNumberVisualSvg(r.n)}</div>
                  <div class="print-vocab-card-en">${escapeHtmlQa(r.en)}</div>
                  <div class="print-vocab-card-de">${r.n} · ${deWords[r.n] || r.n}</div>
                </div>`
              )
              .join('')}
          </div>
        </section>`;
    }

    function exitVocabPrint() {
      document.body.classList.remove('print-preview-mode');
    }

    function shareVocabPrintHtml() {
      const clone = printSheet.cloneNode(true);
      const bar = clone.querySelector('.print-preview-bar');
      if (bar) bar.remove();
      const cssHref = new URL('styles.css', window.location.href).href;
      const titleStr =
        printMode === 'u2_cards'
          ? `Englisch Unit 2 Bild-Vokabeln (${today})`
          : printMode === 'num_10_20'
            ? `Englisch Zahlen 10-20 Bild-Vokabeln (${today})`
            : `Englisch Vokabelliste EN-DE (${today})`;
      const fileName =
        printMode === 'u2_cards'
          ? `Englisch-Unit2-Bildvokabeln-${today.replace(/\./g, '-')}.html`
          : printMode === 'num_10_20'
            ? `Englisch-Zahlen-10-20-${today.replace(/\./g, '-')}.html`
            : `Englisch-Vokabelliste-${today.replace(/\./g, '-')}.html`;
      const docHtml = `<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titleStr}</title><link rel="stylesheet" href="${cssHref}"><style>body{background:#fff;margin:0;padding:12px;}.print-sheet{display:block!important;}</style></head><body><div class="print-sheet">${clone.innerHTML}</div></body></html>`;
      try {
        const file = new File([docHtml], fileName, { type: 'text/html' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ title: titleStr, files: [file] }).catch(() => {});
          return;
        }
      } catch (_) {}
      const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
      }, 1500);
    }

    function renderPrintSheet() {
      const isU2 = printMode === 'u2_cards';
      const isNum = printMode === 'num_10_20';
      const u2Count = all.filter((x) => x.unit === 'u2').length;
      const isIosStandalone = Boolean(window.navigator && window.navigator.standalone);
      const previewHint = isIosStandalone
        ? 'Hinweis (iPhone Home-Bildschirm): Tippe auf „Teilen / Speichern“ → Drucken oder „In Dateien sichern“.'
        : isU2
          ? 'Kindgerechte A4-Bildkarten für Unit 2 (School things): Bild + Englisch → Deutsch mit Abhak-Kästchen.'
          : isNum
            ? 'Kindgerechte A4-Zahlenkarten für 10–20: Ziffer + 20er-Punktebild + Englisch → Deutsch (passt auf 1 A4-Seite).'
            : 'A4-Druckansicht: Alle englischen Vokabeln (EN → DE) nach Kategorien gruppiert – mit Abhak-Kästchen.';

      const headerTitle = isU2
        ? 'Englisch Klasse 3 — Unit 2: Bild-Vokabeln (EN → DE)'
        : isNum
          ? 'Englisch Klasse 3 — Zahlen 10–20 (EN → DE)'
          : 'Englisch Klasse 3 — Vokabelliste (EN → DE)';
      const headerSub = isU2
        ? `Flex & Flory 3 · School things · ${u2Count} Bild-Vokabeln`
        : isNum
          ? 'Flex & Flory 3 · Numbers 10–20 · 11 Bildkarten'
          : `Flex & Flory 3 · ${all.length} Vokabeln`;
      const bodyHtml = isU2
        ? buildUnit2CardsBody()
        : isNum
          ? buildNumbers10to20CardsBody()
          : buildAllTableBody();

      printSheet.innerHTML = `
        <div class="print-preview-bar" role="region" aria-label="Druckansicht Vokabelliste">
          <div class="print-preview-actions">
            <button type="button" id="print-vocab-back-btn" class="btn btn-quiet">← Zurück</button>
            <button type="button" id="print-vocab-now-btn" class="btn btn-primary">🖨️ Drucken / PDF</button>
            <button type="button" id="print-vocab-share-btn" class="btn btn-secondary">📤 Teilen / Speichern</button>
          </div>
          <div class="print-vocab-mode-switch" role="radiogroup" aria-label="Druckvorlage wählen">
            <button type="button" class="subfilter-btn${printMode === 'all_table' ? ' is-active' : ''}" data-vprint-mode="all_table">Alle Vokabeln (${all.length})</button>
            <button type="button" class="subfilter-btn${isU2 ? ' is-active' : ''}" data-vprint-mode="u2_cards">🖼️ Unit 2 Bild-Vokabeln (${u2Count})</button>
            <button type="button" class="subfilter-btn${isNum ? ' is-active' : ''}" data-vprint-mode="num_10_20">🔢 Zahlen 10–20 (11)</button>
          </div>
          <div class="print-preview-hint">${previewHint}</div>
        </div>
        <div class="print-page">
          <div class="print-header">
            <div>
              <h1>${headerTitle}</h1>
              <div class="print-subtitle">${headerSub} · Stand: ${today}</div>
            </div>
            <div class="print-meta">
              <div>Name: _______________________</div>
              <div>Datum: ${today}</div>
            </div>
          </div>
          ${bodyHtml}
        </div>
      `;

      const backBtn = document.getElementById('print-vocab-back-btn');
      const nowBtn = document.getElementById('print-vocab-now-btn');
      const shareBtn = document.getElementById('print-vocab-share-btn');
      if (backBtn) backBtn.addEventListener('click', exitVocabPrint);
      if (nowBtn) nowBtn.addEventListener('click', () => window.print());
      if (shareBtn) shareBtn.addEventListener('click', shareVocabPrintHtml);
      printSheet.querySelectorAll('[data-vprint-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.vprintMode;
          if (next && next !== printMode) {
            printMode = next;
            renderPrintSheet();
          }
        });
      });
    }

    renderPrintSheet();
    document.body.classList.add('print-preview-mode');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const vocabPrintBtn = document.getElementById('vocab-print-btn');
  if (vocabPrintBtn) {
    vocabPrintBtn.addEventListener('click', () => openVocabPrintExport());
  }

  const vocabNextBtn = document.getElementById('vocab-next-btn');
  if (vocabNextBtn) vocabNextBtn.addEventListener('click', nextVocabCard);

  const vocabViewEl = document.getElementById('view-vocab');
  if (vocabViewEl) {
    vocabViewEl.addEventListener('click', (e) => {
      const mBtn = e.target.closest('[data-vmode]');
      if (mBtn) {
        vocabState.mode = mBtn.dataset.vmode;
        renderVocabFilterBars();
        nextVocabCard();
        return;
      }
      const dBtn = e.target.closest('[data-vdir]');
      if (dBtn) {
        vocabState.dir = dBtn.dataset.vdir;
        renderVocabFilterBars();
        nextVocabCard();
        return;
      }
      const cBtn = e.target.closest('[data-vcat]');
      if (cBtn) {
        vocabState.cat = cBtn.dataset.vcat;
        renderVocabFilterBars();
        nextVocabCard();
        return;
      }
      if (e.target.closest('#vocab-flip-btn')) {
        vocabState.revealed = true;
        renderVocabCard();
        broadcastLiveVocab('reveal', '');
        return;
      }
      const flBtn = e.target.closest('[data-vflash]');
      if (flBtn && vocabState.currentItem) {
        const ok = flBtn.dataset.vflash === 'know';
        playTone(ok);
        updateVocabBox(vocabState.currentItem.id, ok);
        nextVocabCard();
        return;
      }
      const chBtn = e.target.closest('[data-vchoice]');
      if (chBtn && !vocabState.answered && vocabState.currentItem) {
        const item = vocabState.currentItem;
        const targetText = vocabState.currentDir === 'de_en' ? item.en : item.de;
        const picked = chBtn.dataset.vchoice;
        vocabState.lastPicked = picked;
        const isCorrect = picked === targetText;
        vocabViewEl.querySelectorAll('[data-vchoice]').forEach((b) => {
          b.disabled = true;
          if (b.dataset.vchoice === targetText) b.classList.add('is-correct');
          else if (b === chBtn && !isCorrect) b.classList.add('is-wrong');
        });
        finishVocabQuizAnswer(isCorrect, targetText, item, picked);
        return;
      }
      if (e.target.closest('#vocab-write-check-btn')) {
        checkVocabWrite();
      }
    });
    vocabViewEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.id === 'vocab-write-input') {
        e.preventDefault();
        checkVocabWrite();
      }
    });
  }

  const parentVocabAddBtn = document.getElementById('parent-vocab-add-btn');
  const parentVocabEn = document.getElementById('parent-vocab-en');
  const parentVocabDe = document.getElementById('parent-vocab-de');
  const parentVocabList = document.getElementById('parent-vocab-list');

  function addParentCustomVocab() {
    if (!parentVocabEn || !parentVocabDe) return;
    const enVal = parentVocabEn.value.trim();
    const deVal = parentVocabDe.value.trim();
    if (!enVal || !deVal) return;
    const list = loadCustomVocab();
    list.unshift({ id: `cust_${Date.now()}`, en: enVal, de: deVal });
    saveCustomVocab(list);
    parentVocabEn.value = '';
    parentVocabDe.value = '';
    renderParentCustomVocab();
    renderHome();
  }

  if (parentVocabAddBtn) parentVocabAddBtn.addEventListener('click', addParentCustomVocab);
  if (parentVocabDe) {
    parentVocabDe.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addParentCustomVocab();
      }
    });
  }
  if (parentVocabList) {
    parentVocabList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-cvocab]');
      if (!del) return;
      const idx = Number(del.dataset.delCvocab);
      const list = loadCustomVocab();
      if (idx >= 0 && idx < list.length) {
        list.splice(idx, 1);
        saveCustomVocab(list);
        renderParentCustomVocab();
        renderHome();
      }
    });
  }

  /* ---------- Start ---------- */
  initCarMode();
  renderHome();

  const liveParam = new URLSearchParams(window.location.search).get('live');
  if (liveParam && window.MatheSync) {
    startLiveViewer(liveParam);
  } else {
    showView('home');
    try {
      if (localStorage.getItem(LIVE_ACTIVE_KEY) === '1') {
        startLiveHost();
      }
    } catch (_) {}
  }
})();
