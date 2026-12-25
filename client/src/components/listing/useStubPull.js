import { useRef } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { BREAK, HUNG, peel } from '../stub/tear';

const SPRING = { type: 'spring', bounce: 0.4, visualDuration: 0.3 };
const DROP = 18;

/**
 * Drives the claim stub: how far it has been pulled, and where that leaves it.
 * Only sideways travel counts, so the tab can keep `touch-action: pan-y` and the page still scrolls.
 */
export function useStubPull({ onBreak }) {
  const reduced = useReducedMotion();
  const pull = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);
  const drag = useRef(null);
  const stubRef = useRef(null);
  const width = () => stubRef.current?.offsetWidth ?? 800;

  const move = (value, to) => (reduced ? value.set(to) : animate(value, to, SPRING));

  const place = (distance) => {
    const pose = peel(distance, width());
    pull.set(distance);
    y.set(pose.y);
    rotate.set(pose.rotate);
  };

  const reattach = () => {
    drag.current = null;
    for (const value of [pull, x, y, rotate]) { move(value, 0); }
  };

  const hang = () => {
    move(x, 0);
    move(y, peel(BREAK, width()).y + DROP);
    move(rotate, HUNG);
  };

  const release = () => {
    const held = drag.current;
    if (!held) { return; }
    drag.current = null;
    if (held.broke) { hang(); }
    else { reattach(); }
  };

  const tab = {
    onPointerDown: (e) => {
      if (!e.isPrimary || e.button !== 0) { return; }
      e.currentTarget.setPointerCapture(e.pointerId);
      for (const value of [pull, x, y, rotate]) { value.stop(); }
      drag.current = { start: e.clientX, broke: false };
    },
    onPointerMove: (e) => {
      const held = drag.current;
      if (!held) { return; }
      const distance = Math.max(0, e.clientX - held.start);
      if (!held.broke && distance < BREAK) { return place(distance); }
      if (!held.broke) {
        held.broke = true;
        pull.set(BREAK);
        move(rotate, HUNG);
        move(y, peel(BREAK, width()).y + DROP);
        onBreak();
      }
      x.set(Math.min(140, Math.max(0, distance - BREAK)));
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };

  // The same tear without a hand on it, for a claim made with the button.
  const snap = () => animate(0, BREAK, { duration: 0.4, ease: 'easeIn', onUpdate: place });

  return { pull, x, y, rotate, stubRef, tab, snap, reattach };
}
