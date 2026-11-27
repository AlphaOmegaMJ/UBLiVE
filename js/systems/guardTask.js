/**
 * guardTask.js — Entrance Guard Ramon's Ground Floor Lost & Found Depository Task
 *
 * Places 5 distinct 3D forgotten student belongings across verified Ground Floor
 * furniture surfaces (Lobby Lounge, Discussion Room 1, Main Reading Hall, and
 * Law Library). Visitors can pick up any item with [E] or click and hand it in
 * to Guard Ramon D. Castillo at the curved Entrance Depository desk.
 *
 * - Warm, friendly gameplay with zero history lectures and zero XP text during quests.
 * - Returning even 1 item completes the active trip and hides the HUD pill right away.
 * - Silently credits XP into QuestSystem for journal & analytics tracking.
 */

import { showFeedback } from '../ui.js?v=12.50';

const STORAGE_KEY = 'ublive_guard_lost_found_v1';

export const XP_PER_LOST_ITEM = 25;
export const ALL_FOUND_BONUS  = 50;

export const LOST_ITEM_SPECS = [
  {
    id: 'lf_umbrella',
    kind: 'umbrella',
    name: 'Folded Maroon Umbrella',
    icon: '🌂',
    locationHint: 'Lobby Lounge Coffee Table',
    x: -6.56,
    y: 0.422,
    z: 14.08,
    rotY: 0.42,
  },
  {
    id: 'lf_study_pouch',
    kind: 'pouch',
    name: 'Canvas Study Pouch',
    icon: '👝',
    locationHint: 'Discussion Room 1 Table',
    x: -15.68,
    y: 0.742,
    z: 11.88,
    rotY: -0.35,
  },
  {
    id: 'lf_student_id',
    kind: 'student_id',
    name: 'Lost UB Student ID',
    icon: '🪪',
    locationHint: 'Main Reading Hall Center Table',
    x: 1.98,
    y: 0.762,
    z: 20.48,
    rotY: 0.28,
  },
  {
    id: 'lf_calculator',
    kind: 'calculator',
    name: 'Scientific Calculator',
    icon: '🧮',
    locationHint: 'Law Library Reading Table',
    x: 4.18,
    y: 0.742,
    z: 13.85,
    rotY: -0.22,
  },
  {
    id: 'lf_tumbler',
    kind: 'tumbler',
    name: 'Insulated UB Tumbler',
    icon: '💧',
    locationHint: 'Main Reading Hall East Table',
    x: 4.82,
    y: 0.762,
    z: 22.36,
    rotY: 0.15,
  },
];

export class GuardLostFoundSystem {
  constructor(scene, quest) {
    this.scene = scene;
    this.quest = quest;
    this._state = this._load();
    this._itemNodes = new Map();
    this._itemById = new Map(LOST_ITEM_SPECS.map(it => [it.id, it]));
    this._hudEl = null;
    this._onProgressChange = null;
  }

  setProgressListener(cb) {
    this._onProgressChange = cb;
  }

