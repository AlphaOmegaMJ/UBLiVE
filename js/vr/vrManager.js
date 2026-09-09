/**
 * vrManager.js — Complete WebXR Subsystem & Locomotion Manager for UBLiVE
 *
 * Implements:
 * - WebXR Experience initialization with OpenXR / Meta Quest / PCVR support
 * - Hybrid Locomotion (Parabolic Teleportation + Smooth Left-Stick Movement)
 * - Motion Controller models, WebXR Hand Tracking, Near Interaction, & Haptics
 * - Dynamic Floor Meshes sync (Ground Floor vs Second Floor)
 * - Continuous Player & Headset synchronization (Quests, Minimap, Stairs, NPCs)
 * - 3D In-Headset Spatial UI (HUD, dialogue, prompts) integration
 */

import { VRUiManager } from './vrUiManager.js?v=11.15';
import { settingsManager } from '../systems/settingsManager.js?v=11.15';

export class VRManager {
  constructor(scene) {
    this.scene = scene;
    this.playerCamera = null;
    this.quest = null;
    this.interactionManager = null;

    this.xr = null;
    this.ui = new VRUiManager(scene);
    this.currentFloor = 0;
    this.isSessionActive = false;

    this.movementFeature = null;
    this.teleportationFeature = null;
    this._groundFloorMeshes = [];
    this._secondFloorMeshes = [];
    this._activeControllers = [];
  }

  /**
   * Initializes the WebXR experience
   * @param {BABYLON.UniversalCamera} playerCamera - Desktop player camera
   * @param {Object} quest - QuestManager instance
   * @param {Object} interactionManager - InteractionManager instance
   * @param {HTMLButtonElement} vrButton - Enter VR UI button
   */
  async init(playerCamera, quest, interactionManager, vrButton) {
    this.playerCamera = playerCamera;
    this.quest = quest;
    this.interactionManager = interactionManager;

    if (!vrButton || !BABYLON.WebXRSessionManager) {
      console.warn('[VRManager] WebXR is not supported in this environment.');
      if (vrButton) {
        vrButton.textContent = 'VR Unavailable';
        vrButton.disabled = true;
      }
      return;
    }

    vrButton.disabled = true;
    vrButton.textContent = 'Checking VR...';

    try {
      const isSupported = await BABYLON.WebXRSessionManager.IsSessionSupportedAsync('immersive-vr');
      if (!isSupported) {
        vrButton.textContent = 'VR Unavailable';
        vrButton.disabled = true;
        return;
      }

      this._cacheFloorMeshes();

      // Create Babylon.js WebXR default experience
      this.xr = await this.scene.createDefaultXRExperienceAsync({
        floorMeshes: this._getFloorMeshesForLevel(0),
        disableTeleportation: false,
        useMultiview: true,
      });

      // Configure Features
      this._setupTeleportation();
      this._setupMovementFeature();
      this._setupHandTracking();
      this._setupControllers();
      this._setupStateObservables();
      this._setupSyncLoop();

      // Initialize In-Headset 3D UI
      this.ui.init(this.xr.baseExperience.camera, this.quest);

      // Wire VR button to launch session
      vrButton.disabled = false;
      vrButton.textContent = 'Enter VR';
      vrButton.addEventListener('click', async () => {
        try {
          await this.xr.baseExperience.enterXRAsync('immersive-vr', 'local-floor');
        } catch (err) {
          console.error('[VRManager] Failed to enter VR session:', err);
        }
      });

      console.log('✅ [VRManager] WebXR Subsystem initialized successfully.');
    } catch (err) {
      console.error('[VRManager] Error during VR initialization:', err);
      vrButton.textContent = 'VR Unavailable';
      vrButton.disabled = true;
    }
  }

  // ─── Floor Mesh Caching ───────────────────────────────────────────────────
  _cacheFloorMeshes() {
    this._groundFloorMeshes = this.scene.meshes.filter(m => {
      const name = m.name || '';
      return name.startsWith('floor_') && !name.includes('_2f') && !name.includes('_fl2');
    });

    this._secondFloorMeshes = this.scene.meshes.filter(m => {
      const name = m.name || '';
      return name.startsWith('floor_') && (name.includes('_2f') || name.includes('_fl2') || m.position.y > 2.0);
    });

    // Fallback if naming is flat
    if (this._secondFloorMeshes.length === 0) {
      this._secondFloorMeshes = this.scene.meshes.filter(m => m.name.startsWith('floor_'));
    }
  }

