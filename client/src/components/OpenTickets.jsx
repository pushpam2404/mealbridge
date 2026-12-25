import clsx from 'clsx';
import { Ticket } from './Ticket';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { api } from '../lib/api';
import { firstRowOnly, REST_ANGLES, TICKET_COLS } from '../lib/columns';

const MAX = 7;

/** One row of real open listings, as many as fit beside whatever the page is about. */
export function OpenTickets({ exclude, className, label = 'Open right now' }) {
  const now = useNow();
  const { data } = useAsync(() => api.listings({ limit: MAX + 1 }), []);
  const items = (data?.items ?? []).filter((l) => l._id !== exclude).slice(0, MAX);
  if (!items.length) { return null; }

  return (
    <section className={clsx('@container min-w-0', className)} aria-label={label}>
      <div className={clsx('grid gap-x-6', TICKET_COLS)}>
        {items.map((listing, i) => (
          <div key={listing._id} className={firstRowOnly(i)}>
            <Ticket listing={listing} now={now} headingLevel="h2" baseRotate={REST_ANGLES[i % REST_ANGLES.length]} />
          </div>
        ))}
      </div>
    </section>
  );
}
