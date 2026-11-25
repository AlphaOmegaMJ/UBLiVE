/**
 * circulationSystem.js — Library Book Borrowing & Circulation Workflow
 * Manages player held books, persistent borrowed books (max 2), student ID verification,
 * official stamped University of Batangas Due-Date circulation cards, and unlocking
 * the Lobby / Circulation progress milestone (npc_mission_circulation_borrow).
 */

import { playStampThud, playScannerBeep, playPageTurn } from './libraryAudio.js';
import { showFeedback, showSectionUnlock } from '../ui.js?v=12.67';
import { getCurrentUser, loadLocalVisitorProfile } from '../firebaseConfig.js?v=12.08';
import { markNpcMissionCompleted, isNpcMissionCompleted } from '../npc/libraryPopulation.js?v=12.67';

const BORROWED_STORAGE_KEY = 'ublive_borrowed_books_v1';
const MAX_BORROWED_BOOKS = 2;
export const BORROW_MISSION_ID = 'npc_mission_circulation_borrow';

function loadSavedBorrowedBooks() {
  try {
    const raw = localStorage.getItem(BORROWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveBorrowedBooks(list) {
  try {
    localStorage.setItem(BORROWED_STORAGE_KEY, JSON.stringify(list || []));
  } catch (_) {}
}

export class CirculationSystem {
  constructor(scene, player, questSystem) {
    this.scene = scene;
    this.player = player;
    this.questSystem = questSystem;
    this.heldBook = null;
    this.borrowedBooks = loadSavedBorrowedBooks();
    this.isSlipOpen = false;
    this._onBorrowChange = null;

    // If a returning player already borrowed a book previously, keep their mission unlocked
    if (this.borrowedBooks.length > 0 && !isNpcMissionCompleted(BORROW_MISSION_ID)) {
      markNpcMissionCompleted(BORROW_MISSION_ID);
    }

    this._hudBarEl = null;
    this._slipModalEl = null;
    this._initHUD();
    this._initSlipModal();
  }

  setChangeListener(fn) {
    this._onBorrowChange = typeof fn === 'function' ? fn : null;
  }

  hasBorrowedAnyBook() {
    return this.borrowedBooks.length > 0 || isNpcMissionCompleted(BORROW_MISSION_ID);
  }

  getBorrowedBooks() {
    return this.borrowedBooks;
  }

  isBookBorrowed(bookId) {
    return this.borrowedBooks.some(b => b.id === bookId);
  }

  getStatus() {
    return {
      heldBook: this.heldBook,
      borrowedBooks: [...this.borrowedBooks],
      borrowedCount: this.borrowedBooks.length,
      maxBorrow: MAX_BORROWED_BOOKS,
      missionCompleted: this.hasBorrowedAnyBook(),
    };
  }

  _initHUD() {
    let bar = document.getElementById('hud-held-book-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'hud-held-book-bar';
      bar.className = 'hud-held-book-bar hidden';
      (document.getElementById('hud-bottom-stack') || document.getElementById('hud'))?.appendChild(bar);
    }
    this._hudBarEl = bar;
  }

  _guideToNearestCirculationDesk() {
    const onSecondFloor = (this.player?.position?.y ?? 1.7) >= 3.2;
    const minimap = this.scene?._minimap;
    if (minimap?.setWaypoint) {
      if (onSecondFloor) {
        minimap.setWaypoint({
          id: 'circ_2f_guide',
          label: '2F Circulation Desk (Ms. Marisol)',
          floor: 1,
          x: 8.25,
          z: 23.60,
        });
      } else {
        minimap.setWaypoint({
          id: 'circ_1f_guide',
          label: '1F Chief Circulation Desk (Mrs. Paulita Javier)',
          floor: 0,
          x: -3.55,
          z: 25.85,
        });
      }
      showFeedback(
        onSecondFloor
          ? '📍 GPS Route set to 2F Circulation Desk (Ms. Marisol) — walk there and press [E] to borrow!'
          : '📍 GPS Route set to 1F Chief Circulation Desk (Mrs. Paulita A. Javier) — walk there and press [E] to borrow!',
        'info',
        4200
      );
    }
  }

  _updateHUD() {
    if (!this._hudBarEl) return;
    if (this.heldBook) {
      const onSecondFloor = (this.player?.position?.y ?? 1.7) >= 3.2;
      const deskHint = onSecondFloor
        ? 'Bring to 2F Circulation Desk (Ms. Marisol) or 1F Desk to stamp & borrow'
        : 'Bring to 1F Chief Circulation Desk (Mrs. Paulita Javier) to stamp & borrow';
      this._hudBarEl.classList.remove('hidden');
      this._hudBarEl.innerHTML = `
        <div class="held-book-content">
          <span class="held-book-icon">📖</span>
          <div class="held-book-text">
            <span class="held-book-label">CARRIED IN HAND (READY TO BORROW):</span>
            <span class="held-book-title">${this.heldBook.title}</span>
            <span class="held-book-hint">${deskHint}</span>
          </div>
          <button class="held-book-return-btn" id="held-book-guide-btn" type="button" title="Plot GPS route to Circulation Desk">📍 Guide to Desk</button>
          <button class="held-book-return-btn" id="held-book-return-btn" type="button" title="Put back on shelf">Put Back</button>
        </div>
      `;
      this._hudBarEl.querySelector('#held-book-guide-btn')?.addEventListener('click', () => {
        this._guideToNearestCirculationDesk();
      });
      this._hudBarEl.querySelector('#held-book-return-btn')?.addEventListener('click', () => {
        this.returnHeldBook();
      });
    } else {
      this._hudBarEl.classList.add('hidden');
    }
  }

  getHeldBook() {
    return this.heldBook;
  }

  takeBook(book) {
    if (!book) return false;
    if (this.heldBook) {
      showFeedback(`Already carrying "${this.heldBook.title}". Put it back first or borrow it at the Circulation Desk.`, 'warning', 3600);
      return false;
    }
    if (book.status === 'Library Use Only') {
      showFeedback('This item is for Library Use Only (Theses/Reference/Filipiniana) and cannot be borrowed.', 'error', 3600);
      return false;
    }
    if (this.isBookBorrowed(book.id)) {
      showFeedback(`You already have "${book.title}" checked out! Return it at the Circulation Desk first.`, 'warning', 3600);
      return false;
    }
    if (this.borrowedBooks.length >= MAX_BORROWED_BOOKS) {
      showFeedback(`UB Library limit reached (${MAX_BORROWED_BOOKS}/${MAX_BORROWED_BOOKS} books borrowed). Return a borrowed book at the Circulation Desk or Return Cart first!`, 'warning', 4500);
      return false;
    }

    this.heldBook = book;
    this._updateHUD();
    playPageTurn();
    // Automatically set GPS route to nearest Circulation Desk so players never get lost!
    const onSecondFloor = (this.player?.position?.y ?? 1.7) >= 3.2;
    const minimap = this.scene?._minimap;
    if (minimap?.setWaypoint) {
      minimap.setWaypoint(onSecondFloor
        ? { id: 'circ_2f_guide', label: '2F Circulation Desk', floor: 1, x: 8.25, z: 23.60 }
        : { id: 'circ_1f_guide', label: '1F Chief Circulation Desk', floor: 0, x: -3.55, z: 25.85 }
      );
    }
    showFeedback(
      `🎒 Picked up "${book.title}"! Follow the GPS route to the ${onSecondFloor ? '2F' : '1F'} Circulation Desk and press [E] to borrow.`,
      'success',
      5000
    );
    return true;
  }

  returnHeldBook() {
    if (!this.heldBook) return;
    const title = this.heldBook.title;
    this.heldBook = null;
    this._updateHUD();
    playPageTurn();
    showFeedback(`Returned "${title}" to bookshelf.`, 'info', 3000);
  }

  returnBorrowedBook(bookId) {
    const idx = this.borrowedBooks.findIndex(b => b.id === bookId);
    if (idx === -1) return null;
    const [removed] = this.borrowedBooks.splice(idx, 1);
    saveBorrowedBooks(this.borrowedBooks);
    playScannerBeep();
    showFeedback(`✅ Returned "${removed.title}" to the UB Library! You may borrow another volume anytime.`, 'success', 4200);
    this._onBorrowChange?.(this.getStatus());
    return removed;
  }

  returnAllBorrowedBooks() {
    if (this.borrowedBooks.length === 0) return 0;
    const count = this.borrowedBooks.length;
    this.borrowedBooks = [];
    saveBorrowedBooks(this.borrowedBooks);
    playScannerBeep();
    showFeedback(`✅ Returned ${count} borrowed book${count === 1 ? '' : 's'} to the UB Library!`, 'success', 4200);
    this._onBorrowChange?.(this.getStatus());
    return count;
  }

  _initSlipModal() {
    let el = document.getElementById('circulation-slip-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'circulation-slip-modal';
      el.className = 'circulation-slip-modal hidden';
      document.body.appendChild(el);
    }
    this._slipModalEl = el;

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.isSlipOpen) {
        this.closeSlipModal();
      }
    });
  }

  closeSlipModal() {
    if (!this.isSlipOpen) return;
    this.isSlipOpen = false;
    this._slipModalEl?.classList.add('hidden');
  }

  /**
   * Opens the official stamped University of Batangas Book Circulation Card
   */
  startBorrowWorkflow(librarianName = 'Mrs. Paulita A. Javier') {
    if (!this.heldBook) {
      showFeedback('Pick up an available book from any 1F/2F bookshelf or the OPAC catalog first!', 'warning', 3800);
      return;
    }
    if (this.borrowedBooks.length >= MAX_BORROWED_BOOKS) {
      showFeedback(`Maximum of ${MAX_BORROWED_BOOKS} borrowed books reached! Return a borrowed book at the Circulation Desk first.`, 'warning', 4500);
      return;
    }

    playScannerBeep();
    this.isSlipOpen = true;

    const book = this.heldBook;
    const user = getCurrentUser();
    const localProf = loadLocalVisitorProfile?.() || {};
    const patronName = localProf.displayName || user?.displayName || 'UB Library Visitor';
    const roleLabel = (localProf.role || 'student').toUpperCase();
    const patronId = localProf.email
      ? `${roleLabel} • ${localProf.email}`
      : `UB-${new Date().getFullYear()}-${String((patronName.length * 731) % 9000 + 1000)}`;

    // Calculate dates (overnight / 7-day academic loan)
    const now = new Date();
    const borrowDateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const dueDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const dueDateStr = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    this._slipModalEl.innerHTML = `
      <div class="slip-backdrop" id="slip-backdrop"></div>
      <div class="slip-card-shell">
        <div class="slip-card-inner">
          <!-- Institutional Header -->
          <div class="slip-card-header">
            <img src="assets/images/ub_seal.png" alt="UB Seal" class="slip-seal" />
            <div class="slip-header-titles">
              <h3>UNIVERSITY OF BATANGAS</h3>
              <h4>LEARNING RESOURCE CENTER</h4>
              <p>OFFICIAL BOOK CIRCULATION &amp; BORROWER CARD</p>
            </div>
            <span class="slip-barcode">||| | |||| || |||</span>
          </div>

          <div class="slip-rule-divider"></div>

          <!-- Book Metadata -->
          <div class="slip-book-grid">
            <div class="slip-field">
              <span class="slip-label">CALL NUMBER:</span>
              <span class="slip-value highlight-call">${book.callNumber}</span>
            </div>
            <div class="slip-field">
              <span class="slip-label">SECTION:</span>
              <span class="slip-value">${book.section || 'General Circulation'} (${book.shelfLabel || 'Stacks'})</span>
            </div>
            <div class="slip-field full">
              <span class="slip-label">TITLE:</span>
              <span class="slip-value book-title">${book.title}</span>
            </div>
            <div class="slip-field full">
              <span class="slip-label">AUTHOR:</span>
              <span class="slip-value">${book.author}</span>
            </div>
          </div>

          <div class="slip-rule-divider"></div>

          <!-- Patron ID Details -->
          <div class="slip-patron-grid">
            <div class="slip-field">
              <span class="slip-label">BORROWER NAME:</span>
              <span class="slip-value">${patronName}</span>
            </div>
            <div class="slip-field">
              <span class="slip-label">UB CREDENTIALS:</span>
              <span class="slip-value">${patronId}</span>
            </div>
            <div class="slip-field">
              <span class="slip-label">DATE BORROWED:</span>
              <span class="slip-value">${borrowDateStr}</span>
            </div>
            <div class="slip-field highlight-due-field">
              <span class="slip-label">DUE DATE:</span>
              <span class="slip-value highlight-due">${dueDateStr}</span>
            </div>
          </div>

          <!-- Animated Stamp Container -->
          <div class="slip-stamp-container" id="slip-stamp-box">
            <div class="slip-official-stamp" id="slip-official-stamp">
              <div class="stamp-ring-outer">
                <div class="stamp-ring-inner">
                  <span class="stamp-org">UNIVERSITY OF BATANGAS</span>
                  <span class="stamp-status">★ APPROVED ★</span>
                  <span class="stamp-date">DUE: ${dueDateStr}</span>
                  <span class="stamp-staff">${librarianName}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Confirmation -->
          <div class="slip-footer">
            <p class="slip-fine-notice">
              ⚠️ General circulation books (max 2/patron) must be returned on or before 9:00 AM on the due date. Overdue fine is ₱5.00/day.
            </p>
            <div class="slip-actions">
              <button id="slip-confirm-btn" class="slip-confirm-btn" type="button">
                ✓ Confirm Borrow &amp; Collect Card
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this._slipModalEl.classList.remove('hidden');

    // Trigger Stamp Animation with Audio Thud
    setTimeout(() => {
      const stampBox = document.getElementById('slip-stamp-box');
      if (stampBox) {
        stampBox.classList.add('stamped');
        playStampThud();
      }
    }, 450);

    this._slipModalEl.querySelector('#slip-backdrop')?.addEventListener('click', () => {
      this.closeSlipModal();
    });

    this._slipModalEl.querySelector('#slip-confirm-btn')?.addEventListener('click', () => {
      this.closeSlipModal();

      // Record & persist borrowed book
      this.borrowedBooks.push({
        id: book.id,
        callNumber: book.callNumber,
        title: book.title,
        author: book.author,
        section: book.section,
        shelfLabel: book.shelfLabel,
        borrowDate: borrowDateStr,
        dueDate: dueDateStr,
        librarianName,
      });
      saveBorrowedBooks(this.borrowedBooks);

      this.heldBook = null;
      this._updateHUD();

      // Clear Circulation GPS waypoint if active
      const wp = this.scene?._minimap?._waypoint;
      if (wp && (wp.id === 'circ_1f_guide' || wp.id === 'circ_2f_guide')) {
        this.scene._minimap.clearWaypoint?.();
      }

      // Complete the official Book Borrowing Mission & unlock Lobby / Circulation toward 100%!
      const newlyCompletedMission = markNpcMissionCompleted(BORROW_MISSION_ID);
      if (this.questSystem) {
        if (newlyCompletedMission) {
          this.questSystem.awardXP?.(100, '');
        }
        const newlyUnlockedLobby = this.questSystem.markSectionVisited?.('lobby');
        const lobbySec = this.scene?._interactionManager?.sections?.find?.(s => s.id === 'lobby');
        if (lobbySec) lobbySec.visited = true;
        if (newlyUnlockedLobby !== false) {
          showSectionUnlock('🏛️ Lobby / Circulation');
        }
        const activeQ = this.questSystem.getActiveQuest?.();
        if (activeQ && activeQ.id === 'borrow_book') {
          this.questSystem.completeCurrentQuest(100);
        }
      }

      // Refresh Chief Librarian Mrs. Paulita A. Javier's overhead (! -> ✓) marker
      const npcs = this.scene?._interactionManager?.npcs || [];
      for (const npc of npcs) {
        if (npc?.name?.includes('Javier')) {
          npc.refreshMissionVisual?.(true);
        }
      }

      this._onBorrowChange?.(this.getStatus());

      showFeedback(
        newlyCompletedMission
          ? `🎉 Borrowed "${book.title}" (Due ${dueDateStr})! 🔓 Lobby / Circulation unlocked!`
          : `🎉 Borrowed "${book.title}"! Due Date: ${dueDateStr} (${this.borrowedBooks.length}/${MAX_BORROWED_BOOKS} active loans).`,
        'success',
        6000
      );
    });
  }
}
