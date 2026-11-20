/**
 * firebaseConfig.js — Cloud Firestore & Firebase Auth integration for UBLiVE.
 *
 * - Regular visitors: passwordless Email-for-Legitimacy check-in backed by
 *   silent Firebase Anonymous Auth + Cloud Firestore (`/users/{uid}` + `/sessions`).
 * - Administrators: real Firebase Email/Password Auth verified against
 *   server-provisioned `/admins/{uid}` to view all visitor records & analytics.
 * - Uses lazy dynamic CDN ESM imports so offline environments and headless
 *   Node tests never fail to boot.
 */

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyA4aVfTXI1A0K7kQ6rLVoNBMJG6DeN2Yvw',
  authDomain: 'ublive-lrc-app.firebaseapp.com',
  projectId: 'ublive-lrc-app',
  storageBucket: 'ublive-lrc-app.firebasestorage.app',
  messagingSenderId: '54611391860',
  appId: '1:54611391860:web:8360ad9bb20fc46f322821',
  measurementId: 'G-QX0BS08GX0',
};

const FIREBASE_SDK_VERSION = '11.6.1';
const VISITOR_STORAGE_KEY = 'ublive_visitor_profile_v2';
const QUEST_STORAGE_KEY = 'ublive_quest';
const ALLOWED_ROLES = new Set(['student', 'teacher', 'guest']);

let sdkPromise = null;
let fbState = {
  enabled: false,
  initialized: false,
  app: null,
  auth: null,
  db: null,
  mods: null,
};
let activeSessionDocId = null;
let cachedAdminStatus = { uid: null, isAdmin: false };
const authListeners = new Set();

function isBrowserRuntime() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

export function loadLocalVisitorProfile() {
  if (!isBrowserRuntime()) return null;
  try {
    return safeJsonParse(localStorage.getItem(VISITOR_STORAGE_KEY), null);
  } catch (_) {
    return null;
  }
}

export function saveLocalVisitorProfile(profile) {
  if (!isBrowserRuntime()) return;
  try {
    if (profile) {
      localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(VISITOR_STORAGE_KEY);
    }
  } catch (_) {}
}

function clampString(val, maxLen) {
  return String(val || '').trim().slice(0, maxLen);
}

