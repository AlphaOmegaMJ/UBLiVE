/**
 * bookReturnTask.js — Second Floor Reading Table Book-Collection & Return Task
 *
 * Places well-spaced interactive stray books across every 2F reading table
 * (East & West Golden-Oak wings + White Faculty tables — never clumped together).
 * Visitors can carry up to 5 books per roaming trip and earn instant XP from
 * 2F Circulation Librarian Ms. Marisol D. Villanueva even when returning just 1 book.
 */

import { FLOOR_HEIGHT } from '../layout/anchors.js';
import { showFeedback } from '../ui.js?v=12.50';

const STORAGE_KEY = 'ublive_2f_book_return_v1';

export const MAX_CARRY_BOOKS   = 5;
export const XP_PER_BOOK       = 15;
export const FULL_LOAD_BONUS   = 25;
export const ALL_CLEAR_BONUS   = 100;

const BOOK_CATALOG_POOL = [
  { title: 'Philippine Constitutional Law',         callNumber: 'KPM 2070 .C78', color: [0.54, 0.11, 0.15] },
  { title: 'Introduction to Algorithms',            callNumber: 'QA 76.9 .C66',  color: [0.13, 0.25, 0.48] },
  { title: 'Principles of Managerial Finance',      callNumber: 'HG 4026 .G58',  color: [0.16, 0.40, 0.28] },
  { title: 'Organic Chemistry Fundamentals',        callNumber: 'QD 251 .M36',   color: [0.72, 0.46, 0.14] },
  { title: 'Filipino Heritage & Batangas History',  callNumber: 'DS 688 .B32',   color: [0.46, 0.22, 0.13] },
  { title: 'Modern Software Engineering',           callNumber: 'QA 76.75 .S65', color: [0.15, 0.36, 0.44] },
  { title: 'Clinical Nursing Foundations',          callNumber: 'RT 41 .P67',    color: [0.24, 0.22, 0.46] },
  { title: 'Educational Psychology in Practice',    callNumber: 'LB 1051 .W66',  color: [0.58, 0.18, 0.28] },
  { title: 'Civil Engineering Materials',           callNumber: 'TA 403 .M34',   color: [0.28, 0.32, 0.38] },
  { title: 'Philippine Literature Anthology',       callNumber: 'PL 5531 .L86',  color: [0.64, 0.16, 0.16] },
  { title: 'Financial Accounting & Reporting',      callNumber: 'HF 5635 .V34',  color: [0.14, 0.32, 0.52] },
  { title: 'Data Communications & Networking',      callNumber: 'TK 5105 .F68',  color: [0.18, 0.44, 0.38] },
  { title: 'General Biology & Ecology',             callNumber: 'QH 308 .C35',   color: [0.22, 0.46, 0.24] },
  { title: 'Ethics & Contemporary Society',         callNumber: 'BJ 1012 .R33',  color: [0.48, 0.14, 0.32] },
  { title: 'Structural Analysis Essentials',        callNumber: 'TA 645 .H52',   color: [0.42, 0.28, 0.16] },
  { title: 'Research Methods in Education',         callNumber: 'LB 1028 .C74',  color: [0.20, 0.28, 0.44] },
  { title: 'Macroeconomics for the Philippines',    callNumber: 'HB 172 .M36',   color: [0.68, 0.38, 0.14] },
  { title: 'Database System Concepts',              callNumber: 'QA 76.9 .S55',  color: [0.12, 0.22, 0.40] },
  { title: 'Human Anatomy & Physiology Atlas',      callNumber: 'QP 34.5 .M37',  color: [0.56, 0.12, 0.18] },
  { title: 'Public Administration & Governance',    callNumber: 'JF 1351 .C37',  color: [0.22, 0.36, 0.42] },
  { title: 'Calculus with Analytic Geometry',       callNumber: 'QA 303 .L44',   color: [0.34, 0.20, 0.46] },
];

