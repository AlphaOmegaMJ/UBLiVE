/**
 * main.js — Engine bootstrap, stair logic, and system wiring.
 */

import {
  checkInVisitor,
  ensureUserProfile,
  getCurrentUser,
  initFirebase,
  isFirebaseEnabled,
  loadLocalVisitorProfile,
  loadUserProfile,
  logSessionStart,
  onUserChange,
} from './firebaseConfig.js?v=12.08';
import { attachFormValidation, isValidEmailAddress } from './formValidation.js?v=12.08';
import { createScene }           from './scene.js?v=12.67';
import { setupPlayerController } from './player/playerController.js?v=12.63';
import { QuestSystem }           from './systems/questSystem.js?v=12.67';
import { InteractionManager }    from './interactionManager.js?v=12.67';
import { Minimap }               from './minimap.js?v=12.67';
import { MiniGame }              from './miniGame.js?v=12.08';
import { initBookDisplay }       from './bookDisplay.js?v=11.20';
import { initLibrarian }         from './npc/librarian.js?v=12.67';
import { initLibraryPopulation, isNpcMissionCompleted } from './npc/libraryPopulation.js?v=12.67';
import { placeBookshelf }        from './furniture/bookshelf.js?v=12.52';
import { initTable }             from './furniture/table.js?v=11.83';
import { buildLoungeSet, buildCouch } from './furniture/couch.js?v=11.20';
import { initCyberCafeSection }    from './furniture/cyberStation.js?v=12.52';
import { addWorldGridOverlay }   from './debug/worldGridOverlay.js?v=11.62';
import { settingsManager }       from './systems/settingsManager.js?v=12.51';
import { libraryMusic }          from './systems/libraryMusic.js?v=12.30';
import { creditsManager }        from './systems/creditsManager.js?v=11.20';
import { VRManager }             from './vr/vrManager.js?v=11.20';
import { OPACSystem }            from './systems/opacSystem.js?v=12.67';
import { ShelfBrowser }          from './systems/shelfBrowser.js?v=12.67';
import { CirculationSystem }     from './systems/circulationSystem.js?v=12.67';
import { ExhibitReader }         from './systems/exhibitReader.js?v=12.58';
import { BookReturnTaskSystem }  from './systems/bookReturnTask.js?v=12.50';
import { GuardLostFoundSystem }  from './systems/guardTask.js?v=12.65';
import { TutorialSystem }        from './systems/tutorialSystem.js?v=12.65';
import { buildReturnCart }       from './furniture/returnCart.js?v=12.23';
import { optimizeStaticSubtree, attachRuntimeOptimizer } from './systems/sceneOptimizer.js?v=12.43';
import { attachPushDoorSystem }  from './systems/doorSystem.js?v=12.49';
import {
  setupMobileControls,
  isTouchJoystickEnabled,
  isTouchDevice,
  isPortraitViewport,
  requestLandscapeFullscreen,
  setupLandscapeEnforcement,
  installMobileDynamicTextureScaler,
} from './systems/mobileControls.js?v=12.52';


const canvas     = document.getElementById('renderCanvas');
const loadScreen = document.getElementById('loading-screen');
const loaderBar  = document.getElementById('loader-bar');
const loaderPct  = document.getElementById('loader-pct');
const loaderText = document.getElementById('loader-text');
const loaderQuoteCard   = document.getElementById('loader-quote-card');
const loaderQuoteBadge  = document.getElementById('loader-quote-badge');
const loaderQuoteText   = document.getElementById('loader-quote-text');
const loaderQuoteAuthor = document.getElementById('loader-quote-author');
const loaderQuoteBody   = document.getElementById('loader-quote-body');
const hud = document.getElementById('hud');
const vrButton = document.getElementById('vr-btn');
const gazetteButton = document.getElementById('gazette-btn');
const gazetteDialog = document.getElementById('ublive-gazette-dialog');
const questsButton = document.getElementById('quests-btn');
const questsModal = document.getElementById('quests-modal');
const closeQuestsButton = document.getElementById('close-quests-btn');
const questsList = document.getElementById('quests-list');
const questTotalXp = document.getElementById('quest-total-xp');
const questCompletedCount = document.getElementById('quest-completed-count');
const landingPage = document.getElementById('landing-page');
const startExperienceButton = document.getElementById('start-experience-btn');
const openAboutButton = document.getElementById('open-about-btn');
const backToHomeButton = document.getElementById('back-to-home-btn');
const aboutStartButton = document.getElementById('about-start-btn');
const heroView = document.getElementById('hero-view');
const aboutView = document.getElementById('about-view');
const pauseMenu = document.getElementById('pause-menu');
const pauseContinueButton = document.getElementById('pause-continue-btn');
const pauseRespawnButton = document.getElementById('pause-respawn-btn');
const pauseMainMenuButton = document.getElementById('pause-main-menu-btn');
const authModal = document.getElementById('auth-modal');
const closeAuthButton = document.getElementById('close-auth-btn');
const visitorCheckinForm = document.getElementById('visitor-checkin-form');
const authModalMessage = document.getElementById('auth-modal-message');
const accountDisplayNameInput = document.getElementById('account-display-name');
const accountEmailInput = document.getElementById('account-email');
const accountRoleSelect = document.getElementById('account-role-select');
const accountContinueButton = document.getElementById('account-continue-btn');
const quitLandingButton = document.getElementById('quit-landing-btn');

// World Architect overlay is hidden by default for normal users.
// Re-enable anytime via `?architect=1` in the URL or by setting this flag to `true`.
const ENABLE_WORLD_ARCHITECT = false;
function isWorldArchitectEnabled() {
  try {
    return ENABLE_WORLD_ARCHITECT || new URLSearchParams(window.location.search).get('architect') === '1';
  } catch (_) {
    return ENABLE_WORLD_ARCHITECT;
  }
}

