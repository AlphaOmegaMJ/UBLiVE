/**
 * ui.js — UI helpers
 */

const feedbackToast  = document.getElementById('feedback-toast');
const sectionLabel   = document.getElementById('section-label');
const questAreas     = document.getElementById('quest-areas');
const interactPrompt = document.getElementById('interact-prompt');

let feedbackTimer = null;

export function showFeedback(message, type='success', duration=2800) {
  if (!feedbackToast) return;
  feedbackToast.textContent = message;
  feedbackToast.className   = `show ${type}`;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedbackToast.classList.remove('show'), duration);
}

let labelTimer = null;
export function showSectionLabel(text, duration=3000) {
  if (!sectionLabel) return;
  sectionLabel.textContent = `📍 ${text}`;
  sectionLabel.classList.add('visible');
  clearTimeout(labelTimer);
  labelTimer = setTimeout(() => sectionLabel.classList.remove('visible'), duration);
}

export function showInteractPrompt(text='[E] Interact') {
  if (!interactPrompt) return;
  interactPrompt.textContent = text;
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
};

const SECOND_SECTIONS = {
  gen_circulation:  '📚 Gen. Circulation',
  filipiniana:      '🇵🇭 Filipiniana',
  new_acquisition:  '🆕 New Acquisition',
  museum:           '🏛️ Museum',
  faculty_reading:  '👨‍🏫 Faculty Reading Area',
  discussion_room:  '💬 Discussion Room',
  storage:          '📦 Storage Room',
};

const ALL_LABELS = { ...GROUND_SECTIONS, ...SECOND_SECTIONS };

export function updateQuestUI(questState) {
  if (!questAreas) return;
  const { visitedSections } = questState;
  const total   = Object.keys(ALL_LABELS).length;
  const visited = visitedSections.length;

  questAreas.innerHTML =
    `<div class="quest-counter">${visited} / ${total} sections explored</div>` +
    `<div style="font-size:0.70rem;color:#7eb8ff;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.08em;">Ground Floor</div>` +
    Object.entries(GROUND_SECTIONS).map(([id,label]) =>
      `<div class="quest-area-item ${visitedSections.includes(id)?'visited':''}">
        <span class="check">${visitedSections.includes(id)?'✅':'⬜'}</span>
        <span>${label}</span>
      </div>`).join('') +
    `<div style="font-size:0.70rem;color:#ffd97d;margin:8px 0 4px;text-transform:uppercase;letter-spacing:0.08em;">2nd Floor</div>` +
    Object.entries(SECOND_SECTIONS).map(([id,label]) =>
      `<div class="quest-area-item ${visitedSections.includes(id)?'visited':''}">
        <span class="check">${visitedSections.includes(id)?'✅':'⬜'}</span>
        <span>${label}</span>
      </div>`).join('');
}
