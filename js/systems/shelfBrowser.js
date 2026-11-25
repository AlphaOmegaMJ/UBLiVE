/**
 * shelfBrowser.js — Shelf Collection Browser
 * Allows players to inspect books sitting on a specific physical bookshelf (or all available
 * catalog books from the Circulation Desk), read them in 3D, and pick them up to borrow.
 */

import { playPageTurn, playScannerBeep } from './libraryAudio.js';
import { showFeedback } from '../ui.js?v=12.67';
import { showBook, hideBook } from '../bookDisplay.js';
import { SHELF_INFO } from '../furniture/bookshelf.js?v=12.52';

let _catalogCache = null;

export class ShelfBrowser {
  constructor(scene, player, questSystem, circulationSystem) {
    this.scene = scene;
    this.player = player;
    this.questSystem = questSystem;
    this.circulationSystem = circulationSystem;
    this.isOpen = false;
    this._currentShelf = null;
    this._books = [];

    this._modalEl = null;
    this._initModal();
    this._loadCatalog();
  }

  async _loadCatalog() {
    if (_catalogCache && _catalogCache.length > 0) {
      this._books = _catalogCache;
      return this._books;
    }
    try {
      const res = await fetch('./data/catalog.json', { cache: 'no-store' });
      const data = await res.json();
      this._books = data.books || [];
      _catalogCache = this._books;
      return this._books;
    } catch (err) {
      console.warn('[ShelfBrowser] Failed to load catalog.json:', err);
      return [];
    }
  }

