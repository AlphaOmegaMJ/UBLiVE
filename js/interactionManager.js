/**
 * interactionManager.js — Interaction Manager
 */

import { showFeedback, showInteractPrompt, hideInteractPrompt, showSectionLabel } from './ui.js';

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
    showFeedback(`📍 Entered: ${section.label}`, 'success');
    this.quest.markSectionVisited(section.id);
  }

  _onNPCInteract() {
    if (this._dialogueOpen) return;
    this._dialogueOpen = true;
    hideInteractPrompt();
    showLibrarianDialogue(this.quest, () => { this._dialogueOpen = false; });
  }
}

// ─── Librarian Dialogue ───────────────────────────────────────────────────────
function showLibrarianDialogue(quest, onClose) {
  const progress = quest.getProgress();

  let dialogue = '';
  if (progress.completed) {
    dialogue = `
      <p>Congratulations! 🎉 You have explored all sections of the UB Learning Resource Center!</p>
      <p>You are now a <strong>Certified UBLiVE Library Explorer</strong>. Well done!</p>
    `;
  } else {
    const remaining = progress.totalSections - progress.visited;
    dialogue = `
      <p>Welcome to the <strong>University of Batangas Learning Resource Center!</strong></p>
      <p>I am <strong>Mrs. Paulita A. Javier</strong>, your Chief Librarian.</p>
      <p>Your mission is to explore all <strong>${progress.totalSections} sections</strong> of our library.
      You have visited <strong>${progress.visited}</strong> so far —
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
        Quest Progress: <strong>${progress.visited} / ${progress.totalSections}</strong> sections visited
      </div>
      <button class="dialogue-close" id="dialogue-close-btn">Close &nbsp;[E]</button>
    </div>
  `;
  document.body.appendChild(overlay);

  const close = () => { overlay.remove(); onClose(); };
  document.getElementById('dialogue-close-btn').addEventListener('click', close);
  function keyHandler(e) {
    if (e.code === 'KeyE') { close(); window.removeEventListener('keydown', keyHandler); }
  }
  window.addEventListener('keydown', keyHandler);
}
