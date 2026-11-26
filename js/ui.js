/**
 * ui.js — UI helpers
 */

const feedbackToast  = document.getElementById('feedback-toast');
const sectionLabel   = document.getElementById('section-label');
const questAreas     = document.getElementById('quest-areas');
const interactPrompt = document.getElementById('interact-prompt');
const questPanel     = document.getElementById('quest-panel');
const questTitle     = questPanel?.querySelector('.quest-title');
const questDesc      = questPanel?.querySelector('.quest-desc');

let feedbackTimer  = null;
let unlockTimer    = null;
const unlockPopup  = document.getElementById('section-unlock-popup');
const unlockName   = document.getElementById('section-unlock-name');

export function showSectionUnlock(label) {
  if (!unlockPopup) return;
  if (unlockName) unlockName.textContent = label;
  unlockPopup.classList.remove('fading');
  unlockPopup.classList.add('visible');
  clearTimeout(unlockTimer);
  unlockTimer = setTimeout(() => {
    unlockPopup.classList.add('fading');
    setTimeout(() => unlockPopup.classList.remove('visible', 'fading'), 420);
  }, 2800);
}

export function showFeedback(message, type='success', duration=2800) {
  if (!feedbackToast) return;
  feedbackToast.textContent = message;
  feedbackToast.className   = `show ${type}`;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedbackToast.classList.remove('show'), duration);
}

let labelTimer = null;
export function showSectionLabel(text, duration=3500) {
  if (!sectionLabel) return;
  sectionLabel.innerHTML = `
    <div class="section-banner-inner">
      <div class="section-banner-kicker">
        <img src="assets/images/ub_seal.png" alt="UB" class="section-seal-icon" />
        <span>UNIVERSITY OF BATANGAS LRC</span>
        <img src="assets/images/ub_seal.png" alt="UB" class="section-seal-icon" />
      </div>
      <div class="section-banner-title">${text}</div>
      <div class="section-banner-gem">◆</div>
    </div>
  `;
  sectionLabel.classList.remove('visible');
  void sectionLabel.offsetWidth;
  sectionLabel.classList.add('visible');
  clearTimeout(labelTimer);
  labelTimer = setTimeout(() => sectionLabel.classList.remove('visible'), duration);
}

export function showInteractPrompt(text='[E] Interact') {
  if (!interactPrompt) return;
  const promptKeyElem = interactPrompt.querySelector?.('kbd');
  if (promptKeyElem) {
    const isTouch = Boolean(document.body?.classList?.contains('mobile-touch-mode'));
    promptKeyElem.textContent = isTouch ? 'TAP' : 'E';
  }
  const promptTextElem = document.getElementById('interact-prompt-text');
  if (promptTextElem) {
    let cleanText = text;
    if (cleanText.startsWith('[E]')) cleanText = cleanText.slice(3).trim();
    promptTextElem.textContent = cleanText.toUpperCase();
  } else {
    interactPrompt.textContent = text;
  }
  interactPrompt.classList.remove('hidden');
}

export function hideInteractPrompt() {
  interactPrompt?.classList.add('hidden');
}

const GROUND_SECTIONS = {
  lobby:               '🏛️ Lobby / Circulation',
  gen_references:      '📚 Gen. References',
  periodicals:         '📰 Periodicals',
  reading_area:        '📖 Reading Area',
  internet_room:       '💻 Internet Room',
  study_area:          '✏️ Study Area',
  undergrad_theses:    '🎓 Undergrad Theses',
  graduate_collection: '📜 Graduate Collection',
  heritage_center:     '🏺 Batangas Heritage Center',
  technical_room:      '🔧 Technical Room',
  audio_visual:        '🎬 Audio Visual Room',
  staff_office:        "👓 Chief Librarian's Office",
  discussion_room_1:   '💬 Discussion Room 1',
  outdoor_study_area:  '🌳 Outdoor Study Commons',
};

const SECOND_SECTIONS = {
  gen_circulation:  '📚 Gen. Circulation',
  filipiniana:      '🇵🇭 Filipiniana',
  new_acquisition:  '✨ New Acquisition',
  museum:           '🏛️ University Museum',
  faculty_reading:  '👩‍🏫 Faculty Reading Area',
  discussion_room:  '💬 Discussion Room 3',
  storage:          '🗂️ Storage Room',
};

const ALL_LABELS = { ...GROUND_SECTIONS, ...SECOND_SECTIONS };

const MISSION_GATED_IDS = new Set([
  'lobby',
  'staff_office',
  'discussion_room_1',
  'internet_room',
  'reading_area',
  'gen_references',
  'undergrad_theses',
  'graduate_collection',
  'heritage_center',
  'outdoor_study_area',
  'gen_circulation',
  'filipiniana',
  'discussion_room',
]);

