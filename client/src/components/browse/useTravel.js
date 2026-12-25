import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import './travel.css';

/**
 * Holds back a new result until the browser has photographed the old one, so anything with a
 * `view-transition-name` travels to its new place. Instant where unsupported or motion is reduced.
 */
export function useTravel(value) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  const travels = Boolean(shown) && !reduced && 'startViewTransition' in document;
  if (!travels && value && value !== shown) { setShown(value); }

  useEffect(() => {
    if (!travels || value === shown) { return; }
    const transition = document.startViewTransition(() => flushSync(() => setShown(value)));
    transition.ready.catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return shown;
}

export const travelStyle = (id) => ({ viewTransitionName: `ticket-${id}`, viewTransitionClass: 'rail-ticket' });
