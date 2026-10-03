/**
 * main.js — Engine bootstrap, stair logic, and system wiring.
 */

import {
  ensureUserProfile,
  fetchAdminReports,
  getCurrentUser,
  initFirebase,
  isFirebaseEnabled,
  loadUserProfile,
  logSessionStart,
  onUserChange,
  signIn,
  signOut,
  signUp,
} from './firebaseConfig.js';
import { createScene }           from './scene.js?v=11.18';
import { setupPlayerController } from './player/playerController.js?v=11.17';
import { QuestSystem }           from './systems/questSystem.js?v=11.17';
import { InteractionManager }    from './interactionManager.js?v=11.17';
import { Minimap }               from './minimap.js?v=11.17';
import { MiniGame }              from './miniGame.js?v=11.17';
import { initBookDisplay }       from './bookDisplay.js?v=11.17';
import { initLibrarian }         from './npc/librarian.js?v=11.17';
import { initDesk }              from './furniture/desk.js?v=11.17';
import { placeBookshelf }        from './furniture/bookshelf.js?v=11.17';
import { initTable }             from './furniture/table.js?v=11.17';
import { buildLoungeSet, buildCouch } from './furniture/couch.js?v=11.17';
import { initCyberCafeSection }    from './furniture/cyberStation.js?v=11.17';
import { addWorldGridOverlay }   from './debug/worldGridOverlay.js?v=11.17';
import { settingsManager }       from './systems/settingsManager.js?v=11.17';
import { creditsManager }        from './systems/creditsManager.js?v=11.17';
import { VRManager }             from './vr/vrManager.js?v=11.17';
import { OPACSystem }            from './systems/opacSystem.js?v=11.17';
import { buildOPACKiosk }        from './furniture/opacKiosk.js?v=11.17';
import { ShelfBrowser }          from './systems/shelfBrowser.js?v=11.17';
import { CirculationSystem }     from './systems/circulationSystem.js?v=11.17';
import { buildReturnCart }       from './furniture/returnCart.js?v=11.17';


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
const openAuthButton = document.getElementById('open-auth-btn-main');
const authModal = document.getElementById('auth-modal');
const closeAuthButton = document.getElementById('close-auth-btn');
const authLoginTab = document.getElementById('auth-login-tab');
const authSignupTab = document.getElementById('auth-signup-tab');
const authLoginForm = document.getElementById('auth-login-form');
const authSignupForm = document.getElementById('auth-signup-form');
const authModalMessage = document.getElementById('auth-modal-message');
const accountDisplayNameInput = document.getElementById('account-display-name');
const accountRoleSelect = document.getElementById('account-role-select');
const accountContinueButton = document.getElementById('account-continue-btn');
const authStatusPill = document.getElementById('auth-status-pill');
const authHelperText = document.getElementById('auth-helper-text');
const openReportsButton = document.getElementById('open-reports-btn');
const reportsModal = document.getElementById('reports-modal');
const closeReportsButton = document.getElementById('close-reports-btn');
const reportsSummaryGrid = document.getElementById('reports-summary-grid');
const reportsUsersList = document.getElementById('reports-users-list');
const quitLandingButton = document.getElementById('quit-landing-btn');

const SPAWN_POSITION = new BABYLON.Vector3(-26.0, 1.7, 16.03);
const SPAWN_TARGET = new BABYLON.Vector3(-17.33, 2.3, 16.03);

let currentEngine = null;
let currentScene = null;
let currentPlayer = null;
let currentUserProfile = null;
let isPaused = false;
let pendingStartAfterAuth = false;

function endSession() {
  // DB1 "session end": clear locally stored current user.
  try {
    clearDummyCurrent();
  } catch (_) {}

  // If a backend auth provider exists in the future, end it too.
  try {
    signOut?.();
  } catch (_) {}

  // Stop render loop / free resources if the VR engine was started.
  try {
    currentScene?.dispose?.();
    currentEngine?.stopRenderLoop?.();
    currentEngine?.dispose?.();
  } catch (_) {}
}

// End session when the tab/window is closed or navigated away.
window.addEventListener('pagehide', endSession);
window.addEventListener('beforeunload', endSession);

