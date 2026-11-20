/**
 * miniGame.js — Mini-Game Module (DB3-backed)
 * All games render on the 3D open-book GLB:
 *   1. showBook() animates the book into view (camera tilts down, book rises up)
 *   2. Once the animation ends, the transparent HTML overlay fades in over the pages
 *   3. hideBook() restores the camera and removes the mesh on game end
 */

import { logMiniGameResult } from './firebaseConfig.js?v=12.08';
import { showBook, hideBook } from './bookDisplay.js';

const DEFAULT_DB3 = {
  version: 1,
  games: [
    {
      id: 'lrc_quiz_1',
      title: 'Library Quick Quiz',
      description: 'A short quiz about the library rules and sections.',
      type: 'quiz',
      passingScore: 2,
      questions: [
        { id: 'q1', prompt: 'Which key is used to interact or talk to the librarian?', choices: ['F', 'E', 'Space', 'Shift'], answerIndex: 1 },
        { id: 'q2', prompt: 'What does exploring new sections do?', choices: ['Unlocks the pause menu', 'Marks quest progress as visited', 'Changes the sky color', 'Turns off collisions'], answerIndex: 1 },
        { id: 'q3', prompt: 'Who can access Reports/Analytics output in the DFD flow?', choices: ['Any user', 'Only Admin', 'Only Guests', 'Only Students'], answerIndex: 1 },
      ],
    },
  ],
};

let db3Cache = null;