const SPAWN_POSITION = new BABYLON.Vector3(-26.0, 1.7, 16.03);
const SPAWN_TARGET = new BABYLON.Vector3(-17.33, 2.3, 16.03);
const floorTransitionOverlay = document.getElementById('floor-transition-overlay');
const floorTransitionTitle = document.getElementById('floor-transition-title');
const floorTransitionSub = document.getElementById('floor-transition-sub');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function waitFrames(count = 2) {
  return new Promise(resolve => {
    let rem = Math.max(1, count);
    const step = () => {
      rem -= 1;
      if (rem <= 0) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function waitSceneReady(scene, timeoutMs = 4500) {
  return new Promise(resolve => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    try {
      scene.executeWhenReady(() => {
        clearTimeout(timer);
        finish();
      });
    } catch (_) {
      clearTimeout(timer);
      finish();
    }
  });
}

/**
 * Floor-scoped lighting: on Floor 2, disable the 8 Ground Floor PointLights so
 * only 4 lights (hemi, sun, sf_pt_light_w, sf_pt_light_e) compile into 2F shaders.
 * Prevents Windows ANGLE/D3D11 fragment shader uniform/compilation failures!
 */
function syncFloorLights(scene, floor) {
  const onSecondFloor = floor === 1;
  for (const light of (scene?.lights || [])) {
    if (!light?.setEnabled) continue;
    if (light.name === 'hemi' || light.name === 'sun') {
      light.setEnabled(true);
    } else if (light.name.startsWith('sf_pt_light_')) {
      light.setEnabled(onSecondFloor);
    } else {
      light.setEnabled(!onSecondFloor);
    }
  }
  scene?._refreshRuntimeOptimizer?.();
}

/**
 * Explicitly compile every unique active material under the given floor root nodes
 * in small paced batches so Windows ANGLE / D3D11 (KHR_parallel_shader_compile) finishes
 * compiling ALL lit shaders BEFORE the loading screen or floor-transition veil lifts.
 */
async function warmFloorMaterials(scene, rootNodes = [], timeoutMs = 4500) {
  if (!scene) return;
  const uniqueMatToMesh = new Map();
  const candidates = [];
  for (const root of rootNodes) {
    if (!root) continue;
    if (typeof root.getChildMeshes === 'function') {
      candidates.push(...root.getChildMeshes(false));
    }
  }
  const list = candidates.length > 0 ? candidates : (scene.meshes || []);
  for (const mesh of list) {
    if (!mesh || !mesh.material) continue;
    if (typeof mesh.isEnabled === 'function' && !mesh.isEnabled(true)) continue;
    if (mesh.isVisible === false) continue;
    if (typeof mesh.getTotalVertices === 'function' && mesh.getTotalVertices() === 0) continue;
    if (!uniqueMatToMesh.has(mesh.material)) {
      uniqueMatToMesh.set(mesh.material, mesh);
    }
  }
  const pairs = Array.from(uniqueMatToMesh.entries());
  if (pairs.length === 0) return;

  const deadline = performance.now() + timeoutMs;
  const BATCH_SIZE = 6;
  for (let i = 0; i < pairs.length; i += BATCH_SIZE) {
    if (performance.now() >= deadline) break;
    const batch = pairs.slice(i, i + BATCH_SIZE);
    const remaining = Math.max(250, deadline - performance.now());
    await Promise.race([
      Promise.allSettled(
        batch.map(([mat, mesh]) => {
          if (typeof mat.forceCompilationAsync === 'function') {
            return mat.forceCompilationAsync(mesh);
          }
          return Promise.resolve();
        })
      ),
      sleep(remaining),
    ]);
    await waitFrames(1);
  }
}

function showFloorTransition(onSecondFloor) {
  if (!floorTransitionOverlay) return;
  if (floorTransitionTitle) {
    floorTransitionTitle.textContent = onSecondFloor ? 'Entering Second Floor' : 'Returning to Ground Floor';
  }
  if (floorTransitionSub) {
    floorTransitionSub.textContent = onSecondFloor
      ? 'Preparing General Circulation, Reading Wings & lighting…'
      : 'Preparing Ground Floor Lobby & Reference Sections…';
  }
  floorTransitionOverlay.classList.remove('hidden', 'fade-out');
}

function hideFloorTransition() {
  if (!floorTransitionOverlay) return;
  floorTransitionOverlay.classList.add('fade-out');
  setTimeout(() => {
    floorTransitionOverlay.classList.add('hidden');
    floorTransitionOverlay.classList.remove('fade-out');
  }, 360);
}

let currentEngine = null;
let currentScene = null;
let currentPlayer = null;
let currentMinimap = null;
let landscapeGuard = null;
let isInitializing = false;
let currentUserProfile = null;
let isPaused = false;

function isAnyModalOpen() {
  return Boolean(
    document.getElementById('dialogue-overlay') ||
    document.getElementById('minigame-overlay') ||
    document.querySelector('dialog[open]') ||
    (pauseMenu && !pauseMenu.classList.contains('hidden')) ||
    (document.getElementById('settings-modal') && !document.getElementById('settings-modal').classList.contains('hidden')) ||
    (document.getElementById('quests-modal') && !document.getElementById('quests-modal').classList.contains('hidden')) ||
    (document.getElementById('credits-modal') && !document.getElementById('credits-modal').classList.contains('hidden')) ||
    (document.getElementById('opac-modal') && !document.getElementById('opac-modal').classList.contains('hidden')) ||
    (document.getElementById('shelf-modal') && !document.getElementById('shelf-modal').classList.contains('hidden')) ||
    (document.getElementById('circulation-slip-modal') && !document.getElementById('circulation-slip-modal').classList.contains('hidden'))
  );
}
let pendingStartAfterAuth = false;

function endSession() {
  // Dispose Babylon engine resources cleanly on tab unload (keep Firebase visitor/admin session persistent across refreshes & admin.html navigation).
  try {
    currentScene?.dispose?.();
    currentEngine?.stopRenderLoop?.();
    currentEngine?.dispose?.();
  } catch (_) {}
}

window.addEventListener('pagehide', endSession);

function hasCheckedInVisitor() {
  if (currentUserProfile?.email) return true;
  if (currentUserProfile?.role === 'admin') return true;
  const local = loadLocalVisitorProfile();
  return Boolean(local?.email && local?.displayName);
}

// ─── University of Batangas PVMGO & Game Lore Loading Quotes ────────────────
const UB_PVMGO_QUOTES = [
  {
    badge: '✦ UB PHILOSOPHY',
    quote: 'The University of Batangas believes in the pursuit of knowledge, values, and skills essential for the preservation and improvement of Philippine society, founded on the dignity of the human person and individual excellence.',
    author: 'University of Batangas • Institutional Philosophy',
  },
  {
    badge: '✦ UB VISION',
    quote: 'The University of Batangas envisions itself to be a center of educational excellence committed to serving the broader community.',
    author: 'University of Batangas • Institutional Vision',
  },
  {
    badge: '✦ UB MISSION',
    quote: 'The University of Batangas provides quality education by promoting personal and professional growth to enable students to participate effectively in a global environment.',
    author: 'University of Batangas • Institutional Mission',
  },
  {
    badge: '✦ CORE VALUE • FAITH IN GOD',
    quote: 'Cultivating moral uprightness, spiritual growth, and unwavering faith in God as the foundation of personal dignity and academic leadership.',
    author: 'University of Batangas • Deus et Patria',
  },
  {
    badge: '✦ CORE VALUE • LOVE OF WISDOM',
    quote: 'Fostering intellectual curiosity, scientific inquiry, and an enduring love of wisdom to discover truth and expand the frontiers of knowledge.',
    author: 'University of Batangas • Semper Ad Altiora',
  },
  {
    badge: '✦ CORE VALUE • SERVICE TO FELLOWMEN',
    quote: 'Instilling compassionate leadership, civic responsibility, and selfless dedication to the welfare and advancement of the community.',
    author: 'University of Batangas • Institutional Tenet',
  },
  {
    badge: '✦ INSTITUTIONAL GOALS',
    quote: 'Pursuing the highest academic standards in instruction, pioneering research, and community outreach while championing technological innovation.',
    author: 'College of Information & Communications Technology',
  },
  {
    badge: '✦ INSTITUTIONAL MOTTO',
    quote: '“Semper Ad Altiora” — Always towards higher grounds. Nurturing future-ready Ubian leaders and professionals since 1946.',
    author: 'University of Batangas • Hilltop Site, Batangas City',
  },
  {
    badge: '✦ UBLiVE GAMEPLAY TIP',
    quote: 'Approach technical librarian Ms. Honey Grace in the Digital Commons or chief librarian Mrs. Paulita Javier to unlock library quests and earn XP.',
    author: 'Learning Resource Center • Exploration Guide',
  },
  {
    badge: '✦ UBLiVE OPAC TIP',
    quote: 'Use the computer terminals located in the Digital Commons to search books by title, author, call number, and subject classification.',
    author: 'Technical Services • Library Guidelines',
  },
];

let currentQuoteIndex = 0;
let quoteRotateInterval = null;
let quoteIsTransitioning = false;

function displayQuote(index, animated = true) {
  const item = UB_PVMGO_QUOTES[index];
  if (!item || !loaderQuoteBadge || !loaderQuoteText || !loaderQuoteAuthor) return;

  if (animated && loaderQuoteBody) {
    quoteIsTransitioning = true;
    loaderQuoteBody.classList.add('fade-out');
    setTimeout(() => {
      loaderQuoteBadge.textContent = item.badge;
      loaderQuoteText.textContent = `“${item.quote}”`;
      loaderQuoteAuthor.textContent = `— ${item.author}`;
      loaderQuoteBody.classList.remove('fade-out');
      quoteIsTransitioning = false;
    }, 280);
  } else {
    loaderQuoteBadge.textContent = item.badge;
    loaderQuoteText.textContent = `“${item.quote}”`;
    loaderQuoteAuthor.textContent = `— ${item.author}`;
    if (loaderQuoteBody) loaderQuoteBody.classList.remove('fade-out');
  }
}

function nextQuote() {
  currentQuoteIndex = (currentQuoteIndex + 1) % UB_PVMGO_QUOTES.length;
  displayQuote(currentQuoteIndex, true);
}

function startQuoteRotation() {
  stopQuoteRotation();
  currentQuoteIndex = Math.floor(Math.random() * UB_PVMGO_QUOTES.length);
  displayQuote(currentQuoteIndex, false);
  quoteRotateInterval = setInterval(() => {
    nextQuote();
  }, 3400);
}

function stopQuoteRotation() {
  if (quoteRotateInterval) {
    clearInterval(quoteRotateInterval);
    quoteRotateInterval = null;
  }
}

loaderQuoteCard?.addEventListener('click', () => {
  if (quoteIsTransitioning) return;
  startQuoteRotation();
  nextQuote();
});

function setProgress(pct, msg) {
  if (loaderBar) loaderBar.style.width = pct + '%';
  if (loaderPct) loaderPct.textContent = pct + '%';
  if (loaderText && msg) loaderText.textContent = msg;
}

function hideLoader() {
  stopQuoteRotation();
  if (!loadScreen) return;
  loadScreen.classList.add('fade-out');
  loadScreen.style.opacity = '0';
  setTimeout(() => {
    loadScreen.style.display = 'none';
  }, 650);
}

function showLoader() {
  if (!loadScreen) return;
  loadScreen.classList.remove('fade-out');
  loadScreen.style.display = 'flex';
  loadScreen.style.opacity = '1';
  startQuoteRotation();
}

function setLandingView(view) {
  heroView?.classList.toggle('landing-view-active', view === 'hero');
  aboutView?.classList.toggle('landing-view-active', view === 'about');
}

function openAuthModal(message = '') {
  if (authModalMessage) authModalMessage.textContent = message;
  authModal?.classList.remove('hidden');
  const existing = loadLocalVisitorProfile();
  if (existing) {
    if (accountDisplayNameInput && !accountDisplayNameInput.value) accountDisplayNameInput.value = existing.displayName || '';
    if (accountEmailInput && !accountEmailInput.value) accountEmailInput.value = existing.email || '';
    if (accountRoleSelect && existing.role) accountRoleSelect.value = existing.role;
  }
  setTimeout(() => {
    (accountDisplayNameInput?.value ? accountEmailInput : accountDisplayNameInput)?.focus?.();
  }, 0);
}

function closeAuthModal() {
  authModal?.classList.add('hidden');
}

function openSignupGate(message = '') {
  openAuthModal(message);
}

function openQuestsModal(tab = 'quest-line') {
  if (!currentPlayer || !currentPlayer.questSystem) {
    console.warn('Quest system not initialized');
    return;
  }
  _setQuestsTab(tab);
  if (tab === 'quest-line') populateQuestsList();
  questsModal?.classList.remove('hidden');
}

function closeQuestsModal() {
  questsModal?.classList.add('hidden');
}

function _setQuestsTab(tab) {
  document.querySelectorAll('.quest-tab').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
  });
  document.getElementById('quest-line-panel')?.classList.toggle('hidden', tab !== 'quest-line');
  document.getElementById('mini-games-panel')?.classList.toggle('hidden', tab !== 'mini-games');
  if (tab === 'mini-games') populateMiniGamesList();
}

async function populateMiniGamesList() {
  const container = document.getElementById('mini-games-list');
  if (!container) return;
  container.innerHTML = '<p style="color:rgba(255,255,255,0.35);font-size:0.8rem;padding:10px 0;">Loading…</p>';

  let games = [];
  try {
    const res = await fetch('./data/minigames.json', { cache: 'no-store' });
    const db3 = await res.json();
    games = (db3?.games || []).filter(g => g.standalone);
  } catch {
    container.innerHTML = '<p style="color:#ff7d7d;font-size:0.8rem;padding:10px 0;">Could not load mini-games.</p>';
    return;
  }

  const labels = ['Mini-Game 1', 'Mini-Game 2', 'Mini-Game 3'];
  container.innerHTML = games.map((g, i) => `
    <div class="minigame-card">
      <div class="minigame-card-num">${labels[i] ?? `Mini-Game ${i + 1}`}</div>
      <div class="minigame-card-title">${g.title}</div>
      <div class="minigame-card-desc">${g.description}</div>
      <div class="minigame-card-meta">Interactive Library Challenge</div>
      <button class="minigame-card-btn" data-game-id="${g.id}" type="button">▶ Play</button>
    </div>
  `).join('');

  container.querySelectorAll('.minigame-card-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const gameId = btn.getAttribute('data-game-id');
      closeQuestsModal();

      let db3;
      try {
        const res = await fetch('./data/minigames.json', { cache: 'no-store' });
        db3 = await res.json();
      } catch { return; }

      const game = (db3?.games || []).find(g => g.id === gameId);
      if (!game) return;

      const mg = new MiniGame(currentPlayer?.questSystem ?? null, null);
      await mg.start(game, result => {
        import('./ui.js?v=12.67').then(({ showFeedback }) => {
          if (result.forced) return;
          if (result.passed) {
            showFeedback(`✅ ${game.title} — passed!`, 'success', 4000);
          } else {
            showFeedback(`❌ ${result.score}/${result.total} — try again!`, 'error', 3800);
          }
        });
      });
      // Return to mini-games list so the player can replay or pick another game
      openQuestsModal('mini-games');
    });
  });
}

