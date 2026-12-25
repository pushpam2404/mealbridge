import { forwardRef, useRef } from 'react';
import { Link } from 'react-router';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import clsx from 'clsx';
import { MapPin, Store, Timer } from 'lucide-react';
import { CATEGORIES, UNITS } from '../lib/constants';
import { fmtDayInline, fmtNumber, fmtTime, ticketLife } from '../lib/format';
import { FoodMark } from './FoodMark';
import { StatusStamp } from './StatusStamp';

const urgencyTop = {
  urgent: 'bg-tomato text-white',
  soon: 'bg-soon-soft text-soon',
  fine: 'bg-ticket-2 text-ticket-soft',
  plenty: 'bg-ticket-2 text-ticket-soft',
  gone: 'bg-ticket-2 text-ticket-soft',
};

const urgencyText = {
  urgent: 'text-tomato',
  soon: 'text-soon',
  fine: 'text-ticket-soft',
  plenty: 'text-ticket-soft',
  gone: 'text-ticket-soft',
};

/**
 * Shared printed ticket body, used by hanging rail tickets, live editor preview,
 * and the persistent front-page journey ticket.
 */
export function TicketFace({
  listing,
  now,
  headingLevel: H = 'h3',
  linked = true,
  className,
  showStub = true,
  stubOverride,
}) {
  const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
  const life = ticketLife(listing.expiresAt, now);
  const live = listing.status === 'available' || listing.status === 'claimed';
  const neighbourhood = listing.pickupAddress
    ? `${listing.pickupAddress.split(',').at(-1).trim()}${listing.city ? `, ${listing.city}` : ''}`
    : listing.city || 'Location not set';

  return (
    <div
      className={clsx(
        'ticket ticket-serrated flex flex-col overflow-hidden text-ticket-ink',
        life.tier === 'gone' && 'opacity-75',
        className,
      )}
    >
      {/* Top thermal band encodes urgency with words as well as color */}
      <div
        className={clsx(
          'flex items-center justify-between gap-2 px-4 py-2 text-xs font-semibold',
          live ? urgencyTop[life.tier] : 'bg-ticket-2 text-ticket-soft',
        )}
      >
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Category.icon className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{Category.label}</span>
        </span>
        {listing.status !== 'available' && <StatusStamp status={listing.status} />}
      </div>

      {/* Main order body */}
      <div className="flex flex-1 flex-col gap-2.5 px-4 pt-4 pb-3.5">
        <H className="display-mid text-[1.25rem] leading-[1.15] text-ticket-ink">
          {linked && listing._id ? (
            <Link
              to={`/listings/${listing._id}`}
              viewTransition
              className="after:absolute after:inset-0 after:content-[''] hover:text-primary focus-visible:outline-none group-has-[a:focus-visible]:after:outline-3 group-has-[a:focus-visible]:after:-outline-offset-3 group-has-[a:focus-visible]:after:outline-primary"
            >
              {listing.title || 'Untitled listing'}
            </Link>
          ) : (
            <span>{listing.title || 'Untitled listing'}</span>
          )}
        </H>

        <div className="space-y-1 text-sm text-ticket-soft">
          {listing.donor?.organization && (
            <p className="flex items-center gap-1.5">
              <Store className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{listing.donor.organization}</span>
            </p>
          )}
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{neighbourhood}</span>
          </p>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {listing.foodType && <FoodMark type={listing.foodType} />}
          {listing.allergens?.length > 0 && (
            <span className="text-xs font-medium text-soon">
              Contains {listing.allergens.join(', ')}
            </span>
          )}
        </div>
      </div>

      {showStub && (
        <>
          <div className="ticket-tear" aria-hidden />

          <div
            className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 px-4 pt-3.5"
            style={{ paddingBottom: `${stubOverride ?? life.stubPad}px` }}
          >
            <div>
              <p className="text-xs font-medium text-ticket-soft">
                Pickup {fmtDayInline(listing.pickupStart, new Date(now))}
              </p>
              <p className="num text-[1.02rem] font-bold text-ticket-ink">
                {fmtTime(listing.pickupStart)} – {fmtTime(listing.pickupEnd)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium text-ticket-soft">
                {fmtNumber(listing.quantity)} {UNITS[listing.unit] ?? listing.unit}
              </p>
              <p className="num text-[1.02rem] font-bold text-ticket-ink">
                Feeds {fmtNumber(listing.estServings)}
              </p>
            </div>
            {live && (
              <p
                className={clsx(
                  'col-span-2 flex items-center gap-1.5 border-t border-ticket-line pt-2 text-sm font-semibold',
                  urgencyText[life.tier],
                )}
              >
                <Timer className="size-4 shrink-0" aria-hidden />
                <span className="num">
                  {life.urgency === 'gone'
                    ? life.label
                    : `Best before ${fmtTime(listing.expiresAt)}, ${life.label}`}
                </span>
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * A listing rendered as a physical pickup ticket hanging from the steel rail.
 * Swings gently with spring physics when nudged by the pointer.
 */
export const Ticket = forwardRef(function Ticket(
  { listing, now, className, headingLevel = 'h3', style, baseRotate = 0, showClip = true, linked = true, stubOverride },
  ref,
) {
  const reduced = useReducedMotion();
  const lastX = useRef(null);
  const swingTarget = useMotionValue(baseRotate);
  const swing = useSpring(swingTarget, { stiffness: 220, damping: 14, mass: 0.9 });

  const nudge = (e) => {
    if (reduced || e.pointerType !== 'mouse') { return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const dx = lastX.current === null ? rel * 12 : e.clientX - lastX.current;
    lastX.current = e.clientX;
    const kick = Math.max(-5, Math.min(5, dx * 0.25));
    swingTarget.set(baseRotate + kick);
  };

  const settle = () => {
    lastX.current = null;
    swingTarget.set(baseRotate);
  };

  return (
    <motion.article
      ref={ref}
      onPointerMove={nudge}
      onPointerLeave={settle}
      onBlur={settle}
      style={{
        rotate: reduced ? baseRotate : swing,
        transformOrigin: '50% -14px',
        ...style,
      }}
      className={clsx('group ticket-shadow relative flex flex-col pt-1', className)}
    >
      {showClip && (
        <span
          className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2"
          aria-hidden
        />
      )}
      <TicketFace
        listing={listing}
        now={now}
        headingLevel={headingLevel}
        linked={linked}
        stubOverride={stubOverride}
        className="h-full"
      />
    </motion.article>
  );
});

export function TicketSkeleton({ className, height = 270 }) {
  return (
    <div className={clsx('ticket-shadow relative pt-1', className)} aria-hidden>
      <span className="rail-clip absolute -top-3.5 left-1/2 z-20 -translate-x-1/2" />
      <div className="ticket ticket-serrated flex flex-col" style={{ minHeight: height }}>
        <div className="flex justify-between bg-ticket-2 px-4 py-2.5">
          <div className="skeleton h-3.5 w-20 bg-ticket-line/70" />
          <div className="skeleton h-5 w-16 bg-ticket-line/70" />
        </div>
        <div className="space-y-3 p-4">
          <div className="skeleton h-7 w-4/5" />
          <div className="skeleton h-4 w-3/5" />
          <div className="skeleton h-4 w-2/5" />
        </div>
        <div className="ticket-tear mt-auto" />
        <div className="flex justify-between p-4 pb-8">
          <div className="skeleton h-9 w-28" />
          <div className="skeleton h-9 w-20" />
        </div>
      </div>
    </div>
  );
}
