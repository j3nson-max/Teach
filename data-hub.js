/* ==========================================================================
   Lern-Trainer Klasse 3 — Multi-Fach-Hub (Mathe · Deutsch · Englisch)
   Verbindet die einzelnen Fachmodule (window.TeachSubjects) zu einer
   einheitlichen Schnittstelle (window.MatheData / window.TeachHub).
   ========================================================================== */

(function (global) {
  'use strict';

  const SUBJECT_ORDER = ['mathe', 'deutsch', 'englisch'];
  let activeSubjectId = 'mathe';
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

  function getSubjectByTopicId(topicId) {
    const list = getSubjects();
    for (let i = 0; i < list.length; i++) {
      if (list[i].TOPICS.some((t) => t.id === topicId)) return list[i];
    }
    return getActiveSubject();
  }

  function getAllTopics() {
    return getSubjects().reduce((acc, s) => acc.concat(s.TOPICS), []);
  }

  function setDifficulty(level) {
    if (level === 'easy' || level === 'normal' || level === 'hard') {
      difficulty = level;
      getSubjects().forEach((s) => {
        if (s.setDifficulty) s.setDifficulty(level);
      });
    }
  }

  function getDifficulty() {
    return difficulty;
  }

  function diagnoseError(q, input) {
    const subj = getSubjectByTopicId(q && q.topicId);
    return subj && subj.diagnoseError ? subj.diagnoseError(q, input) : '';
  }

  function buildStep2Html(q) {
    const subj = getSubjectByTopicId(q && q.topicId);
    return subj && subj.buildStep2Html ? subj.buildStep2Html(q) : '';
  }

  function questionSignature(q) {
    const subj = getSubjectByTopicId(q && q.topicId);
    return subj && subj.questionSignature ? subj.questionSignature(q) : JSON.stringify(q);
  }

  function generateSimilarQuestion(orig, excludeSet) {
    const subj = getSubjectByTopicId(orig && orig.topicId);
    return subj.generateSimilarQuestion(orig, excludeSet);
  }

  function generateSession(modeId, reviewItems, excludeSet) {
    if (modeId === 'wiederholung' && Array.isArray(reviewItems) && reviewItems.length > 0) {
      const blocked = new Set(excludeSet || []);
      return reviewItems.slice(0, 8).map((item) => {
        const subj = getSubjectByTopicId(item.topicId);
        const q = subj.generateSimilarQuestion({ topicId: item.topicId, tag: item.tag, expected: null }, blocked);
        blocked.add(questionSignature(q));
        q.reviewKey = item.key;
        return q;
      });
    }
    const subj = modeId === 'probearbeit' ? getActiveSubject() : getSubjectByTopicId(modeId);
    return subj.generateSession(modeId, reviewItems, excludeSet);
  }

  const facade = {
    get TOPICS() {
      return getActiveSubject().TOPICS;
    },
    get SUBJECTS() {
      return getSubjects();
    },
    getActiveSubject,
    setActiveSubject,
    getSubject,
    getSubjectByTopicId,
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