function populateQuestsList() {
  if (!currentPlayer || !currentPlayer.questSystem) return;

  const questSystem = currentPlayer.questSystem;
  const allQuests = questSystem.getAllQuests();
  const progress = questSystem.getProgress();

  // Update stats
  if (questTotalXp) questTotalXp.textContent = progress.totalXP;
  if (questCompletedCount) questCompletedCount.textContent = `${progress.completedQuestCount}/${progress.totalQuestCount}`;

  // Populate quest list
  if (questsList) {
    questsList.innerHTML = allQuests.map(quest => {
      const isCompleted = progress.questsCompleted.includes(quest.id);
      const isActive = progress.currentQuestId === quest.id;
      const checkbox = isCompleted ? '✅' : isActive ? '▶️' : '⬜';

      return `
        <div class="quest-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}" data-quest-id="${quest.id}">
          <div class="quest-item-checkbox">${checkbox}</div>
          <div class="quest-item-content">
            <div class="quest-item-number">Quest ${quest.questNumber || 0}</div>
            <div class="quest-item-title">${quest.title}</div>
          </div>
        </div>
      `;
    }).join('');

    // Add click handlers to switch quests
    questsList.querySelectorAll('.quest-item').forEach(item => {
      item.addEventListener('click', () => {
        const questId = item.getAttribute('data-quest-id');
        if (questSystem.setActiveQuest(questId)) {
          populateQuestsList(); // Refresh the list
          import('./ui.js?v=12.67').then(({ showFeedback }) => {
            const quest = questSystem.getQuestById(questId);
            if (quest) showFeedback(`📜 Active guide task: ${quest.title}`, 'info', 2500);
          });
        }
      });
    });
  }
}

let pendingInitOnLandscape = false;

function proceedToEnvironment() {
  if (isInitializing || currentEngine) return;
  landingPage?.classList.add('hidden');
  closeAuthModal();
  settingsManager.applyToAudio();
  libraryMusic.start();
  if (isTouchDevice()) {
    requestLandscapeFullscreen().finally(() => landscapeGuard?.sync?.());
    // If mobile viewport is still in portrait, wait until rotated to landscape BEFORE
    // creating the WebGL context & loading 3D assets (prevents mid-load orientation resize OOM crash!).
    if (isPortraitViewport()) {
      pendingInitOnLandscape = true;
      landscapeGuard?.sync?.();
      return;
    }
  }
  pendingInitOnLandscape = false;
  landscapeGuard?.sync?.();
  init();
}

function renderAuthState(_user, profile) {
  currentUserProfile = profile ?? null;
}

async function refreshAuthState() {
  const user = getCurrentUser();
  if (!user) {
    const local = loadLocalVisitorProfile();
    renderAuthState(null, local);
    return;
  }

  const profile = await loadUserProfile(user.uid);
  renderAuthState(user, profile || loadLocalVisitorProfile());
}

