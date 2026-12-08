import { useEffect, useRef, useState } from 'react';
import { createUserWithEmailAndPassword, sendPasswordResetEmail } from '@firebase-oss/ui-core';
import { Button, useUI } from '@firebase-oss/ui-react';
import { signInWithEmailAndPassword } from 'firebase/auth';

const resetNotice = 'If there’s an account for that email, we’ll send a link to reset your password.';
const modes = {
  signin: { heading: 'Sign in with email', submit: 'Sign in' },
  signup: { heading: 'Create an account', submit: 'Create account' },
  reset: { heading: 'Reset your password', submit: 'Send reset link' }
};

export default function EmailSignIn({ firebase, getGuestBudget, onSuccess, onBusy, onBack }) {
  const ui = useUI();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(null);
  const emailInput = useRef(null);
  const creatingAccount = mode === 'signup';
  const resettingPassword = mode === 'reset';

  useEffect(() => {
    emailInput.current?.focus();
  }, [mode]);

  function changeMode(next) {
    setMode(next);
    setMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password');
    const address = email.trim();
    const budget = creatingAccount ? getGuestBudget() : null;
    setPending(true);
    onBusy(true);
    setMessage(null);

    try {
      if (resettingPassword) {
        await sendPasswordResetEmail(ui, address);
        setMode('signin');
        setMessage({ text: resetNotice, role: 'status' });
        return;
      }

      const credential = creatingAccount
        ? await createUserWithEmailAndPassword(ui, address, password)
        : await signInWithEmailAndPassword(firebase.auth, address, password);
      await onSuccess(credential, budget);
    } catch (error) {
      if (resettingPassword && error.code === 'auth/user-not-found') {
        setMode('signin');
        setMessage({ text: resetNotice, role: 'status' });
      } else {
        const text = {
          signin: 'Check your email and password, then try again.',
          signup: 'Could not create the account. Check the email and password or try signing in.',
          reset: 'Could not send a reset link. Check your email and try again.'
        }[mode];
        setMessage({ text, role: 'alert' });
      }
    } finally {
      setPending(false);
      onBusy(false);
      if (resettingPassword) emailInput.current?.focus();
    }
  }

  return (
    <form className="signin-email" aria-labelledby="email-heading" aria-busy={pending} onSubmit={handleSubmit}>
      <h2 id="email-heading">{modes[mode].heading}</h2>
      <label htmlFor="auth-email">Email</label>
      <input
        ref={emailInput}
        id="auth-email"
        name="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={event => setEmail(event.target.value)}
        readOnly={pending}
        required
      />
      {!resettingPassword && (
        <>
          <label htmlFor="auth-password">Password</label>
          <input
            key={mode}
            id="auth-password"
            name="password"
            type="password"
            autoComplete={creatingAccount ? 'new-password' : 'current-password'}
            minLength={creatingAccount ? 6 : undefined}
            readOnly={pending}
            required
          />
        </>
      )}
      {message && <p role={message.role}>{message.text}</p>}
      <Button className="signin-submit" type="submit" disabled={pending}>
        {modes[mode].submit}
      </Button>
      <div className="signin-email-actions">
        {mode === 'signin' ? (
          <>
            <Button type="button" disabled={pending} onClick={() => changeMode('signup')}>
              Create an account
            </Button>
            <Button type="button" disabled={pending} onClick={() => changeMode('reset')}>
              Forgot password?
            </Button>
          </>
        ) : (
          <Button type="button" disabled={pending} onClick={() => changeMode('signin')}>
            Back to email sign in
          </Button>
        )}
        <Button type="button" disabled={pending} onClick={onBack}>
          Back to sign-in options
        </Button>
      </div>
    </form>
  );
}
