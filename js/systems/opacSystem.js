/**
 * opacSystem.js — Online Public Access Catalog (OPAC) System
 * Official University of Batangas Learning Resource Center Catalog
 * Features instant search, Dewey Decimal filtering, 3D Stacks Waypoint Beacons,
 * and integration with Quest System and WebXR.
 */

import { playScannerBeep, playBeaconChime, playPageTurn } from './libraryAudio.js';
import { showFeedback } from '../ui.js?v=12.67';
import { showBook, hideBook } from '../bookDisplay.js';

let _catalogCache = null;
let _activeBeaconRoot = null;
let _activeWaypoint = null;
let _waypointObserver = null;

export class OPACSystem {
  constructor(scene, player, questSystem, circulationSystem = null) {
    this.scene = scene;
    this.player = player;
    this.questSystem = questSystem;
    this.circulationSystem = circulationSystem;
    this.books = [];
    this.isOpen = false;
    this._activeFilter = 'all';
    this._searchQuery = '';

    this._modalEl = null;
    this._initModal();
    this._loadCatalog();
  }

  async _loadCatalog() {
    if (_catalogCache) {
      this.books = _catalogCache;
      return;
    }
    try {
      const res = await fetch('./data/catalog.json', { cache: 'no-store' });
      const data = await res.json();
      this.books = data.books || [];
      _catalogCache = this.books;
      console.log(`[OPAC] Loaded ${this.books.length} books from UB-LRC catalog.`);
    } catch (err) {
      console.warn('[OPAC] Failed to load catalog.json:', err);
    }
  }

