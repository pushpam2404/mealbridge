import { useState } from 'react';
import clsx from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CATEGORIES, UNITS } from '../../lib/constants';
import { fmtDayInline, fmtNumber, fmtTime, ticketLife } from '../../lib/format';
import { FoodMark } from '../FoodMark';
import '../stub/torn.css';

const bandTone = {
  urgent: 'bg-tomato text-white',
  soon: 'bg-amber-soft text-amber',
};

// The form holds '' for a cleared date and a string for every number, so nothing is formatted before this.
const asDate = (value) => (value && !Number.isNaN(+new Date(value)) ? new Date(value) : null);
const asCount = (value) => (Number(value) > 0 ? fmtNumber(Number(value)) : null);

function Blank({ label, className }) {
  return (
    <span className={clsx('inline-block h-[0.9em] border-b-2 border-dashed border-ticket-line align-baseline', className)}>
      <span className="sr-only">{label} not filled in</span>
    </span>
  );
}

function summary(values, now) {
  const expires = asDate(values.expiresAt);
  const life = expires && ticketLife(expires, now);
  const bestBefore = !life
    ? 'Best before not set'
    : life.urgency === 'gone'
      ? life.label
      : `Best before ${fmtTime(expires)}, ${life.label}`;
  return { life, bestBefore };
}

export function LiveTicket({ values, organization, now }) {
  const { life, bestBefore } = summary(values, now);
  const Category = CATEGORIES[values.category];
  const start = asDate(values.pickupStart);
  const end = asDate(values.pickupEnd);
  const quantity = asCount(values.quantity);
  const servings = asCount(values.estServings);
  const place = [values.pickupAddress.split(',').at(-1).trim(), values.city.trim()].filter(Boolean).join(', ');

  return (
    <div className="ticket-shadow">
      <div className="ticket torn-bottom overflow-hidden rounded-b-none! shadow-none!">
        <div className={clsx('flex items-center gap-2 px-4 py-2 text-sm font-semibold', bandTone[life?.tier] ?? 'bg-ticket-2 text-ticket-soft')}>
          {Category ? (
            <>
              <Category.icon className="size-4" aria-hidden />
              {Category.label}
            </>
          ) : (
            <Blank label="Category" className="w-28" />
          )}
        </div>
        <div className="space-y-2 px-4 pt-4 pb-4 wrap-break-word">
          <p className="display-mid text-2xl">{values.title.trim() || <Blank label="Title" className="w-full" />}</p>
          {organization && <p className="text-sm font-semibold">{organization}</p>}
          <p className="text-sm text-ticket-soft">{place || <Blank label="Address" className="w-40" />}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            {values.foodType ? <FoodMark type={values.foodType} /> : <Blank label="Food type" className="w-16" />}
            {values.allergens.length > 0 && <span className="font-semibold text-amber">Contains {values.allergens.join(', ')}</span>}
          </p>
          {values.description.trim() && <p className="line-clamp-3 text-sm text-ticket-soft">{values.description}</p>}
        </div>
        <div className="ticket-tear" aria-hidden />
        <div className="space-y-2.5 px-4 pt-3.5" style={{ paddingBottom: life?.stubPad ?? 40 }}>
          <div>
            <p className="text-xs font-medium text-ticket-soft">Pickup {start && fmtDayInline(start, new Date(now))}</p>
            <p className="num font-bold">
              {start ? fmtTime(start) : <Blank label="Start time" className="w-14" />} –{' '}
              {end ? fmtTime(end) : <Blank label="End time" className="w-14" />}
            </p>
          </div>
          <p className="num flex justify-between gap-3 font-bold">
            <span>{quantity ? `${quantity} ${UNITS[values.unit]}` : <Blank label="Quantity" className="w-16" />}</span>
            <span>Feeds {servings ?? <Blank label="Number of people" className="w-10" />}</span>
          </p>
          <p className={clsx('num border-t border-ticket-line pt-2 text-sm font-semibold', life?.tier === 'urgent' ? 'text-tomato' : life?.tier === 'soon' ? 'text-amber' : 'text-ticket-soft')}>
            {bestBefore}
          </p>
        </div>
      </div>
    </div>
  );
}

// Phone: a slim bar pinned under the form that opens into the whole ticket, leaving every field where it is.
export function TicketDock({ values, organization, now }) {
  const [open, setOpen] = useState(false);
  const { life, bestBefore } = summary(values, now);
  const Chevron = open ? ChevronDown : ChevronUp;
  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-6 border-t-2 border-ground-line bg-ground-deep px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden">
      {open && (
        <div id="ticket-dock" className="mx-auto max-h-[62dvh] max-w-sm overflow-y-auto pt-1 pb-3">
          <LiveTicket values={values} organization={organization} now={now} />
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="ticket-dock"
        onClick={() => setOpen((o) => !o)}
        className={clsx('mx-auto flex min-h-12 w-full max-w-sm items-center gap-3 rounded-md px-3 text-left', bandTone[life?.tier] ?? 'bg-ticket text-ticket-ink')}
      >
        <span className="min-w-0 flex-1">
          <span className="display-mid block truncate text-xl">{values.title.trim() || 'Your ticket'}</span>
          <span className="num block truncate text-xs font-semibold">{bestBefore}</span>
        </span>
        <span className="text-sm font-semibold">{open ? 'Hide' : 'See ticket'}</span>
        <Chevron className="size-4 shrink-0" aria-hidden />
      </button>
    </div>
  );
}
