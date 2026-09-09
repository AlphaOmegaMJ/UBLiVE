/**
 * vrUiManager.js — In-Headset 3D Spatial UI Manager for UBLiVE WebXR
 *
 * Renders high-resolution 3D GUI panels inside the VR headset:
 * - 3D Spatial NPC Dialogue Board (UB Maroon & Gold branding, with laser-clickable buttons)
 * - 3D Floating HUD (Section name, active quest, XP & level tracker, VR control hints)
 * - Holographic World-Space Interaction Prompts
 */

export class VRUiManager {
  constructor(scene) {
    this.scene = scene;
    this.xrCamera = null;
    this.quest = null;
    this.isVisibleInXR = false;

    // 3D Dialogue Board components
    this.dialogueMesh = null;
    this.dialogueTexture = null;
    this.dialogueContainer = null;
    this.speakerText = null;
    this.roleBadge = null;
    this.bodyText = null;
    this.progressText = null;
    this.challengeBtn = null;
    this.closeBtn = null;
    this.onCloseCallback = null;
    this.onChallengeCallback = null;

    // 3D Floating HUD components
    this.hudMesh = null;
    this.hudTexture = null;
    this.hudContainer = null;
    this.sectionTitleText = null;
    this.questTitleText = null;
    this.questDescText = null;
    this.xpText = null;
    this.xpFillBar = null;
    this.vrHintText = null;

    // World Interaction Prompt
    this.promptMesh = null;
    this.promptTexture = null;
    this.promptText = null;

    this._activeTargetNPC = null;
  }

  /**
   * Initialize 3D UI elements in the scene
   */
  init(xrCamera, quest) {
    this.xrCamera = xrCamera;
    this.quest = quest;

    this._createDialogueBoard();
    this._createFloatingHUD();
    this._createWorldPrompt();
    this._setupHUDPositionLoop();
  }

