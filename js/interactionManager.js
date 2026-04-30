/**
 * interactionManager.js — Interaction Manager
 */

import { showFeedback, showInteractPrompt, hideInteractPrompt, showSectionLabel, showSectionUnlock } from './ui.js';
import { MiniGame } from './miniGame.js';

const SECTION_RADIUS = 5.0;
const NPC_RADIUS     = 3.0;

export class InteractionManager {
  constructor(scene, player, quest) {
    this.scene   = scene;
    this.player  = player;
    this.quest   = quest;
    this.sections = [];
    this.npc      = null;
    this._npcNear = false;
    this._dialogueOpen = false;
    this._miniGame = new MiniGame(quest, null);

    this._setupClickPicking();
    this._setupProximityLoop();
    this._setupKeyListener();
  }

  registerSections(sections) { this.sections = sections; }
  registerNPC({ root, trigger }) { this.npc = { root, trigger }; }

  _setupClickPicking() {
    this.scene.onPointerObservable.add(info => {
      if (info.type !== BABYLON.PointerEventTypes.POINTERPICK) return;
      const hit = info.pickInfo;
      if (!hit?.hit || !hit.pickedMesh?.metadata) return;
      const meta = hit.pickedMesh.metadata;
      if (meta.type === 'npc') this._onNPCInteract();
    });
  }

  _setupProximityLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      const pp = this.player.position;

      // Section proximity
      this.sections.forEach(section => {
        if (section.visited) return;
        const sp = section.root.getAbsolutePosition();
        if (BABYLON.Vector3.Distance(pp, sp) < SECTION_RADIUS) {
          this._visitSection(section);
        }
      });

      // NPC proximity
      if (this.npc) {
        const np   = this.npc.root.getAbsolutePosition();
        const dist = BABYLON.Vector3.Distance(pp, np);
        if (dist < NPC_RADIUS && !this._npcNear) {
          this._npcNear = true;
          showInteractPrompt('[E] Talk to Mrs. Javier');
        } else if (dist >= NPC_RADIUS && this._npcNear) {
          this._npcNear = false;
          hideInteractPrompt();
        }
      }
    });
  }

  _setupKeyListener() {
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyE' && this._npcNear && !this._dialogueOpen) {
        this._onNPCInteract();
      }
    });
  }

  _visitSection(section) {
    section.visited = true;
    showSectionLabel(section.label);
    showSectionUnlock(section.label);
    this.quest.markSectionVisited(section.id);
    this._miniGame.notifySectionVisit(section.id);
  }

  _onNPCInteract() {
    if (this._dialogueOpen) return;
    this._dialogueOpen = true;
    hideInteractPrompt();
    showLibrarianDialogue(this.quest, this._miniGame, () => { this._dialogueOpen = false; });
  }
}

// ─── Librarian Dialogue ───────────────────────────────────────────────────────
async function showLibrarianDialogue(quest, miniGame, onClose) {
  const progress    = quest.getProgress();
  const activeQuest = quest.getActiveQuest?.();

  // Find the mini-game linked to the current active quest (if any)
  const linkedGame = activeQuest && !activeQuest.completed
    ? await miniGame.getGameForQuest(activeQuest.id)
    : null;

  const isIntroQuest  = activeQuest?.type === 'main_quest_intro';
  const showGameBtn   = Boolean(linkedGame) && !isIntroQuest;

  let dialogue = '';
  if (progress.completed) {
    dialogue = `
      <p>Congratulations! 🎉 You have completed all library quests!</p>
      <p>You are now a <strong>Certified UBLiVE Library Explorer</strong>. Well done!</p>
    `;
  } else {
    const remaining = progress.totalSections - progress.visited;
    const questTitle = activeQuest?.title
      ? `<p><strong>Active Quest:</strong> ${activeQuest.title}</p>`
      : '';
    dialogue = `
      <p>Welcome to the <strong>University of Batangas Learning Resource Center!</strong></p>
      <p>I am <strong>Mrs. Paulita A. Javier</strong>, your Chief Librarian.</p>
      ${questTitle}
      <p>You have explored <strong>${progress.visited}</strong> of
      <strong>${progress.totalSections}</strong> sections —
      <strong>${remaining}</strong> more to go!</p>
      <p style="margin-top:10px; color:#ffd97d; font-size:0.82rem;">
        💡 Tip: Walk into each glowing area on the floor to mark it as visited.
        The library is open <strong>Monday–Friday, 7:00 AM – 7:00 PM</strong>.
      </p>
    `;
  }

  const overlay = document.createElement('div');
  overlay.id = 'dialogue-overlay';
  overlay.innerHTML = `
    <div class="dialogue-box">
      <div class="dialogue-speaker">👓 Mrs. Paulita A. Javier — Chief Librarian</div>
      <div class="dialogue-text">${dialogue}</div>
      <div class="dialogue-progress">
        Quests: <strong>${progress.completedQuestCount} / ${progress.totalQuestCount}</strong> completed
        &nbsp;|&nbsp; Sections: <strong>${progress.visited} / ${progress.totalSections}</strong> visited
      </div>
      ${showGameBtn
        ? `<button class="dialogue-close" id="dialogue-minigame-btn">▶ Start Quest Challenge</button>`
        : ''}
      <button class="dialogue-close" id="dialogue-close-btn">Close &nbsp;[E]</button>
    </div>
  `;
  document.body.appendChild(overlay);

  if (showGameBtn) {
    document.getElementById('dialogue-minigame-btn').addEventListener('click', async () => {
      overlay.remove();
      await miniGame.start(linkedGame, result => {
        import('./ui.js').then(({ showFeedback }) => {
          if (result.forced) return;
          if (result.passed) {
            const xp = linkedGame.baseXP ?? activeQuest?.xpReward ?? 0;
            quest.completeCurrentQuest(xp);
            showFeedback(`✅ Quest complete! +${xp} XP`, 'success', 4000);
          } else {
            showFeedback(
              `❌ Score: ${result.score}/${result.total} — try again!`,
              'error', 3800
            );
          }
        });
      });
      onClose();
    });
  }

  const close = () => {
    overlay.remove();
    // Auto-complete the intro quest when the player first talks to the NPC
    if (isIntroQuest) quest.completeCurrentQuest(0);
    onClose();
  };

  document.getElementById('dialogue-close-btn').addEventListener('click', close);

  function keyHandler(e) {
    if (e.code === 'KeyE') { close(); window.removeEventListener('keydown', keyHandler); }
  }
  window.addEventListener('keydown', keyHandler);
}
