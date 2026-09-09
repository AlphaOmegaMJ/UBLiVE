/**
 * interactionManager.js — Interaction Manager
 */

import { showFeedback, showInteractPrompt, hideInteractPrompt, showSectionLabel, showSectionUnlock } from './ui.js';
import { MiniGame } from './miniGame.js';

const SECTION_RADIUS = 5.0;
const NPC_RADIUS     = 2.2; // 2.2m realistic close conversation radius (prevents far-distance prompts)

export class InteractionManager {
  constructor(scene, player, quest) {
    this.scene   = scene;
    this.player  = player;
    this.quest   = quest;
    this.sections = [];
    this.npcs     = [];
    this._npcNear = false;
    this._nearNPC = null;
    this._dialogueOpen = false;
    this._miniGame = new MiniGame(quest, null);

    this._setupClickPicking();
    this._setupProximityLoop();
    this._setupKeyListener();
  }

  registerSections(sections) { this.sections = sections; }
  registerNPCs(npcs) { this.npcs = npcs; }

  _setupClickPicking() {
    this.scene.onPointerObservable.add(info => {
      if (info.type !== BABYLON.PointerEventTypes.POINTERPICK) return;
      const hit = info.pickInfo;
      if (!hit?.hit || !hit.pickedMesh) return;

      // Check if clicked mesh belongs to an NPC
      const targetNPC = this.npcs.find(n =>
        n.root === hit.pickedMesh ||
        (hit.pickedMesh.isDescendantOf && hit.pickedMesh.isDescendantOf(n.root)) ||
        (n.collider && (hit.pickedMesh === n.collider || hit.pickedMesh.isDescendantOf(n.collider))) ||
        hit.pickedMesh.metadata?.type === 'npc'
      );

      if (targetNPC) {
        // Enforce close conversational proximity for mouse clicks as well
        const pp = this.player.position;
        const np = targetNPC.collider ? targetNPC.collider.position : targetNPC.root.getAbsolutePosition();
        const dist = Math.hypot(pp.x - np.x, pp.z - np.z);
        if (dist > NPC_RADIUS) {
          showFeedback('Too far away — please step closer to talk.', 'info', 2000);
          return;
        }

        this._nearNPC = targetNPC;
        this._npcNear = true;
        this._onNPCInteract();
      }
    });
  }

  _setupProximityLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      const pp = this.player.position;

      // Section proximity
      this.sections.forEach(section => {
        if (section.visited) return;
        const sp = section.root.getAbsolutePosition();
        const dist = Math.hypot(pp.x - sp.x, pp.z - sp.z);
        if (dist < SECTION_RADIUS) {
          this._visitSection(section);
        }
      });

      // NPC proximity — 2D horizontal distance to nearest NPC
      let nearest = null;
      let nearestDist = NPC_RADIUS;
      for (const npc of this.npcs) {
        const np = npc.collider ? npc.collider.position : npc.root.getAbsolutePosition();
        const dist = Math.hypot(pp.x - np.x, pp.z - np.z);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = npc;
        }
      }

      if (nearest) {
        this._npcNear = true;
        this._nearNPC = nearest;
        if (!this._dialogueOpen) {
          showInteractPrompt(`[E] Talk to ${nearest.name}`);
        }
      } else if (!this._dialogueOpen) {
        this._npcNear = false;
        this._nearNPC = null;
        hideInteractPrompt();
      }
    });
  }

  _setupKeyListener() {
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyE' || e.key?.toLowerCase() === 'e') {
        if (this._dialogueOpen) {
          // If dialogue is open, pressing E closes it
          const closeBtn = document.getElementById('dialogue-close-btn');
          if (closeBtn) closeBtn.click();
        } else {
          // Re-evaluate closest NPC dynamically
          const pp = this.player.position;
          let target = this._nearNPC;
          if (!target) {
            let nearestDist = NPC_RADIUS;
            for (const npc of this.npcs) {
              const np = npc.collider ? npc.collider.position : npc.root.getAbsolutePosition();
              const dist = Math.hypot(pp.x - np.x, pp.z - np.z);
              if (dist < nearestDist) {
                nearestDist = dist;
                target = npc;
              }
            }
          }

          if (target) {
            this._nearNPC = target;
            this._npcNear = true;
            this._onNPCInteract();
          }
        }
      }
    });
  }

  _visitSection(section) {
    section.visited = true;
    this.scene._currentSectionName = section.label;
    showSectionLabel(section.label);
    showSectionUnlock(section.label);
    this.quest.markSectionVisited(section.id);
    this._miniGame.notifySectionVisit(section.id);
    if (this.scene._vrManager) {
      this.scene._vrManager.pulseHaptics(0.3, 35);
    }
  }

  _onNPCInteract() {
    if (this._dialogueOpen) return;
    this._dialogueOpen = true;
    hideInteractPrompt();

    const activeNPC = this._nearNPC;
    if (activeNPC && typeof activeNPC.startInteraction === 'function') {
      activeNPC.startInteraction(this.player.position);
    }

    // Give NPC 400ms to stop walking, turn to face player, and wave hello before dialogue popup appears
    setTimeout(() => {
      showLibrarianDialogue(
        activeNPC?.name ?? 'Library Staff',
        this.quest,
        this._miniGame,
        this.scene,
        () => {
          this._dialogueOpen = false;
          if (activeNPC && typeof activeNPC.endInteraction === 'function') {
            activeNPC.endInteraction();
          }
        }
      );
    }, 400);
  }
}

