import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Search, SearchX, X } from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES, FOOD_TYPES } from '../lib/constants';
import { freshness } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { Ticket, TicketSkeleton } from '../components/Ticket';
import { TicketRail } from '../components/TicketRail';
import { Button, Container, EmptyState, ErrorState } from '../components/ui';
import { useTitle } from '../hooks/useTitle';

const SORTS = {
  expiring: 'Expiring soonest',
  newest: 'Newest first',
  largest: 'Feeds the most',
};

const REST_ANGLES = [-1.1, 0.7, -0.4, 0.9, -0.8, 0.5];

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
          ? 'text-on-lime'
          : 'text-ground-soft ring-1 ring-inset ring-ground-line hover:bg-ground-alt hover:text-ground-ink',
      )}
    >
      {active && (
        <motion.span
          layoutId={`chip-${group}`}
          className="absolute inset-0 rounded-md bg-lime"
          transition={{ type: 'spring', bounce: 0.16, visualDuration: 0.24 }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}

function RailTicket({ listing, now, index }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
      transition={{ type: 'spring', bounce: 0.12, visualDuration: 0.28 }}
      className="w-[292px] shrink-0 snap-start sm:w-[316px]"
    >
      <Ticket
        listing={listing}
        now={now}
        headingLevel="h2"
        baseRotate={REST_ANGLES[index % REST_ANGLES.length]}
        className="h-full"
      />
    </motion.div>
  );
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
  const { data, loading, error, reload } = useAsync(
    () => api.listings({ q, category, foodType, city, sort, page, limit: 12 }),
    [q, category, foodType, city, sort, page],
  );

  const filtered = Boolean(q || category || foodType || city);
  const items = useMemo(() => data?.items ?? [], [data?.items]);

  const urgencyGroups = useMemo(() => {
    if (sort !== 'expiring') { return []; }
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
  }, [items, now, sort]);

  return (
    <div className="pb-14">
      <div className="pt-8 pb-6 sm:pt-11 sm:pb-7">
        <Container className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="display text-[clamp(2.6rem,6vw,4.25rem)] text-ground-ink">
              Food waiting for pickup
            </h1>
            <p className="mt-2 text-base text-ground-soft" aria-live="polite">
              {data
                ? data.total === 0
                  ? 'No open listings match these filters.'
                  : `${data.total} open listing${data.total === 1 ? '' : 's'}${city ? ` in ${city}` : ''}, sorted by ${SORTS[sort].toLowerCase()}.`
                : 'Loading open listings…'}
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
        <Container className="py-3.5">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(0,1fr)_11.5rem_12.5rem]">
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

          <div className="rail-scroll mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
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

      <div className={clsx('mt-9 space-y-6', loading && data && 'opacity-65 transition-opacity')} aria-busy={loading}>
        {error ? (
          <Container>
            <ErrorState error={error} onRetry={reload} />
          </Container>
        ) : loading && !data ? (
          <TicketRail label="Loading pass rail" tone="default" scroll>
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="w-[292px] shrink-0 sm:w-[316px]">
                <TicketSkeleton height={275 + (i % 2) * 32} />
              </div>
            ))}
          </TicketRail>
        ) : items.length === 0 ? (
          <Container className="py-4">
            <EmptyState
              icon={SearchX}
              title={filtered ? 'Nothing matches these filters' : 'No food is waiting right now'}
              action={
                filtered ? (
                  <Button variant="lime" onClick={() => setParams({}, { replace: true })}>
                    Clear all filters
                  </Button>
                ) : (
                  <Button variant="lime" to="/register?role=donor">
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
        ) : sort === 'expiring' ? (
          urgencyGroups.map((rail) => (
            <TicketRail
              key={rail.key}
              id={`rail-${rail.key}`}
              label={rail.label}
              meta={`${rail.items.length} ticket${rail.items.length === 1 ? '' : 's'} on this rail`}
              tone={rail.tone}
              scroll
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {rail.items.map((listing, idx) => (
                  <RailTicket key={listing._id} listing={listing} now={now} index={idx} />
                ))}
              </AnimatePresence>
            </TicketRail>
          ))
        ) : (
          <TicketRail
            label={SORTS[sort]}
            meta={`${items.length} ticket${items.length === 1 ? '' : 's'} shown`}
            tone="fine"
            scroll={false}
          >
            <Container>
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {items.map((listing, idx) => (
                    <motion.div
                      key={listing._id}
                      layout
                      initial={{ opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
                      transition={{ type: 'spring', bounce: 0.12, visualDuration: 0.28 }}
                    >
                      <Ticket
                        listing={listing}
                        now={now}
                        headingLevel="h2"
                        baseRotate={REST_ANGLES[idx % REST_ANGLES.length] * 0.7}
                        className="h-full"
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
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
