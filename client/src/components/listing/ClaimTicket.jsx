import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import clsx from 'clsx';
import { Mail, Phone } from 'lucide-react';
import { fmtAgo, fmtDayInline, fmtNumber, fmtTime, pickupCode } from '../../lib/format';
import { useListingActions } from '../../hooks/useListingActions';
import { useAuth } from '../../context/AuthContext';
import { ConfirmDialog } from '../Modal';
import { Button } from '../ui';
import './listing.css';

function Contact({ title, person }) {
  if (!person?.email) { return null; }
  const link = 'inline-flex min-h-9 items-center gap-2 font-semibold text-leaf hover:underline';
  return (
    <div className="mt-4">
      <p className="text-sm text-ticket-soft">{title}</p>
      <p className="font-semibold">
        {person.organization || person.name}
        {person.organization && <span className="font-normal text-ticket-soft">, {person.name}</span>}
      </p>
      <div className="flex flex-wrap gap-x-5 text-sm">
        {person.phone && (
          <a className={link} href={`tel:${person.phone.replaceAll(/\s/g, '')}`}>
            <Phone className="size-4" aria-hidden />
            {person.phone}
          </a>
        )}
        <a className={link} href={`mailto:${person.email}`}>
          <Mail className="size-4" aria-hidden />
          {person.email}
        </a>
      </div>
    </div>
  );
}

function Heading({ children }) {
  return (
    <h2 tabIndex={-1} className="display-mid text-3xl focus:outline-none">
      {children}
    </h2>
  );
}

function Code({ id }) {
  return <p className="mt-1 font-mono text-5xl font-semibold tracking-[0.18em] sm:text-6xl">{pickupCode(id)}</p>;
}

const note = (title, text) => ({
  text: (
    <>
      <Heading>{title}</Heading>
      <p className="mt-1.5 text-ticket-soft">{text}</p>
    </>
  ),
});

// What the bottom part of the ticket says and offers, for each status and viewer.
function stubContent({ listing, user, location, request }) {
  const isOwner = user && listing.donor?._id === user._id;
  const isClaimer = user && listing.claimedBy?._id === user._id;
  const { status } = listing;
  if (!user && status === 'available') {
    return {
      ...note('Can you collect it?', 'Sign in as an NGO or volunteer to claim this pickup.'),
      actions: (
        <>
          <Button to="/login" state={{ from: location.pathname }} size="lg" className="w-full">
            Sign in to claim
          </Button>
          <p className="text-center text-sm text-ticket-soft">
            New here?{' '}
            <Link to="/register?role=receiver" className="font-semibold text-leaf hover:underline">
              Create a receiver account
            </Link>
          </p>
        </>
      ),
    };
  }
  if (user?.role === 'receiver' && status === 'available') {
    return {
      ...note('Claim this pickup', 'Lock it in if you can collect during the pickup window.'),
      actions: (
        <Button size="lg" className="w-full" onClick={() => request('claim', listing)}>
          Claim this pickup
        </Button>
      ),
    };
  }
  if (isClaimer && status === 'claimed') {
    return {
      text: (
        <>
          <Heading>Your pickup code</Heading>
          <Code id={listing._id} />
          <p className="mt-1 text-ticket-soft">Show this to the donor when you collect.</p>
          <Contact title="Collect from" person={listing.donor} />
        </>
      ),
      actions: (
        <>
          <Button size="lg" className="w-full" onClick={() => request('complete', listing)}>
            I’ve collected it
          </Button>
          <Button variant="danger-ghost" className="w-full whitespace-normal" onClick={() => request('unclaim', listing)}>
            I can’t make it, release the claim
          </Button>
        </>
      ),
    };
  }
  if (isOwner && status === 'available') {
    return {
      ...note('Open for pickup', 'Waiting for an NGO to claim it. You can still make changes.'),
      actions: (
        <>
          <Button to={`/listings/${listing._id}/edit`} size="lg" className="w-full">
            Edit listing
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => request('cancel', listing)}>
              Cancel listing
            </Button>
            <Button variant="danger-ghost" onClick={() => request('delete', listing)}>
              Delete
            </Button>
          </div>
        </>
      ),
    };
  }
  if (isOwner && status === 'claimed') {
    return {
      text: (
        <>
          <Heading>Claimed {fmtAgo(listing.claimedAt)}</Heading>
          <p className="mt-1.5 text-ticket-soft">Ask for this pickup code when they arrive.</p>
          <Code id={listing._id} />
          <Contact title="Being collected by" person={listing.claimedBy} />
        </>
      ),
      actions: (
        <>
          <Button size="lg" className="w-full" onClick={() => request('complete', listing)}>
            Mark as picked up
          </Button>
          <Button variant="danger-ghost" className="w-full" onClick={() => request('cancel', listing)}>
            Cancel listing
          </Button>
        </>
      ),
    };
  }
  if (status === 'completed') {
    return note(
      'Collected',
      `Picked up ${fmtDayInline(listing.completedAt)} at ${fmtTime(listing.completedAt)}. ${fmtNumber(listing.estServings)} people were fed from this listing.`,
    );
  }
  if (status === 'claimed') { return note('Spoken for', 'Another organisation has claimed this and is on the way.'); }
  if (status === 'expired') { return note('Time ran out', 'The best-before time passed before anyone could collect it.'); }
  if (status === 'cancelled') { return note('Called off', 'The donor cancelled this listing.'); }
  return note('Open for pickup', 'Only NGO and volunteer accounts can claim food.');
}

