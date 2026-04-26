/**
 * firebaseConfig.js — Firebase Integration (Phase 2 stub)
 *
 * ─── SETUP INSTRUCTIONS ───────────────────────────────────────────────────────
 *
 * 1. Go to https://console.firebase.google.com and create a new project.
 * 2. Enable "Authentication" → Sign-in method → Email/Password (and/or Google).
 * 3. Enable "Firestore Database" in test mode for development.
 * 4. Register a web app and copy the firebaseConfig object below.
 * 5. Replace the placeholder values in FIREBASE_CONFIG with your real values.
 * 6. Install Firebase SDK:
 *      npm install firebase
 *    OR add these script tags to index.html:
 *      <script src="https://www.gstatic.com/firebasejs/10.x.x/firebase-app-compat.js"></script>
 *      <script src="https://www.gstatic.com/firebasejs/10.x.x/firebase-auth-compat.js"></script>
 *      <script src="https://www.gstatic.com/firebasejs/10.x.x/firebase-firestore-compat.js"></script>
 *
 * ─── FIRESTORE COLLECTIONS ────────────────────────────────────────────────────
 *
 *  users/{userId}
 *    ├── displayName  : string
 *    ├── role         : 'student' | 'teacher' | 'guest'
 *    ├── createdAt    : timestamp
 *    └── questProgress: { visitedSections: string[], completed: bool }
 *
 *  analytics/{userId}/sessions/{sessionId}
 *    ├── startedAt    : timestamp
 *    ├── areasVisited : string[]
 *    └── miniGamesPlayed : number
 *
 * ─────────────────────────────────────────────────────────────────────────────
 */

// TODO: Replace with your real Firebase config
const FIREBASE_CONFIG = {
  apiKey:            'YOUR_API_KEY',
  authDomain:        'YOUR_PROJECT.firebaseapp.com',
  projectId:         'YOUR_PROJECT_ID',
  storageBucket:     'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId:             'YOUR_APP_ID',
};

// ── Initialise (uncomment when Firebase SDK is included) ─────────────────────
// firebase.initializeApp(FIREBASE_CONFIG);
// export const auth = firebase.auth();
// export const db   = firebase.firestore();

// ── Auth helpers (stubs) ─────────────────────────────────────────────────────

export async function signUp(email, password, role = 'student') {
  // const cred = await auth.createUserWithEmailAndPassword(email, password);
  // await db.collection('users').doc(cred.user.uid).set({
  //   displayName: email.split('@')[0],
  //   role,
  //   createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  //   questProgress: { visitedSections: [], completed: false },
  // });
  // return cred.user;
  console.log('[Firebase stub] signUp called — wire up in Phase 2');
}

export async function signIn(email, password) {
  // return auth.signInWithEmailAndPassword(email, password);
  console.log('[Firebase stub] signIn called — wire up in Phase 2');
}

export async function signOut() {
  // return auth.signOut();
  console.log('[Firebase stub] signOut called');
}

// ── Quest helpers (stubs) ────────────────────────────────────────────────────

export async function saveQuestProgress(userId, questState) {
  // await db.collection('users').doc(userId).update({
  //   'questProgress.visitedSections': questState.visitedSections,
  //   'questProgress.completed':       questState.completed,
  // });
  console.log('[Firebase stub] saveQuestProgress — userId:', userId, questState);
}

// ── Analytics helpers (stubs) ────────────────────────────────────────────────

export async function logAreaVisit(userId, areaId) {
  // await db.collection('analytics').doc(userId)
  //   .collection('visits').add({
  //     areaId,
  //     timestamp: firebase.firestore.FieldValue.serverTimestamp(),
  //   });
  console.log('[Firebase stub] logAreaVisit:', areaId);
}

export async function logMiniGameResult(userId, gameId, score, passed) {
  // await db.collection('analytics').doc(userId)
  //   .collection('miniGames').add({ gameId, score, passed, timestamp: ... });
  console.log('[Firebase stub] logMiniGameResult:', gameId, score, passed);
}
