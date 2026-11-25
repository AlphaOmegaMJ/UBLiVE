/**
 * minimap.js — GTA-Style Live HUD Radar Minimap + Full-Screen Interactive Blueprint Map
 *
 * Features:
 * 1. Live HUD Radar (#minimap-container / #minimap-canvas):
 *    - Player-centered GTA radar that rotates smoothly with camera heading (or toggles to North-Up)
 *    - Orbiting "N" (North) compass indicator on the radar bezel
 *    - Real-time architectural room blocks, walls, doorways, staircases, OPAC terminals,
 *      Circulation Desks, and live NPC blips (! available mission, ✓ completed, 🔵 patrolling staff)
 *    - GTA-style GPS Waypoint route line + edge-clamped target blip (🎯) when a destination is set
 *    - Bottom street/zone bar showing Floor (1F / 2F) + current room name
 *    - Clicking or tapping the Radar opens the Full-Screen Interactive GTA Map Modal
 *
 * 2. Full-Screen Interactive GTA Map (<dialog id="gta-map-dialog" closedby="any">):
 *    - Floor Switcher (1F Ground Floor — 14 Areas / 2F Second Floor — 7 Areas)
 *    - High-resolution interactive 2D floor plan canvas (#gta-fullmap-canvas) where clicking
 *      any room sets or clears a GTA GPS Waypoint (🎯)
 *    - Interactive 21-Area Directory & Blip Legend sidebar with live exploration status
 */

import { BW, WD, ED, BD_MAX, V1X, V3X, WEST_DOOR_Z, WEST_DOOR_W } from './layout/anchors.js';
import { MISSION_GATED_SECTIONS } from './systems/questSystem.js?v=12.67';
import { isNpcMissionCompleted } from './npc/libraryPopulation.js?v=12.67';

const DOOR_H_HALF = WEST_DOOR_W / 2;

const RADAR_SIZE = 168;
const RADAR_RADIUS = 72;
const RADAR_WORLD_SPAN = 14.5; // metres visible from center to radar edge

const FULL_W = 740;
const FULL_H = 500;
const FULL_WORLD_MIN_X = -29.0;
const FULL_WORLD_MAX_X =  18.5;
const FULL_WORLD_MIN_Z =  -1.2;
const FULL_WORLD_MAX_Z =  30.2;

const BUILDING_POLY = [
  [-BW / 2,  BD_MAX      ],
  [ BW / 2,  BD_MAX      ],
  [ BW / 2,  BD_MAX - ED ],
  [ V1X,     BD_MAX - ED ],
  [ V1X,     0           ],
  [ V3X,     0           ],
  [ V3X,     BD_MAX - WD ],
  [-BW / 2,  BD_MAX - WD ],
];