  // ─── 3D Dialogue Board ──────────────────────────────────────────────────────
  _createDialogueBoard() {
    if (!window.BABYLON?.GUI) {
      console.warn('[VRUiManager] BABYLON.GUI not loaded.');
      return;
    }

    // Create 3D Plane for dialogue
    const mesh = BABYLON.MeshBuilder.CreatePlane('vrDialoguePlane', {
      width: 1.7,
      height: 1.05
    }, this.scene);

    mesh.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
    mesh.isPickable = true;
    mesh.setEnabled(false);

    // High resolution dynamic texture
    const texture = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(mesh, 1024, 630);
    texture.hasAlpha = true;

    // Outer Background Card with UB Maroon theme & gold border
    const card = new BABYLON.GUI.Rectangle('dialogueCard');
    card.width = '980px';
    card.height = '590px';
    card.cornerRadius = 24;
    card.color = '#e6be58'; // UB Gold border
    card.thickness = 3;
    card.background = 'rgba(26, 8, 13, 0.96)'; // Deep Library Mahogany glass
    card.paddingTop = '10px';
    card.paddingBottom = '10px';
    card.paddingLeft = '18px';
    card.paddingRight = '18px';
    texture.addControl(card);

    // Header Stack: Speaker Name & Role Badge
    const headerPanel = new BABYLON.GUI.StackPanel('headerPanel');
    headerPanel.isVertical = false;
    headerPanel.height = '70px';
    headerPanel.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    headerPanel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    headerPanel.paddingTop = '12px';
    headerPanel.paddingLeft = '10px';
    card.addControl(headerPanel);

    // Speaker Name
    const speakerText = new BABYLON.GUI.TextBlock('speakerName');
    speakerText.text = 'Mrs. Paulita A. Javier';
    speakerText.color = '#ffffff';
    speakerText.fontSize = 32;
    speakerText.fontWeight = 'bold';
    speakerText.fontFamily = 'Cinzel, Georgia, serif';
    speakerText.resizeToFit = true;
    headerPanel.addControl(speakerText);

    // Role Badge
    const roleBadge = new BABYLON.GUI.Rectangle('roleBadge');
    roleBadge.width = '260px';
    roleBadge.height = '36px';
    roleBadge.cornerRadius = 10;
    roleBadge.color = 'rgba(230, 190, 88, 0.6)';
    roleBadge.thickness = 1;
    roleBadge.background = '#6b1426';
    roleBadge.paddingLeft = '16px';
    headerPanel.addControl(roleBadge);

    const roleBadgeText = new BABYLON.GUI.TextBlock('roleBadgeText');
    roleBadgeText.text = 'Chief Librarian';
    roleBadgeText.color = '#ffd97d';
    roleBadgeText.fontSize = 17;
    roleBadgeText.fontWeight = '600';
    roleBadgeText.fontFamily = 'Cinzel, serif';
    roleBadge.addControl(roleBadgeText);

    // Body Text Block (Scrollable/Multiline)
    const bodyText = new BABYLON.GUI.TextBlock('dialogueBody');
    bodyText.text = 'Welcome to the University of Batangas Learning Resource Center!';
    bodyText.color = '#f6f4ee';
    bodyText.fontSize = 24;
    bodyText.fontFamily = 'system-ui, -apple-system, sans-serif';
    bodyText.textWrapping = true;
    bodyText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    bodyText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    bodyText.top = '25px';
    bodyText.width = '930px';
    bodyText.height = '310px';
    card.addControl(bodyText);

    // Footer Progress Text
    const progressText = new BABYLON.GUI.TextBlock('dialogueProgress');
    progressText.text = 'Quests: 1 / 5 completed | Sections: 2 / 8 visited';
    progressText.color = '#9ca3af';
    progressText.fontSize = 18;
    progressText.fontFamily = 'monospace';
    progressText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    progressText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    progressText.paddingLeft = '12px';
    progressText.paddingBottom = '34px';
    card.addControl(progressText);

    // Action Buttons Panel
    const buttonsPanel = new BABYLON.GUI.StackPanel('buttonsPanel');
    buttonsPanel.isVertical = false;
    buttonsPanel.height = '64px';
    buttonsPanel.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    buttonsPanel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    buttonsPanel.paddingRight = '12px';
    buttonsPanel.paddingBottom = '20px';
    card.addControl(buttonsPanel);

    // Challenge Button (Optional depending on quest)
    const challengeBtn = BABYLON.GUI.Button.CreateSimpleButton('vrChallengeBtn', '▶ Start Challenge');
    challengeBtn.width = '240px';
    challengeBtn.height = '52px';
    challengeBtn.color = '#ffffff';
    challengeBtn.cornerRadius = 14;
    challengeBtn.background = '#b91c1c';
    challengeBtn.fontSize = 20;
    challengeBtn.fontWeight = 'bold';
    challengeBtn.thickness = 2;
    challengeBtn.marginRight = '14px';
    challengeBtn.isVisible = false;
    challengeBtn.onPointerClickObservable.add(() => {
      this._pulseHaptics(0.6, 60);
      if (this.onChallengeCallback) this.onChallengeCallback();
    });
    buttonsPanel.addControl(challengeBtn);

    // Close Button
    const closeBtn = BABYLON.GUI.Button.CreateSimpleButton('vrCloseBtn', 'Close  [Trigger]');
    closeBtn.width = '210px';
    closeBtn.height = '52px';
    closeBtn.color = '#ffffff';
    closeBtn.cornerRadius = 14;
    closeBtn.background = '#374151';
    closeBtn.fontSize = 20;
    closeBtn.fontWeight = '600';
    closeBtn.thickness = 2;
    closeBtn.onPointerClickObservable.add(() => {
      this._pulseHaptics(0.4, 40);
      this.hideDialogue();
      if (this.onCloseCallback) this.onCloseCallback();
    });
    buttonsPanel.addControl(closeBtn);

    this.dialogueMesh = mesh;
    this.dialogueTexture = texture;
    this.dialogueContainer = card;
    this.speakerText = speakerText;
    this.roleBadge = roleBadgeText;
    this.bodyText = bodyText;
    this.progressText = progressText;
    this.challengeBtn = challengeBtn;
    this.closeBtn = closeBtn;
  }

