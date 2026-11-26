/**
 * endingCelebration.js — 100% Completion Grand Finale Celebration
 * Plays a celebratory fanfare, launches animated UB Maroon & Gold confetti,
 * and presents the personalized Certified UBLiVE Library Explorer certificate
 * with direct access to the Rolling Credits when walking into the 2F Museum at 100%.
 */

import { getCurrentUser, loadLocalVisitorProfile } from '../firebaseConfig.js?v=12.08';
import { getCompletedNpcMissionCount, getTotalNpcMissionCount } from '../npc/libraryPopulation.js?v=12.67';
import { creditsManager } from './creditsManager.js?v=11.20';

const ENDING_SHOWN_KEY = 'ublive_ending_celebrated_v1';

function playVictoryFanfare() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50]; // C5 E5 G5 C6 G5 C6
    const starts = [0.00, 0.11, 0.22, 0.34, 0.50, 0.64];
    const durs   = [0.16, 0.16, 0.16, 0.22, 0.16, 0.65];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + starts[idx]);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + starts[idx]);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + starts[idx] + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + starts[idx] + durs[idx]);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + starts[idx]);
      osc.stop(ctx.currentTime + starts[idx] + durs[idx] + 0.05);
    });
  } catch (_) {}
}

function spawnConfettiBurst(container) {
  if (!container) return;
  const colors = ['#7b1127', '#e5b84b', '#fdf8ee', '#15803d', '#2563eb', '#f59e0b'];
  for (let i = 0; i < 85; i++) {
    const piece = document.createElement('span');
    piece.className = 'finale-confetti-piece';
    const left = Math.random() * 100;
    const delay = Math.random() * 1.4;
    const duration = 2.6 + Math.random() * 2.2;
    const size = 7 + Math.random() * 7;
    const color = colors[i % colors.length];
    piece.style.left = `${left}%`;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * (Math.random() > 0.5 ? 0.55 : 1.35)}px`;
    piece.style.background = color;
    piece.style.animationDelay = `${delay}s`;
    piece.style.animationDuration = `${duration}s`;
    container.appendChild(piece);
  }
}

export function hasShownEndingCelebration() {
  try {
    return localStorage.getItem(ENDING_SHOWN_KEY) === '1';
  } catch (_) {
    return false;
  }
}

export function showEndingCelebration(scene, { force = false } = {}) {
  if (!force && hasShownEndingCelebration()) return;
  if (document.getElementById('ending-finale-modal')) return;

  try {
    localStorage.setItem(ENDING_SHOWN_KEY, '1');
  } catch (_) {}

  playVictoryFanfare();

  const user = getCurrentUser?.() || null;
  const localProf = loadLocalVisitorProfile?.() || {};
  const visitorName = localProf.displayName || user?.displayName || 'UB Library Explorer';
  const roleText = (localProf.role || 'student').toUpperCase();

  const qs = scene?._questSystem;
  const prog = qs?.getProgress?.() || { visited: 21, totalSections: 21, totalXP: 0 };
  const npcDone = getCompletedNpcMissionCount?.() ?? 14;
  const npcTotal = getTotalNpcMissionCount?.() ?? 14;
  const borrowedCount = scene?._circulationSystem?.getBorrowedBooks?.()?.length ?? 0;

  const modal = document.createElement('div');
  modal.id = 'ending-finale-modal';
  modal.className = 'ending-finale-modal';
  modal.innerHTML = `
    <div class="ending-finale-backdrop"></div>
    <div class="ending-confetti-layer" id="ending-confetti-layer" aria-hidden="true"></div>
    <div class="ending-finale-card" role="dialog" aria-modal="true" aria-labelledby="ending-finale-title">
      <div class="ending-finale-border">
        <div class="ending-finale-header">
          <img src="assets/images/ub_seal.png" alt="University of Batangas Seal" class="ending-finale-seal" />
          <div class="ending-finale-kicker">UNIVERSITY OF BATANGAS &bull; LEARNING RESOURCE CENTER</div>
          <h2 id="ending-finale-title" class="ending-finale-title">🏆 100% LIBRARY EXPLORATION COMPLETE!</h2>
          <div class="ending-finale-subtitle">CERTIFICATE OF VIRTUAL ORIENTATION COMPLETION</div>
        </div>

        <div class="ending-finale-recipient">
          <span class="ending-awarded-to">PROUDLY AWARDED TO</span>
          <div class="ending-recipient-name">${visitorName}</div>
          <span class="ending-recipient-role">${roleText} &bull; CERTIFIED UBLiVE EXPLORER</span>
        </div>

        <p class="ending-finale-message">
          Congratulations on exploring all <strong>${prog.totalSections} Ground Floor &amp; Second Floor sections</strong>,
          consulting with our library guides, and unlocking the <strong>2F University of Batangas Museum</strong>!
          You are now ready to make full use of the University of Batangas Learning Resource Center.
        </p>

        <div class="ending-finale-stats">
          <div class="ending-stat-box">
            <span class="ending-stat-val">${prog.visited} / ${prog.totalSections}</span>
            <span class="ending-stat-lbl">Areas Unlocked</span>
          </div>
          <div class="ending-stat-box">
            <span class="ending-stat-val">${npcDone} / ${npcTotal}</span>
            <span class="ending-stat-lbl">NPC Missions</span>
          </div>
          <div class="ending-stat-box">
            <span class="ending-stat-val">${prog.totalXP || 0} XP</span>
            <span class="ending-stat-lbl">Explorer Points</span>
          </div>
          <div class="ending-stat-box">
            <span class="ending-stat-val">${borrowedCount}</span>
            <span class="ending-stat-lbl">Books Borrowed</span>
          </div>
        </div>

        <div class="ending-finale-actions">
          <button type="button" id="ending-credits-btn" class="ending-btn ending-btn-gold">🎬 Watch Rolling Credits</button>
          <button type="button" id="ending-explore-btn" class="ending-btn ending-btn-maroon">🏛️ Explore Museum &amp; Free Roam</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  spawnConfettiBurst(modal.querySelector('#ending-confetti-layer'));

  const closeFinale = () => {
    modal.remove();
  };

  modal.querySelector('#ending-explore-btn')?.addEventListener('click', closeFinale);
  modal.querySelector('.ending-finale-backdrop')?.addEventListener('click', closeFinale);
  modal.querySelector('#ending-credits-btn')?.addEventListener('click', () => {
    closeFinale();
    creditsManager.open('credits');
  });
}
