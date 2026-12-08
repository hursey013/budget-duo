import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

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
    const { authUser, firebase } = this.props;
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
            <Incomes />
            <Expenses />
          </Column>
          <Column>
            <div className="bg-white rounded-lg shadow-sm p-4 lg:p-8 mb-8">
              <Split />
              <Report />
            </div>
            <h3 className="text-white text-lg font-bold mb-2">What now?</h3>
            <p className="text-white mb-8">
              Talk with your partner about which method of splitting expenses
              works best for you. Once you've chosen a method, consider creating
              a shared checking account, depositing your contributions from each
              paycheck, and paying bills using your new account for complete
              automation.
            </p>
            <Footer />
          </Column>
        </main>
      </div>
    );
  }
}

Home.propTypes = {
  authUser: PropTypes.object,
  firebase: PropTypes.object.isRequired
};

const mapDispatchToProps = dispatch => ({
  onHandleFirebaseData: (uid, firebase) =>
    dispatch(handleFirebaseData(uid, firebase)),
  onHandleSampleData: firebase => dispatch(handleSampleData(firebase))
});

const mapStateToProps = ({ session, incomes }) => ({
  hasBudget: Object.keys(incomes).length > 0,
  authUser: session.authUser
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(withFirebase(withLeaveWarning(Home)));