  // ─── 3D Floating Spatial HUD ───────────────────────────────────────────────
  _createFloatingHUD() {
    if (!window.BABYLON?.GUI) return;

    // Compact curved-style floating HUD plane
    const mesh = BABYLON.MeshBuilder.CreatePlane('vrFloatingHUD', {
      width: 0.9,
      height: 0.28
    }, this.scene);

    mesh.isPickable = false;
    mesh.setEnabled(false);

    const texture = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(mesh, 720, 224);
    texture.hasAlpha = true;

    const hudCard = new BABYLON.GUI.Rectangle('vrHudCard');
    hudCard.width = '700px';
    hudCard.height = '210px';
    hudCard.cornerRadius = 20;
    hudCard.color = 'rgba(230, 190, 88, 0.75)'; // Gold border
    hudCard.thickness = 2;
    hudCard.background = 'rgba(28, 10, 16, 0.94)'; // Deep Library Mahogany glass
    hudCard.paddingTop = '10px';
    hudCard.paddingBottom = '10px';
    hudCard.paddingLeft = '18px';
    hudCard.paddingRight = '18px';
    texture.addControl(hudCard);

    // Section Title (Top)
    const sectionText = new BABYLON.GUI.TextBlock('vrSectionText');
    sectionText.text = '🏛️ Main Lobby — Ground Floor';
    sectionText.color = '#ffd97d';
    sectionText.fontSize = 24;
    sectionText.fontWeight = 'bold';
    sectionText.fontFamily = 'Cinzel, Georgia, serif';
    sectionText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    sectionText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    sectionText.paddingTop = '6px';
    hudCard.addControl(sectionText);

    // Active Quest & Objective
    const questText = new BABYLON.GUI.TextBlock('vrQuestText');
    questText.text = '📖 Quest: Consult Chief Librarian Mrs. Santos';
    questText.color = '#f6f4ee';
    questText.fontSize = 20;
    questText.fontFamily = 'Cinzel, Georgia, serif';
    questText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    questText.top = '10px';
    hudCard.addControl(questText);

    // XP Progress Container (Bottom Left)
    const xpText = new BABYLON.GUI.TextBlock('vrXPText');
    xpText.text = '⭐ Level 1  •  0 / 100 XP';
    xpText.color = '#cbd5e1';
    xpText.fontSize = 17;
    xpText.fontFamily = 'monospace';
    xpText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    xpText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    xpText.paddingBottom = '8px';
    hudCard.addControl(xpText);

    // VR Controls Hint (Bottom Right)
    const vrHintText = new BABYLON.GUI.TextBlock('vrHintText');
    vrHintText.text = '🕹️ Left Stick: Move  |  Right Stick: Snap  |  Trigger: Select';
    vrHintText.color = '#94a3b8';
    vrHintText.fontSize = 15;
    vrHintText.fontFamily = 'monospace';
    vrHintText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    vrHintText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    vrHintText.paddingBottom = '8px';
    hudCard.addControl(vrHintText);

    this.hudMesh = mesh;
    this.hudTexture = texture;
    this.hudContainer = hudCard;
    this.sectionTitleText = sectionText;
    this.questTitleText = questText;
    this.xpText = xpText;
    this.vrHintText = vrHintText;
  }

  // ─── World-Space Holographic Interaction Prompt ─────────────────────────────
  _createWorldPrompt() {
    if (!window.BABYLON?.GUI) return;

    const mesh = BABYLON.MeshBuilder.CreatePlane('vrWorldPrompt', {
      width: 0.8,
      height: 0.22
    }, this.scene);

    mesh.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    mesh.isPickable = false;
    mesh.setEnabled(false);

    const texture = BABYLON.GUI.AdvancedDynamicTexture.CreateForMesh(mesh, 512, 140);
    texture.hasAlpha = true;

    const card = new BABYLON.GUI.Rectangle('promptCard');
    card.width = '490px';
    card.height = '120px';
    card.cornerRadius = 16;
    card.color = '#e6be58';
    card.thickness = 2;
    card.background = 'rgba(26, 8, 13, 0.94)';
    texture.addControl(card);

    const text = new BABYLON.GUI.TextBlock('promptText');
    text.text = '📖 [Trigger] Consult Librarian';
    text.color = '#fff9e6';
    text.fontSize = 23;
    text.fontWeight = 'bold';
    text.fontFamily = 'Cinzel, Georgia, serif';
    card.addControl(text);

    this.promptMesh = mesh;
    this.promptTexture = texture;
    this.promptText = text;
  }

  // ─── Floating HUD Position Follow Loop ─────────────────────────────────────
  _setupHUDPositionLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      if (!this.isVisibleInXR || !this.hudMesh || !this.xrCamera) return;

      // Position the HUD gently in front of and slightly below the player's view
      const cam = this.xrCamera;
      const forward = cam.getForwardRay(1.4).direction;
      const targetPos = cam.position.add(new BABYLON.Vector3(
        forward.x * 1.3,
        forward.y * 1.3 - 0.38,
        forward.z * 1.3
      ));

      // Smooth lerp following
      this.hudMesh.position = BABYLON.Vector3.Lerp(this.hudMesh.position, targetPos, 0.08);

