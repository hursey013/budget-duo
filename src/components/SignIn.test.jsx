import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { signInWithPopup } from 'firebase/auth';

import { FirebaseContext } from './Firebase';
import SignIn from './SignIn';
import configureStore from '../store';

vi.mock('firebase/auth', () => ({
  GoogleAuthProvider: class {},
  TwitterAuthProvider: class {},
  getAdditionalUserInfo: vi.fn(),
  signInWithPopup: vi.fn(),
  signInWithRedirect: vi.fn()
}));
vi.mock('@firebase-oss/ui-react', () => ({
  Button: props => <button {...props} />,
  FirebaseUIProvider: ({ children }) => children,
  GoogleLogo: () => null
}));

function setup(overrides = {}) {
  const firebase = {
    auth: { currentUser: null },
    carryGuestBudget: vi.fn(),
    draftKey: 'budgetDuoAuthDraft:test',
    ...overrides
  };
  const store = configureStore();
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <FirebaseContext.Provider value={firebase}>
        <MemoryRouter initialEntries={['/signin']}>
          <SignIn />
        </MemoryRouter>
      </FirebaseContext.Provider>
    </Provider>
  );
  return { firebase, store, user };
}

beforeEach(() => {
  sessionStorage.clear();
  vi.resetAllMocks();
});
afterEach(cleanup);

it('returns to the chooser after OAuth cancellation', async () => {
  signInWithPopup.mockRejectedValue({ code: 'auth/popup-closed-by-user' });
  const { firebase, user } = setup();

  await user.click(screen.getByRole('button', { name: 'Sign in with Google' }));

  expect((await screen.findByRole('alert')).textContent).toMatch(/Sign-in was canceled/);
  expect(screen.getByRole('button', { name: 'Sign in with email' }).disabled).toBe(false);
  expect(firebase.carryGuestBudget).not.toHaveBeenCalled();
});

it('directs an OAuth conflict to the original sign-in method without writing a budget', async () => {
  signInWithPopup.mockRejectedValue({ code: 'auth/account-exists-with-different-credential' });
  const { firebase, user } = setup();

  await user.click(screen.getByRole('button', { name: 'Sign in with Twitter' }));

  expect((await screen.findByRole('alert')).textContent).toMatch(/originally used/);
  expect(firebase.carryGuestBudget).not.toHaveBeenCalled();
});

it('restores guest edits when a provider redirect returns an error', async () => {
  const budget = { incomes: { guest: { name: 'Guest', value: 50 } }, expenses: {}, split: 'half' };
  const draftKey = 'budgetDuoAuthDraft:test';
  sessionStorage.setItem(draftKey, JSON.stringify({ redirect: true, budget }));
  const { firebase, store } = setup({
    draftKey,
    redirectError: { code: 'auth/web-storage-unsupported' }
  });

  expect((await screen.findByRole('alert')).textContent).toMatch(/Could not finish signing in/);
  expect(store.getState().incomes).toEqual(budget.incomes);
  expect(sessionStorage.getItem(draftKey)).toBeNull();
  expect(firebase.carryGuestBudget).not.toHaveBeenCalled();
});
