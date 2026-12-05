import React, { useState } from 'react';
import PropTypes from 'prop-types';
import tw from 'tailwind.macro';
import 'styled-components/macro';

import Button from './Inputs/Button';
import Input from './Inputs/Input';

const EmulatorSignIn = ({ firebase, budget, onSuccess }) => {
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get('email');
    const password = data.get('password');

    setPending(true);
    setError('');

    try {
      if (creatingAccount) {
        const { user } = await firebase.authFn.createUserWithEmailAndPassword(
          email,
          password
        );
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
      setError(error.message);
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
      <h2 css={tw`text-xl text-white mb-4`}>Firebase emulator</h2>
      <label htmlFor="emulator-email" css={tw`block text-white mb-1`}>
        Email
      </label>
      <Input
        id="emulator-email"
        name="email"
        type="email"
        autoComplete="username"
        required
        disabled={pending}
      />
      <label htmlFor="emulator-password" css={tw`block text-white mt-3 mb-1`}>
        Password
      </label>
      <Input
        id="emulator-password"
        name="password"
        type="password"
        autoComplete={creatingAccount ? 'new-password' : 'current-password'}
        minLength={creatingAccount ? 6 : undefined}
        required
        disabled={pending}
      />
      {error && (
        <p role="alert" css={tw`text-white mt-3`}>
          {error}
        </p>
      )}
      <div css={tw`flex flex-wrap items-center mt-4`}>
        <Button type="submit" disabled={pending}>
          {creatingAccount ? 'Create account' : 'Sign in'}
        </Button>
        <button
          type="button"
          css={tw`ml-3 text-teal underline`}
          disabled={pending}
          onClick={() => {
            setError('');
            setCreatingAccount(!creatingAccount);
          }}
        >
          {creatingAccount ? 'Use an existing account' : 'Create an account'}
        </button>
      </div>
    </form>
  );
};

EmulatorSignIn.propTypes = {
  firebase: PropTypes.object.isRequired,
  budget: PropTypes.object.isRequired,
  onSuccess: PropTypes.func.isRequired
};

export default EmulatorSignIn;