  _initModal() {
    let el = document.getElementById('shelf-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'shelf-modal';
      el.className = 'shelf-modal hidden';
      el.innerHTML = `
        <div class="shelf-backdrop" id="shelf-backdrop"></div>
        <div class="shelf-shell">
          <div class="shelf-header">
            <div class="shelf-header-info">
              <span class="shelf-header-kicker" id="shelf-kicker">UB-LRC &bull; PHYSICAL STACKS</span>
              <h2 class="shelf-header-title" id="shelf-title">Shelf Collection</h2>
              <p class="shelf-header-dewey" id="shelf-dewey"></p>
            </div>
            <button class="shelf-close-btn" id="shelf-close-btn" type="button" title="Close [ESC]">✕</button>
          </div>

          <div class="shelf-body">
            <div class="shelf-books-list" id="shelf-books-list"></div>
          </div>

          <div class="shelf-footer">
            <span class="shelf-footer-tip">💡 Click <strong>Take Book</strong>, then bring it to the 1F Chief Circulation Desk (Mrs. Paulita Javier) or 2F Circulation Desk (Ms. Marisol) and press <strong>[E]</strong> to borrow!</span>
            <button class="shelf-footer-btn" id="shelf-done-btn" type="button">Close Shelf</button>
          </div>
        </div>
      `;
      document.body.appendChild(el);
    }
    this._modalEl = el;

    el.querySelector('#shelf-close-btn')?.addEventListener('click', () => this.close());
    el.querySelector('#shelf-backdrop')?.addEventListener('click', () => this.close());
    el.querySelector('#shelf-done-btn')?.addEventListener('click', () => this.close());

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  async open(shelfInfo = {}) {
    if (this.isOpen) return;
    this.isOpen = true;
    this._currentShelf = shelfInfo;
    playScannerBeep();

    // Clear OPAC beacon once the player actually opens the shelf they were walking toward
    this.scene?._opacSystem?.clearBeacon?.();

    this._modalEl?.classList.remove('hidden');

    const fallbackInfo = shelfInfo.shelfId ? SHELF_INFO[shelfInfo.shelfId] : null;
    const isAllAvailable = shelfInfo.shelfId === 'all_available';
    const displayLabel = shelfInfo.label || shelfInfo.name || fallbackInfo?.label || (isAllAvailable ? 'Circulation Counter Catalog' : 'Library Stacks');
    const displayCategory = shelfInfo.category || fallbackInfo?.category || (isAllAvailable ? 'Available General Circulation Books' : 'UB-LRC Book Collection');
    const displayDewey = shelfInfo.dewey || fallbackInfo?.dewey || (isAllAvailable ? 'Dewey 000–999 • Ready to Borrow' : 'Dewey Decimal Stacks');

    const kicker = this._modalEl?.querySelector('#shelf-kicker');
    const title = this._modalEl?.querySelector('#shelf-title');
    const dewey = this._modalEl?.querySelector('#shelf-dewey');

    if (kicker) kicker.textContent = `UB-LRC PHYSICAL STACKS • ${displayLabel}`;
    if (title) title.textContent = displayCategory;
    if (dewey) dewey.textContent = `Dewey Decimal Call Range: ${displayDewey}`;

    if (this._books.length === 0) {
      await this._loadCatalog();
    }

    this._renderShelfBooks(shelfInfo.shelfId);
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this._modalEl?.classList.add('hidden');
  }

  _renderShelfBooks(shelfId) {
    const list = this._modalEl?.querySelector('#shelf-books-list');
    if (!list) return;

    let shelfBooks = shelfId === 'all_available'
      ? this._books.filter(b => b.status !== 'Library Use Only')
      : this._books.filter(b => b.shelfId === shelfId);

    // Fallback: if a shelf has no exact shelfId entries, surface available circulation volumes
    if (shelfBooks.length === 0) {
      shelfBooks = this._books.filter(b => b.status !== 'Library Use Only');
    }

    if (shelfBooks.length === 0) {
      list.innerHTML = `
        <div class="shelf-empty">
          <p>No books currently cataloged on this shelf.</p>
        </div>
      `;
      return;
    }

    const heldBook = this.circulationSystem?.getHeldBook?.();

    list.innerHTML = shelfBooks.map(b => {
      const isHeld = heldBook && heldBook.id === b.id;
      const isBorrowed = this.circulationSystem?.isBookBorrowed?.(b.id);
      const isRef = b.status === 'Library Use Only';

      let statusPillHtml = '<span class="shelf-status-pill status-avail">✓ Available to Borrow</span>';
      if (isRef) {
        statusPillHtml = '<span class="shelf-status-pill status-ref">🔒 Reference Only</span>';
      } else if (isBorrowed) {
        statusPillHtml = '<span class="shelf-status-pill status-avail">✅ Borrowed by You</span>';
      } else if (isHeld) {
        statusPillHtml = '<span class="shelf-status-pill status-avail">🎒 Carrying to Desk</span>';
      }

      let actionBtnHtml = `<button class="shelf-act-btn take-btn" data-take="${b.id}" type="button">🎒 Take Book</button>`;
      if (isHeld) {
        actionBtnHtml = `<button class="shelf-act-btn return-btn" data-return="${b.id}" type="button">Put Back</button>`;
      } else if (isBorrowed) {
        actionBtnHtml = `<button class="shelf-act-btn ref-btn" disabled type="button">✓ Checked Out</button>`;
      } else if (isRef) {
        actionBtnHtml = `<button class="shelf-act-btn ref-btn" disabled type="button" title="Theses and reference materials cannot be taken from the library">Library Use Only</button>`;
      }

      return `
        <div class="shelf-book-item ${isHeld ? 'item-held' : ''}">
          <div class="shelf-book-spine-accent"></div>
          <div class="shelf-book-details">
            <div class="shelf-book-top">
              <span class="shelf-call-badge">🔖 ${b.callNumber}</span>
              ${statusPillHtml}
            </div>
            <h3 class="shelf-book-name">${b.title}</h3>
            <div class="shelf-book-author">By ${b.author} &bull; ${b.publisher} (${b.year})</div>
            <p class="shelf-book-summary">${b.synopsis}</p>
          </div>
          <div class="shelf-book-actions">
            <button class="shelf-act-btn inspect" data-inspect="${b.id}" type="button">📖 Inspect</button>
            ${actionBtnHtml}
          </div>
        </div>
      `;
    }).join('');

    // Attach inspect
    list.querySelectorAll('[data-inspect]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-inspect');
        this._inspectBook(id);
      });
    });

    // Attach take
    list.querySelectorAll('[data-take]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-take');
        const book = this._books.find(b => b.id === id);
        if (book && this.circulationSystem) {
          const success = this.circulationSystem.takeBook(book);
          if (success) {
            playPageTurn();
            // Close the shelf modal so the player immediately sees the Carried-Book HUD bar & GPS route!
            this.close();
          }
        }
      });
    });

    // Attach put back
    list.querySelectorAll('[data-return]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.circulationSystem) {
          this.circulationSystem.returnHeldBook();
          playPageTurn();
          this._renderShelfBooks(shelfId);
        }
      });
    });
  }

  async _inspectBook(bookId) {
    const book = this._books.find(b => b.id === bookId);
    if (!book) return;

    this.close();
    playPageTurn();

    await showBook();

    const isBorrowed = this.circulationSystem?.isBookBorrowed?.(book.id);
    const overlay = document.createElement('div');
    overlay.id = 'shelf-inspect-overlay';
    overlay.className = 'book-inspect-overlay';
    overlay.innerHTML = `
      <div class="inspect-parchment-sheet">
        <div class="inspect-seal-header">
          <img src="assets/images/ub_seal.png" alt="University of Batangas" class="inspect-seal" />
          <div class="inspect-header-titles">
            <h3>UNIVERSITY OF BATANGAS</h3>
            <p>LEARNING RESOURCE CENTER &bull; SHELF INSPECTION</p>
          </div>
          <button class="inspect-close-btn" id="inspect-close-btn" type="button">✕ Close</button>
        </div>

        <div class="inspect-callout-ribbon">
          <span>🔖 CALL NO: <strong>${book.callNumber}</strong></span>
          <span>&bull;</span>
          <span>${book.shelfLabel}</span>
        </div>

        <div class="inspect-content-body">
          <h2 class="inspect-title">${book.title}</h2>
          <div class="inspect-meta-row">
            <span><strong>Author:</strong> ${book.author}</span>
            <span><strong>Year:</strong> ${book.year}</span>
            <span><strong>ISBN:</strong> ${book.isbn}</span>
            <span><strong>Status:</strong> ${isBorrowed ? 'Borrowed by You' : book.status}</span>
          </div>

          <div class="inspect-synopsis-box">
            <h4>Summary &amp; Abstract:</h4>
            <p>${book.synopsis}</p>
          </div>
        </div>

        <div class="inspect-footer-actions">
          ${book.status !== 'Library Use Only' && !isBorrowed ? `
            <button id="inspect-take-btn" class="inspect-action-btn primary" type="button">🎒 Pick Up Book to Borrow</button>
          ` : ''}
          <button id="inspect-done-btn" class="inspect-action-btn secondary" type="button">Close Book</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeInspect = () => {
      hideBook();
      overlay.remove();
    };

    overlay.querySelector('#inspect-close-btn')?.addEventListener('click', closeInspect);
    overlay.querySelector('#inspect-done-btn')?.addEventListener('click', closeInspect);
    overlay.querySelector('#inspect-take-btn')?.addEventListener('click', () => {
      closeInspect();
      if (this.circulationSystem) {
        this.circulationSystem.takeBook(book);
      }
    });
  }
}
