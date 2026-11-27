/**
 * tutorialSystem.js — Friendly Beginner Controls & First-Quest Pinpoint Tutorial
 *
 * Designed specifically for non-gamers and first-time visitors right after closing
 * The UBLiVE Gazette:
 *   Step 1: How to Look Around (Arrow Keys ← ↑ ↓ → or Mouse Click & Drag / Touch Drag)
 *   Step 2: How to Walk (W, A, S, D keys with clear visual layout / Mobile Touch Joystick)
 *   Step 3: First Quest Pinpoint -> 3D glowing beacon + 2D screen pinpoint + Radar GPS route
 *           leading straight to Guard Ramon D. Castillo at the Main Entrance Depository Desk
 *   Step 4: Pinpoint guides the visitor to pick up a forgotten student belonging (e.g. Folded
 *           Maroon Umbrella on the Lobby Lounge table) and return it to Guard Ramon
 *   Step 5: Guard Ramon celebrates & announces: "Now it's time for you to unlock all in the library!"
 */

const GUARD_POS = { x: -15.55, y: 1.95, z: 18.50 };

export class TutorialSystem {
  constructor({ scene, player, guardTask, minimap, npcs = [] } = {}) {
    this.scene = scene;
    this.player = player;
    this.guardTask = guardTask;
    this.minimap = minimap;
    this.npcs = npcs;

    this.step = 0; // 0=hidden, 1=look, 2=walk, 3=talk_guard, 4=fetch_item, 5=complete
    this._hasAutoLaunched = false;
    this._lookAccum = 0;
    this._walkAccum = 0;
    this._lastYaw = null;
    this._lastPitch = null;
    this._lastPos = null;
    this._initialReturnedCount = 0;
    this._carryingSubState = false;
    this._targetWorld = null;
    this._targetLabel = '';
    this._targetSub = '';
    this._pulseTime = 0;

    this._cardEl = null;
    this._pinEl = null;
    this._beaconRoot = null;
    this._beaconRing = null;
    this._beaconDiamond = null;
    this._beaconBeam = null;
    this._lastTouchMode = this._isTouchMode();

    this._buildDOM();
    this._build3DBeacon();
    this._attachLoop();

    if (typeof window !== 'undefined') {
      this._onViewportChange = () => {
        const nowTouch = this._isTouchMode();
        if (nowTouch !== this._lastTouchMode) {
          this._lastTouchMode = nowTouch;
          if (this.step >= 1 && this.step <= 5) {
            this._rerenderCurrentStep();
          }
        }
      };
      window.addEventListener('resize', this._onViewportChange, { passive: true });
      window.addEventListener('orientationchange', this._onViewportChange, { passive: true });
    }
  }

