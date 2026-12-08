import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { withFirebase } from './Firebase';
import { handleSampleData, handleFirebaseData } from '../actions/shared';
import withLeaveWarning from './withLeaveWarning';
import Header from './Header';
import Incomes from './Incomes';
import Expenses from './Expenses';
import Split from './Split';
import Report from './Report';
import Footer from './Footer';
import Button from './Inputs/Button';

const Column = ({ children }) => (
  <div className="w-full lg:w-1/2 px-8 mb-8 lg:mb-0">{children}</div>
);

class Home extends Component {
  state = { loadedUser: null, loadFailed: false };

  componentDidMount() {
    const { authUser, firebase, hasBudget, onHandleSampleData } = this.props;
    if (authUser) {
      this.loadBudget();
    } else if (!hasBudget) {
      onHandleSampleData(firebase);
    }
  }

  componentDidUpdate(prevProps) {
    const { authUser, firebase, onHandleSampleData } = this.props;
    if (authUser === prevProps.authUser) {
      return;
    }

    if (authUser) {
      this.loadBudget();
    } else {
      this.budgetRequest = null;
      this.setState({ loadedUser: null, loadFailed: false });
      onHandleSampleData(firebase);
    }
  }

  componentWillUnmount() {
    this.budgetRequest = null;
  }

  loadBudget = async () => {
    const { authUser, firebase, onHandleFirebaseData } = this.props;
    this.setState({ loadFailed: false });
    const request = onHandleFirebaseData(authUser.uid, firebase);
    this.budgetRequest = request;

    try {
      await request;
      if (this.budgetRequest === request) {
        this.setState({ loadedUser: authUser });
      }
    } catch {
      if (this.budgetRequest === request) {
        this.setState({ loadFailed: true });
      }
    }
  };

  render() {
    const { authUser, firebase, isSampleBudget } = this.props;
    const { loadedUser, loadFailed } = this.state;
    if (authUser && loadedUser !== authUser) {
      return (
        <main className="container text-white">
          {loadFailed ? (
            <>
              <p role="alert">Could not load your budget.</p>
              <Button onClick={this.loadBudget}>Try again</Button>
            </>
          ) : (
            <p role="status">Loading your budget…</p>
          )}
          <Button onClick={firebase.signOut} $outline className="mt-2">
            Sign out
          </Button>
        </main>
      );
    }

    return (
      <div className="container py-4 lg:py-8 overflow-hidden">
        <Header />
        <main className="flex flex-wrap -mx-8">
          <Column>
            <h2 className="text-white text-3xl font-bold mt-8">
              What's your share?
            </h2>
            <p className="text-white text-xl font-light max-w-md">
              Calculate how much you and your partner should contribute towards
              shared household expenses.
            </p>
            {isSampleBudget && (
              <p className="mt-3 text-sm text-white">
                Try this sample budget or enter your own numbers.
              </p>
            )}
            <Incomes />
            <Expenses />
          </Column>
          <Column>
            <div className="bg-white rounded-lg shadow-sm p-4 lg:p-8 mb-8">
              <Split />
              <Report />
              <section
                aria-labelledby="set-aside-heading"
                className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 rounded-md bg-grey-light px-4 py-3 text-blue"
              >
                <FontAwesomeIcon
                  icon={faLightbulb}
                  widthAuto
                  className="mt-1 text-sm text-teal-dark"
                  aria-hidden="true"
                />
                <div>
                  <h3 id="set-aside-heading" className="mb-1 font-semibold">Plan what to set aside</h3>
                  <p className="max-w-[52ch] text-sm text-pretty">
                    Compare the split options together. Use your monthly shares to plan
                    what each of you can set aside.
                  </p>
                </div>
              </section>
            </div>
            <Footer />
          </Column>
        </main>
      </div>
    );
  }
}

Home.propTypes = {
  authUser: PropTypes.object,
  isSampleBudget: PropTypes.bool.isRequired,
  firebase: PropTypes.object.isRequired
};

const mapDispatchToProps = dispatch => ({
  onHandleFirebaseData: (uid, firebase) =>
    dispatch(handleFirebaseData(uid, firebase)),
  onHandleSampleData: firebase => dispatch(handleSampleData(firebase))
});

const mapStateToProps = ({ session, incomes }) => ({
  hasBudget: Object.keys(incomes).length > 0,
  authUser: session.authUser,
  isSampleBudget: session.isSampleBudget
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(withFirebase(withLeaveWarning(Home)));