const DUMMY_ACCOUNTS_KEY = 'ublive_dummy_accounts_v1';
const DUMMY_CURRENT_KEY = 'ublive_dummy_current_v1';

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function loadDummyAccounts() {
  return safeJsonParse(localStorage.getItem(DUMMY_ACCOUNTS_KEY), []);
}

function saveDummyAccounts(accounts) {
  try {
    localStorage.setItem(DUMMY_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (_) {}
}

function loadDummyCurrent() {
  return safeJsonParse(localStorage.getItem(DUMMY_CURRENT_KEY), null);
}

function saveDummyCurrent(profile) {
  try {
    localStorage.setItem(DUMMY_CURRENT_KEY, JSON.stringify(profile));
  } catch (_) {}
}

function clearDummyCurrent() {
  try {
    localStorage.removeItem(DUMMY_CURRENT_KEY);
  } catch (_) {}
}

function getDummyUserAndProfile() {
  const profile = loadDummyCurrent();
  if (!profile) return { user: null, profile: null };
  const user = { uid: profile.uid, email: profile.email, isAnonymous: false };
  return { user, profile };
}

function hasAuthenticatedAccount() {
  // Flow requirement: Login/Signup must happen before entering VR.
  // In demo mode, DB1 = localStorage dummy accounts; in production, DB1 = Firebase Auth.
  if (!isFirebaseEnabled()) {
    const dummy = getDummyUserAndProfile();
    return Boolean(dummy.user && dummy.profile);
  }
  const user = getCurrentUser();
  return Boolean(user && !user.isAnonymous && currentUserProfile);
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

function openAuthModal(message = 'Use Firebase Authentication to log in and save user progress.') {
  authModalMessage.textContent = message;
  authModal?.classList.remove('hidden');
}

function closeAuthModal() {
  authModal?.classList.add('hidden');
}

function setAuthMode(mode) {
  authLoginTab?.classList.toggle('auth-tab-active', mode === 'login');
  authSignupTab?.classList.toggle('auth-tab-active', mode === 'signup');
  authLoginForm?.classList.toggle('hidden', mode !== 'login');
  authSignupForm?.classList.toggle('hidden', mode !== 'signup');
}

function openSignupGate(message) {
  openAuthModal(message);
  if (authModalMessage) authModalMessage.textContent = '';
  // Simplified gate: Display Name + Role only.
  authLoginTab?.classList.add('hidden');
  authSignupTab?.classList.add('hidden');
  authLoginForm?.classList.add('hidden');
  authSignupForm?.classList.add('hidden');
  setTimeout(() => {
    accountDisplayNameInput?.focus?.();
  }, 0);
}

function openReportsModal() {
  reportsModal?.classList.remove('hidden');
}

function closeReportsModal() {
  reportsModal?.classList.add('hidden');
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
      <div class="minigame-card-meta">+${g.baseXP} XP on pass</div>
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
        import('./ui.js').then(({ showFeedback }) => {
          if (result.forced) return;
          if (result.passed) {
            showFeedback(`✅ ${game.title} — passed! +${game.baseXP} XP`, 'success', 4000);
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
            <div class="quest-item-xp">+${quest.xpReward || 0} XP</div>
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
          import('./ui.js').then(({ displayActiveQuest }) => {
            const quest = questSystem.getQuestById(questId);
            displayActiveQuest(quest);
          });
        }
      });
    });
  }
}

function proceedToEnvironment() {
  landingPage?.classList.add('hidden');
  closeAuthModal();
  closeReportsModal();
  init();
}