      // Face the camera
      this.hudMesh.lookAt(cam.position);
      this.hudMesh.rotate(BABYLON.Axis.Y, Math.PI, BABYLON.Space.LOCAL);
    });
  }

  /**
   * Display the 3D dialogue board in front of the player or near the NPC
   */
  showDialogue(speakerName, speakerRole, dialogueHtml, progress, onChallengeClick, onCloseClick) {
    if (!this.dialogueMesh || !this.xrCamera) return;

    this.onCloseCallback = onCloseClick;
    this.onChallengeCallback = onChallengeClick;

    // Set speaker texts
    if (this.speakerText) this.speakerText.text = speakerName || 'Library Staff';
    if (this.roleBadge) this.roleBadge.text = speakerRole || 'University of Batangas';

    // Parse HTML string to clean readable text for 3D GUI TextBlock
    const cleanText = this._sanitizeHtmlToText(dialogueHtml);
    if (this.bodyText) this.bodyText.text = cleanText;

    // Progress counter
    if (this.progressText && progress) {
      this.progressText.text = `Quests: ${progress.completedQuestCount || 0} / ${progress.totalQuestCount || 5} completed  •  Sections: ${progress.visited || 0} / ${progress.totalSections || 8} visited`;
    }

    // Toggle challenge button visibility
    if (this.challengeBtn) {
      this.challengeBtn.isVisible = Boolean(onChallengeClick);
    }

    // Position dialogue board comfortably at eye level ~1.5m in front of player
    const cam = this.xrCamera;
    const forward = cam.getForwardRay(1.6).direction;
    this.dialogueMesh.position = new BABYLON.Vector3(
      cam.position.x + forward.x * 1.5,
      Math.max(1.3, cam.position.y + forward.y * 1.5),
      cam.position.z + forward.z * 1.5
    );

    this.dialogueMesh.lookAt(cam.position);
    this.dialogueMesh.rotate(BABYLON.Axis.Y, Math.PI, BABYLON.Space.LOCAL);
    this.dialogueMesh.setEnabled(true);

    // Temporarily lower HUD opacity or hide it so dialogue takes focus
    if (this.hudMesh) this.hudMesh.setEnabled(false);
  }

  hideDialogue() {
    if (this.dialogueMesh) this.dialogueMesh.setEnabled(false);
    if (this.hudMesh && this.isVisibleInXR) this.hudMesh.setEnabled(true);
  }

  isDialogueOpen() {
    return this.dialogueMesh && this.dialogueMesh.isEnabled();
  }

  /**
   * Update Floating HUD with game progress
   */
  updateHUD(sectionName, activeQuest, xp, level) {
    if (this.sectionTitleText && sectionName) {
      this.sectionTitleText.text = `🏛️ ${sectionName}`;
    }
    if (this.questTitleText) {
      if (activeQuest) {
        this.questTitleText.text = `📜 Quest: ${activeQuest.title || 'Library Orientation'}`;
      } else {
        this.questTitleText.text = `📜 All Primary Quests Complete!`;
      }
    }
    if (this.xpText) {
      const currentXP = xp || 0;
      const currentLevel = level || Math.floor(currentXP / 100) + 1;
      this.xpText.text = `⭐ Level ${currentLevel}  •  ${currentXP} XP`;
    }
  }

  /**
   * Display or position the holographic interaction prompt above an NPC
   */
  showInteractPrompt(targetNPC, promptLabel = '💬 [Trigger] Talk to Librarian') {
    if (!this.promptMesh) return;

    if (this.promptText) this.promptText.text = promptLabel;

    if (targetNPC) {
      const pos = targetNPC.collider ? targetNPC.collider.position : targetNPC.root.getAbsolutePosition();
      this.promptMesh.position = new BABYLON.Vector3(pos.x, pos.y + 2.05, pos.z);
      this.promptMesh.setEnabled(true);
    }
  }

  hideInteractPrompt() {
    if (this.promptMesh) this.promptMesh.setEnabled(false);
  }

  /**
   * Set XR UI visibility on session start/stop
   */
  setXRSessionActive(active, xrCamera) {
    this.isVisibleInXR = active;
    this.xrCamera = xrCamera;

    if (this.hudMesh) this.hudMesh.setEnabled(active);
    if (!active) {
      if (this.dialogueMesh) this.dialogueMesh.setEnabled(false);
      if (this.promptMesh) this.promptMesh.setEnabled(false);
    }
  }

  /**
   * Controller haptic vibration pulse helper
   */
  _pulseHaptics(intensity = 0.5, durationMs = 50) {
    try {
      if (!this.scene._activeXRControllers) return;
      for (const ctrl of this.scene._activeXRControllers) {
        ctrl.motionController?.pulse?.(intensity, durationMs);
      }
    } catch (_) {}
  }

  /**
   * Helper: Strips HTML tags and preserves readable spacing for 3D GUI text blocks
   */
  _sanitizeHtmlToText(html) {
    if (!html) return '';
    return html
      .replace(/<br\s*[\/]?>/gi, '\n')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<li>/gi, '  • ')
      .replace(/<\/li>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();
  }

  dispose() {
    this.dialogueMesh?.dispose();
    this.dialogueTexture?.dispose();
    this.hudMesh?.dispose();
    this.hudTexture?.dispose();
    this.promptMesh?.dispose();
    this.promptTexture?.dispose();
  }
}