// Canonical 21 UB Library Sections with exact floor & AABB bounds
export const MAP_ZONES = [
  // ── Ground Floor (1F — 14 Sections) ──
  { id: 'outdoor_study_area',  floor: 0, short: 'Outdoor Commons',  label: 'Outdoor Study Commons',             minX: -28.00, maxX: -18.50, minZ:  2.50, maxZ: 14.50 },
  { id: 'discussion_room_1',   floor: 0, short: 'Discussion Rm 1',  label: 'Discussion Room 1',                 minX: -17.30, maxX: -14.55, minZ:  9.00, maxZ: 15.05 },
  { id: 'lobby',               floor: 0, short: 'Lobby / Circ.',    label: 'Lobby / Circulation Desk',          minX: -11.30, maxX:  -2.50, minZ: 19.40, maxZ: 28.95 },
  { id: 'periodicals',         floor: 0, short: 'Periodicals',      label: 'Periodicals Section',               minX: -11.30, maxX:  -5.38, minZ: 10.75, maxZ: 19.35 },
  { id: 'internet_room',       floor: 0, short: 'Internet Room',    label: 'Internet Room / E-Library',         minX: -11.20, maxX:   0.45, minZ:  5.20, maxZ: 10.60 },
  { id: 'staff_office',        floor: 0, short: 'Chief Office',     label: "Chief Librarian's Office",          minX:  -5.28, maxX:  -2.48, minZ: 10.72, maxZ: 15.58 },
  { id: 'audio_visual',        floor: 0, short: 'Consult / AV',     label: 'Audio Visual & Consultation Room',  minX:  -2.38, maxX:   0.42, minZ: 10.72, maxZ: 15.58 },
  { id: 'reading_area',        floor: 0, short: 'Reading Area',     label: 'Main Reading Area',                 minX:  -2.45, maxX:   7.45, minZ: 18.95, maxZ: 28.95 },
  { id: 'gen_references',      floor: 0, short: 'Gen. Ref & Law',   label: 'General References & Law Library',  minX:   0.45, maxX:   8.14, minZ:  7.50, maxZ: 16.20 },
  { id: 'study_area',          floor: 0, short: 'Study Area',       label: 'Study Area',                        minX:   8.15, maxX:  11.35, minZ:  7.50, maxZ: 16.20 },
  { id: 'undergrad_theses',    floor: 0, short: 'Undergrad Theses', label: 'Undergraduate Theses Section',      minX:  11.36, maxX:  13.50, minZ:  7.50, maxZ: 16.20 },
  { id: 'graduate_collection', floor: 0, short: 'Graduate Stacks',  label: 'Graduate Collection Stacks',        minX:  13.55, maxX:  17.25, minZ:  3.30, maxZ: 15.40 },
  { id: 'technical_room',      floor: 0, short: 'Technical Room',   label: 'Technical Services Room',           minX:   7.62, maxX:  13.48, minZ: 18.96, maxZ: 28.95 },
  { id: 'heritage_center',     floor: 0, short: 'Heritage Center',  label: 'Batangas Heritage Center',          minX:  13.58, maxX:  17.25, minZ: 18.96, maxZ: 28.95 },

  // ── Second Floor (2F — 7 Sections) ──
  { id: 'filipiniana',         floor: 1, short: 'West Wing/Carrels',label: '2F Filipiniana & Study Carrels',    minX: -15.50, maxX:  -5.15, minZ:  5.30, maxZ: 19.50 },
  { id: 'discussion_room',     floor: 1, short: 'Discussion Rm 3',  label: '2F Discussion Room 3',              minX:  -7.60, maxX:  -1.68, minZ: 25.58, maxZ: 28.95 },
  { id: 'faculty_reading',     floor: 1, short: 'Faculty Area',     label: '2F Faculty Reading Area',           minX:  -4.20, maxX:   7.60, minZ: 19.25, maxZ: 24.40 },
  { id: 'gen_circulation',     floor: 1, short: 'Stacks 1–12',      label: '2F General Circulation Stacks 1–12',minX:  -4.80, maxX:   5.50, minZ:  9.00, maxZ: 19.20 },
  { id: 'new_acquisition',     floor: 1, short: 'New Acquisitions', label: '2F New Acquisitions Section',       minX:  -0.35, maxX:   4.80, minZ: 25.58, maxZ: 28.95 },
  { id: 'storage',             floor: 1, short: '2F Circulation',   label: '2F Circulation Desk & Staff Area',  minX:   5.80, maxX:  13.50, minZ: 24.45, maxZ: 28.95 },
  { id: 'museum',              floor: 1, short: 'UB Museum',        label: '2F University of Batangas Museum',  minX:   0.50, maxX:  17.25, minZ:  0.00, maxZ:  5.28 },
];

// Key fixed points of interest (OPAC, Circulation, Stairs)
const FIXED_POIS = [
  { id: 'poi_opac_1f',   floor: 0, type: 'opac',   label: '1F 4-Bay OPAC Kiosks',    x: -11.65, z: 11.45 },
  { id: 'poi_circ_1f',   floor: 0, type: 'circ',   label: '1F Chief Circulation Desk',x:  -3.90, z: 27.10 },
  { id: 'poi_cart_1f',   floor: 0, type: 'cart',   label: '1F Book Return Cart',      x:   5.45, z: 28.38 },
  { id: 'poi_stairs_s1', floor: 0, type: 'stairs', label: 'South Stairs (to 2F)',     x: -13.80, z:  7.20 },
  { id: 'poi_stairs_n1', floor: 0, type: 'stairs', label: 'North Stairs (to 2F)',     x: -13.80, z: 23.40 },
  { id: 'poi_opac_2f',   floor: 1, type: 'opac',   label: '2F OPAC Terminal',         x:  -1.02, z: 24.85 },
  { id: 'poi_circ_2f',   floor: 1, type: 'circ',   label: '2F Circulation Counter',   x:   8.25, z: 24.58 },
  { id: 'poi_stairs_w2', floor: 1, type: 'stairs', label: '2F West Entrance Stairs',  x: -10.88, z: 23.52 },
  { id: 'poi_stairs_e2', floor: 1, type: 'stairs', label: '2F East Exit Stairs',      x:  13.65, z: 23.52 },
];