function renderAuthState(user, profile) {
  currentUserProfile = profile ?? null;

  if (user && !user.isAnonymous && profile) {
    authStatusPill.textContent = `${profile.displayName || user.email || 'User'} • ${profile.role}`;
    authHelperText.textContent = 'Your account is active. Progress and analytics can now be saved.';
    openReportsButton?.classList.toggle('hidden', profile.role !== 'admin');
    return;
  }

  if (!isFirebaseEnabled()) {
    const dummy = getDummyUserAndProfile();
    if (dummy.user && dummy.profile) {
      authStatusPill.textContent = `${dummy.profile.displayName || dummy.profile.email || 'User'} • ${dummy.profile.role}`;
      authHelperText.textContent = 'Demo account active (stored locally). Add Firebase later to enable real authentication and cloud reports.';
      openReportsButton?.classList.add('hidden');
      return;
    }

    authStatusPill.textContent = 'Login required';
    authHelperText.textContent =
      'Demo mode: create an account (stored locally) or log in first before starting the experience.';
    openReportsButton?.classList.add('hidden');
    return;
  }

  authStatusPill.textContent = 'Login required';
  authHelperText.textContent = 'Create an account or log in first before starting the experience.';
  openReportsButton?.classList.add('hidden');
}

async function refreshAuthState() {
  const user = getCurrentUser();
  if (!user || user.isAnonymous) {
    renderAuthState(null, null);
    return;
  }

  const profile = await loadUserProfile(user.uid);
  renderAuthState(user, profile);
}

