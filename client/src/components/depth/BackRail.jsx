import clsx from 'clsx';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ticketLife } from '../../lib/format';

const BAND = { urgent: 'bg-tomato-bright', soon: 'bg-soon-bright', gone: 'bg-ground-line' };
const PITCH = 108; // one silhouette plus its gap, in px
const COVER = 3000; // px that must stay filled while one period slides past

/**
 * A second pass rail further back: one blank ticket per open listing, as long as that food has left,
 * topped with its urgency colour. It slides with the page, slower than the tickets in front.
 */
export function BackRail({ listings, now, className }) {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  // Wraps exactly where the row repeats, so the jump back can't be seen
  const period = listings.length * PITCH;
  const x = useTransform(scrollY, (y) => (reduced || !period ? 0 : -((y * 0.16) % period)));
  if (!listings.length) { return null; }

  const row = Array.from({ length: Math.ceil(COVER / period) + 1 }, () => listings).flat();

  return (
    <div className={clsx('pointer-events-none overflow-hidden', className)} aria-hidden>
      <div className="h-1.5 bg-ground-line/70" />
      <motion.div className="flex w-max items-start gap-7 pl-6 will-change-transform" style={{ x }}>
        {row.map((listing, i) => {
          const life = ticketLife(listing.expiresAt, now);
          return (
            <div
              key={`${listing._id}-${i}`}
              className="torn-bottom w-20 bg-ground-deep"
              style={{ height: 44 + life.stubPad * 1.5 }}
            >
              <div className={clsx('h-1.5 opacity-60', BAND[life.urgency] ?? 'bg-accent')} />
              <div className="mx-2.5 mt-3 h-1 rounded-full bg-ground-line" />
              <div className="mx-2.5 mt-2 h-1 w-9 rounded-full bg-ground-line" />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