  _isTouchMode() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    if (document.body?.classList?.contains('mobile-touch-mode')) return true;
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const hasTouch = (navigator.maxTouchPoints || 0) > 0;
    return Boolean(coarse || (hasTouch && Math.min(window.innerWidth, window.innerHeight) <= 620));
  }

  _rerenderCurrentStep() {
    if (this.step === 1) this._renderStep1();
    else if (this.step === 2) this._renderStep2();
    else if (this.step === 3) this._renderStep3();
    else if (this.step === 4) this._updateStep4Target(true);
    else if (this.step === 5) this._renderStep5();
  }

  _getGuardNpc() {
    if (!Array.isArray(this.npcs)) return null;
    return this.npcs.find(n => n?.npcData?.id === 'area_entrance_guard' || /Ramon/i.test(n?.name || '')) || null;
  }

  _buildDOM() {
    if (typeof document === 'undefined') return;
    const hud = document.getElementById('hud') || document.body;

    // 1. Top-Center Beginner Tutorial Coach Card
    let card = document.getElementById('ublive-tutorial-card');
    if (!card) {
      card = document.createElement('aside');
      card.id = 'ublive-tutorial-card';
      card.className = 'ublive-tutorial-card hidden';
      card.setAttribute('role', 'region');
      card.setAttribute('aria-live', 'polite');
      card.setAttribute('aria-label', 'Beginner Controls & First Quest Tutorial');
      hud.appendChild(card);
    }
    this._cardEl = card;

    // 2. Floating 3D-to-2D On-Screen Pinpoint Marker
    let pin = document.getElementById('tutorial-pinpoint-badge');
    if (!pin) {
      pin = document.createElement('div');
      pin.id = 'tutorial-pinpoint-badge';
      pin.className = 'tutorial-pinpoint-badge hidden';
      pin.setAttribute('aria-hidden', 'true');
      pin.innerHTML = `
        <div class="tut-pin-bubble">
          <span class="tut-pin-icon">📍</span>
          <div class="tut-pin-text">
            <span class="tut-pin-kicker" id="tut-pin-kicker">FIRST QUEST PINPOINT</span>
            <span class="tut-pin-title" id="tut-pin-title">Guard Ramon D. Castillo</span>
          </div>
          <span class="tut-pin-dist" id="tut-pin-dist">10m</span>
        </div>
        <div class="tut-pin-stem"></div>
      `;
      hud.appendChild(pin);
    }
    this._pinEl = pin;
  }

  _build3DBeacon() {
    if (!this.scene || typeof BABYLON === 'undefined') return;

    const root = new BABYLON.TransformNode('tutorial_pinpoint_root', this.scene);
    root.setEnabled(false);
    this._beaconRoot = root;

    const goldMat = new BABYLON.StandardMaterial('tut_pin_gold_mat', this.scene);
    goldMat.diffuseColor = new BABYLON.Color3(0.98, 0.78, 0.18);
    goldMat.emissiveColor = new BABYLON.Color3(0.92, 0.68, 0.12);
    goldMat.specularColor = new BABYLON.Color3(1, 0.95, 0.7);
    goldMat.backFaceCulling = false;

    const beamMat = new BABYLON.StandardMaterial('tut_pin_beam_mat', this.scene);
    beamMat.diffuseColor = new BABYLON.Color3(1.0, 0.84, 0.28);
    beamMat.emissiveColor = new BABYLON.Color3(0.96, 0.74, 0.16);
    beamMat.alpha = 0.26;
    beamMat.backFaceCulling = false;
    beamMat.disableLighting = true;

    // Vertical glowing light pillar
    const beam = BABYLON.MeshBuilder.CreateCylinder('tutorial_pin_beam', {
      diameterTop: 0.22,
      diameterBottom: 0.52,
      height: 3.2,
      tessellation: 18,
    }, this.scene);
    beam.parent = root;
    beam.position.y = 1.6;
    beam.material = beamMat;
    beam.isPickable = false;
    beam.checkCollisions = false;
    this._beaconBeam = beam;

    // Ground pulse ring
    const ring = BABYLON.MeshBuilder.CreateTorus('tutorial_pin_ring', {
      diameter: 1.05,
      thickness: 0.065,
      tessellation: 28,
    }, this.scene);
    ring.parent = root;
    ring.position.y = 0.05;
    ring.material = goldMat;
    ring.isPickable = false;
    ring.checkCollisions = false;
    this._beaconRing = ring;

    // Floating spinning diamond indicator
    const diamond = BABYLON.MeshBuilder.CreatePolyhedron('tutorial_pin_diamond', {
      type: 1,
      size: 0.22,
    }, this.scene);
    diamond.parent = root;
    diamond.position.y = 2.45;
    diamond.material = goldMat;
    diamond.isPickable = false;
    diamond.checkCollisions = false;
    this._beaconDiamond = diamond;
  }

  startAfterGazette() {
    if (this._hasAutoLaunched) return;
    this._hasAutoLaunched = true;
    this.startTutorial();
  }

  startTutorial() {
    this._lookAccum = 0;
    this._walkAccum = 0;
    this._lastYaw = this.player?.rotation?.y ?? null;
    this._lastPitch = this.player?.rotation?.x ?? null;
    this._lastPos = this.player?.position ? this.player.position.clone() : null;

    // Ensure at least 1 lost item (the Lobby Lounge Umbrella) is available for the First Quest tutorial
    this.guardTask?.ensureTutorialItemAvailable?.();
    const st = this.guardTask?.getStatus?.();
    this._initialReturnedCount = st?.returnedCount ?? 0;

    const guardNpc = this._getGuardNpc();
    guardNpc?.refreshMissionVisual?.(false);

    this._setStep(1);
  }

  stopTutorial() {
    this.step = 0;
    this._targetWorld = null;
    this._cardEl?.classList.add('hidden');
    this._pinEl?.classList.add('hidden');
    this._beaconRoot?.setEnabled(false);
  }

  notifyGuardDialogueOpened() {
    if (this.step === 3) {
      // Automatically accept Guard Ramon's first quest when talking to him during Step 3
      const st = this.guardTask?.getStatus?.();
      if (st && !st.accepted && st.carriedCount === 0) {
        this.guardTask.acceptTask();
      }
      this._setStep(4);
    }
  }

  notifyGuardItemsTurnedIn() {
    if (this.step >= 1 && this.step <= 4) {
      this._setStep(5);
    }
  }

  _setStep(nextStep) {
    this.step = nextStep;
    this._carryingSubState = false;

    if (nextStep === 1) {
      this._lastYaw = this.player?.rotation?.y ?? 0;
      this._lastPitch = this.player?.rotation?.x ?? 0;
      this._lookAccum = 0;
      this._clearPinpoint();
      this._renderStep1();
    } else if (nextStep === 2) {
      this._lastPos = this.player?.position ? this.player.position.clone() : null;
      this._walkAccum = 0;
      this._clearPinpoint();
      this._renderStep2();
    } else if (nextStep === 3) {
      this._setPinpoint(
        GUARD_POS.x,
        GUARD_POS.y,
        GUARD_POS.z,
        0,
        'FIRST QUEST PINPOINT',
        'Guard Ramon D. Castillo (Entrance)'
      );
      this.minimap?.setWaypoint?.({
        id: 'lobby',
        label: 'Main Entrance & Guard Ramon',
        short: 'Guard Ramon',
        floor: 0,
        minX: -16.5,
        maxX: -14.6,
        minZ: 17.5,
        maxZ: 19.5,
      });
      this._renderStep3();
    } else if (nextStep === 4) {
      this._updateStep4Target(true);
    } else if (nextStep === 5) {
      this._clearPinpoint();
      this.minimap?.setWaypoint?.(null);
      const guardNpc = this._getGuardNpc();
      guardNpc?.refreshMissionVisual?.(true);
      this._renderStep5();
    }
  }

  _clearPinpoint() {
    this._targetWorld = null;
    this._pinEl?.classList.add('hidden');
    this._beaconRoot?.setEnabled(false);
  }

  _setPinpoint(x, y, z, floor, kicker, title) {
    this._targetWorld = { x, y, z, floor };
    this._targetLabel = title;
    this._targetSub = kicker;
    const kickerEl = document.getElementById('tut-pin-kicker');
    const titleEl  = document.getElementById('tut-pin-title');
    if (kickerEl) kickerEl.textContent = kicker;
    if (titleEl)  titleEl.textContent = title;

    if (this._beaconRoot) {
      this._beaconRoot.position.set(x, floor === 1 ? 4.2 : 0, z);
      this._beaconRoot.setEnabled(true);
    }
    this._pinEl?.classList.remove('hidden');
  }

  _getNearestTutorialLostItem() {
    const st = this.guardTask?.getStatus?.();
    const list = st?.remainingItems || [];
    if (!list.length) return null;
    // Prefer the Folded Maroon Umbrella right inside the Lobby Lounge for the easiest beginner walk
    const umbrella = list.find(it => it.id === 'lf_umbrella');
    if (umbrella) return umbrella;
    return list[0];
  }

  _updateStep4Target(forceRender = false) {
    const st = this.guardTask?.getStatus?.();
    if (!st) return;

    if (st.returnedCount > this._initialReturnedCount) {
      this._setStep(5);
      return;
    }

    const isCarrying = st.carriedCount > 0;
    if (!forceRender && isCarrying === this._carryingSubState) return;
    this._carryingSubState = isCarrying;

    const isTouch = this._isTouchMode();
    if (!isCarrying) {
      const targetItem = this._getNearestTutorialLostItem();
      if (targetItem) {
        this._setPinpoint(
          targetItem.x,
          (targetItem.y || 0.5) + 0.65,
          targetItem.z,
          0,
          isTouch ? 'TAP TO PICK UP LOST ITEM' : 'PICK UP LOST ITEM [E]',
          `${targetItem.icon} ${targetItem.name} (${targetItem.locationHint})`
        );
        this.minimap?.setWaypoint?.({
          id: 'lobby_item',
          label: `${targetItem.name} (${targetItem.locationHint})`,
          short: targetItem.name,
          floor: 0,
          minX: targetItem.x - 0.5,
          maxX: targetItem.x + 0.5,
          minZ: targetItem.z - 0.5,
          maxZ: targetItem.z + 0.5,
        });
      }
    } else {
      this._setPinpoint(
        GUARD_POS.x,
        GUARD_POS.y,
        GUARD_POS.z,
        0,
        isTouch ? 'TAP GUARD RAMON TO RETURN' : 'RETURN TO GUARD RAMON [E]',
        '🛡️ Guard Ramon D. Castillo (Entrance Desk)'
      );
      this.minimap?.setWaypoint?.({
        id: 'lobby',
        label: 'Return Item to Guard Ramon',
        short: 'Guard Ramon',
        floor: 0,
        minX: -16.5,
        maxX: -14.6,
        minZ: 17.5,
        maxZ: 19.5,
      });
    }

    this._renderStep4(isCarrying, this._getNearestTutorialLostItem());
  }

  _renderStep1() {
    if (!this._cardEl) return;
    const isTouch = this._isTouchMode();
    this._lastTouchMode = isTouch;
    this._cardEl.classList.remove('hidden');
    this._cardEl.classList.toggle('tut-touch-mode', isTouch);

    const visualHtml = isTouch
      ? `
        <div class="tut-visual-box tut-visual-touch" aria-hidden="true">
          <div class="tut-touch-glyph tut-glyph-swipe">👆</div>
          <div class="tut-mouse-chip tut-touch-tag">Swipe Screen</div>
        </div>
      `
      : `
        <div class="tut-visual-box" aria-hidden="true">
          <div class="tut-key-cluster">
            <div class="tut-key-row"><kbd class="tut-kbd">↑</kbd></div>
            <div class="tut-key-row"><kbd class="tut-kbd">←</kbd><kbd class="tut-kbd">↓</kbd><kbd class="tut-kbd">→</kbd></div>
          </div>
          <span class="tut-or-badge">OR</span>
          <div class="tut-mouse-chip">🖱️ Drag Mouse</div>
        </div>
      `;

    const titleHtml = isTouch
      ? 'Look Around (Swipe Screen)'
      : 'How to Look Around (Turn Your View)';

    const descHtml = isTouch
      ? 'Slide <strong>one finger anywhere on the open screen</strong> to look left, right, up, and down around the library.'
      : 'New to 3D controls? Press the <strong>Arrow Keys (<kbd>←</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>→</kbd>)</strong> on your keyboard to look left, right, up, and down — or <strong>hold Left-Click and drag your mouse</strong> (on mobile, drag the screen).';

    const pctText = isTouch ? 'Swipe open screen (0%)' : 'Try looking around now (0%)';

    this._cardEl.innerHTML = `
      <div class="tut-card-top">
        <span class="tut-step-pill">🎓 BEGINNER GUIDE • STEP 1 OF 4</span>
        <div class="tut-top-btns">
          <button type="button" class="tut-btn-next" id="tut-next-btn">Next Step →</button>
          <button type="button" class="tut-btn-skip" id="tut-skip-btn" title="Close tutorial">✕</button>
        </div>
      </div>
      <div class="tut-card-body">
        ${visualHtml}
        <div class="tut-copy">
          <h3 class="tut-title">${titleHtml}</h3>
          <p class="tut-desc">${descHtml}</p>
          <div class="tut-progress-wrap">
            <div class="tut-progress-bar"><div class="tut-progress-fill" id="tut-step-fill" style="width: 0%"></div></div>
            <span class="tut-progress-lbl" id="tut-step-pct">${pctText}</span>
          </div>
        </div>
      </div>
    `;
    this._bindCardButtons(2);
  }

  _renderStep2() {
    if (!this._cardEl) return;
    const isTouch = this._isTouchMode();
    this._lastTouchMode = isTouch;
    this._cardEl.classList.remove('hidden');
    this._cardEl.classList.toggle('tut-touch-mode', isTouch);

    const visualHtml = isTouch
      ? `
        <div class="tut-visual-box tut-visual-touch" aria-hidden="true">
          <div class="tut-touch-glyph tut-glyph-stick">🕹️</div>
          <div class="tut-mouse-chip tut-touch-tag">Left Joystick</div>
        </div>
      `
      : `
        <div class="tut-visual-box" aria-hidden="true">
          <div class="tut-key-cluster">
            <div class="tut-key-row"><kbd class="tut-kbd tut-kbd-hi">W</kbd></div>
            <div class="tut-key-row"><kbd class="tut-kbd">A</kbd><kbd class="tut-kbd">S</kbd><kbd class="tut-kbd">D</kbd></div>
          </div>
          <div class="tut-wasd-legend">
            <span><strong>W</strong> Forward</span>
            <span><strong>S</strong> Back</span>
            <span><strong>A/D</strong> Left/Right</span>
          </div>
        </div>
      `;

    const titleHtml = isTouch
      ? 'Walk Around (Left Joystick)'
      : 'How to Walk (<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> Keys)';

    const descHtml = isTouch
      ? 'Drag the <strong>bottom-left joystick</strong> with your thumb to walk forward toward the library glass entrance doors.'
      : 'Use the <strong><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd></strong> keys on the left side of your keyboard to walk! Hold <strong><kbd>W</kbd></strong> right now to walk forward toward the library glass entrance doors (on mobile, drag the bottom-left joystick).';

    const pctText = isTouch ? 'Drag joystick to walk (0%)' : 'Hold W to walk forward (0%)';

    this._cardEl.innerHTML = `
      <div class="tut-card-top">
        <span class="tut-step-pill">🎓 BEGINNER GUIDE • STEP 2 OF 4</span>
        <div class="tut-top-btns">
          <button type="button" class="tut-btn-next" id="tut-next-btn">Next Step →</button>
          <button type="button" class="tut-btn-skip" id="tut-skip-btn" title="Close tutorial">✕</button>
        </div>
      </div>
      <div class="tut-card-body">
        ${visualHtml}
        <div class="tut-copy">
          <h3 class="tut-title">${titleHtml}</h3>
          <p class="tut-desc">${descHtml}</p>
          <div class="tut-progress-wrap">
            <div class="tut-progress-bar"><div class="tut-progress-fill" id="tut-step-fill" style="width: 0%"></div></div>
            <span class="tut-progress-lbl" id="tut-step-pct">${pctText}</span>
          </div>
        </div>
      </div>
    `;
    this._bindCardButtons(3);
  }

  _renderStep3() {
    if (!this._cardEl) return;
    const isTouch = this._isTouchMode();
    this._lastTouchMode = isTouch;
    this._cardEl.classList.remove('hidden');
    this._cardEl.classList.toggle('tut-touch-mode', isTouch);

    const actionBadge = isTouch
      ? '<div class="tut-mouse-chip tut-touch-tag">👆 Tap</div>'
      : '<kbd class="tut-kbd tut-kbd-hi">E</kbd>';

    const descHtml = isTouch
      ? 'Walk through the glass doors to the golden <strong>📍 Pinpoint</strong> (also on your <strong>Radar Map</strong>). Stand near <strong>Guard Ramon</strong> and <strong>tap him or the Interact button</strong>!'
      : 'Walk through the glass entrance doors toward the glowing golden <strong>📍 First Quest Pinpoint</strong> (also shown on your top-right <strong>Radar Map</strong>). Stand near <strong>Guard Ramon</strong> and press <strong><kbd>E</kbd></strong> (or click him) to talk!';

    this._cardEl.innerHTML = `
      <div class="tut-card-top">
        <span class="tut-step-pill">📍 FIRST QUEST • STEP 3 OF 4</span>
        <div class="tut-top-btns">
          <button type="button" class="tut-btn-skip" id="tut-skip-btn" title="Close tutorial">✕</button>
        </div>
      </div>
      <div class="tut-card-body">
        <div class="tut-visual-box" aria-hidden="true">
          <div class="tut-quest-icon-badge">🛡️</div>
          ${actionBadge}
        </div>
        <div class="tut-copy">
          <h3 class="tut-title">Follow the 📍 Pinpoint to Guard Ramon</h3>
          <p class="tut-desc">${descHtml}</p>
        </div>
      </div>
    `;
    this._bindCardButtons(4);
  }

  _renderStep4(isCarrying, targetItem) {
    if (!this._cardEl) return;
    const isTouch = this._isTouchMode();
    this._lastTouchMode = isTouch;
    this._cardEl.classList.remove('hidden');
    this._cardEl.classList.toggle('tut-touch-mode', isTouch);
    const itemName = targetItem ? `${targetItem.icon} ${targetItem.name}` : '🌂 Folded Maroon Umbrella';
    const itemLoc  = targetItem ? targetItem.locationHint : 'Lobby Lounge Coffee Table';

    const actionBadge = isTouch
      ? '<div class="tut-mouse-chip tut-touch-tag">👆 Tap</div>'
      : '<kbd class="tut-kbd tut-kbd-hi">E</kbd>';

    const descHtml = isTouch
      ? (isCarrying
          ? 'Awesome! Follow the <strong>📍 Pinpoint</strong> back to <strong>Guard Ramon</strong>, tap him, and choose <strong>🛡️ Hand Over Lost Item</strong>!'
          : `Follow the <strong>📍 Pinpoint</strong> to the <strong>${itemName}</strong> (${itemLoc}), then <strong>tap it or the Interact button</strong> to pick it up!`)
      : (isCarrying
          ? 'Great job picking it up! Now follow the <strong>📍 Pinpoint</strong> back to <strong>Guard Ramon</strong> at the Entrance Depository Desk, press <strong><kbd>E</kbd></strong>, and click <strong>🛡️ Hand Over Lost Item</strong>!'
          : `Follow the glowing <strong>📍 Pinpoint</strong> through the inner glass doors to the <strong>${itemName}</strong> on the <strong>${itemLoc}</strong>, then press <strong><kbd>E</kbd></strong> (or click it) to pick it up!`);

    this._cardEl.innerHTML = `
      <div class="tut-card-top">
        <span class="tut-step-pill">📍 FIRST QUEST • STEP 4 OF 4</span>
        <div class="tut-top-btns">
          <button type="button" class="tut-btn-skip" id="tut-skip-btn" title="Close tutorial">✕</button>
        </div>
      </div>
      <div class="tut-card-body">
        <div class="tut-visual-box" aria-hidden="true">
          <div class="tut-quest-icon-badge">${isCarrying ? '🛡️' : '🌂'}</div>
          ${actionBadge}
        </div>
        <div class="tut-copy">
          <h3 class="tut-title">${isCarrying ? 'Bring the Item Back to Guard Ramon!' : `Find the ${itemName}`}</h3>
          <p class="tut-desc">${descHtml}</p>
        </div>
      </div>
    `;
    this._bindCardButtons(5);
  }

  _renderStep5() {
    if (!this._cardEl) return;
    const isTouch = this._isTouchMode();
    this._lastTouchMode = isTouch;
    this._cardEl.classList.remove('hidden');
    this._cardEl.classList.toggle('tut-touch-mode', isTouch);

    const descHtml = isTouch
      ? '<em>"Maraming salamat! Tap your <strong>Radar Map</strong> anytime to set a GPS waypoint, explore 1F &amp; 2F, and finish guide quests (<strong>! → ✓</strong>) to unlock the <strong>2F University Museum</strong>!"</em>'
      : '<em>"Maraming salamat for helping at the Depository Desk! You\'ve mastered the controls — <strong>now it\'s time for you to unlock all 21 areas in the library!</strong> Press <strong><kbd>M</kbd></strong> anytime to open your GPS Map, explore both the 1st and 2nd Floors, and talk to all 16 guides (<strong>! → ✓</strong>) to unlock the <strong>2F University Museum</strong>!"</em>';

    this._cardEl.innerHTML = `
      <div class="tut-card-top">
        <span class="tut-step-pill tut-pill-complete">🏆 FIRST QUEST COMPLETE • GUARD RAMON</span>
        <div class="tut-top-btns">
          <button type="button" class="tut-btn-skip" id="tut-skip-btn" title="Close">✕</button>
        </div>
      </div>
      <div class="tut-card-body">
        <div class="tut-visual-box" aria-hidden="true">
          <div class="tut-quest-icon-badge">🎉</div>
        </div>
        <div class="tut-copy">
          <h3 class="tut-title">🛡️ Guard Ramon: "Now Unlock All 21 Library Areas!"</h3>
          <p class="tut-desc">${descHtml}</p>
          <div class="tut-complete-actions">
            <button type="button" class="tut-action-btn tut-action-map" id="tut-open-map-btn">${isTouch ? '🗺️ Open GPS Map' : '🗺️ Open GPS Map [M]'}</button>
            <button type="button" class="tut-action-btn tut-action-done" id="tut-finish-btn">🚀 Start Exploring!</button>
          </div>
        </div>
      </div>
    `;
    this._cardEl.querySelector('#tut-skip-btn')?.addEventListener('click', () => this.stopTutorial());
    this._cardEl.querySelector('#tut-finish-btn')?.addEventListener('click', () => this.stopTutorial());
    this._cardEl.querySelector('#tut-open-map-btn')?.addEventListener('click', () => {
      this.stopTutorial();
      this.minimap?.openFullMap?.();
    });
  }

  _bindCardButtons(nextStep) {
    this._cardEl?.querySelector('#tut-skip-btn')?.addEventListener('click', () => this.stopTutorial());
    this._cardEl?.querySelector('#tut-next-btn')?.addEventListener('click', () => this._setStep(nextStep));
  }

  _attachLoop() {
    if (!this.scene?.onBeforeRenderObservable) return;

    this.scene.onBeforeRenderObservable.add(() => {
      if (this.step === 0 || !this.player) return;

      const engine = this.scene.getEngine();
      const rawDt = engine ? engine.getDeltaTime() / 1000 : 0.016;
      const dt = Math.min(rawDt > 0 ? rawDt : 0.016, 0.05);
      this._pulseTime += dt;

      // Animate 3D beacon
      if (this._beaconRoot && this._beaconRoot.isEnabled()) {
        if (this._beaconDiamond) {
          this._beaconDiamond.rotation.y += dt * 2.2;
          this._beaconDiamond.position.y = 2.40 + Math.sin(this._pulseTime * 3.2) * 0.16;
        }
        if (this._beaconRing) {
          const s = 1.0 + Math.sin(this._pulseTime * 3.0) * 0.14;
          this._beaconRing.scaling.set(s, 1, s);
        }
      }

      // Step 1: Detect camera look rotation
      if (this.step === 1) {
        const curYaw = this.player.rotation?.y ?? 0;
        const curPitch = this.player.rotation?.x ?? 0;
        if (this._lastYaw !== null && this._lastPitch !== null) {
          const dYaw = Math.abs(curYaw - this._lastYaw);
          const dPitch = Math.abs(curPitch - this._lastPitch);
          if (dYaw < 1.5 && dPitch < 1.5) {
            this._lookAccum += dYaw + dPitch;
          }
        }
        this._lastYaw = curYaw;
        this._lastPitch = curPitch;

        const pct = Math.min(100, Math.round((this._lookAccum / 0.34) * 100));
        const fillEl = document.getElementById('tut-step-fill');
        const lblEl  = document.getElementById('tut-step-pct');
        const isTouch = this._isTouchMode();
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (lblEl) {
          lblEl.textContent = pct >= 100
            ? '✓ Great job looking around!'
            : (isTouch ? `Swipe open screen (${pct}%)` : `Try looking around now (${pct}%)`);
        }

        if (pct >= 100) {
          this._setStep(2);
        }
        return;
      }

      // Step 2: Detect player walking
      if (this.step === 2) {
        const pos = this.player.position;
        if (pos && this._lastPos) {
          const d = Math.hypot(pos.x - this._lastPos.x, pos.z - this._lastPos.z);
          if (d > 0.0005 && d < 2.0) {
            this._walkAccum += d;
          }
        }
        if (pos) this._lastPos = pos.clone();

        const pct = Math.min(100, Math.round((this._walkAccum / 1.8) * 100));
        const fillEl = document.getElementById('tut-step-fill');
        const lblEl  = document.getElementById('tut-step-pct');
        const isTouch = this._isTouchMode();
        if (fillEl) fillEl.style.width = `${pct}%`;
        if (lblEl) {
          lblEl.textContent = pct >= 100
            ? '✓ Awesome walking!'
            : (isTouch ? `Drag joystick to walk (${pct}%)` : `Hold W to walk forward (${pct}%)`);
        }

        if (pct >= 100) {
          this._setStep(3);
        }
        return;
      }

      // Step 3: Monitor if player already accepted or picked up a lost item
      if (this.step === 3) {
        const st = this.guardTask?.getStatus?.();
        if (st && (st.accepted || st.carriedCount > 0)) {
          this._setStep(4);
          return;
        }
      }

      // Step 4: Monitor carried vs returned state
      if (this.step === 4) {
        this._updateStep4Target(false);
      }

      // Project 3D Pinpoint to 2D HUD Screen Coordinates for Steps 3 & 4
      if ((this.step === 3 || this.step === 4) && this._targetWorld && this._pinEl) {
        this._updateScreenPinpoint();
      }
    });
  }

  _updateScreenPinpoint() {
    if (!this._targetWorld || !this._pinEl || !this.scene || !this.player || typeof BABYLON === 'undefined') return;
    const engine = this.scene.getEngine();
    if (!engine) return;

    const w = engine.getRenderWidth();
    const h = engine.getRenderHeight();
    if (!w || !h) return;

    const baseY = this._targetWorld.floor === 1 ? 4.2 : 0;
    const worldVec = new BABYLON.Vector3(this._targetWorld.x, baseY + this._targetWorld.y, this._targetWorld.z);
    const camPos = this.player.position;
    const dist = Math.max(1, Math.round(Math.hypot(worldVec.x - camPos.x, worldVec.z - camPos.z)));

    const distEl = document.getElementById('tut-pin-dist');
    if (distEl) distEl.textContent = `${dist}m`;

    // Check if target is in front of or behind the camera
    const toTarget = worldVec.subtract(camPos);
    const forward = this.player.getForwardRay ? this.player.getForwardRay().direction : new BABYLON.Vector3(0, 0, 1);
    const dot = BABYLON.Vector3.Dot(toTarget, forward);

    const viewport = this.player.viewport.toGlobal(w, h);
    const projected = BABYLON.Vector3.Project(
      worldVec,
      BABYLON.Matrix.Identity(),
      this.scene.getTransformMatrix(),
      viewport
    );

    const cssW = window.innerWidth || w;
    const cssH = window.innerHeight || h;
    const scaleX = cssW / w;
    const scaleY = cssH / h;

    let sx = projected.x * scaleX;
    let sy = projected.y * scaleY;

    if (dot < 0) {
      // Target is behind camera -> clamp to bottom/side edge toward target
      sx = cssW - sx;
      sy = cssH - 84;
    }

    const compact = cssH <= 520;
    const padX = compact ? 92 : 140;
    const padTop = compact ? 152 : 145;
    const padBot = 95;
    const clampedX = Math.max(padX, Math.min(cssW - padX, sx));
    const clampedY = Math.max(padTop, Math.min(cssH - padBot, sy));

    this._pinEl.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0)`;
  }
}
