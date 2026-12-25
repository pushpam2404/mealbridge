import clsx from 'clsx';
import { Link } from 'react-router';
import { Trash2 } from 'lucide-react';
import { CATEGORIES, UNITS } from '../../lib/constants';
import { fmtNumber, fmtWindow } from '../../lib/format';
import { StatusStamp } from '../StatusStamp';
import { Button } from '../ui';

export function HistoryLedger({ items, total = items.length, role, now, onAction, compact = false }) {
  const isDonor = role === 'donor';

  return (
    <div className="ticket overflow-hidden text-ticket-ink">
      <div className="flex items-center justify-between gap-3 bg-ticket-2 px-5 py-3 text-sm">
        <span className="font-semibold text-ticket-ink">
          {isDonor ? 'Past listings' : 'Past collections'}
        </span>
        <span className="num text-ticket-soft">
          {total > items.length && `${items.length} of `}
          {total} record{total === 1 ? '' : 's'}
        </span>
      </div>

      <ul className="divide-y divide-ticket-line">
        {items.map((listing) => {
          const Category = CATEGORIES[listing.category] ?? CATEGORIES.cooked;
          return (
            <li
              key={listing._id}
              className={clsx('flex flex-col gap-3 px-5 py-4', !compact && 'sm:flex-row sm:items-center sm:gap-4')}
            >
              <div className={clsx('hidden size-10 shrink-0 place-items-center rounded-md bg-ticket-2', !compact && 'sm:grid')}>
                <Category.icon className="size-4.5 text-ticket-soft" aria-hidden />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/listings/${listing._id}`}
                    className="font-semibold text-ticket-ink hover:text-primary hover:underline"
                  >
                    {listing.title}
                  </Link>
                  <StatusStamp status={listing.status} />
                </div>
                <p className="num text-sm text-ticket-soft">
                  {fmtWindow(listing.pickupStart, listing.pickupEnd, new Date(now))}
                  <span aria-hidden> · </span>
                  {fmtNumber(listing.quantity)} {UNITS[listing.unit] ?? listing.unit}, feeds{' '}
                  {fmtNumber(listing.estServings)}
                  {!isDonor && listing.donor?.organization && (
                    <>
                      <span aria-hidden> · </span>
                      From {listing.donor.organization}
                    </>
                  )}
                </p>
              </div>

              {isDonor && ['expired', 'cancelled'].includes(listing.status) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="self-start sm:self-auto"
                  onClick={() => onAction('delete', listing)}
                >
                  <Trash2 className="size-4" aria-hidden />
                  Remove
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