function clampStringList(arr, maxItems = 30, maxItemLen = 80) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const s = clampString(item, maxItemLen);
    if (s && !seen.has(s)) {
      seen.add(s);
      out.push(s);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

function normalizeRole(role) {
  const r = String(role || 'student').trim().toLowerCase();
  return ALLOWED_ROLES.has(r) ? r : 'guest';
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase().slice(0, 160);
}

function isValidEmail(email) {
  return typeof email === 'string' && email.length >= 5 && email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function sanitizeQuestProgress(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const visitedSections = clampStringList(src.visitedSections, 30, 80);
  const completedSource = Array.isArray(src.questsCompleted)
    ? src.questsCompleted
    : (Array.isArray(src.completedQuests) ? src.completedQuests : []);
  const questsCompleted = clampStringList(completedSource, 30, 80);
  const rawXp = Number.isFinite(Number(src.totalXP)) ? Math.floor(Number(src.totalXP)) : 0;
  const totalXP = Math.max(0, Math.min(100000, rawXp));
  const completed = Boolean(src.completed);
  const currentQuestId = typeof src.currentQuestId === 'string' && src.currentQuestId.trim()
    ? clampString(src.currentQuestId, 80)
    : null;
  return {
    visitedSections,
    questsCompleted,
    totalXP,
    completed,
    currentQuestId,
  };
}

function toLocalQuestFormat(qp) {
  const clean = sanitizeQuestProgress(qp);
  return {
    visitedSections: clean.visitedSections,
    completedQuests: clean.questsCompleted,
    totalXP: clean.totalXP,
    completed: clean.completed,
    currentQuestId: clean.currentQuestId,
  };
}

export function isFirebaseEnabled() {
  return isBrowserRuntime() && Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}

async function loadFirebaseSdk() {
  if (!isBrowserRuntime()) return null;
  if (!sdkPromise) {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    sdkPromise = Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`),
    ]).then(([appMod, authMod, fsMod]) => ({ appMod, authMod, fsMod }))
      .catch(err => {
        sdkPromise = null;
        throw err;
      });
  }
  return sdkPromise;
}

export async function initFirebase() {
  if (!isFirebaseEnabled()) {
    return { enabled: false, auth: null, db: null };
  }
  if (fbState.initialized && fbState.enabled) {
    return { enabled: true, auth: fbState.auth, db: fbState.db };
  }
  try {
    const mods = await loadFirebaseSdk();
    const { initializeApp, getApps, getApp } = mods.appMod;
    const { getAuth, onAuthStateChanged } = mods.authMod;
    const { getFirestore } = mods.fsMod;

    const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
    const auth = getAuth(app);
    const db = getFirestore(app);

    fbState = { enabled: true, initialized: true, app, auth, db, mods };

    onAuthStateChanged(auth, (user) => {
      if (!user || user.uid !== cachedAdminStatus.uid) {
        cachedAdminStatus = { uid: null, isAdmin: false };
      }
      authListeners.forEach(cb => {
        try { cb(user); } catch (_) {}
      });
    });

    return { enabled: true, auth, db };
  } catch (err) {
    console.warn('[UBLiVE Firebase] Could not initialize Cloud Firestore SDK:', err);
    fbState.initialized = true;
    fbState.enabled = false;
    return { enabled: false, auth: null, db: null };
  }
}

export function onUserChange(callback) {
  if (typeof callback !== 'function') return () => {};
  authListeners.add(callback);
  if (fbState.auth) {
    callback(fbState.auth.currentUser || null);
  } else {
    initFirebase().then(({ enabled, auth }) => {
      if (enabled && auth) callback(auth.currentUser || null);
      else callback(getCurrentUser());
    });
  }
  return () => authListeners.delete(callback);
}

export function getCurrentUser() {
  if (fbState.enabled && fbState.auth?.currentUser) {
    return fbState.auth.currentUser;
  }
  const local = loadLocalVisitorProfile();
  if (!local) return null;
  return { uid: local.uid, email: local.email || '', isAnonymous: true };
}

export async function checkAdminStatus(user = null) {
  const { enabled, auth, db } = await initFirebase();
  if (!enabled || !db) return false;
  const target = user || auth?.currentUser;
  if (!target || target.isAnonymous) return false;

  if (cachedAdminStatus.uid === target.uid) {
    return cachedAdminStatus.isAdmin;
  }
  try {
    const { doc, getDoc } = fbState.mods.fsMod;
    const snap = await getDoc(doc(db, 'admins', target.uid));
    const isAdmin = snap.exists() && snap.data()?.active === true;
    cachedAdminStatus = { uid: target.uid, isAdmin };
    return isAdmin;
  } catch (_) {
    cachedAdminStatus = { uid: target.uid, isAdmin: false };
    return false;
  }
}

/**
 * Passwordless Email-for-Legitimacy check-in for UBLiVE visitors.
 * Silently authenticates with Firebase Anonymous Auth and persists the visitor
 * record + session log to Cloud Firestore for Admin visibility.
 */
export async function checkInVisitor({ displayName, email, role = 'student' }) {
  const cleanName = clampString(displayName, 80);
  const cleanEmail = normalizeEmail(email);
  const cleanRole = normalizeRole(role);

  if (!cleanName) throw new Error('Please enter your full name or display name.');
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Enter a valid email address in the format you@example.com.');
  }

  const { enabled, auth, db } = await initFirebase();

  if (!enabled || !auth || !db) {
    // Graceful offline fallback if CDN/network is unreachable
    const existing = loadLocalVisitorProfile();
    const uid = existing?.uid || ('local_' + Math.random().toString(16).slice(2) + Date.now().toString(16));
    const profile = {
      uid,
      displayName: cleanName,
      email: cleanEmail,
      role: cleanRole,
      sessionCount: (existing?.sessionCount || 0) + 1,
      offline: true,
    };
    saveLocalVisitorProfile(profile);
    return { user: { uid, email: cleanEmail, isAnonymous: true }, profile };
  }

  const { signInAnonymously, signOut: fbSignOut } = fbState.mods.authMod;
  const { doc, getDoc, setDoc, updateDoc, addDoc, collection, serverTimestamp } = fbState.mods.fsMod;

  // Ensure an anonymous visitor auth session (if an admin was signed in on this browser, keep admin separate on admin.html)
  let user = auth.currentUser;
  if (user && !user.isAnonymous) {
    const isAdmin = await checkAdminStatus(user);
    if (!isAdmin) {
      await fbSignOut(auth);
      user = null;
    }
  }
  if (!user) {
    const cred = await signInAnonymously(auth);
    user = cred.user;
  }

  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  const localQuest = isBrowserRuntime()
    ? sanitizeQuestProgress(safeJsonParse(localStorage.getItem(QUEST_STORAGE_KEY), null))
    : sanitizeQuestProgress(null);

  let sessionCount = 1;
  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      displayName: cleanName,
      email: cleanEmail,
      role: cleanRole,
      sessionCount: 1,
      areasVisited: localQuest.visitedSections,
      miniGamesPlayed: 0,
      miniGamesPassed: 0,
      questProgress: localQuest,
      createdAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
  } else {
    const data = snap.data() || {};
    sessionCount = (Number.isInteger(data.sessionCount) ? data.sessionCount : 1) + 1;
    await updateDoc(userRef, {
      displayName: cleanName,
      email: cleanEmail,
      role: cleanRole,
      sessionCount,
      lastActiveAt: serverTimestamp(),
    });
  }

  // Record a timestamped check-in session entry for Admin audit trail
  try {
    const sessRef = await addDoc(collection(db, 'users', user.uid, 'sessions'), {
      email: cleanEmail,
      displayName: cleanName,
      role: cleanRole,
      startedAt: serverTimestamp(),
      userAgent: isBrowserRuntime() ? clampString(navigator.userAgent, 280) : '',
      areasVisited: [],
      miniGamesPlayed: 0,
    });
    activeSessionDocId = sessRef.id;
  } catch (sessErr) {
    console.warn('[UBLiVE Firebase] Session audit log write skipped:', sessErr);
  }

  const profile = {
    uid: user.uid,
    displayName: cleanName,
    email: cleanEmail,
    role: cleanRole,
    sessionCount,
  };
  saveLocalVisitorProfile(profile);

  return { user, profile };
}

/**
 * Admin Email + Password sign-in (verified against /admins/{uid}).
 */
export async function signInAdmin(email, password) {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Enter a valid administrator email address.');
  }
  if (!password || String(password).length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const { enabled, auth, db } = await initFirebase();
  if (!enabled || !auth || !db) {
    throw new Error('Cloud database is currently unreachable. Check your internet connection.');
  }

  const { signInWithEmailAndPassword, signOut: fbSignOut } = fbState.mods.authMod;
  const { doc, getDoc } = fbState.mods.fsMod;

  const cred = await signInWithEmailAndPassword(auth, cleanEmail, String(password));
  const user = cred.user;

  const adminSnap = await getDoc(doc(db, 'admins', user.uid));
  if (!adminSnap.exists() || adminSnap.data()?.active !== true) {
    cachedAdminStatus = { uid: user.uid, isAdmin: false };
    await fbSignOut(auth);
    throw new Error('This account does not have UBLiVE Administrator privileges.');
  }

  cachedAdminStatus = { uid: user.uid, isAdmin: true };
  return {
    user,
    adminProfile: {
      uid: user.uid,
      email: user.email || cleanEmail,
      displayName: adminSnap.data()?.displayName || 'UBLiVE Admin',
      role: 'admin',
    },
  };
}

export async function sendAdminPasswordReset(email) {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Enter a valid administrator email address first.');
  }
  const { enabled, auth } = await initFirebase();
  if (!enabled || !auth) {
    throw new Error('Cloud database is currently unreachable.');
  }
  const { sendPasswordResetEmail } = fbState.mods.authMod;
  await sendPasswordResetEmail(auth, cleanEmail);
}

export async function signIn(email, password) {
  const { user } = await signInAdmin(email, password);
  return user;
}

export async function signUp(email, _password, role = 'student', displayName = '') {
  const { user } = await checkInVisitor({ displayName: displayName || email.split('@')[0], email, role });
  return user;
}

export async function signOut() {
  activeSessionDocId = null;
  cachedAdminStatus = { uid: null, isAdmin: false };
  saveLocalVisitorProfile(null);
  try {
    if (fbState.enabled && fbState.auth && fbState.mods?.authMod) {
      await fbState.mods.authMod.signOut(fbState.auth);
    }
  } catch (_) {}
}

export async function ensureAnonymousSession() {
  return getCurrentUser();
}

export async function loadUserProfile(userId) {
  const local = loadLocalVisitorProfile();
  const { enabled, db } = await initFirebase();
  if (!enabled || !db || !userId) {
    if (local && (!userId || local.uid === userId)) return local;
    return null;
  }
  try {
    const { doc, getDoc } = fbState.mods.fsMod;
    const isAdmin = await checkAdminStatus();
    if (isAdmin && fbState.auth?.currentUser?.uid === userId) {
      const adminSnap = await getDoc(doc(db, 'admins', userId));
      const data = adminSnap.data() || {};
      return {
        uid: userId,
        displayName: data.displayName || 'UBLiVE Admin',
        email: fbState.auth.currentUser.email || data.email || '',
        role: 'admin',
      };
    }

    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) {
      return local && local.uid === userId ? local : null;
    }
    const data = snap.data();
    const profile = {
      uid: userId,
      displayName: data.displayName || local?.displayName || 'Visitor',
      email: data.email || local?.email || '',
      role: data.role || local?.role || 'guest',
      sessionCount: data.sessionCount || 1,
      questProgress: data.questProgress || null,
    };
    saveLocalVisitorProfile(profile);
    return profile;
  } catch (err) {
    console.warn('[UBLiVE Firebase] loadUserProfile fallback:', err);
    return local && local.uid === userId ? local : null;
  }
}

export async function ensureUserProfile(user, role = 'student', displayName = '') {
  if (!user) return null;
  return loadUserProfile(user.uid);
}

export async function loadQuestProgress(userId) {
  const localRaw = isBrowserRuntime()
    ? safeJsonParse(localStorage.getItem(QUEST_STORAGE_KEY), null)
    : null;
  const { enabled, db } = await initFirebase();
  if (!enabled || !db || !userId) return localRaw;

  try {
    const { doc, getDoc } = fbState.mods.fsMod;
    const snap = await getDoc(doc(db, 'users', userId));
    if (!snap.exists()) return localRaw;
    const qp = snap.data()?.questProgress;
    if (!qp) return localRaw;
    return toLocalQuestFormat(qp);
  } catch (err) {
    console.warn('[UBLiVE Firebase] loadQuestProgress fallback:', err);
    return localRaw;
  }
}

export async function saveQuestProgress(userId, questState) {
  if (!questState) return;
  if (isBrowserRuntime()) {
    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(questState));
    } catch (_) {}
  }

  const { enabled, auth, db } = await initFirebase();
  const uid = userId || auth?.currentUser?.uid;
  if (!enabled || !db || !uid || auth?.currentUser?.uid !== uid) return;

  try {
    const { doc, getDoc, updateDoc, serverTimestamp } = fbState.mods.fsMod;
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;

    const cleanQuest = sanitizeQuestProgress(questState);
    const existingAreas = Array.isArray(snap.data()?.areasVisited) ? snap.data().areasVisited : [];
    const mergedAreas = clampStringList([...existingAreas, ...cleanQuest.visitedSections], 30, 80);

    await updateDoc(userRef, {
      questProgress: cleanQuest,
      areasVisited: mergedAreas,
      lastActiveAt: serverTimestamp(),
    });

    if (activeSessionDocId) {
      try {
        await updateDoc(doc(db, 'users', uid, 'sessions', activeSessionDocId), {
          areasVisited: mergedAreas,
          lastActiveAt: serverTimestamp(),
        });
      } catch (_) {}
    }
  } catch (err) {
    console.warn('[UBLiVE Firebase] saveQuestProgress skipped:', err);
  }
}

export async function logSessionStart(_userId) {
  // Handled cleanly inside checkInVisitor() when a visitor submits email check-in
}

export async function logAreaVisit(userId, areaId) {
  const cleanArea = clampString(areaId, 80);
  if (!cleanArea) return;
  const { enabled, auth, db } = await initFirebase();
  const uid = userId || auth?.currentUser?.uid;
  if (!enabled || !db || !uid || auth?.currentUser?.uid !== uid) return;

  try {
    const { doc, getDoc, updateDoc, serverTimestamp } = fbState.mods.fsMod;
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;

    const existingAreas = Array.isArray(snap.data()?.areasVisited) ? snap.data().areasVisited : [];
    if (existingAreas.includes(cleanArea)) return;
    const updatedAreas = clampStringList([...existingAreas, cleanArea], 30, 80);

    await updateDoc(userRef, {
      areasVisited: updatedAreas,
      lastActiveAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('[UBLiVE Firebase] logAreaVisit skipped:', err);
  }
}

export async function logMiniGameResult(userId, gameId, score, passed) {
  const { enabled, auth, db } = await initFirebase();
  const uid = userId || auth?.currentUser?.uid;
  if (!enabled || !db || !uid || auth?.currentUser?.uid !== uid) return;

  const cleanGameId = clampString(gameId || 'minigame', 80);
  const cleanScore = Math.max(0, Math.min(10000, Math.floor(Number(score) || 0)));
  const cleanPassed = Boolean(passed);

  try {
    const { doc, getDoc, updateDoc, addDoc, collection, serverTimestamp } = fbState.mods.fsMod;
    await addDoc(collection(db, 'users', uid, 'miniGames'), {
      gameId: cleanGameId,
      score: cleanScore,
      passed: cleanPassed,
      playedAt: serverTimestamp(),
    });

    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data() || {};
      const nextPlayed = (Number.isInteger(data.miniGamesPlayed) ? data.miniGamesPlayed : 0) + 1;
      const prevPassed = Number.isInteger(data.miniGamesPassed) ? data.miniGamesPassed : 0;
      const nextPassed = cleanPassed ? prevPassed + 1 : prevPassed;
      await updateDoc(userRef, {
        miniGamesPlayed: nextPlayed,
        miniGamesPassed: Math.min(nextPassed, nextPlayed),
        lastActiveAt: serverTimestamp(),
      });
    }

    if (activeSessionDocId) {
      const sessRef = doc(db, 'users', uid, 'sessions', activeSessionDocId);
      const sessSnap = await getDoc(sessRef);
      if (sessSnap.exists()) {
        const sPlayed = (Number.isInteger(sessSnap.data()?.miniGamesPlayed) ? sessSnap.data().miniGamesPlayed : 0) + 1;
        await updateDoc(sessRef, {
          miniGamesPlayed: sPlayed,
          lastActiveAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    console.warn('[UBLiVE Firebase] logMiniGameResult skipped:', err);
  }
}

/**
 * Admin-only report loader: lists all checked-in visitor profiles & aggregate stats.
 */
export async function fetchAdminReports() {
  const { enabled, auth, db } = await initFirebase();
  if (!enabled || !auth || !db) {
    throw new Error('Cloud Firestore is unavailable.');
  }
  const isAdmin = await checkAdminStatus(auth.currentUser);
  if (!isAdmin) {
    throw new Error('Admin sign-in is required to view visitor reports.');
  }

  const { collection, getDocs, query, orderBy } = fbState.mods.fsMod;
  const q = query(collection(db, 'users'), orderBy('lastActiveAt', 'desc'));
  const snap = await getDocs(q);

  const users = [];
  let completedUsers = 0;
  let totalSessions = 0;
  let totalMiniGames = 0;

  snap.forEach((docSnap) => {
    const d = docSnap.data() || {};
    const qp = d.questProgress || {};
    const isCompleted = Boolean(qp.completed);
    const sessions = Number.isInteger(d.sessionCount) ? d.sessionCount : 1;
    const mgPlayed = Number.isInteger(d.miniGamesPlayed) ? d.miniGamesPlayed : 0;

    if (isCompleted) completedUsers += 1;
    totalSessions += sessions;
    totalMiniGames += mgPlayed;

    users.push({
      id: docSnap.id,
      uid: d.uid || docSnap.id,
      displayName: d.displayName || 'Unnamed Visitor',
      email: d.email || '',
      role: d.role || 'guest',
      sessionCount: sessions,
      areasVisited: Array.isArray(d.areasVisited) ? d.areasVisited : (qp.visitedSections || []),
      miniGamesPlayed: mgPlayed,
      miniGamesPassed: Number.isInteger(d.miniGamesPassed) ? d.miniGamesPassed : 0,
      questProgress: qp,
      createdAt: d.createdAt?.toDate ? d.createdAt.toDate() : null,
      lastActiveAt: d.lastActiveAt?.toDate ? d.lastActiveAt.toDate() : null,
    });
  });

  return {
    summary: {
      totalUsers: users.length,
      completedUsers,
      totalSessions,
      totalMiniGames,
    },
    users,
  };
}