  _initModal() {
    let el = document.getElementById('opac-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'opac-modal';
      el.className = 'opac-modal hidden';
      el.innerHTML = `
        <div class="opac-backdrop" id="opac-backdrop"></div>
        <div class="opac-shell">
          <!-- Terminal Header -->
          <div class="opac-header">
            <div class="opac-header-brand">
              <img src="assets/images/ub_logo.png" alt="University of Batangas" class="opac-ub-logo" />
              <div class="opac-title-group">
                <span class="opac-system-kicker">UB-LRC ONLINE PUBLIC ACCESS CATALOG (OPAC)</span>
                <h2 class="opac-system-title">Academic Stacks &amp; Collections Search</h2>
              </div>
            </div>
            <div class="opac-header-controls">
              <button class="opac-close-btn" id="opac-close-btn" type="button" title="Close OPAC [ESC]">✕</button>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="opac-search-bar-wrap">
            <div class="opac-search-input-box">
              <span class="opac-search-icon">🔍</span>
              <input type="text" id="opac-search-input" class="opac-search-input" 
                placeholder="Search by Title, Author, Keyword, or Dewey Call No. (e.g. '004', 'Ethics', 'Calculus', 'Thesis')..." 
                autocomplete="off" />
              <button id="opac-clear-search" class="opac-clear-search hidden" type="button">✕</button>
            </div>
            <div class="opac-filter-scroll">
              <button class="opac-filter-chip active" data-filter="all">All Collections</button>
              <button class="opac-filter-chip" data-filter="000">000 Computer Science</button>
              <button class="opac-filter-chip" data-filter="100">100 Philosophy &amp; Ethics</button>
              <button class="opac-filter-chip" data-filter="300">300 Social Sciences &amp; Law</button>
              <button class="opac-filter-chip" data-filter="500">500 Pure Sciences &amp; Math</button>
              <button class="opac-filter-chip" data-filter="600">600 Technology &amp; Nursing</button>
              <button class="opac-filter-chip" data-filter="800">800 Literature &amp; Classics</button>
              <button class="opac-filter-chip" data-filter="900">900 History &amp; Geography</button>
              <button class="opac-filter-chip" data-filter="filipiniana">🇵🇭 Filipiniana</button>
              <button class="opac-filter-chip" data-filter="theses">🎓 UB Theses &amp; Archives</button>
            </div>
          </div>

          <!-- Catalog Results View -->
          <div class="opac-results-container" id="opac-results-container">
            <div class="opac-results-meta">
              <span id="opac-results-count">Displaying collections...</span>
              <span class="opac-results-hint">💡 Click <strong>"Locate in Stacks"</strong> to mark the exact shelf in the 3D library!</span>
            </div>
            <div class="opac-books-grid" id="opac-books-grid"></div>
          </div>

          <!-- Terminal Footer -->
          <div class="opac-footer">
            <div class="opac-quick-tips">
              <span>🔖 <strong>Library Rule:</strong> General Circulation (Max 2 books, overnight return 9:00 AM). Theses are Library Use Only.</span>
            </div>
            <div class="opac-footer-actions">
              <button id="opac-done-btn" class="opac-btn-primary" type="button">Return to Library View</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(el);
    }
    this._modalEl = el;

    // Hook listeners
    el.querySelector('#opac-close-btn')?.addEventListener('click', () => this.close());
    el.querySelector('#opac-backdrop')?.addEventListener('click', () => this.close());
    el.querySelector('#opac-done-btn')?.addEventListener('click', () => this.close());

    const searchInput = el.querySelector('#opac-search-input');
    const clearBtn = el.querySelector('#opac-clear-search');

    searchInput?.addEventListener('input', e => {
      this._searchQuery = e.target.value.trim().toLowerCase();
      clearBtn?.classList.toggle('hidden', !this._searchQuery);
      this._renderBooks();
    });

    clearBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      this._searchQuery = '';
      clearBtn?.classList.add('hidden');
      this._renderBooks();
      searchInput?.focus();
    });

    el.querySelectorAll('.opac-filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        el.querySelectorAll('.opac-filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this._activeFilter = chip.getAttribute('data-filter');
        playScannerBeep();
        this._renderBooks();
      });
    });

    // Close on ESC
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  open(initialQuery = '') {
    if (this.isOpen) return;
    this.isOpen = true;
    playScannerBeep();

    this._modalEl?.classList.remove('hidden');

    const searchInput = this._modalEl?.querySelector('#opac-search-input');
    if (searchInput) {
      if (initialQuery) {
        searchInput.value = initialQuery;
        this._searchQuery = initialQuery.toLowerCase();
      }
      setTimeout(() => searchInput.focus(), 100);
    }

    this._renderBooks();

    // In WebXR, pulse haptics
    if (this.scene._vrManager) {
      this.scene._vrManager.pulseHaptics(0.4, 40);
    }
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._modalEl?.classList.add('hidden');
  }

  _renderBooks() {
    const grid = this._modalEl?.querySelector('#opac-books-grid');
    const countEl = this._modalEl?.querySelector('#opac-results-count');
    if (!grid) return;

    let filtered = this.books.filter(b => {
      // 1. Filter Chip
      if (this._activeFilter !== 'all') {
        if (this._activeFilter === 'filipiniana' && b.section !== 'Filipiniana') return false;
        if (this._activeFilter === 'theses' && b.section !== 'Thesis Archives') return false;
        if (['000','100','300','500','600','800','900'].includes(this._activeFilter) && b.deweyClass !== this._activeFilter) return false;
      }

      // 2. Search Query
      if (this._searchQuery) {
        const text = `${b.title} ${b.author} ${b.callNumber} ${b.isbn} ${b.deweyLabel} ${b.synopsis}`.toLowerCase();
        if (!text.includes(this._searchQuery)) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `Found ${filtered.length} matching item${filtered.length === 1 ? '' : 's'} in library database`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="opac-no-results">
          <div class="opac-empty-icon">📭</div>
          <h3>No Catalog Records Found</h3>
          <p>We could not find any books matching "${this._searchQuery}".</p>
          <p class="opac-empty-sub">Try searching by Dewey Call Number (e.g. <code>004</code>, <code>510</code>), keyword, or resetting category filters.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(b => {
      const isRefOnly = b.status === 'Library Use Only';
      const circ = this.circulationSystem || this.scene?._circulationSystem;
      const isBorrowed = circ?.isBookBorrowed?.(b.id);
      const isHeld = circ?.getHeldBook?.()?.id === b.id;
      const statusClass = isRefOnly ? 'status-ref' : 'status-available';
      const statusIcon = isRefOnly ? '🔒' : (isBorrowed ? '✅' : '✓');
      const statusLabel = isBorrowed ? 'Borrowed by You' : (isHeld ? 'Carrying to Desk' : b.status);

      return `
        <div class="opac-book-card" data-book-id="${b.id}">
          <div class="opac-card-top">
            <div class="opac-call-ribbon">
              <span class="call-ribbon-tag">CALL NO.</span>
              <span class="call-ribbon-num">${b.callNumber}</span>
            </div>
            <span class="opac-status-pill ${statusClass}">${statusIcon} ${statusLabel}</span>
          </div>

          <div class="opac-card-body">
            <h4 class="opac-book-title">${b.title}</h4>
            <div class="opac-book-author">👤 ${b.author} (${b.year})</div>
            <div class="opac-book-location">
              <span class="opac-loc-badge">📍 ${b.shelfLabel}</span>
              <span class="opac-loc-section">${b.section}</span>
            </div>
            <p class="opac-book-synopsis">${b.synopsis}</p>
          </div>

          <div class="opac-card-actions">
            ${!isRefOnly && !isBorrowed && !isHeld ? `
              <button class="opac-btn-locate" data-pickup-id="${b.id}" type="button">
                <span class="btn-icon">🎒</span>
                <span>Request &amp; Borrow</span>
              </button>
            ` : ''}
            <button class="opac-btn-locate" data-locate-id="${b.id}" type="button">
              <span class="btn-icon">📍</span>
              <span>Locate in Stacks</span>
            </button>
            <button class="opac-btn-inspect" data-inspect-id="${b.id}" type="button">
              <span class="btn-icon">📖</span>
              <span>Inspect</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach Request & Borrow listeners (pick up book directly & guide to Circulation Desk!)
    grid.querySelectorAll('[data-pickup-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bookId = btn.getAttribute('data-pickup-id');
        const book = this.books.find(b => b.id === bookId);
        const circ = this.circulationSystem || this.scene?._circulationSystem;
        if (book && circ) {
          const ok = circ.takeBook(book);
          if (ok) {
            this.close();
          }
        }
      });
    });

    // Attach Locate listeners
    grid.querySelectorAll('[data-locate-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bookId = btn.getAttribute('data-locate-id');
        this.locateInStacks(bookId);
      });
    });

    // Attach Inspect listeners
    grid.querySelectorAll('[data-inspect-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bookId = btn.getAttribute('data-inspect-id');
        this.inspectBook(bookId);
      });
    });
  }

  /**
   * Spawns a glowing 3D beacon on the physical bookshelf and displays a HUD waypoint
   */
  locateInStacks(bookId) {
    const book = this.books.find(b => b.id === bookId);
    if (!book) return;

    this.close();
    playBeaconChime();

    // Clear previous beacon
    this.clearBeacon();

    // Resolve the actual live 3D bookshelf trigger mesh matching book.shelfId so the
    // glowing beacon ALWAYS lands inside the real walkable aisle in front of that shelf!
    let resolvedX = book.shelfPosition?.x ?? 6.89;
    let resolvedZ = book.shelfPosition?.z ?? 12.05;
    if (this.scene?.meshes && book.shelfId) {
      const liveTrigger = this.scene.meshes.find(
        m => m.metadata?.type === 'bookshelf' && m.metadata?.shelfId === book.shelfId
      );
      const livePos = liveTrigger?.metadata?.position || liveTrigger?.getAbsolutePosition?.();
      if (livePos && Number.isFinite(livePos.x) && Number.isFinite(livePos.z)) {
        resolvedX = livePos.x;
        resolvedZ = livePos.z;
      }
    }

    const targetPos = new BABYLON.Vector3(resolvedX, 0.05, resolvedZ);

    // 1. Create 3D Holographic Waypoint Beacon in Babylon.js
    const beaconRoot = new BABYLON.TransformNode(`opacBeacon_${book.id}`, this.scene);
    beaconRoot.position = targetPos;

    // Glowing vertical light cylinder
    const beaconCylinder = BABYLON.MeshBuilder.CreateCylinder('beaconCylinder', {
      height: 4.8,
      diameterTop: 1.4,
      diameterBottom: 1.8,
      tessellation: 32,
    }, this.scene);
    beaconCylinder.parent = beaconRoot;
    beaconCylinder.position.y = 2.4;
    beaconCylinder.isPickable = false;

    const beaconMat = new BABYLON.StandardMaterial('beaconMat', this.scene);
    beaconMat.diffuseColor = new BABYLON.Color3(0.1, 0.85, 0.95);
    beaconMat.emissiveColor = new BABYLON.Color3(0.15, 0.75, 0.92);
    beaconMat.alpha = 0.42;
    beaconMat.backFaceCulling = false;
    beaconCylinder.material = beaconMat;

    // Base pulsing ground ring
    const groundRing = BABYLON.MeshBuilder.CreateDisc('groundRing', {
      radius: 1.6,
      tessellation: 36,
    }, this.scene);
    groundRing.parent = beaconRoot;
    groundRing.rotation.x = Math.PI / 2;
    groundRing.position.y = 0.08;
    groundRing.isPickable = false;

    const ringMat = new BABYLON.StandardMaterial('ringMat', this.scene);
    ringMat.diffuseColor = new BABYLON.Color3(0.95, 0.78, 0.22); // Gold
    ringMat.emissiveColor = new BABYLON.Color3(0.95, 0.78, 0.22);
    ringMat.alpha = 0.65;
    groundRing.material = ringMat;

    // Floating 3D Holographic Bookmark Diamond
    const bookmarkDiamond = BABYLON.MeshBuilder.CreatePolyhedron('bookmarkDiamond', {
      type: 1, // Octahedron
      size: 0.55,
    }, this.scene);
    bookmarkDiamond.parent = beaconRoot;
    bookmarkDiamond.position.y = 3.6;
    bookmarkDiamond.isPickable = false;

    const diamondMat = new BABYLON.StandardMaterial('diamondMat', this.scene);
    diamondMat.diffuseColor = new BABYLON.Color3(0.98, 0.82, 0.25);
    diamondMat.emissiveColor = new BABYLON.Color3(0.98, 0.82, 0.25);
    diamondMat.alpha = 0.88;
    bookmarkDiamond.material = diamondMat;

    // Per-frame pulsation & spin animation
    let time = 0;
    const animObserver = this.scene.onBeforeRenderObservable.add(() => {
      time += 0.035;
      bookmarkDiamond.rotation.y += 0.025;
      bookmarkDiamond.position.y = 3.6 + Math.sin(time) * 0.25;
      beaconCylinder.scaling.x = 1.0 + Math.sin(time * 1.5) * 0.12;
      beaconCylinder.scaling.z = 1.0 + Math.sin(time * 1.5) * 0.12;
      beaconMat.alpha = 0.35 + Math.sin(time * 2.0) * 0.15;
    });

    beaconRoot.metadata = { animObserver };
    _activeBeaconRoot = beaconRoot;
    _activeWaypoint = { book, targetPos };

    // 2. Display HUD Waypoint Indicator
    this._showHUDWaypoint(book);

    showFeedback(
      `📍 Guided to: ${book.shelfLabel} — follow the glowing beacon!`,
      'success',
      4500
    );

    // 3. Complete / Progress Quest 4 ("Discover OPAC") if not completed
    if (this.questSystem) {
      const activeQuest = this.questSystem.getActiveQuest?.();
      if (activeQuest && activeQuest.id === 'discover_opac' && !activeQuest.completed) {
        this.questSystem.completeCurrentQuest(75);
      }
    }
  }

  _showHUDWaypoint(book) {
    let chip = document.getElementById('hud-waypoint-chip');
    if (!chip) {
      chip = document.createElement('div');
      chip.id = 'hud-waypoint-chip';
      chip.className = 'hud-waypoint-chip';
      (document.getElementById('hud-top-stack') || document.getElementById('hud'))?.appendChild(chip);
    }

    chip.classList.remove('hidden');
    chip.innerHTML = `
      <div class="waypoint-info">
        <span class="waypoint-pulse">📍</span>
        <div class="waypoint-text">
          <span class="waypoint-title">${book.title}</span>
          <span class="waypoint-target">${book.shelfLabel} &bull; <span id="waypoint-dist-val">--</span></span>
        </div>
      </div>
      <button class="waypoint-dismiss" id="waypoint-dismiss" type="button" title="Cancel Waypoint">✕</button>
    `;

    chip.querySelector('#waypoint-dismiss')?.addEventListener('click', () => {
      this.clearBeacon();
    });

    // Update distance each frame
    if (_waypointObserver) {
      this.scene.onBeforeRenderObservable.remove(_waypointObserver);
    }

    _waypointObserver = this.scene.onBeforeRenderObservable.add(() => {
      if (!_activeWaypoint) return;
      const pp = this.player.position;
      const tp = _activeWaypoint.targetPos;
      const dist = Math.hypot(pp.x - tp.x, pp.z - tp.z);
      const distEl = document.getElementById('waypoint-dist-val');
      if (distEl) {
        distEl.textContent = `${dist.toFixed(1)}m away`;
      }

      // If player arrives right beside the shelf (1.25m), announce arrival & clear beacon
      if (dist < 1.25) {
        showFeedback(`📖 Arrived at ${book.shelfLabel}! Press [E] to browse shelf and pick up "${book.title}".`, 'info', 4000);
        this.clearBeacon();
      }
    });
  }

  clearBeacon() {
    if (_activeBeaconRoot) {
      if (_activeBeaconRoot.metadata?.animObserver) {
        this.scene.onBeforeRenderObservable.remove(_activeBeaconRoot.metadata.animObserver);
      }
      _activeBeaconRoot.dispose();
      _activeBeaconRoot = null;
    }
    if (_waypointObserver) {
      this.scene.onBeforeRenderObservable.remove(_waypointObserver);
      _waypointObserver = null;
    }
    _activeWaypoint = null;

    const chip = document.getElementById('hud-waypoint-chip');
    if (chip) chip.classList.add('hidden');
  }

  /**
   * Opens 3D Book Viewer showing book details on authentic parchment
   */
  async inspectBook(bookId) {
    const book = this.books.find(b => b.id === bookId);
    if (!book) return;

    this.close();
    playPageTurn();

    // Show 3D open book
    const has3DBook = await showBook();

    const overlay = document.createElement('div');
    overlay.id = 'book-inspect-overlay';
    overlay.className = 'book-inspect-overlay';
    overlay.innerHTML = `
      <div class="inspect-parchment-sheet">
        <div class="inspect-seal-header">
          <img src="assets/images/ub_seal.png" alt="University of Batangas" class="inspect-seal" />
          <div class="inspect-header-titles">
            <h3>UNIVERSITY OF BATANGAS</h3>
            <p>LEARNING RESOURCE CENTER &bull; CATALOG RECORD</p>
          </div>
          <button class="inspect-close-btn" id="inspect-close-btn" type="button">✕ Close</button>
        </div>

        <div class="inspect-callout-ribbon">
          <span>🔖 CALL NUMBER: <strong>${book.callNumber}</strong></span>
          <span>&bull;</span>
          <span>${book.deweyLabel}</span>
        </div>

        <div class="inspect-content-body">
          <h2 class="inspect-title">${book.title}</h2>
          <div class="inspect-meta-row">
            <span><strong>Author:</strong> ${book.author}</span>
            <span><strong>Published:</strong> ${book.publisher} (${book.year})</span>
            <span><strong>ISBN:</strong> ${book.isbn}</span>
            <span><strong>Location:</strong> ${book.shelfLabel} (${book.section})</span>
            <span><strong>Status:</strong> <span class="inspect-status ${book.status === 'Available' ? 'status-ok' : 'status-ref'}">${book.status}</span></span>
          </div>

          <div class="inspect-synopsis-box">
            <h4>Abstract &amp; Synopsis:</h4>
            <p>${book.synopsis}</p>
          </div>
        </div>

        <div class="inspect-footer-actions">
          ${book.status !== 'Library Use Only' ? `
            <button id="inspect-borrow-btn" class="inspect-action-btn primary" type="button">🎒 Request &amp; Carry to Desk</button>
          ` : ''}
          <button id="inspect-locate-btn" class="inspect-action-btn secondary" type="button">📍 Locate on Shelf</button>
          <button id="inspect-done-btn" class="inspect-action-btn secondary" type="button">Close Book</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeOverlay = () => {
      hideBook();
      overlay.remove();
    };

    overlay.querySelector('#inspect-close-btn')?.addEventListener('click', closeOverlay);
    overlay.querySelector('#inspect-done-btn')?.addEventListener('click', closeOverlay);
    overlay.querySelector('#inspect-borrow-btn')?.addEventListener('click', () => {
      closeOverlay();
      const circ = this.circulationSystem || this.scene?._circulationSystem;
      circ?.takeBook?.(book);
    });
    overlay.querySelector('#inspect-locate-btn')?.addEventListener('click', () => {
      closeOverlay();
      this.locateInStacks(book.id);
    });
  }
}
