/**
 * firebaseConfig.js - Local (no-Firebase) auth/progress stubs
 *
 * This project originally used Firebase CDN ESM imports. If those imports fail
 * (blocked network, offline, file:// restrictions), the whole app fails to boot.
 * For now, we "set aside" Google/Firebase and provide the same exported API
 * backed by localStorage to keep the VR environment accessible.
 */

const DUMMY_ACCOUNTS_KEY = 'ublive_dummy_accounts_v1';
const DUMMY_CURRENT_KEY = 'ublive_dummy_current_v1';
const QUEST_KEY = 'ublive_quest';

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function loadDummyCurrent() {
  return safeJsonParse(localStorage.getItem(DUMMY_CURRENT_KEY), null);
}

function saveDummyCurrent(profile) {
  try {
    localStorage.setItem(DUMMY_CURRENT_KEY, JSON.stringify(profile));
  } catch (_) {}
}

function loadDummyAccounts() {
  return safeJsonParse(localStorage.getItem(DUMMY_ACCOUNTS_KEY), []);
}

function saveDummyAccounts(accounts) {
  try {
    localStorage.setItem(DUMMY_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (_) {}
}

export function isFirebaseEnabled() {
  return false;
}

export function initFirebase() {
  return { enabled: false, auth: null, db: null };
}

export function onUserChange(callback) {
  const current = getCurrentUser();
  callback(current);
  return () => {};
}

export function getCurrentUser() {
  const profile = loadDummyCurrent();
  if (!profile) return null;
  return { uid: profile.uid, email: profile.email || '', isAnonymous: false };
}

export async function ensureAnonymousSession() {
  return getCurrentUser();
}

export async function signUp(email, password, role = 'student', displayName = '') {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) throw new Error('Email is required.');
  if (!password) throw new Error('Password is required.');

  const accounts = loadDummyAccounts();
  if (accounts.some(acc => acc.email === normalizedEmail)) {
    throw new Error('Email already exists. Please log in.');
  }

  const uid = 'demo_' + Math.random().toString(16).slice(2) + Date.now().toString(16);
  const account = {
    uid,
    displayName: displayName || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    password: String(password),
    role,
    createdAt: Date.now(),
  };
  accounts.push(account);
  saveDummyAccounts(accounts);

  saveDummyCurrent({ uid, displayName: account.displayName, email: normalizedEmail, role });
  return getCurrentUser();
}

export async function signIn(email, password) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const accounts = loadDummyAccounts();
  const match = accounts.find(acc => acc.email === normalizedEmail);
  if (!match) throw new Error('Account not found.');
  if (match.password !== String(password)) throw new Error('Incorrect password.');

  saveDummyCurrent({ uid: match.uid, displayName: match.displayName, email: match.email, role: match.role });
  return getCurrentUser();
}

export async function signOut() {
  try {
    localStorage.removeItem(DUMMY_CURRENT_KEY);
  } catch (_) {}
}

export async function loadUserProfile(userId) {
  const profile = loadDummyCurrent();
  if (!profile || !userId || profile.uid !== userId) return null;
  return {
    displayName: profile.displayName || 'User',
    email: profile.email || '',
    role: profile.role || 'guest',
    questProgress: safeJsonParse(localStorage.getItem(QUEST_KEY), null),
  };
}

export async function ensureUserProfile(user, role = 'student', displayName = '') {
  if (!user) return null;
  const existing = await loadUserProfile(user.uid);
  if (existing) return existing;

  const current = loadDummyCurrent() || {};
  const merged = {
    uid: user.uid,
    displayName: displayName || current.displayName || user.email?.split('@')[0] || 'User',
    email: user.email || current.email || '',
    role: role || current.role || 'guest',
  };
  saveDummyCurrent(merged);
  return loadUserProfile(user.uid);
}

export async function loadQuestProgress(_userId) {
  return safeJsonParse(localStorage.getItem(QUEST_KEY), null);
}

export async function saveQuestProgress(_userId, questState) {
  if (!questState) return;
  try {
    localStorage.setItem(QUEST_KEY, JSON.stringify(questState));
  } catch (_) {}
}

export async function logSessionStart(_userId) {}
export async function logAreaVisit(_userId, _areaId) {}
export async function logMiniGameResult(_userId, _gameId, _score, _passed) {}

export async function fetchAdminReports() {
  return null;
}
