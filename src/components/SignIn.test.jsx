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
  getAdditionalUserInfo: vi.fn(),
  signInWithPopup: vi.fn(),
  signInWithRedirect: vi.fn()
}));
vi.mock('@firebase-oss/ui-react', () => ({
  Button: props => <button {...props} />,
  FirebaseUIProvider: ({ children }) => children,
  GoogleLogo: () => null,
  useUI: () => null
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

it('opens the email form by keyboard and returns focus to the email choice', async () => {
  const { user } = setup();
  expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual([
    'Sign in with Google',
    'Sign in with email'
  ]);

  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('link', { name: 'BudgetDuo home' }));
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Sign in with Google' }));
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Sign in with email' }));
  await user.keyboard('{Enter}');
  expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Email' }));

  await user.click(screen.getByRole('button', { name: 'Back to sign-in options' }));
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Sign in with email' }));
});

it('returns to the chooser after OAuth cancellation', async () => {
  signInWithPopup.mockRejectedValue({ code: 'auth/popup-closed-by-user' });
  const { firebase, user } = setup();

  await user.click(screen.getByRole('button', { name: 'Sign in with Google' }));

  expect((await screen.findByRole('alert')).textContent).toMatch(/Sign-in was canceled/);
  expect(screen.getByRole('button', { name: 'Sign in with email' }).disabled).toBe(false);
  expect(firebase.carryGuestBudget).not.toHaveBeenCalled();
});

it('suggests an existing email sign-in after a Google conflict without writing a budget', async () => {
  signInWithPopup.mockRejectedValue({ code: 'auth/account-exists-with-different-credential' });
  const { firebase, user } = setup();

  await user.click(screen.getByRole('button', { name: 'Sign in with Google' }));

  expect((await screen.findByRole('alert')).textContent).toMatch(/If you already use an email and password/);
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

  expect((await screen.findByRole('alert')).textContent).toMatch(/Google sign-in didn’t finish/);
  expect(store.getState().incomes).toEqual(budget.incomes);
  expect(sessionStorage.getItem(draftKey)).toBeNull();
  expect(firebase.carryGuestBudget).not.toHaveBeenCalled();
});
