import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, vi } from 'vitest';
import { Provider } from 'react-redux';

import { receiveIncomes, updateIncome } from '../actions/incomes';
import { authUserSet } from '../actions/session';
import configureStore from '../store';
import { FirebaseContext } from './Firebase';
import Save from './Save';

function setup(saveBudget = vi.fn().mockResolvedValue(undefined)) {
  const store = configureStore();
  store.dispatch(authUserSet({ uid: 'test-user' }));
  store.dispatch(receiveIncomes({ you: { name: 'You', value: 40000 } }));
  store.dispatch(updateIncome('you', 50000));
  render(
    <Provider store={store}>
      <FirebaseContext.Provider value={{ saveBudget }}>
        <Save />
      </FirebaseContext.Provider>
    </Provider>
  );
  return { store, user: userEvent.setup(), saveBudget };
}

afterEach(cleanup);

it('confirms when the latest budget is saved and clears the message after another edit', async () => {
  const { store, user, saveBudget } = setup();
  expect(screen.getByRole('status').textContent).toBe('Changes not saved yet');

  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Budget saved.')).toBeTruthy();
  expect(saveBudget).toHaveBeenCalledWith(
    'test-user',
    expect.objectContaining({ incomes: { you: { name: 'You', value: 50000 } } })
  );

  act(() => store.dispatch(updateIncome('you', 60000)));
  expect(screen.getByRole('status').textContent).toBe('Changes not saved yet');
});

it('keeps the unsaved message when a save completes after a newer edit', async () => {
  let finishSave;
  const saveBudget = vi.fn(() => new Promise(resolve => {
    finishSave = resolve;
  }));
  const { store, user } = setup(saveBudget);

  await user.click(screen.getByRole('button', { name: 'Save' }));
  act(() => store.dispatch(updateIncome('you', 60000)));
  await act(async () => finishSave());

  expect(screen.getByRole('status').textContent).toBe('Changes not saved yet');
  expect(screen.queryByText('Budget saved.')).toBeNull();
});

it('shows an error and preserves the edits when a save fails', async () => {
  const { store, user } = setup(vi.fn().mockRejectedValue(new Error('Write failed')));
  await user.click(screen.getByRole('button', { name: 'Save' }));

  expect((await screen.findByRole('alert')).textContent).toBe('We couldn’t save your budget. Try again.');
  expect(store.getState().session.isDirty).toBe(true);
  expect(screen.queryByText('Budget saved.')).toBeNull();
});
