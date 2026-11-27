/**
 * interactionManager.js — Interaction Manager
 * Handles real-time player proximity, click picking, and key interactions
 * across NPCs, OPAC terminals, Bookshelves, Return Carts, and Circulation Desks.
 */

import { showFeedback, showInteractPrompt, hideInteractPrompt, showSectionLabel, showSectionUnlock } from './ui.js?v=12.67';
import { MiniGame } from './miniGame.js?v=11.49';
import {
  isNpcMissionCompleted,
  markNpcMissionCompleted,
  getCompletedNpcMissionCount,
  getTotalNpcMissionCount,
} from './npc/libraryPopulation.js?v=12.67';
import { MISSION_GATED_SECTIONS } from './systems/questSystem.js?v=12.67';
import { showEndingCelebration, hasShownEndingCelebration } from './systems/endingCelebration.js?v=12.69';

const SECTION_RADIUS         = 2.4;
const NPC_RADIUS             = 1.65;
const OBJECT_RADIUS          = 1.50;
const EXHIBIT_RADIUS         = 1.25;
const OBJECT_EDGE_RADIUS     = 0.96;
const SHELF_DESK_EDGE_RADIUS = 1.45;
const EXHIBIT_EDGE_RADIUS    = 1.00;

function _distanceToObject(pp, op, obj) {
  const hw = Number(obj?.halfW) || 0;
  const hd = Number(obj?.halfD) || 0;
  const hasFootprint = hw > 0 || hd > 0;
  const cx = hasFootprint ? Math.max(op.x - hw, Math.min(op.x + hw, pp.x)) : op.x;
  const cz = hasFootprint ? Math.max(op.z - hd, Math.min(op.z + hd, pp.z)) : op.z;
  const dx = cx - pp.x;
  const dz = cz - pp.z;
  return { dx, dz, dist: Math.hypot(dx, dz), cx, cz, hasFootprint };
}

function _segmentsIntersect2D(ax, az, bx, bz, cx, cz, dx, dz) {
  const ccw = (p1x, p1z, p2x, p2z, p3x, p3z) =>
    (p3z - p1z) * (p2x - p1x) > (p2z - p1z) * (p3x - p1x);
  return (ccw(ax, az, cx, cz, dx, dz) !== ccw(bx, bz, cx, cz, dx, dz)) &&
         (ccw(ax, az, bx, bz, cx, cz) !== ccw(ax, az, bx, bz, dx, dz));
}

// Exact Ground Floor building envelope matching floors.js / anchors.js wall centerlines
function _isInsideGroundBuilding(x, z) {
  if (x < -17.50 || x > 17.50 || z > 29.20) return false;
  if (x < 0.50) return z >= 5.00;   // West Lobby & Internet Room South wall (Z = 4.75..5.15)
  if (x < 7.57) return z >= -0.20;  // Central South wing
  return z >= 3.04;                 // East wing South wall (Z = 3.24)
}

// Solid ground-floor interior walls & glass partitions (leaving all doorways wide open)
const GF_WALL_SEGMENTS = [
  // West Lobby glass/concrete partition (X = -11.33); open aluminum main door at Z = 15.05..17.25
  [-11.33,  5.00, -11.33, 15.05],
  [-11.33, 17.25, -11.33, 29.01],
  // Internet Room North partition wall (Z = 10.65); open sliding door at X = -9.18..-7.48
  [-11.33, 10.65,  -9.18, 10.65],
  [ -7.48, 10.65,   0.47, 10.65],
  // Discussion Room 1 South & East glass walls; wide open doorway at Z = 13.10..14.35
  [-17.33,  9.00, -14.58,  9.00],
  [-14.58,  9.00, -14.58, 13.10],
  // North half-height partition behind the 3 front-facing lobby pop-up booths (Z = 24.65)
  [-11.33, 24.65,  -5.55, 24.65],
];

// Solid second-floor glass/wood partitions (leaving Discussion Room 3 doorway X=-3.60..-2.44 & Museum double doorway X=8.55..10.15 clear!)
const SF_WALL_SEGMENTS = [
  [-7.64, 25.55, -3.60, 25.55],
  [-2.44, 25.55, -1.64, 25.55],
  [-1.64, 25.55, -1.64, 28.95],
  // 2F University Museum South Mahogany Wall (Z = 5.30); push-open double doors at X = 8.55..10.15
  [ 0.50,  5.30,  8.55,  5.30],
  [10.15,  5.30, 17.28,  5.30],
];

function _isBlockedByWall(px, pz, tx, tz, floor) {
  if (floor === 1) {
    for (let i = 0; i < SF_WALL_SEGMENTS.length; i++) {
      const [x1, z1, x2, z2] = SF_WALL_SEGMENTS[i];
      if (_segmentsIntersect2D(px, pz, tx, tz, x1, z1, x2, z2)) {
        return true;
      }
    }
    return false;
  }
  if (floor !== 0) return false;
  // Never bleed prompts, clicks, or NPCs across the exterior building walls (Outdoor <-> Indoor)
  if (_isInsideGroundBuilding(px, pz) !== _isInsideGroundBuilding(tx, tz)) {
    return true;
  }
  for (let i = 0; i < GF_WALL_SEGMENTS.length; i++) {
    const [x1, z1, x2, z2] = GF_WALL_SEGMENTS[i];
    if (_segmentsIntersect2D(px, pz, tx, tz, x1, z1, x2, z2)) {
      return true;
    }
  }
  return false;
}

function _isPointInBox(pp, b) {
  return (
    pp.x >= b.minX && pp.x <= b.maxX &&
    pp.z >= b.minZ && pp.z <= b.maxZ &&
    pp.y >= (b.minY ?? -1) && pp.y <= (b.maxY ?? 4.0)
  );
}

function _isPointInSection(pp, section) {
  if (!pp || !section) return false;
  const b = section.bounds || section.root?.metadata?.bounds;
  if (b && _isPointInBox(pp, b)) return true;
  if (Array.isArray(section.extraBounds)) {
    for (const eb of section.extraBounds) {
      if (eb && _isPointInBox(pp, eb)) return true;
    }
  }
  if (b) return false;
  // Fallback to mesh world bounding box when available
  const bb = section.root?.getBoundingInfo?.()?.boundingBox;
  if (bb?.minimumWorld && bb?.maximumWorld) {
    const min = bb.minimumWorld;
    const max = bb.maximumWorld;
    if (max.x > min.x && max.z > min.z) {
      return (
        pp.x >= min.x && pp.x <= max.x &&
        pp.z >= min.z && pp.z <= max.z &&
        Math.abs(pp.y - (min.y + max.y) / 2) <= 2.8
      );
    }
  }
  const sp = section.root?.getAbsolutePosition?.();
  if (!sp || Math.abs(pp.y - sp.y) > 2.8) return false;
  return Math.hypot(pp.x - sp.x, pp.z - sp.z) < SECTION_RADIUS;
}

export class InteractionManager {
  constructor(scene, player, quest) {
    this.scene   = scene;
    this.player  = player;
    this.quest   = quest;
    this.sections = [];
    this.npcs     = [];
    this.interactiveObjects = [];

    this._npcNear = false;
    this._nearNPC = null;
    this._nearObject = null;
    this._dialogueOpen = false;
    this._dialogueOpening = false;
    this._lastCloseTime = -1000;
    this._lastTouchTapTime = -1000;
    this._notifiedGatedSections = new Set();
    this._miniGame = new MiniGame(quest, null);

    this.opacSystem = null;
    this.circulationSystem = null;
    this.shelfBrowser = null;
    this.exhibitReader = null;
    this.bookReturnTask = null;
    this.guardTask = null;

    this._setupClickPicking();
    this._setupProximityLoop();
    this._setupKeyListener();
  }

  registerSections(sections) { this.sections = sections; }
  registerNPCs(npcs) { this.npcs = Array.isArray(npcs) ? [...npcs] : []; }
  addNPCs(npcs) {
    if (!Array.isArray(npcs)) return;
    for (const n of npcs) {
      if (n && !this.npcs.includes(n)) this.npcs.push(n);
    }
  }
  registerInteractiveObjects(objs) { this.interactiveObjects = objs; }

  setOPACSystem(opac) { this.opacSystem = opac; }
  setCirculationSystem(circ) { this.circulationSystem = circ; }
  setShelfBrowser(shelf) { this.shelfBrowser = shelf; }
  setExhibitReader(reader) { this.exhibitReader = reader; }
  setBookReturnTask(task) { this.bookReturnTask = task; }
  setGuardTask(task) { this.guardTask = task; }

  _getActiveFloor() {
    if (this.scene && typeof this.scene._onFloor === 'number') {
      return this.scene._onFloor;
    }
    return (this.player?.position?.y ?? 0) >= 3.2 ? 1 : 0;
  }

  _isNPCOnActiveFloor(npc) {
    if (!npc) return false;
    const activeFloor = this._getActiveFloor();
    const npcFloor = typeof npc.floor === 'number'
      ? npc.floor
      : ((npc.root?.getAbsolutePosition?.().y ?? 0) >= 3.2 ? 1 : 0);
    if (npcFloor !== activeFloor) return false;
    if (npc.collider?.isEnabled && !npc.collider.isEnabled(true)) return false;
    return true;
  }