  _fresh() {
    return {
      accepted: false,
      explicitAccepted: false,
      carriedIds: [],
      returnedIds: [],
      allFoundBonusClaimed: false,
    };
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this._fresh();
      const parsed = JSON.parse(raw) || {};
      const validIds = new Set(LOST_ITEM_SPECS.map(it => it.id));
      const returnedIds = Array.isArray(parsed.returnedIds)
        ? [...new Set(parsed.returnedIds.filter(id => validIds.has(id)))]
        : [];
      const explicitAccepted = Boolean(parsed.accepted) && Boolean(parsed.explicitAccepted);
      const carriedIds = explicitAccepted && Array.isArray(parsed.carriedIds)
        ? [...new Set(parsed.carriedIds.filter(id => validIds.has(id) && !returnedIds.includes(id)))]
        : [];
      return {
        accepted: explicitAccepted,
        explicitAccepted,
        carriedIds,
        returnedIds,
        allFoundBonusClaimed: Boolean(parsed.allFoundBonusClaimed),
      };
    } catch (_) {
      return this._fresh();
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state));
    } catch (_) {}
  }

  getStatus() {
    const carriedItems = this._state.carriedIds
      .map(id => this._itemById.get(id))
      .filter(Boolean);
    const totalItems = LOST_ITEM_SPECS.length;
    const returnedCount = this._state.returnedIds.length;
    const carriedCount = carriedItems.length;
    const remainingItems = LOST_ITEM_SPECS.filter(
      it => !this._state.returnedIds.includes(it.id) && !this._state.carriedIds.includes(it.id)
    );

    return {
      accepted: this._state.accepted,
      carriedIds: [...this._state.carriedIds],
      carriedItems,
      carriedCount,
      returnedCount,
      totalItems,
      remainingCount: remainingItems.length,
      remainingItems,
      allReturned: returnedCount >= totalItems,
    };
  }

  acceptTask() {
    this._state.accepted = true;
    this._state.explicitAccepted = true;
    this._save();
    this.updateHUD();
    showFeedback('🛡️ Helping Guard Ramon! Follow the 📍 Pinpoint to pick up a forgotten item and bring it back to the Entrance Desk.', 'info', 4200);
  }

  ensureTutorialItemAvailable() {
    // Guarantees at least the Lobby Lounge Umbrella ('lf_umbrella') is available on the table
    // when the post-Gazette First Quest Tutorial runs, even if all 5 items were returned in a past session.
    const st = this.getStatus();
    if (st.remainingCount === 0 && st.carriedCount === 0) {
      this._state.returnedIds = this._state.returnedIds.filter(id => id !== 'lf_umbrella');
      this._state.accepted = false;
      this._state.explicitAccepted = false;
      this._save();
      const entry = this._itemNodes.get('lf_umbrella');
      if (entry?.root) entry.root.setEnabled(true);
      this.updateHUD();
    }
  }

  _getMat(key, rgb, spec = 0.22, emi = null) {
    const full = `lf_mat_${key}`;
    let m = this.scene.getMaterialByName?.(full);
    if (m) return m;
    m = new BABYLON.StandardMaterial(full, this.scene);
    m.diffuseColor  = new BABYLON.Color3(rgb[0], rgb[1], rgb[2]);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = 28;
    if (emi) m.emissiveColor = new BABYLON.Color3(emi[0], emi[1], emi[2]);
    if ('maxSimultaneousLights' in m) m.maxSimultaneousLights = 4;
    if ('ditheringEnabled' in m) m.ditheringEnabled = false;
    return m;
  }

  spawnGroundFloorItems(groundFloor) {
    if (!groundFloor || !this.scene) return [];

    const createdHitboxes = [];
    const carriedSet  = new Set(this._state.carriedIds);
    const returnedSet = new Set(this._state.returnedIds);

    const maroonMat = this._getMat('maroon', [0.54, 0.08, 0.14], 0.28);
    const goldMat   = this._getMat('gold',   [0.92, 0.74, 0.20], 0.45, [0.18, 0.13, 0.02]);
    const whiteMat  = this._getMat('white',  [0.97, 0.97, 0.98], 0.14);
    const darkMat   = this._getMat('dark',   [0.14, 0.16, 0.20], 0.30);
    const tealMat   = this._getMat('teal',   [0.14, 0.44, 0.48], 0.16);
    const woodMat   = this._getMat('wood',   [0.44, 0.24, 0.12], 0.22);
    const silverMat = this._getMat('silver', [0.78, 0.80, 0.84], 0.55);
    const lcdMat    = this._getMat('lcd',    [0.64, 0.76, 0.62], 0.15, [0.06, 0.10, 0.06]);

    const addBox = (name, w, h, d, x, y, z, mat, parent, rx = 0, ry = 0, rz = 0) => {
      const m = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, this.scene);
      m.parent = parent;
      m.position = new BABYLON.Vector3(x, y, z);
      if (rx || ry || rz) m.rotation = new BABYLON.Vector3(rx, ry, rz);
      m.material = mat;
      m.checkCollisions = false;
      m.isPickable = false;
      return m;
    };

    const addCyl = (name, dia, h, x, y, z, mat, parent, rx = 0, ry = 0, rz = 0) => {
      const fn = BABYLON.MeshBuilder.CreateCylinder;
      const m = fn
        ? fn(name, { diameter: dia, height: h, tessellation: 14 }, this.scene)
        : BABYLON.MeshBuilder.CreateBox(name, { width: dia, height: h, depth: dia }, this.scene);
      m.parent = parent;
      m.position = new BABYLON.Vector3(x, y, z);
      if (rx || ry || rz) m.rotation = new BABYLON.Vector3(rx, ry, rz);
      m.material = mat;
      m.checkCollisions = false;
      m.isPickable = false;
      return m;
    };

    for (const spec of LOST_ITEM_SPECS) {
      const root = new BABYLON.TransformNode(`lf_root_${spec.id}`, this.scene);
      root.parent = groundFloor;
      root.position = new BABYLON.Vector3(spec.x, spec.y, spec.z);
      root.rotation.y = spec.rotY;

      const meta = {
        type: 'guard_lost_item',
        itemId: spec.id,
        name: spec.name,
        icon: spec.icon,
        locationHint: spec.locationHint,
        prompt: `[E] Pick Up ${spec.name}`,
        position: new BABYLON.Vector3(spec.x, spec.y + 0.06, spec.z),
        halfW: 0.16,
        halfD: 0.16,
      };

      // Subtle warm golden coaster glow ring underneath so lost belongings catch the eye tastefully
      addBox(`lf_glint_${spec.id}`, 0.24, 0.004, 0.24, 0, 0.002, 0, goldMat, root);

      if (spec.kind === 'umbrella') {
        addCyl(`lf_umb_body_${spec.id}`, 0.052, 0.29, 0, 0.028, 0, maroonMat, root, 0, 0, Math.PI / 2);
        addBox(`lf_umb_strap_${spec.id}`, 0.022, 0.056, 0.056, 0.01, 0.028, 0, goldMat, root);
        addCyl(`lf_umb_hdl_${spec.id}`, 0.026, 0.075, -0.17, 0.028, 0, woodMat, root, 0, 0, Math.PI / 2);
        addBox(`lf_umb_tip_${spec.id}`, 0.028, 0.016, 0.016, 0.155, 0.028, 0, silverMat, root);
      } else if (spec.kind === 'pouch') {
        addBox(`lf_pch_body_${spec.id}`, 0.22, 0.065, 0.115, 0, 0.034, 0, tealMat, root);
        addBox(`lf_pch_zip_${spec.id}`,  0.224, 0.012, 0.018, 0, 0.068, 0, goldMat, root);
        addBox(`lf_pch_tag_${spec.id}`,  0.028, 0.024, 0.016, 0.12, 0.062, 0, maroonMat, root);
      } else if (spec.kind === 'student_id') {
        addBox(`lf_id_card_${spec.id}`,  0.095, 0.008, 0.135, 0, 0.008, 0, whiteMat, root);
        addBox(`lf_id_hdr_${spec.id}`,   0.095, 0.010, 0.032, 0, 0.010, 0.050, maroonMat, root);
        addBox(`lf_id_pic_${spec.id}`,   0.036, 0.010, 0.042, -0.020, 0.010, 0.004, darkMat, root);
        addBox(`lf_id_lan1_${spec.id}`,  0.018, 0.006, 0.145, 0.065, 0.006, -0.025, maroonMat, root, 0, 0.45, 0);
        addBox(`lf_id_clip_${spec.id}`,  0.024, 0.012, 0.018, 0, 0.012, 0.072, silverMat, root);
      } else if (spec.kind === 'calculator') {
        addBox(`lf_cal_body_${spec.id}`, 0.115, 0.020, 0.185, 0, 0.012, 0, darkMat, root);
        addBox(`lf_cal_lcd_${spec.id}`,  0.088, 0.004, 0.042, 0, 0.023, 0.052, lcdMat, root);
        addBox(`lf_cal_keys_${spec.id}`, 0.090, 0.004, 0.092, 0, 0.023, -0.028, silverMat, root);
      } else if (spec.kind === 'tumbler') {
        addCyl(`lf_tmb_body_${spec.id}`, 0.082, 0.215, 0, 0.110, 0, maroonMat, root);
        addCyl(`lf_tmb_rim_${spec.id}`,  0.085, 0.018, 0, 0.222, 0, silverMat, root);
        addCyl(`lf_tmb_lid_${spec.id}`,  0.076, 0.032, 0, 0.242, 0, darkMat, root);
        addBox(`lf_tmb_band_${spec.id}`, 0.086, 0.022, 0.086, 0, 0.135, 0, goldMat, root);
      }

      // Snug clickable/interactive hitbox
      const hitbox = BABYLON.MeshBuilder.CreateBox(`lf_hit_${spec.id}`, {
        width: 0.30, height: 0.24, depth: 0.30,
      }, this.scene);
      hitbox.parent = root;
      hitbox.position = new BABYLON.Vector3(0, 0.11, 0);
      hitbox.isVisible = false;
      hitbox.checkCollisions = false;
      hitbox.isPickable = true;
      hitbox.metadata = meta;

      if (carriedSet.has(spec.id) || returnedSet.has(spec.id)) {
        root.setEnabled(false);
      }

      this._itemNodes.set(spec.id, { root, hitbox, meta, spec });
      createdHitboxes.push(hitbox);
    }

    this._ensureHUD();
    this.updateHUD();

    // Auto-show/hide Ground Floor HUD cleanly as player changes floors
    if (this.scene.onBeforeRenderObservable) {
      let lastFloor = -1;
      this.scene.onBeforeRenderObservable.add(() => {
        const curFloor = this.scene._onFloor ?? 0;
        if (curFloor !== lastFloor) {
          lastFloor = curFloor;
          this.updateHUD();
        }
      });
    }

    return createdHitboxes;
  }

  pickupItem(itemMeta) {
    const id = itemMeta?.itemId;
    const spec = this._itemById.get(id);
    if (!spec) return { ok: false, reason: 'not_found' };

    if (!this._state.accepted) {
      showFeedback(
        '🛡️ Talk to Guard Ramon D. Castillo at the Entrance Depository Desk to accept the Lost & Found task first.',
        'info',
        3400
      );
      return { ok: false, reason: 'not_accepted' };
    }

    if (this._state.returnedIds.includes(id) || this._state.carriedIds.includes(id)) {
      return { ok: false, reason: 'already_taken' };
    }

    this._state.carriedIds.push(id);
    this._save();

    const entry = this._itemNodes.get(id);
    if (entry?.root) entry.root.setEnabled(false);

    this.updateHUD();
    const carried = this._state.carriedIds.length;
    showFeedback(
      `${spec.icon} Picked up ${spec.name}! Bring it to Guard Ramon at the Entrance Depository Desk (${carried} carried).`,
      'info',
      3400
    );

    return { ok: true, carriedCount: carried, item: spec };
  }

  turnInCarriedItems() {
    const count = this._state.carriedIds.length;
    if (count === 0) return { ok: false, count: 0, totalXp: 0 };

    const turnedNames = this._state.carriedIds
      .map(id => this._itemById.get(id)?.name)
      .filter(Boolean);

    for (const id of this._state.carriedIds) {
      if (!this._state.returnedIds.includes(id)) {
        this._state.returnedIds.push(id);
      }
    }
    this._state.carriedIds = [];
    this._state.accepted = false; // Immediately hide HUD pill once handed in!
    this._state.explicitAccepted = false;

    const baseXp = count * XP_PER_LOST_ITEM;
    let allBonus = 0;
    if (this._state.returnedIds.length >= LOST_ITEM_SPECS.length && !this._state.allFoundBonusClaimed) {
      this._state.allFoundBonusClaimed = true;
      allBonus = ALL_FOUND_BONUS;
    }
    const totalXp = baseXp + allBonus;

    this._save();
    this.updateHUD();

    // Silently credit XP without showing XP text during gameplay
    this.quest?.awardXP?.(totalXp, '');
    const allSuffix = allBonus > 0 ? ' All 5 lost belongings safely logged!' : '';
    showFeedback(
      `🛡️ Handed ${count} lost item${count === 1 ? '' : 's'} to Guard Ramon at the Entrance Desk!${allSuffix}`,
      'success',
      3500
    );

    if (this._onProgressChange) {
      this._onProgressChange(this.getStatus());
    }

    return {
      ok: true,
      count,
      turnedNames,
      totalXp,
      returnedCount: this._state.returnedIds.length,
      totalItems: LOST_ITEM_SPECS.length,
      allReturned: this._state.returnedIds.length >= LOST_ITEM_SPECS.length,
    };
  }

  _ensureHUD() {
    if (typeof document === 'undefined' || !document.body) return;
    if (this._hudEl) return;
    const existing = document.getElementById('guard-task-hud');
    if (existing) {
      this._hudEl = existing;
      return;
    }
    const el = document.createElement('div');
    el.id = 'guard-task-hud';
    el.className = 'book-carry-hud guard-task-hud hidden';
    (document.getElementById('hud-top-stack') || document.body).appendChild(el);
    this._hudEl = el;
  }

  updateHUD() {
    if (!this._hudEl) this._ensureHUD();
    if (!this._hudEl) return;

    const st = this.getStatus();
    const onGroundFloor = (this.scene?._onFloor ?? 0) === 0;
    const shouldShow = st.accepted && !st.allReturned && (onGroundFloor || st.carriedCount > 0);

    if (!shouldShow) {
      this._hudEl.classList.add('hidden');
      return;
    }

    this._hudEl.classList.remove('hidden');
    this._hudEl.classList.toggle('is-full', st.carriedCount > 0);

    const slots = Array.from({ length: st.totalItems }, (_, i) => {
      const done = i < st.returnedCount + st.carriedCount;
      return `<span class="carry-slot ${done ? 'filled' : ''}"></span>`;
    }).join('');

    const hint = st.carriedCount > 0
      ? `Hand over ${st.carriedCount} item${st.carriedCount === 1 ? '' : 's'} to Guard Ramon at the Entrance Desk`
      : 'Spot forgotten belongings around 1F and bring them to Guard Ramon';

    this._hudEl.innerHTML = `
      <div class="carry-hud-top">
        <span class="carry-hud-title">🛡️ Entrance Lost &amp; Found</span>
        <span class="carry-hud-count">${st.carriedCount} carried</span>
      </div>
      <div class="carry-hud-slots">${slots}</div>
      <div class="carry-hud-meta">Logged: <strong>${st.returnedCount} / ${st.totalItems}</strong> &bull; ${hint}</div>
    `;
  }
}