/**
 * Generates well-spaced book coordinates across ALL 28 Second Floor reading tables.
 * Every book sits ~0.28–0.32 m from an accessible table edge (easy arm's-length reach)
 * and maintains >= 0.90 m separation from any other stray book (never clumped/dikit-dikit)
 * and >= 0.50 m clearance from seated ambient readers' open books & Faculty desk tents.
 */
function buildTableBookSpecs() {
  const specs = [];
  let idx = 0;

  const addBook = (tableLabel, x, z, rotY) => {
    const template = BOOK_CATALOG_POOL[idx % BOOK_CATALOG_POOL.length];
    idx++;
    specs.push({
      id: `sf_tbl_book_${String(idx).padStart(2, '0')}`,
      title: template.title,
      callNumber: template.callNumber,
      color: template.color,
      tableLabel,
      x: +x.toFixed(3),
      z: +z.toFixed(3),
      rotY: +rotY.toFixed(3),
      width: 0.21 + (idx % 3) * 0.015,
      height: 0.032 + (idx % 3) * 0.006,
      depth: 0.27 + (idx % 2) * 0.025,
    });
  };

  // 1. East Golden-Oak Reading Wing (12 tables: X = 11.55 & 15.45, Z = 7.20..19.70, size 2.20m X x 1.24m Z)
  const eastZs = [7.20, 9.70, 12.20, 14.70, 17.20, 19.70];
  eastZs.forEach((tz, rIdx) => {
    // Inner East column (X = 11.55): 2 nicely spread books on alternating corners (1.36m apart!)
    // Seated readers sit along center X = 11.55 — corners stay >= 0.72m clear!
    const flip = rIdx % 2 === 0 ? 1 : -1;
    addBook(`East Oak Table W-${rIdx + 1}`, 11.55 - 0.68, tz - 0.30 * flip, 0.22 * flip);
    if (rIdx !== 2) {
      addBook(`East Oak Table W-${rIdx + 1}`, 11.55 + 0.68, tz + 0.30 * flip, -0.34 * flip);
    }

    // Outer East window column (X = 15.45): 1-2 well-spaced books per table
    addBook(`East Oak Table E-${rIdx + 1}`, 15.45 - 0.66, tz + 0.28 * flip, -0.18 * flip);
    if (rIdx % 2 === 0) {
      addBook(`East Oak Table E-${rIdx + 1}`, 15.45 + 0.64, tz - 0.30 * flip, 0.31 * flip);
    }
  });

  // 2. East White Faculty Column (3 tables: X = 6.20, Z = 17.50, 14.88, 12.26, size 1.32m X x 2.60m Z)
  [17.50, 14.88, 12.26].forEach((tz, fIdx) => {
    const sign = fIdx % 2 === 0 ? 1 : -1;
    addBook(`Faculty White Table ${fIdx + 1}`, 6.20 - 0.34 * sign, tz - 0.78, 0.28 * sign);
    addBook(`Faculty White Table ${fIdx + 1}`, 6.20 + 0.34 * sign, tz + 0.76, -0.24 * sign);
  });

  // 3. North Foreground White Faculty Tables (Z = 21.10; rotY = PI/2 -> 2.10..2.20m X x 1.45m Z)
  // Stay clear of center blue desk tents at (0.75, 21.10) & (3.05, 21.10) and reader r_2f_fac book at (0.75, 20.67)!
  addBook('Faculty North Table W', -2.35 - 0.62, 21.10 + 0.42,  0.19);
  addBook('Faculty North Table W', -2.35 + 0.64, 21.10 - 0.42, -0.27);
  addBook('Faculty North Table C',  0.75 - 0.72, 21.10 + 0.42, -0.15);
  addBook('Faculty North Table C',  0.75 + 0.72, 21.10 - 0.40,  0.33);
  addBook('Faculty North Table E',  3.05 - 0.64, 21.10 + 0.42,  0.24);
  addBook('Faculty North Table E',  3.05 + 0.70, 21.10 - 0.40, -0.21);

  // 4. West Golden-Oak Reading Wing (10 tables: X = -13.45 & -9.60, Z = 6.90..16.10, size 1.32m X x 2.28m Z)
  // Note: r_2f_w1 book at (-9.22, 11.50) on (-9.60, 11.50); r_2f_w2 book at (-13.83, 14.58) on (-13.45, 13.80).
  [6.90, 9.20, 11.50, 13.80, 16.10].forEach((tz, wIdx) => {
    const sign = wIdx % 2 === 0 ? 1 : -1;
    // Inner West column (X = -9.60)
    addBook(`West Oak Table E-${wIdx + 1}`, -9.60 - 0.34, tz - 0.72,  0.25 * sign);
    if (wIdx % 2 === 0) {
      addBook(`West Oak Table E-${wIdx + 1}`, -9.60 + 0.34, tz + 0.74, -0.30 * sign);
    }

    // Outer West window column (X = -13.45)
    addBook(`West Oak Table W-${wIdx + 1}`, -13.45 + 0.34, tz - 0.74, -0.22 * sign);
    if (wIdx === 0 || wIdx === 4) {
      addBook(`West Oak Table W-${wIdx + 1}`, -13.45 - 0.34, tz + 0.68, 0.29 * sign);
    }
  });

  return specs;
}

