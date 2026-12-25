import { useViewportWidth } from '../../hooks/useViewportWidth';
import { useState } from 'react';
import { Link } from 'react-router';
import { motion, useMotionValueEvent, useTransform } from 'motion/react';
import { ArrowRight, CheckCircle2, MapPin, Store, Timer } from 'lucide-react';
import { CATEGORIES, UNITS } from '../../lib/constants';
import { fmtDayInline, fmtNumber, fmtTime, freshness, pickupCode } from '../../lib/format';
import { FoodMark } from '../FoodMark';
import { Fibres } from '../stub/Fibres';
import { BREAK, HUNG, peel } from '../stub/tear';
import '../stub/torn.css';

/**
 * The ONE persistent ticket that commands the hero rail and transforms through all 5 stages:
 * Hero (front of crowded rail) -> Posted (big left) -> On the rail (slides hard left to urgent end)
 * -> Claimed (huge close-up perforation tear) -> To the shelter (torn stub travels ACROSS screen)
 * -> Collected (centered, oversized PICKED UP stamp slams down).
 */
export function PersistentTicket({ listing, now, progress, compact = false }) {
  const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
  const code = pickupCode(listing._id) || 'MB4201';
  const timeLeft = freshness(listing.expiresAt, now).label;
  const neighbourhood = listing.pickupAddress
    ? `${listing.pickupAddress.split(',').at(-1).trim()}${listing.city ? `, ${listing.city}` : ''}`
    : listing.city || 'Pune';

  // Travel is measured on a 1440px screen; wider screens carry the ticket further
  const viewport = useViewportWidth();
  const spread = Math.min(1.75, Math.max(1, viewport / 1440));
  const grow = Math.min(1.25, Math.max(1, viewport / 2048));

  // Hero center-low -> Posted left -> Urgent far-left -> Claimed close-up left -> Shelter wide -> Collected right
  const desktopX = useTransform(
    progress,
    [0, 0.16, 0.245, 0.42, 0.60, 0.77, 0.95],
    [70, -240, -280, -350, -230, -320, 240].map((x) => x * spread),
  );
  const desktopY = useTransform(
    progress,
    [0, 0.245, 0.42, 0.60, 0.77, 0.95],
    [0, 0, 0, 0, 0, 0],
  );
  const desktopScale = useTransform(
    progress,
    [0, 0.16, 0.245, 0.42, 0.60, 0.77, 0.95],
    [0.86, 0.98, 1.0, 0.96, 1.04, 0.86, 1.02].map((s) => s * grow),
  );
  const desktopRotate = useTransform(
    progress,
    [0, 0.16, 0.245, 0.42, 0.60, 0.77, 0.95],
    [-1.4, 0.8, -0.5, -3.0, -1.2, -0.6, 0],
  );

  // Mobile stays crisp, centered, large and tightly framed
  const mobileX = useTransform(progress, [0, 0.42, 0.60, 0.77, 0.94], [0, -12, 0, -24, 0]);
  const mobileRotate = useTransform(progress, [0, 0.25, 0.42, 0.60, 0.77, 0.94], [-1.0, 0.5, -2.2, -0.8, 0.8, 0]);
  const mobileScale = useTransform(progress, [0, 0.25, 0.42, 0.60, 0.77, 0.94], [0.96, 0.98, 0.96, 1.0, 0.94, 0.98]);

  // Clip stays pinned on the rail until the ticket settles collected
  const clipOpacity = useTransform(progress, [0.82, 0.88], [1, 0]);
  const clipY = useTransform(progress, [0.82, 0.88], [0, -16]);

  // Top thermal band shifts colour cleanly with ZERO ghost overlap before entering Posted (0.16)
  const urgentBandOpacity = useTransform(progress, [0.0, 0.08, 0.13, 0.34, 0.48, 0.54], [1, 1, 0, 0, 1, 0]);
  const claimedBandOpacity = useTransform(progress, [0.54, 0.59, 0.84, 0.89], [0, 1, 1, 0]);
  const doneBandOpacity = useTransform(progress, [0.89, 0.94], [0, 1]);

  const urgentTextOpacity = useTransform(progress, [0.0, 0.06, 0.10, 0.36, 0.48, 0.52], [1, 1, 0, 0, 1, 0]);
  const openTextOpacity = useTransform(progress, [0.13, 0.17, 0.30, 0.34], [0, 1, 1, 0]);
  const claimedTextOpacity = useTransform(progress, [0.55, 0.60, 0.83, 0.87], [0, 1, 1, 0]);
  const doneTextOpacity = useTransform(progress, [0.89, 0.94], [0, 1]);

  const lightHeaderOpacity = useTransform([urgentBandOpacity, doneBandOpacity], ([u, d]) => (u > 0.55 || d > 0.55 ? 1 : 0));
  const darkHeaderOpacity = useTransform(lightHeaderOpacity, (v) => 1 - v);

  // Urgency words inside the stub shift smoothly as time drains
  const calmTimeOpacity = useTransform(progress, [0.12, 0.22, 0.33], [0, 1, 0]);
  const urgentTimeOpacity = useTransform(progress, [0.0, 0.10, 0.29, 0.37], [1, 0, 0, 1]);

  // The tear itself matches the claim pull in the app: same peel, fibres and torn edges.
  const width = compact ? 350 : 540;
  const broke = peel(BREAK, width);
  const pull = useTransform(progress, [0.51, 0.56], [0, BREAK]);
  const fibreOpacity = useTransform(progress, [0.58, 0.62], [1, 0]);
  const [freed, setFreed] = useState(() => progress.get() >= 0.56);
  useMotionValueEvent(progress, 'change', (value) => setFreed(value >= 0.56));

  // Lower stub: wears shorter on rail -> RIPS cleanly clear of pickup code -> TRAVELS ACROSS SCREEN to shelter -> exits on collected
  const desktopStubY = useTransform(
    progress,
    [0, 0.42, 0.51, 0.56, 0.60, 0.77, 0.86, 0.92],
    [0, -8, 0, broke.y, 128, -42, -32, 24],
  );
  const desktopStubX = useTransform(
    progress,
    [0.56, 0.60, 0.77, 0.86, 0.92],
    [0, 24, 680, 760, 800].map((x) => x * spread),
  );
  const desktopStubRotate = useTransform(
    progress,
    [0.51, 0.56, 0.60, 0.77, 0.88],
    [0, broke.rotate, HUNG, 3.0, 1.2],
  );
  const stubOpacity = useTransform(progress, [0, 0.82, 0.89], [1, 1, 0]);

  const mobileStubY = useTransform(progress, [0, 0.42, 0.51, 0.56, 0.60, 0.77, 0.86], [0, -6, 0, broke.y, 68, 72, 76]);
  const mobileStubX = useTransform(progress, [0.56, 0.62, 0.77, 0.86], [0, 12, 76, 120]);
  const mobileStubRotate = useTransform(progress, [0.51, 0.56, 0.62, 0.77], [0, broke.rotate, HUNG, 2.5]);

  // Pickup code peeks out directly behind the torn perforation seam
  const codeOpacity = useTransform(progress, [0.52, 0.58, 1], [0, 1, 1]);
  const codeY = useTransform(progress, [0.52, 0.61], [-8, 0]);

  // Shelter travel label appears on the torn stub itself during flight
  const transitBadgeOpacity = useTransform(progress, [0.70, 0.75, 0.84, 0.88], [0, 1, 1, 0]);

  // Oversized inked kitchen stamp slams onto the collected ticket
  const stampOpacity = useTransform(progress, [0.88, 0.92], [0, 1]);
  const stampScale = useTransform(progress, [0.88, 0.93, 0.97], [2.0, 0.94, 1]);
  const stampRotate = useTransform(progress, [0.88, 0.95], [-14, -6]);

  return (
    <motion.div
      className="relative mx-auto w-full select-none"
      style={{
        maxWidth: compact ? 350 : 540,
        x: compact ? mobileX : desktopX,
        y: compact ? 0 : desktopY,
        rotate: compact ? mobileRotate : desktopRotate,
        scale: compact ? mobileScale : desktopScale,
        transformOrigin: '50% -18px',
      }}
    >
      <motion.span
        className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-30 -translate-x-1/2"
        style={{ opacity: clipOpacity, y: clipY }}
        aria-hidden
      />

      {/* Retained upper half of the ticket — light crease shadow so it never darkens the stub below */}
      <div className="relative z-20 pt-1 shadow-[0_6px_14px_-8px_rgb(42_16_48/0.22)]">
        <article
          className={`ticket relative overflow-hidden rounded-t-[5px] rounded-b-none text-ticket-ink ${freed ? 'torn-bottom' : ''}`}
          aria-label={`Live food pickup ticket: ${listing.title}`}
        >
          {/* Thermal header band shifts colour cleanly with zero DOM swap */}
          <div className={`relative flex ${compact ? 'h-9 px-3.5 text-xs' : 'h-12 px-6 text-sm'} items-center justify-between gap-2 font-semibold`}>
            <div className="absolute inset-0 bg-ticket-2" aria-hidden />
            <motion.div className="absolute inset-0 bg-tomato" style={{ opacity: urgentBandOpacity }} aria-hidden />
            <motion.div className="absolute inset-0 bg-soon-soft" style={{ opacity: claimedBandOpacity }} aria-hidden />
            <motion.div className="absolute inset-0 bg-primary" style={{ opacity: doneBandOpacity }} aria-hidden />

            <span className="relative z-10 inline-flex h-5 items-center">
              <motion.span
                className="inline-flex items-center gap-2 text-ticket-ink"
                style={{ opacity: darkHeaderOpacity }}
              >
                <Category.icon className={compact ? 'size-3.5 shrink-0' : 'size-4 shrink-0'} aria-hidden />
                <span>{Category.label}</span>
              </motion.span>
              <motion.span
                className="absolute inset-0 inline-flex items-center gap-2 whitespace-nowrap text-white"
                style={{ opacity: lightHeaderOpacity }}
              >
                <Category.icon className={compact ? 'size-3.5 shrink-0' : 'size-4 shrink-0'} aria-hidden />
                <span>{Category.label}</span>
              </motion.span>
            </span>

            <span className="relative z-10 flex h-5 items-center text-right whitespace-nowrap">
              <motion.span className="text-white" style={{ opacity: urgentTextOpacity }}>
                {listing.isExample ? 'Demo ticket' : 'Expiring first'}
              </motion.span>
              <motion.span className="absolute right-0 text-ticket-soft" style={{ opacity: openTextOpacity }}>
                Open
              </motion.span>
              <motion.span className="absolute right-0 text-soon" style={{ opacity: claimedTextOpacity }}>
                Claimed
              </motion.span>
              <motion.span className="absolute right-0 text-on-primary" style={{ opacity: doneTextOpacity }}>
                Collected
              </motion.span>
            </span>
          </div>

          <div className={compact ? 'px-4 py-3.5 relative' : 'px-6 py-6 relative'}>
            <h3
              className={`display-mid text-ticket-ink ${
                compact ? 'text-[1.55rem] leading-[1.0]' : 'text-[2.75rem] leading-[0.95]'
              }`}
            >
              {!listing.isExample && listing._id ? (
                <Link
                  to={`/listings/${listing._id}`}
                  className="hover:text-primary focus-visible:outline-3 focus-visible:outline-primary"
                >
                  {listing.title}
                </Link>
              ) : (
                listing.title
              )}
            </h3>

            <div className={`mt-2.5 space-y-1 text-ticket-soft ${compact ? 'text-sm' : 'text-base'}`}>
              <p className="flex items-center gap-2">
                <Store className={compact ? 'size-3.5 shrink-0' : 'size-4 shrink-0'} aria-hidden />
                <span className="truncate">{listing.donor?.organization || 'Local kitchen'}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className={compact ? 'size-3.5 shrink-0' : 'size-4 shrink-0'} aria-hidden />
                <span className="truncate">{neighbourhood}</span>
              </p>
            </div>

            <div className={`${compact ? 'mt-3' : 'mt-5'} flex items-center justify-between gap-3`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <FoodMark type={listing.foodType} />
                {!compact && listing.allergens?.length > 0 && (
                  <span className="text-sm font-medium text-soon">
                    Contains {listing.allergens.join(', ')}
                  </span>
                )}
              </div>

              <motion.span
                className="pointer-events-none shrink-0 text-primary"
                style={{ opacity: stampOpacity, scale: stampScale, rotate: stampRotate }}
              >
                <span
                  className={`kitchen-stamp bg-ticket ${
                    compact ? 'text-sm px-2.5 py-1' : 'border-[3px] px-4 py-1.5 text-2xl'
                  }`}
                >
                  <CheckCircle2 className={compact ? 'size-3.5' : 'size-6'} aria-hidden strokeWidth={2.5} />
                  PICKED UP
                </span>
              </motion.span>
            </div>
          </div>

          {!freed && <div className="ticket-tear" aria-hidden />}
        </article>
      </div>

      <motion.div style={{ opacity: fibreOpacity }}>
        <Fibres pull={pull} />
      </motion.div>

      {/* Pickup code tab sits right below the perforation; lower stub covers it flush until tearing */}
      <div className="relative -mt-[1px]">
        <motion.div
          className={`relative z-10 overflow-hidden rounded-b-[5px] bg-code text-on-code shadow-sm ${
            compact ? 'px-4 py-2.5' : 'px-6 py-4'
          }`}
          style={{ opacity: codeOpacity, y: codeY }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className={compact ? 'text-xs font-semibold' : 'text-sm font-semibold'}>Pickup code</span>
            <span className={`num font-mono font-semibold tracking-wider ${compact ? 'text-base' : 'text-2xl'}`}>
              {code}
            </span>
          </div>
          <motion.div
            className="mt-1.5 flex items-center justify-between gap-2 border-t border-on-code/20 pt-1.5 text-xs font-semibold sm:text-sm"
            style={{ opacity: transitBadgeOpacity }}
          >
            <span className="truncate">{listing.donor?.organization || 'Kitchen'}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden />
            <span>Partner shelter</span>
          </motion.div>
        </motion.div>

        {/* Lower stub: rips down at Claimed, then travels ALL THE WAY ACROSS the screen to the shelter side */}
        <motion.div
          className="ticket-shadow absolute inset-x-0 top-0 z-15 origin-top-right"
          style={{
            y: compact ? mobileStubY : desktopStubY,
            x: compact ? mobileStubX : desktopStubX,
            rotate: compact ? mobileStubRotate : desktopStubRotate,
            opacity: stubOpacity,
          }}
          aria-hidden
        >
          <div
            className={`ticket rounded-t-none bg-ticket text-ticket-ink ${freed ? 'torn-both' : 'torn-bottom'} ${
              compact ? 'px-4 py-3 pb-5' : 'px-6 py-5 pb-9'
            }`}
          >
            <motion.p
              className="mb-2 flex items-center gap-1.5 border-b border-ticket-line pb-2 text-xs font-semibold text-primary"
              style={{ opacity: transitBadgeOpacity }}
            >
              <span>Claimed pickup for shelter</span>
              <ArrowRight className="size-3.5" aria-hidden />
              <span className="ml-auto font-mono">{code}</span>
            </motion.p>

            <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2">
              <div>
                <p className={`${compact ? 'text-xs' : 'text-sm'} font-medium text-ticket-soft`}>
                  Pickup {fmtDayInline(listing.pickupStart, new Date(now))}
                </p>
                <p className={`num font-bold ${compact ? 'text-base' : 'text-2xl'}`}>
                  {fmtTime(listing.pickupStart)} – {fmtTime(listing.pickupEnd)}
                </p>
              </div>
              <div className="text-right">
                <p className={`${compact ? 'text-xs' : 'text-sm'} font-medium text-ticket-soft`}>
                  {fmtNumber(listing.quantity)} {UNITS[listing.unit] ?? listing.unit}
                </p>
                <p className={`num font-bold ${compact ? 'text-base' : 'text-2xl'}`}>
                  Feeds {fmtNumber(listing.estServings)}
                </p>
              </div>
              <div
                className={`relative col-span-2 mt-1 border-t border-ticket-line pt-2 font-semibold ${
                  compact ? 'h-6 text-sm' : 'h-8 text-lg'
                }`}
              >
                <motion.p
                  className="flex items-center gap-2 text-ticket-soft"
                  style={{ opacity: calmTimeOpacity }}
                >
                  <Timer className={compact ? 'size-4 shrink-0' : 'size-5 shrink-0'} />
                  <span className="num">Best before {fmtTime(listing.expiresAt)}, {timeLeft}</span>
                </motion.p>
                <motion.p
                  className="absolute inset-x-0 top-2 flex items-center gap-2 text-tomato"
                  style={{ opacity: urgentTimeOpacity }}
                >
                  <Timer className={compact ? 'size-4 shrink-0' : 'size-5 shrink-0'} />
                  <span className="num">Best before {fmtTime(listing.expiresAt)}, {timeLeft}</span>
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
export function StaticTicketCard({ listing, now, state = 'available', clipClass = 'block' }) {
  const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
  const code = pickupCode(listing._id) || 'MB4201';
  const timeLeft = freshness(listing.expiresAt, now).label;
  const bandClass =
    state === 'urgent'
      ? 'bg-tomato text-white'
      : state === 'claimed'
        ? 'bg-soon-soft text-soon'
        : state === 'collected'
          ? 'bg-primary text-on-primary'
          : 'bg-ticket-2 text-ticket-soft';

  return (
    <div className="ticket-shadow relative pt-1">
      {state !== 'collected' && (
        <span
          className={`rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2 ${clipClass}`}
          aria-hidden
        />
      )}
      <article className={`ticket overflow-hidden text-ticket-ink ${state === 'claimed' || state === 'collected' ? 'torn-bottom pb-2' : 'ticket-serrated'}`}>
        <div className={`flex items-center justify-between gap-2 px-4 py-2 text-xs font-semibold ${bandClass}`}>
          <span className="inline-flex items-center gap-1.5">
            <Category.icon className="size-3.5" aria-hidden />
            {Category.label}
          </span>
          <span>
            {state === 'urgent'
              ? timeLeft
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
          <h3 className="display-mid text-xl text-ticket-ink">{listing.title}</h3>
          <p className="mt-1 text-sm text-ticket-soft">
            {listing.donor?.organization || 'Local kitchen'}, {listing.city}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <FoodMark type={listing.foodType} />
            {state === 'collected' ? (
              <span className="kitchen-stamp text-xs text-primary">
                <CheckCircle2 className="size-3.5" aria-hidden />
                PICKED UP
              </span>
            ) : (
              <span className="num text-sm font-semibold">Feeds {fmtNumber(listing.estServings)}</span>
            )}
          </div>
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
                {state === 'urgent' ? timeLeft : `Best before ${fmtTime(listing.expiresAt)}`}
              </p>
            </div>
          </>
        )}
      </article>
      {(state === 'claimed' || state === 'collected') && (
        <div className="ticket torn-both mt-2 flex -rotate-[0.6deg] items-center justify-between rounded-none! px-4 py-5 text-ticket-ink">
          <span className="text-xs font-semibold">Pickup code</span>
          <span className="num font-mono text-sm font-semibold tracking-wider">{code}</span>
        </div>
      )}
    </div>
  );
}
