import { OpenTickets } from '../components/OpenTickets';
import { firstRowOnly, REST_ANGLES, TICKET_COLS } from '../lib/columns';
import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import clsx from 'clsx';
import { Plus } from 'lucide-react';
import { api } from '../lib/api';
import { fmtNumber } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import { useListingActions } from '../hooks/useListingActions';
import { useNow } from '../hooks/useNow';
import { useAuth } from '../context/AuthContext';
import { TicketRail } from '../components/TicketRail';
import { Crate } from '../components/depth/Crate';
import { TicketSkeleton } from '../components/Ticket';
import { PassTicket } from '../components/dashboard/PassTicket';
import { HistoryLedger } from '../components/dashboard/HistoryLedger';
import { ConfirmDialog } from '../components/Modal';
import { Button, Container, EmptyState, ErrorState, Skeleton } from '../components/ui';
import { useTitle } from '../hooks/useTitle';


const TABS = {
  donor: [
    { key: 'active', label: 'Active', statuses: ['claimed', 'available'] },
    { key: 'history', label: 'History', statuses: ['completed', 'expired', 'cancelled'] },
  ],
  receiver: [
    { key: 'claimed', label: 'To collect', statuses: ['claimed'] },
    { key: 'history', label: 'Collected', statuses: ['completed', 'expired', 'cancelled'] },
  ],
};

function ImpactLine({ role }) {
  const { data, loading } = useAsync(() => api.myStats(), []);

  if (loading && !data) {
    return <Skeleton className="mt-3 h-5 w-72 sm:w-96" />;
  }
  if (!data) {
    return null;
  }

  const { meals, kg, co2, pickups } = data.impact;
  const parts = [
    { value: fmtNumber(meals), label: role === 'donor' ? 'meals donated' : 'meals collected' },
    { value: `${fmtNumber(kg)} kg`, label: 'rescued' },
    { value: `${fmtNumber(Math.round(co2))} kg`, label: 'CO₂e avoided' },
    { value: fmtNumber(pickups), label: pickups === 1 ? 'pickup' : 'pickups' },
  ];

  return (
    <p className="num mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ground-soft sm:text-[0.95rem]">
      {parts.map((part) => (
        <span key={part.label} className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
          <strong className="font-semibold text-ground-ink">{part.value}</strong>
          <span>{part.label}</span>
        </span>
      ))}
    </p>
  );
}

function PassTab({ active, onClick, id, count, children }) {
  return (
    <button
      type="button"
      role="tab"
      id={id}
      aria-selected={active}
      aria-controls="tab-panel"
      tabIndex={active ? 0 : -1}
      onClick={onClick}
      className={clsx(
        'relative inline-flex h-9 shrink-0 items-center gap-2 rounded-md px-3.5 text-sm font-semibold whitespace-nowrap transition-colors',
        active
          ? 'text-on-accent'
          : 'text-ground-soft ring-1 ring-inset ring-ground-line hover:bg-ground-alt hover:text-ground-ink',
      )}
    >
      {active && (
        <motion.span
          layoutId="dash-tab-pill"
          className="absolute inset-0 rounded-md bg-accent"
          transition={{ type: 'spring', bounce: 0.16, visualDuration: 0.24 }}
        />
      )}
      <span className="relative">{children}</span>
      <span
        className={clsx(
          'num relative rounded-full px-1.5 py-0.5 text-xs leading-none font-semibold',
          active ? 'bg-on-accent/15 text-on-accent' : 'bg-ground-alt text-ground-soft',
        )}
      >
        {count}
      </span>
    </button>
  );
}

// Width each group asks for when two hang side by side
const share = (items) => ({ flexGrow: items.length, flexBasis: `${Math.min(items.length, 3) * 19}rem` });