  _tryInteractPick(hit, { isTouch = false, silentTooFar = false } = {}) {
    if (!hit?.hit || !hit.pickedMesh) return { status: 'none' };

    const mesh = hit.pickedMesh;
    const pp = this.player.position;
    const npcReachBonus = isTouch ? 0.65 : 0.10;
    const objReachBonus = isTouch ? 0.45 : 0.08;

    // 1. Check NPC click/tap (strictly on active floor only)
    const targetNPC = this.npcs.find(n =>
      this._isNPCOnActiveFloor(n) && (
        n.root === mesh ||
        (mesh.isDescendantOf && mesh.isDescendantOf(n.root)) ||
        (n.collider && (mesh === n.collider || (mesh.isDescendantOf && mesh.isDescendantOf(n.collider))))
      )
    );

    if (targetNPC) {
      const np = targetNPC.getWorldPosition ? targetNPC.getWorldPosition() : (targetNPC.collider ? targetNPC.collider.position : targetNPC.root.getAbsolutePosition());
      if (_isBlockedByWall(pp.x, pp.z, np.x, np.z, this._getActiveFloor())) return { status: 'none' };
      const dist = Math.hypot(pp.x - np.x, pp.z - np.z);
      if (dist > NPC_RADIUS + npcReachBonus) {
        const msg = `Step closer to talk to ${targetNPC.name}.`;
        if (!silentTooFar) showFeedback(msg, 'info', 1800);
        return { status: 'too_far', message: msg };
      }
      this._nearNPC = targetNPC;
      this._npcNear = true;
      this._onNPCInteract();
      return { status: 'interacted' };
    }

    // 2. Check metadata on clicked/tapped mesh or ancestors (active floor only)
    let cur = mesh;
    let meta = null;
    while (cur && !meta) {
      if (cur.metadata) meta = cur.metadata;
      cur = cur.parent;
    }

    if (meta) {
      if (meta.type === 'stray_book_2f' && !this.bookReturnTask?.getStatus?.().accepted) {
        return { status: 'none' };
      }
      if (meta.type === 'guard_lost_item' && !this.guardTask?.getStatus?.().accepted) {
        return { status: 'none' };
      }
      const mp = meta.position || mesh.getAbsolutePosition();
      if (Math.abs(pp.y - mp.y) > 2.8) return { status: 'none' };
      const { dist: edgeDist, cx, cz, hasFootprint } = _distanceToObject(pp, mp, meta);
      const refPt = hit.pickedPoint || { x: cx, z: cz };
      if (_isBlockedByWall(pp.x, pp.z, refPt.x, refPt.z, this._getActiveFloor())) return { status: 'none' };
      const pickDist = Math.hypot(pp.x - refPt.x, pp.z - refPt.z);
      const dist = hasFootprint ? edgeDist : Math.min(edgeDist, pickDist);
      const baseRadius = hasFootprint
        ? (meta.type === 'exhibit_popup' ? EXHIBIT_EDGE_RADIUS : OBJECT_EDGE_RADIUS)
        : (meta.type === 'exhibit_popup' ? EXHIBIT_RADIUS : OBJECT_RADIUS);
      const clickReach = baseRadius + objReachBonus;
      if (dist > clickReach) {
        const msg = 'Step closer to interact with this station.';
        if (!silentTooFar) showFeedback(msg, 'info', 1800);
        return { status: 'too_far', message: msg };
      }
      this._handleObjectInteraction(meta);
      return { status: 'interacted' };
    }

    return { status: 'none' };
  }

  /**
   * Handle a mobile screen tap:
   * 1. Forgiving 3D pick at the tapped point (with small finger-radius fallback) to interact with an NPC or station.
   * 2. If already standing right next to an NPC or station, tapping anywhere on the 3D screen triggers that interaction.
   */
  handleScreenTap(clientX, clientY) {
    if (performance.now() - this._lastCloseTime < 250) return false;
    if (this._dialogueOpen || this._dialogueOpening || this.opacSystem?.isOpen || this.shelfBrowser?.isOpen || this.exhibitReader?.isOpen || this.circulationSystem?.isSlipOpen) {
      return false;
    }

    this._lastTouchTapTime = performance.now();

    const engine = this.scene?.getEngine?.();
    const canvas = engine?.getRenderingCanvas?.() || document.getElementById('renderCanvas');
    const rect = canvas?.getBoundingClientRect?.();
    let tooFarMsg = null;

    if (rect && typeof this.scene?.pick === 'function') {
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const sampleOffsets = [
        [0, 0],
        [-16, 0],
        [16, 0],
        [0, -16],
        [0, 16],
      ];
      for (const [ox, oy] of sampleOffsets) {
        const hit = this.scene.pick(localX + ox, localY + oy);
        const res = this._tryInteractPick(hit, { isTouch: true, silentTooFar: true });
        if (res.status === 'interacted') return true;
        if (res.status === 'too_far' && !tooFarMsg) tooFarMsg = res.message;
      }
    }

    // Walking right up to someone / something and tapping the screen anywhere triggers the active prompt!
    if (this._nearNPC || this._nearObject) {
      this._triggerActiveInteraction();
      return true;
    }

    if (tooFarMsg) {
      showFeedback(tooFarMsg, 'info', 1800);
    }
    return false;
  }

  _setupClickPicking() {
    this.scene.onPointerObservable.add(info => {
      if (info.type !== BABYLON.PointerEventTypes.POINTERPICK) return;
      if (info.event?.pointerType === 'touch' || (performance.now() - this._lastTouchTapTime < 260)) return;
      if (this._dialogueOpen || this._dialogueOpening || this.opacSystem?.isOpen || this.shelfBrowser?.isOpen || this.exhibitReader?.isOpen || this.circulationSystem?.isSlipOpen) {
        return;
      }

      // Under Pointer Lock, info.pickInfo uses the frozen pre-lock mouse coords — raycast from viewport center instead!
      let hit = info.pickInfo;
      if (typeof document !== 'undefined' && document.pointerLockElement) {
        const engine = this.scene.getEngine?.();
        if (engine) {
          const centerPick = this.scene.pick(engine.getRenderWidth() / 2, engine.getRenderHeight() / 2);
          if (centerPick?.hit) hit = centerPick;
        }
      }
      if (!hit?.hit || !hit.pickedMesh) return;
      const res = this._tryInteractPick(hit, { isTouch: false });
      if (res.status !== 'none') return;

      const mesh = hit.pickedMesh;
      const pp = this.player.position;

      // 3. If standing directly in front of an NPC on the same floor and clicking their counter/monitor
      if (this._nearNPC && this._isNPCOnActiveFloor(this._nearNPC) && !this._dialogueOpen) {
        const hitPos = hit.pickedPoint || mesh.getAbsolutePosition();
        const np = this._nearNPC.collider ? this._nearNPC.collider.position : this._nearNPC.root.getAbsolutePosition();
        const playerToNpc = Math.hypot(pp.x - np.x, pp.z - np.z);
        if (hitPos && playerToNpc <= NPC_RADIUS + 0.10 && Math.abs(pp.y - hitPos.y) <= 2.8 && Math.hypot(hitPos.x - np.x, hitPos.z - np.z) < 1.50) {
          this._onNPCInteract();
        }
      }
    });
  }

