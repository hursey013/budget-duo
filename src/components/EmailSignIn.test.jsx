import { randomUUID } from 'node:crypto';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi } from 'vitest';
import * as firebaseAuth from 'firebase/auth';
import * as firebaseUI from '@firebase-oss/ui-core';

import EmailSignIn from './EmailSignIn';

vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: vi.fn(),
  fetchSignInMethodsForEmail: vi.fn()
}));
vi.mock('@firebase-oss/ui-core', () => ({
  createUserWithEmailAndPassword: vi.fn(),
  sendPasswordResetEmail: vi.fn()
}));
vi.mock('@firebase-oss/ui-react', () => ({
  Button: props => <button {...props} />,
  useUI: () => 'firebase-ui'
}));

const auth = {};
const password = randomUUID();
const credential = { user: { uid: 'existing-user' } };
const budget = { incomes: { a: { value: 10 } } };

function setup() {
  const onSuccess = vi.fn();
  const user = userEvent.setup();
  render(
    <EmailSignIn
      firebase={{ auth }}
      getGuestBudget={() => budget}
      onSuccess={onSuccess}
      onBusy={() => {}}
      onBack={() => {}}
    />
  );
  return { user, onSuccess };
}

async function fillPasswordForm(user) {
  await user.type(screen.getByLabelText('Email'), 'test@example.test');
  await user.type(screen.getByLabelText('Password'), password);
}

beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

it('signs in the existing user directly, without provider discovery or account creation', async () => {
  firebaseAuth.signInWithEmailAndPassword.mockResolvedValue(credential);
  const { user, onSuccess } = setup();
  await fillPasswordForm(user);
  await user.click(screen.getByRole('button', { name: 'Sign in', exact: true }));

  await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(credential, null));
  expect(firebaseAuth.signInWithEmailAndPassword).toHaveBeenCalledWith(
    auth, 'test@example.test', password
  );
  expect(firebaseAuth.fetchSignInMethodsForEmail).not.toHaveBeenCalled();
  expect(firebaseUI.createUserWithEmailAndPassword).not.toHaveBeenCalled();
});

it.each(['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password'])(
  'shows the same sign-in error for %s',
  async code => {
    firebaseAuth.signInWithEmailAndPassword.mockRejectedValue({ code });
    const { user, onSuccess } = setup();
    await fillPasswordForm(user);
    const submit = screen.getByRole('button', { name: 'Sign in', exact: true });
    await user.click(submit);

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Could not sign in. Check your email and password and try again.'
    );
    expect(submit.disabled).toBe(false);
    expect(firebaseAuth.fetchSignInMethodsForEmail).not.toHaveBeenCalled();
    expect(firebaseUI.createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  }
);

it('creates an account only after the user selects signup', async () => {
  firebaseUI.createUserWithEmailAndPassword.mockResolvedValue(credential);
  const { user, onSuccess } = setup();
  await user.click(screen.getByRole('button', { name: 'Create an account' }));
  await fillPasswordForm(user);
  await user.click(screen.getByRole('button', { name: 'Create account', exact: true }));

  await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(credential, budget));
  expect(firebaseUI.createUserWithEmailAndPassword).toHaveBeenCalledWith(
    'firebase-ui', 'test@example.test', password
  );
});

it('gives the same reset acknowledgement when the email is unknown', async () => {
  firebaseUI.sendPasswordResetEmail.mockRejectedValue({ code: 'auth/user-not-found' });
  const { user, onSuccess } = setup();
  await user.click(screen.getByRole('button', { name: 'Forgot password?' }));
  expect(screen.queryByLabelText('Password')).toBeNull();
  await user.type(screen.getByLabelText('Email'), 'test@example.test');
  await user.click(screen.getByRole('button', { name: 'Send reset link' }));

  expect((await screen.findByRole('status')).textContent).toMatch(/If an account uses that email/);
  expect(onSuccess).not.toHaveBeenCalled();
});