async function init() {
  if (isInitializing || currentEngine) return;
  isInitializing = true;
  const loadStartMs = performance.now();
  const mobileLite = isTouchDevice();
  try {
    showLoader();
    setProgress(8, 'Initializing UBLiVE session & graphics context...');

    if (mobileLite) {
      // Half-res POT DynamicTexture scaling cuts Canvas2D + GPU texture RAM by 75% on 4GB mobile devices
      installMobileDynamicTextureScaler(0.5);
    }

    if (isFirebaseEnabled()) {
      try {
        await initFirebase();
        const user = getCurrentUser();
        if (user) {
          await ensureUserProfile(user, currentUserProfile?.role || 'student', currentUserProfile?.displayName || '');
          await logSessionStart(user.uid);
          await refreshAuthState();
        }
      } catch (firebaseError) {
        console.warn('Firebase bootstrap failed:', firebaseError);
      }
    }

    setProgress(15, 'Starting UB 3D graphics engine...');
    canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('[UBLiVE] WebGL context lost — awaiting automatic browser recovery.');
    }, { once: false });

    const engine = new BABYLON.Engine(canvas, !mobileLite, {
      preserveDrawingBuffer: false,
      stencil: !mobileLite,
      antialias: !mobileLite,
      powerPreference: mobileLite ? 'default' : 'high-performance',
      doNotHandleContextLost: false,
    }, false);
    engine._mobileLite = mobileLite;
    currentEngine = engine;
    engine.resize();
    window.addEventListener('resize', () => engine.resize());

    // Disable hardware WebGL dithering to prevent screen-space Bayer dot crawling across furniture
    const disableGlDither = () => {
      try {
        const gl = engine._gl;
        if (gl && gl.disable && gl.DITHER) {
          gl.disable(gl.DITHER);
        }
      } catch (_) {}
    };
    disableGlDither();
    engine.onBeginFrameObservable.add(disableGlDither);

    setProgress(38, 'Constructing UB Learning Resource Center digital twin...');
    const { scene, stairTriggerUp, stairTriggerDown, libStairs, floorMeshes, sections } =
      await createScene(engine, canvas, { deferSecondFloor: mobileLite });
    currentScene = scene;

    setProgress(62, 'Spawning Ubian explorer controller...');
    const player = setupPlayerController(scene, canvas);
    currentPlayer = player;

    // World Architect Grid & Real-time Coordinates HUD (hidden by default; pass ?architect=1 to show)
    const architectHud = document.getElementById('architect-hud');
    const worldGridHint = document.getElementById('world-grid-hint');
    if (isWorldArchitectEnabled()) {
      architectHud?.classList.remove('hidden');
      worldGridHint?.classList.remove('hidden');
      addWorldGridOverlay(scene, { player });
    } else {
      architectHud?.classList.add('hidden');
      worldGridHint?.classList.add('hidden');
    }

    // Initialize unified quest system & reconcile mission-gated areas against completed NPC missions
    const quest = new QuestSystem();
    quest.reconcileMissionGates(isNpcMissionCompleted);
    currentPlayer.questSystem = quest;
    scene._questSystem = quest;

    setProgress(76, 'Initializing UB OPAC catalog & circulation systems...');
    const circulationSystem = new CirculationSystem(scene, player, quest);
    const opacSystem = new OPACSystem(scene, player, quest, circulationSystem);
    const shelfBrowser = new ShelfBrowser(scene, player, quest, circulationSystem);
    const exhibitReader = new ExhibitReader(scene, player, quest);
    const bookReturnTask = new BookReturnTaskSystem(scene, quest);
    if (!mobileLite) {
      bookReturnTask.spawn2FTableBooks(scene._secondFloorInterior);
    }
    const guardTask = new GuardLostFoundSystem(scene, quest);
    guardTask.spawnGroundFloorItems(scene._groundFloor);
    scene._opacSystem = opacSystem;
    scene._circulationSystem = circulationSystem;
    scene._shelfBrowser = shelfBrowser;
    scene._exhibitReader = exhibitReader;
    scene._bookReturnTask = bookReturnTask;
    scene._guardTask = guardTask;

    const manager = new InteractionManager(scene, player, quest);
    manager.setOPACSystem(opacSystem);
    manager.setCirculationSystem(circulationSystem);
    manager.setShelfBrowser(shelfBrowser);
    manager.setExhibitReader(exhibitReader);
    manager.setBookReturnTask(bookReturnTask);
    manager.setGuardTask(guardTask);
    manager.registerSections(sections);
    scene._interactionManager = manager;

    // Multi-touch mobile virtual walking joystick, touch-look & screen-tap interaction
    scene._mobileControls = setupMobileControls({
      scene,
      canvas,
      camera: player,
      interactionManager: manager,
      settingsManager,
    });

    // (Authentic Video 2 Green-Glass Scanner Desk & Blue-Edged PC Desk at X = -4.42..-3.35, Z = 27.15 in partitions.js carry the circulation_desk interactive trigger cleanly without overlapping!)

    // Place Wheeled Book Return Cart (Demco Style with book stacks) tucked cleanly against the North perimeter wall East of Graduate Studies stacks (leaves the -2.45 entrance aisle wide open)
    buildReturnCart(scene, scene._groundFloor, new BABYLON.Vector3(5.45, 0, 28.38), 0, 'book_return_cart');

    // Rectangular wooden study tables (1.42m x 2.56m) with 6 rounded black padded chairs (central reading bay ONLY — keeping South/East promenade & Technical Room doorway wide open!)
    const studyTables = [
      { x: -1.20, z: 21.40 },
      { x:  1.65, z: 21.40 },
      { x:  4.50, z: 21.40 },
    ];
    studyTables.forEach(({ x, z }) => {
      initTable(scene, scene._groundFloor, new BABYLON.Vector3(x, 0, z), 0);
    });

    // (Authentic two-tone yellow/brown lounge area and Internet Room corridor constructed in internetHallway.js)

    // Philippine Cyber Nook / Computer Shop (8 Station PCs in South-West Room)
    initCyberCafeSection(scene, scene._groundFloor);

    // High-impact static geometry batching & matrix freezing BEFORE async GLB decoding
    // (disposes ~5,000 intermediate procedural meshes so peak RAM stays well below mobile browser limits!)
    optimizeStaticSubtree(scene, scene._groundFloor, { label: '1F', cellSize: 10 });
    if (scene._secondFloorInterior && !mobileLite) {
      optimizeStaticSubtree(scene, scene._secondFloorInterior, { label: '2F', cellSize: 10 });
    }
    // Freeze top-level static exterior & floor shell meshes that are outside _groundFloor
    for (const m of scene.meshes) {
      if (!m || m.parent || m.skeleton || m.billboardMode) continue;
      if (typeof m.freezeWorldMatrix === 'function') {
        m.computeWorldMatrix?.(true);
        m.freezeWorldMatrix();
        m.doNotSyncBoundingInfo = true;
      }
    }

    // Register all interactive props immediately (plus re-scan as async GLB props finish)
    const syncInteractiveObjects = () => {
      const interactiveObjs = [];
      const seenExhibits = new Set();
      const seenStrayBooks = new Set();
      const seenGuardItems = new Set();
      scene.meshes.forEach(m => {
        if (m.metadata && ['opac_kiosk', 'bookshelf', 'return_cart', 'circulation_desk', 'outdoor_study_area', 'exhibit_popup', 'stray_book_2f', 'guard_lost_item'].includes(m.metadata.type)) {
          if (m.metadata.type === 'exhibit_popup') {
            if (seenExhibits.has(m.metadata.exhibitId)) return;
            seenExhibits.add(m.metadata.exhibitId);
          } else if (m.metadata.type === 'stray_book_2f') {
            if (seenStrayBooks.has(m.metadata.bookId)) return;
            seenStrayBooks.add(m.metadata.bookId);
          } else if (m.metadata.type === 'guard_lost_item') {
            if (seenGuardItems.has(m.metadata.itemId)) return;
            seenGuardItems.add(m.metadata.itemId);
          }
          interactiveObjs.push({
            type: m.metadata.type,
            mesh: m,
            ...m.metadata,
            position: m.metadata.position || null,
          });
        }
      });
      manager.registerInteractiveObjects(interactiveObjs);
    };
    scene._syncInteractiveObjects = syncInteractiveObjects;
    syncInteractiveObjects();

    // Bookshelf array matching the official UB blueprint (groundfloor.png):
    // 1. East Wing / Graduate Collection Stacks (X: 14.5 vs 16.0, Z: 5.5, 8.2, 10.8)
    const zEast = [5.5, 8.2, 10.8];
    const shelfIdsEast = ['shelf_3_4', 'shelf_3_8', 'shelf_3_12'];
    zEast.forEach((z, i) => {
      placeBookshelf(scene, scene._groundFloor, 14.5, 0, z, `bs_3_${i}_a`,  Math.PI / 2, shelfIdsEast[i]);
      placeBookshelf(scene, scene._groundFloor, 16.0, 0, z, `bs_3_${i}_b`, -Math.PI / 2, shelfIdsEast[i]);
    });
    // (General References stacks with shelf_1_* and shelf_2_* are authentically constructed
    // in referenceSection.js matching Photo 2, leaving the North promenade clear)
    setTimeout(syncInteractiveObjects, 600);

    // Load librarian NPCs & area population (on mobile, defer 2F NPCs until ascending stairs!)
    const initialNpcFloor = mobileLite ? 0 : null;
    initLibrarian(scene, scene._groundFloor, scene._secondFloorInterior, { targetFloor: initialNpcFloor }).then(npcs => {
      if (npcs.length) manager.addNPCs(npcs);
    });
    const wire2FBookLibrarian = (areaNpcs) => {
      const sfBookLib = areaNpcs.find(n => n.npcData?.taskType === 'book_return_2f');
      if (sfBookLib) {
        sfBookLib.refreshMissionVisual?.(bookReturnTask.getStatus().returnedCount > 0);
        bookReturnTask.setProgressListener(st => sfBookLib.refreshMissionVisual?.(st.returnedCount > 0));
      }
    };
    initLibraryPopulation(scene, scene._groundFloor, scene._secondFloorInterior, { mobileLite, targetFloor: initialNpcFloor }).then(areaNpcs => {
      if (areaNpcs.length) {
        manager.addNPCs(areaNpcs);
        wire2FBookLibrarian(areaNpcs);
      }
    });
    let secondFloorNpcsSpawned = !mobileLite;
    scene._spawnSecondFloorNPCs = () => {
      if (secondFloorNpcsSpawned) return;
      secondFloorNpcsSpawned = true;
      initLibrarian(scene, scene._groundFloor, scene._secondFloorInterior, { targetFloor: 1 }).then(npcs => {
        if (npcs.length) manager.addNPCs(npcs);
      });
      initLibraryPopulation(scene, scene._groundFloor, scene._secondFloorInterior, { mobileLite: true, targetFloor: 1 }).then(areaNpcs => {
        if (areaNpcs.length) {
          manager.addNPCs(areaNpcs);
          wire2FBookLibrarian(areaNpcs);
        }
      });
    };

    const minimapCanvas = document.getElementById('minimap-canvas');
    if (minimapCanvas) {
      scene._minimap = new Minimap(minimapCanvas, player, sections, scene, {
        questSystem: quest,
        interactionManager: manager,
      });
      currentMinimap = scene._minimap;
    }

    scene._tutorialSystem = new TutorialSystem({
      scene,
      player,
      guardTask,
      minimap: scene._minimap,
      npcs: manager.npcs,
    });

    setProgress(80, 'Wiring UB floor navigation & collegiate lighting...');
    setupStairLogic(scene, player, stairTriggerUp, stairTriggerDown, libStairs);
    attachPushDoorSystem(scene, player);
    setupPauseMenu();
    await setupVR(scene, player, quest, manager);

    // Apply all active settings to Engine, Scene, Camera, and HUD
    settingsManager.applyAll(engine, scene, player);

    // Attach runtime light/zone optimizer FIRST so active lights stay <= 4 before shader compilation!
    attachRuntimeOptimizer(scene, player, { groundFloor: scene._groundFloor });

    if (!mobileLite) {
      // Load the open-book GLB for mini-game display (non-blocking, desktop only)
      initBookDisplay(scene, canvas).catch(e => console.warn('Book display init:', e));

      // Pre-warm Second Floor 4-light shaders & DynamicTextures behind the loading screen on desktop
      setProgress(82, 'Pre-compiling Second Floor shaders & lighting...');
      if (scene._secondFloorInterior) {
        const prevGravity = player.applyGravity;
        player.applyGravity = false;
        scene._isPrewarming = true;
        try {
          scene._groundFloor?.setEnabled(false);
          scene._secondFloor?.setEnabled(true);
          scene._secondFloorInterior.setEnabled(true);
          syncFloorLights(scene, 1);

          player.position.set(-10.88, 5.55, 23.52);
          player.setTarget(new BABYLON.Vector3(13.0, 5.4, 23.52));
          await warmFloorMaterials(scene, [scene._secondFloor], 5000);
          await waitSceneReady(scene, 3000);
          if (scene.activeCamera) {
            scene.render();
            await waitFrames(2);
            player.setTarget(new BABYLON.Vector3(-14.5, 5.2, 14.0));
            scene.render();
            await waitFrames(2);
          }
        } finally {
          scene._isPrewarming = false;
          scene._secondFloorInterior.setEnabled(false);
          scene._secondFloor?.setEnabled(true);
          scene._groundFloor?.setEnabled(true);
          player.position.copyFrom(SPAWN_POSITION);
          player.setTarget(SPAWN_TARGET);
          player.applyGravity = prevGravity;
        }
      }
    }

    syncFloorLights(scene, 0);

    setProgress(92, 'Settling Ground Floor environment & textures...');
    // On desktop, pre-warm all floor materials ahead of reveal; on mobile, let Babylon compile
    // visible frustum shaders lazily across render frames to prevent GPU watchdog OOM tab reloads!
    if (!mobileLite) {
      await warmFloorMaterials(scene, [scene._groundFloor], 4000);
    }
    await waitSceneReady(scene, mobileLite ? 1800 : 3500);

    let lastFpsUpdate = 0;
    let lastAudioPoll = 0;
    const fpsVal = document.getElementById('fps-val');
    engine.runRenderLoop(() => {
      if (scene.activeCamera) scene.render();
      const now = performance.now();
      if (settingsManager.get('fpsCounter') && fpsVal && now - lastFpsUpdate > 450) {
        lastFpsUpdate = now;
        fpsVal.textContent = Math.round(engine.getFps());
      }
      if (now - lastAudioPoll > 350) {
        lastAudioPoll = now;
        const modalOpen = Boolean(
          document.getElementById('dialogue-overlay') ||
          document.querySelector('dialog[open]') ||
          document.getElementById('minigame-overlay') ||
          (document.getElementById('opac-modal') && !document.getElementById('opac-modal').classList.contains('hidden')) ||
          (document.getElementById('shelf-modal') && !document.getElementById('shelf-modal').classList.contains('hidden')) ||
          (pauseMenu && !pauseMenu.classList.contains('hidden'))
        );
        libraryMusic.setDucked(modalOpen);
        const secName = String(scene._currentSectionName || '');
        libraryMusic.setEnvironmentMode(/Outdoor|Courtyard/i.test(secName));
      }
    });

    // Give the GPU several live rendered frames + a calm, unhurried load window so slower devices keep up
    await waitFrames(mobileLite ? 4 : 8);
    const elapsed = performance.now() - loadStartMs;
    const minLoadMs = mobileLite ? 1400 : 3200;
    if (elapsed < minLoadMs) {
      await sleep(minLoadMs - elapsed);
    }

    hud?.classList.remove('hidden');
    setProgress(100, 'Welcome to UBLiVE, Ubian!');
    await sleep(mobileLite ? 350 : 700);
    hideLoader();
    openUbliveGazette();
  } catch (err) {
    console.error('Init error:', err);
    if (loaderText) loaderText.textContent = 'Error: ' + (err?.message || err);
  } finally {
    isInitializing = false;
  }
}

