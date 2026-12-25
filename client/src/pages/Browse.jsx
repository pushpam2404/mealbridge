import { OpenTickets } from '../components/OpenTickets';
import { REST_ANGLES } from '../lib/columns';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { LayoutGroup, motion } from 'motion/react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES, FOOD_TYPES } from '../lib/constants';
import { freshness } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { travelStyle, useTravel } from '../components/browse/useTravel';
import { Ticket, TicketSkeleton } from '../components/Ticket';
import { TicketRail } from '../components/TicketRail';
import { Crate } from '../components/depth/Crate';
import { Button, Container, EmptyState, ErrorState } from '../components/ui';
import { useTitle } from '../hooks/useTitle';

const SORTS = {
  expiring: 'Expiring soonest',
  newest: 'Newest first',
  largest: 'Feeds the most',
};


const URGENCY_RAILS = [
  { key: 'urgent', label: 'Urgent, under 1 hour', tone: 'urgent' },
  { key: 'soon', label: 'Soon, 1 to 3 hours', tone: 'soon' },
  { key: 'fine', label: 'Later today and beyond', tone: 'fine' },
];

function FilterChip({ active, onClick, children, group }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'relative h-9 shrink-0 rounded-md px-3.5 text-sm font-semibold whitespace-nowrap transition-colors',
        active
          ? 'text-on-accent'
          : 'text-ground-soft ring-1 ring-inset ring-ground-line hover:bg-ground-alt hover:text-ground-ink',
      )}
    >
      {active && (
        <motion.span
          layoutId={`chip-${group}`}
          className="absolute inset-0 rounded-md bg-accent"
          transition={{ type: 'spring', bounce: 0.16, visualDuration: 0.24 }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}

function RailTicket({ listing, now, index }) {
  return (
    <div style={travelStyle(listing._id)} className="w-[292px] shrink-0 snap-start sm:w-[316px]">
      <Ticket
        listing={listing}
        now={now}
        headingLevel="h2"
        baseRotate={REST_ANGLES[index % REST_ANGLES.length]}
        className="h-full"
      />
    </div>
  );
}

function countLine({ total, sort, filtered, city }, all) {
  const order = `sorted by ${SORTS[sort].toLowerCase()}`;
  const where = city ? ` in ${city}` : '';
  if (filtered && all > total) {
    const aside = `${all - total} set aside.`;
    return total === 0
      ? `No open listings match these filters. ${aside}`
      : `${total} of ${all} open listing${all === 1 ? '' : 's'} match${where}, ${order}. ${aside}`;
  }
  if (total === 0) { return 'No open listings match these filters.'; }
  return `${total} open listing${total === 1 ? '' : 's'}${where}, ${order}.`;
}

export default function Browse() {
  useTitle('Find food');
  const [params, setParams] = useSearchParams();
  const now = useNow();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const foodType = params.get('foodType') ?? '';
  const city = params.get('city') ?? '';
  const sort = params.get('sort') ?? 'expiring';
  const page = Number(params.get('page')) || 1;

  const [search, setSearch] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  if (q !== prevQ) {
    setPrevQ(q);
    setSearch(q);
  }

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) { next.set(k, v); }
      else { next.delete(k); }
    }
    if (!('page' in changes)) { next.delete('page'); }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (search === q) { return undefined; }
    const id = setTimeout(() => update({ q: search.trim() }), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const { data: cityData } = useAsync(() => api.cities(), []);
  const { data: everything } = useAsync(() => api.listings({ limit: 1 }), []);
  const { data, loading, error, reload } = useAsync(
    () => api.listings({ q, category, foodType, city, sort, page, limit: 12 }).then((result) => ({ ...result, sort, city, filtered: Boolean(q || category || foodType || city) })),
    [q, category, foodType, city, sort, page],
  );
  const view = useTravel(data);

  const filtered = Boolean(q || category || foodType || city);
  const items = useMemo(() => view?.items ?? [], [view?.items]);
  const order = view?.sort ?? sort;

  const urgencyGroups = useMemo(() => {
    if (order !== 'expiring') { return []; }
    const buckets = { urgent: [], soon: [], fine: [] };
    for (const item of items) {
      const { urgency } = freshness(item.expiresAt, now);
      if (urgency === 'urgent') { buckets.urgent.push(item); }
      else if (urgency === 'soon') { buckets.soon.push(item); }
      else { buckets.fine.push(item); }
    }
    return URGENCY_RAILS.flatMap((rail) => {
      const railItems = buckets[rail.key];
      return railItems.length > 0 ? [{ ...rail, items: railItems }] : [];
    });
  }, [items, now, order]);

  return (
    <div className="pb-14">
      <div className="pt-8 pb-6 sm:pt-11 sm:pb-7">
        <Container className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="display text-[clamp(2.1rem,4vw,3.4rem)] text-ground-ink">
              Food waiting for pickup
            </h1>
            <p className="mt-2 text-base text-ground-soft" aria-live="polite">
              {view ? countLine(view, everything?.total) : 'Loading open listings…'}
            </p>
          </div>
          {filtered && (
            <Button
              variant="pass-ghost"
              size="sm"
              className="self-start sm:self-auto"
              onClick={() => setParams({}, { replace: true })}
            >
              <X className="size-4" aria-hidden />
              Clear filters
            </Button>
          )}
        </Container>
      </div>

      {/* Compact pass control bar — keeps the steel ticket rails immediately visible */}
      <div className="border-y border-ground-line bg-ground-deep/80">
        <Container className="py-3.5 2xl:flex 2xl:items-center 2xl:gap-6">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(0,1fr)_11.5rem_12.5rem] 2xl:w-[52rem] 2xl:shrink-0">
            <label className="relative col-span-2 block md:col-span-1">
              <span className="sr-only">Search listings</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ground-soft"
                aria-hidden
              />
              <input
                type="search"
                className="field-pass pl-9 text-sm"
                placeholder="Search biryani, bread, Koregaon Park…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="sr-only">City</span>
              <select
                className="field-pass text-sm"
                value={city}
                onChange={(e) => update({ city: e.target.value })}
              >
                <option value="">All cities</option>
                {cityData?.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Sort by</span>
              <select
                className="field-pass text-sm"
                value={sort}
                onChange={(e) => update({ sort: e.target.value === 'expiring' ? '' : e.target.value })}
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rail-scroll mt-3 flex min-w-0 items-center gap-2 overflow-x-auto pb-0.5 2xl:mt-0">
            <LayoutGroup id="category">
              <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Category">
                <FilterChip group="category" active={!category} onClick={() => update({ category: '' })}>
                  Everything
                </FilterChip>
                {Object.entries(CATEGORIES).map(([key, c]) => (
                  <FilterChip
                    key={key}
                    group="category"
                    active={category === key}
                    onClick={() => update({ category: key })}
                  >
                    {c.label}
                  </FilterChip>
                ))}
              </div>
            </LayoutGroup>
            <span className="mx-1 h-5 w-px shrink-0 bg-ground-line" aria-hidden />
            <LayoutGroup id="foodType">
              <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Food type">
                {Object.entries(FOOD_TYPES).map(([key, label]) => (
                  <FilterChip
                    key={key}
                    group="foodType"
                    active={foodType === key}
                    onClick={() => update({ foodType: foodType === key ? '' : key })}
                  >
                    {label} only
                  </FilterChip>
                ))}
              </div>
            </LayoutGroup>
          </div>
        </Container>
      </div>

      <div
        className={clsx(
          'mt-9 space-y-6',
          order === 'expiring' && 'xl:flex xl:flex-wrap xl:items-start xl:gap-y-6 xl:space-y-0',
          loading && data && 'opacity-65 transition-opacity',
        )}
        aria-busy={loading}
      >
        {error ? (
          <Container>
            <ErrorState error={error} onRetry={reload} />
          </Container>
        ) : !view ? (
          <TicketRail label="Loading open food" tone="default" scroll>
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="w-[292px] shrink-0 sm:w-[316px]">
                <TicketSkeleton height={275 + (i % 2) * 32} />
              </div>
            ))}
          </TicketRail>
        ) : items.length === 0 ? (
          <Container className="w-full py-4">
            <EmptyState
              beside={filtered && <OpenTickets label="Open without your filters" />}
              art={<Crate empty className="mb-5 w-60" />}
              title={filtered ? 'Nothing matches these filters' : 'No food is waiting right now'}
              action={
                filtered ? (
                  <Button variant="accent" onClick={() => setParams({}, { replace: true })}>
                    Clear all filters
                  </Button>
                ) : (
                  <Button variant="accent" to="/register?role=donor">
                    Post surplus food
                  </Button>
                )
              }
            >
              {filtered
                ? 'Try another city or category, or search for something broader.'
                : 'Kitchens usually post after lunch and dinner service. Check back then.'}
            </EmptyState>
          </Container>
        ) : order === 'expiring' ? (
          urgencyGroups.map((rail) => (
            <TicketRail
              key={rail.key}
              id={`rail-${rail.key}`}
              label={rail.label}
              meta={`${rail.items.length} listing${rail.items.length === 1 ? '' : 's'}`}
              tone={rail.tone}
              scroll
              // Short groups share a row, so their bars join into one rail.
              style={{ flexGrow: rail.items.length, flexBasis: `${Math.min(rail.items.length, 3) * 21.5 + 3}rem` }}
            >
              {rail.items.map((listing, idx) => (
                <RailTicket key={listing._id} listing={listing} now={now} index={idx} />
              ))}
            </TicketRail>
          ))
        ) : (
          <TicketRail
            label={SORTS[order]}
            meta={`${items.length} listing${items.length === 1 ? '' : 's'} shown`}
            tone="fine"
            scroll={false}
          >
            <Container>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-x-6 gap-y-10">
                {items.map((listing, idx) => (
                  <div key={listing._id} style={travelStyle(listing._id)}>
                    <Ticket
                      listing={listing}
                      now={now}
                      headingLevel="h2"
                      baseRotate={REST_ANGLES[idx % REST_ANGLES.length] * 0.7}
                      className="h-full"
                    />
                  </div>
                ))}
              </div>
            </Container>
          </TicketRail>
        )}
      </div>

      {data && data.pages > 1 && (
        <Container>
          <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
            <Button
              variant="pass-secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => update({ page: String(page - 1) })}
            >
              <ChevronLeft className="size-4" aria-hidden />
              Previous
            </Button>
            <span className="num px-3 text-sm font-medium text-ground-soft">
              Page {page} of {data.pages}
            </span>
            <Button
              variant="pass-secondary"
              size="sm"
              disabled={page >= data.pages}
              onClick={() => update({ page: String(page + 1) })}
            >
              Next
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </nav>
        </Container>
      )}
    </div>
  );
}
