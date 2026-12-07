import app from 'firebase/app';
import 'firebase/auth';
import 'firebase/database';

const liveConfig = {
  apiKey: process.env.REACT_APP_API_KEY,
  authDomain: process.env.REACT_APP_AUTH_DOMAIN,
  databaseURL: process.env.REACT_APP_DATABASE_URL,
  projectId: process.env.REACT_APP_PROJECT_ID,
  storageBucket: process.env.REACT_APP_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_APP_ID,
  measurementId: process.env.REACT_APP_MEASUREMENT_ID
};

export const useFirebaseEmulators =
  process.env.NODE_ENV === 'development' &&
  process.env.REACT_APP_USE_FIREBASE_EMULATORS === 'true';

const emulatorOrigin = (value, name, defaultPort) => {
  if (process.env.REACT_APP_FIREBASE_EMULATOR_PROXY === 'true') {
    return window.location.origin;
  }

  try {
    const url = new URL(value || window.location.origin);
    if (!value) {
      url.port = defaultPort;
    }
    if (
      url.protocol === 'https:' ||
      (url.protocol === 'http:' && window.location.protocol === 'http:')
    ) {
      return url.origin;
    }
  } catch (error) {
    if (!(error instanceof TypeError)) {
      throw error;
    }
  }

  throw new Error(`Set ${name} to a valid emulator URL for this page.`);
};

class Firebase {
  constructor() {
    this.isEmulator = useFirebaseEmulators;
    let firebaseApp;
    let authOrigin;

    if (useFirebaseEmulators) {
      authOrigin = emulatorOrigin(
        process.env.REACT_APP_FIREBASE_AUTH_EMULATOR_URL,
        'REACT_APP_FIREBASE_AUTH_EMULATOR_URL',
        9099
      );
      const databaseOrigin = emulatorOrigin(
        process.env.REACT_APP_FIREBASE_DATABASE_EMULATOR_URL,
        'REACT_APP_FIREBASE_DATABASE_EMULATOR_URL',
        9000
      );
      const projectId = 'demo-budget-duo';
      firebaseApp = app.initializeApp(
        {
          projectId,
          apiKey: 'budget-duo-emulator',
          databaseURL: `${databaseOrigin}/?ns=${projectId}-default-rtdb`
        },
        projectId
      );
    } else {
      firebaseApp = app.initializeApp(liveConfig);
    }

    this.auth = app.auth;
    this.authFn = firebaseApp.auth();
    if (useFirebaseEmulators) {
      this.authFn.useEmulator(authOrigin);
      if (process.env.REACT_APP_FIREBASE_EMULATOR_PROXY === 'true') {
        app.database.INTERNAL.forceLongPolling();
      }
    }
    this.db = app.database;
    this.dbFn = firebaseApp.database();
  }

  user = uid => this.dbFn.ref(`users/${uid}`);
  key = () => this.dbFn.ref().push().key;
  timestamp = () => this.db.ServerValue.TIMESTAMP;
  signOut = () => this.authFn.signOut();
  onAuthStateChanged = authUser => this.authFn.onAuthStateChanged(authUser);
}

export default Firebase;