export const TABLE_BOOK_SPECS = buildTableBookSpecs();

export class BookReturnTaskSystem {
  constructor(scene, quest) {
    this.scene = scene;
    this.quest = quest;
    this._state = this._load();
    this._bookNodes = new Map();
    this._bookById = new Map(TABLE_BOOK_SPECS.map(b => [b.id, b]));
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
      allClearBonusClaimed: false,
    };
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this._fresh();
      const parsed = JSON.parse(raw) || {};
      const validIds = new Set(TABLE_BOOK_SPECS.map(b => b.id));
      const returnedIds = Array.isArray(parsed.returnedIds)
        ? [...new Set(parsed.returnedIds.filter(id => validIds.has(id)))]
        : [];
      const explicitAccepted = Boolean(parsed.accepted) && Boolean(parsed.explicitAccepted);
      const carriedIds = explicitAccepted && Array.isArray(parsed.carriedIds)
        ? parsed.carriedIds.filter(id => validIds.has(id) && !returnedIds.includes(id)).slice(0, MAX_CARRY_BOOKS)
        : [];
      return {
        accepted: explicitAccepted,
        explicitAccepted,
        carriedIds,
        returnedIds,
        allClearBonusClaimed: Boolean(parsed.allClearBonusClaimed),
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
    const carriedBooks = this._state.carriedIds
      .map(id => this._bookById.get(id))
      .filter(Boolean);
    const totalBooks = TABLE_BOOK_SPECS.length;
    const returnedCount = this._state.returnedIds.length;
    const carriedCount = carriedBooks.length;
    const remainingOnTables = Math.max(0, totalBooks - returnedCount - carriedCount);
    const pendingXp = carriedCount * XP_PER_BOOK + (carriedCount >= MAX_CARRY_BOOKS ? FULL_LOAD_BONUS : 0);

    return {
      accepted: this._state.accepted,
      carriedIds: [...this._state.carriedIds],
      carriedBooks,
      carriedCount,
      maxCarry: MAX_CARRY_BOOKS,
      returnedCount,
      totalBooks,
      remainingOnTables,
      pendingXp,
      allReturned: returnedCount >= totalBooks,
    };
  }

  acceptTask() {
    this._state.accepted = true;
    this._state.explicitAccepted = true;
    this._save();
    this.updateHUD();
    showFeedback('📚 Task Active! Pick up stray books from 2F tables (max 5/trip) and return even 1 to Ms. Marisol at the 2F Circulation Desk.', 'info', 4500);
  }