export function showSectionInfo(label, desc, onClose) {
  const overlay = document.createElement('div');
  overlay.id = 'dialogue-overlay';
  overlay.innerHTML = `
    <div class="dialogue-box">
      <div class="dialogue-speaker">📋 ${label}</div>
      <div class="dialogue-text"><p>${desc}</p></div>
      <button class="dialogue-close" id="info-close-btn">Close &nbsp;[E]</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const close = () => { overlay.remove(); if (onClose) onClose(); };
  document.getElementById('info-close-btn').addEventListener('click', close);
  function keyHandler(e) {
    if (e.code === 'KeyE') { close(); window.removeEventListener('keydown', keyHandler); }
  }
  window.addEventListener('keydown', keyHandler);
}

export function updateQuestUI(questState) {
  const areasEl = questAreas || document.getElementById('quest-areas');
  if (!areasEl) return;

  const rawVisited = Array.isArray(questState?.visitedSections) ? questState.visitedSections : [];
  const visitedSections = [...new Set(rawVisited.filter(id => Object.prototype.hasOwnProperty.call(ALL_LABELS, id)))];
  const total      = Object.keys(ALL_LABELS).length;
  const visited    = visitedSections.length;
  const remaining  = Math.max(0, total - visited);
  const pct        = total > 0 ? Math.round((visited / total) * 100) : 0;
  const isComplete = total > 0 && visited >= total;

  const panelEl    = questPanel || document.getElementById('quest-panel');
  const titleEl    = document.getElementById('quest-title-label') || questTitle || panelEl?.querySelector('.quest-title');
  const descEl     = document.getElementById('quest-desc') || questDesc || panelEl?.querySelector('.quest-desc');
  const pctEl      = document.getElementById('quest-pct');
  const progressEl = document.getElementById('quest-progress-bar');
  const legacyFill = document.getElementById('quest-progress-fill');

  if (panelEl?.classList) {
    if (isComplete) panelEl.classList.add('completed');
    else panelEl.classList.remove('completed');
  }

  if (titleEl) {
    titleEl.textContent = isComplete ? '🏆 Game Completed!' : '📖 Game Progress';
  }

  if (descEl) {
    if (isComplete) {
      descEl.textContent = `You've completed 100% of UBLiVE! All ${total} areas explored.`;
    } else if (visited === 0) {
      descEl.textContent = `Explore all ${total} library areas to finish the game.`;
    } else {
      const areaWord = remaining === 1 ? 'area' : 'areas';
      descEl.textContent = `${visited} of ${total} areas completed — ${remaining} ${areaWord} left to reach 100%.`;
    }
  }

  if (pctEl) pctEl.textContent = pct + '%';
  if (progressEl) {
    progressEl.value = pct;
    progressEl.max   = 100;
  }
  if (legacyFill?.style) legacyFill.style.width = pct + '%';

  const renderItems = (sections) =>
    Object.entries(sections).map(([id, label]) => {
      const isDone = visitedSections.includes(id);
      const badgeLabel = id === 'lobby' ? '📖 Borrow Book' : '! Mission';
      const missionBadge = !isDone && MISSION_GATED_IDS.has(id)
        ? `<span class="quest-mission-tag">${badgeLabel}</span>`
        : '';
      return `<div class="quest-area-item ${isDone ? 'visited' : ''}">
        <span class="check-dot"></span>
        <span>${label}</span>${missionBadge}
      </div>`;
    }).join('');

  const completeBanner = isComplete
    ? `<div class="quest-complete-banner">🏆 100% Complete — Certified UBLiVE Explorer! <button type="button" id="quest-replay-finale-btn" class="quest-replay-finale-btn">🎉 View Finale</button></div>`
    : '';

  areasEl.innerHTML =
    completeBanner +
    `<div class="quest-counter">${visited} / ${total} sections explored</div>` +
    `<div class="quest-floor-header ground">Ground Floor</div>` +
    renderItems(GROUND_SECTIONS) +
    `<div class="quest-floor-header second">2nd Floor</div>` +
    renderItems(SECOND_SECTIONS);

  areasEl.querySelector('#quest-replay-finale-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    import('./systems/endingCelebration.js?v=12.69').then(({ showEndingCelebration }) => {
      showEndingCelebration(window._ubliveScene || null, { force: true });
    });
  });
}

/**
 * Preserved export for compatibility — intentionally does NOT overwrite the
 * top-left HUD card (#quest-panel), which exclusively tracks overall
 * UBLiVE game completion (0%–100%).
 * @param {Object} _quest - Quest object from quests.json
 */
export function displayActiveQuest(_quest) {
  // No-op: keep #quest-panel dedicated to overall game completion percentage.
}

/**
 * Preserved export for compatibility — mini-game prompts must not hijack
 * the overall game completion HUD card.
 * @param {Object} _game - Mini-game object from minigames.json
 */
export function displayMiniGameChallenge(_game) {
  // No-op: keep #quest-panel dedicated to overall game completion percentage.
}
