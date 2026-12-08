import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import { updateIncome } from '../actions/incomes';
import { withFirebase } from './Firebase';

import Label from './Label';
import Slider from './Inputs/Slider';
import Currency from './Inputs/Currency';

const Row = ({ className, ...props }) => (
  <div {...props} className={`flex items-center ${className}`} />
);

const Incomes = ({ incomes, split, onUpdateIncome }) => {
  const handleUpdate = (key, value = 0) => {
    onUpdateIncome(key, value);
  };

  return (
    <>
      <div className="mt-8 mb-6 text-white">
        <h3 className="text-2xl font-normal">Yearly income</h3>
        <p id="income-definition" className="mt-1 text-sm">Before taxes and deductions.</p>
      </div>
      {Object.keys(incomes)
        .sort()
        .map(key => (
          <div className="mb-8" key={key}>
            <Row className="-mx-1">
              <div className="w-6/12 sm:w-7/12 px-1 uppercase text-white">
                {incomes[key].name}
              </div>
              <Label className="w-5/12 sm:w-4/12 px-1 mr-auto text-right">
                Amount
              </Label>
            </Row>
            <Row className="-mx-2">
              <div className="w-6/12 sm:w-7/12 px-2">
                <Slider
                  onChange={values => handleUpdate(key, values[0])}
                  value={incomes[key].value}
                />
              </div>
              <div className="w-5/12 sm:w-4/12 px-2 mr-auto">
                <Currency
                  label={`Yearly income for ${incomes[key].name}`}
                  descriptionId="income-definition"
                  onValueChange={values => handleUpdate(key, values.floatValue)}
                  value={incomes[key].value}
                />
              </div>
            </Row>
          </div>
        ))}
    </>
  );
};

Incomes.propTypes = {
  incomes: PropTypes.object.isRequired,
  firebase: PropTypes.object.isRequired,
  onUpdateIncome: PropTypes.func.isRequired
};

const mapDispatchToProps = dispatch => ({
  onUpdateIncome: (key, value) => dispatch(updateIncome(key, value))
});

const mapStateToProps = ({ incomes, split }) => ({
  incomes,
  split
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(withFirebase(Incomes));