async function setupVR(scene, player, quest, manager) {
  try {
    const vrManager = new VRManager(scene);
    scene._vrManager = vrManager;
    await vrManager.init(player, quest, manager, vrButton);
  } catch (err) {
    console.error('[UBLiVE] VR setup error:', err);
    if (vrButton) {
      vrButton.textContent = 'VR Unavailable';
      vrButton.disabled = true;
    }
  }
}

function setupStairLogic(scene, player, triggerUp, triggerDown, libStairs) {
  let cooldown = false;

  scene.onBeforeRenderObservable.add(() => {
    if (cooldown || isPaused || !libStairs || scene._isPrewarming) return;
    const pp = player.position;
    const onSecondFloor = scene._onFloor === 1;

    if (!onSecondFloor) {
      for (const ls of libStairs) {
        if (ls.stairTriggerUp && BABYLON.Vector3.Distance(pp, ls.stairTriggerUp.getAbsolutePosition()) < 1.1) {
          switchFloor(1, ls.upDest, ls.upTarget);
          return;
        }
      }
    } else {
      for (const ls of libStairs) {
        if (ls.stairTriggerDown && BABYLON.Vector3.Distance(pp, ls.stairTriggerDown.getAbsolutePosition()) < 1.1) {
          switchFloor(0, ls.downDest, ls.downTarget);
          return;
        }
      }
      // Far-East 2F "Dulo" Exit Doorway -> returns player cleanly down to the 1st Floor Exit Stairs
      const dulo = scene._sfDuloExit;
      if (dulo?.trigger && BABYLON.Vector3.Distance(pp, dulo.trigger.getAbsolutePosition()) < 1.35) {
        switchFloor(0, dulo.downDest, dulo.downTarget);
        return;
      }
    }
  });

  async function switchFloor(floor, dest, target) {
    cooldown = true;
    const onSecondFloor = floor === 1;
    const prevGravity = player.applyGravity;
    const prevSpeed = player.speed;
    showFloorTransition(onSecondFloor);
    player.applyGravity = false;
    player.speed = 0;

    try {
      await waitFrames(2);

      scene._onFloor = floor;

      const ground = scene._groundFloor;
      const second = scene._secondFloor;

      if (onSecondFloor) {
        ground.setEnabled(false);
        // Lazy-build Second Floor on mobile the first time the visitor walks upstairs!
        if (typeof scene._isSecondFloorBuilt === 'function' && !scene._isSecondFloorBuilt()) {
          await waitFrames(1);
          scene._buildSecondFloorInterior?.();
          scene._bookReturnTask?.spawn2FTableBooks?.(scene._secondFloorInterior);
          optimizeStaticSubtree(scene, scene._secondFloorInterior, { label: '2F', cellSize: 10 });
          scene._spawnSecondFloorNPCs?.();
          scene._syncInteractiveObjects?.();
        }
        second.setEnabled(true);
        scene._secondFloorInterior?.setEnabled(true);
      } else {
        scene._secondFloorInterior?.setEnabled(false);
        second.setEnabled(true);
        ground.setEnabled(true);
      }
      syncFloorLights(scene, floor);

      if (dest) player.position.copyFrom(dest);
      if (target) player.setTarget(target);

      // Notify WebXR manager to teleport VR camera and swap floor meshes
      if (scene._vrManager) {
        scene._vrManager.onFloorChanged(floor, dest, target);
      }

      // Explicitly ensure every material on the target floor is compiled & rendered for several frames
      // before fading out the floor transition veil (skip forceCompilation storm on mobile)
      if (!scene.getEngine()?._mobileLite) {
        await warmFloorMaterials(scene, [onSecondFloor ? second : ground], 4000);
      }
      await waitSceneReady(scene, 2500);
      await waitFrames(6);
      await sleep(550);

      if (dest) player.position.copyFrom(dest);
      if (target) player.setTarget(target);
    } finally {
      player.applyGravity = prevGravity;
      player.speed = prevSpeed;
      hideFloorTransition();
      setTimeout(() => { cooldown = false; }, 1200);
    }
  }
}

