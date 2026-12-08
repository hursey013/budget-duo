export const AUTH_USER_SET = 'AUTH_USER_SET';
export const IS_DIRTY = 'IS_DIRTY';
export const IS_SAVING = 'IS_SAVING';
export const IS_SAMPLE_BUDGET = 'IS_SAMPLE_BUDGET';

export const authUserSet = authUser => ({
  type: AUTH_USER_SET,
  authUser
});

export const isDirty = isDirty => ({
  type: IS_DIRTY,
  isDirty
});

export const isSaving = isSaving => ({
  type: IS_SAVING,
  isSaving
});

export const isSampleBudget = isSampleBudget => ({
  type: IS_SAMPLE_BUDGET,
  isSampleBudget
});