  _getFloorMeshesForLevel(floorLevel) {
    return floorLevel === 1 ? this._secondFloorMeshes : this._groundFloorMeshes;
  }

  // ─── Teleportation Configuration ──────────────────────────────────────────
  _setupTeleportation() {
    const teleport = this.xr.teleportation;
    if (!teleport) return;

    this.teleportationFeature = teleport;
    teleport.parabolicRayEnabled = true;
    teleport.parabolicCheckRadius = 5;
    teleport.straightRayEnabled = true;
    teleport.rotationEnabled = true; // Snap turn
    teleport.rotationAngle = Math.PI / 6; // 30° snap turn angle
    teleport.backwardsTeleportationDistance = 1.0;

    // Haptic feedback on teleportation complete
    teleport.onAfterCameraTeleport.add(() => {
      this.pulseHaptics(0.35, 30);
      if (this.playerCamera && this.xr.baseExperience.camera) {
        this.playerCamera.position.copyFrom(this.xr.baseExperience.camera.position);
      }
    });
  }

  // ─── Smooth Thumbstick Movement ────────────────────────────────────────────
  _setupMovementFeature() {
    try {
      const fm = this.xr.baseExperience.featuresManager;
      this.movementFeature = fm.enableFeature(BABYLON.WebXRFeatureName.MOVEMENT, 'latest', {
        xrInput: this.xr.input,
        movementSpeed: 0.10,
        rotationSpeed: 0.8,
        movementThreshold: 0.22,
        rotationThreshold: 0.25,
      });
    } catch (e) {
      console.warn('[VRManager] Smooth movement feature not available:', e);
    }
  }

  // ─── WebXR Hand Tracking ──────────────────────────────────────────────────
  _setupHandTracking() {
    try {
      const fm = this.xr.baseExperience.featuresManager;
      fm.enableFeature(BABYLON.WebXRFeatureName.HAND_TRACKING, 'latest', {
        xrInput: this.xr.input,
        jointMeshes: {
          enablePhysics: false
        }
      });
      console.log('🖐️ [VRManager] WebXR Hand Tracking enabled.');
    } catch (e) {
      // Graceful fallback: headset will use standard motion controllers
      console.log('[VRManager] Hand tracking not supported by headset runtime (using controllers).');
    }

    try {
      const fm = this.xr.baseExperience.featuresManager;
      fm.enableFeature(BABYLON.WebXRFeatureName.NEAR_INTERACTION, 'latest', {
        xrInput: this.xr.input,
      });
    } catch (_) {}
  }

  // ─── Controller & Trigger Interaction ─────────────────────────────────────
  _setupControllers() {
    this.scene._activeXRControllers = this._activeControllers;

    this.xr.input.onControllerAddedObservable.add(controller => {
      this._activeControllers.push(controller);

      controller.onMotionControllerInitObservable.add(motionController => {
        // Trigger button listener for interacting with NPCs and 3D UI
        const trigger = motionController.getComponent(BABYLON.WebXRControllerComponent.TRIGGER_TYPE);
        if (trigger) {
          trigger.onButtonStateChangedObservable.add(component => {
            if (component.changes.pressed && component.pressed) {
              this._handleVRTrigger(controller);
            }
          });
        }

        // Squeeze button for toggling In-VR HUD
        const squeeze = motionController.getComponent(BABYLON.WebXRControllerComponent.SQUEEZE_TYPE);
        if (squeeze) {
          squeeze.onButtonStateChangedObservable.add(component => {
            if (component.changes.pressed && component.pressed) {
              if (this.ui.hudMesh) {
                this.ui.hudMesh.setEnabled(!this.ui.hudMesh.isEnabled());
                this.pulseHaptics(0.2, 20);
              }
            }
          });
        }
      });
    });

    this.xr.input.onControllerRemovedObservable.add(controller => {
      const idx = this._activeControllers.indexOf(controller);
      if (idx !== -1) this._activeControllers.splice(idx, 1);
    });
  }

