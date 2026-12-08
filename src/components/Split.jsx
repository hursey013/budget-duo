import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import { OPTIONS } from '../constants/options';
import { updateSplit } from '../actions/split';
import Radio from './Inputs/Radio';
import Chart from './Chart';

const Split = ({ split, onUpdateSplit }) => {
  const handleUpdate = event => {
    onUpdateSplit(event.target.value);
  };

  return (
    <>
      <h2 className="text-2xl font-normal mb-4">Choose how to split expenses</h2>
      <div className="flex -mx-2">
        <ul className="w-2/3 px-2 list-none mb-8">
          {OPTIONS.map(option => (
            <li key={option.value} className="mb-3">
              <Radio
                option={option}
                onChange={handleUpdate}
                checked={split === option.value}
              />
            </li>
          ))}
        </ul>
        <div className="w-1/3 px-2">
          <Chart />
        </div>
      </div>
    </>
  );
};

Split.propTypes = {
  split: PropTypes.string.isRequired,
  onUpdateSplit: PropTypes.func.isRequired
};

const mapDispatchToProps = dispatch => ({
  onUpdateSplit: value => dispatch(updateSplit(value))
});

const mapStateToProps = ({ split }) => ({
  split
});

export default connect(mapStateToProps, mapDispatchToProps)(Split);
