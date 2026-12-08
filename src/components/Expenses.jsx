import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { faTrashAlt } from '@fortawesome/free-regular-svg-icons';
import TransitionGroup from './TransitionGroup';

import { withFirebase } from './Firebase';
import { addExpense, updateExpense, deleteExpense } from '../actions/expenses';
import Button from './Inputs/Button';
import Label from './Label';
import Text from './Inputs/Text';
import Currency from './Inputs/Currency';
import Select from './Inputs/Select';

const Row = ({ className, ...props }) => (
  <div {...props} className={`flex items-center ${className}`} />
);

const Expenses = ({
  incomes,
  expenses,
  split,
  firebase,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense
}) => {
  const handleAdd = () => {
    const key = firebase.key();
    const payer = Object.keys(incomes).sort()[0];

    onAddExpense({ key, payer });
  };

  const handleUpdate = (key, e) => {
    onUpdateExpense(key, {
      [e.target.name]: e.target.value
    });
  };

  const handleValueUpdate = (key, value) => {
    onUpdateExpense(key, { value: value ?? null });
  };

  const handleDelete = key => {
    onDeleteExpense(key);
  };

  const isAdhoc = split === 'adhoc';

  return (
    <>
      <h3 className="text-white text-2xl font-normal mb-4">Monthly expenses</h3>
      <Row className="-mx-2 mb-2">
        <Label className={isAdhoc ? 'w-4/12 px-2' : 'w-7/12 px-2'}>
          Description
        </Label>
        {isAdhoc && <Label className="w-3/12 px-2">Who pays</Label>}
        <Label className="w-4/12 px-2 text-right mr-auto">Cost</Label>
      </Row>
      <TransitionGroup>
        {Object.keys(expenses)
          .sort()
          .map(key => (
            <Row className="-mx-2 mb-4" key={key}>
              <div className={isAdhoc ? 'w-4/12 px-2' : 'w-7/12 px-2'}>
                <Text
                  name="name"
                  onChange={e => handleUpdate(key, e)}
                  value={expenses[key].name}
                />
              </div>
              {isAdhoc && (
                <div className="w-3/12 px-2">
                  <Select
                    name="payer"
                    options={Object.keys(incomes)
                      .sort()
                      .map(key => ({
                        name: incomes[key].name,
                        value: key
                      }))}
                    onChange={e => handleUpdate(key, e)}
                    value={expenses[key].payer}
                  />
                </div>
              )}
              <div className="w-4/12 px-2">
                <Currency
                  onValueChange={values =>
                    handleValueUpdate(key, values.floatValue)
                  }
                  value={expenses[key].value}
                />
              </div>
              <div className="w-1/12 px-1">
                {Object.keys(expenses).length > 1 && (
                  <button
                    title="Delete expense"
                    onClick={() => handleDelete(key)}
                  >
                    <FontAwesomeIcon
                      icon={faTrashAlt}
                      className="text-teal fill-current w-4 h-4 hover:text-teal-light"
                    />
                  </button>
                )}
              </div>
            </Row>
          ))}
      </TransitionGroup>
      <Button onClick={handleAdd} $outline>
        <FontAwesomeIcon
          icon={faPlus}
          className="text-teal fill-current w-3 h-3 mr-1"
        />
        Add expense
      </Button>
    </>
  );
};

Expenses.propTypes = {
  expenses: PropTypes.object.isRequired,
  incomes: PropTypes.object.isRequired,
  split: PropTypes.string.isRequired,
  firebase: PropTypes.object.isRequired,
  onAddExpense: PropTypes.func.isRequired,
  onUpdateExpense: PropTypes.func.isRequired,
  onDeleteExpense: PropTypes.func.isRequired
};

const mapDispatchToProps = dispatch => ({
  onAddExpense: obj => dispatch(addExpense(obj)),
  onUpdateExpense: (key, obj) => {
    dispatch(updateExpense(key, obj));
  },
  onDeleteExpense: key => dispatch(deleteExpense(key))
});

const mapStateToProps = ({ incomes, expenses, split }) => ({
  incomes,
  expenses,
  split
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(withFirebase(Expenses));