async function loadDB3() {
  if (db3Cache) return db3Cache;
  try {
    const res = await fetch('./data/minigames.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`DB3 minigames.json HTTP ${res.status}`);
    db3Cache = await res.json();
    return db3Cache;
  } catch (err) {
    console.warn('DB3 mini-game data load failed, using defaults:', err);
    db3Cache = DEFAULT_DB3;
    return db3Cache;
  }
}

export class MiniGame {
  constructor(quest, userId = null) {
    this.quest       = quest;
    this.userId      = userId;
    this._active     = false;
    this._navResolve = null;
  }

  notifySectionVisit(sectionId) {
    if (this._navResolve) {
      this._navResolve(sectionId);
      this._navResolve = null;
    }
  }

  async getGameForQuest(questId) {
    const db3 = await loadDB3();
    return (db3?.games || []).find(g => g.linkedQuestId === questId) || null;
  }

  async start(gameIdOrGame = 'lrc_quiz_1', onComplete = null) {
    if (this._active) return;
    this._active = true;
    try {
      const db3  = await loadDB3();
      const game = typeof gameIdOrGame === 'object'
        ? gameIdOrGame
        : (db3?.games || []).find(g => g.id === gameIdOrGame) || DEFAULT_DB3.games[0];

      const result = await this._dispatch(game);

      try {
        await logMiniGameResult(this.userId, game.id, result.score, result.passed);
      } catch (err) {
        console.warn('logMiniGameResult failed:', err);
      }

      onComplete?.(result);
    } finally {
      this._active = false;
    }
  }

  _dispatch(game) {
    switch (game.type) {
      case 'true_false':      return this._runTrueFalse(game);
      case 'sequence_order':  return this._runSequence(game);
      case 'multiple_select': return this._runMultiSelect(game);
      case 'navigation':      return this._runNavigation(game);
      case 'final_boss_quiz': return this._runFinalBossQuiz(game);
      case 'dewey_sort':      return this._runDeweySort(game);
      case 'memory_match':    return this._runMemoryMatch(game);
      case 'speed_rush':      return this._runSpeedRush(game);
      default:                return this._runQuiz(game);
    }
  }

  // ── Book overlay helper (async) ─────────────────────────────────────────────
  /**
   * 1. Builds the transparent HTML overlay (hidden, opacity 0).
   * 2. Triggers the 3D book animation (camera tilts + book rises).
   * 3. Once animation resolves, fades the overlay in over the pages.
   * Returns { overlay, page } when UI is fully visible.
   */
  async _makeBookOverlay(game, icon = '📚') {
    // Build overlay but keep it invisible until book animation finishes
    const overlay = document.createElement('div');
    overlay.id    = 'minigame-overlay';
    overlay.style.opacity    = '0';
    overlay.style.transition = 'opacity 0.4s ease';
    overlay.innerHTML = `
      <div class="mg-book">
        <div class="mg-book-left">
          <span class="mg-book-badge">Mini-Game</span>
          <div class="mg-book-icon">${icon}</div>
          <h2 class="mg-book-heading">${game.title}</h2>
          <p class="mg-book-blurb">${game.description}</p>
          <button class="mg-book-quit" id="mg-quit-btn" type="button">✕ Quit</button>
        </div>
        <div class="mg-book-spine"></div>
        <div class="mg-book-right" id="mg-book-page"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    // Intercept remove() — always hide the 3D book when overlay closes
    const _origRemove = overlay.remove.bind(overlay);
    overlay.remove = () => { hideBook(); _origRemove(); };

    // Run the 3D book animation; fall back to CSS-book look if GLB not ready
    const has3DBook = await showBook();
    overlay.classList.toggle('mg-overlay-css-book', !has3DBook);

    // Fade the UI in now that the book is open and facing the player,
    // and wait for the transition to fully complete before returning
    // so game content and timers don't start while still fading in.
    await new Promise(res => {
      requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        overlay.addEventListener('transitionend', res, { once: true });
      });
    });

    const page = overlay.querySelector('#mg-book-page');
    return { overlay, page };
  }

  // ── Multiple-Choice Quiz ────────────────────────────────────────────────────
  async _runQuiz(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '📖');
    const total = game.questions.length;
    let index = 0, score = 0;

    return new Promise(resolve => {
      const finish = (forced = false) => {
        overlay.remove();
        const passed = score >= (game.passingScore ?? Math.ceil(total * 0.6));
        resolve({ gameId: game.id, score, total, passed, forced });
      };

      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => finish(true));

      const render = () => {
        const q = game.questions[index];
        page.innerHTML = `
          <div class="mg-page-progress">Question ${index + 1} / ${total} &nbsp;·&nbsp; Score: ${score}</div>
          <div class="mg-page-question">${q.prompt}</div>
          <div class="mg-page-choices">
            ${q.choices.map((c, i) => `<button class="mg-page-choice" data-i="${i}" type="button">${c}</button>`).join('')}
          </div>
        `;
        [...page.querySelectorAll('.mg-page-choice')].forEach(btn => {
          btn.addEventListener('click', () => {
            if (Number(btn.getAttribute('data-i')) === q.answerIndex) score++;
            index++;
            if (index >= total) return finish(false);
            render();
          });
        });
      };

      render();
    });
  }

  // ── True / False ────────────────────────────────────────────────────────────
  async _runTrueFalse(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '⚖️');
    const q = game.questions[0];

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        overlay.remove();
        resolve({ gameId: game.id, score: 0, total: 1, passed: false, forced: true });
      });

      page.innerHTML = `
        <div class="mg-page-progress">Choose the correct answer:</div>
        <div class="mg-page-question">${q.prompt}</div>
        <div class="mg-page-choices">
          <button class="mg-page-choice" data-val="true"  type="button">True</button>
          <button class="mg-page-choice" data-val="false" type="button">False</button>
        </div>
      `;

      [...page.querySelectorAll('.mg-page-choice')].forEach(btn => {
        btn.addEventListener('click', () => {
          const selected = btn.getAttribute('data-val') === 'true';
          const passed   = selected === q.correctAnswer;
          overlay.remove();
          resolve({ gameId: game.id, score: passed ? 1 : 0, total: 1, passed });
        });
      });
    });
  }

  // ── Sequence Order ──────────────────────────────────────────────────────────
  async _runSequence(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '📋');
    const steps    = [...game.steps];
    const shuffled = [...steps].sort(() => Math.random() - 0.5);
    const arranged = [];

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        overlay.remove();
        resolve({ gameId: game.id, score: 0, total: 1, passed: false, forced: true });
      });

      const render = () => {
        const remaining = shuffled.filter(s => !arranged.includes(s));
        page.innerHTML = `
          <div class="mg-page-progress">Click each step in the correct order:</div>
          <div class="mg-seq-arranged">
            ${arranged.length
              ? arranged.map((s, i) => `<div class="mg-seq-chip">${i + 1}. ${s}</div>`).join('')
              : '<span class="mg-seq-empty">No steps chosen yet</span>'}
          </div>
          <div class="mg-page-choices">
            ${remaining.map(s =>
              `<button class="mg-page-choice" data-step="${encodeURIComponent(s)}" type="button">${s}</button>`
            ).join('')}
          </div>
        `;
        [...page.querySelectorAll('.mg-page-choice')].forEach(btn => {
          btn.addEventListener('click', () => {
            arranged.push(decodeURIComponent(btn.getAttribute('data-step')));
            if (arranged.length >= steps.length) {
              const passed = arranged.every((s, i) => s === steps[i]);
              overlay.remove();
              resolve({ gameId: game.id, score: passed ? 1 : 0, total: 1, passed });
            } else {
              render();
            }
          });
        });
      };

      render();
    });
  }

  // ── Multiple Select ─────────────────────────────────────────────────────────
  async _runMultiSelect(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '☑️');
    const needed = game.correctAnswers.length;

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        overlay.remove();
        resolve({ gameId: game.id, score: 0, total: needed, passed: false, forced: true });
      });

      page.innerHTML = `
        <div class="mg-page-progress">Select ${needed} correct option${needed !== 1 ? 's' : ''}:</div>
        <div class="mg-page-choices">
          ${game.choices.map(c => `
            <label class="mg-page-choice mg-check-choice">
              <input type="checkbox" value="${c}">
              <span>${c}</span>
            </label>`).join('')}
        </div>
        <button class="mg-page-submit" id="mg-submit-btn" type="button">Submit Answers</button>
      `;

      page.querySelector('#mg-submit-btn').addEventListener('click', () => {
        const selected = [...page.querySelectorAll('input[type=checkbox]:checked')].map(cb => cb.value);
        const correct  = selected.filter(s => game.correctAnswers.includes(s)).length;
        const passed   = correct >= (game.passingScore ?? needed);
        overlay.remove();
        resolve({ gameId: game.id, score: correct, total: needed, passed });
      });
    });
  }

  // ── Navigation ──────────────────────────────────────────────────────────────
  async _runNavigation(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '🗺️');

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        this._navResolve = null;
        overlay.remove();
        resolve({ gameId: game.id, score: 0, total: 1, passed: false, forced: true });
      });

      page.innerHTML = `
        <div class="mg-page-question" style="margin:24px 0;">
          📍 Navigate to: <strong>${game.targetArea}</strong>
        </div>
        <p class="mg-page-progress">Walk into the glowing area — this will close automatically.</p>
      `;

      this._navResolve = visitedId => {
        const target = (game.targetSectionId || '').toLowerCase();
        const passed = target ? visitedId.toLowerCase() === target : false;
        overlay.remove();
        resolve({ gameId: game.id, score: passed ? 1 : 0, total: 1, passed });
      };
    });
  }

  // ── Final Boss Quiz ─────────────────────────────────────────────────────────
  _runFinalBossQuiz(game) {
    const pool  = [...(game.questionPool || [])];
    const count = Math.min(game.questionCount || 10, pool.length);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return this._runQuiz({ ...game, questions: pool.slice(0, count) });
  }

  // ── Mini-Game 1: Dewey Decimal Sorter ───────────────────────────────────────
  async _runDeweySort(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '🔢');
    const correct  = [...game.books];
    const shuffled = [...correct].sort(() => Math.random() - 0.5);
    const order    = [];
    let timeLeft   = game.timeLimit ?? 45;
    let timer;

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        clearInterval(timer);
        overlay.remove();
        resolve({ gameId: game.id, score: 0, total: correct.length, passed: false, forced: true });
      });

      const showResult = () => {
        clearInterval(timer);
        const score  = order.filter((idx, pos) => shuffled[idx].callNumber === correct[pos].callNumber).length;
        const passed = score >= (game.passingScore ?? Math.ceil(correct.length * 0.6));
        page.innerHTML = `
          <div class="mg-page-progress">Result: ${score} / ${correct.length} correct</div>
          <div class="mg-dewey-grid">
            ${order.map((idx, pos) => {
              const ok = shuffled[idx].callNumber === correct[pos].callNumber;
              return `<div class="mg-dewey-book ${ok ? 'mg-book-correct' : 'mg-book-wrong'}">
                <span class="dewey-num">${shuffled[idx].callNumber}</span>
                <span class="dewey-title">${shuffled[idx].title}</span>
                <span class="dewey-check">${ok ? '✓' : '✗'}</span>
              </div>`;
            }).join('')}
          </div>
        `;
        setTimeout(() => {
          overlay.remove();
          resolve({ gameId: game.id, score, total: correct.length, passed });
        }, 1800);
      };

      const render = () => {
        page.innerHTML = `
          <div class="mg-page-progress">
            Click books <strong>lowest → highest</strong> Dewey number
            <span id="mg-timer" class="mg-timer-countdown">⏱ ${timeLeft}s</span>
          </div>
          <div class="mg-dewey-grid">
            ${shuffled.map((b, i) => `
              <button class="mg-dewey-book${order.includes(i) ? ' mg-book-used' : ''}"
                data-i="${i}" type="button"${order.includes(i) ? ' disabled' : ''}>
                <span class="dewey-num">${b.callNumber}</span>
                <span class="dewey-title">${b.title}</span>
              </button>
            `).join('')}
          </div>
          <div class="mg-dewey-trail">
            ${order.length
              ? order.map((i, pos) => `<span class="order-chip">${pos + 1}. ${shuffled[i].callNumber}</span>`).join('')
              : '<span class="order-chip-empty">Select books in order…</span>'}
          </div>
        `;

        [...page.querySelectorAll('.mg-dewey-book:not([disabled])')].forEach(btn => {
          btn.addEventListener('click', () => {
            order.push(Number(btn.getAttribute('data-i')));
            if (order.length >= correct.length) {
              showResult();
            } else {
              render();
            }
          });
        });
      };

      render();
      timer = setInterval(() => {
        timeLeft--;
        const el = document.getElementById('mg-timer');
        if (el) {
          el.textContent = `⏱ ${timeLeft}s`;
          el.style.color = timeLeft <= 10 ? '#c0392b' : '#7a3a10';
        }
        if (timeLeft <= 0) showResult();
      }, 1000);
    });
  }

  // ── Mini-Game 2: Library Memory Match ───────────────────────────────────────
  async _runMemoryMatch(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '🃏');
    const pairs = game.pairs;
    const total = pairs.length;

    const deck = [];
    pairs.forEach((pair, pairId) => {
      deck.push({ id: deck.length, pairId, text: pair.term });
      deck.push({ id: deck.length, pairId, text: pair.definition });
    });
    deck.sort(() => Math.random() - 0.5);

    let matched = 0, moves = 0, revealed = [], locked = false;
    const matchedIds = new Set();

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        overlay.remove();
        resolve({ gameId: game.id, score: matched, total, passed: false, forced: true });
      });

      page.innerHTML = `
        <div class="mg-page-progress">
          Matched: <span id="mg-matched">0</span>/${total}
          &nbsp;·&nbsp; Moves: <span id="mg-moves">0</span>
        </div>
        <div class="mg-memory-grid" id="mg-memory-grid">
          ${deck.map(card => `
            <button class="mg-memory-card" data-id="${card.id}" data-pair="${card.pairId}" type="button">
              <span class="card-face card-back">?</span>
              <span class="card-face card-front">${card.text}</span>
            </button>
          `).join('')}
        </div>
      `;

      const matchedEl = page.querySelector('#mg-matched');
      const movesEl   = page.querySelector('#mg-moves');

      page.querySelector('#mg-memory-grid').addEventListener('click', e => {
        const btn = e.target.closest('.mg-memory-card');
        if (!btn || locked) return;
        const cardId = Number(btn.getAttribute('data-id'));
        const pairId = Number(btn.getAttribute('data-pair'));
        if (matchedIds.has(cardId) || revealed.includes(cardId)) return;

        btn.classList.add('flipped');
        revealed.push(cardId);

        if (revealed.length === 2) {
          moves++;
          movesEl.textContent = moves;
          locked = true;

          const [id1, id2] = revealed;
          const b1 = page.querySelector(`[data-id="${id1}"]`);
          const b2 = page.querySelector(`[data-id="${id2}"]`);

          if (Number(b1.getAttribute('data-pair')) === Number(b2.getAttribute('data-pair'))) {
            matchedIds.add(id1); matchedIds.add(id2);
            b1.classList.add('matched'); b2.classList.add('matched');
            matched++;
            matchedEl.textContent = matched;
            revealed = [];
            locked   = false;
            if (matched >= total) {
              setTimeout(() => {
                overlay.remove();
                resolve({ gameId: game.id, score: matched, total, passed: matched >= (game.passingScore ?? total) });
              }, 600);
            }
          } else {
            setTimeout(() => {
              b1.classList.remove('flipped'); b2.classList.remove('flipped');
              revealed = [];
              locked   = false;
            }, 900);
          }
        }
      });
    });
  }

  // ── Mini-Game 3: Library Speed Rush ─────────────────────────────────────────
  async _runSpeedRush(game) {
    const { overlay, page } = await this._makeBookOverlay(game, '⚡');
    const pool = [...(game.questions || [])].sort(() => Math.random() - 0.5);
    const qs   = pool.slice(0, game.questionCount || 5);
    let index = 0, score = 0;
    const timePerQ = game.timePerQuestion || 10;
    let timeLeft   = timePerQ;
    let timer;

    return new Promise(resolve => {
      overlay.querySelector('#mg-quit-btn').addEventListener('click', () => {
        clearInterval(timer);
        overlay.remove();
        resolve({ gameId: game.id, score, total: qs.length, passed: false, forced: true });
      });

      const next = (answered, correct) => {
        clearInterval(timer);
        if (answered && correct) score++;
        index++;
        if (index >= qs.length) {
          overlay.remove();
          const passed = score >= (game.passingScore ?? Math.ceil(qs.length * 0.6));
          resolve({ gameId: game.id, score, total: qs.length, passed });
          return;
        }
        timeLeft = timePerQ;
        render();
      };

      const render = () => {
        const q   = qs[index];
        const pct = (timeLeft / timePerQ) * 100;
        page.innerHTML = `
          <div class="mg-page-progress">Q ${index + 1} / ${qs.length} &nbsp;·&nbsp; Score: ${score}</div>
          <div class="mg-timer-bar">
            <div class="mg-timer-fill${pct < 30 ? ' mg-timer-critical' : ''}"
              id="mg-timer-fill" style="width:${pct}%"></div>
          </div>
          <div class="mg-page-question">${q.prompt}</div>
          <div class="mg-page-choices">
            ${q.choices.map((c, i) => `
              <button class="mg-page-choice" data-i="${i}" type="button">${c}</button>
            `).join('')}
          </div>
        `;

        const lockAnswers = (correct, chosenBtn) => {
          clearInterval(timer);
          [...page.querySelectorAll('.mg-page-choice')].forEach(b => { b.disabled = true; });
          if (chosenBtn && !correct) chosenBtn.style.background = 'rgba(160,30,20,0.22)';
          const correctBtn = page.querySelector(`[data-i="${q.answerIndex}"]`);
          if (correctBtn) correctBtn.style.background = 'rgba(34,120,60,0.22)';
          setTimeout(() => next(true, correct), 750);
        };

        [...page.querySelectorAll('.mg-page-choice')].forEach(btn => {
          btn.addEventListener('click', () => {
            lockAnswers(Number(btn.getAttribute('data-i')) === q.answerIndex, btn);
          });
        });

        timer = setInterval(() => {
          timeLeft -= 0.1;
          const fill = document.getElementById('mg-timer-fill');
          if (fill) {
            const p = Math.max(0, (timeLeft / timePerQ) * 100);
            fill.style.width = p + '%';
            if (p < 30) fill.classList.add('mg-timer-critical');
          }
          if (timeLeft <= 0) lockAnswers(false, null);
        }, 100);
      };

      render();
    });
  }
}
