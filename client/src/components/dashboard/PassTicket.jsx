import { useState } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import clsx from 'clsx';
import { toast } from 'sonner';
import { Check, Copy, Mail, MapPin, Pencil, Phone, Timer, Trash2 } from 'lucide-react';
import { CATEGORIES, UNITS } from '../../lib/constants';
import { fmtDayInline, fmtNumber, fmtTime, fmtWindow, pickupCode, ticketLife, fmtStamp } from '../../lib/format';
import { FoodMark } from '../FoodMark';
import { StatusStamp } from '../StatusStamp';
import { Button } from '../ui';

const urgencyTop = {
  urgent: 'bg-tomato text-white',
  soon: 'bg-amber-soft text-amber',
  fine: 'bg-ticket-2 text-ticket-soft',
  plenty: 'bg-ticket-2 text-ticket-soft',
  gone: 'bg-ticket-2 text-ticket-soft',
};

const urgencyText = {
  urgent: 'text-tomato',
  soon: 'text-amber',
  fine: 'text-ticket-soft',
  plenty: 'text-ticket-soft',
  gone: 'text-ticket-soft',
};

function ContactDetails({ person, label }) {
  if (!person?.email && !person?.phone && !person?.organization && !person?.name) {
    return null;
  }
  return (
    <div className="space-y-1 text-sm">
      <p className="text-xs font-medium text-ticket-soft">{label}</p>
      <p className="font-semibold text-ticket-ink">{person.organization || person.name}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
        {person.phone && (
          <a
            href={`tel:${person.phone.replaceAll(/\s/g, '')}`}
            className="inline-flex min-h-8 items-center gap-1.5 font-medium text-leaf hover:underline"
          >
            <Phone className="size-3.5 shrink-0" aria-hidden />
            <span className="num">{person.phone}</span>
          </a>
        )}
        {person.email && (
          <a
            href={`mailto:${person.email}`}
            className="inline-flex min-h-8 items-center gap-1.5 font-medium text-leaf hover:underline"
          >
            <Mail className="size-3.5 shrink-0" aria-hidden />
            <span>Email</span>
          </a>
        )}
      </div>
    </div>
  );
}

function PickupCodeStrip({ id }) {
  const code = pickupCode(id);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success(`Copied pickup code ${code}`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info(`Pickup code: ${code}`);
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 bg-ticket-2 px-4 py-2.5">
      <div>
        <p className="text-xs font-medium text-ticket-soft">Pickup code</p>
        <p className="num font-mono text-2xl leading-tight font-semibold tracking-[0.14em] text-ticket-ink">
          {code}
        </p>
      </div>
      <button
        type="button"
        onClick={() => void copy()}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-ticket-ink ring-1 ring-inset ring-ticket-line transition-colors hover:bg-ticket hover:ring-ticket-ink"
        aria-label={`Copy pickup code ${code}`}
      >
        {copied ? (
          <>
            <Check className="size-3.5 text-leaf" aria-hidden />
            Copied
          </>
        ) : (
          <>
            <Copy className="size-3.5" aria-hidden />
            Copy
          </>
        )}
      </button>
    </div>
  );
}