function RailGrid({ items, role, now, onAction }) {
  return (
    <Container className="@container">
      <div className={clsx('grid gap-x-6 gap-y-10', TICKET_COLS)}>
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((listing, idx) => (
            <PassTicket
              key={listing._id}
              listing={listing}
              role={role}
              now={now}
              onAction={onAction}
              baseRotate={REST_ANGLES[idx % REST_ANGLES.length]}
              clipClass={firstRowOnly(idx)}
            />
          ))}
        </AnimatePresence>
      </div>
    </Container>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const isDonor = user.role === 'donor';
  useTitle(isDonor ? 'My listings' : 'My pickups');
  const now = useNow();
  const tabs = TABS[user.role];
  const [tab, setTab] = useState(tabs[0].key);

  const { data, loading, error, reload, setData } = useAsync(() => api.myListings(), []);
  const { pending, action, request, dialogProps } = useListingActions({
    onSuccess: (type, listing) =>
      type === 'delete'
        ? setData((d) => ({ items: d.items.filter((l) => l._id !== listing._id) }))
        : reload(),
    onError: () => reload(),
  });

  const onTabKey = (e) => {
    const i = tabs.findIndex((t) => t.key === tab);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) {
      return;
    }
    e.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    setTab(target.key);
    document.getElementById(`tab-${target.key}`)?.focus();
  };

  const buckets = useMemo(() => {
    const items = data?.items ?? [];
    const claimed = items
      .filter((l) => l.status === 'claimed')
      .sort((a, b) => new Date(a.pickupStart) - new Date(b.pickupStart));
    const available = items
      .filter((l) => l.status === 'available')
      .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt));
    const history = items
      .filter((l) => ['completed', 'expired', 'cancelled'].includes(l.status))
      .sort((a, b) => new Date(b.updatedAt ?? b.createdAt) - new Date(a.updatedAt ?? a.createdAt));
    return {
      claimed,
      open: available,
      active: [...claimed, ...available],
      history,
    };
  }, [data]);

  const activeItems = buckets[tab] ?? [];
  const aside = tab !== 'history' && buckets.history.length > 0;

  const renderPanel = () => {
    if (error) {
      return (
        <Container>
          <ErrorState error={error} onRetry={reload} />
        </Container>
      );
    }

    if (loading && !data) {
      return (
        <TicketRail label="Loading your listings" tone="default" scroll={false}>
          <Container>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <TicketSkeleton key={i} height={290} />
              ))}
            </div>
          </Container>
        </TicketRail>
      );
    }

    if (activeItems.length === 0) {
      return (
        <Container className="py-4">
          <EmptyState
            beside={<OpenTickets />}
            art={<Crate empty className="mb-5 w-60" />}
            title={
              isDonor
                ? tab === 'history'
                  ? 'No past listings yet'
                  : 'No open listings right now'
                : tab === 'claimed'
                  ? 'No pickups to collect'
                  : 'No collections yet'
            }
            action={
              isDonor ? (
                tab !== 'history' && (
                  <Button variant="accent" to="/listings/new">
                    Post surplus food
                  </Button>
                )
              ) : (
                <Button variant="accent" to="/browse">
                  Browse open listings
                </Button>
              )
            }
          >
            {isDonor
              ? tab === 'history'
                ? 'Completed, expired and cancelled listings are kept here for reference.'
                : 'Post what is left after service and it shows up on Find food right away.'
              : tab === 'claimed'
                ? 'Claim a listing from Find food and it will show up here with its pickup code and kitchen contact.'
                : 'Completed pickups appear here once either side confirms collection.'}
          </EmptyState>
        </Container>
      );
    }

    if (tab === 'history') {
      return (
        <Container>
          <HistoryLedger items={activeItems} role={user.role} now={now} onAction={request} />
        </Container>
      );
    }

    if (tab === 'active' && isDonor) {
      return (
        <div className="space-y-8 xl:flex xl:flex-wrap xl:items-start xl:gap-y-8 xl:space-y-0">
          {buckets.claimed.length > 0 && (
            <TicketRail
              id="rail-handover"
              label="Hand over next"
              meta={`${buckets.claimed.length} claimed, check the pickup code`}
              tone="soon"
              scroll={false}
              style={share(buckets.claimed)}
            >
              <RailGrid items={buckets.claimed} role={user.role} now={now} onAction={request} />
            </TicketRail>
          )}
          {buckets.open.length > 0 && (
            <TicketRail
              id="rail-waiting"
              label="Waiting for a claim"
              meta={`${buckets.open.length} open listing${buckets.open.length === 1 ? '' : 's'}, soonest expiring first`}
              tone="fine"
              scroll={false}
              style={share(buckets.open)}
            >
              <RailGrid items={buckets.open} role={user.role} now={now} onAction={request} />
            </TicketRail>
          )}
        </div>
      );
    }

    const railMeta =
      tab === 'claimed'
        ? {
            label: isDonor ? 'Hand over next' : 'To collect now',
            meta: `${buckets.claimed.length} pickup${buckets.claimed.length === 1 ? '' : 's'}, show or confirm the 6-character code`,
            tone: 'soon',
          }
        : {
            label: 'Waiting for a claim',
            meta: `${buckets.open.length} open listing${buckets.open.length === 1 ? '' : 's'}, soonest expiring first`,
            tone: 'fine',
          };

    const mine = (
      <TicketRail
        label={railMeta.label}
        meta={railMeta.meta}
        tone={railMeta.tone}
        scroll={false}
        style={share(activeItems)}
      >
        <RailGrid items={activeItems} role={user.role} now={now} onAction={request} />
      </TicketRail>
    );
    if (isDonor || tab !== 'claimed') { return mine; }

    // A collector's few pickups share the row with what they could claim next
    return (
      <div className="space-y-8 xl:flex xl:items-start xl:space-y-0">
        {mine}
        <TicketRail label="Open to claim" tone="fine" style={{ flexGrow: 3, flexBasis: '19rem' }}>
          <Container>
            <OpenTickets />
          </Container>
        </TicketRail>
      </div>
    );
  };

  return (
    <div className="pb-16">
      <div className="pt-8 pb-6 sm:pt-11 sm:pb-7">
        <Container className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="display text-[clamp(2rem,4vw,3.25rem)] text-ground-ink">
              {user.organization || user.name}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-ground-soft">
              {user.city}
            </p>
            <ImpactLine role={user.role} />
          </div>
          {isDonor ? (
            <Button to="/listings/new" variant="accent" size="lg" className="self-start sm:self-auto">
              <Plus className="size-5" aria-hidden />
              Post surplus food
            </Button>
          ) : (
            <Button to="/browse" variant="accent" size="lg" className="self-start sm:self-auto">
              Find food to collect
            </Button>
          )}
        </Container>
      </div>

      <div className="border-y border-ground-line bg-ground-deep/80">
        <Container className="py-3">
          <LayoutGroup id="dash-tabs">
            <div
              className="rail-scroll flex items-center gap-2 overflow-x-auto pb-0.5"
              role="tablist"
              aria-label={isDonor ? 'Your listings' : 'Your pickups'}
              onKeyDown={onTabKey}
            >
              {tabs.map((t) => (
                <PassTab
                  key={t.key}
                  id={`tab-${t.key}`}
                  active={tab === t.key}
                  count={buckets[t.key]?.length ?? 0}
                  onClick={() => setTab(t.key)}
                >
                  {t.label}
                </PassTab>
              ))}
            </div>
          </LayoutGroup>
        </Container>
      </div>

      <div className={clsx('mt-9', aside && 'xl:grid xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start')}>
        <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-w-0">
          {renderPanel()}
        </div>
        {aside && (
          <aside className="hidden pr-10 pl-4 xl:block" aria-label="Recent history">
            <HistoryLedger items={buckets.history.slice(0, 6)} total={buckets.history.length} role={user.role} now={now} onAction={request} compact />
          </aside>
        )}
      </div>

      <ConfirmDialog {...dialogProps}>
        {pending && (
          <>
            <strong className="text-ticket-ink">{pending.listing.title}</strong>. {action.body}
          </>
        )}
      </ConfirmDialog>
    </div>
  );
}
