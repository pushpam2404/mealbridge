import { useEffect, useRef } from 'react';
import { animate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { clamp, nearestStop } from './stops';

const SLOP = 6;
const END_GIVE = 0.25;

/**
 * Push tickets along a native scroller: a mouse can drag and throw it, arrow keys step a
 * ticket at a time, and the tickets swing however it was moved. Touch scrolling stays native.
 */
export function useRailThrow() {
  const scroller = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const glide = useRef([]);
  const lastLeft = useRef(0);
  const settleTimer = useRef(0);
  const reduced = useReducedMotion();
  const lean = useMotionValue(0);
  const swing = useSpring(lean, { stiffness: 190, damping: 9, mass: 0.8 });

  const track = () => scroller.current.firstElementChild;
  const limit = () => scroller.current.scrollWidth - scroller.current.clientWidth;
  const stops = () => [...track().children].map((child) => child.offsetLeft);
  const offset = (px) => {
    track().style.translate = px ? `${px}px` : '';
  };

  useEffect(
    () =>
      swing.on('change', (deg) => {
        for (const child of scroller.current?.firstElementChild.children ?? []) {
          child.style.transformOrigin = '50% 0';
          child.style.rotate = `${deg}deg`;
        }
      }),
    [swing],
  );

  const stop = () => {
    for (const run of glide.current) { run.stop(); }
    glide.current = [];
    if (!scroller.current) { return; }
    scroller.current.style.scrollSnapType = '';
    offset(0);
  };

  const release = () => {
    const held = drag.current;
    drag.current = null;
    if (!held || !dragged.current) { return; }
    const el = scroller.current;
    const velocity = performance.now() - held.time > 80 ? 0 : held.velocity;
    const target = nearestStop(el.scrollLeft + velocity * 0.2, stops(), limit());
    if (reduced) {
      offset(0);
      el.scrollLeft = target;
      el.style.scrollSnapType = '';
      return;
    }
    const spring = { type: 'spring', bounce: 0.15, visualDuration: 0.45 };
    glide.current = [
      animate(el.scrollLeft, target, {
        ...spring,
        velocity,
        onUpdate: (left) => {
          el.scrollLeft = left;
        },
        onComplete: () => {
          el.style.scrollSnapType = '';
        },
      }),
      animate(held.over, 0, { ...spring, onUpdate: offset }),
    ];
  };

  return {
    ref: scroller,
    onPointerDown: (e) => {
      stop();
      dragged.current = false;
      if (e.pointerType !== 'mouse' || e.button !== 0) { return; }
      drag.current = { from: e.clientX, left: e.currentTarget.scrollLeft, x: e.clientX, time: performance.now(), velocity: 0, over: 0 };
    },
    onPointerMove: (e) => {
      const held = drag.current;
      if (!held) { return; }
      // The button came up somewhere else, before the pointer was ever captured.
      if (!(e.buttons & 1)) {
        drag.current = null;
        return;
      }
      const dx = e.clientX - held.from;
      const el = e.currentTarget;
      if (!dragged.current) {
        if (Math.abs(dx) < SLOP) { return; }
        dragged.current = true;
        el.setPointerCapture(e.pointerId);
        el.style.scrollSnapType = 'none';
      }
      const time = performance.now();
      held.velocity = ((held.x - e.clientX) / Math.max(1, time - held.time)) * 1000;
      held.x = e.clientX;
      held.time = time;
      const wanted = held.left - dx;
      el.scrollLeft = clamp(wanted, 0, limit());
      // Past either end, and on a rail too short to scroll, the tickets still give a little.
      held.over = (clamp(wanted, 0, limit()) - wanted) * END_GIVE;
      offset(held.over);
      if (limit() <= 0 && !reduced) { lean.set(clamp(held.velocity / 400, -3, 3)); }
    },
    onPointerUp: () => {
      release();
      lean.set(0);
      // The click that ends a drag fires before this; a later Enter on a ticket must not be swallowed.
      setTimeout(() => {
        dragged.current = false;
      });
    },
    onPointerCancel: () => {
      release();
      lean.set(0);
    },
    onClickCapture: (e) => {
      if (!dragged.current) { return; }
      dragged.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
    onDragStart: (e) => e.preventDefault(),
    onWheel: stop,
    onScroll: (e) => {
      const { scrollLeft } = e.currentTarget;
      const moved = scrollLeft - lastLeft.current;
      lastLeft.current = scrollLeft;
      if (reduced) { return; }
      lean.set(clamp(moved * 0.12, -3, 3));
      clearTimeout(settleTimer.current);
      settleTimer.current = setTimeout(() => lean.set(0), 90);
    },
    onKeyDown: (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step || limit() <= 0 || e.altKey || e.metaKey || e.ctrlKey || e.target.closest('input, select, textarea')) { return; }
      e.preventDefault();
      const { scrollLeft } = e.currentTarget;
      const all = stops();
      const next = step > 0 ? all.find((s) => s > scrollLeft + 1) ?? limit() : all.findLast((s) => s < scrollLeft - 1) ?? 0;
      e.currentTarget.scrollTo({ left: next, behavior: reduced ? 'auto' : 'smooth' });
    },
  };
}