export function PassTicket({ listing, role, now, onAction, baseRotate = 0, clipClass = 'block' }) {
  const reduced = useReducedMotion();
  const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
  const life = ticketLife(listing.expiresAt, now);
  const isClaimed = listing.status === 'claimed';
  const isDonor = role === 'donor';
  const contact = isDonor ? listing.claimedBy : listing.donor;

  return (
    <motion.article
      layout
      initial={reduced ? { opacity: 1 } : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0, rotate: reduced ? 0 : baseRotate }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
      transition={{ type: 'spring', bounce: 0.12, visualDuration: 0.26 }}
      style={{ transformOrigin: '50% -14px' }}
      className="ticket-shadow relative -mt-2 flex h-full w-full flex-col pt-1"
    >
      <span
        className={clsx(
          'rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2',
          clipClass,
        )}
        aria-hidden
      />

      <div className="ticket ticket-serrated flex h-full flex-col overflow-hidden text-ticket-ink">
        <div
          className={clsx(
            'flex items-center justify-between gap-2 px-4 py-2 text-xs font-semibold',
            isClaimed ? 'bg-amber-soft text-amber' : urgencyTop[life.tier],
          )}
        >
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <Category.icon className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{Category.label}</span>
          </span>
          {listing.status !== 'available' && <StatusStamp status={listing.status} />}
        </div>

        <div className="flex flex-1 flex-col gap-2.5 px-4 pt-4 pb-3.5">
          <h3 className="display-mid text-[1.25rem] leading-[1.15] text-ticket-ink">
            <Link
              to={`/listings/${listing._id}`}
              className="hover:text-leaf hover:underline focus-visible:outline-none"
            >
              {listing.title}
            </Link>
          </h3>

          <p className="num text-sm text-ticket-soft">
            {fmtWindow(listing.pickupStart, listing.pickupEnd, new Date(now))}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-sm">
            <span className="num font-semibold text-ticket-ink">
              {fmtNumber(listing.quantity)} {UNITS[listing.unit] ?? listing.unit}, feeds{' '}
              {fmtNumber(listing.estServings)}
            </span>
            {listing.foodType && <FoodMark type={listing.foodType} />}
          </div>

          {!isDonor && listing.pickupAddress && (
            <p className="flex items-start gap-1.5 text-sm text-ticket-soft">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                {listing.pickupAddress}
                {listing.city ? `, ${listing.city}` : ''}
              </span>
            </p>
          )}

          {!isClaimed && life.urgency !== 'gone' && (
            <p
              className={clsx(
                'flex items-center gap-1.5 text-sm font-semibold',
                urgencyText[life.tier],
              )}
            >
              <Timer className="size-4 shrink-0" aria-hidden />
              <span className="num">
                Best before {fmtTime(listing.expiresAt)}, {life.label}
              </span>
            </p>
          )}
        </div>

        {isClaimed && (
          <>
            <div className="ticket-tear" aria-hidden />
            <div className="mt-2.5">
              {listing.claimedAt && (
                <p className="px-4 pb-2 text-sm font-semibold text-amber">Claimed {fmtStamp(listing.claimedAt, new Date(now))}</p>
              )}
              <PickupCodeStrip id={listing._id} />
            </div>
            <div className="px-4 pt-3 pb-2">
              <ContactDetails
                person={contact}
                label={isDonor ? 'Collector coming for pickup' : 'Kitchen contact'}
              />
            </div>
          </>
        )}

        {!isClaimed && <div className="ticket-tear mt-auto" aria-hidden />}

        <div
          className={clsx(
            'flex flex-wrap items-center gap-2 px-4 pt-3.5',
            isClaimed ? 'pb-7' : 'pb-6',
          )}
          style={!isClaimed ? { paddingBottom: `${Math.max(24, Math.min(40, life.stubPad + 8))}px` } : undefined}
        >
          {isClaimed ? (
            <>
              <Button
                size="sm"
                className="flex-1"
                onClick={() => onAction('complete', listing)}
              >
                {isDonor ? 'Mark as picked up' : 'I’ve collected it'}
              </Button>
              {!isDonor && (
                <Button
                  variant="danger-ghost"
                  size="sm"
                  onClick={() => onAction('unclaim', listing)}
                >
                  Release
                </Button>
              )}
            </>
          ) : (
            <>
              <div className="mr-auto text-xs text-ticket-soft">
                Pickup {fmtDayInline(listing.pickupStart, new Date(now))} ·{' '}
                <span className="num font-semibold text-ticket-ink">
                  {fmtTime(listing.pickupStart)}
                </span>
              </div>
              <Button to={`/listings/${listing._id}/edit`} variant="secondary" size="sm">
                <Pencil className="size-3.5" aria-hidden />
                Edit
              </Button>
              <Button
                variant="danger-ghost"
                size="sm"
                onClick={() => onAction('delete', listing)}
              >
                <Trash2 className="size-3.5" aria-hidden />
                Delete
              </Button>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}