export class Minimap {
  constructor(canvas, player, sections = [], scene = null, options = {}) {
    this._canvas        = canvas;
    this._ctx           = canvas?.getContext?.('2d') || null;
    this._player        = player;
    this._sections      = sections;
    this._scene         = scene;
    this._questSystem   = options.questSystem || scene?._questSystem || null;
    this._manager       = options.interactionManager || null;
    this._floor         = 0;        // 0 = Ground Floor, 1 = Second Floor
    this._viewFloor     = 0;        // Selected floor in the Full GTA Map modal
    this._rotateWithCam = true;     // GTA-style rotating radar by default
    this._waypoint      = null;     // { id, label, floor, x, z }
    this._lastCloseTime = 0;

    if (this._canvas) {
      this._canvas.width  = RADAR_SIZE;
      this._canvas.height = RADAR_SIZE;
    }

    this._dialog       = typeof document !== 'undefined' ? document.getElementById('gta-map-dialog') : null;
    this._fullCanvas   = typeof document !== 'undefined' ? document.getElementById('gta-fullmap-canvas') : null;
    this._fullCtx      = this._fullCanvas?.getContext?.('2d') || null;
    this._dirListEl    = typeof document !== 'undefined' ? document.getElementById('gta-map-directory') : null;
    this._wpBannerEl   = typeof document !== 'undefined' ? document.getElementById('gta-map-waypoint-status') : null;
    this._zoneLabelEl  = typeof document !== 'undefined' ? document.getElementById('minimap-zone-name') : null;
    this._floorBadgeEl = typeof document !== 'undefined' ? document.getElementById('minimap-floor-badge') : null;
    this._compassNEl   = typeof document !== 'undefined' ? document.getElementById('minimap-north-pin') : null;

    if (this._fullCanvas) {
      this._fullCanvas.width  = FULL_W;
      this._fullCanvas.height = FULL_H;
    }

    this._setupControls();
    this._drawRadar();

    // Smooth ~22 FPS render update tied to Babylon frame loop (or fallback interval)
    let lastDraw = 0;
    if (this._scene?.onBeforeRenderObservable) {
      this._scene.onBeforeRenderObservable.add(() => {
        const now = performance.now();
        if (now - lastDraw < 45) return;
        lastDraw = now;
        this._tick();
      });
    } else {
      setInterval(() => this._tick(), 80);
    }
  }

  get lastCloseTime() {
    return this._lastCloseTime;
  }

  isFullMapOpen() {
    return Boolean(this._dialog?.open);
  }

  _getVisitedSet() {
    const qs = this._questSystem || this._scene?._questSystem;
    const arr = qs?._state?.visitedSections || [];
    return new Set(arr);
  }

  _isMuseumUnlocked() {
    const qs = this._questSystem || this._scene?._questSystem;
    if (!qs || typeof qs.getProgress !== 'function') return false;
    const p = qs.getProgress();
    return p.totalSections > 0 && p.visited >= p.totalSections;
  }

  _getCurrentFloor() {
    if (this._scene?._onFloor === 1) return 1;
    if ((this._player?.position?.y ?? 0) > 3.2) return 1;
    return 0;
  }

  _findZoneAt(x, z, floor) {
    for (const zDef of MAP_ZONES) {
      if (zDef.floor !== floor) continue;
      if (x >= zDef.minX && x <= zDef.maxX && z >= zDef.minZ && z <= zDef.maxZ) {
        return zDef;
      }
    }
    return null;
  }

  setWaypoint(zoneDef) {
    if (!zoneDef) {
      this._waypoint = null;
    } else {
      const cx = (zoneDef.minX + zoneDef.maxX) / 2;
      const cz = (zoneDef.minZ + zoneDef.maxZ) / 2;
      this._waypoint = {
        id: zoneDef.id,
        label: zoneDef.label,
        short: zoneDef.short,
        floor: zoneDef.floor,
        x: cx,
        z: cz,
      };
    }
    this._updateWaypointUI();
    this._renderDirectoryList();
    if (this.isFullMapOpen()) this._drawFullMap();
    this._drawRadar();
  }

