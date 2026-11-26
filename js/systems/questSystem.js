/**
 * questSystem.js — UBLiVE Quest System (both floors)
 * Supports section exploration, sequential quest line progression,
 * XP rewards, badges, and cloud persistence.
 */

import { getCurrentUser, loadQuestProgress, saveQuestProgress } from '../firebaseConfig.js?v=12.08';
import { updateQuestUI } from '../ui.js?v=12.69';

const ALL_SECTIONS = [
  // Ground floor (14)
  'lobby', 'gen_references', 'periodicals', 'reading_area',
  'internet_room', 'study_area', 'undergrad_theses', 'graduate_collection',
  'heritage_center', 'technical_room', 'audio_visual', 'staff_office',
  'discussion_room_1', 'outdoor_study_area',
  // Second floor (7)
  'gen_circulation', 'filipiniana', 'new_acquisition', 'museum',
  'faculty_reading', 'discussion_room', 'storage',
];

// Sections that require completing their resident NPC's (!) -> (✓) mission before unlocking toward 100%.
// (2F University Museum intentionally remains doorway-discoverable so 100% can unlock its secret doors!)
export const MISSION_GATED_SECTIONS = {
  lobby:               { missionId: 'npc_mission_circulation_borrow', npcName: 'Mrs. Paulita A. Javier (Borrow a Book)' },
  staff_office:        { missionId: 'npc_mission_office',    npcName: 'Engr. Mateo Salazar' },
  discussion_room_1:   { missionId: 'npc_mission_dr1',       npcName: 'Carlo Villanueva' },
  internet_room:       { missionId: 'npc_mission_internet',  npcName: 'Marco Bautista' },
  reading_area:        { missionId: 'npc_mission_reading',   npcName: 'Alyssa De Guzman' },
  gen_references:      { missionId: 'npc_mission_reference', npcName: 'Rafael Soriano' },
  undergrad_theses:    { missionId: 'npc_mission_theses',    npcName: 'Bianca Ramos' },
  graduate_collection: { missionId: 'npc_mission_graduate',  npcName: 'Prof. Enrique Mercado' },
  heritage_center:     { missionId: 'npc_mission_heritage',  npcName: 'Clara Magbanua' },
  outdoor_study_area:  { missionId: 'npc_mission_outdoor',   npcName: 'Jessa Alvarez' },
  gen_circulation:     { missionId: 'npc_mission_2f_dewey',  npcName: 'Ms. Camille Navarro' },
  filipiniana:         { missionId: 'npc_mission_2f_wing',   npcName: 'Gabriel Cruz' },
  discussion_room:     { missionId: 'npc_mission_dr3',       npcName: 'Bianca Soriano' },
};

const DEFAULT_DB2 = {
  version: 1,
  activeQuestId: 'welcome_library_explorer',
  quests: [
    {
      id: 'welcome_library_explorer',
      questNumber: 0,
      title: 'Welcome to the Virtual Library Explorer',
      description: 'Your mission is to become a certified Library Explorer by learning how the University of Batangas Library works.',
      type: 'main_quest_intro',
      xpReward: 0,
      completed: false,
    },
  ],
};

let db2Cache = null;

