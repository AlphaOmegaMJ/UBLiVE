/**
 * miniGame.js — Mini-Game Module (Phase 2 stub)
 *
 * Placeholder for the quiz / object-matching mini-game.
 * The structure is defined so the other modules know what to call.
 *
 * Implementation checklist (Phase 2):
 *   [ ] Build quiz questions JSON (or load from Firestore)
 *   [ ] Create HTML overlay for the game UI
 *   [ ] Wire correct/incorrect feedback
 *   [ ] Submit score via firebaseConfig.logMiniGameResult()
 *   [ ] Add "Play Quiz" interaction point in each section (scene.js)
 */

export class MiniGame {
  /**
   * @param {QuestSystem}  quest
   * @param {string}       userId  — from Firebase Auth (Phase 2)
   */
  constructor(quest, userId = null) {
    this.quest  = quest;
    this.userId = userId;
    this._active = false;
  }

  /**
   * Launch a mini-game for a given section.
   * @param {string} sectionId  e.g. 'history'
   */
  start(sectionId) {
    if (this._active) return;
    this._active = true;

    console.log('[MiniGame] Starting game for section:', sectionId);

    // TODO (Phase 2): Replace stub with real implementation
    import('./ui.js').then(({ showFeedback }) => {
      showFeedback('📝 Mini-game coming in Phase 2!', 'info', 3000);
    });

    this._active = false;
  }

  // ── Example game structure (to implement) ────────────────────────────────
  /*
  _buildQuizUI(questions) {
    const overlay = document.createElement('div');
    overlay.id = 'quiz-overlay';
    // ... render questions
    document.body.appendChild(overlay);
  }

  _onAnswer(questionIndex, answerIndex, correctIndex) {
    const correct = answerIndex === correctIndex;
    // Show feedback, track score
  }

  async _submitScore(score, total) {
    const { logMiniGameResult } = await import('./firebaseConfig.js');
    await logMiniGameResult(this.userId, 'quiz', score, score >= total * 0.6);
  }
  */
}