function setupLandingPage() {
  loadScreen.style.display = 'none';
  hud?.classList.add('hidden');
  pauseMenu?.classList.add('hidden');
  setLandingView('hero');

  attachFormValidation(visitorCheckinForm);

  // Pre-render cached visitor profile while Firebase SDK initializes cleanly in background
  const cachedLocal = loadLocalVisitorProfile();
  if (cachedLocal?.email) {
    renderAuthState({ uid: cachedLocal.uid, email: cachedLocal.email, isAnonymous: true }, cachedLocal);
  } else {
    renderAuthState(null, null);
  }

  if (isFirebaseEnabled()) {
    initFirebase().then(() => {
      onUserChange(async user => {
        if (!user) {
          const local = loadLocalVisitorProfile();
          renderAuthState(null, local?.email ? local : null);
          return;
        }
        const profile = await loadUserProfile(user.uid);
        renderAuthState(user, profile || loadLocalVisitorProfile());
      });
    });
  }

  startExperienceButton?.addEventListener('click', () => {
    if (hasCheckedInVisitor()) {
      proceedToEnvironment();
      return;
    }
    pendingStartAfterAuth = true;
    openSignupGate('');
  });

  aboutStartButton?.addEventListener('click', () => {
    if (hasCheckedInVisitor()) {
      proceedToEnvironment();
      return;
    }
    pendingStartAfterAuth = true;
    openSignupGate('');
  });

  openAboutButton?.addEventListener('click', () => creditsManager.open('about'));
  backToHomeButton?.addEventListener('click', () => setLandingView('hero'));
  closeAuthButton?.addEventListener('click', closeAuthModal);
  gazetteButton?.addEventListener('click', openUbliveGazette);
  questsButton?.addEventListener('click', openQuestsModal);
  closeQuestsButton?.addEventListener('click', closeQuestsModal);
  setupUbliveGazette();
  document.querySelectorAll('.quest-tab').forEach(tab => {
    tab.addEventListener('click', () => _setQuestsTab(tab.getAttribute('data-tab')));
  });
  visitorCheckinForm?.addEventListener('submit', handleVisitorCheckinSubmit);
  quitLandingButton?.addEventListener('click', () => {
    window.close();
  });

  const menuSplash = document.getElementById('menu-splash');
  if (menuSplash) {
    const SPLASH_POOL = [
      'The BEST FUTURE starts today, UBIANS!',
      'Quiet in the Stacks — Silentium!',
      'Check the OPAC terminal for call numbers!',
      'University of Batangas Learning Resource Center!',
      'Dewey Decimal System: 000–999!',
      'Books are portals to discovery!',
      'Consult Chief Librarian Mrs. Javier!',
      'Explore the 2nd Floor Theses & Periodicals!',
      'BSCS Thesis S.Y. 2025-2026 • UB!',
      'WebXR 3D Library Digital Twin!',
    ];
    let splashIdx = 0;
    menuSplash.addEventListener('click', () => {
      splashIdx = (splashIdx + 1) % SPLASH_POOL.length;
      menuSplash.textContent = SPLASH_POOL[splashIdx];
      menuSplash.style.animation = 'none';
      void menuSplash.offsetWidth;
      menuSplash.style.animation = 'mcSplashPulse 0.9s infinite alternate cubic-bezier(0.4, 0, 0.6, 1)';
    });
  }
}

async function handleVisitorCheckinSubmit(event) {
  event.preventDefault();
  if (authModalMessage) authModalMessage.textContent = '';

  const displayName = (accountDisplayNameInput?.value || '').trim();
  const email = (accountEmailInput?.value || '').trim();
  const role = accountRoleSelect?.value || 'student';

  if (accountEmailInput) {
    accountEmailInput.setCustomValidity(
      email && !isValidEmailAddress(email)
        ? 'Enter an email address in the format you@example.com.'
        : ''
    );
  }

  if (visitorCheckinForm && !visitorCheckinForm.reportValidity()) {
    visitorCheckinForm.querySelector(':invalid')?.focus?.();
    return;
  }

  if (accountContinueButton) {
    accountContinueButton.disabled = true;
    accountContinueButton.textContent = 'Checking in…';
  }

  try {
    const { user, profile } = await checkInVisitor({ displayName, email, role });
    renderAuthState(user, profile);
    if (authModalMessage) authModalMessage.textContent = 'Check-in recorded! Entering UBLiVE…';
    if (pendingStartAfterAuth) {
      pendingStartAfterAuth = false;
      proceedToEnvironment();
    } else {
      closeAuthModal();
    }
  } catch (error) {
    if (authModalMessage) authModalMessage.textContent = error?.message || 'Check-in failed. Please try again.';
  } finally {
    if (accountContinueButton) {
      accountContinueButton.disabled = false;
      accountContinueButton.textContent = 'Check In & Enter Virtual Library';
    }
  }
}

let lastGazetteCloseTime = 0;

function openUbliveGazette() {
  if (!gazetteDialog || gazetteDialog.open) return;
  try {
    currentPlayer?.cameraDirection?.set?.(0, 0, 0);
    currentPlayer?.cameraRotation?.set?.(0, 0, 0);
    const scrollBody = gazetteDialog.querySelector('.gazette-scroll-body');
    if (scrollBody) scrollBody.scrollTop = 0;
    if (typeof gazetteDialog.showModal === 'function') {
      gazetteDialog.showModal();
    } else {
      gazetteDialog.setAttribute('open', '');
    }
    if (scrollBody) {
      scrollBody.scrollTop = 0;
      requestAnimationFrame(() => {
        scrollBody.scrollTop = 0;
      });
    }
  } catch (err) {
    console.warn('[UBLiVE Gazette] Could not open dialog:', err);
  }
}

function closeUbliveGazette() {
  if (!gazetteDialog || !gazetteDialog.open) return;
  if (typeof gazetteDialog.close === 'function') {
    gazetteDialog.close();
  } else {
    gazetteDialog.removeAttribute('open');
  }
}

function setupUbliveGazette() {
  if (!gazetteDialog || setupUbliveGazette.initialized) return;
  setupUbliveGazette.initialized = true;

  gazetteDialog.addEventListener('close', () => {
    lastGazetteCloseTime = performance.now();
    // Reset returnValue on close so Esc / light-dismiss never leaks stale button values
    gazetteDialog.returnValue = '';
    currentScene?._tutorialSystem?.startAfterGazette?.();
  });

  // Fallback for browsers without native <dialog closedby="any"> support (e.g., Safari)
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    gazetteDialog.addEventListener('click', (event) => {
      if (event.target !== gazetteDialog) return;
      const rect = gazetteDialog.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (isDialogContent) return;
      gazetteDialog.close();
    });
  }

  gazetteDialog.querySelectorAll('[data-gazette-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-gazette-action');
      closeUbliveGazette();
      if (action === 'open-quests') {
        openQuestsModal();
      } else if (action === 'open-map') {
        currentMinimap?.openFullMap?.();
      } else if (action === 'start-exploring') {
        currentScene?._tutorialSystem?.startTutorial?.();
      }
    });
  });
}

function setupPauseMenu() {
  if (setupPauseMenu.initialized) return;
  setupPauseMenu.initialized = true;

  window.addEventListener('keydown', event => {
    if (event.code !== 'Escape') return;

    // 0. If native Exhibit Reader, UBLiVE Gazette, or GTA Map <dialog> is open (or just dismissed by this Escape press), let <dialog> handle it without opening Pause Menu
    const exhibitDialog = document.getElementById('exhibit-dialog');
    const exhibitReader = currentScene?._exhibitReader;
    const minimapSys = currentScene?._minimap;
    if (
      exhibitDialog?.open ||
      (exhibitReader && performance.now() - exhibitReader.lastCloseTime < 250) ||
      gazetteDialog?.open ||
      (performance.now() - lastGazetteCloseTime < 250) ||
      minimapSys?.isFullMapOpen?.() ||
      (minimapSys && performance.now() - minimapSys.lastCloseTime < 250)
    ) {
      return;
    }

    // 1. If Credits modal is open, close it first
    const creditsModal = document.getElementById('credits-modal');
    if (creditsModal && !creditsModal.classList.contains('hidden')) {
      event.preventDefault();
      creditsManager.close();
      return;
    }

    // 2. If Settings modal is open, close it
    const settingsModal = document.getElementById('settings-modal');
    if (settingsModal && !settingsModal.classList.contains('hidden')) {
      event.preventDefault();
      settingsModal.classList.add('hidden');
      return;
    }

    // 3. If Quests modal is open, close it
    const questsModal = document.getElementById('quests-modal');
    if (questsModal && !questsModal.classList.contains('hidden')) {
      event.preventDefault();
      questsModal.classList.add('hidden');
      return;
    }

    // 4. If on landing page, ignore
    if (!landingPage?.classList.contains('hidden')) return;

    event.preventDefault();
    if (isPaused) {
      resumeGame(currentPlayer);
    } else {
      pauseGame(currentPlayer);
    }
  });

  pauseContinueButton?.addEventListener('click', () => resumeGame(currentPlayer));
  pauseRespawnButton?.addEventListener('click', () => {
    respawnPlayer(currentPlayer, currentScene);
    resumeGame(currentPlayer);
  });
  document.getElementById('pause-settings-btn')?.addEventListener('click', () => {
    syncSettingsUI();
    document.getElementById('settings-modal')?.classList.remove('hidden');
  });
  document.getElementById('pause-credits-btn')?.addEventListener('click', () => {
    creditsManager.open();
  });
  pauseMainMenuButton?.addEventListener('click', () => returnToMainMenu(currentEngine, currentScene));
}

function pauseGame(player) {
  if (!player) return;
  isPaused = true;
  player.detachControl(canvas);
  player.cameraDirection.set(0, 0, 0);
  player.cameraRotation.set(0, 0, 0);
  pauseMenu?.classList.remove('hidden');
  document.exitPointerLock?.();
}

function resumeGame(player) {
  if (!player) return;
  isPaused = false;
  pauseMenu?.classList.add('hidden');
  player.attachControl(canvas, true);
}

function respawnPlayer(player, scene) {
  if (!player || !scene) return;
  scene._onFloor = 0;
  scene._groundFloor?.setEnabled(true);
  scene._secondFloor?.setEnabled(true);
  scene._secondFloorInterior?.setEnabled(false);
  syncFloorLights(scene, 0);
  player.position.copyFrom(SPAWN_POSITION);
  player.setTarget(SPAWN_TARGET);
}