  _setupProximityLoop() {
    this.scene.onBeforeRenderObservable.add(() => {
      const pp = this.player.position;
      const activeFloor = this._getActiveFloor();

      // Section detection using exact room bounding boxes (never bleeds through walls & never shadows sibling zones!)
      let activeSection = null;
      for (const section of this.sections) {
        if (section.root?.isEnabled && !section.root.isEnabled(true)) continue;
        if (_isPointInSection(pp, section)) {
          if (!activeSection) activeSection = section;
          if (!section.visited) {
            this._visitSection(section);
          }
        }
      }
      if (activeSection) {
        this.scene._currentSectionName = activeSection.label;
      } else if (activeFloor === 0) {
        this.scene._currentSectionName = _isInsideGroundBuilding(pp.x, pp.z) ? 'Main Lobby & Reading Hall' : 'UB-LRC Courtyard';
      } else {
        this.scene._currentSectionName = 'Second Floor Reading Hall';
      }

      // Grand Finale Ending: trigger celebratory certificate + confetti when walking through the unlocked 2F Museum doors at 100%!
      if (activeFloor === 1 && pp.z < 4.95 && pp.x >= 0.50 && pp.x <= 17.25 && !hasShownEndingCelebration()) {
        const prog = this.quest?.getProgress?.();
        if (prog && prog.totalSections > 0 && prog.visited >= prog.totalSections) {
          showEndingCelebration(this.scene);
        }
      }

      // Find nearest NPC (strictly active floor & unobstructed by walls)
      let nearestNPC = null;
      let nearestNPCDist = NPC_RADIUS;
      const inSouthCorridor = activeFloor === 0 && pp.y < 3.2 && pp.x <= -5.2 && pp.x >= -12.0 && pp.z < 19.35;
      for (const npc of this.npcs) {
        if (!this._isNPCOnActiveFloor(npc)) continue;
        const np = npc.getWorldPosition ? npc.getWorldPosition() : (npc.collider ? npc.collider.position : npc.root.getAbsolutePosition());
        const npAbsY = npc.getWorldPosition ? np.y : (npc.root?.getAbsolutePosition?.().y ?? 0);
        if (Math.abs(pp.y - npAbsY) > 2.8) continue;
        if (inSouthCorridor && (np.z >= 19.35 || np.x > -5.2)) continue; // Prevent prompts bleeding through corridor walls
        if (_isBlockedByWall(pp.x, pp.z, np.x, np.z, activeFloor)) continue;
        const dist = Math.hypot(pp.x - np.x, pp.z - np.z);
        if (dist < nearestNPCDist) {
          nearestNPCDist = dist;
          nearestNPC = npc;
        }
      }

      // When a visitor approaches close enough to speak with an NPC, have that NPC pause & face them attentively
      for (const npc of this.npcs) {
        if (typeof npc.setPlayerAttention === 'function') {
          npc.setPlayerAttention(npc === nearestNPC ? this.player : null);
        }
      }

      // Find nearest interactive object (active floor & unobstructed by walls)
      // Uses a gentle camera-gaze preference for adjacent pop-up exhibit booths so the booth
      // the visitor is actually facing wins over a neighboring table to their side.
      let nearestObj = null;
      let nearestObjDist = Infinity;
      let nearestObjScore = Infinity;
      let fwdX = 0;
      let fwdZ = 0;
      if (this.player?.getDirection && typeof BABYLON !== 'undefined' && BABYLON.Axis?.Z) {
        try {
          const dir = this.player.getDirection(BABYLON.Axis.Z);
          const len = Math.hypot(dir.x, dir.z);
          if (len > 0.001) { fwdX = dir.x / len; fwdZ = dir.z / len; }
        } catch (_) {}
      } else if (this.player?.rotation && typeof this.player.rotation.y === 'number') {
        fwdX = Math.sin(this.player.rotation.y);
        fwdZ = Math.cos(this.player.rotation.y);
      }

      const bookReturnAccepted = Boolean(this.bookReturnTask?.getStatus?.().accepted);
      const guardTaskAccepted = Boolean(this.guardTask?.getStatus?.().accepted);

      for (const obj of this.interactiveObjects) {
        if (obj.mesh?.isEnabled && !obj.mesh.isEnabled(true)) continue;
        if (obj.type === 'stray_book_2f' && !bookReturnAccepted) continue;
        if (obj.type === 'guard_lost_item' && !guardTaskAccepted) continue;
        if (inSouthCorridor && obj.type === 'circulation_desk') continue; // Never show circulation desk in south corridor
        const op = obj.position || (obj.mesh ? obj.mesh.getAbsolutePosition() : null);
        if (!op) continue;
        const objFloor = op.y >= 3.2 ? 1 : 0;
        if (objFloor !== activeFloor || Math.abs(pp.y - op.y) > 2.8) continue;
        if (inSouthCorridor && (op.z >= 19.35 || op.x > -5.2)) continue;
        const { dx, dz, dist, cx, cz, hasFootprint } = _distanceToObject(pp, op, obj);
        if (_isBlockedByWall(pp.x, pp.z, cx, cz, activeFloor)) continue;
        const isShelfOrDesk = obj.type === 'bookshelf' || obj.type === 'circulation_desk' || obj.type === 'opac_kiosk' || obj.type === 'return_cart';
        const maxRadius = hasFootprint
          ? (obj.type === 'exhibit_popup' ? EXHIBIT_EDGE_RADIUS : (isShelfOrDesk ? SHELF_DESK_EDGE_RADIUS : OBJECT_EDGE_RADIUS))
          : (obj.type === 'exhibit_popup' ? EXHIBIT_RADIUS : OBJECT_RADIUS);
        if (dist >= maxRadius) continue;

        let score = dist;
        if (dist > 0.05 && (fwdX !== 0 || fwdZ !== 0)) {
          const dot = (dx * fwdX + dz * fwdZ) / dist;
          // Do not prompt for objects strictly behind the visitor's back
          if (dot < -0.15) continue;
          if (obj.type === 'exhibit_popup') {
            if (dot > 0.35) {
              score -= dot * 0.55; // Prefer the booth the visitor is facing
            } else if (dot < 0) {
              score += Math.abs(dot) * 1.1;
            }
          }
        }
        if (score < nearestObjScore) {
          nearestObjScore = score;
          nearestObjDist = dist;
          nearestObj = obj;
        }
      }

      // Auto-recovery: if dialogue is marked open (and not currently opening asynchronously) but overlay element does not exist
      if (this._dialogueOpen && !this._dialogueOpening && !document.getElementById('dialogue-overlay') && !this.scene?._vrManager?.isInXR()) {
        this._dialogueOpen = false;
        this.npcs.forEach(n => {
          if (n.isInteracting && typeof n.endInteraction === 'function') {
            n.endInteraction();
          }
        });
      }

      // Update active targets and prompts
      if (this._dialogueOpen || this._dialogueOpening || this.opacSystem?.isOpen || this.shelfBrowser?.isOpen || this.exhibitReader?.isOpen || this.circulationSystem?.isSlipOpen) {
        hideInteractPrompt();
        return;
      }

      const heldBook = this.circulationSystem?.getHeldBook?.();
      const returnStatus = this.bookReturnTask?.getStatus?.() || null;

      // Always prioritize a same-floor NPC when in range
      if (nearestNPC && (nearestNPCDist <= nearestObjDist || nearestObj?.type === 'circulation_desk')) {
        this._npcNear = true;
        this._nearNPC = nearestNPC;
        this._nearObject = null;
        const isStaffBorrow = nearestNPC.name.includes('Ebreo') || nearestNPC.name.includes('Magpantay') || nearestNPC.name.includes('Javier') || nearestNPC.name.includes('Navarro') || nearestNPC.name.includes('Villanueva');
        const areaMission = nearestNPC.npcData?.mission || null;
        const guardStatus = this.guardTask?.getStatus?.() || null;
        if (nearestNPC.npcData?.taskType === 'book_return_2f' && returnStatus) {
          if (returnStatus.carriedCount > 0) {
            showInteractPrompt(`[E] Return ${returnStatus.carriedCount} Book${returnStatus.carriedCount === 1 ? '' : 's'} to ${nearestNPC.name}`);
          } else if (heldBook) {
            showInteractPrompt(`[E] Borrow "${heldBook.title}" with ${nearestNPC.name}`);
          } else if (!returnStatus.allReturned) {
            showInteractPrompt(`[E] Talk to ${nearestNPC.name} • Book Return Task`);
          } else {
            showInteractPrompt(`[E] Talk to ${nearestNPC.name}`);
          }
        } else if (nearestNPC.npcData?.taskType === 'guard_lost_found' && guardStatus) {
          if (guardStatus.carriedCount > 0) {
            showInteractPrompt(`[E] Hand Over ${guardStatus.carriedCount} Lost Item${guardStatus.carriedCount === 1 ? '' : 's'} to ${nearestNPC.name}`);
          } else if (!guardStatus.allReturned) {
            showInteractPrompt(`[E] Greet ${nearestNPC.name} • Lost & Found Task`);
          } else {
            showInteractPrompt(`[E] Greet ${nearestNPC.name}`);
          }
        } else if (nearestNPC.npcData?.welcomeOnly) {
          showInteractPrompt(`[E] Greet ${nearestNPC.name}`);
        } else if (heldBook && isStaffBorrow) {
          showInteractPrompt(`[E] Borrow "${heldBook.title}" with ${nearestNPC.name}`);
        } else if (nearestNPC.borrowMissionId && !isNpcMissionCompleted(nearestNPC.borrowMissionId)) {
          showInteractPrompt(`[E] Talk to ${nearestNPC.name} • Borrow a Book Mission`);
        } else if (areaMission && !isNpcMissionCompleted(areaMission.id)) {
          showInteractPrompt(`[E] Talk to ${nearestNPC.name} • Mission`);
        } else {
          showInteractPrompt(`[E] Talk to ${nearestNPC.name}`);
        }
      } else if (nearestObj) {
        this._npcNear = false;
        this._nearNPC = null;
        this._nearObject = nearestObj;

        if (nearestObj.type === 'opac_kiosk') {
          showInteractPrompt('[E] Search OPAC Catalog & Request Books');
        } else if (nearestObj.type === 'bookshelf') {
          const shelfLbl = nearestObj.label || nearestObj.name || 'Bookshelf';
          const shelfCat = nearestObj.category ? ` (${nearestObj.category})` : '';
          showInteractPrompt(`[E] Browse ${shelfLbl}${shelfCat}`);
        } else if (nearestObj.type === 'stray_book_2f') {
          if (returnStatus && returnStatus.carriedCount >= returnStatus.maxCarry) {
            showInteractPrompt(`[E] Hands Full (${returnStatus.carriedCount}/${returnStatus.maxCarry}) — Return Books to 2F Circulation Desk`);
          } else {
            const c = returnStatus ? `${returnStatus.carriedCount}/${returnStatus.maxCarry}` : '0/5';
            showInteractPrompt(`[E] Pick Up "${nearestObj.title}" (${c} carried)`);
          }
        } else if (nearestObj.type === 'guard_lost_item') {
          showInteractPrompt(`[E] Pick Up ${nearestObj.name}`);
        } else if (nearestObj.type === 'return_cart') {
          const borrowedCount = this.circulationSystem?.getBorrowedBooks?.()?.length || 0;
          if (borrowedCount > 0) {
            showInteractPrompt(`[E] Return ${borrowedCount} Borrowed Book${borrowedCount === 1 ? '' : 's'} at Book Return Cart`);
          } else {
            showInteractPrompt('[E] Sort Returned Books (Dewey Decimal Challenge)');
          }
        } else if (nearestObj.type === 'circulation_desk') {
          if (activeFloor === 1 && returnStatus && returnStatus.carriedCount > 0) {
            showInteractPrompt(`[E] Return ${returnStatus.carriedCount} Book${returnStatus.carriedCount === 1 ? '' : 's'} at 2F Circulation Desk`);
          } else if (heldBook) {
            showInteractPrompt(`[E] Borrow "${heldBook.title}" at ${nearestObj.name || 'Circulation Counter'}`);
          } else if (activeFloor === 0) {
            showInteractPrompt('[E] Talk to Mrs. Paulita A. Javier (Chief Librarian)');
          } else {
            showInteractPrompt('[E] Talk to Ms. Marisol D. Villanueva (2F Circulation Desk)');
          }
        } else {
          showInteractPrompt(nearestObj.prompt || '[E] Interact');
        }
      } else {
        this._npcNear = false;
        this._nearNPC = null;
        this._nearObject = null;
        hideInteractPrompt();
      }
    });
  }