// ─── Librarian Dialogue ───────────────────────────────────────────────────────
async function showLibrarianDialogue(speakerName, quest, miniGame, scene, onClose) {
  const progress    = quest.getProgress();
  const activeQuest = quest.getActiveQuest?.();

  const linkedGame = activeQuest && !activeQuest.completed
    ? await miniGame.getGameForQuest(activeQuest.id)
    : null;

  const isIntroQuest = activeQuest?.type === 'main_quest_intro';
  const showGameBtn  = Boolean(linkedGame) && !isIntroQuest;

  let dialogue = '';

  if (speakerName === 'Ms. Honey Grace D. Magpantay') {
    dialogue = `
      <p>Hello! I'm <strong>Ms. Honey Grace D. Magpantay</strong>, Technical Services Librarian.</p>
      <p><strong>📚 Library Collections:</strong></p>
      <ul style="margin:4px 0 8px 16px; font-size:0.88rem;">
        <li>Print Materials — Books, Journals, Theses, UB Publications</li>
        <li>Non-Print / Audio-Visual Materials</li>
        <li>Electronic / Online Resources — Gale Ebooks, Open Access Databases</li>
      </ul>
      <p><strong>🔍 How to Locate a Book:</strong></p>
      <ol style="margin:4px 0 0 16px; font-size:0.88rem;">
        <li>Proceed to the <strong>OPAC station</strong></li>
        <li>Search by title, author, call number, ISBN/ISSN, or subject</li>
        <li>Locate the book on the shelf or ask at the circulation desk</li>
        <li>Fill out the book card and surrender your ID to borrow</li>
      </ol>
    `;
  } else if (speakerName === 'Mr. Aguido B. Ebreo') {
    dialogue = `
      <p>Good day! I'm <strong>Mr. Aguido B. Ebreo</strong>, Library Assistant.</p>
      <p><strong>📋 Library Guidelines:</strong></p>
      <ul style="margin:4px 0 8px 16px; font-size:0.88rem;">
        <li>Log-in is required upon entering the library</li>
        <li>Present your ID when borrowing materials</li>
        <li>Maximum of <strong>2 books</strong> per person per day for overnight use</li>
        <li>Books borrowed Mon–Fri must be returned by <strong>9:00 AM</strong> the next school day</li>
        <li>General references, theses, and dissertations are for <strong>library use only</strong></li>
        <li>No eating, drinking, smoking, or loud conversations inside</li>
      </ul>
      <p><strong>⚠️ Overdue Fines:</strong></p>
      <ul style="margin:4px 0 0 16px; font-size:0.88rem;">
        <li>General Circulation — <strong>₱5.00 per day</strong></li>
        <li>Law / Graduate / Filipiniana — <strong>₱2.00 per hour</strong></li>
      </ul>
    `;
  } else {
    // Mrs. Paulita A. Javier — Chief Librarian
    if (progress.completed) {
      dialogue = `
        <p>Congratulations! 🎉 You have completed all library quests!</p>
        <p>You are now a <strong>Certified UBLiVE Library Explorer</strong>. Well done!</p>
      `;
    } else {
      const remaining  = progress.totalSections - progress.visited;
      const questTitle = activeQuest?.title
        ? `<p><strong>Active Quest:</strong> ${activeQuest.title}</p>` : '';
      dialogue = `
        <p>Welcome to the <strong>University of Batangas Learning Resource Center!</strong></p>
        <p>I am <strong>Mrs. Paulita A. Javier</strong>, your Chief Librarian.</p>
        ${questTitle}
        <p>You have explored <strong>${progress.visited}</strong> of
        <strong>${progress.totalSections}</strong> sections —
        <strong>${remaining}</strong> more to go!</p>
        <p><strong>🕐 Library Hours:</strong><br>
        Mon–Fri: 7:00 AM – 7:00 PM &nbsp;|&nbsp; Sat–Sun: 8:00 AM – 5:00 PM</p>
        <p><strong>📞 Contact:</strong> (043) 723-1446 loc. 703 &nbsp;|&nbsp; Librahman_02@ub.edu.ph</p>
        <p style="margin-top:8px; color:#ffd97d; font-size:0.82rem;">
          💡 Walk into each section area to mark it visited. Talk to our other staff for guidelines and collections info!
        </p>
      `;
    }
  }

  const speakerRole =
    speakerName === 'Mrs. Paulita A. Javier'        ? 'Chief Librarian' :
    speakerName === 'Ms. Honey Grace D. Magpantay'  ? 'Technical Services Librarian' :
    'Library Assistant';

  // ── WebXR Headset In-VR 3D Dialogue ──
  if (scene?._vrManager?.isInXR()) {
    scene._vrManager.ui.showDialogue(
      speakerName,
      speakerRole,
      dialogue,
      progress,
      showGameBtn ? async () => {
        scene._vrManager.ui.hideDialogue();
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
      } : null,
      () => {
        if (isIntroQuest) quest.completeCurrentQuest(0);
        onClose();
      }
    );
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = 'dialogue-overlay';
  overlay.innerHTML = `
    <div class="dialogue-box">
      <div class="dialogue-speaker">👓 ${speakerName} — ${speakerRole}</div>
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
