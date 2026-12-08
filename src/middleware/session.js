import { UPDATE_SPLIT } from '../actions/split';
import { UPDATE_INCOME } from '../actions/incomes';
import { ADD_EXPENSE, UPDATE_EXPENSE, DELETE_EXPENSE } from '../actions/expenses';
import { isDirty, isSampleBudget } from '../actions/session';

const inputActions = [UPDATE_INCOME, ADD_EXPENSE, UPDATE_EXPENSE, DELETE_EXPENSE];

export const session = ({ dispatch, getState }) => next => action => {
  const updatesInput = inputActions.includes(action.type);
  const current = getState().session;

  if (updatesInput && current.isSampleBudget) {
    dispatch(isSampleBudget(false));
  }
  if ((updatesInput || action.type === UPDATE_SPLIT) && !current.isDirty) {
    dispatch(isDirty(true));
  }

  return next(action);
};
