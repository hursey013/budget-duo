import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave } from '@fortawesome/free-regular-svg-icons';

import { withFirebase } from './Firebase';
import { isDirty, isSaving } from '../actions/session';
import Button from './Inputs/Button';

const Save = ({ firebase, isSaving, onSave }) => {
  const [error, setError] = useState(false);
  const handleSave = async () => {
    setError(false);

    try {
      await onSave(firebase);
    } catch {
      setError(true);
    }
  };

  return (
    <>
      <Button
        className="inline-flex items-center justify-center gap-2 mr-2 w-auto sm:w-24"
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
      {error && (
        <span role="alert" className="text-white mr-2">
          Could not save. Try again.
        </span>
      )}
    </>
  );
};

Save.propTypes = {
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
        }
      } finally {
        dispatch(isSaving(false));
      }
    })
});

const mapStateToProps = ({ session }) => ({ isSaving: session.isSaving });

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(withFirebase(Save));
