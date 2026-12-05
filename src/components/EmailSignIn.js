import React, { useState } from 'react';
import PropTypes from 'prop-types';
import tw from 'tailwind.macro';
import 'styled-components/macro';

import Button from './Inputs/Button';
import Input from './Inputs/Input';

const EmailSignIn = ({ firebase, budget, onSuccess }) => {
  const [mode, setMode] = useState('signIn');
  const [createdUser, setCreatedUser] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const creatingAccount = mode === 'create';
  const resettingPassword = mode === 'reset';

  const changeMode = mode => {
    setError('');
    setNotice('');
    setMode(mode);
  };

  const handleSubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get('email');
    const password = data.get('password');

    setPending(true);
    setError('');
    setNotice('');

    let user = createdUser;
    try {
      if (resettingPassword) {
        await firebase.authFn.sendPasswordResetEmail(email);
        setMode('signIn');
        setNotice(
          'If an account uses that email, you’ll receive a reset link.'
        );
        setPending(false);
        return;
      }

      if (creatingAccount) {
        if (!user) {
          const result = await firebase.authFn.createUserWithEmailAndPassword(
            email,
            password
          );
          user = result.user;
          setCreatedUser(user);
        }
        if (Object.keys(budget.incomes).length) {
          await firebase.user(user.uid).set({
            ...budget,
            lastSaved: firebase.timestamp()
          });
        }
      } else {
        await firebase.authFn.signInWithEmailAndPassword(email, password);
      }
    } catch (error) {
      if (resettingPassword && error.code === 'auth/user-not-found') {
        setMode('signIn');
        setNotice(
          'If an account uses that email, you’ll receive a reset link.'
        );
      } else if (user) {
        setError('Your account was created. Retry saving your budget.');
      } else if (resettingPassword || creatingAccount) {
        setError(error.message);
      } else {
        setError(
          'Could not sign in. Check your email and password and try again.'
        );
      }
      setPending(false);
      return;
    }

    onSuccess(creatingAccount);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={pending}
      css={tw`mx-auto w-full max-w-sm px-4`}
    >
      <h2 css={tw`text-xl text-white mb-4`}>
        {firebase.isEmulator ? 'Firebase emulator' : 'Sign in with email'}
      </h2>
      <label htmlFor="auth-email" css={tw`block text-white mb-1`}>
        Email
      </label>
      <Input
        id="auth-email"
        name="email"
        type="email"
        autoComplete="username"
        required
        disabled={pending || Boolean(createdUser)}
      />
      {!resettingPassword && (
        <>
          <label htmlFor="auth-password" css={tw`block text-white mt-3 mb-1`}>
            Password
          </label>
          <Input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={creatingAccount ? 'new-password' : 'current-password'}
            minLength={creatingAccount ? 6 : undefined}
            required
            disabled={pending || Boolean(createdUser)}
          />
        </>
      )}
      {notice && (
        <p role="status" css={tw`text-white mt-3`}>
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" css={tw`text-white mt-3`}>
          {error}
        </p>
      )}
      <div css={tw`flex flex-wrap items-center mt-4`}>
        <Button type="submit" disabled={pending}>
          {createdUser
            ? 'Retry saving budget'
            : {
                signIn: 'Sign in',
                create: 'Create account',
                reset: 'Send reset link'
              }[mode]}
        </Button>
        {!createdUser && (
          <button
            type="button"
            css={tw`ml-3 text-teal underline`}
            disabled={pending}
            onClick={() => changeMode(mode === 'signIn' ? 'create' : 'signIn')}
          >
            {mode === 'signIn'
              ? 'Create an account'
              : 'Use an existing account'}
          </button>
        )}
        {!firebase.isEmulator && mode === 'signIn' && (
          <button
            type="button"
            css={tw`ml-3 text-teal underline`}
            disabled={pending}
            onClick={() => changeMode('reset')}
          >
            Forgot password?
          </button>
        )}
      </div>
    </form>
  );
};

EmailSignIn.propTypes = {
  firebase: PropTypes.object.isRequired,
  budget: PropTypes.object.isRequired,
  onSuccess: PropTypes.func.isRequired
};

export default EmailSignIn;
