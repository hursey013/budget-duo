import React from 'react';
import PropTypes from 'prop-types';
import { NumericFormat } from 'react-number-format';

import Input from './Input';

const Currency = ({ descriptionId, label, onValueChange, value }) => {
  return (
    <div className="flex items-stretch">
      <div
        className="flex items-center bg-grey-light p-3 rounded-tl-sm rounded-bl-sm shadow-sm leading-tight"
      >
        $
      </div>
      <NumericFormat
        customInput={Input}
        aria-label={label}
        aria-describedby={descriptionId}
        allowNegative={false}
        thousandSeparator=","
        decimalScale={2}
        className="rounded-l-none rounded-r-sm text-right min-w-0"
        maxLength="20"
        onValueChange={(values, source) => {
          if (source.source === 'event') onValueChange(values);
        }}
        value={value ?? ''}
        inputMode="decimal"
      />
    </div>
  );
};

Currency.propTypes = {
  descriptionId: PropTypes.string,
  label: PropTypes.string,
  onValueChange: PropTypes.func.isRequired,
  value: PropTypes.number
};

export default Currency;
