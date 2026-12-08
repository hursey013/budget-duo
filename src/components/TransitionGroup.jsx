import { Children, cloneElement, createRef, useRef } from 'react';
import { CSSTransition, TransitionGroup as Group } from 'react-transition-group';

export default function TransitionGroup({ children, component }) {
  const refs = useRef(new Map()).current;

  return (
    <Group component={component}>
      {Children.map(children, child => {
        if (!child) return null;
        if (!refs.has(child.key)) refs.set(child.key, createRef());
        const nodeRef = refs.get(child.key);
        return (
          <CSSTransition
            key={child.key}
            nodeRef={nodeRef}
            timeout={{ enter: 500, exit: 300 }}
            classNames="budget-row"
            onExited={() => refs.delete(child.key)}
          >
            {cloneElement(child, { ref: nodeRef })}
          </CSSTransition>
        );
      })}
    </Group>
  );
}
