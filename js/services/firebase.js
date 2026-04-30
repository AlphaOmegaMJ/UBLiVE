/**
 * firebase.js — Firebase auth, database, and analytics stubs.
 * Uncomment and fill FIREBASE_CONFIG to activate.
 */

// const FIREBASE_CONFIG = {
//   apiKey: '',
//   authDomain: '',
//   projectId: '',
//   storageBucket: '',
//   messagingSenderId: '',
//   appId: '',
// };

export function initFirebase() {
  // firebase.initializeApp(FIREBASE_CONFIG);
}

export function signInAnonymously() {
  // return firebase.auth().signInAnonymously();
}

export function saveProgress(userId, data) {
  // return firebase.database().ref(`users/${userId}/progress`).set(data);
}

export function logEvent(name, params = {}) {
  // firebase.analytics().logEvent(name, params);
}