function returnToMainMenu(engine, scene) {
  if (!engine || !scene) return;
  isPaused = false;
  libraryMusic.stop(false);
  pauseMenu?.classList.add('hidden');
  hud?.classList.add('hidden');
  document.exitPointerLock?.();
  scene.dispose();
  engine.stopRenderLoop();
  engine.dispose();
  currentEngine = null;
  currentScene = null;
  currentPlayer = null;
  landingPage?.classList.remove('hidden');
  landscapeGuard?.sync?.();
  setLandingView('hero');
}

// --- Quest & Mini-Game Integration ---
function startQuestWithMiniGame(questId) {
  if (!currentPlayer || !currentPlayer.questSystem) return;
  const questSystem = currentPlayer.questSystem;
  const quest = questSystem.getQuestById(questId);
  if (!quest) return;

  // Determine if quest type requires a mini-game
  const miniGameTypes = [
    'quiz', 'true_false', 'sequence_order', 'multiple_select', 'navigation', 'final_boss'
  ];
  if (miniGameTypes.includes(quest.type)) {
    // Build a mini-game config from quest data
    const gameConfig = buildMiniGameConfigFromQuest(quest);
    const miniGame = new MiniGame(quest, getCurrentUser()?.uid || null);
    miniGame.start(gameConfig, (result) => {
      if (result.passed) {
        questSystem.completeCurrentQuest(quest.xpReward);
      } else {
        // Optionally show retry or feedback
        import('./ui.js?v=12.67').then(({ showFeedback }) => {
          showFeedback('Try again to complete the quest!', 'warning', 3000);
        });
      }
    });
  } else {
    // For non-mini-game quests, just mark as complete
    questSystem.completeCurrentQuest(quest.xpReward);
  }
}

// Helper: Build a mini-game config from quest data
function buildMiniGameConfigFromQuest(quest) {
  switch (quest.type) {
    case 'quiz':
      return {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: 'quiz',
        passingScore: 1,
        questions: [
          {
            id: quest.id + '_q1',
            prompt: quest.question,
            choices: quest.choices || [quest.correctAnswer],
            answerIndex: quest.choices ? quest.choices.indexOf(quest.correctAnswer) : 0
          }
        ]
      };
    case 'true_false':
      return {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: 'true_false',
        questions: [
          {
            id: quest.id + '_q1',
            prompt: quest.question,
            correctAnswer: quest.correctAnswer
          }
        ]
      };
    case 'sequence_order':
      return {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: 'sequence_order',
        steps: quest.correctSteps
      };
    case 'multiple_select':
      return {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: 'multiple_select',
        choices: quest.choices,
        correctAnswers: quest.correctAnswers,
        passingScore: quest.correctAnswers.length
      };
    case 'navigation':
      return {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: 'navigation',
        targetArea: quest.correctArea,
        targetSectionId: quest.correctArea
      };
    case 'final_boss':
      return {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        type: 'final_boss_quiz',
        questionCount: quest.questionCount || 10,
        passingScore: quest.passingScore || 8,
        questionPool: buildFinalBossQuestionPool()
      };
    default:
      return null;
  }
}

// Helper: Build a pool of questions for the final boss (from all previous quests)
function buildFinalBossQuestionPool() {
  if (!currentPlayer || !currentPlayer.questSystem) return [];
  const allQuests = currentPlayer.questSystem.getAllQuests();
  const pool = [];
  allQuests.forEach(q => {
    if (q.question && q.correctAnswer) {
      pool.push({
        id: q.id + '_q1',
        prompt: q.question,
        choices: q.choices || [q.correctAnswer],
        answerIndex: q.choices ? q.choices.indexOf(q.correctAnswer) : 0
      });
    }
  });
  return pool;
}

// --- Hook up quest start to UI (example: start active quest on button click) ---
window.startQuestWithMiniGame = startQuestWithMiniGame;
// You can now call startQuestWithMiniGame(questId) from your UI or quest modal.

function setupSettingsUI() {
  const landingSettingsBtn = document.getElementById('landing-settings-btn');
  const hudSettingsBtn     = document.getElementById('hud-settings-btn');
  const settingsModal      = document.getElementById('settings-modal');
  const closeSettingsBtn   = document.getElementById('close-settings-btn');
  const settingsSaveBtn    = document.getElementById('settings-save-btn');
  const settingsResetBtn   = document.getElementById('settings-reset-btn');

  const openSettings = () => {
    syncSettingsUI();
    settingsModal?.classList.remove('hidden');
  };

  const closeSettings = () => {
    settingsModal?.classList.add('hidden');
  };

  landingSettingsBtn?.addEventListener('click', openSettings);
  hudSettingsBtn?.addEventListener('click', () => {
    if (currentPlayer) pauseGame(currentPlayer);
    openSettings();
  });

  closeSettingsBtn?.addEventListener('click', closeSettings);
  settingsSaveBtn?.addEventListener('click', closeSettings);
  document.getElementById('settings-credits-btn')?.addEventListener('click', () => {
    closeSettings();
    creditsManager.open();
  });
  document.getElementById('landing-credits-btn')?.addEventListener('click', () => {
    creditsManager.open();
  });

  settingsResetBtn?.addEventListener('click', () => {
    settingsManager.resetToDefaults();
    syncSettingsUI();
    settingsManager.applyAll(currentEngine, currentScene, currentPlayer);
  });

  // Tab navigation
  document.querySelectorAll('.settings-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      document.querySelectorAll('.settings-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.settings-tab-panel').forEach(p => {
        p.classList.toggle('hidden', p.id !== `settings-tab-${targetTab}`);
      });
    });
  });

  // ── Audio Inputs ──
  const masterSlider = document.getElementById('setting-master-volume');
  const masterVal    = document.getElementById('setting-master-val');
  const bgmSlider    = document.getElementById('setting-bgm-volume');
  const bgmVal       = document.getElementById('setting-bgm-val');
  const sfxSlider    = document.getElementById('setting-sfx-volume');
  const sfxVal       = document.getElementById('setting-sfx-val');
  const muteToggle   = document.getElementById('setting-mute-toggle');
  const trackSelect  = document.getElementById('setting-bgm-track');

  window._onUbAudioConfigChange = () => libraryMusic.syncVolume();

  masterSlider?.addEventListener('input', e => {
    const val = parseInt(e.target.value, 10);
    if (masterVal) masterVal.textContent = `${val}%`;
    settingsManager.set('masterVolume', val);
    settingsManager.applyToAudio();
  });

  bgmSlider?.addEventListener('input', e => {
    const val = parseInt(e.target.value, 10);
    if (bgmVal) bgmVal.textContent = `${val}%`;
    settingsManager.set('bgmVolume', val);
    settingsManager.applyToAudio();
  });

  sfxSlider?.addEventListener('input', e => {
    const val = parseInt(e.target.value, 10);
    if (sfxVal) sfxVal.textContent = `${val}%`;
    settingsManager.set('sfxVolume', val);
    settingsManager.applyToAudio();
  });

  muteToggle?.addEventListener('change', e => {
    settingsManager.set('muted', e.target.checked);
    settingsManager.applyToAudio();
  });

  trackSelect?.addEventListener('change', e => {
    const chosen = libraryMusic.selectTrack(e.target.value);
    if (!libraryMusic.getState().isPlaying) libraryMusic.start(true);
    import('./ui.js?v=12.67').then(({ showFeedback }) => {
      showFeedback(`🎵 Now playing: ${chosen.title} — ${chosen.subtitle}`, 'info', 2600);
    }).catch(() => {});
  });

  // ── Interactive HUD Background Music Controls & Hotkeys (M = Play/Pause, N = Next Track) ──
  const musicToggleBtn = document.getElementById('hud-music-toggle');
  const musicNextBtn   = document.getElementById('hud-music-next');
  const musicTrackLbl  = document.getElementById('hud-music-track-name');

  const syncMusicHudUI = (st) => {
    const playing = Boolean(st?.isPlaying) && !settingsManager.get('muted');
    if (musicToggleBtn) {
      musicToggleBtn.setAttribute('aria-pressed', String(playing));
    }
    if (musicTrackLbl && st?.trackTitle) {
      musicTrackLbl.textContent = st.trackTitle;
    }
    if (trackSelect && st?.trackId) {
      trackSelect.value = st.trackId;
    }
  };

  libraryMusic.onChange(syncMusicHudUI);
  settingsManager.onChange(() => syncMusicHudUI(libraryMusic.getState()));
  syncMusicHudUI(libraryMusic.getState());

  musicToggleBtn?.addEventListener('click', () => {
    if (settingsManager.get('muted')) {
      settingsManager.set('muted', false);
      settingsManager.applyToAudio();
      syncSettingsUI();
      libraryMusic.start(true);
      return;
    }
    const nowPlaying = libraryMusic.toggle();
    import('./ui.js?v=12.67').then(({ showFeedback }) => {
      const tr = libraryMusic.getCurrentTrack();
      showFeedback(nowPlaying ? `🎵 Playing: ${tr.title}` : '🔇 Library background music paused', 'info', 2200);
    }).catch(() => {});
  });

  musicNextBtn?.addEventListener('click', () => {
    if (settingsManager.get('muted')) {
      settingsManager.set('muted', false);
      settingsManager.applyToAudio();
      syncSettingsUI();
    }
    const next = libraryMusic.nextTrack();
    import('./ui.js?v=12.67').then(({ showFeedback }) => {
      showFeedback(`🎵 Track: ${next.title} — ${next.subtitle}`, 'info', 2600);
    }).catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const tag = (e.target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
    if (landingPage && !landingPage.classList.contains('hidden')) return;
    if (e.code === 'KeyM') {
      if (currentMinimap?.isFullMapOpen?.()) {
        currentMinimap.closeFullMap();
      } else if (!isAnyModalOpen()) {
        currentMinimap?.openFullMap?.();
      }
    } else if (e.code === 'KeyN') {
      musicNextBtn?.click();
    }
  });

  // ── Graphics Inputs ──
  const renderScaleSelect = document.getElementById('setting-render-scale');
  const fovSlider         = document.getElementById('setting-fov');
  const fovVal            = document.getElementById('setting-fov-val');
  const shadowsToggle     = document.getElementById('setting-shadows');
  const aaToggle          = document.getElementById('setting-antialiasing');
  const fpsToggle         = document.getElementById('setting-fps-toggle');

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset');
      settingsManager.applyPreset(preset);
      syncSettingsUI();
      settingsManager.applyAll(currentEngine, currentScene, currentPlayer);
    });
  });

  renderScaleSelect?.addEventListener('change', e => {
    const val = parseFloat(e.target.value);
    settingsManager.set('renderScale', val);
    settingsManager.applyToEngine(currentEngine);
  });

  fovSlider?.addEventListener('input', e => {
    const val = parseInt(e.target.value, 10);
    if (fovVal) fovVal.textContent = `${val}°`;
    settingsManager.set('fov', val);
    settingsManager.applyToCamera(currentPlayer);
  });

  shadowsToggle?.addEventListener('change', e => {
    settingsManager.set('shadows', e.target.checked);
    settingsManager.applyToScene(currentScene);
  });

  aaToggle?.addEventListener('change', e => {
    settingsManager.set('antialiasing', e.target.checked);
    settingsManager.applyToEngine(currentEngine);
  });

  fpsToggle?.addEventListener('change', e => {
    settingsManager.set('fpsCounter', e.target.checked);
    settingsManager.applyToHUD();
  });

  // ── Controls Inputs ──
  const sensitivitySlider = document.getElementById('setting-sensitivity');
  const sensitivityVal    = document.getElementById('setting-sensitivity-val');
  const invertYToggle     = document.getElementById('setting-invert-y');
  const walkSpeedSlider   = document.getElementById('setting-walk-speed');
  const walkSpeedVal      = document.getElementById('setting-walk-speed-val');
  const minimapToggle     = document.getElementById('setting-minimap-toggle');
  const controlsHintToggle = document.getElementById('setting-controls-hint-toggle');
  const touchJoystickToggle = document.getElementById('setting-touch-joystick-toggle');

  sensitivitySlider?.addEventListener('input', e => {
    const val = parseInt(e.target.value, 10);
    if (sensitivityVal) sensitivityVal.textContent = `${val}`;
    settingsManager.set('lookSensitivity', val);
    settingsManager.applyToCamera(currentPlayer);
  });

  invertYToggle?.addEventListener('change', e => {
    settingsManager.set('invertY', e.target.checked);
    settingsManager.applyToCamera(currentPlayer);
  });

  walkSpeedSlider?.addEventListener('input', e => {
    const val = parseFloat(e.target.value);
    if (walkSpeedVal) walkSpeedVal.textContent = val.toFixed(2);
    settingsManager.set('walkSpeed', val);
    settingsManager.applyToCamera(currentPlayer);
  });

  minimapToggle?.addEventListener('change', e => {
    settingsManager.set('showMinimap', e.target.checked);
    settingsManager.applyToHUD();
  });

  controlsHintToggle?.addEventListener('change', e => {
    settingsManager.set('showControlsHint', e.target.checked);
    settingsManager.applyToHUD();
  });

  touchJoystickToggle?.addEventListener('change', e => {
    settingsManager.set('touchJoystick', e.target.checked);
    currentScene?._mobileControls?.refreshVisibility?.();
    settingsManager.applyToHUD();
  });
}

