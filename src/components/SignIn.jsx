import { useEffect, useRef, useState } from 'react';
import {
  Button,
  FirebaseUIProvider,
  GoogleLogo
} from '@firebase-oss/ui-react';
import { faTwitter } from '@fortawesome/free-brands-svg-icons';
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  getAdditionalUserInfo,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  TwitterAuthProvider
} from 'firebase/auth';
import { useStore } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import { restoreGuestBudget } from '../actions/shared';
import { isDirty } from '../actions/session';
import logo from '../images/logo.svg';
import EmailSignIn from './EmailSignIn';
import { withFirebase } from './Firebase';
import './SignIn.css';

const TwitterLogo = props => <FontAwesomeIcon icon={faTwitter} {...props} />;

const providers = [
  { name: 'Google', theme: 'google', Icon: GoogleLogo, Provider: GoogleAuthProvider },
  { name: 'Twitter', theme: 'twitter', Icon: TwitterLogo, Provider: TwitterAuthProvider }
];

const accountConflict = new Set([
  'auth/account-exists-with-different-credential',
  'auth/credential-already-in-use',
  'auth/email-already-in-use',
  'auth/provider-already-linked'
]);

function providerError(error, redirect = false) {
  if (accountConflict.has(error.code)) {
    return 'This account uses a different sign-in method. Choose the method you originally used to access your saved budget.';
  }
  if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(error.code)) {
    return 'Sign-in was canceled. Choose a sign-in method to try again.';
  }
  if (error.code === 'auth/popup-blocked') {
    return 'Allow pop-ups for BudgetDuo, then try again.';
  }
  return redirect
    ? 'Could not finish signing in after returning from the provider. Try again.'
    : 'Could not sign in with that provider. Try again.';
}

function readDraft(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeDraft(key, draft) {
  try {
    if (draft) sessionStorage.setItem(key, JSON.stringify(draft));
    else sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function SignInScreen({ firebase }) {
  const store = useStore();
  const navigate = useNavigate();
  const [showEmail, setShowEmail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [pendingBudget, setPendingBudget] = useState(null);
  const returnFocus = useRef(false);
  const emailChoice = useRef(null);
  const checkedRedirect = useRef(false);

  function guestBudget() {
    const { incomes, expenses, split, session } = store.getState();
    if (session.authUser || firebase.auth.currentUser || !Object.keys(incomes).length) {
      return null;
    }
    return { incomes, expenses, split };
  }

  function goHome() {
    writeDraft(firebase.draftKey, null);
    store.dispatch(isDirty(false));
    navigate('/', { replace: true });
  }

  async function saveGuestBudget(draft) {
    setBusy(true);
    setMessage('');
    try {
      if (firebase.auth.currentUser?.uid !== draft.uid) {
        writeDraft(firebase.draftKey, null);
        setPendingBudget(null);
        setMessage('Your session changed. Sign in again to continue.');
        return;
      }
      await firebase.carryGuestBudget(draft.uid, draft.budget);
      goHome();
    } catch {
      setPendingBudget(draft);
      setMessage('You’re signed in. Your guest budget could not be saved. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function completeSignIn(credential, budget) {
    if (budget && getAdditionalUserInfo(credential)?.isNewUser) {
      const draft = { uid: credential.user.uid, budget };
      writeDraft(firebase.draftKey, draft);
      await saveGuestBudget(draft);
    } else {
      goHome();
    }
  }

  useEffect(() => {
    if (checkedRedirect.current) return;
    checkedRedirect.current = true;

    const draft = readDraft(firebase.draftKey);
    const { redirectCredential, redirectError, auth } = firebase;
    firebase.redirectCredential = null;
    firebase.redirectError = null;
    if (draft?.uid && draft.uid === auth.currentUser?.uid) {
      void saveGuestBudget(draft);
    } else if (redirectCredential) {
      void completeSignIn(redirectCredential, draft?.redirect ? draft.budget : null);
    } else if (redirectError || draft?.redirect) {
      writeDraft(firebase.draftKey, null);
      if (draft?.budget && !auth.currentUser) store.dispatch(restoreGuestBudget(draft.budget));
      setMessage(providerError(redirectError ?? { code: 'auth/user-cancelled' }, true));
    } else {
      writeDraft(firebase.draftKey, null);
      if (auth.currentUser) goHome();
    }
  });

  useEffect(() => {
    if (!showEmail && returnFocus.current) {
      emailChoice.current?.focus();
      returnFocus.current = false;
    }
  }, [showEmail]);

  async function chooseProvider(Provider) {
    const budget = guestBudget();
    const provider = new Provider();
    setMessage('');
    setBusy(true);
    try {
      if (firebase.useOAuthRedirect) {
        if (!writeDraft(firebase.draftKey, { redirect: true, budget })) {
          setMessage('Allow session storage for BudgetDuo, then try again.');
          return;
        }
        await signInWithRedirect(firebase.auth, provider);
      } else {
        const credential = await signInWithPopup(firebase.auth, provider);
        await completeSignIn(credential, budget);
      }
    } catch (error) {
      if (firebase.useOAuthRedirect) writeDraft(firebase.draftKey, null);
      setMessage(providerError(error));
    } finally {
      setBusy(false);
    }
  }

  const locked = busy || Boolean(pendingBudget);

  return (
    <main className="signin-page" aria-label="BudgetDuo sign in">
      <h1 className="signin-logo">
        {locked ? (
          <img src={logo} width="142" height="24" alt="BudgetDuo" />
        ) : (
          <Link to="/" aria-label="BudgetDuo home">
            <img src={logo} width="142" height="24" alt="BudgetDuo" />
          </Link>
        )}
      </h1>
      {pendingBudget ? (
        <div className="signin-feedback" aria-busy={busy}>
          <p role="alert">{message}</p>
          <Button type="button" disabled={busy} onClick={() => saveGuestBudget(pendingBudget)}>
            Retry saving budget
          </Button>
        </div>
      ) : showEmail ? (
        <EmailSignIn
          firebase={firebase}
          getGuestBudget={guestBudget}
          onSuccess={completeSignIn}
          onBusy={setBusy}
          onBack={() => {
            returnFocus.current = true;
            setShowEmail(false);
          }}
        />
      ) : (
        <section className="signin-chooser" aria-label="Sign-in methods" aria-busy={busy}>
          {providers.map(({ name, theme, Icon, Provider }) => (
            <Button
              key={theme}
              type="button"
              className={`signin-provider signin-provider--${theme}`}
              disabled={busy}
              onClick={() => chooseProvider(Provider)}
            >
              <Icon aria-hidden="true" focusable="false" />
              Sign in with {name}
            </Button>
          ))}
          <Button
            ref={emailChoice}
            type="button"
            className="signin-provider signin-provider--email"
            disabled={busy}
            onClick={() => {
              setMessage('');
              setShowEmail(true);
            }}
          >
            <FontAwesomeIcon icon={faEnvelope} aria-hidden="true" />
            Sign in with email
          </Button>
          {message && <p className="signin-feedback" role="alert">{message}</p>}
        </section>
      )}
    </main>
  );
}

function SignIn({ firebase }) {
  return (
    <FirebaseUIProvider ui={firebase.ui}>
      <SignInScreen firebase={firebase} />
    </FirebaseUIProvider>
  );
}

export default withFirebase(SignIn);
