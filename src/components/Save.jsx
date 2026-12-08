import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave } from '@fortawesome/free-regular-svg-icons';

import { withFirebase } from './Firebase';
import { isDirty, isSaving } from '../actions/session';
import Button from './Inputs/Button';

const feedbackClass = 'col-span-full row-start-2 mt-1 text-right text-sm text-white ' +
  'lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0';

const Save = ({ firebase, isDirty: hasUnsavedChanges, isSaving, onSave }) => {
  const [result, setResult] = useState(null);
  const handleSave = async () => {
    setResult(null);

    try {
      if (await onSave(firebase)) setResult('saved');
    } catch {
      setResult('failed');
    }
  };

  let status = '';
  if (result !== 'failed') {
    if (hasUnsavedChanges) status = 'Changes not saved yet';
    else if (result === 'saved') status = 'Budget saved.';
  }

  return (
    <>
      <Button
        className="col-start-2 row-start-1 inline-flex items-center justify-center gap-2 sm:w-24 lg:col-start-3"
        onClick={handleSave}
        aria-label="Save"
        disabled={isSaving}
      >
        {isSaving ? (
          <span role="status">Saving…</span>
        ) : (
          <>
            <FontAwesomeIcon
              icon={faSave}
              className="fill-current w-4 h-4 shrink-0"
            />
            <span className="hidden sm:inline-block">Save</span>
          </>
        )}
      </Button>
      <p role="status" className={status ? feedbackClass : 'sr-only'}>{status}</p>
      {result === 'failed' && (
        <p role="alert" className={feedbackClass}>
          We couldn’t save your budget. Try again.
        </p>
      )}
    </>
  );
};

Save.propTypes = {
  isDirty: PropTypes.bool.isRequired,
  isSaving: PropTypes.bool.isRequired,
  firebase: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired
};

const mapDispatchToProps = dispatch => ({
  onSave: firebase =>
    dispatch(async (dispatch, getState) => {
      const { expenses, incomes, split, session } = getState();
      dispatch(isSaving(true));

      try {
        await firebase.saveBudget(session.authUser.uid, { expenses, incomes, split });

        const current = getState();
        if (
          current.expenses === expenses &&
          current.incomes === incomes &&
          current.split === split &&
          current.session.authUser === session.authUser
        ) {
          dispatch(isDirty(false));
          return true;
        }
        return false;
      } finally {
        dispatch(isSaving(false));
      }
    })
});

const mapStateToProps = ({ session }) => ({
  isDirty: session.isDirty,
  isSaving: session.isSaving
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(withFirebase(Save));
