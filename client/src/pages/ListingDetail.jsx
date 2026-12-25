import { travelStyle } from '../components/browse/useTravel';
import { OpenTickets } from '../components/OpenTickets';
import { Link, useParams } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { CATEGORIES, STATUS, UNITS } from '../lib/constants';
import { fmtAgo, fmtDay, fmtNumber, fmtStamp, fmtTime, fmtWindow, ticketLife } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { useAuth } from '../context/AuthContext';
import { FoodMark } from '../components/FoodMark';
import { TicketRail } from '../components/TicketRail';
import { TicketSkeleton } from '../components/Ticket';
import { ClaimTicket } from '../components/listing/ClaimTicket';
import { Button, Container, EmptyState, ErrorState } from '../components/ui';
import { useTitle } from '../hooks/useTitle';

const bandTone = {
  urgent: 'bg-tomato text-white',
  soon: 'bg-soon-soft text-soon',
  fine: 'bg-ticket-2 text-ticket-ink',
  plenty: 'bg-ticket-2 text-ticket-ink',
  gone: 'bg-ticket-2 text-ticket-soft',
};

const stampTone = {
  claimed: 'text-soon',
  completed: 'text-primary',
  expired: 'text-ticket-soft',
  cancelled: 'text-tomato',
};

function Band({ listing, life, now }) {
  const { status } = listing;
  const live = status === 'available' || status === 'claimed';
  const bestBefore = `Best before ${fmtDay(listing.expiresAt, new Date(now))}, ${fmtTime(listing.expiresAt)}`;
  return (
    <div className={clsx('flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-8', live ? bandTone[life.tier] : bandTone.gone)}>
      <p>
        {live && <span className="display num block text-3xl sm:text-4xl">{life.label}</span>}
        <span className="num text-sm font-semibold">{bestBefore}</span>
      </p>
      {status !== 'available' && (
        <motion.span
          key={status}
          initial={{ scale: 1.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.35, visualDuration: 0.3 }}
          className="inline-block"
        >
          <span className={clsx('kitchen-stamp bg-ticket text-2xl!', stampTone[status])}>
            {status === 'completed' ? 'Collected' : STATUS[status]?.label}
            {status === 'claimed' && listing.claimedAt && ` ${fmtStamp(listing.claimedAt, new Date(now))}`}
          </span>
        </motion.span>
      )}
    </div>
  );
}

function Fact({ label, children }) {
  return (
    <div className="border-t border-ticket-line pt-2.5">
      <dt className="text-sm text-ticket-soft">{label}</dt>
      <dd className="num mt-0.5 text-lg font-bold wrap-break-word">{children}</dd>
    </div>
  );
}

function Order({ listing, now }) {
  const Category = CATEGORIES[listing.category];
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${listing.pickupAddress}, ${listing.city}`)}`;

  return (
    <div className="grid gap-x-10 gap-y-6 px-5 py-6 sm:px-8 md:grid-cols-[1.3fr_1fr]">
      <div className="min-w-0 wrap-break-word">
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-ticket-soft">
          <Category.icon className="size-4" aria-hidden />
          <span className="font-semibold">{Category.label}</span>
          <span>posted {fmtAgo(listing.createdAt, now)}</span>
        </p>
        <h1 className={clsx('display mt-2 text-3xl sm:text-4xl', listing.status === 'cancelled' && 'line-through decoration-tomato decoration-4')}>
          {listing.title}
        </h1>
        {listing.donor?.organization && <p className="mt-2 text-lg font-semibold">{listing.donor.organization}</p>}
        {listing.description && <p className="mt-3 max-w-prose text-ticket-soft">{listing.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <FoodMark type={listing.foodType} />
          {listing.allergens.length > 0 && <span className="text-sm font-semibold text-soon">Contains {listing.allergens.join(', ')}</span>}
        </div>
      </div>

      <dl className="flex min-w-0 flex-col gap-3">
        <Fact label="Pickup window">{fmtWindow(listing.pickupStart, listing.pickupEnd, new Date(now))}</Fact>
        <Fact label="Quantity">
          {fmtNumber(listing.quantity)} {UNITS[listing.unit]}, feeds about {fmtNumber(listing.estServings)} people
        </Fact>
        <Fact label="Pickup address">
          {listing.pickupAddress}, {listing.city}
          <a href={mapsUrl} target="_blank" rel="noreferrer" className="flex min-h-9 w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Open in Maps
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </Fact>
      </dl>
    </div>
  );
}

// The ticket keeps a readable width; other open tickets take the rest of the rail.
const SPLIT = 'xl:grid xl:grid-cols-[minmax(0,56rem)_minmax(0,1fr)] xl:items-start xl:gap-10';

export default function ListingDetail() {
  const { id } = useParams();
  const now = useNow();
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => api.listing(id), [id, user?._id]);
  const listing = data?.listing;
  useTitle(listing?.title ?? 'Listing');

  if (loading && !listing) {
    return (
      <div className="pt-16" aria-busy="true">
        <TicketRail>
          <Container>
            <div className="max-w-4xl max-xl:mx-auto" style={travelStyle(id)}>
              <TicketSkeleton height={460} />
            </div>
          </Container>
        </TicketRail>
      </div>
    );
  }
  if (error) {
    return (
      <Container className="py-12">
        {error.status === 404 || error.status === 400 ? (
          <EmptyState beside={<OpenTickets exclude={id} />} title="This listing doesn’t exist" action={<Button variant="accent" to="/browse">Browse open listings</Button>}>
            It may have been deleted by the donor.
          </EmptyState>
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </Container>
    );
  }

  const life = ticketLife(listing.expiresAt, now);
  const live = listing.status === 'available' || listing.status === 'claimed';

  return (
    <div className="pt-5 pb-12">
      <Container className="pb-4">
        <div className={clsx('max-xl:mx-auto max-xl:max-w-4xl', SPLIT, 'xl:items-end')}>
          <Link to="/browse" className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-ground-soft hover:text-ground-ink">
            <ArrowLeft className="size-4" aria-hidden />
            All listings
          </Link>
          <p className="display-mid hidden text-xl text-ground-ink xl:block">Also open now</p>
        </div>
      </Container>
      <TicketRail>
        <Container className={SPLIT}>
          {/* Same name as the ticket on Find food, so that ticket grows into this one */}
          <div className="min-w-0" style={travelStyle(listing._id)}>
            <ClaimTicket key={listing._id} listing={listing} stubPad={live ? life.stubPad : 28} onChange={reload}>
              <Band listing={listing} life={life} now={now} />
              <Order listing={listing} now={now} />
            </ClaimTicket>
          </div>
          <OpenTickets exclude={listing._id} label="Also open now" className="hidden xl:block" />
        </Container>
      </TicketRail>
    </div>
  );
}