async function init() {
  try {
    showLoader();

    if (isFirebaseEnabled()) {
      try {
        initFirebase();
        const user = getCurrentUser();
        if (user && !user.isAnonymous) {
          await ensureUserProfile(user, currentUserProfile?.role || 'student', currentUserProfile?.displayName || '');
          await logSessionStart(user.uid);
          await refreshAuthState();
        }
      } catch (firebaseError) {
        console.warn('Firebase bootstrap failed:', firebaseError);
      }
    }

    setProgress(15, 'Starting UB 3D graphics engine...');
    const engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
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
      await createScene(engine, canvas);
    currentScene = scene;

    setProgress(62, 'Spawning Ubian explorer controller...');
    const player = setupPlayerController(scene, canvas);
    currentPlayer = player;

    // Initialize unified quest system
    const quest = new QuestSystem();
    currentPlayer.questSystem = quest;

    setProgress(76, 'Initializing UB OPAC catalog & circulation systems...');
    const opacSystem = new OPACSystem(scene, player, quest);
    const circulationSystem = new CirculationSystem(scene, player, quest);
    const shelfBrowser = new ShelfBrowser(scene, player, quest, circulationSystem);
    scene._opacSystem = opacSystem;
    scene._circulationSystem = circulationSystem;
    scene._shelfBrowser = shelfBrowser;

    const manager = new InteractionManager(scene, player, quest);
    manager.setOPACSystem(opacSystem);
    manager.setCirculationSystem(circulationSystem);
    manager.setShelfBrowser(shelfBrowser);
    manager.registerSections(sections);

    // Load librarian NPCs (non-blocking; registers once ready)
    initLibrarian(scene, scene._groundFloor).then(npcs => {
      if (npcs.length) manager.registerNPCs(npcs);
    });

    // Place Grand Chief Circulation Counter (high-fidelity custom model)
    initDesk(scene, scene._groundFloor, new BABYLON.Vector3(-10, 0, 21), Math.PI * 0.5);

    // Place OPAC Pedestal Kiosks in Lobby Entrance (against the wood-sill partition wall) and Stacks Entrance
    buildOPACKiosk(scene, scene._groundFloor, new BABYLON.Vector3(-15.27, 0, 13.55), Math.PI, 'opac_kiosk_lobby');
    buildOPACKiosk(scene, scene._groundFloor, new BABYLON.Vector3(0.5, 0, 8.0), Math.PI * 0.5, 'opac_kiosk_stacks');

    // Place Wheeled Book Return Cart (Demco Style with book stacks)
    buildReturnCart(scene, scene._groundFloor, new BABYLON.Vector3(-4.5, 0, 14.5), 0, 'book_return_cart');

    // Bookshelf array matching the official UB blueprint (groundfloor.png):
    // 1. East Wing / Graduate Collection Stacks (X: 13.5 vs 15.2, Z: 5.5, 8.2, 10.8)
    const zEast = [5.5, 8.2, 10.8];
    const shelfIdsEast = ['shelf_3_4', 'shelf_3_8', 'shelf_3_12'];
    zEast.forEach((z, i) => {
      placeBookshelf(scene, scene._groundFloor, 13.5, 0, z, `bs_3_${i}_a`,  Math.PI / 2, shelfIdsEast[i]);
      placeBookshelf(scene, scene._groundFloor, 15.2, 0, z, `bs_3_${i}_b`, -Math.PI / 2, shelfIdsEast[i]);
    });

    // 2. North General References & Periodicals Stacks (X: 2.5..4.5 and 5.5..7.5, Z: 21.0, 23.8, 26.6)
    const zNorth = [21.0, 23.8, 26.6];
    const shelfIdsNorth1 = ['shelf_1_4', 'shelf_1_8', 'shelf_1_12'];
    const shelfIdsNorth2 = ['shelf_2_4', 'shelf_2_8', 'shelf_2_12'];
    zNorth.forEach((z, i) => {
      placeBookshelf(scene, scene._groundFloor, 2.5, 0, z, `bs_1_${i}_a`,  Math.PI / 2, shelfIdsNorth1[i]);
      placeBookshelf(scene, scene._groundFloor, 4.5, 0, z, `bs_1_${i}_b`, -Math.PI / 2, shelfIdsNorth1[i]);
      placeBookshelf(scene, scene._groundFloor, 5.5, 0, z, `bs_2_${i}_a`,  Math.PI / 2, shelfIdsNorth2[i]);
      placeBookshelf(scene, scene._groundFloor, 7.5, 0, z, `bs_2_${i}_b`, -Math.PI / 2, shelfIdsNorth2[i]);
    });

    // Register all interactive props with the Interaction Manager once loaded
    setTimeout(() => {
      const interactiveObjs = [];
      scene.meshes.forEach(m => {
        if (m.metadata && ['opac_kiosk', 'bookshelf', 'return_cart', 'circulation_desk', 'outdoor_study_area'].includes(m.metadata.type)) {
          interactiveObjs.push({
            type: m.metadata.type,
            mesh: m,
            position: m.metadata.position || m.getAbsolutePosition(),
            ...m.metadata,
          });
        }
      });
      manager.registerInteractiveObjects(interactiveObjs);
    }, 600);


    // Big maroon chair study tables (Fit cleanly inside study hall: X in [-4.5..4.5], Z in [18.8..22.6])
    const tableRows = [18.8, 20.7, 22.6];
    const tableCols = [-4.5, -1.5, 1.5, 4.5];
    tableRows.forEach(z => {
      tableCols.forEach(x => {
        initTable(scene, scene._groundFloor, new BABYLON.Vector3(x, 0, z), 0);
      });
    });

    // Lounge Area: 1 Main Couch in back facing player + 2 Side Couches + Glass Coffee Table (Over 3 meters from adjusted glass pane)
    buildLoungeSet(scene, scene._groundFloor, new BABYLON.Vector3(-8.5, 0, 13.5), Math.PI / 2);

    // Philippine Cyber Nook / Computer Shop (8 Station PCs in South-West Room)
    initCyberCafeSection(scene, scene._groundFloor);

    const minimapCanvas = document.getElementById('minimap-canvas');
    if (minimapCanvas) new Minimap(minimapCanvas, player, [], scene);

    setProgress(88, 'Wiring UB floor navigation & collegiate lighting...');
    setupStairLogic(scene, player, stairTriggerUp, stairTriggerDown, libStairs);
    setupPauseMenu();
    await setupVR(scene, player, quest, manager);

    // Apply all active settings to Engine, Scene, Camera, and HUD
    settingsManager.applyAll(engine, scene, player);

    // Load the open-book GLB for mini-game display (non-blocking)
    initBookDisplay(scene, canvas).catch(e => console.warn('Book display init:', e));

    let lastFpsUpdate = 0;
    const fpsVal = document.getElementById('fps-val');
    engine.runRenderLoop(() => {
      if (scene.activeCamera) scene.render();
      if (settingsManager.get('fpsCounter') && fpsVal) {
        const now = performance.now();
        if (now - lastFpsUpdate > 450) {
          lastFpsUpdate = now;
          fpsVal.textContent = Math.round(engine.getFps());
        }
      }
    });
    hud?.classList.remove('hidden');
    setProgress(100, 'Welcome to UBLiVE, Ubian!');
    setTimeout(hideLoader, 900);
  } catch (err) {
    console.error('Init error:', err);
    if (loaderText) loaderText.textContent = 'Error: ' + (err?.message || err);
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
  const FLOOR_HEIGHT = 4.0;
  let onSecondFloor = false;
  let cooldown      = false;

  scene.onBeforeRenderObservable.add(() => {
    if (cooldown || isPaused) return;
    const pp = player.position;

    if (!onSecondFloor) {
      if (BABYLON.Vector3.Distance(pp, triggerUp.getAbsolutePosition()) < 1.0) {
        switchFloor(1,
          new BABYLON.Vector3(9.5, FLOOR_HEIGHT + 1.7, 22.0),
          new BABYLON.Vector3(9.5, FLOOR_HEIGHT + 1.7, 15.0));
        return;
      }
      if (libStairs) {
        for (const ls of libStairs) {
          if (ls.stairTriggerUp && BABYLON.Vector3.Distance(pp, ls.stairTriggerUp.getAbsolutePosition()) < 1.0) {
            switchFloor(1, ls.upDest, ls.upTarget);
            return;
          }
        }
      }
    } else {
      if (BABYLON.Vector3.Distance(pp, triggerDown.getAbsolutePosition()) < 1.0) {
        switchFloor(0,
          new BABYLON.Vector3(9.5, 1.7, 22.0),
          new BABYLON.Vector3(9.5, 1.7, 15.0));
        return;
      }
      if (libStairs) {
        for (const ls of libStairs) {
          if (BABYLON.Vector3.Distance(pp, ls.stairTriggerDown.getAbsolutePosition()) < 1.0) {
            switchFloor(0, ls.downDest, ls.downTarget);
            return;
          }
        }
      }
    }
  });

  function switchFloor(floor, dest, target) {
    cooldown      = true;
    onSecondFloor = floor === 1;

    const ground = scene._groundFloor;
    const second = scene._secondFloor;

    if (onSecondFloor) {
      ground.setEnabled(false);
      second.setEnabled(true);
    } else {
      second.setEnabled(false);
      ground.setEnabled(true);
    }

    if (dest) player.position.copyFrom(dest);
    if (target) player.setTarget(target);

    // Notify WebXR manager to teleport VR camera and swap floor meshes
    if (scene._vrManager) {
      scene._vrManager.onFloorChanged(floor, dest, target);
    }

    setTimeout(() => { cooldown = false; }, 1200);
  }
}

function setupLandingPage() {
  loadScreen.style.display = 'none';
  hud?.classList.add('hidden');
  pauseMenu?.classList.add('hidden');
  setLandingView('hero');
  setAuthMode('login');

  if (isFirebaseEnabled()) {
    initFirebase();
    onUserChange(async user => {
      if (!user || user.isAnonymous) {
        renderAuthState(null, null);
        return;
      }
      const profile = await loadUserProfile(user.uid);
      renderAuthState(user, profile);
    });
  } else {
    const dummy = getDummyUserAndProfile();
    renderAuthState(dummy.user, dummy.profile);
  }

  startExperienceButton?.addEventListener('click', async () => {
    if (hasAuthenticatedAccount()) {
      proceedToEnvironment();
      return;
    }

    pendingStartAfterAuth = true;
    openSignupGate(
      isFirebaseEnabled()
        ? 'Before entering the VR Environment, please sign up and select your role (Student / Teacher / Guest).'
        : 'Demo mode: before entering the VR Environment, please sign up and select your role (stored locally).'
    );
  });

  aboutStartButton?.addEventListener('click', async () => {
    if (hasAuthenticatedAccount()) {
      proceedToEnvironment();
      return;
    }

    pendingStartAfterAuth = true;
    openSignupGate(
      isFirebaseEnabled()
        ? 'Before entering the VR Environment, please sign up and select your role (Student / Teacher / Guest).'
        : 'Demo mode: before entering the VR Environment, please sign up and select your role (stored locally).'
    );
  });

  openAboutButton?.addEventListener('click', () => creditsManager.open('about'));
  backToHomeButton?.addEventListener('click', () => setLandingView('hero'));
  openAuthButton?.addEventListener('click', () => {
    if (!isFirebaseEnabled()) {
      openAuthModal('Demo mode: you can Login/Signup locally (role-based) now. Add Firebase config later to enable real cloud accounts.');
      return;
    }
    openAuthModal();
  });
  closeAuthButton?.addEventListener('click', closeAuthModal);
  authLoginTab?.addEventListener('click', () => setAuthMode('login'));
  authSignupTab?.addEventListener('click', () => setAuthMode('signup'));
  openReportsButton?.addEventListener('click', handleOpenReports);
  closeReportsButton?.addEventListener('click', closeReportsModal);
  questsButton?.addEventListener('click', openQuestsModal);
  closeQuestsButton?.addEventListener('click', closeQuestsModal);
  document.querySelectorAll('.quest-tab').forEach(tab => {
    tab.addEventListener('click', () => _setQuestsTab(tab.getAttribute('data-tab')));
  });
  authLoginForm?.addEventListener('submit', handleLoginSubmit);
  authSignupForm?.addEventListener('submit', handleSignupSubmit);
  accountContinueButton?.addEventListener('click', handleAccountContinue);
  quitLandingButton?.addEventListener('click', () => {
    window.close();
    authHelperText.textContent = 'Close this tab or window to quit the application.';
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

function handleAccountContinue() {
  const displayName = accountDisplayNameInput?.value?.trim() || 'User';
  const role = accountRoleSelect?.value || 'guest';
  const uid = 'role_' + role + '_' + Math.random().toString(16).slice(2) + Date.now().toString(16);
  const profile = { uid, displayName, email: '', role };
  saveDummyCurrent(profile);
  renderAuthState({ uid, email: profile.email, isAnonymous: false }, profile);
  if (pendingStartAfterAuth) {
    pendingStartAfterAuth = false;
    proceedToEnvironment();
  } else {
    closeAuthModal();
  }
}

function setupPauseMenu() {
  if (setupPauseMenu.initialized) return;
  setupPauseMenu.initialized = true;

  window.addEventListener('keydown', event => {
    if (event.code !== 'Escape') return;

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
  scene._groundFloor?.setEnabled(true);
  scene._secondFloor?.setEnabled(false);
  player.position.copyFrom(SPAWN_POSITION);
  player.setTarget(SPAWN_TARGET);
}

function returnToMainMenu(engine, scene) {
  if (!engine || !scene) return;
  isPaused = false;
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
  setLandingView('hero');
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  if (!isFirebaseEnabled()) {
    try {
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const password = document.getElementById('login-password').value;
      const accounts = loadDummyAccounts();
      const match = accounts.find(acc => acc.email === email);
      if (!match) throw new Error('No local demo account found. Please sign up first.');
      if (match.password !== password) throw new Error('Incorrect password.');

      const profile = { uid: match.uid, displayName: match.displayName, email: match.email, role: match.role };
      saveDummyCurrent(profile);
      renderAuthState({ uid: profile.uid, email: profile.email, isAnonymous: false }, profile);
      authModalMessage.textContent = 'Login successful (demo mode).';
      closeAuthModal();
      if (pendingStartAfterAuth) {
        pendingStartAfterAuth = false;
        proceedToEnvironment();
      }
    } catch (error) {
      authModalMessage.textContent = error.message || 'Login failed.';
    }
    return;
  }

  try {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const user = await signIn(email, password);
    await ensureUserProfile(user);
    await refreshAuthState();
    authModalMessage.textContent = 'Login successful.';
    closeAuthModal();
    if (pendingStartAfterAuth) {
      pendingStartAfterAuth = false;
      proceedToEnvironment();
    }
  } catch (error) {
    authModalMessage.textContent = error.message || 'Login failed.';
  }
}

async function handleSignupSubmit(event) {
  event.preventDefault();
  if (!isFirebaseEnabled()) {
    try {
      const displayName = document.getElementById('signup-name').value.trim();
      const role = document.getElementById('signup-role').value;

      if (!displayName) throw new Error('Please enter a display name.');

      const uid = 'demo_' + Math.random().toString(16).slice(2) + Date.now().toString(16);
      const profile = { uid, displayName, email: '', role };
      saveDummyCurrent(profile);
      renderAuthState({ uid, email: '', isAnonymous: false }, profile);
      authModalMessage.textContent = 'Role selected (demo mode). Entering VR...';
      closeAuthModal();
      if (pendingStartAfterAuth) {
        pendingStartAfterAuth = false;
        proceedToEnvironment();
      }
    } catch (error) {
      authModalMessage.textContent = error.message || 'Signup failed.';
    }
    return;
  }

  try {
    const displayName = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const role = document.getElementById('signup-role').value;

    const user = await signUp(email, password, role, displayName);
    await ensureUserProfile(user, role, displayName);
    await refreshAuthState();
    authModalMessage.textContent = 'Account created successfully.';
    closeAuthModal();
    if (pendingStartAfterAuth) {
      pendingStartAfterAuth = false;
      proceedToEnvironment();
    }
  } catch (error) {
    authModalMessage.textContent = error.message || 'Signup failed.';
  }
}

async function handleOpenReports() {
  if (currentUserProfile?.role !== 'admin') return;

  openReportsModal();
  reportsSummaryGrid.innerHTML = '<div class="report-card"><div class="report-card-label">Status</div><div class="report-card-value">Loading...</div></div>';
  reportsUsersList.innerHTML = '';

  if (!isFirebaseEnabled()) {
    reportsSummaryGrid.innerHTML = '<div class="report-card"><div class="report-card-label">Firebase</div><div class="report-card-value">Disabled</div></div>';
    reportsUsersList.innerHTML = '<div class="report-user-row"><strong>Demo mode</strong><span>Add your Firebase config to load admin analytics.</span></div>';
    return;
  }

  try {
    const report = await fetchAdminReports();
    if (!report) {
      reportsSummaryGrid.innerHTML = '<div class="report-card"><div class="report-card-label">Reports</div><div class="report-card-value">No Data</div></div>';
      return;
    }

    const { summary, users } = report;
    reportsSummaryGrid.innerHTML = [
      renderReportCard('Users', summary.totalUsers),
      renderReportCard('Completed', summary.completedUsers),
      renderReportCard('Sessions', summary.totalSessions),
      renderReportCard('Mini-Games', summary.totalMiniGames),
    ].join('');

    reportsUsersList.innerHTML = users.length
      ? users.map(user => renderUserReportRow(user)).join('')
      : '<div class="report-user-row"><strong>No users yet</strong><span>Accounts will appear here after signup.</span></div>';
  } catch (error) {
    reportsSummaryGrid.innerHTML = '<div class="report-card"><div class="report-card-label">Error</div><div class="report-card-value">Failed</div></div>';
    reportsUsersList.innerHTML = `<div class="report-user-row"><strong>Reports failed</strong><span>${error.message || error}</span></div>`;
  }
}

function renderReportCard(label, value) {
  return `
    <div class="report-card">
      <div class="report-card-label">${label}</div>
      <div class="report-card-value">${value}</div>
    </div>
  `;
}

function renderUserReportRow(user) {
  const visited = user.questProgress?.visitedSections?.length ?? 0;
  const completed = user.questProgress?.completed ? 'Yes' : 'No';
  return `
    <div class="report-user-row">
      <strong>${user.displayName || user.email || user.id}</strong>
      <span>Role: ${user.role || 'unknown'}</span>
      <span>Visited sections: ${visited}</span>
      <span>Quest completed: ${completed}</span>
    </div>
  `;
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
        import('./ui.js').then(({ showFeedback }) => {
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

  if (sensitivitySlider) sensitivitySlider.value = s.lookSensitivity;
  if (sensitivityVal)    sensitivityVal.textContent = `${s.lookSensitivity}`;
  if (invertYToggle)     invertYToggle.checked = s.invertY;
  if (walkSpeedSlider)   walkSpeedSlider.value = s.walkSpeed;
  if (walkSpeedVal)      walkSpeedVal.textContent = Number(s.walkSpeed).toFixed(2);
  if (minimapToggle)     minimapToggle.checked = s.showMinimap;
  if (controlsHintToggle) controlsHintToggle.checked = s.showControlsHint;
}

setupLandingPage();
setupSettingsUI();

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