  _handleVRTrigger(controller) {
    // If dialogue board is currently open, let the user close or advance with trigger
    if (this.ui.isDialogueOpen()) {
      return;
    }

    // Check if player is pointing laser at or in close proximity to an NPC
    if (this.interactionManager && this.interactionManager._npcNear && this.interactionManager._nearNPC) {
      this.pulseHaptics(0.5, 45);
      this.interactionManager._onNPCInteract();
    }
  }

  // ─── WebXR State Observables ──────────────────────────────────────────────
  _setupStateObservables() {
    this.xr.baseExperience.onStateChangedObservable.add(state => {
      if (state === BABYLON.WebXRState.IN_XR) {
        this.isSessionActive = true;
        console.log('🥽 [VRManager] Entered WebXR immersive session.');

        // Hide desktop HUD overlays to prevent DOM bleed
        document.body.classList.add('in-webxr-session');
        const desktopHud = document.getElementById('hud');
        if (desktopHud) desktopHud.style.display = 'none';

        // Activate 3D spatial UI
        this.ui.setXRSessionActive(true, this.xr.baseExperience.camera);

        // Notify haptics
        this.pulseHaptics(0.6, 80);
      } else if (state === BABYLON.WebXRState.NOT_IN_XR) {
        this.isSessionActive = false;
        console.log('🚪 [VRManager] Exited WebXR session.');

        // Restore desktop UI
        document.body.classList.remove('in-webxr-session');
        const desktopHud = document.getElementById('hud');
        if (desktopHud) desktopHud.style.display = '';

        // Disable 3D spatial UI
        this.ui.setXRSessionActive(false);

        // Sync position back to desktop camera
        if (this.playerCamera && this.xr.baseExperience.camera) {
          this.playerCamera.position.copyFrom(this.xr.baseExperience.camera.position);
        }
      }
    });
  }

  // ─── Real-Time Headset & Game Engine Sync Loop ─────────────────────────────
  _setupSyncLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      if (!this.isSessionActive || !this.xr?.baseExperience?.camera) return;

      const xrCam = this.xr.baseExperience.camera;

      // Sync headset position into desktop player camera reference so all
      // existing systems (stairs, room visitor, NPC look-at, minimap) function
      if (this.playerCamera) {
        this.playerCamera.position.copyFrom(xrCam.position);
      }

      // Update VR HUD information
      const activeQuest = this.quest?.getActiveQuest?.();
      const progress = this.quest?.getProgress?.();
      const currentSection = this.scene._currentSectionName || 'Main Lobby';
      this.ui.updateHUD(currentSection, activeQuest, progress?.xp || 0);

      // Check proximity prompt for NPCs
      if (this.interactionManager?._npcNear && this.interactionManager?._nearNPC) {
        this.ui.showInteractPrompt(
          this.interactionManager._nearNPC,
          `💬 [Trigger] Talk to ${this.interactionManager._nearNPC.name}`
        );
      } else {
        this.ui.hideInteractPrompt();
      }
    });
  }

  // ─── Dynamic Floor Switching Hook ──────────────────────────────────────────
  onFloorChanged(newFloor, dest, target) {
    this.currentFloor = newFloor;

    // Move WebXR camera rig to destination
    if (this.isSessionActive && this.xr?.baseExperience?.camera && dest) {
      this.xr.baseExperience.camera.position.copyFrom(dest);
    }

    // Swap floor meshes on teleportation feature
    if (this.teleportationFeature) {
      try {
        const floorMeshes = this._getFloorMeshesForLevel(newFloor);
        // Clear old meshes
        const active = this.teleportationFeature._floorMeshes || [];
        for (const m of [...active]) {
          this.teleportationFeature.removeFloorMesh(m);
        }
        // Register new floor meshes
        for (const m of floorMeshes) {
          this.teleportationFeature.addFloorMesh(m);
        }
      } catch (err) {
        console.warn('[VRManager] Failed to update floor meshes for teleportation:', err);
      }
    }
  }

  isInXR() {
    return this.isSessionActive;
  }

  pulseHaptics(intensity = 0.5, durationMs = 50) {
    try {
      for (const ctrl of this._activeControllers) {
        ctrl.motionController?.pulse?.(intensity, durationMs);
      }
    } catch (_) {}
  }
}