function syncSettingsUI() {
  const s = settingsManager.getAll();

  // Audio
  const masterSlider = document.getElementById('setting-master-volume');
  const masterVal    = document.getElementById('setting-master-val');
  const bgmSlider    = document.getElementById('setting-bgm-volume');
  const bgmVal       = document.getElementById('setting-bgm-val');
  const sfxSlider    = document.getElementById('setting-sfx-volume');
  const sfxVal       = document.getElementById('setting-sfx-val');
  const muteToggle   = document.getElementById('setting-mute-toggle');

  if (masterSlider) masterSlider.value = s.masterVolume;
  if (masterVal)    masterVal.textContent = `${s.masterVolume}%`;
  if (bgmSlider)    bgmSlider.value = s.bgmVolume;
  if (bgmVal)       bgmVal.textContent = `${s.bgmVolume}%`;
  if (sfxSlider)    sfxSlider.value = s.sfxVolume;
  if (sfxVal)       sfxVal.textContent = `${s.sfxVolume}%`;
  if (muteToggle)   muteToggle.checked = s.muted;
  const trackSelect = document.getElementById('setting-bgm-track');
  if (trackSelect)  trackSelect.value = libraryMusic.getCurrentTrack().id;

  // Graphics
  const renderScaleSelect = document.getElementById('setting-render-scale');
  const fovSlider         = document.getElementById('setting-fov');
  const fovVal            = document.getElementById('setting-fov-val');
  const shadowsToggle     = document.getElementById('setting-shadows');
  const aaToggle          = document.getElementById('setting-antialiasing');
  const fpsToggle         = document.getElementById('setting-fps-toggle');

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-preset') === s.qualityPreset);
  });

  if (renderScaleSelect) renderScaleSelect.value = String(s.renderScale);
  if (fovSlider)         fovSlider.value = s.fov;
  if (fovVal)            fovVal.textContent = `${s.fov}°`;
  if (shadowsToggle)     shadowsToggle.checked = s.shadows;
  if (aaToggle)          aaToggle.checked = s.antialiasing;
  if (fpsToggle)         fpsToggle.checked = s.fpsCounter;

  // Controls
  const sensitivitySlider = document.getElementById('setting-sensitivity');
  const sensitivityVal    = document.getElementById('setting-sensitivity-val');
  const invertYToggle     = document.getElementById('setting-invert-y');
  const walkSpeedSlider   = document.getElementById('setting-walk-speed');
  const walkSpeedVal      = document.getElementById('setting-walk-speed-val');
  const minimapToggle     = document.getElementById('setting-minimap-toggle');
  const controlsHintToggle = document.getElementById('setting-controls-hint-toggle');
  const touchJoystickToggle = document.getElementById('setting-touch-joystick-toggle');

  if (sensitivitySlider) sensitivitySlider.value = s.lookSensitivity;
  if (sensitivityVal)    sensitivityVal.textContent = `${s.lookSensitivity}`;
  if (invertYToggle)     invertYToggle.checked = s.invertY;
  if (walkSpeedSlider)   walkSpeedSlider.value = s.walkSpeed;
  if (walkSpeedVal)      walkSpeedVal.textContent = Number(s.walkSpeed).toFixed(2);
  if (minimapToggle)     minimapToggle.checked = s.showMinimap;
  if (controlsHintToggle) controlsHintToggle.checked = s.showControlsHint;
  if (touchJoystickToggle) touchJoystickToggle.checked = isTouchJoystickEnabled(s.touchJoystick);
}

setupLandingPage();
setupSettingsUI();
landscapeGuard = setupLandscapeEnforcement({
  getEngine: () => currentEngine,
  onLandscapeReady: () => {
    if (pendingInitOnLandscape && !isInitializing && !currentEngine) {
      pendingInitOnLandscape = false;
      init();
    }
  },
});

document.getElementById('quest-toggle')?.addEventListener('click', () => {
  document.getElementById('quest-panel')?.classList.toggle('collapsed');
});

document.addEventListener('keydown', (e) => {
  if (e.code === 'Tab') {
    e.preventDefault();
    document.getElementById('quest-panel')?.classList.toggle('collapsed');
  }
  if (e.code === 'KeyQ' && landingPage?.classList.contains('hidden')) {
    const modal = document.getElementById('quests-modal');
    if (!modal) return;
    if (modal.classList.contains('hidden')) {
      openQuestsModal();
    } else {
      closeQuestsModal();
    }
  }
});

document.addEventListener('click', (e) => {
  const panel = document.getElementById('quest-panel');
  if (panel && !panel.contains(e.target)) {
    panel.classList.add('collapsed');
  }
});

