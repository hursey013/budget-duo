import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';

import { toPercentage } from '../../helpers';

class Row extends Component {
  state = {
    expanded: this.props.expanded || false
  };

  handleClick = () => {
    this.setState(state => ({ expanded: !state.expanded }));
  };

  toPaymentInterval = (amount, interval) => {
    return amount
      .multiply(12)
      .divide(interval)
      .toFormat('$0,0.00');
  };

  render() {
    const { className, amount, percentage, name, color } = this.props;
    const { expanded } = this.state;

    return (
      <button
        className={`flex items-center flex-wrap w-full py-4 ${className || 'border-b border-teal'} text-left`}
        onClick={this.handleClick}
        aria-expanded={expanded}
      >
        <span className="w-1/4 px-2 flex items-center">
          {color && (
            <span
              className="flex-none rounded-full w-3 h-3 mr-2"
              style={{ backgroundColor: color }}
            ></span>
          )}
          {name}
        </span>
        <span className="w-1/4 px-2 text-right font-bold">
          {toPercentage(percentage)}
        </span>
        <span className="w-5/12 px-2 text-right wrap-anywhere">
          <span className="font-bold">{amount.toFormat('$0,0.00')}</span>
          <span className="sr-only"> per month</span>
        </span>
        <span className="w-1/12 px-2 text-right">
          <FontAwesomeIcon
            icon={expanded ? faMinus : faPlus}
            className="text-teal fill-current w-3 h-3"
          />
        </span>
        {expanded && (
          <span className="w-11/12 px-2 text-right text-sm mr-auto">
            <span className="block py-1">
              {this.toPaymentInterval(amount, 26)} every two weeks
            </span>
            <span className="block py-1">
              {this.toPaymentInterval(amount, 24)} twice a month
            </span>
            <span className="block py-1">
              {this.toPaymentInterval(amount, 1)} per year
            </span>
          </span>
        )}
      </button>
    );
  }
}

Row.propTypes = {
  className: PropTypes.string,
  expanded: PropTypes.bool,
  color: PropTypes.string,
  amount: PropTypes.object.isRequired,
  percentage: PropTypes.number.isRequired,
  name: PropTypes.oneOfType([PropTypes.string, PropTypes.element]).isRequired
};

export default Row;
