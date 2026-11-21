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
  gen_circulation:  'Gen. Circulation',
  filipiniana:      'Filipiniana',
  new_acquisition:  'New Acquisition',
  museum:           'Museum',
  faculty_reading:  'Faculty Reading Area',
  discussion_room:  'Discussion Room',
  storage:          'Storage Room',
};

const ALL_LABELS = { ...GROUND_SECTIONS, ...SECOND_SECTIONS };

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
  if (!questAreas) return;
  const rawVisited = Array.isArray(questState?.visitedSections) ? questState.visitedSections : [];
  const visitedSections = [...new Set(rawVisited.filter(id => Object.prototype.hasOwnProperty.call(ALL_LABELS, id)))];
  const total   = Object.keys(ALL_LABELS).length;
  const visited = visitedSections.length;
  const pct     = total > 0 ? Math.round((visited / total) * 100) : 0;

  const pctEl  = document.getElementById('quest-pct');
  const fillEl = document.getElementById('quest-progress-fill');
  if (pctEl)  pctEl.textContent    = pct + '%';
  if (fillEl) fillEl.style.width   = pct + '%';

  const renderItems = (sections) =>
    Object.entries(sections).map(([id, label]) =>
      `<div class="quest-area-item ${visitedSections.includes(id) ? 'visited' : ''}">
        <span class="check-dot"></span>
        <span>${label}</span>
      </div>`
    ).join('');

  questAreas.innerHTML =
    `<div class="quest-counter">${visited} / ${total} sections explored</div>` +
    `<div class="quest-floor-header ground">Ground Floor</div>` +
    renderItems(GROUND_SECTIONS) +
    `<div class="quest-floor-header second">2nd Floor</div>` +
    renderItems(SECOND_SECTIONS);
}

/**
 * Display active quest header from the quest system (DB2)
 * without overwriting the 21-section exploration checklist in #quest-areas.
 * @param {Object} quest - Quest object from quests.json
 */
export function displayActiveQuest(quest) {
  if (!quest || !questPanel) return;

  if (questTitle) questTitle.textContent = `🎯 ${quest.title}`;
  if (questDesc) questDesc.textContent = quest.description;
}

/**
 * Display mini-game challenge header without showing XP spoilers
 * @param {Object} game - Mini-game object from minigames.json
 */
export function displayMiniGameChallenge(game) {
  if (!game || !questPanel) return;

  if (questTitle) questTitle.textContent = `🎮 ${game.title}`;
  if (questDesc) questDesc.textContent = game.description;
}
