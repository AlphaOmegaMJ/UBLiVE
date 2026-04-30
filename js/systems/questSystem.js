/**
 * questSystem.js — UBLiVE Quest System (both floors)
 */

import { updateQuestUI } from '../ui.js';

const ALL_SECTIONS = [
  // Ground floor
  'lobby', 'gen_references', 'periodicals', 'reading_area',
  'internet_room', 'study_area', 'undergrad_theses', 'graduate_collection',
  'heritage_center', 'technical_room', 'audio_visual', 'staff_office',
  'discussion_room_1',
  // Second floor
  'gen_circulation', 'filipiniana', 'new_acquisition', 'museum',
  'faculty_reading', 'discussion_room', 'storage',
];

export class QuestSystem {
  constructor() {
    this._state = this._load();
    updateQuestUI(this._state);
  }

  markSectionVisited(id) {
    if (!this._state.visitedSections.includes(id)) {
      this._state.visitedSections.push(id);
      this._state.lastUpdated = Date.now();
      this._save();
      updateQuestUI(this._state);
      this._checkCompletion();
    }
  }

  _checkCompletion() {
    if (this._state.visitedSections.length >= ALL_SECTIONS.length && !this._state.completed) {
      this._state.completed = true;
      this._save();
      setTimeout(() => {
        import('../ui.js').then(({ showFeedback }) =>
          showFeedback('🏆 Certified UBLiVE Library Explorer! Quest Complete!', 'success', 6000));
      }, 1200);
    }
  }

  getProgress() {
    return {
      visited:       this._state.visitedSections.length,
      totalSections: ALL_SECTIONS.length,
      sections:      ALL_SECTIONS.map(id => ({ id, visited: this._state.visitedSections.includes(id) })),
      completed:     this._state.completed,
    };
  }

  isSectionVisited(id) { return this._state.visitedSections.includes(id); }

  reset() { this._state = this._fresh(); this._save(); updateQuestUI(this._state); }

  _fresh() { return { visitedSections: [], completed: false, startedAt: Date.now(), lastUpdated: Date.now() }; }
  _save()  { try { localStorage.setItem('ublive_quest', JSON.stringify(this._state)); } catch (_) {} }
  _load()  {
    try {
      const r = localStorage.getItem('ublive_quest');
      return r ? JSON.parse(r) : this._fresh();
    } catch (_) { return this._fresh(); }
  }
}
