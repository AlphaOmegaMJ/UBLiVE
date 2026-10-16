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
  const visitedSections = Array.isArray(questState?.visitedSections) ? questState.visitedSections : [];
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
 * Display active quest from the new quest system (DB2)
 * @param {Object} quest - Quest object from quests.json
 */
export function displayActiveQuest(quest) {
  if (!quest || !questPanel) return;

  if (questTitle) questTitle.textContent = `🎯 ${quest.title}`;
  if (questDesc) questDesc.textContent = quest.description;

  let contentHTML = `<div class="quest-content">`;

  // Display quest details based on type
  contentHTML += `<div class="quest-info">
    <p class="quest-objective"><strong>Objective:</strong> ${quest.objective || ''}</p>`;

  if (quest.type === 'quiz') {
    contentHTML += `
      <div class="quest-task">
        <p><strong>Question:</strong> ${quest.question}</p>
        <p style="color:#7eb8ff;font-size:0.85rem;margin-top:6px;">💡 Hint: Look for this in the library</p>
      </div>`;
  } else if (quest.type === 'true_false') {
    contentHTML += `
      <div class="quest-task">
        <p><strong>Statement:</strong> ${quest.question}</p>
        <p style="color:#7eb8ff;font-size:0.85rem;margin-top:6px;">Choose True or False</p>
      </div>`;
  } else if (quest.type === 'sequence_order') {
    contentHTML += `
      <div class="quest-task">
        <p><strong>Steps to arrange:</strong></p>
        <ul style="margin:8px 0;padding-left:20px;">
          ${quest.correctSteps.map((step, i) => `<li>${step}</li>`).join('')}
        </ul>
        <p style="color:#ffd97d;font-size:0.85rem;margin-top:6px;">⚠️ Order matters!</p>
      </div>`;
  } else if (quest.type === 'multiple_select') {
    contentHTML += `
      <div class="quest-task">
        <p><strong>Select ${quest.correctAnswers.length} correct options:</strong></p>
        <ul style="margin:8px 0;padding-left:20px;">
          ${quest.choices.map(choice => `<li>${choice}</li>`).join('')}
        </ul>
      </div>`;
  } else if (quest.type === 'navigation') {
    contentHTML += `
      <div class="quest-task">
        <p><strong>Navigate to:</strong> ${quest.correctArea}</p>
        <p style="color:#7eb8ff;font-size:0.85rem;margin-top:6px;">📍 Follow the signs in the library</p>
      </div>`;
  } else if (quest.type === 'final_boss') {
    contentHTML += `
      <div class="quest-task">
        <p><strong>Final Challenge:</strong> Answer ${quest.questionCount} random questions</p>
        <p><strong>Passing Score:</strong> ${quest.passingScore}/${quest.questionCount}</p>
        <p style="color:#ffd97d;font-size:0.85rem;margin-top:6px;">👑 Prove you're a Library Master!</p>
      </div>`;
  }

  contentHTML += `
    <div class="quest-reward">
      <span>🏆 +${quest.xpReward} XP</span>
      <span>🎖️ ${quest.badge || 'Badge'}</span>
    </div>
  </div>`;

  if (questAreas) {
    questAreas.innerHTML = contentHTML;
  }
}

/**
 * Display mini-game challenge
 * @param {Object} game - Mini-game object from minigames.json
 */
export function displayMiniGameChallenge(game) {
  if (!game || !questPanel) return;

  if (questTitle) questTitle.textContent = `🎮 ${game.title}`;
  if (questDesc) questDesc.textContent = game.description;

  let contentHTML = `<div class="minigame-content">`;

  if (game.type === 'speed_challenge') {
    contentHTML += `
      <div class="minigame-info">
        <p><strong>Challenge:</strong> Find call numbers quickly!</p>
        <p style="color:#7eb8ff;margin:8px 0;">Difficulty Levels: ${game.difficultyLevels.length}</p>
        <p style="font-size:0.85rem;color:#ffd97d;">⏱️ Race against the clock!</p>
      </div>`;
  } else if (game.type === 'maze_challenge') {
    contentHTML += `
      <div class="minigame-info">
        <p><strong>Challenge:</strong> Navigate the library maze</p>
        <p style="color:#7eb8ff;margin:8px 0;">Time Limit: ${game.timeLimit}s</p>
        <p style="font-size:0.85rem;color:#ffd97d;">🏃 Can you find the exit?</p>
      </div>`;
  } else if (game.type === 'timed_quiz') {
    contentHTML += `
      <div class="minigame-info">
        <p><strong>Challenge:</strong> Quiz Rush!</p>
        <p style="color:#7eb8ff;margin:8px 0;">${game.questionsPerRound} Questions in ${game.timeLimit}s</p>
        <p style="font-size:0.85rem;color:#ffd97d;">⚡ Think fast!</p>
      </div>`;
  } else if (game.type === 'matching_game') {
    contentHTML += `
      <div class="minigame-info">
        <p><strong>Challenge:</strong> Match services to descriptions</p>
        <p style="color:#7eb8ff;margin:8px 0;">${game.pairs.length} Pairs to match</p>
        <p style="font-size:0.85rem;color:#ffd97d;">🎯 Test your knowledge!</p>
      </div>`;
  }

  contentHTML += `
    <div class="quest-reward">
      <span>🏆 +${game.baseXP} XP</span>
    </div>
  </div>`;

  if (questAreas) {
    questAreas.innerHTML = contentHTML;
  }
}
