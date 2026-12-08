/* ==========================================================================
   Lern-Trainer Klasse 3 — Multi-Fach- & Lernpaket-Hub (Mathe · Deutsch · Englisch)
   Verbindet die einzelnen Fachmodule (window.TeachSubjects) sowie optionale
   Zusatz-Lernpakete (window.TeachUnits) zu einer einheitlichen Schnittstelle
   (window.MatheData / window.TeachHub).
   ========================================================================== */

(function (global) {
  'use strict';

  const SUBJECT_ORDER = ['mathe', 'deutsch', 'englisch'];
  let activeSubjectId = 'mathe';
  const activeUnitBySubject = {};
  let difficulty = 'normal';

  function getSubjects() {
    const reg = global.TeachSubjects || {};
    return SUBJECT_ORDER.map((id) => reg[id]).filter(Boolean);
  }

  function getSubject(id) {
    const reg = global.TeachSubjects || {};
    return reg[id] || reg.mathe || getSubjects()[0];
  }

  function getActiveSubject() {
    return getSubject(activeSubjectId);
  }

  function setActiveSubject(id) {
    const reg = global.TeachSubjects || {};
    if (reg[id]) {
      activeSubjectId = id;
    }
  }

  function getUnits(subjectId) {
    const subj = getSubject(subjectId || activeSubjectId);
    if (!subj) return [];
    const baseUnits =
      Array.isArray(subj.UNITS) && subj.UNITS.length > 0
        ? subj.UNITS.map((u) => Object.assign({ subjectId: subj.id }, u))
        : [
            {
              id: `${subj.id}_a1`,
              subjectId: subj.id,
              title: `${subj.name} – Paket 1`,
              shortTitle: 'Paket 1',
              subtitle: subj.subtitle || `${subj.name} · Klasse 3`,
              storageBucket: subj.id,
              TOPICS: subj.TOPICS || []
            }
          ];

    const extra = Array.isArray(global.TeachUnits)
      ? global.TeachUnits.filter((u) => u && u.subjectId === subj.id)
      : [];

    const seen = new Set(baseUnits.map((u) => u.id));
    extra.forEach((u) => {
      if (!seen.has(u.id)) {
        seen.add(u.id);
        baseUnits.push(u);
      }
    });
    return baseUnits;
  }

  function getActiveUnit(subjectId) {
    const sid = subjectId || activeSubjectId;
    const units = getUnits(sid);
    if (units.length === 0) return null;
    const chosenId = activeUnitBySubject[sid];
    return units.find((u) => u.id === chosenId) || units[0];
  }

  function setActiveUnit(subjectId, unitId) {
    const sid = subjectId || activeSubjectId;
    const units = getUnits(sid);
    if (units.some((u) => u.id === unitId)) {
      activeUnitBySubject[sid] = unitId;
      return true;
    }
    return false;
  }

  function getAllUnits() {
    return getSubjects().reduce((acc, s) => acc.concat(getUnits(s.id)), []);
  }

  function getUnitByTopicId(topicId) {
    const units = getAllUnits();
    for (let i = 0; i < units.length; i++) {
      if (Array.isArray(units[i].TOPICS) && units[i].TOPICS.some((t) => t.id === topicId)) {
        return units[i];
      }
    }
    return getActiveUnit();
  }

  function getSubjectByTopicId(topicId) {
    const unit = getUnitByTopicId(topicId);
    if (unit && unit.subjectId) return getSubject(unit.subjectId);
    return getActiveSubject();
  }

  function getModuleForUnit(unit) {
    if (unit && typeof unit.generateSession === 'function') return unit;
    return getSubject(unit && unit.subjectId);
  }

  function getModuleForTopicId(topicId) {
    return getModuleForUnit(getUnitByTopicId(topicId));
  }

  function getAllTopics() {
    return getAllUnits().reduce((acc, u) => acc.concat(u.TOPICS || []), []);
  }

  function setDifficulty(level) {
    if (level === 'easy' || level === 'normal' || level === 'hard') {
      difficulty = level;
      getSubjects().forEach((s) => {
        if (s.setDifficulty) s.setDifficulty(level);
      });
      if (Array.isArray(global.TeachUnits)) {
        global.TeachUnits.forEach((u) => {
          if (u && u.setDifficulty) u.setDifficulty(level);
        });
      }
    }
  }

  function getDifficulty() {
    return difficulty;
  }

  function diagnoseError(q, input) {
    const mod = getModuleForTopicId(q && q.topicId);
    return mod && mod.diagnoseError ? mod.diagnoseError(q, input) : '';
  }

  function buildStep2Html(q) {
    const mod = getModuleForTopicId(q && q.topicId);
    return mod && mod.buildStep2Html ? mod.buildStep2Html(q) : '';
  }

  function questionSignature(q) {
    const mod = getModuleForTopicId(q && q.topicId);
    return mod && mod.questionSignature ? mod.questionSignature(q) : JSON.stringify(q);
  }

  function generateSimilarQuestion(orig, excludeSet) {
    const mod = getModuleForTopicId(orig && orig.topicId);
    return mod.generateSimilarQuestion(orig, excludeSet);
  }

  function generateSession(modeId, reviewItems, excludeSet, options) {
    if (modeId === 'wiederholung' && Array.isArray(reviewItems) && reviewItems.length > 0) {
      const blocked = new Set(excludeSet || []);
      return reviewItems.slice(0, 8).map((item) => {
        const mod = getModuleForTopicId(item.topicId);
        const q = mod.generateSimilarQuestion({ topicId: item.topicId, tag: item.tag, expected: null }, blocked);
        blocked.add(questionSignature(q));
        q.reviewKey = item.key;
        return q;
      });
    }
    if (modeId === 'probearbeit') {
      const unit = getActiveUnit();
      const mod = getModuleForUnit(unit);
      // Wenn das Modul genau dieses Lernpaket bedient, direkt delegieren;
      // falls ein Modul mehrere Units enthält, nur die Topics der aktiven Unit mischen.
      if (unit && Array.isArray(unit.TOPICS) && Array.isArray(mod.TOPICS) && unit.TOPICS.length !== mod.TOPICS.length) {
        const blocked = new Set(excludeSet || []);
        const list = [];
        unit.TOPICS.forEach((t) => {
          const qs = mod.generateSession(t.id, null, blocked);
          const pair = qs.slice(0, 2);
          pair.forEach((q) => {
            blocked.add(questionSignature(q));
            list.push(q);
          });
        });
        return list;
      }
      return mod.generateSession('probearbeit', reviewItems, excludeSet);
    }
    const mod = getModuleForTopicId(modeId);
    return mod.generateSession(modeId, reviewItems, excludeSet, options);
  }

  const facade = {
    get TOPICS() {
      const unit = getActiveUnit();
      return (unit && unit.TOPICS) || getActiveSubject().TOPICS || [];
    },
    get SUBJECTS() {
      return getSubjects();
    },
    getActiveSubject,
    setActiveSubject,
    getSubject,
    getSubjectByTopicId,
    getUnits,
    getAllUnits,
    getActiveUnit,
    setActiveUnit,
    getUnitByTopicId,
    getAllTopics,
    setDifficulty,
    getDifficulty,
    questionSignature,
    diagnoseError,
    buildStep2Html,
    generateSimilarQuestion,
    generateSession
  };

  global.TeachHub = facade;
  global.MatheData = facade;
})(window);