  /**
   * Builds all well-spaced 3D interactive stray books across every 2F reading table.
   * Parented to secondFloorInterior so they auto-toggle cleanly when switching floors.
   */
  spawn2FTableBooks(secondFloorInterior) {
    if (!secondFloorInterior || !this.scene) return [];

    const createdTriggerMeshes = [];
    const pageMat = this._getOrCreateMat('sf_stray_book_pages', [0.95, 0.92, 0.84], 0.08);
    const goldMat = this._getOrCreateMat('sf_stray_book_gold',  [0.92, 0.74, 0.22], 0.45);
    const labelMat = this._getOrCreateMat('sf_stray_book_lbl',  [0.97, 0.97, 0.98], 0.06);

    const carriedSet  = new Set(this._state.carriedIds);
    const returnedSet = new Set(this._state.returnedIds);

    for (const spec of TABLE_BOOK_SPECS) {
      const bookRoot = new BABYLON.TransformNode(`sf_stray_root_${spec.id}`, this.scene);
      bookRoot.parent = secondFloorInterior;
      bookRoot.position = new BABYLON.Vector3(spec.x, 0.752, spec.z);
      bookRoot.rotation.y = spec.rotY;

      const coverKey = `sf_stray_cov_${spec.color.map(v => Math.round(v * 100)).join('_')}`;
      const coverMat = this._getOrCreateMat(coverKey, spec.color, 0.22);

      const meta = {
        type: 'stray_book_2f',
        bookId: spec.id,
        title: spec.title,
        callNumber: spec.callNumber,
        tableLabel: spec.tableLabel,
        name: spec.title,
        prompt: `[E] Pick Up "${spec.title}"`,
        position: new BABYLON.Vector3(spec.x, FLOOR_HEIGHT + 0.77, spec.z),
        halfW: 0.16,
        halfD: 0.16,
      };

      // Hardcover top, bottom, and spine + crisp cream pages block
      const coverTop = BABYLON.MeshBuilder.CreateBox(`sf_stray_top_${spec.id}`, {
        width: spec.width, height: 0.006, depth: spec.depth,
      }, this.scene);
      coverTop.parent = bookRoot;
      coverTop.position = new BABYLON.Vector3(0, spec.height - 0.003, 0);
      coverTop.material = coverMat;
      coverTop.checkCollisions = false;
      coverTop.isPickable = true;
      coverTop.metadata = meta;

      const coverBot = BABYLON.MeshBuilder.CreateBox(`sf_stray_bot_${spec.id}`, {
        width: spec.width, height: 0.005, depth: spec.depth,
      }, this.scene);
      coverBot.parent = bookRoot;
      coverBot.position = new BABYLON.Vector3(0, 0.0025, 0);
      coverBot.material = coverMat;
      coverBot.checkCollisions = false;
      coverBot.isPickable = false;

      const pages = BABYLON.MeshBuilder.CreateBox(`sf_stray_pg_${spec.id}`, {
        width: spec.width - 0.014, height: spec.height - 0.010, depth: spec.depth - 0.014,
      }, this.scene);
      pages.parent = bookRoot;
      pages.position = new BABYLON.Vector3(0.005, spec.height / 2, 0);
      pages.material = pageMat;
      pages.checkCollisions = false;
      pages.isPickable = false;

      const spine = BABYLON.MeshBuilder.CreateBox(`sf_stray_sp_${spec.id}`, {
        width: 0.014, height: spec.height, depth: spec.depth,
      }, this.scene);
      spine.parent = bookRoot;
      spine.position = new BABYLON.Vector3(-spec.width / 2 + 0.007, spec.height / 2, 0);
      spine.material = coverMat;
      spine.checkCollisions = false;
      spine.isPickable = false;

      // Subtle gold title band & white call-number sticker on cover
      const titleBand = BABYLON.MeshBuilder.CreateBox(`sf_stray_gld_${spec.id}`, {
        width: spec.width * 0.62, height: 0.002, depth: 0.036,
      }, this.scene);
      titleBand.parent = bookRoot;
      titleBand.position = new BABYLON.Vector3(0.01, spec.height + 0.001, 0.045);
      titleBand.material = goldMat;
      titleBand.checkCollisions = false;
      titleBand.isPickable = false;

      const callSticker = BABYLON.MeshBuilder.CreateBox(`sf_stray_lbl_${spec.id}`, {
        width: 0.016, height: spec.height * 0.62, depth: 0.045,
      }, this.scene);
      callSticker.parent = bookRoot;
      callSticker.position = new BABYLON.Vector3(-spec.width / 2 + 0.006, spec.height / 2, -spec.depth * 0.34);
      callSticker.material = labelMat;
      callSticker.checkCollisions = false;
      callSticker.isPickable = false;

      // Clean invisible click/interact bounding box snug around the book
      const hitbox = BABYLON.MeshBuilder.CreateBox(`sf_stray_hit_${spec.id}`, {
        width: spec.width + 0.08, height: 0.14, depth: spec.depth + 0.08,
      }, this.scene);
      hitbox.parent = bookRoot;
      hitbox.position = new BABYLON.Vector3(0, 0.06, 0);
      hitbox.isVisible = false;
      hitbox.checkCollisions = false;
      hitbox.isPickable = true;
      hitbox.metadata = meta;

      const isAlreadyTaken = carriedSet.has(spec.id) || returnedSet.has(spec.id);
      if (isAlreadyTaken) {
        bookRoot.setEnabled(false);
      }

      this._bookNodes.set(spec.id, { bookRoot, hitbox, meta, spec });
      createdTriggerMeshes.push(hitbox);
    }

    this._ensureHUD();
    this.updateHUD();

    // Auto-show/hide the 2F Carry HUD cleanly as player changes floors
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

    console.log(`[BookReturnTask] Placed ${TABLE_BOOK_SPECS.length} well-spaced books across 28 Second Floor reading tables.`);
    return createdTriggerMeshes;
  }

