/**
 * circulationSystem.js — Library Book Borrowing & Circulation Workflow
 * Manages player held books, student ID verification, and official stamped
 * University of Batangas Due-Date circulation cards.
 */

import { playStampThud, playScannerBeep, playPageTurn } from './libraryAudio.js';
import { showFeedback } from '../ui.js';
import { getCurrentUser } from '../firebaseConfig.js?v=12.08';

export class CirculationSystem {
  constructor(scene, player, questSystem) {
    this.scene = scene;
    this.player = player;
    this.questSystem = questSystem;
    this.heldBook = null;
    this.borrowedBooks = [];

    this._hudBarEl = null;
    this._slipModalEl = null;
    this._initHUD();
    this._initSlipModal();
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

  _updateHUD() {
    if (!this._hudBarEl) return;
    if (this.heldBook) {
      this._hudBarEl.classList.remove('hidden');
      this._hudBarEl.innerHTML = `
        <div class="held-book-content">
          <span class="held-book-icon">📖</span>
          <div class="held-book-text">
            <span class="held-book-label">CARRIED IN HAND:</span>
            <span class="held-book-title">${this.heldBook.title}</span>
            <span class="held-book-hint">Bring to Circulation Desk to borrow</span>
          </div>
          <button class="held-book-return-btn" id="held-book-return-btn" type="button" title="Put back on shelf">Put Back</button>
        </div>
      `;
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
    if (this.heldBook) {
      showFeedback(`Already carrying "${this.heldBook.title}". Put it back first or borrow it at the counter.`, 'warning', 3500);
      return false;
    }
    if (book.status === 'Library Use Only') {
      showFeedback('This item is for Library Use Only (Theses/Reference) and cannot be borrowed.', 'error', 3500);
      return false;
    }

    this.heldBook = book;
    this._updateHUD();
    playPageTurn();
    showFeedback(`🎒 Carrying "${book.title}". Bring to Circulation Desk to borrow.`, 'success', 4000);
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

  _initSlipModal() {
    let el = document.getElementById('circulation-slip-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'circulation-slip-modal';
      el.className = 'circulation-slip-modal hidden';
      document.body.appendChild(el);
    }
    this._slipModalEl = el;
  }

  /**
   * Opens the official stamped University of Batangas Book Circulation Card
   */
  startBorrowWorkflow(librarianName = 'Chief Librarian') {
    if (!this.heldBook) {
      showFeedback('You must pick up a book from the stacks first before borrowing!', 'warning', 3500);
      return;
    }

    playScannerBeep();

    const book = this.heldBook;
    const user = getCurrentUser();
    const patronName = user?.displayName || 'Michael John Ilagan';
    const studentNo = 'UB-2022-04182';

    // Calculate dates
    const now = new Date();
    const borrowDateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const dueDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const dueDateStr = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    this._slipModalEl.innerHTML = `
      <div class="slip-backdrop"></div>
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
              <span class="slip-value">${book.section} (${book.shelfLabel})</span>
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
              <span class="slip-label">STUDENT ID NO:</span>
              <span class="slip-value">${studentNo}</span>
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
              ⚠️ General circulation books must be returned on or before 9:00 AM on the due date. Overdue fine is ₱5.00/day.
            </p>
            <div class="slip-actions">
              <button id="slip-confirm-btn" class="slip-confirm-btn" type="button">
                ✓ Collect Borrowed Book &amp; Card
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
    }, 500);

    this._slipModalEl.querySelector('#slip-confirm-btn')?.addEventListener('click', () => {
      this._slipModalEl.classList.add('hidden');

      // Record borrowed book
      this.borrowedBooks.push({
        ...book,
        borrowDate: borrowDateStr,
        dueDate: dueDateStr,
      });

      this.heldBook = null;
      this._updateHUD();

      // Complete Quest 3 ("Borrow a Book") in QuestSystem
      if (this.questSystem) {
        this.questSystem.completeCurrentQuest(100);
      }

      showFeedback(
        `🎉 Successfully borrowed "${book.title}"! Due Date: ${dueDateStr}.`,
        'success',
        5500
      );
    });
  }
}
