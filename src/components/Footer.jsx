import React from 'react';
import styled from 'styled-components';

import logo from '../images/mark.svg';

const List = styled.ul`
  list-style: none;

  li {
    display: inline-block;

    &:not(:last-child):after {
      content: '|';
      padding-inline: 0.5rem;
    }
  }
`;

const Footer = () => (
  <footer>
    <div className="text-center text-sm text-white">
      <img src={logo} alt="" className="w-6 h-6 mx-auto mb-2" />
      <p className="text-xs">
        A project by{' '}
        <a
          href="https://github.com/hursey013/"
          className="text-white font-bold no-underline"
        >
          @hursey013
        </a>{' '}
        and{' '}
        <a href="http://rtwell.com" className="text-white font-bold no-underline">
          @rtwell
        </a>
      </p>
      <List>
        <li>
          <a href="mailto:hursey013@pm.me">Contact</a>
        </li>
        <li>
          <a href="https://github.com/hursey013/budget-duo">GitHub</a>
        </li>
        <li>
          <a href="https://pages.budgetduo.com/TERMS">Terms</a>
        </li>
      </List>
    </div>
  </footer>
);

export default Footer;