  _getOrCreateMat(key, rgb, spec = 0.15) {
    let m = this.scene.getMaterialByName?.(key);
    if (m) return m;
    m = new BABYLON.StandardMaterial(key, this.scene);
    m.diffuseColor  = new BABYLON.Color3(rgb[0], rgb[1], rgb[2]);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    m.specularPower = 28;
    if ('maxSimultaneousLights' in m) m.maxSimultaneousLights = 4;
    if ('ditheringEnabled' in m) m.ditheringEnabled = false;
    return m;
  }

  pickupBook(bookMeta) {
    const id = bookMeta?.bookId;
    const spec = this._bookById.get(id);
    if (!spec) return { ok: false, reason: 'not_found' };

    if (!this._state.accepted) {
      showFeedback(
        '📚 Talk to Ms. Marisol D. Villanueva at the 2F Circulation Desk to accept the 2F Book Return task first.',
        'info',
        3400
      );
      return { ok: false, reason: 'not_accepted' };
    }

    if (this._state.returnedIds.includes(id) || this._state.carriedIds.includes(id)) {
      return { ok: false, reason: 'already_taken' };
    }

    if (this._state.carriedIds.length >= MAX_CARRY_BOOKS) {
      showFeedback(
        `🎒 Hands full (${MAX_CARRY_BOOKS}/${MAX_CARRY_BOOKS} books)! Return them to Ms. Marisol at the 2F Circulation Desk first.`,
        'info',
        3600
      );
      return { ok: false, reason: 'full', carriedCount: this._state.carriedIds.length };
    }

    this._state.carriedIds.push(id);
    this._save();

    const entry = this._bookNodes.get(id);
    if (entry?.bookRoot) {
      entry.bookRoot.setEnabled(false);
    }

    this.updateHUD();
    const carried = this._state.carriedIds.length;
    if (carried >= MAX_CARRY_BOOKS) {
      showFeedback(
        `🎒 Carrying ${carried}/${MAX_CARRY_BOOKS} books (max load)! Return them to Ms. Marisol at the 2F Circulation Desk.`,
        'success',
        4200
      );
    } else {
      showFeedback(
        `📚 Picked up "${spec.title}" (${carried}/${MAX_CARRY_BOOKS} carried) — return anytime to 2F Circulation Desk!`,
        'info',
        3200
      );
    }

    return { ok: true, carriedCount: carried, book: spec };
  }

