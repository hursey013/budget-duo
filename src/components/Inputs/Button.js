import styled from 'styled-components';

const Button = styled.button.attrs(({ $outline }) => ({
  className: $outline
    ? 'rounded-sm py-2 px-4 border-2 border-teal bg-transparent text-teal no-underline font-bold flex items-center hover:border-teal-light hover:text-teal-light'
    : 'rounded-sm py-2 px-4 border-2 border-transparent bg-teal text-blue no-underline hover:bg-teal-light'
}))``;

export default Button;
