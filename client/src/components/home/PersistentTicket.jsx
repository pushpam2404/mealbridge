import { Link } from 'react-router';
import { motion, useTransform } from 'motion/react';
import { ArrowRight, CheckCircle2, MapPin, Store, Timer } from 'lucide-react';
import { CATEGORIES, UNITS } from '../../lib/constants';
import { fmtDayInline, fmtNumber, fmtTime, pickupCode } from '../../lib/format';
import { FoodMark } from '../FoodMark';

/**
 * The ONE persistent ticket that travels from hero -> posted -> expiring rail
 * -> perforation tear (claimed) -> shelter handover -> collected stamp.
 * Never fades out or swaps DOM nodes; every state is driven by the same scroll progress.
 */
export function PersistentTicket({ listing, now, progress, compact = false }) {
  const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
  const code = pickupCode(listing._id) || 'MB4201';
  const neighbourhood = listing.pickupAddress
    ? `${listing.pickupAddress.split(',').at(-1).trim()}${listing.city ? `, ${listing.city}` : ''}`
    : listing.city || 'Pune';

  // Continuous physics along the full-width rail (GPU transform only)
  const slideX = useTransform(progress, [0, 0.22, 0.44, 0.64, 0.81, 0.96], [0, -10, -88, 0, 26, 0]);
  const tilt = useTransform(
    progress,
    [0, 0.16, 0.34, 0.46, 0.60, 0.72, 0.82, 0.96],
    [-1.6, 1.2, -0.6, -3.0, -1.0, 0.8, 2.2, 0],
  );
  const scale = useTransform(
    progress,
    [0, 0.44, 0.64, 0.81, 0.96],
    compact ? [0.96, 0.95, 0.94, 0.93, 0.95] : [1, 0.98, 1, 0.96, 0.99],
  );

  // Clip stays pinned on rail until the ticket travels to the shelter
  const clipOpacity = useTransform(progress, [0.70, 0.77], [1, 0]);
  const clipY = useTransform(progress, [0.70, 0.77], [0, -14]);

  // Top thermal band shifts colour cleanly with non-overlapping text fades
  const urgentBandOpacity = useTransform(progress, [0.0, 0.14, 0.24, 0.38, 0.51, 0.57], [1, 0, 0, 1, 1, 0]);
  const claimedBandOpacity = useTransform(progress, [0.57, 0.62, 0.86, 0.91], [0, 1, 1, 0]);
  const doneBandOpacity = useTransform(progress, [0.91, 0.95], [0, 1]);

  const urgentTextOpacity = useTransform(progress, [0.0, 0.11, 0.24, 0.38, 0.51, 0.55], [1, 0, 0, 1, 1, 0]);
  const claimedTextOpacity = useTransform(progress, [0.58, 0.62, 0.85, 0.89], [0, 1, 1, 0]);
  const doneTextOpacity = useTransform(progress, [0.91, 0.95], [0, 1]);

  const lightHeaderOpacity = useTransform([urgentBandOpacity, doneBandOpacity], ([u, d]) => (u > 0.55 || d > 0.55 ? 1 : 0));
  const darkHeaderOpacity = useTransform(lightHeaderOpacity, (v) => 1 - v);

  // Urgency words inside the stub shift cleanly as time drains
  const calmTimeOpacity = useTransform(progress, [0.14, 0.24, 0.34], [0, 1, 0]);
  const urgentTimeOpacity = useTransform(progress, [0, 0.12, 0.30, 0.39], [1, 0, 0, 1]);

  // Time left wears the lower stub closer before the tear; claiming rips the stub away
  const stubDrop = compact ? 52 : 76;
  const stubY = useTransform(
    progress,
    [0, 0.44, 0.54, 0.67, 0.80, 0.95],
    [0, -6, 0, stubDrop, stubDrop + 18, stubDrop + 12],
  );
  const stubX = useTransform(progress, [0.54, 0.67, 0.80, 0.95], [0, 14, 34, 20]);
  const stubRotate = useTransform(progress, [0.54, 0.67, 0.82, 0.95], [0, -6, -10, -5]);
  const stubOpacity = useTransform(progress, [0.54, 0.72, 0.82, 0.91], [1, 1, 0.22, 0]);

  // Pickup code peeks out directly behind the torn perforation seam (no blank white gap before the tear!)
  const codeOpacity = useTransform(progress, [0.54, 0.60, 1], [0, 1, 1]);
  const codeY = useTransform(progress, [0.54, 0.64], [-10, 0]);

  // Route strip sits neatly under the pickup code during shelter transit
  const routeOpacity = useTransform(progress, [0.73, 0.79, 0.87, 0.92], [0, 1, 1, 0]);

  // Inked kitchen stamp drops cleanly in the lower right corner without crowding the title
  const stampOpacity = useTransform(progress, [0.89, 0.93], [0, 1]);
  const stampScale = useTransform(progress, [0.89, 0.94, 0.97], [1.4, 0.96, 1]);
  const stampRotate = useTransform(progress, [0.89, 0.95], [-12, -5]);

  const innerPad = compact ? 'px-3.5 py-3' : 'px-5 py-4';

  return (
    <motion.div
      className="relative mx-auto w-full select-none"
      style={{
        maxWidth: compact ? 320 : 392,
        x: compact ? 0 : slideX,
        rotate: tilt,
        scale,
        transformOrigin: '50% -18px',
      }}
    >
      <motion.span
        className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2"
        style={{ opacity: clipOpacity, y: clipY }}
        aria-hidden
      />

      {/* Retained upper half of the ticket */}
      <div className="ticket-shadow relative z-20 pt-1">
        <article
          className="ticket relative overflow-hidden rounded-t-[5px] rounded-b-none text-ticket-ink"
          aria-label={`Live food pickup ticket: ${listing.title}`}
        >
          {/* Thermal header band shifts colour in place with zero DOM swap */}
          <div className="relative flex h-9 items-center justify-between gap-2 px-4 text-xs font-semibold">
            <div className="absolute inset-0 bg-ticket-2" aria-hidden />
            <motion.div className="absolute inset-0 bg-tomato" style={{ opacity: urgentBandOpacity }} aria-hidden />
            <motion.div className="absolute inset-0 bg-amber-soft" style={{ opacity: claimedBandOpacity }} aria-hidden />
            <motion.div className="absolute inset-0 bg-leaf" style={{ opacity: doneBandOpacity }} aria-hidden />

            <span className="relative z-10 inline-flex h-4 items-center">
              <motion.span
                className="inline-flex items-center gap-1.5 text-ticket-ink"
                style={{ opacity: darkHeaderOpacity }}
              >
                <Category.icon className="size-3.5 shrink-0" aria-hidden />
                <span>{Category.label}</span>
              </motion.span>
              <motion.span
                className="absolute inset-0 inline-flex items-center gap-1.5 whitespace-nowrap text-white"
                style={{ opacity: lightHeaderOpacity }}
              >
                <Category.icon className="size-3.5 shrink-0" aria-hidden />
                <span>{Category.label}</span>
              </motion.span>
            </span>

            <span className="relative z-10 flex h-4 items-center text-right whitespace-nowrap">
              <motion.span className="text-white" style={{ opacity: urgentTextOpacity }}>
                {listing.isExample ? 'Demo ticket' : 'Expiring soon'}
              </motion.span>
              <motion.span className="absolute right-0 text-amber" style={{ opacity: claimedTextOpacity }}>
                Claimed
              </motion.span>
              <motion.span className="absolute right-0 text-on-leaf" style={{ opacity: doneTextOpacity }}>
                Collected
              </motion.span>
            </span>
          </div>

          {/* Tight order body right above the perforation */}
          <div className={`${innerPad} relative`}>
            <h3 className={`display-mid text-ticket-ink ${compact ? 'text-[1.45rem]' : 'text-[1.95rem]'} leading-[1.01]`}>
              {!listing.isExample && listing._id ? (
                <Link
                  to={`/listings/${listing._id}`}
                  className="hover:text-leaf focus-visible:outline-3 focus-visible:outline-leaf"
                >
                  {listing.title}
                </Link>
              ) : (
                listing.title
              )}
            </h3>

            <div className="mt-2 space-y-1 text-sm text-ticket-soft">
              <p className="flex items-center gap-1.5">
                <Store className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{listing.donor?.organization || 'Local kitchen'}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{neighbourhood}</span>
              </p>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <FoodMark type={listing.foodType} />
                {!compact && listing.allergens?.length > 0 && (
                  <span className="text-xs font-medium text-amber">
                    Contains {listing.allergens.join(', ')}
                  </span>
                )}
              </div>

              <motion.span
                className="pointer-events-none shrink-0 text-leaf"
                style={{ opacity: stampOpacity, scale: stampScale, rotate: stampRotate }}
              >
                <span className={`kitchen-stamp bg-ticket ${compact ? 'text-xs' : 'text-sm'}`}>
                  <CheckCircle2 className="size-3.5" aria-hidden strokeWidth={2.5} />
                  PICKED UP
                </span>
              </motion.span>
            </div>
          </div>

          <div className="ticket-tear" aria-hidden />
        </article>
      </div>

      {/* Code tab sits right below the perforation; lower stub covers it flush until tearing */}
      <div className="relative -mt-[1px]">
        <motion.div
          className="relative z-10 overflow-hidden rounded-b-[5px] bg-lime px-4 py-2.5 text-on-lime shadow-sm"
          style={{ opacity: codeOpacity, y: codeY }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold">Pickup code</span>
            <span className="num font-mono text-sm font-semibold tracking-wider sm:text-base">{code}</span>
          </div>
          <motion.div
            className="mt-1 flex items-center justify-between gap-2 border-t border-on-lime/20 pt-1 text-xs font-semibold"
            style={{ opacity: routeOpacity }}
          >
            <span className="truncate">{listing.donor?.organization || 'Kitchen'}</span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">Partner shelter</span>
          </motion.div>
        </motion.div>

        <motion.div
          className="ticket-shadow absolute inset-x-0 top-0 z-15 origin-top-left"
          style={{
            y: stubY,
            x: stubX,
            rotate: stubRotate,
            opacity: stubOpacity,
          }}
          aria-hidden
        >
          <div className={`ticket ticket-serrated rounded-t-none bg-ticket text-ticket-ink ${innerPad} pb-5`}>
            <div className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5">
              <div>
                <p className="text-xs font-medium text-ticket-soft">
                  Pickup {fmtDayInline(listing.pickupStart, new Date(now))}
                </p>
                <p className="num text-[0.95rem] font-bold">
                  {fmtTime(listing.pickupStart)} – {fmtTime(listing.pickupEnd)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-ticket-soft">
                  {fmtNumber(listing.quantity)} {UNITS[listing.unit] ?? listing.unit}
                </p>
                <p className="num text-[0.95rem] font-bold">Feeds {fmtNumber(listing.estServings)}</p>
              </div>
              <div className="relative col-span-2 mt-1 h-6 border-t border-ticket-line pt-1.5 text-sm font-semibold">
                <motion.p
                  className="flex items-center gap-1.5 text-ticket-soft"
                  style={{ opacity: calmTimeOpacity }}
                >
                  <Timer className="size-4 shrink-0" />
                  <span className="num">Best before 10:30 pm, 4 h 10 min left</span>
                </motion.p>
                <motion.p
                  className="absolute inset-x-0 top-1.5 flex items-center gap-1.5 text-tomato"
                  style={{ opacity: urgentTimeOpacity }}
                >
                  <Timer className="size-4 shrink-0" />
                  <span className="num">Best before {fmtTime(listing.expiresAt)}, 42 min left</span>
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

/**
 * Clean still version rendered when prefers-reduced-motion is enabled.
 */
export function StaticTicketCard({ listing, now, state = 'available' }) {
  const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
  const code = pickupCode(listing._id) || 'MB4201';
  const bandClass =
    state === 'urgent'
      ? 'bg-tomato text-white'
      : state === 'claimed'
        ? 'bg-amber-soft text-amber'
        : state === 'collected'
          ? 'bg-leaf text-on-leaf'
          : 'bg-ticket-2 text-ticket-soft';

  return (
    <div className="ticket-shadow relative pt-1">
      {state !== 'collected' && (
        <span className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2" aria-hidden />
      )}
      <article className="ticket ticket-serrated overflow-hidden text-ticket-ink">
        <div className={`flex items-center justify-between gap-2 px-4 py-2 text-xs font-semibold ${bandClass}`}>
          <span className="inline-flex items-center gap-1.5">
            <Category.icon className="size-3.5" aria-hidden />
            {Category.label}
          </span>
          <span>
            {state === 'urgent'
              ? '42 min left'
              : state === 'claimed'
                ? 'Claimed'
                : state === 'collected'
                  ? 'Collected'
                  : listing.isExample
                    ? 'Demo ticket'
                    : 'Open'}
          </span>
        </div>
        <div className="p-4">
          <h3 className="display-mid text-2xl text-ticket-ink">{listing.title}</h3>
          <p className="mt-1 text-sm text-ticket-soft">
            {listing.donor?.organization || 'Local kitchen'}, {listing.city}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <FoodMark type={listing.foodType} />
            {state === 'collected' ? (
              <span className="kitchen-stamp text-xs text-leaf">
                <CheckCircle2 className="size-3.5" aria-hidden />
                PICKED UP
              </span>
            ) : (
              <span className="num text-sm font-semibold">Feeds {fmtNumber(listing.estServings)}</span>
            )}
          </div>
          {(state === 'claimed' || state === 'collected') && (
            <div className="mt-3 flex items-center justify-between rounded-[4px] bg-lime px-3 py-1.5 text-on-lime">
              <span className="text-xs font-semibold">Pickup code</span>
              <span className="num font-mono text-sm font-semibold tracking-wider">{code}</span>
            </div>
          )}
        </div>
        {state !== 'claimed' && state !== 'collected' && (
          <>
            <div className="ticket-tear" aria-hidden />
            <div className={`px-4 pt-3 ${state === 'urgent' ? 'pb-4' : 'pb-7'} text-sm`}>
              <p className="num font-semibold text-ticket-ink">
                {fmtTime(listing.pickupStart)} – {fmtTime(listing.pickupEnd)} ({fmtDayInline(listing.pickupStart, new Date(now))})
              </p>
              <p
                className={`num mt-1 flex items-center gap-1.5 font-semibold ${
                  state === 'urgent' ? 'text-tomato' : 'text-ticket-soft'
                }`}
              >
                <Timer className="size-4" aria-hidden />
                {state === 'urgent' ? '42 min left' : `Best before ${fmtTime(listing.expiresAt)}`}
              </p>
            </div>
          </>
        )}
      </article>
    </div>
  );
}