  turnInCarriedBooks() {
    const count = this._state.carriedIds.length;
    if (count === 0) {
      return { ok: false, count: 0, totalXp: 0 };
    }

    const turnedTitles = this._state.carriedIds
      .map(id => this._bookById.get(id)?.title)
      .filter(Boolean);

    for (const id of this._state.carriedIds) {
      if (!this._state.returnedIds.includes(id)) {
        this._state.returnedIds.push(id);
      }
    }
    this._state.carriedIds = [];
    this._state.accepted = false;
    this._state.explicitAccepted = false;

    const baseXp = count * XP_PER_BOOK;
    const fullBonus = count >= MAX_CARRY_BOOKS ? FULL_LOAD_BONUS : 0;
    let allClearBonus = 0;
    if (this._state.returnedIds.length >= TABLE_BOOK_SPECS.length && !this._state.allClearBonusClaimed) {
      this._state.allClearBonusClaimed = true;
      allClearBonus = ALL_CLEAR_BONUS;
    }
    const totalXp = baseXp + fullBonus + allClearBonus;

    this._save();
    this.updateHUD();

    this.quest?.awardXP?.(totalXp, '');
    const clearSuffix = allClearBonus > 0 ? ' All 2F tables cleared!' : '';
    showFeedback(`✅ Returned ${count} book${count === 1 ? '' : 's'} to Ms. Marisol at the 2F Circulation Desk!${clearSuffix}`, 'success', 3400);

    if (this._onProgressChange) {
      this._onProgressChange(this.getStatus());
    }

    return {
      ok: true,
      count,
      turnedTitles,
      baseXp,
      fullBonus,
      allClearBonus,
      totalXp,
      returnedCount: this._state.returnedIds.length,
      totalBooks: TABLE_BOOK_SPECS.length,
      allReturned: this._state.returnedIds.length >= TABLE_BOOK_SPECS.length,
    };
  }

  _ensureHUD() {
    if (typeof document === 'undefined' || !document.body) return;
    if (this._hudEl) return;
    const existing = document.getElementById('book-carry-hud');
    if (existing) {
      this._hudEl = existing;
      return;
    }
    const el = document.createElement('div');
    el.id = 'book-carry-hud';
    el.className = 'book-carry-hud hidden';
    (document.getElementById('hud-top-stack') || document.body).appendChild(el);
    this._hudEl = el;
  }

  updateHUD() {
    if (!this._hudEl) this._ensureHUD();
    if (!this._hudEl) return;

    const st = this.getStatus();
    const onSecondFloor = (this.scene?._onFloor ?? 0) === 1;
    const shouldShow = st.accepted && !st.allReturned && (onSecondFloor || st.carriedCount > 0);

    if (!shouldShow) {
      this._hudEl.classList.add('hidden');
      return;
    }

    this._hudEl.classList.remove('hidden');
    this._hudEl.classList.toggle('is-full', st.carriedCount >= st.maxCarry);

    const slots = Array.from({ length: st.maxCarry }, (_, i) =>
      `<span class="carry-slot ${i < st.carriedCount ? 'filled' : ''}"></span>`
    ).join('');

    const hint = st.carriedCount >= st.maxCarry
      ? 'Arms full! Return to 2F Circulation Desk'
      : st.carriedCount > 0
        ? 'Return anytime to 2F Circulation Desk'
        : `Roam 2F tables to collect up to ${st.maxCarry} books per trip`;

    this._hudEl.innerHTML = `
      <div class="carry-hud-top">
        <span class="carry-hud-title">📚 2F Book Return</span>
        <span class="carry-hud-count">${st.carriedCount} / ${st.maxCarry}</span>
      </div>
      <div class="carry-hud-slots">${slots}</div>
      <div class="carry-hud-meta">Returned: <strong>${st.returnedCount} / ${st.totalBooks}</strong> &bull; ${hint}</div>
    `;
  }
}