  _triggerActiveInteraction() {
    // Debounce: prevent rapid reopening within 250ms of closing
    if (performance.now() - this._lastCloseTime < 250) {
      return;
    }

    if (this._dialogueOpen) {
      const closeBtn = document.getElementById('dialogue-close-btn');
      if (closeBtn) closeBtn.click();
      return;
    }

    if (this.opacSystem?.isOpen) {
      this.opacSystem.close();
      return;
    }

    if (this.shelfBrowser?.isOpen) {
      this.shelfBrowser.close();
      return;
    }

    if (this.exhibitReader?.isOpen) {
      this.exhibitReader.close();
      return;
    }

    if (this.circulationSystem?.isSlipOpen) {
      this.circulationSystem.closeSlipModal();
      return;
    }

    if (this._nearNPC) {
      this._onNPCInteract();
      return;
    }

    if (this._nearObject) {
      this._handleObjectInteraction(this._nearObject);
      return;
    }

    // Fallback proximity check in case E was pressed right on the boundary (active floor & unobstructed by walls)
    const pp = this.player?.position;
    const activeFloor = this._getActiveFloor();
    if (pp && this.npcs?.length) {
      let bestNPC = null;
      let bestDist = NPC_RADIUS + 0.05;
      const inSouthCorridor = pp.y < 3.2 && pp.x <= -5.2 && pp.x >= -12.0 && pp.z < 19.35;
      for (const npc of this.npcs) {
        if (!this._isNPCOnActiveFloor(npc)) continue;
        const np = npc.getWorldPosition ? npc.getWorldPosition() : (npc.collider ? npc.collider.position : npc.root.getAbsolutePosition());
        const npAbsY = npc.getWorldPosition ? np.y : (npc.root?.getAbsolutePosition?.().y ?? 0);
        if (Math.abs(pp.y - npAbsY) > 3.2) continue;
        if (inSouthCorridor && (np.z >= 19.35 || np.x > -5.2)) continue;
        if (_isBlockedByWall(pp.x, pp.z, np.x, np.z, activeFloor)) continue;
        const d = Math.hypot(pp.x - np.x, pp.z - np.z);
        if (d < bestDist) {
          bestDist = d;
          bestNPC = npc;
        }
      }
      if (bestNPC) {
        this._nearNPC = bestNPC;
        this._npcNear = true;
        this._onNPCInteract();
        return;
      }
    }

    if (pp && this.interactiveObjects?.length) {
      let fwdX = 0;
      let fwdZ = 0;
      if (this.player?.getDirection && typeof BABYLON !== 'undefined' && BABYLON.Axis?.Z) {
        try {
          const dir = this.player.getDirection(BABYLON.Axis.Z);
          const len = Math.hypot(dir.x, dir.z);
          if (len > 0.001) { fwdX = dir.x / len; fwdZ = dir.z / len; }
        } catch (_) {}
      } else if (this.player?.rotation && typeof this.player.rotation.y === 'number') {
        fwdX = Math.sin(this.player.rotation.y);
        fwdZ = Math.cos(this.player.rotation.y);
      }

      let bestObj = null;
      let bestDist = Infinity;
      for (const obj of this.interactiveObjects) {
        if (obj.mesh?.isEnabled && !obj.mesh.isEnabled(true)) continue;
        const op = obj.position || (obj.mesh ? obj.mesh.getAbsolutePosition() : null);
        if (!op) continue;
        const objFloor = op.y >= 3.2 ? 1 : 0;
        if (objFloor !== activeFloor || Math.abs(pp.y - op.y) > 3.2) continue;
        const { dx, dz, dist: d, cx, cz, hasFootprint } = _distanceToObject(pp, op, obj);
        if (_isBlockedByWall(pp.x, pp.z, cx, cz, activeFloor)) continue;
        const isShelfOrDesk = obj.type === 'bookshelf' || obj.type === 'circulation_desk' || obj.type === 'opac_kiosk' || obj.type === 'return_cart';
        const baseRadius = hasFootprint
          ? (obj.type === 'exhibit_popup' ? EXHIBIT_EDGE_RADIUS : (isShelfOrDesk ? SHELF_DESK_EDGE_RADIUS : OBJECT_EDGE_RADIUS))
          : (obj.type === 'exhibit_popup' ? EXHIBIT_RADIUS : OBJECT_RADIUS);
        const limit = baseRadius + 0.04;
        if (d >= limit) continue;
        if (d > 0.05 && (fwdX !== 0 || fwdZ !== 0)) {
          const dot = (dx * fwdX + dz * fwdZ) / d;
          if (dot < -0.15) continue;
        }
        if (d < bestDist) {
          bestDist = d;
          bestObj = obj;
        }
      }
      if (bestObj) {
        this._handleObjectInteraction(bestObj);
      }
    }
  }

  _setupKeyListener() {
    window.addEventListener('keydown', e => {
      if (e.repeat) return;
      if (e.code === 'KeyE' || e.key?.toLowerCase() === 'e') {
        e.preventDefault();
        this._triggerActiveInteraction();
      }
    });

    // Also allow clicking directly on the on-screen [E] prompt badge!
    const promptEl = document.getElementById('interact-prompt');
    if (promptEl) {
      promptEl.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        this._triggerActiveInteraction();
      });
    }
  }

  _handleObjectInteraction(meta) {
    if (!meta) return;

    if (meta.type === 'opac_kiosk') {
      if (this.opacSystem) {
        this.opacSystem.open();
      }
    } else if (meta.type === 'bookshelf') {
      if (this.shelfBrowser) {
        this.shelfBrowser.open(meta);
      }
    } else if (meta.type === 'stray_book_2f') {
      if (this.bookReturnTask) {
        this.bookReturnTask.pickupBook(meta);
      }
    } else if (meta.type === 'guard_lost_item') {
      if (this.guardTask) {
        this.guardTask.pickupItem(meta);
      }
    } else if (meta.type === 'return_cart') {
      const borrowedCount = this.circulationSystem?.getBorrowedBooks?.()?.length || 0;
      if (borrowedCount > 0) {
        this.circulationSystem.returnAllBorrowedBooks();
      } else {
        this._miniGame.start('dewey_sort_game', result => {
          if (result.passed) {
            this.quest?.awardXP?.(80, 'Dewey Decimal Sorter Master');
          }
        });
      }
    } else if (meta.type === 'circulation_desk') {
      const heldBook = this.circulationSystem?.getHeldBook?.();
      const activeFloor = this._getActiveFloor();
      const returnStatus = this.bookReturnTask?.getStatus?.();
      if (activeFloor === 1 && returnStatus && returnStatus.carriedCount > 0) {
        const sfLibrarian = this.npcs.find(n => this._isNPCOnActiveFloor(n) && n.npcData?.taskType === 'book_return_2f');
        if (sfLibrarian) {
          this._nearNPC = sfLibrarian;
          this._npcNear = true;
          this._onNPCInteract();
          return;
        }
      }
      if (heldBook) {
        this.circulationSystem.startBorrowWorkflow(meta.name || 'Circulation Counter');
      } else {
        const sameFloorChief = this.npcs.find(n => this._isNPCOnActiveFloor(n) && n.npcData?.taskType === 'book_return_2f')
          || this.npcs.find(n => this._isNPCOnActiveFloor(n) && n.name.includes('Javier'))
          || this.npcs.find(n => this._isNPCOnActiveFloor(n));
        if (sameFloorChief) {
          this._nearNPC = sameFloorChief;
          this._npcNear = true;
          this._onNPCInteract();
        } else {
          showFeedback(`${meta.name || 'Circulation Counter'}: Pick up an available book from the stacks to borrow or return here.`, 'info', 3500);
        }
      }
    } else if (meta.type === 'exhibit_popup') {
      if (this.exhibitReader && meta.exhibitId) {
        this.exhibitReader.open(meta.exhibitId, {
          tab: meta.initialTab,
          bookIdx: meta.initialBookIdx,
        });
      }
    } else if (meta.type === 'outdoor_study_area') {
      showFeedback('📖 Outdoor LRC Study Commons: You sit down to review research materials in the fresh campus breeze.', 'info', 4000);
      this.quest?.awardXP?.(25, '');
    }
  }

  _visitSection(section) {
    this.scene._currentSectionName = section.label;
    const gate = MISSION_GATED_SECTIONS[section.id];
    if (gate && !isNpcMissionCompleted(gate.missionId)) {
      if (!this._notifiedGatedSections.has(section.id)) {
        this._notifiedGatedSections.add(section.id);
        showSectionLabel(section.label);
        showFeedback(`❗ Finish ${gate.npcName}'s mission to unlock ${section.label}`, 'info', 4200);
      }
      return;
    }

    section.visited = true;
    showSectionLabel(section.label);
    const newlyVisited = this.quest.markSectionVisited(section.id);
    if (newlyVisited !== false) {
      showSectionUnlock(section.label);
    }
    this._miniGame.notifySectionVisit(section.id);
    if (this.scene._vrManager) {
      this.scene._vrManager.pulseHaptics(0.3, 35);
    }
  }

  _unlockSectionsForNPC(npc) {
    if (!npc || !this.quest?.markSectionVisited) return;
    let ids = Array.isArray(npc.npcData?.sectionIds) ? npc.npcData.sectionIds : null;
    if (!ids) {
      const nm = npc.name || '';
      if (nm.includes('Javier')) ids = ['lobby', 'periodicals'];
      else if (nm.includes('Magpantay')) ids = ['technical_room'];
      else if (nm.includes('Ebreo')) ids = [];
      else ids = [];
    }
    let unlockedLabel = null;
    for (const id of ids) {
      const gate = MISSION_GATED_SECTIONS[id];
      if (gate && !isNpcMissionCompleted(gate.missionId)) continue;
      const newlyVisited = this.quest.markSectionVisited(id);
      const sec = this.sections.find(s => s.id === id);
      if (sec) sec.visited = true;
      if (newlyVisited !== false) {
        this._miniGame?.notifySectionVisit?.(id);
        if (!unlockedLabel) unlockedLabel = sec?.label || npc.npcData?.area || id;
      }
    }
    if (unlockedLabel) {
      showSectionUnlock(unlockedLabel);
    }
  }

  _onNPCInteract() {
    if (this._dialogueOpen || this._dialogueOpening) return;
    if (performance.now() - this._lastCloseTime < 250) return;
    this._dialogueOpen = true;
    this._dialogueOpening = true;
    hideInteractPrompt();

    // Release pointer lock so the player can see and use their mouse cursor in the dialogue
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }

    const activeNPC = this._nearNPC;
    if (activeNPC && typeof activeNPC.startInteraction === 'function') {
      activeNPC.startInteraction(this.player);
    }
    // Talking to any area NPC or librarian automatically unlocks their section in the Explorer checklist!
    this._unlockSectionsForNPC(activeNPC);

    showLibrarianDialogue(
      activeNPC,
      this.quest,
      this._miniGame,
      this.scene,
      this.circulationSystem,
      this.bookReturnTask,
      this.guardTask,
      () => {
        this._dialogueOpening = false;
      },
      () => {
        this._dialogueOpening = false;
        this._dialogueOpen = false;
        this._lastCloseTime = performance.now();
        if (activeNPC && typeof activeNPC.endInteraction === 'function') {
          activeNPC.endInteraction();
        }
      }
    ).catch(err => {
      console.error('[InteractionManager] Dialogue error:', err);
      this._dialogueOpening = false;
      this._dialogueOpen = false;
    });
  }
}