  _updateWaypointUI() {
    if (!this._wpBannerEl) return;
    if (!this._waypoint) {
      this._wpBannerEl.innerHTML = `<span class="gta-wp-muted">🎯 Click any room on the map or directory to set a GPS Waypoint</span>`;
    } else {
      const flLbl = this._waypoint.floor === 1 ? '2F' : '1F';
      this._wpBannerEl.innerHTML = `
        <span class="gta-wp-active">🎯 <strong>GPS Waypoint:</strong> ${this._waypoint.label} (${flLbl})</span>
        <button type="button" id="gta-clear-wp-btn" class="gta-clear-wp-btn">✕ Clear GPS</button>
      `;
      this._wpBannerEl.querySelector('#gta-clear-wp-btn')?.addEventListener('click', () => this.setWaypoint(null));
    }
  }

  openFullMap() {
    if (!this._dialog || this._dialog.open) return;
    this._viewFloor = this._getCurrentFloor();
    this._syncFloorButtons();
    this._updateWaypointUI();
    this._renderDirectoryList();
    try {
      this._player?.cameraDirection?.set?.(0, 0, 0);
      this._player?.cameraRotation?.set?.(0, 0, 0);
      if (typeof this._dialog.showModal === 'function') {
        this._dialog.showModal();
      } else {
        this._dialog.setAttribute('open', '');
      }
      this._drawFullMap();
    } catch (e) {
      console.warn('[GTA Map] Could not open full map dialog:', e);
    }
  }

  closeFullMap() {
    if (!this._dialog || !this._dialog.open) return;
    if (typeof this._dialog.close === 'function') {
      this._dialog.close();
    } else {
      this._dialog.removeAttribute('open');
    }
  }

  toggleFullMap() {
    if (this.isFullMapOpen()) this.closeFullMap();
    else this.openFullMap();
  }

