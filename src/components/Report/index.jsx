import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withTheme } from 'styled-components';

import {
  calculatePercentage,
  calculateAmount,
  totalValues
} from '../../helpers';

import Label from '../Label';
import Row from './Row';

const Report = ({ incomes, expenses, split, theme }) => {
  const total = totalValues(expenses);
  const needsIncome = split === 'income' && total.getAmount() > 0 &&
    totalValues(incomes).getAmount() === 0;

  return (
    <>
      <h3 className="mb-4 font-normal text-lg">What each person would pay</h3>
      {needsIncome && (
        <p className="mb-4 text-sm">
          Add at least one income amount to see how you could split these expenses by income.
        </p>
      )}
      <div
        className="flex items-center flex-wrap w-full pb-2 border-b border-teal text-left"
      >
        <Label className="w-1/4 px-2">Person</Label>
        <Label className="w-1/4 px-2 text-right">
          % <span className="sr-only sm:not-sr-only">of expenses</span>
        </Label>
        <Label className="w-5/12 px-2 text-right mr-auto">Monthly share</Label>
      </div>
      {Object.keys(incomes)
        .sort()
        .map((key, index) => (
          <Row
            color={Object.values(theme.colors.teal).slice(1)[index]}
            key={key}
            name={incomes[key].name}
            percentage={calculatePercentage(
              key,
              incomes[key].value,
              incomes,
              expenses,
              split
            )}
            amount={calculateAmount(
              key,
              incomes[key].value,
              incomes,
              expenses,
              split
            )}
          />
        ))}
      <Row
        className="border-none"
        expanded
        name={<span className="font-bold">Total:</span>}
        percentage={1}
        amount={total}
      />
    </>
  );
};

Report.propTypes = {
  incomes: PropTypes.object.isRequired,
  expenses: PropTypes.object.isRequired,
  split: PropTypes.string.isRequired,
  theme: PropTypes.object.isRequired
};

const mapStateToProps = ({ incomes, expenses, split }) => ({
  incomes,
  expenses,
  split
});

export default connect(mapStateToProps)(withTheme(Report));
