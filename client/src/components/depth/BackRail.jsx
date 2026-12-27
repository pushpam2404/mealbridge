import clsx from 'clsx';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ticketLife } from '../../lib/format';
import { Scribble } from './Scribble';

const BAND = { urgent: 'bg-tomato-bright', soon: 'bg-soon-bright', gone: 'bg-ground-line' };
const PITCH = 124; // one silhouette plus its gap, in px
const COVER = 3000; // px that must stay filled while one period slides past

/**
 * A second pass rail further back: one scribbled ticket per open listing, topped with its
 * urgency colour and longer the more time that food has left. It slides with the page, slower than the tickets in front.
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
              className="torn-bottom w-24 bg-ground-deep"
              style={{ height: 118 + life.stubPad * 0.5 }}
            >
              <div className={clsx('h-1.5 opacity-60', BAND[life.urgency] ?? 'bg-accent')} />
              <Scribble listing={listing} hand={i % listings.length} />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
