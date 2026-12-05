import { initializeUI } from '@firebase-oss/ui-core';
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  forceLongPolling,
  get,
  getDatabase,
  push,
  ref,
  runTransaction,
  serverTimestamp,
  set
} from 'firebase/database';

const env = import.meta.env;
const liveConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID
};

export const useFirebaseEmulators =
  env.DEV && env.VITE_USE_FIREBASE_EMULATORS === 'true';

function emulatorOrigin(value, name, defaultPort) {
  if (env.VITE_FIREBASE_EMULATOR_PROXY === 'true') return window.location.origin;

  const url = new URL(value || window.location.origin);
  if (!value) url.port = defaultPort;

  if (
    url.protocol === 'https:' ||
    (url.protocol === 'http:' && window.location.protocol === 'http:')
  ) {
    return url.origin;
  }
  throw new Error(`Set ${name} to a valid emulator URL for this page.`);
}

export default class Firebase {
  constructor() {
    this.isEmulator = useFirebaseEmulators;
    this.useOAuthRedirect = !this.isEmulator && env.VITE_FIREBASE_OAUTH_REDIRECT === 'true';

    if (this.isEmulator) {
      const authOrigin = emulatorOrigin(
        env.VITE_FIREBASE_AUTH_EMULATOR_URL,
        'VITE_FIREBASE_AUTH_EMULATOR_URL',
        9099
      );
      const databaseOrigin = emulatorOrigin(
        env.VITE_FIREBASE_DATABASE_EMULATOR_URL,
        'VITE_FIREBASE_DATABASE_EMULATOR_URL',
        9000
      );
      const projectId = 'demo-budget-duo';

      this.app = initializeApp({
        projectId,
        apiKey: 'budget-duo-emulator',
        authDomain: window.location.host,
        databaseURL: `${databaseOrigin}/?ns=${projectId}-default-rtdb`
      }, projectId);
      this.auth = getAuth(this.app);
      connectAuthEmulator(this.auth, authOrigin);
      if (env.VITE_FIREBASE_EMULATOR_PROXY === 'true') forceLongPolling();
    } else {
      this.app = initializeApp(liveConfig);
      this.auth = getAuth(this.app);
    }

    this.db = getDatabase(this.app);
    this.draftKey = `budgetDuoAuthDraft:${this.app.options.projectId}`;
  }

  async initializeSignIn() {
    await this.auth.authStateReady();
    if (!this.isEmulator) {
      try {
        // FirebaseUI also checks redirects, so consume the result here first.
        this.redirectCredential = await getRedirectResult(this.auth);
      } catch (error) {
        this.redirectError = error;
      }
    }
    this.ui = initializeUI({ app: this.app, auth: this.auth }, this.app.name);
  }

  user = uid => ref(this.db, `users/${uid}`);
  key = () => push(ref(this.db)).key;
  signOut = () => signOut(this.auth);
  onAuthStateChanged = callback => onAuthStateChanged(this.auth, callback);

  readBudget = uid => get(this.user(uid));
  saveBudget = (uid, budget) =>
    set(this.user(uid), { ...budget, lastSaved: serverTimestamp() });

  carryGuestBudget = (uid, budget) =>
    runTransaction(
      this.user(uid),
      current => current === null ? { ...budget, lastSaved: serverTimestamp() } : undefined,
      { applyLocally: false }
    );
}
