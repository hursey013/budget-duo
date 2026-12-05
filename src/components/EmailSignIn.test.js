import React from 'react';
import { shallow } from 'enzyme';

import EmailSignIn from './EmailSignIn';

it('signs in an existing email account without looking up its providers', async () => {
  const authFn = {
    signInWithEmailAndPassword: jest.fn().mockResolvedValue({}),
    fetchSignInMethodsForEmail: jest.fn().mockResolvedValue([]),
    createUserWithEmailAndPassword: jest.fn()
  };
  const onSuccess = jest.fn();
  const wrapper = shallow(
    <EmailSignIn
      firebase={{ authFn }}
      budget={{ incomes: {} }}
      onSuccess={onSuccess}
    />
  );
  const form = document.createElement('form');
  form.innerHTML =
    '<input name="email" value="test@example.test"><input name="password" value="test-password">';

  await wrapper.prop('onSubmit')({
    preventDefault: jest.fn(),
    currentTarget: form
  });

  expect(authFn.signInWithEmailAndPassword).toHaveBeenCalledWith(
    'test@example.test',
    'test-password'
  );
  expect(authFn.fetchSignInMethodsForEmail).not.toHaveBeenCalled();
  expect(authFn.createUserWithEmailAndPassword).not.toHaveBeenCalled();
  expect(onSuccess).toHaveBeenCalledWith(false);
});