// ─── Librarian & Area NPC Dialogue ────────────────────────────────────────────
async function showLibrarianDialogue(activeNPCOrName, quest, miniGame, scene, circulationSystem, bookReturnTask, guardTask, onReady, onClose) {
  const activeNPC   = (activeNPCOrName && typeof activeNPCOrName === 'object') ? activeNPCOrName : null;
  const speakerName = activeNPC?.name ?? (typeof activeNPCOrName === 'string' ? activeNPCOrName : 'Library Staff');
  const npcData     = activeNPC?.npcData || null;

  let progress = { visited: 0, totalSections: 20, completedQuestCount: 0, totalQuestCount: 10, completed: false };
  try {
    if (quest?.getProgress) progress = quest.getProgress();
  } catch (e) {
    console.warn('[InteractionManager] quest.getProgress fallback:', e);
  }

  const activeQuest = quest?.getActiveQuest?.() || null;
  const heldBook    = circulationSystem?.getHeldBook?.() || null;

  let linkedGame = null;
  try {
    if (!npcData && activeQuest && !activeQuest.completed && miniGame?.getGameForQuest) {
      linkedGame = await miniGame.getGameForQuest(activeQuest.id);
    }
  } catch (e) {
    console.warn('[InteractionManager] miniGame.getGameForQuest fallback:', e);
  }

  const isWelcomeOnly   = Boolean(npcData?.welcomeOnly);
  const isGuardTaskNPC  = npcData?.taskType === 'guard_lost_found' && Boolean(guardTask);
  const guardStatus     = isGuardTaskNPC ? guardTask.getStatus() : null;
  const isBookReturnNPC = npcData?.taskType === 'book_return_2f' && Boolean(bookReturnTask);
  const returnStatus    = isBookReturnNPC ? bookReturnTask.getStatus() : null;
  const isIntroQuest    = !npcData && activeQuest?.type === 'main_quest_intro';
  const showGameBtn     = !npcData && Boolean(linkedGame) && !isIntroQuest;
  const isChiefLibrarian = !npcData && speakerName.includes('Javier');
  const circStatus       = circulationSystem?.getStatus?.() || {
    heldBook: null,
    borrowedBooks: [],
    borrowedCount: 0,
    maxBorrow: 2,
    missionCompleted: false,
  };
  const canBorrowHere    = !isWelcomeOnly && Boolean(heldBook) && (!npcData || speakerName.includes('Navarro') || isBookReturnNPC);

  const buildBorrowedListHtml = (st) => {
    if (!st.borrowedBooks.length) {
      return `<p class="dialogue-mission-prompt" style="margin:6px 0 4px;">No active books checked out yet. Pick up any available book from a 1F/2F bookshelf, request one at OPAC, or use <strong>Pick a Book to Borrow</strong> below!</p>`;
    }
    return `
      <div class="dialogue-sublist-hdr">📚 Your Active Library Loans (${st.borrowedCount} / ${st.maxBorrow})</div>
      <ul class="dialogue-book-list">
        ${st.borrowedBooks.map(b => `
          <li style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span>📖 <strong>${b.title}</strong> <span>(Due ${b.dueDate})</span></span>
            <button type="button" class="dialogue-close dialogue-return-loan-btn" data-return-loan-id="${b.id}" style="padding:3px 10px;font-size:0.74rem;min-height:auto;">↩ Return</button>
          </li>
        `).join('')}
      </ul>
    `;
  };

  let dialogue = '';
  let missionBlockHtml = '';
  const areaMission = npcData?.mission || null;
  const missionDone = areaMission ? isNpcMissionCompleted(areaMission.id) : false;

  const buildGuardTaskChecklistHtml = (st) => {
    const carriedSection = st.carriedItems.length
      ? `
        <div class="dialogue-sublist-hdr">🎒 Carrying in Hand — Ready to Log (${st.carriedCount})</div>
        <ul class="dialogue-book-list">
          ${st.carriedItems.map(it => `<li>${it.icon} <strong>${it.name}</strong> <span>(${it.locationHint})</span></li>`).join('')}
        </ul>
      `
      : '';
    const missingSection = st.remainingItems.length
      ? `
        <div class="dialogue-sublist-hdr">📍 Still Missing Around 1F (${st.remainingCount} remaining)</div>
        <ul class="dialogue-book-list">
          ${st.remainingItems.map(it => `<li>${it.icon} <strong>${it.name}</strong> <span>— ${it.locationHint}</span></li>`).join('')}
        </ul>
      `
      : `
        <div class="dialogue-sublist-hdr is-all-clear">✅ All ${st.totalItems} Ground Floor Belongings Safely Logged!</div>
      `;
    return carriedSection + missingSection;
  };

  const buildBookReturnChecklistHtml = (st) => {
    const carriedHtml = st.carriedBooks.length
      ? `
        <div class="dialogue-sublist-hdr">🎒 Carrying in Arms (${st.carriedCount} / ${st.maxCarry})</div>
        <ul class="dialogue-book-list">
          ${st.carriedBooks.map(b => `<li>📖 <strong>${b.title}</strong> <span>(${b.tableLabel})</span></li>`).join('')}
        </ul>
      `
      : '';
    const remainingHtml = st.remainingOnTables > 0
      ? `<p class="dialogue-mission-prompt" style="margin:6px 0 4px;">📍 <strong>${st.remainingOnTables} book${st.remainingOnTables === 1 ? '' : 's'} still left on 2F tables</strong> — check the <strong>East/West Golden-Oak tables</strong> and <strong>White Faculty tables</strong> and press <strong>[E]</strong> to pick them up.</p>`
      : `<div class="dialogue-sublist-hdr is-all-clear">🏆 Every Second Floor Reading Table Is Spotless!</div>`;
    return carriedHtml + remainingHtml;
  };

  if (isGuardTaskNPC && guardStatus) {
    const lines = Array.isArray(npcData.greeting) ? npcData.greeting : [String(npcData.greeting || '')];
    dialogue = guardStatus.returnedCount > 0 && guardStatus.carriedCount === 0
      ? `
        <p><strong>Maraming salamat</strong> for helping out at the Entrance Depository Desk!</p>
        <p>You completed your first quest — <strong>now it's time for you to unlock all 21 areas in the library!</strong> Walk through every room across the 1st and 2nd Floors, press <strong>[M]</strong> anytime to open your GPS Map, and talk to all 16 library guides (<strong>! → ✓</strong>) to unlock the <strong>2F University of Batangas Museum</strong>!</p>
      `
      : lines.map(line => `<p>${line}</p>`).join('');
    if (guardStatus.allReturned && guardStatus.carriedCount === 0) {
      missionBlockHtml = `
        <div class="dialogue-mission-done">
          <div class="dialogue-mission-badge">🛡️ First Quest Complete — Time to Unlock All 21 Library Areas!</div>
          <p class="dialogue-mission-after">Maraming salamat! Every forgotten item on the Ground Floor is safe at the Depository Desk. Now go explore and unlock all 21 areas across the 1st and 2nd Floors!</p>
        </div>
      `;
    } else {
      missionBlockHtml = `
        <div class="dialogue-mission-card" id="dialogue-guard-task-card">
          <div class="dialogue-mission-head">
            <span class="dialogue-mission-kicker">🛡️ DEPOSITORY LOST &amp; FOUND</span>
            <span class="dialogue-mission-xp">ENTRANCE</span>
          </div>
          <div class="dialogue-book-stats" id="dialogue-guard-stats">
            <span>Carrying: <strong>${guardStatus.carriedCount}</strong></span>
            <span>Logged: <strong>${guardStatus.returnedCount} / ${guardStatus.totalItems}</strong></span>
            <span>Missing: <strong>${guardStatus.remainingCount}</strong></span>
          </div>
          <div id="dialogue-guard-list-wrap">${buildGuardTaskChecklistHtml(guardStatus)}</div>
          <p class="dialogue-book-rule">💡 Walk up to any forgotten item on a Ground Floor table and press <strong>[E]</strong> to pick it up — returning even <strong>1 item</strong> completes your first quest!</p>
          <div class="dialogue-mission-feedback" id="dialogue-guard-feedback" role="status"></div>
        </div>
      `;
    }
  } else if (isWelcomeOnly) {
    const lines = Array.isArray(npcData.greeting) ? npcData.greeting : [String(npcData.greeting || '')];
    dialogue = lines.map(line => `<p>${line}</p>`).join('');
    missionBlockHtml = `
      <div class="dialogue-mission-card dialogue-desk-card">
        <div class="dialogue-mission-head">
          <span class="dialogue-mission-kicker">🛡️ ENTRANCE WELCOME</span>
          <span class="dialogue-mission-xp">UB-LRC</span>
        </div>
        <div class="dialogue-mission-title">Welcome to the UB Learning Resource Center!</div>
        <p class="dialogue-mission-prompt">
          Feel right at home — step through the glass doors ahead to explore our reading halls, study rooms, and collections at your own pace. Wishing you a great day!
        </p>
      </div>
    `;
  } else if (canBorrowHere && !(isBookReturnNPC && returnStatus?.carriedCount > 0)) {
    dialogue = `
      <p>I see you have <strong>"${heldBook.title}"</strong> (${heldBook.callNumber}) ready to borrow!</p>
      <p>As a reminder: General circulation items can be borrowed for <strong>overnight / 7-day academic reading</strong>. Please present your student credentials to approve the circulation slip.</p>
    `;
  } else if (isBookReturnNPC && returnStatus) {
    const lines = Array.isArray(npcData.greeting) ? npcData.greeting : [String(npcData.greeting || '')];
    dialogue = lines.map(line => `<p>${line}</p>`).join('');
    if (returnStatus.allReturned && returnStatus.carriedCount === 0) {
      missionBlockHtml = `
        <div class="dialogue-mission-done">
          <div class="dialogue-mission-badge">🏆 All ${returnStatus.totalBooks} Reading Table Books Returned!</div>
          <p class="dialogue-mission-after">Every single Second Floor study table is spotless thanks to you! You earned the Master Shelver bonus.</p>
        </div>
      `;
    } else {
      missionBlockHtml = `
        <div class="dialogue-mission-card" id="dialogue-book-return-card">
          <div class="dialogue-mission-head">
            <span class="dialogue-mission-kicker">📚 2F TABLE BOOK COLLECTION</span>
            <span class="dialogue-mission-xp">TASK</span>
          </div>
          <div class="dialogue-book-stats" id="dialogue-book-stats">
            <span>Carrying: <strong>${returnStatus.carriedCount} / ${returnStatus.maxCarry}</strong></span>
            <span>Returned: <strong>${returnStatus.returnedCount} / ${returnStatus.totalBooks}</strong></span>
            <span>Left on Tables: <strong>${returnStatus.remainingOnTables}</strong></span>
          </div>
          <div id="dialogue-book-list-wrap">${buildBookReturnChecklistHtml(returnStatus)}</div>
          <p class="dialogue-book-rule">💡 Max <strong>${returnStatus.maxCarry} books</strong> per roaming trip — you can return even just <strong>1 book</strong> anytime to help clear the tables!</p>
          <div class="dialogue-mission-feedback" id="dialogue-return-feedback" role="status"></div>
        </div>
      `;
    }
  } else if (npcData) {
    const lines = Array.isArray(npcData.greeting) ? npcData.greeting : [String(npcData.greeting || '')];
    dialogue = lines.map(line => `<p>${line}</p>`).join('');
    if (areaMission) {
      if (missionDone) {
        missionBlockHtml = `
          <div class="dialogue-mission-done">
            <div class="dialogue-mission-badge">✅ Mission Completed</div>
            <p class="dialogue-mission-after">${npcData.afterMission || areaMission.successReply}</p>
          </div>
        `;
      } else {
        const choiceButtons = areaMission.choices.map((label, idx) => `
          <button type="button" class="dialogue-choice-btn" data-choice-idx="${idx}">
            <span class="dialogue-choice-letter">${String.fromCharCode(65 + idx)}</span>
            <span>${label}</span>
          </button>
        `).join('');
        missionBlockHtml = `
          <div class="dialogue-mission-card" id="dialogue-mission-card">
            <div class="dialogue-mission-head">
              <span class="dialogue-mission-kicker">🎯 QUICK MISSION</span>
              <span class="dialogue-mission-xp">AREA TASK</span>
            </div>
            <div class="dialogue-mission-title">${areaMission.title}</div>
            <p class="dialogue-mission-prompt">${areaMission.prompt}</p>
            <div class="dialogue-mission-choices" id="dialogue-mission-choices">${choiceButtons}</div>
            <div class="dialogue-mission-feedback" id="dialogue-mission-feedback" role="status"></div>
          </div>
        `;
      }
    }
  } else if (speakerName === 'Ms. Honey Grace D. Magpantay') {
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
      <p>Good day! I'm <strong>Mr. Aguido B. Ebreo</strong>, Library Assistant supervising the <strong>Second Floor Stacks</strong>.</p>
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
    // Mrs. Paulita A. Javier — Chief Librarian (1F Chief Circulation Desk & Book Borrowing Mission)
    if (progress.completed) {
      dialogue = `
        <p>Congratulations! 🎉 You have completed all 21 UB Library areas!</p>
        <p>You are now a <strong>Certified UBLiVE Library Explorer</strong>. Feel free to keep borrowing or returning books at the Chief Circulation Desk anytime!</p>
      `;
    } else {
      const remaining = progress.totalSections - progress.visited;
      dialogue = `
        <p>Welcome to the <strong>University of Batangas Learning Resource Center!</strong> I am <strong>Mrs. Paulita A. Javier</strong>, your Chief Librarian at the <strong>Chief Circulation Desk</strong>.</p>
        <p>${circStatus.missionCompleted
          ? `✅ Great job borrowing a library book! You have unlocked <strong>Lobby / Circulation</strong> (${progress.visited} of ${progress.totalSections} areas explored — <strong>${remaining}</strong> more to go).`
          : `📖 <strong>Circulation Mission:</strong> Pick up any available book from a 1F/2F bookshelf, request one at OPAC, or browse our counter catalog below — then stamp your borrower card here to unlock <strong>Lobby / Circulation</strong>!`}</p>
        <p><strong>🕐 Library Hours:</strong> Mon–Fri 7:00 AM–7:00 PM &nbsp;|&nbsp; Sat–Sun 8:00 AM–5:00 PM</p>
        <p><strong>📞 Contact:</strong> (043) 723-1446 loc. 703 &nbsp;|&nbsp; Librahman_02@ub.edu.ph</p>
      `;
    }

    missionBlockHtml = `
      <div class="dialogue-mission-card" id="dialogue-circulation-card">
        <div class="dialogue-mission-head">
          <span class="dialogue-mission-kicker">📖 BOOK BORROWING &amp; CIRCULATION</span>
          <span class="dialogue-mission-xp">${circStatus.missionCompleted ? 'UNLOCKED ✓' : 'MISSION'}</span>
        </div>
        <div class="dialogue-mission-title">
          ${circStatus.missionCompleted ? '✅ Lobby / Circulation Unlocked!' : '❗ Mission: Borrow a UB Library Book'}
        </div>
        <div class="dialogue-book-stats" id="dialogue-circ-stats">
          <span>In Hand: <strong>${heldBook ? '1 Book Ready' : 'None'}</strong></span>
          <span>Borrowed: <strong>${circStatus.borrowedCount} / ${circStatus.maxBorrow}</strong></span>
          <span>Status: <strong>${circStatus.missionCompleted ? 'Complete' : 'Pending'}</strong></span>
        </div>
        <div id="dialogue-circ-loans-wrap">${buildBorrowedListHtml(circStatus)}</div>
        <p class="dialogue-book-rule">💡 Borrowing rule: Max <strong>2 books</strong> per patron (return by 9:00 AM next school day; overdue fine ₱5.00/day). Return books here or at the <strong>Book Return Cart</strong>!</p>
        <div class="dialogue-mission-feedback" id="dialogue-circ-feedback" role="status"></div>
      </div>
    `;
  }

  const speakerRole = npcData?.role || (
    speakerName === 'Mrs. Paulita A. Javier'        ? 'Chief Librarian' :
    speakerName === 'Ms. Honey Grace D. Magpantay'  ? 'Technical Services Librarian' :
    'Library Assistant • 2F Stacks'
  );
  const speakerIcon = npcData?.badgeIcon || '👓';
  const areaPillHtml = npcData?.area ? `<span class="dialogue-area-pill">${npcData.area}</span>` : '';

  // ── WebXR In-VR Dialogue ──
  if (scene?._vrManager?.isInXR()) {
    onReady?.();
    const vrText = areaMission && !missionDone
      ? `${dialogue}<p><strong>🎯 ${areaMission.title}:</strong> ${areaMission.prompt}</p>`
      : dialogue;
    scene._vrManager.ui.showDialogue(
      speakerName,
      speakerRole,
      vrText,
      progress,
      showGameBtn ? async () => {
        scene._vrManager.ui.hideDialogue();
        await miniGame.start(linkedGame, result => {
          import('./ui.js?v=12.67').then(({ showFeedback }) => {
            if (result.forced) return;
            if (result.passed) {
              const xp = linkedGame.baseXP ?? activeQuest?.xpReward ?? 0;
              quest.completeCurrentQuest(xp);
              showFeedback('✅ Quest complete!', 'success', 4000);
            } else {
              showFeedback(`❌ Score: ${result.score}/${result.total} — try again!`, 'error', 3800);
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

  const sideDone = getCompletedNpcMissionCount();
  const sideTotal = getTotalNpcMissionCount();
  const rightPageFallback = !missionBlockHtml ? `
    <div class="dialogue-mission-card dialogue-desk-card">
      <div class="dialogue-mission-head">
        <span class="dialogue-mission-kicker">📜 LIBRARY DESK LEDGER</span>
        <span class="dialogue-mission-xp">UB-LRC</span>
      </div>
      <div class="dialogue-mission-title">${canBorrowHere ? 'Ready for Circulation Checkout' : (activeQuest?.title || 'Explorer Progress')}</div>
      <p class="dialogue-mission-prompt">
        ${canBorrowHere
          ? `Present your UB student credentials to stamp the official circulation card for <strong>"${heldBook.title}"</strong>.`
          : (activeQuest?.description || 'Explore each room across the Ground &amp; Second Floors, inspect lobby brochures, and speak with campus NPCs to discover every library section.')}
      </p>
      <div class="dialogue-desk-tips">
        <div><strong>🕐 Hours:</strong> Mon–Fri 7:00 AM–7:00 PM &bull; Sat–Sun 8:00 AM–5:00 PM</div>
        <div><strong>📖 Borrowing:</strong> Max 2 books/day (return by 9:00 AM next school day)</div>
      </div>
    </div>
  ` : '';
  const rightHeading = isGuardTaskNPC
    ? 'DEPOSITORY LOST & FOUND'
    : isWelcomeOnly
      ? 'WARM WELCOME'
      : isBookReturnNPC
        ? 'BOOK COLLECTION LEDGER'
        : (areaMission ? 'QUICK AREA MISSION' : 'DESK & QUEST ACTIONS');

  const overlay = document.createElement('div');
  overlay.id = 'dialogue-overlay';
  overlay.innerHTML = `
    <div class="dialogue-book-shell">
      <div class="dialogue-top-bar">
        <div class="dialogue-book-tab">📖 UB-LRC &bull; CONSULTATION BOOK</div>
        <button class="dialogue-top-close" id="dialogue-top-close-btn" type="button">✕ Close Book</button>
      </div>
      <div class="dialogue-book-cover">
        <div class="dialogue-box dialogue-spread">
          <!-- Left Page: Conversation & Speaker -->
          <section class="dialogue-page dialogue-page-left">
            <div class="dialogue-running-head">
              <span>UB LEARNING RESOURCE CENTER</span>
              <span>CONSULTATION FOLIO</span>
            </div>
            <div class="dialogue-speaker">
              <div class="dialogue-speaker-id">
                <span class="dialogue-speaker-icon">${speakerIcon}</span>
                <div>
                  <div class="dialogue-speaker-name">${speakerName}</div>
                  <div class="dialogue-speaker-role">${speakerRole}</div>
                </div>
              </div>
              ${areaPillHtml}
            </div>
            <div class="dialogue-text">${dialogue}</div>
            <div class="dialogue-page-footer">
              <div class="dialogue-progress" id="dialogue-progress-bar">
                ${isWelcomeOnly
                  ? 'UB Learning Resource Center &bull; Main Entrance'
                  : `Quests: <strong>${progress.completedQuestCount}/${progress.totalQuestCount}</strong>
                     &bull; Missions: <strong id="dialogue-side-count">${sideDone}/${sideTotal}</strong>
                     &bull; Rooms: <strong>${progress.visited}/${progress.totalSections}</strong>`}
              </div>
              <span class="dialogue-folio-num">1</span>
            </div>
          </section>

          <div class="dialogue-spine" aria-hidden="true"></div>

          <!-- Right Page: Mission / Task & Actions -->
          <section class="dialogue-page dialogue-page-right">
            <div class="dialogue-running-head">
              <span>UB LEARNING RESOURCE CENTER</span>
              <span>${rightHeading}</span>
            </div>
            <div class="dialogue-right-body">
              ${missionBlockHtml || rightPageFallback}
            </div>
            <div class="dialogue-action-row">
              ${isGuardTaskNPC && guardStatus && guardStatus.carriedCount > 0 ? `
                <button class="dialogue-close dialogue-btn-gold" id="dialogue-guard-turnin-btn" type="button">
                  🛡️ Hand Over ${guardStatus.carriedCount} Lost Item${guardStatus.carriedCount === 1 ? '' : 's'}
                </button>
              ` : ''}
              ${isGuardTaskNPC && guardStatus && guardStatus.carriedCount === 0 && !guardStatus.accepted && guardStatus.returnedCount === 0 && !guardStatus.allReturned ? `
                <button class="dialogue-close dialogue-btn-emerald" id="dialogue-guard-accept-btn" type="button">
                  ✅ Accept &amp; Help Look Around 1F
                </button>
              ` : ''}
              ${isBookReturnNPC && returnStatus && returnStatus.carriedCount > 0 ? `
                <button class="dialogue-close dialogue-btn-gold" id="dialogue-return-books-btn" type="button">
                  📚 Return ${returnStatus.carriedCount} Book${returnStatus.carriedCount === 1 ? '' : 's'}
                </button>
              ` : ''}
              ${isBookReturnNPC && returnStatus && returnStatus.carriedCount === 0 && !returnStatus.accepted && !returnStatus.allReturned ? `
                <button class="dialogue-close dialogue-btn-emerald" id="dialogue-accept-return-btn" type="button">
                  ✅ Accept Task &amp; Roam 2F Tables
                </button>
              ` : ''}
              ${canBorrowHere ? `
                <button class="dialogue-close dialogue-btn-gold" id="dialogue-borrow-btn" type="button">
                  📖 Borrow "${heldBook.title}" (Stamp Card)
                </button>
              ` : ''}
              ${!heldBook && (isChiefLibrarian || isBookReturnNPC) ? `
                <button class="dialogue-close dialogue-btn-emerald" id="dialogue-pick-book-btn" type="button">
                  📚 Pick a Book to Borrow
                </button>
                <button class="dialogue-close" id="dialogue-guide-shelf-btn" type="button">
                  📍 Guide to Bookshelf
                </button>
              ` : ''}
              ${showGameBtn ? `
                <button class="dialogue-close" id="dialogue-minigame-btn" type="button">▶ Start Quest Challenge</button>
              ` : ''}
              <button class="dialogue-close" id="dialogue-close-btn" type="button">Close &nbsp;[E]</button>
            </div>
            <div class="dialogue-page-footer">
              <span class="dialogue-footer-note">Press [E] or Esc to close book</span>
              <span class="dialogue-folio-num">2</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  onReady?.();

  // Wire Entrance Guard Lost & Found buttons (Guard Ramon D. Castillo)
  if (isGuardTaskNPC && guardStatus) {
    scene?._tutorialSystem?.notifyGuardDialogueOpened?.();
    const turnInBtn = overlay.querySelector?.('#dialogue-guard-turnin-btn') || document.getElementById('dialogue-guard-turnin-btn');
    const acceptBtn = overlay.querySelector?.('#dialogue-guard-accept-btn') || document.getElementById('dialogue-guard-accept-btn');
    const gFbEl     = overlay.querySelector?.('#dialogue-guard-feedback') || document.getElementById('dialogue-guard-feedback');
    const gStatsEl  = overlay.querySelector?.('#dialogue-guard-stats') || document.getElementById('dialogue-guard-stats');
    const gListEl   = overlay.querySelector?.('#dialogue-guard-list-wrap') || document.getElementById('dialogue-guard-list-wrap');
    const leftTextEl = overlay.querySelector?.('.dialogue-text');

    if (turnInBtn) {
      turnInBtn.addEventListener('click', () => {
        const res = guardTask.turnInCarriedItems();
        if (!res.ok) return;
        turnInBtn.disabled = true;
        turnInBtn.textContent = `✅ Handed Over ${res.count} Item${res.count === 1 ? '' : 's'}`;
        const updated = guardTask.getStatus();
        if (gStatsEl) {
          gStatsEl.innerHTML = `
            <span>Carrying: <strong>${updated.carriedCount}</strong></span>
            <span>Logged: <strong>${updated.returnedCount} / ${updated.totalItems}</strong></span>
            <span>Missing: <strong>${updated.remainingCount}</strong></span>
          `;
        }
        // Immediately refresh the missing-items checklist inside the open dialogue without needing to close/reopen!
        if (gListEl) {
          gListEl.innerHTML = buildGuardTaskChecklistHtml(updated);
        }
        if (leftTextEl) {
          leftTextEl.innerHTML = `
            <p><strong>Maraming salamat</strong> for helping out at the Entrance Depository Desk!</p>
            <p>You completed your first quest — <strong>now it's time for you to unlock all 21 areas in the library!</strong> Walk through every room across the 1st and 2nd Floors, press <strong>[M]</strong> anytime to open your GPS Map, and talk to all 16 library guides (<strong>! → ✓</strong>) to unlock the <strong>2F University of Batangas Museum</strong>!</p>
          `;
        }
        if (gFbEl) {
          gFbEl.className = 'dialogue-mission-feedback is-success';
          const allNote = updated.allReturned ? ' Every lost item on the Ground Floor is now safely logged!' : ` (${updated.remainingCount} optional lost item${updated.remainingCount === 1 ? '' : 's'} still listed above if you want to collect them all!)`;
          gFbEl.innerHTML = `🛡️ <strong>Maraming salamat!</strong> Safely logged ${res.count} item${res.count === 1 ? '' : 's'} at the Depository Desk.${allNote} <strong>Now it's time for you to unlock all 21 areas in the library!</strong>`;
        }
        if (updated.returnedCount > 0) {
          activeNPC?.refreshMissionVisual?.(true);
        }
        scene?._tutorialSystem?.notifyGuardItemsTurnedIn?.();
      });
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => {
        guardTask.acceptTask();
        cleanupAndClose();
      });
    }
  }

  // Wire 2F Table Book Collection Task buttons (Ms. Marisol D. Villanueva)
  if (isBookReturnNPC && returnStatus) {
    const returnBtn = overlay.querySelector?.('#dialogue-return-books-btn') || document.getElementById('dialogue-return-books-btn');
    const acceptBtn = overlay.querySelector?.('#dialogue-accept-return-btn') || document.getElementById('dialogue-accept-return-btn');
    const retFbEl   = overlay.querySelector?.('#dialogue-return-feedback') || document.getElementById('dialogue-return-feedback');
    const statsEl   = overlay.querySelector?.('#dialogue-book-stats') || document.getElementById('dialogue-book-stats');
    const bListEl   = overlay.querySelector?.('#dialogue-book-list-wrap') || document.getElementById('dialogue-book-list-wrap');

    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        const res = bookReturnTask.turnInCarriedBooks();
        if (!res.ok) return;
        returnBtn.disabled = true;
        returnBtn.textContent = `✅ Returned ${res.count} Book${res.count === 1 ? '' : 's'}`;
        const updated = bookReturnTask.getStatus();
        if (statsEl) {
          statsEl.innerHTML = `
            <span>Carrying: <strong>${updated.carriedCount} / ${updated.maxCarry}</strong></span>
            <span>Returned: <strong>${updated.returnedCount} / ${updated.totalBooks}</strong></span>
            <span>Left on Tables: <strong>${updated.remainingOnTables}</strong></span>
          `;
        }
        if (bListEl) {
          bListEl.innerHTML = buildBookReturnChecklistHtml(updated);
        }
        if (retFbEl) {
          retFbEl.className = 'dialogue-mission-feedback is-success';
          const clearNote = res.allClearBonus > 0 ? ' 🏆 Every Second Floor table is now spotless!' : '';
          retFbEl.innerHTML = `✅ <strong>Thank you!</strong> Returned ${res.count} book${res.count === 1 ? '' : 's'} to the 2F Circulation Desk.${clearNote} Your arms are clear for another trip!`;
        }
        if (updated.returnedCount > 0) {
          activeNPC?.refreshMissionVisual?.(true);
        }
      });
    }

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => {
        bookReturnTask.acceptTask();
        cleanupAndClose();
      });
    }
  }

  // Wire clickable Slight Mission choices right inside the dialogue box!
  if (areaMission && !missionDone && !canBorrowHere) {
    const choicesWrap = overlay.querySelector?.('#dialogue-mission-choices') || document.getElementById('dialogue-mission-choices');
    const feedbackEl  = overlay.querySelector?.('#dialogue-mission-feedback') || document.getElementById('dialogue-mission-feedback');
    const sideCountEl = overlay.querySelector?.('#dialogue-side-count') || document.getElementById('dialogue-side-count');
    let solvedNow = false;

    const buttons = choicesWrap?.querySelectorAll ? [...choicesWrap.querySelectorAll('.dialogue-choice-btn')] : [];
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (solvedNow) return;
        const chosenIdx = Number(btn.getAttribute('data-choice-idx'));
        if (chosenIdx === areaMission.answerIndex) {
          solvedNow = true;
          btn.classList.add('is-correct');
          buttons.forEach(b => { b.disabled = true; });
          const newlyAwarded = markNpcMissionCompleted(areaMission.id);
          if (newlyAwarded) {
            quest?.awardXP?.(areaMission.xp, '');
          }
          activeNPC?.refreshMissionVisual?.(true);

          // Unlock every progress section gated by this NPC's mission!
          const unlockedLabels = [];
          const gatedSecIds = Object.entries(MISSION_GATED_SECTIONS)
            .filter(([, g]) => g.missionId === areaMission.id)
            .map(([secId]) => secId);
          for (const secId of gatedSecIds) {
            const newlySec = quest?.markSectionVisited?.(secId);
            const sec = scene?._interactionManager?.sections?.find?.(s => s.id === secId);
            if (sec) sec.visited = true;
            if (newlySec !== false) {
              miniGame?.notifySectionVisit?.(secId);
              unlockedLabels.push(sec?.label || activeNPC?.npcData?.area || secId);
            }
          }
          if (unlockedLabels.length > 0) {
            showSectionUnlock(unlockedLabels[0]);
          }
          const unlockSuffix = unlockedLabels.length > 0
            ? ` 🔓 <strong>Unlocked:</strong> ${unlockedLabels.join(', ')}!`
            : '';

          if (feedbackEl) {
            feedbackEl.className = 'dialogue-mission-feedback is-success';
            feedbackEl.innerHTML = `✅ <strong>Mission Complete!</strong> ${areaMission.successReply}${unlockSuffix}`;
          }
          if (sideCountEl) {
            sideCountEl.textContent = `${getCompletedNpcMissionCount()} / ${sideTotal}`;
          }
        } else {
          btn.classList.add('is-wrong');
          if (feedbackEl) {
            feedbackEl.className = 'dialogue-mission-feedback is-hint';
            feedbackEl.innerHTML = `💡 <strong>Not quite — try again!</strong> ${areaMission.hint}`;
          }
        }
      });
    });
  }

  let isClosed = false;
  const openedAt = performance.now();
  const cleanupAndClose = (callback) => {
    if (isClosed) return;
    isClosed = true;
    window.removeEventListener('keydown', keyHandler);
    if (overlay.parentNode) {
      overlay.remove();
    }
    if (isIntroQuest) quest.completeCurrentQuest(0);
    if (typeof callback === 'function') {
      callback();
    }
    onClose();
  };

  function keyHandler(e) {
    if (e.repeat) return;
    if (performance.now() - openedAt < 280) return;
    if (e.code === 'KeyE' || e.key?.toLowerCase() === 'e' || e.code === 'Escape' || e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cleanupAndClose();
    }
  }

  // Slightly delay key listener to ensure the key event that opened the modal does not immediately close it
  setTimeout(() => {
    if (!isClosed) {
      window.addEventListener('keydown', keyHandler);
    }
  }, 100);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      cleanupAndClose();
    }
  });

  document.getElementById('dialogue-close-btn')?.addEventListener('click', () => cleanupAndClose());
  document.getElementById('dialogue-top-close-btn')?.addEventListener('click', () => cleanupAndClose());

  if (canBorrowHere) {
    document.getElementById('dialogue-borrow-btn')?.addEventListener('click', () => {
      cleanupAndClose(() => {
        circulationSystem?.startBorrowWorkflow(speakerName);
      });
    });
  }

  // Wire "Pick a Book to Borrow" & "Guide to Bookshelf" buttons at Circulation Desk NPCs
  document.getElementById('dialogue-pick-book-btn')?.addEventListener('click', () => {
    cleanupAndClose(() => {
      scene?._shelfBrowser?.open?.({
        shelfId: 'all_available',
        label: isBookReturnNPC ? '2F Circulation Catalog' : 'UB-LRC Circulation Catalog',
        category: 'Available Books Ready to Borrow',
        dewey: 'Dewey 000–999 • General Circulation',
      });
    });
  });

  document.getElementById('dialogue-guide-shelf-btn')?.addEventListener('click', () => {
    cleanupAndClose(() => {
      const onSecondFloor = (scene?._interactionManager?._getActiveFloor?.() ?? 0) === 1;
      scene?._minimap?.setWaypoint?.(
        onSecondFloor
          ? { id: 'shelf_2f_guide', label: '2F General Circulation Stacks', floor: 1, x: -0.40, z: 16.00 }
          : { id: 'shelf_1f_guide', label: '1F Bookshelves (General References & East Stacks)', floor: 0, x: 6.89, z: 13.65 }
      );
      showFeedback(
        onSecondFloor
          ? '📍 GPS Route set to 2F General Circulation Stacks! Walk up to any stack and press [E] to pick a book.'
          : '📍 GPS Route set to 1F Bookshelves! Walk up to any shelf and press [E] to pick a book, then bring it back to borrow.',
        'info',
        4500
      );
    });
  });

  // Wire live in-dialogue "Return Borrowed Book" buttons inside Chief Librarian's Consultation Book
  const wireLoanReturnBtns = () => {
    const loansWrap = overlay.querySelector?.('#dialogue-circ-loans-wrap');
    const statsEl   = overlay.querySelector?.('#dialogue-circ-stats');
    const fbEl      = overlay.querySelector?.('#dialogue-circ-feedback');
    if (!loansWrap) return;
    loansWrap.querySelectorAll('.dialogue-return-loan-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const loanId = btn.getAttribute('data-return-loan-id');
        const returned = circulationSystem?.returnBorrowedBook?.(loanId);
        if (returned) {
          const updated = circulationSystem.getStatus();
          loansWrap.innerHTML = buildBorrowedListHtml(updated);
          if (statsEl) {
            statsEl.innerHTML = `
              <span>In Hand: <strong>${updated.heldBook ? '1 Book Ready' : 'None'}</strong></span>
              <span>Borrowed: <strong>${updated.borrowedCount} / ${updated.maxBorrow}</strong></span>
              <span>Status: <strong>${updated.missionCompleted ? 'Complete' : 'Pending'}</strong></span>
            `;
          }
          if (fbEl) {
            fbEl.className = 'dialogue-mission-feedback is-success';
            fbEl.innerHTML = `✅ Returned <strong>"${returned.title}"</strong>! You can borrow up to ${updated.maxBorrow} books at a time.`;
          }
          wireLoanReturnBtns();
        }
      });
    });
  };
  wireLoanReturnBtns();

  if (showGameBtn) {
    document.getElementById('dialogue-minigame-btn')?.addEventListener('click', async () => {
      cleanupAndClose(async () => {
        await miniGame.start(linkedGame, result => {
          import('./ui.js?v=12.67').then(({ showFeedback }) => {
            if (result.forced) return;
            if (result.passed) {
              const xp = linkedGame.baseXP ?? activeQuest?.xpReward ?? 0;
              quest.completeCurrentQuest(xp);
              showFeedback('✅ Quest complete!', 'success', 4000);
            } else {
              showFeedback(`❌ Score: ${result.score}/${result.total} — try again!`, 'error', 3800);
            }
          });
        });
      });
    });
  }
}
