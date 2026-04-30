/**
 * questSystem.js - UBLiVE Quest System (both floors)
 * Supports both section exploration and quest line progression
 */

import { getCurrentUser, loadQuestProgress, saveQuestProgress } from './firebaseConfig.js';
import { updateQuestUI, displayActiveQuest } from './ui.js';

const ALL_SECTIONS = [
  // Ground floor
  'lobby','gen_references','periodicals','reading_area',
  'internet_room','study_area','undergrad_theses','graduate_collection',
  'heritage_center','technical_room','audio_visual','staff_office',
  'discussion_room_1',
  // Second floor
  'gen_circulation','filipiniana','new_acquisition','museum',
  'faculty_reading','discussion_room','storage',
];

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
      completed: false
    }
  ],
};

let db2Cache = null;

async function loadDB2Quests() {
  if (db2Cache) return db2Cache;
  try {
    const res = await fetch('./data/quests.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`DB2 quests.json HTTP ${res.status}`);
    const json = await res.json();
    db2Cache = json;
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
    this._questLineIndex = 0;
    this._allQuests = [];
    this._loadDB2();
    updateQuestUI(this._state);
    this._syncFromCloud();
  }

  async _loadDB2() {
    const db2 = await loadDB2Quests();
    this._db2 = db2 || DEFAULT_DB2;
    this._allQuests = this._db2.quests || [];
    this._activeQuestId = this._db2.activeQuestId || DEFAULT_DB2.activeQuestId;
    
    // Find and display the current active quest
    const activeQuest = this.getActiveQuest();
    if (activeQuest && activeQuest.type !== 'main_quest_intro') {
      displayActiveQuest(activeQuest);
    }
  }

  /**
   * Get the currently active quest
   */
  getActiveQuest() {
    const quests = this._db2?.quests || [];
    return quests.find(q => q.id === this._activeQuestId) || quests[0] || null;
  }

  /**
   * Get all quests in the quest line
   */
  getAllQuests() {
    return this._allQuests || [];
  }

  /**
   * Get quest by ID
   */
  getQuestById(questId) {
    return this._allQuests.find(q => q.id === questId);
  }

  /**
   * Mark current quest as completed and advance to next
   */
  completeCurrentQuest(xpEarned = 0) {
    const activeQuest = this.getActiveQuest();
    if (!activeQuest) return;

    activeQuest.completed = true;
    this._state.completedQuests.push(activeQuest.id);
    this._state.totalXP += xpEarned || activeQuest.xpReward || 0;
    this._state.lastUpdated = Date.now();

    // Find next incomplete quest
    const nextQuest = this._allQuests.find(q => !q.completed && q.questNumber > activeQuest.questNumber);
    if (nextQuest) {
      this._activeQuestId = nextQuest.id;
      displayActiveQuest(nextQuest);
      this._showQuestNotification(`Quest Complete! Moving to: ${nextQuest.title}`, xpEarned);
    } else {
      this._showQuestNotification(`All Quests Complete! You've earned ${this._state.totalXP} XP!`, xpEarned);
    }

    this._save();
    this._syncToCloud();
  }

  /**
   * Set a specific quest as active
   */
  setActiveQuest(questId) {
    const quest = this.getQuestById(questId);
    if (!quest) return false;

    this._activeQuestId = questId;
    if (displayActiveQuest) {
      displayActiveQuest(quest);
    }
    this._state.lastUpdated = Date.now();
    this._save();
    return true;
  }

  /**
   * Mark section as visited (for backward compatibility with exploration)
   */
  markSectionVisited(id) {
    if (this._state.visitedSections.includes(id)) return;

    this._state.visitedSections.push(id);
    this._state.lastUpdated = Date.now();
    this._save();
    updateQuestUI(this._state);
    this._syncToCloud();
  }

  /**
   * Get player progress data
   */
  getProgress() {
    const visitedCount = this._state.visitedSections.length;
    const allDone = this._allQuests.length > 0 && this._allQuests.every(q => q.completed);
    return {
      totalXP:             this._state.totalXP,
      completedQuestCount: this._state.completedQuests.length,
      totalQuestCount:     this._allQuests.length,
      questsCompleted:     this._state.completedQuests,
      visitedSections:     visitedCount,
      visited:             visitedCount,
      totalSections:       19,
      currentQuestId:      this._activeQuestId,
      completed:           allDone,
    };
  }

  /**
   * Check if section was visited
   */
  isSectionVisited(id) {
    return this._state.visitedSections.includes(id);
  }

  /**
   * Reset all progress
   */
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
      return raw ? JSON.parse(raw) : this._fresh();
    } catch (_) {
      return this._fresh();
    }
  }

  _showQuestNotification(message, xp = 0) {
    try {
      import('./ui.js').then(({ showFeedback }) => {
        const fullMsg = xp > 0 ? `${message} +${xp} XP` : message;
        showFeedback(fullMsg, 'success', 4000);
      });
    } catch (e) {}
  }

  async _syncFromCloud() {
    try {
      const user = getCurrentUser();
      if (!user) return;

      const remoteState = await loadQuestProgress(user.uid);
      if (!remoteState) return;

      this._state = {
        ...this._state,
        ...remoteState,
        lastUpdated: Date.now(),
      };

      this._save();
      updateQuestUI(this._state);
    } catch (error) {
      console.warn('Firebase loadQuestProgress failed:', error);
    }
  }

  async _syncToCloud() {
    try {
      const user = getCurrentUser();
      if (!user) return;
      await saveQuestProgress(user.uid, this._state);
    } catch (error) {
      console.warn('Firebase saveQuestProgress failed:', error);
    }
  }
}