async function loadDB2Quests() {
  if (db2Cache) return db2Cache;
  try {
    const res = await fetch('./data/quests.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`DB2 quests.json HTTP ${res.status}`);
    db2Cache = await res.json();
    return db2Cache;
  } catch (err) {
    console.warn('DB2 quest data load failed, using defaults:', err);
    db2Cache = DEFAULT_DB2;
    return db2Cache;
  }
}

export class QuestSystem {
  constructor() {
    this._state = this._load();
    this._db2 = DEFAULT_DB2;
    this._activeQuestId = DEFAULT_DB2.activeQuestId;
    this._allQuests = [];
    this._missionDoneCheck = null;
    this._loadDB2();
    updateQuestUI(this._state);
    this._syncFromCloud();
  }

  /**
   * Enforce mission-gated section unlocks against completed NPC missions:
   * - Removes any mission-gated section whose NPC mission is NOT yet finished
   * - Automatically credits any mission-gated section whose NPC mission IS finished (✓)
   */
  reconcileMissionGates(isMissionDoneFn) {
    if (typeof isMissionDoneFn !== 'function') return;
    this._missionDoneCheck = isMissionDoneFn;
    const rawVisited = Array.isArray(this._state.visitedSections) ? this._state.visitedSections : [];
    const filtered = rawVisited.filter((id) => {
      if (!ALL_SECTIONS.includes(id)) return false;
      const gate = MISSION_GATED_SECTIONS[id];
      return !gate || Boolean(isMissionDoneFn(gate.missionId));
    });
    const nextVisited = new Set(filtered);
    for (const [secId, gate] of Object.entries(MISSION_GATED_SECTIONS)) {
      if (isMissionDoneFn(gate.missionId)) {
        nextVisited.add(secId);
      }
    }
    this._state.visitedSections = [...nextVisited];
    this._state.completed = this._state.visitedSections.length >= ALL_SECTIONS.length;
    this._save();
    updateQuestUI(this._state);
  }

  async _loadDB2() {
    const db2 = await loadDB2Quests();
    this._db2 = db2 || DEFAULT_DB2;
    this._allQuests = this._db2.quests || [];
    this._activeQuestId = this._db2.activeQuestId || DEFAULT_DB2.activeQuestId;

    // Apply saved completions
    if (this._state.completedQuests?.length) {
      this._allQuests.forEach(q => {
        if (this._state.completedQuests.includes(q.id)) {
          q.completed = true;
        }
      });
      // Find first incomplete quest
      const firstIncomplete = this._allQuests.find(q => !q.completed);
      if (firstIncomplete) {
        this._activeQuestId = firstIncomplete.id;
      }
    }

    // Keep top-left HUD dedicated to overall game completion percentage (0%–100%).
    updateQuestUI(this._state);
  }

  getActiveQuest() {
    const quests = this._allQuests;
    return quests.find(q => q.id === this._activeQuestId) || quests[0] || null;
  }

  getAllQuests() {
    return this._allQuests || [];
  }

  getQuestById(questId) {
    return this._allQuests.find(q => q.id === questId);
  }

  completeCurrentQuest(xpEarned = 0) {
    const activeQuest = this.getActiveQuest();
    if (!activeQuest) return;

    if (!Array.isArray(this._state.completedQuests)) {
      this._state.completedQuests = [];
    }
    activeQuest.completed = true;
    if (!this._state.completedQuests.includes(activeQuest.id)) {
      this._state.completedQuests.push(activeQuest.id);
    }

    const xp = xpEarned || activeQuest.xpReward || 0;
    this._state.totalXP = (this._state.totalXP || 0) + xp;
    this._state.lastUpdated = Date.now();

    // Advance to next incomplete quest
    const nextQuest = this._allQuests.find(q => !q.completed && q.questNumber > activeQuest.questNumber);
    if (nextQuest) {
      this._activeQuestId = nextQuest.id;
      this._showQuestNotification(`Quest Completed! Moving to: ${nextQuest.title}`);
    } else {
      this._showQuestNotification('All Quests Complete! You are a certified UB Library Explorer!');
    }

    this._save();
    this._syncToCloud();
    updateQuestUI(this._state);
  }

  setActiveQuest(questId) {
    const quest = this.getQuestById(questId);
    if (!quest) return false;

    this._activeQuestId = questId;
    this._state.lastUpdated = Date.now();
    this._save();
    return true;
  }

  markSectionVisited(id) {
    if (!id || !ALL_SECTIONS.includes(id)) return false;
    if (!Array.isArray(this._state.visitedSections)) {
      this._state.visitedSections = [];
    }
    if (!this._state.visitedSections.includes(id)) {
      this._state.visitedSections.push(id);
      this._state.lastUpdated = Date.now();
      this._save();
      updateQuestUI(this._state);
      this._checkCompletion();
      this._syncToCloud();
      return true;
    }
    return false;
  }

  _checkCompletion() {
    const rawVisited = Array.isArray(this._state.visitedSections) ? this._state.visitedSections : [];
    const visitedSections = [...new Set(rawVisited.filter(id => ALL_SECTIONS.includes(id)))];
    if (visitedSections.length >= ALL_SECTIONS.length && !this._state.completed) {
      this._state.completed = true;
      this._save();
      setTimeout(() => {
        import('../ui.js?v=12.69').then(({ showFeedback }) =>
          showFeedback('🏆 100% Complete! Walk through the 2F University Museum doors for your Grand Finale!', 'success', 6500));
      }, 900);
    }
  }

  getProgress() {
    const rawVisited   = Array.isArray(this._state.visitedSections) ? this._state.visitedSections : [];
    const visitedArr   = rawVisited.filter(id => ALL_SECTIONS.includes(id));
    const completedArr = Array.isArray(this._state.completedQuests) ? this._state.completedQuests : [];
    const visitedCount = visitedArr.length;
    const allDone = this._allQuests.length > 0 && this._allQuests.every(q => q.completed);
    return {
      totalXP:             this._state.totalXP || 0,
      completedQuestCount: completedArr.length,
      totalQuestCount:     this._allQuests.length || 10,
      questsCompleted:     completedArr,
      visitedSections:     visitedCount,
      visited:             visitedCount,
      totalSections:       ALL_SECTIONS.length,
      sections:            ALL_SECTIONS.map(id => ({ id, visited: visitedArr.includes(id) })),
      currentQuestId:      this._activeQuestId,
      completed:           Boolean(allDone || this._state.completed),
    };
  }

  isSectionVisited(id) {
    return Array.isArray(this._state.visitedSections) && this._state.visitedSections.includes(id);
  }

  awardXP(amount, reason = '') {
    this._state.totalXP = (this._state.totalXP || 0) + amount;
    this._state.lastUpdated = Date.now();
    this._save();
    this._syncToCloud();
    updateQuestUI(this._state);
    if (reason) {
      import('../ui.js?v=12.67').then(({ showFeedback }) =>
        showFeedback(`✅ ${reason}`, 'success', 3200));
    }
  }

  reset() {
    this._state = this._fresh();
    this._activeQuestId = DEFAULT_DB2.activeQuestId;
    this._allQuests.forEach(q => q.completed = false);
    this._save();
    updateQuestUI(this._state);
    this._syncToCloud();
  }

  _fresh() {
    return {
      visitedSections: [],
      completedQuests: [],
      totalXP: 0,
      completed: false,
      startedAt: Date.now(),
      lastUpdated: Date.now(),
    };
  }

  _save() {
    try {
      localStorage.setItem('ublive_quest', JSON.stringify(this._state));
    } catch (_) {}
  }

  _load() {
    try {
      const raw = localStorage.getItem('ublive_quest');
      if (!raw) return this._fresh();
      const parsed = JSON.parse(raw) || {};
      const cleanVisited = Array.isArray(parsed.visitedSections)
        ? [...new Set(parsed.visitedSections.filter(id => ALL_SECTIONS.includes(id)))]
        : [];
      return {
        ...this._fresh(),
        ...parsed,
        visitedSections: cleanVisited,
        completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
      };
    } catch (_) {
      return this._fresh();
    }
  }

  _showQuestNotification(message) {
    import('../ui.js?v=12.67').then(({ showFeedback }) => {
      showFeedback(message, 'success', 4500);
    }).catch(() => {});
  }

  async _syncFromCloud() {
    try {
      const user = getCurrentUser();
      if (!user) return;
      const remoteState = await loadQuestProgress(user.uid);
      if (!remoteState) return;

      const rawRemote = Array.isArray(remoteState.visitedSections) ? remoteState.visitedSections : [];
      const rawLocal  = Array.isArray(this._state.visitedSections) ? this._state.visitedSections : [];
      let mergedVisited = [...new Set([...rawLocal, ...rawRemote].filter(id => ALL_SECTIONS.includes(id)))];
      if (typeof this._missionDoneCheck === 'function') {
        mergedVisited = mergedVisited.filter((id) => {
          const gate = MISSION_GATED_SECTIONS[id];
          return !gate || Boolean(this._missionDoneCheck(gate.missionId));
        });
        for (const [secId, gate] of Object.entries(MISSION_GATED_SECTIONS)) {
          if (this._missionDoneCheck(gate.missionId) && !mergedVisited.includes(secId)) {
            mergedVisited.push(secId);
          }
        }
      }

      this._state = {
        ...this._fresh(),
        ...this._state,
        ...remoteState,
        visitedSections: mergedVisited,
        completed: mergedVisited.length >= ALL_SECTIONS.length,
        completedQuests: Array.isArray(remoteState.completedQuests)
          ? remoteState.completedQuests
          : (Array.isArray(this._state.completedQuests) ? this._state.completedQuests : []),
        lastUpdated: Date.now(),
      };
      this._save();
      updateQuestUI(this._state);
    } catch (err) {
      console.warn('Firebase loadQuestProgress sync failed:', err);
    }
  }

  async _syncToCloud() {
    try {
      const user = getCurrentUser();
      if (!user) return;
      await saveQuestProgress(user.uid, this._state);
    } catch (err) {
      console.warn('Firebase saveQuestProgress sync failed:', err);
    }
  }
}
