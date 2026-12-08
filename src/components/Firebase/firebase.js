import { initializeUI } from '@firebase-oss/ui-core';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  get,
  getDatabase,
  push,
  ref,
  runTransaction,
  serverTimestamp,
  set
} from 'firebase/database';

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.VITE_FIREBASE_DATABASE_URL,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID
};

export default class Firebase {
  constructor() {
    this.useOAuthRedirect = env.VITE_FIREBASE_OAUTH_REDIRECT === 'true';
    this.app = initializeApp(config);
    this.auth = getAuth(this.app);
    this.db = getDatabase(this.app);
    this.draftKey = `budgetDuoAuthDraft:${this.app.options.projectId}`;
  }

  async initializeSignIn() {
    await this.auth.authStateReady();
    try {
      // FirebaseUI also checks redirects, so consume the result here first.
      this.redirectCredential = await getRedirectResult(this.auth);
    } catch (error) {
      this.redirectError = error;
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