  _setupControls() {
    if (typeof document === 'undefined') return;

    // 1. Clicking the HUD Radar opens the Full-Screen GTA Map
    const radarWrap = document.getElementById('minimap-radar-click');
    radarWrap?.addEventListener('click', () => this.openFullMap());

    // 2. Toggle Rotating vs North-Up radar mode
    const modeBtn = document.getElementById('minimap-mode-btn');
    modeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this._rotateWithCam = !this._rotateWithCam;
      modeBtn.textContent = this._rotateWithCam ? '🧭 ROT' : '⬆️ N-UP';
      modeBtn.title = this._rotateWithCam
        ? 'Rotating GTA Radar (click for North-Up)'
        : 'North-Up Radar (click for Rotating GTA Radar)';
      this._drawRadar();
    });

    // 3. Top-right HUD "🗺️ Map" button
    document.getElementById('hud-map-btn')?.addEventListener('click', () => this.toggleFullMap());

    // 4. Floor switcher tabs inside the Full GTA Map modal
    const btn1F = document.getElementById('gta-map-tab-1f');
    const btn2F = document.getElementById('gta-map-tab-2f');
    btn1F?.addEventListener('click', () => {
      this._viewFloor = 0;
      this._syncFloorButtons();
      this._renderDirectoryList();
      this._drawFullMap();
    });
    btn2F?.addEventListener('click', () => {
      this._viewFloor = 1;
      this._syncFloorButtons();
      this._renderDirectoryList();
      this._drawFullMap();
    });

    // 5. Clicking a room on the Full-Screen GTA Map canvas sets/toggles GPS Waypoint
    this._fullCanvas?.addEventListener('click', (e) => {
      const rect = this._fullCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const sx = (e.clientX - rect.left) * (FULL_W / rect.width);
      const sy = (e.clientY - rect.top) * (FULL_H / rect.height);
      const { wx, wz } = this._fromFullCanvas(sx, sy);
      const hit = this._findZoneAt(wx, wz, this._viewFloor);
      if (hit) {
        if (this._waypoint?.id === hit.id) {
          this.setWaypoint(null);
        } else {
          this.setWaypoint(hit);
        }
      }
    });

    // 6. Native <dialog> close handling & light-dismiss fallback per modern-web-guidance
    if (this._dialog) {
      this._dialog.addEventListener('close', () => {
        this._lastCloseTime = performance.now();
        this._dialog.returnValue = '';
      });

      if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
        this._dialog.addEventListener('click', (event) => {
          if (event.target !== this._dialog) return;
          const rect = this._dialog.getBoundingClientRect();
          const inside = (
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width
          );
          if (!inside) this._dialog.close();
        });
      }
    }
  }

  _syncFloorButtons() {
    if (typeof document === 'undefined') return;
    document.getElementById('gta-map-tab-1f')?.classList.toggle('active', this._viewFloor === 0);
    document.getElementById('gta-map-tab-2f')?.classList.toggle('active', this._viewFloor === 1);
  }

  _renderDirectoryList() {
    if (!this._dirListEl) return;
    const visited = this._getVisitedSet();
    const zones = MAP_ZONES.filter(z => z.floor === this._viewFloor);
    const museumUnlocked = this._isMuseumUnlocked();

    this._dirListEl.innerHTML = zones.map((z) => {
      const isVis = visited.has(z.id);
      const gate = MISSION_GATED_SECTIONS[z.id];
      const gateDone = gate ? isNpcMissionCompleted(gate.missionId) : true;
      const isWp = this._waypoint?.id === z.id;
      let badgeHtml = '';
      if (z.id === 'museum' && !museumUnlocked) {
        badgeHtml = `<span class="gta-dir-badge badge-locked">${isVis ? '✓ Door Cataloged' : '🔒 Unlock at 100%'}</span>`;
      } else if (isVis) {
        badgeHtml = `<span class="gta-dir-badge badge-done">✓ Explored</span>`;
      } else if (gate && !gateDone) {
        badgeHtml = `<span class="gta-dir-badge badge-mission">! NPC Mission</span>`;
      } else {
        badgeHtml = `<span class="gta-dir-badge badge-open">📍 Explore</span>`;
      }

      return `
        <button type="button" class="gta-dir-item ${isWp ? 'active-wp' : ''} ${isVis ? 'is-visited' : ''}" data-zone-id="${z.id}">
          <div class="gta-dir-main">
            <span class="gta-dir-name">${isWp ? '🎯 ' : ''}${z.label}</span>
            ${gate ? `<span class="gta-dir-sub">Guide: ${gate.npcName}</span>` : ''}
          </div>
          <div class="gta-dir-right">
            ${badgeHtml}
            <span class="gta-dir-gps-pill">${isWp ? 'Active GPS' : 'Set GPS'}</span>
          </div>
        </button>
      `;
    }).join('');

    this._dirListEl.querySelectorAll('.gta-dir-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zId = btn.getAttribute('data-zone-id');
        const zDef = MAP_ZONES.find(z => z.id === zId);
        if (!zDef) return;
        if (this._waypoint?.id === zDef.id) {
          this.setWaypoint(null);
        } else {
          this.setWaypoint(zDef);
        }
      });
    });
  }

  _tick() {
    const curFloor = this._getCurrentFloor();
    if (curFloor !== this._floor) {
      this._floor = curFloor;
    }

    // Clear waypoint automatically when player arrives inside the target zone
    const pp = this._player?.position;
    if (pp && this._waypoint && this._waypoint.floor === this._floor) {
      const zDef = MAP_ZONES.find(z => z.id === this._waypoint.id);
      if (zDef && pp.x >= zDef.minX && pp.x <= zDef.maxX && pp.z >= zDef.minZ && pp.z <= zDef.maxZ) {
        this._waypoint = null;
        this._updateWaypointUI();
        if (this.isFullMapOpen()) this._renderDirectoryList();
      }
    }

    this._drawRadar();
    if (this.isFullMapOpen()) {
      this._drawFullMap();
    }
  }

  // ── 1. LIVE GTA HUD RADAR RENDERING ──────────────────────────────────────────
  _drawRadar() {
    const ctx = this._ctx;
    if (!ctx || !this._player?.position) return;

    const pp = this._player.position;
    const camYaw = this._player.rotation?.y ?? 0;
    const floor = this._floor;
    const visited = this._getVisitedSet();

    // Update floor pill & current street/zone bar
    if (this._floorBadgeEl) {
      this._floorBadgeEl.textContent = floor === 1 ? '2F' : '1F';
    }
    if (this._zoneLabelEl) {
      const curZone = this._findZoneAt(pp.x, pp.z, floor);
      this._zoneLabelEl.textContent = curZone
        ? curZone.short
        : (floor === 1 ? '2F Promenade' : (pp.x < -17.33 ? 'Outdoor Courtyard' : '1F Corridor'));
    }

    // Update orbiting "N" compass badge on the circular radar bezel (percentage-based so it scales on mobile & desktop!)
    if (this._compassNEl) {
      const northAngle = this._rotateWithCam ? -camYaw - Math.PI / 2 : -Math.PI / 2;
      const orbitPct = 43.5;
      const nxPct = 50 + Math.cos(northAngle) * orbitPct;
      const nyPct = 50 + Math.sin(northAngle) * orbitPct;
      this._compassNEl.style.left = `${nxPct}%`;
      this._compassNEl.style.top  = `${nyPct}%`;
    }

    ctx.clearRect(0, 0, RADAR_SIZE, RADAR_SIZE);

    const cx0 = RADAR_SIZE / 2;
    const cy0 = RADAR_SIZE / 2;
    const scale = RADAR_RADIUS / RADAR_WORLD_SPAN;

    // World (wx, wz) -> Radar canvas (rx, ry) before rotation
    const toLocal = (wx, wz) => ({
      lx: (wx - pp.x) * scale,
      ly: -(wz - pp.z) * scale,
    });

    // World (wx, wz) -> Rotated screen coords around radar center
    const rotAngle = this._rotateWithCam ? -camYaw : 0;
    const cosA = Math.cos(rotAngle);
    const sinA = Math.sin(rotAngle);
    const toScreen = (wx, wz) => {
      const { lx, ly } = toLocal(wx, wz);
      return {
        sx: cx0 + (lx * cosA - ly * sinA),
        sy: cy0 + (lx * sinA + ly * cosA),
      };
    };

    ctx.save();
    // Circular radar clip
    ctx.beginPath();
    ctx.arc(cx0, cy0, RADAR_RADIUS, 0, Math.PI * 2);
    ctx.clip();

    // Radar dark background + subtle range rings
    const bgGrad = ctx.createRadialGradient(cx0, cy0, 8, cx0, cy0, RADAR_RADIUS);
    bgGrad.addColorStop(0, '#16202e');
    bgGrad.addColorStop(1, '#0b111a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, RADAR_SIZE, RADAR_SIZE);

    ctx.strokeStyle = 'rgba(200, 154, 44, 0.14)';
    ctx.lineWidth = 1;
    for (const r of [24, 48]) {
      ctx.beginPath();
      ctx.arc(cx0, cy0, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotate world layer around player center
    ctx.save();
    ctx.translate(cx0, cy0);
    if (this._rotateWithCam) {
      ctx.rotate(-camYaw);
    }

    // 1. Building footprint polygon
    ctx.beginPath();
    BUILDING_POLY.forEach(([bx, bz], idx) => {
      const { lx, ly } = toLocal(bx, bz);
      if (idx === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(248, 240, 220, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 164, 56, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 2. Floor rooms / zones
    for (const z of MAP_ZONES) {
      if (z.floor !== floor) continue;
      const p1 = toLocal(z.minX, z.maxZ);
      const p2 = toLocal(z.maxX, z.minZ);
      const rw = p2.lx - p1.lx;
      const rh = p2.ly - p1.ly;
      const isVis = visited.has(z.id);
      const isWp  = this._waypoint?.id === z.id;

      ctx.fillStyle = isWp
        ? 'rgba(192, 132, 252, 0.30)'
        : isVis
          ? 'rgba(34, 197, 94, 0.20)'
          : 'rgba(245, 197, 66, 0.11)';
      ctx.strokeStyle = isWp
        ? '#e879f9'
        : isVis
          ? 'rgba(74, 222, 128, 0.65)'
          : 'rgba(226, 200, 148, 0.35)';
      ctx.lineWidth = isWp ? 1.8 : 1;
      ctx.fillRect(p1.lx, p1.ly, rw, rh);
      ctx.strokeRect(p1.lx, p1.ly, rw, rh);
    }

    // 3. West main entrance door highlight on 1F
    if (floor === 0) {
      const d0 = toLocal(-BW / 2, WEST_DOOR_Z + DOOR_H_HALF);
      const d1 = toLocal(-BW / 2, WEST_DOOR_Z - DOOR_H_HALF);
      ctx.beginPath();
      ctx.moveTo(d0.lx, d0.ly);
      ctx.lineTo(d1.lx, d1.ly);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // 4. GTA GPS Route Line to Active Waypoint (or nearest staircase if waypoint is on another floor!)
    let targetWorld = null;
    if (this._waypoint) {
      if (this._waypoint.floor === floor) {
        targetWorld = { x: this._waypoint.x, z: this._waypoint.z };
      } else {
        // Route to nearest stairs on current floor
        targetWorld = floor === 0
          ? { x: -13.80, z: pp.z > 15 ? 23.40 : 7.20 }
          : { x: -10.88, z: 23.52 };
      }
      const tp = toLocal(targetWorld.x, targetWorld.z);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.moveTo(0, 0);
      ctx.lineTo(tp.lx, tp.ly);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // End rotated world layer

    // 5. Screen-upright POI & NPC Blips on the Radar
    for (const poi of FIXED_POIS) {
      if (poi.floor !== floor) continue;
      const { sx, sy } = toScreen(poi.x, poi.z);
      const dist = Math.hypot(sx - cx0, sy - cy0);
      if (dist > RADAR_RADIUS - 5) continue;

      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fillStyle = poi.type === 'opac' ? '#38bdf8' : poi.type === 'stairs' ? '#4ade80' : '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Live NPC Blips (! for available mission, ✓ for completed, blue dot for patrolling librarian)
    const npcs = this._manager?._npcs || [];
    for (const npc of npcs) {
      const npcFloor = npc.floor ?? 0;
      if (npcFloor !== floor) continue;
      const pos = npc.getWorldPosition?.();
      if (!pos) continue;
      const { sx, sy } = toScreen(pos.x, pos.z);
      const dist = Math.hypot(sx - cx0, sy - cy0);
      if (dist > RADAR_RADIUS - 5) continue;

      const missionId = npc.npcData?.mission?.id || npc.borrowMissionId || null;
      const isWelcomeOnly = Boolean(npc.npcData?.welcomeOnly);
      const done = missionId ? isNpcMissionCompleted(missionId) : false;

      ctx.beginPath();
      ctx.arc(sx, sy, done ? 3.5 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isWelcomeOnly || !missionId
        ? '#60a5fa'
        : done
          ? '#22c55e'
          : '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#1e1b18';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // 6. Edge-clamped GTA Waypoint Blip (🎯)
    if (targetWorld) {
      let { sx, sy } = toScreen(targetWorld.x, targetWorld.z);
      const dx = sx - cx0;
      const dy = sy - cy0;
      const dist = Math.hypot(dx, dy);
      const maxR = RADAR_RADIUS - 8;
      if (dist > maxR && dist > 0.001) {
        sx = cx0 + (dx / dist) * maxR;
        sy = cy0 + (dy / dist) * maxR;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#e879f9';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    // 7. Center Player View Cone & GTA Player Arrow
    const playerArrowRot = this._rotateWithCam ? 0 : camYaw;
    ctx.save();
    ctx.translate(cx0, cy0);
    ctx.rotate(playerArrowRot);

    // Golden FOV cone
    const coneGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
    coneGrad.addColorStop(0, 'rgba(250, 204, 21, 0.38)');
    coneGrad.addColorStop(1, 'rgba(250, 204, 21, 0.0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 32, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55);
    ctx.closePath();
    ctx.fill();

    // Crisp player directional triangle
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#7b1127';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // End circular clip

    // Outer metallic UB Gold & Maroon radar bezel ring
    ctx.beginPath();
    ctx.arc(cx0, cy0, RADAR_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = '#c89a2c';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // ── 2. FULL-SCREEN INTERACTIVE GTA BLUEPRINT MAP RENDERING ───────────────────
  _toFullCanvas(wx, wz) {
    const padX = 28;
    const padY = 26;
    const usableW = FULL_W - padX * 2;
    const usableH = FULL_H - padY * 2;
    const cx = padX + ((wx - FULL_WORLD_MIN_X) / (FULL_WORLD_MAX_X - FULL_WORLD_MIN_X)) * usableW;
    const cy = padY + ((FULL_WORLD_MAX_Z - wz) / (FULL_WORLD_MAX_Z - FULL_WORLD_MIN_Z)) * usableH;
    return { cx, cy };
  }

  _fromFullCanvas(cx, cy) {
    const padX = 28;
    const padY = 26;
    const usableW = FULL_W - padX * 2;
    const usableH = FULL_H - padY * 2;
    const wx = FULL_WORLD_MIN_X + ((cx - padX) / usableW) * (FULL_WORLD_MAX_X - FULL_WORLD_MIN_X);
    const wz = FULL_WORLD_MAX_Z - ((cy - padY) / usableH) * (FULL_WORLD_MAX_Z - FULL_WORLD_MIN_Z);
    return { wx, wz };
  }

  _drawFullMap() {
    const ctx = this._fullCtx;
    if (!ctx) return;

    const floor = this._viewFloor;
    const visited = this._getVisitedSet();
    const museumUnlocked = this._isMuseumUnlocked();

    ctx.clearRect(0, 0, FULL_W, FULL_H);

    // Blueprint dark slate/navy background with architectural coordinate grid
    ctx.fillStyle = '#0f1724';
    ctx.fillRect(0, 0, FULL_W, FULL_H);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = -25; gx <= 15; gx += 5) {
      const { cx } = this._toFullCanvas(gx, 0);
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, FULL_H);
      ctx.stroke();
    }
    for (let gz = 0; gz <= 30; gz += 5) {
      const { cy } = this._toFullCanvas(0, gz);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(FULL_W, cy);
      ctx.stroke();
    }

    // Building shell outline
    ctx.beginPath();
    BUILDING_POLY.forEach(([bx, bz], i) => {
      const { cx, cy } = this._toFullCanvas(bx, bz);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.fill();
    ctx.strokeStyle = '#c89a2c';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Draw every zone on the selected floor
    const zones = MAP_ZONES.filter(z => z.floor === floor);
    for (const z of zones) {
      const p1 = this._toFullCanvas(z.minX, z.maxZ);
      const p2 = this._toFullCanvas(z.maxX, z.minZ);
      const rw = p2.cx - p1.cx;
      const rh = p2.cy - p1.cy;
      const isVis = visited.has(z.id);
      const isWp  = this._waypoint?.id === z.id;
      const gate  = MISSION_GATED_SECTIONS[z.id];
      const gateDone = gate ? isNpcMissionCompleted(gate.missionId) : true;

      if (isWp) {
        ctx.fillStyle = 'rgba(192, 132, 252, 0.32)';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.5;
      } else if (z.id === 'museum' && !museumUnlocked) {
        ctx.fillStyle = 'rgba(123, 17, 39, 0.38)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.8;
      } else if (isVis) {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.6;
      } else if (gate && !gateDone) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.4;
      } else {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.2;
      }

      ctx.fillRect(p1.cx, p1.cy, rw, rh);
      ctx.strokeRect(p1.cx, p1.cy, rw, rh);

      // Room label + status icon centered inside room box
      const midX = p1.cx + rw / 2;
      const midY = p1.cy + rh / 2;
      ctx.save();
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isWp ? '#f5d0fe' : isVis ? '#bbf7d0' : '#f8fafc';
      const prefix = isWp ? '🎯 ' : isVis ? '✓ ' : (z.id === 'museum' && !museumUnlocked) ? '🔒 ' : '';
      ctx.fillText(prefix + z.short, midX, midY);
      ctx.restore();
    }

    // Draw fixed POIs (OPAC, Circulation, Stairs)
    for (const poi of FIXED_POIS) {
      if (poi.floor !== floor) continue;
      const { cx, cy } = this._toFullCanvas(poi.x, poi.z);
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = poi.type === 'opac' ? '#38bdf8' : poi.type === 'stairs' ? '#4ade80' : '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draw live NPC positions on this floor
    const npcs = this._manager?._npcs || [];
    for (const npc of npcs) {
      if ((npc.floor ?? 0) !== floor) continue;
      const pos = npc.getWorldPosition?.();
      if (!pos) continue;
      const { cx, cy } = this._toFullCanvas(pos.x, pos.z);
      const missionId = npc.npcData?.mission?.id || npc.borrowMissionId || null;
      const done = missionId ? isNpcMissionCompleted(missionId) : false;

      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = !missionId ? '#60a5fa' : done ? '#22c55e' : '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '900 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(!missionId ? '★' : done ? '✓' : '!', cx, cy + 0.5);
    }

    // Draw GPS Waypoint route & pin if active
    const pp = this._player?.position;
    const playerFloor = this._getCurrentFloor();
    if (this._waypoint && this._waypoint.floor === floor) {
      const wpPos = this._toFullCanvas(this._waypoint.x, this._waypoint.z);
      if (pp && playerFloor === floor) {
        const plPos = this._toFullCanvas(pp.x, pp.z);
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([6, 4]);
        ctx.moveTo(plPos.cx, plPos.cy);
        ctx.lineTo(wpPos.cx, wpPos.cy);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(wpPos.cx, wpPos.cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#e879f9';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw Player position & heading cone if on viewed floor
    if (pp && playerFloor === floor) {
      const { cx, cy } = this._toFullCanvas(pp.x, pp.z);
      const yaw = this._player.rotation?.y ?? 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(yaw);

      const cone = ctx.createRadialGradient(0, 0, 2, 0, 0, 38);
      cone.addColorStop(0, 'rgba(250, 204, 21, 0.45)');
      cone.addColorStop(1, 'rgba(250, 204, 21, 0.0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 38, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7b1127';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(7, 7);
      ctx.lineTo(0, 4);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#fde047';
      ctx.font = '800 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', cx, cy + 18);
    }
  }
}
