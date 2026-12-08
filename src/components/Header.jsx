import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOutAlt } from '@fortawesome/free-solid-svg-icons';

import { withFirebase } from './Firebase';
import * as ROUTES from '../constants/routes';
import logo from '../images/logo.svg';
import Button from './Inputs/Button';
import Save from './Save';

const Text = props => <span {...props} className="hidden lg:inline-block mr-2 italic text-white" />;

const NavigationAuth = ({ firebase }) => (
  <>
    <Save />
    <Button
      onClick={firebase.signOut}
      $outline
      aria-label="Sign out"
      className="col-start-3 row-start-1 justify-center gap-2 lg:col-start-4"
    >
      <FontAwesomeIcon
        icon={faSignOutAlt}
        className="fill-current w-4 h-4 shrink-0"
      />
      <span className="hidden sm:inline-block">Sign out</span>
    </Button>
  </>
);

const NavigationNonAuth = () => (
  <div>
    <Text>Sign in to save</Text>
    <Button as={Link} to={ROUTES.SIGN_IN} className="inline-block">
      Sign in
    </Button>
  </div>
);

const Header = ({ session, firebase }) => (
  <header className={`mb-4 items-center lg:mb-8 ${session.authUser
    ? 'grid grid-cols-[minmax(0,1fr)_auto_auto] gap-x-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,auto)_auto_auto]'
    : 'flex justify-between'}`}>
    <h1 className="col-start-1 row-start-1">
      <Link to={ROUTES.HOME}>
        <img src={logo} width="142" height="24" alt="BudgetDuo" />
      </Link>
    </h1>
    {session.authUser ? (
      <NavigationAuth key={session.authUser.uid} firebase={firebase} />
    ) : (
      <NavigationNonAuth />
    )}
  </header>
);

Header.propTypes = {
  session: PropTypes.object.isRequired,
  firebase: PropTypes.object.isRequired
};

const mapStateToProps = ({ session }) => ({
  session
});

export default connect(mapStateToProps)(withFirebase(Header));
