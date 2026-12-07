import React, { useState } from 'react';
import PropTypes from 'prop-types';
import tw from 'tailwind.macro';
import 'styled-components/macro';
import { connect } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave } from '@fortawesome/free-regular-svg-icons';
import { ThreeBounce } from 'styled-spinkit';
import { withTheme } from 'styled-components';

import { withFirebase } from './Firebase';
import { isDirty, isSaving } from '../actions/session';
import Button from './Inputs/Button';

const Save = ({ firebase, isSaving, onSave, theme }) => {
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
        css={tw`inline-block mr-2 w-auto sm:w-24`}
        onClick={handleSave}
        aria-label="Save"
        disabled={isSaving}
      >
        {isSaving ? (
          <ThreeBounce color={theme.colors.blue} css={tw`my-0 mx-auto`} />
        ) : (
          <>
            <FontAwesomeIcon
              icon={faSave}
              css={tw`fill-current w-4 h-4 mr-0 sm:mr-2`}
            />
            <span css={tw`hidden sm:inline-block`}>Save</span>
          </>
        )}
      </Button>
      {error && (
        <span role="alert" css={tw`text-white mr-2`}>
          Could not save. Try again.
        </span>
      )}
    </>
  );
};

Save.propTypes = {
  isSaving: PropTypes.bool.isRequired,
  firebase: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
  theme: PropTypes.object.isRequired
};

const mapDispatchToProps = dispatch => ({
  onSave: firebase =>
    dispatch(async (dispatch, getState) => {
      const { expenses, incomes, split, session } = getState();
      dispatch(isSaving(true));

      try {
        await firebase.user(session.authUser.uid).set({
          expenses,
          incomes,
          split,
          lastSaved: firebase.timestamp()
        });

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
)(withFirebase(withTheme(Save)));
