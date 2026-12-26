import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { animate, motion, useReducedMotion } from 'motion/react';
import clsx from 'clsx';
import { ChevronsRight, Mail, Phone } from 'lucide-react';
import { fmtAgo, fmtDayInline, fmtNumber, fmtTime, pickupCode } from '../../lib/format';
import { useListingActions } from '../../hooks/useListingActions';
import { useAuth } from '../../context/AuthContext';
import { ConfirmDialog } from '../Modal';
import { Button } from '../ui';
import { Fibres } from '../stub/Fibres';
import { BREAK, LANDED } from '../stub/tear';
import { useStubPull } from './useStubPull';
import '../stub/torn.css';

function Contact({ title, person }) {
  if (!person?.email) { return null; }
  const link = 'inline-flex min-h-9 items-center gap-2 font-semibold text-primary hover:underline';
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
    <h2 tabIndex={-1} className="display-mid text-2xl focus:outline-none">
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
function stubContent({ listing, user, location, request, claiming }) {
  const isOwner = user && listing.donor?._id === user._id;
  const isClaimer = user && listing.claimedBy?._id === user._id;
  const { status } = listing;
  if (!user && status === 'available') {
    return {
      ...note('Claim this food', 'You need an NGO account to claim it.'),
      actions: (
        <>
          <Button to="/login" state={{ from: location.pathname }} size="lg" className="w-full">
            Sign in to claim
          </Button>
          <p className="text-center text-sm text-ticket-soft">
            New here?{' '}
            <Link to="/register?role=receiver" className="font-semibold text-primary hover:underline">
              Create an NGO account
            </Link>
          </p>
        </>
      ),
    };
  }
  if (user?.role === 'receiver' && status === 'available') {
    return {
      ...note('Claim this food', 'Only claim it if you can get there during the pickup time.'),
      actions: (
        <Button size="lg" className="w-full" loading={claiming} onClick={() => request('claim', listing)}>
          Claim pickup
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
          <p className="mt-1 text-ticket-soft">Show this at the kitchen.</p>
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
      ...note('Not claimed yet', 'You can edit it until an NGO claims it.'),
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
      `Picked up ${fmtDayInline(listing.completedAt)} at ${fmtTime(listing.completedAt)}. Enough for about ${fmtNumber(listing.estServings)} people.`,
    );
  }
  if (status === 'claimed') { return note('Already claimed', 'Another NGO is collecting this one.'); }
  if (status === 'expired') { return note('Expired', 'Nobody collected it before the best-before time.'); }
  if (status === 'cancelled') { return note('Cancelled', 'The kitchen cancelled this listing.'); }
  return note('Open for pickup', 'Only NGO accounts can claim food.');
}

// The grab tab for pulling the stub off. Pointer only: the button beside it does the same for everyone else.
function PullTab({ handlers, claiming }) {
  return (
    <div className="flex flex-col items-start gap-2 px-5 pt-4 sm:flex-row sm:items-center sm:gap-3 sm:px-8" aria-hidden>
      <div
        {...handlers}
        data-pull-tab
        className={clsx(
          'flex h-14 w-44 shrink-0 cursor-grab touch-pan-y items-center justify-between gap-2 rounded-md bg-code px-4 font-semibold text-on-code select-none active:cursor-grabbing',
          claiming && 'pointer-events-none opacity-70',
        )}
      >
        {claiming ? 'Claiming…' : 'Pull to claim'}
        <ChevronsRight className="size-5" />
      </div>
      <p className="text-sm text-ticket-soft">
        Pull the ticket sideways to claim it. The kitchen will see your contact details.
      </p>
    </div>
  );
}

/**
 * The large hanging ticket. Its bottom stub can be pulled off to claim it, and
 * lands on the claimer's pass under the ticket.
 */
export function ClaimTicket({ listing, stubPad, onChange, children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion();
  const [claimedHere, setClaimedHere] = useState(false);
  const [freed, setFreed] = useState(false);
  const [reason, setReason] = useState(null);
  const lastTop = useRef(0);
  const fired = useRef(false);
  const stub = useStubPull({
    onBreak: () => {
      if (fired.current) { return; }
      fired.current = true;
      setReason(null);
      setFreed(true);
      void run('claim', listing);
    },
  });
  const { stubRef, pull, x, y, rotate, reattach } = stub;
  const { action, busy, request, run, dialogProps } = useListingActions({
    onSuccess: (type) => {
      if (type === 'delete') { return navigate('/dashboard', { replace: true }); }
      setClaimedHere(type === 'claim');
      setReason(null);
      if (type === 'unclaim') {
        fired.current = false;
        setFreed(false);
        reattach();
      }
      return onChange();
    },
    onError: (err, type) => {
      if (type === 'claim') {
        fired.current = false;
        setFreed(false);
        setReason(err.message);
        reattach();
      }
      if (err.status === 409) { onChange(); }
    },
  });

  const mine = Boolean(user) && listing.claimedBy?._id === user._id && ['claimed', 'completed'].includes(listing.status);
  // After a claim made just now, it waits for the dialog to close and for the stub to break free.
  const torn = mine && (!claimedHere || (!dialogProps.open && (freed || Boolean(reduced))));
  const broken = torn || freed;
  const claiming = freed && !mine;
  const canPull = !reduced && user?.role === 'receiver' && listing.status === 'available';

  // Claimed with the button: play the tear the pull would have played.
  const needsSnap = claimedHere && mine && !dialogProps.open && !freed && !reduced;
  useEffect(() => {
    if (!needsSnap) { return; }
    const tear = stub.snap();
    void tear.then(() => setFreed(true));
    return () => tear.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsSnap]);

  // Carries the stub from where it was hanging down onto the pass.
  useLayoutEffect(() => {
    if (!torn) { return; }
    pull.set(BREAK);
    if (!claimedHere || reduced) {
      x.set(0);
      y.set(0);
      rotate.set(LANDED);
      return;
    }
    y.set(y.get() + lastTop.current - stubRef.current.offsetTop);
    const spring = { type: 'spring', bounce: 0.3, visualDuration: 0.55 };
    animate(x, 0, spring);
    animate(y, 0, spring);
    animate(rotate, LANDED, spring);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [torn]);

  useLayoutEffect(() => {
    lastTop.current = stubRef.current.offsetTop;
  });

  useEffect(() => {
    if (!claimedHere || !torn) { return; }
    // Later than the dialog's own queued focus, which would otherwise take it back and drop it.
    const timer = setTimeout(() => {
      stubRef.current?.querySelector('h2')?.focus({ preventScroll: true });
      stubRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    }, reduced ? 250 : 600);
    return () => clearTimeout(timer);
  }, [claimedHere, torn, reduced, stubRef]);

  const { text, actions } = stubContent({ listing, user, location, request, claiming: claiming && busy });

  return (
    <article className="relative w-full max-w-4xl pt-1 max-xl:mx-auto">
      <span className="rail-clip absolute -top-3.5 left-[18%] z-20" aria-hidden />
      <span className="rail-clip absolute -top-3.5 right-[18%] z-20" aria-hidden />
      <div className="ticket-shadow">
        <div className={clsx('ticket overflow-hidden rounded-b-none! shadow-none!', broken && 'torn-bottom pb-2')}>{children}</div>
      </div>
      {torn ? (
        <div className="mt-6">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <p className="display-mid text-xl text-ground-ink">Your half of the ticket</p>
            <Link to="/dashboard" className="text-sm font-semibold text-accent hover:underline">
              See it in My pickups
            </Link>
          </div>
          <div className="steel-rail" aria-hidden />
        </div>
      ) : (
        <Fibres pull={pull} />
      )}
      <motion.div
        ref={stubRef}
        style={{ x, y, rotate, originX: 1, originY: 0 }}
        className={clsx('relative scroll-mb-4', torn && 'z-10 mb-8')}
      >
        {torn && <span className="rail-clip absolute -top-3.5 left-1/2 z-20 -translate-x-1/2" aria-hidden />}
        <div className="ticket-shadow">
          <section aria-label="Pickup" className={clsx('ticket rounded-none! shadow-none!', broken ? 'torn-both pt-3' : 'torn-bottom')}>
            {!broken && <div className="ticket-tear" aria-hidden />}
            {canPull && <PullTab handlers={stub.tab} claiming={claiming} />}
            {reason && (
              <p role="alert" className="mx-5 mt-4 font-semibold text-tomato sm:mx-8">
                Not claimed: {reason}
              </p>
            )}
            <div
              className={clsx('grid gap-5 px-5 pt-6 sm:px-8', actions && 'md:grid-cols-[1fr_17rem] md:items-end')}
              style={{ paddingBottom: stubPad }}
            >
              <div className="min-w-0 wrap-break-word">{text}</div>
              {actions && <div className="flex flex-col gap-2.5">{actions}</div>}
            </div>
          </section>
        </div>
      </motion.div>
      <ConfirmDialog {...dialogProps}>{action?.body}</ConfirmDialog>
    </article>
  );
}