/**
 * The large hanging ticket. Its bottom stub tears off at the perforation once a
 * claim succeeds, and stays torn for whoever claimed it.
 */
export function ClaimTicket({ listing, stubPad, onChange, children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion();
  const [claimedHere, setClaimedHere] = useState(false);
  const stubRef = useRef(null);
  const { action, request, dialogProps } = useListingActions({
    onSuccess: (type) => {
      if (type === 'delete') { return navigate('/dashboard', { replace: true }); }
      setClaimedHere(type === 'claim');
      return onChange();
    },
    onError: (err) => {
      if (err.status === 409) { onChange(); }
    },
  });

  const mine = Boolean(user) && listing.claimedBy?._id === user._id && ['claimed', 'completed'].includes(listing.status);
  // Held until the confirm dialog is gone, so the tear is not played behind it.
  const torn = mine && !(claimedHere && dialogProps.open);
  const animate = claimedHere && torn && !reduced;

  useEffect(() => {
    if (!claimedHere || !torn) { return; }
    // Later than the dialog's own queued focus, which would otherwise take it back and drop it.
    const timer = setTimeout(() => stubRef.current?.querySelector('h2')?.focus({ preventScroll: true }), 250);
    return () => clearTimeout(timer);
  }, [claimedHere, torn]);

  const { text, actions } = stubContent({ listing, user, location, request });

  return (
    <article className="ticket-shadow relative mx-auto max-w-4xl pt-1">
      <span className="rail-clip absolute -top-3.5 left-[18%] z-20" aria-hidden />
      <span className="rail-clip absolute -top-3.5 right-[18%] z-20" aria-hidden />
      <div className={clsx('ticket overflow-hidden rounded-b-none! shadow-none!', torn && 'torn-bottom pb-2')}>{children}</div>
      <motion.section
        ref={stubRef}
        aria-label="Pickup"
        initial={false}
        animate={
          animate
            ? { y: [0, 3, 34, 24], rotate: [0, -0.6, 2.2, 1.2] }
            : { y: torn ? 24 : 0, rotate: torn ? 1.2 : 0 }
        }
        transition={animate ? { duration: 0.75, delay: 0.18, times: [0, 0.2, 0.62, 1], ease: 'easeOut' } : { duration: 0 }}
        className={clsx('ticket rounded-none! shadow-none!', torn ? 'torn-both mb-8 pt-3' : 'torn-bottom')}
      >
        {!torn && <div className="ticket-tear" aria-hidden />}
        <div
          className={clsx('grid gap-5 px-5 pt-6 sm:px-8', actions && 'md:grid-cols-[1fr_17rem] md:items-end')}
          style={{ paddingBottom: stubPad }}
        >
          <div className="min-w-0 wrap-break-word">{text}</div>
          {actions && <div className="flex flex-col gap-2.5">{actions}</div>}
        </div>
      </motion.section>
      <ConfirmDialog {...dialogProps}>{action?.body}</ConfirmDialog>
    </article>
  );
}
