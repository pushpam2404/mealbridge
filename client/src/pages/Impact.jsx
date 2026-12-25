import { api } from '../lib/api';
import { CATEGORIES } from '../lib/constants';
import { fmtNumber } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import { CategoryBreakdownChart, WeeklyMealsChart } from '../components/impact/ImpactCharts';
import { useThemeTokens } from '../components/impact/useThemeTokens';
import { Button, Container, ErrorState, Skeleton } from '../components/ui';
import { useTitle } from '../hooks/useTitle';

const weekLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

function ImpactReceipt({ data, loading }) {
  const rows = data
    ? [
        { label: 'Meals rescued', value: fmtNumber(data.totals.meals), strong: true },
        { label: 'Food kept out of the bin', value: `${fmtNumber(data.totals.kg)} kg` },
        { label: 'CO₂e avoided', value: `${fmtNumber(Math.round(data.totals.co2))} kg` },
        { label: 'Completed pickups', value: fmtNumber(data.totals.pickups) },
      ]
    : [];

  return (
    <aside
      className="ticket-shadow relative self-start pt-1"
      aria-label="Confirmed impact totals"
    >
      <span
        className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 hidden -translate-x-1/2 lg:block"
        aria-hidden
      />

      <div className="ticket ticket-serrated overflow-hidden text-ticket-ink">
        <div className="flex items-center justify-between gap-2 bg-ticket-2 px-5 py-2.5 text-xs font-semibold text-ticket-soft">
          <span>Confirmed totals</span>
        </div>

        <div className="px-5 py-5">
          {loading && !data ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-32 bg-ticket-2" />
              <Skeleton className="h-6 w-full bg-ticket-2" />
              <Skeleton className="h-6 w-4/5 bg-ticket-2" />
              <Skeleton className="h-6 w-3/4 bg-ticket-2" />
            </div>
          ) : (
            <dl className="divide-y divide-ticket-line">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className={
                    row.strong
                      ? 'pb-4'
                      : 'flex items-baseline justify-between gap-3 py-3'
                  }
                >
                  <dt className="text-sm text-ticket-soft">{row.label}</dt>
                  <dd
                    className={
                      row.strong
                        ? 'display num mt-1 text-4xl text-primary'
                        : 'num text-lg font-bold text-ticket-ink'
                    }
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {data && (
          <>
            <div className="ticket-tear" aria-hidden />
            <div className="space-y-1.5 px-5 pt-4 pb-9 text-sm text-ticket-soft">
              <p>
                <strong className="num font-semibold text-ticket-ink">
                  {fmtNumber(data.availableNow)}
                </strong>{' '}
                open right now,{' '}
                <strong className="num font-semibold text-ticket-ink">
                  {fmtNumber(data.inTransit)}
                </strong>{' '}
                in transit
              </p>
              <p>
                <strong className="num font-semibold text-ticket-ink">
                  {fmtNumber(data.community.donors)}
                </strong>{' '}
                donors and{' '}
                <strong className="num font-semibold text-ticket-ink">
                  {fmtNumber(data.community.receivers)}
                </strong>{' '}
                receiving organisations
              </p>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

export default function Impact() {
  useTitle('Impact');
  const tokens = useThemeTokens();
  const { data, loading, error, reload } = useAsync(() => api.stats(), []);

  if (error) {
    return (
      <Container className="py-12">
        <ErrorState error={error} onRetry={reload} />
      </Container>
    );
  }

  const weekly = (data?.weekly ?? []).map((w) => ({
    ...w,
    label: weekLabel.format(new Date(w.week)),
  }));
  const categories = (data?.byCategory ?? []).map((c) => ({
    ...c,
    label: CATEGORIES[c.category]?.label ?? c.category,
  }));

  return (
    <div className="pb-16">
      <div className="pt-8 pb-7 sm:pt-11 sm:pb-9">
        <Container>
          <h1 className="display max-w-3xl text-[clamp(2.1rem,4.5vw,3.75rem)] text-ground-ink">
            {data ? `${fmtNumber(data.totals.meals)} meals rescued` : 'Impact report'}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ground-soft sm:text-lg">
            A pickup counts once the donor or the collector confirms it. Food that expired or was
            cancelled is left out. This demo&rsquo;s figures include sample pickups.
          </p>
        </Container>
      </div>

      {/* Lead directly with the weekly trend and hang the confirmed ledger receipt beside it */}
      <div className="relative xl:grid xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] xl:items-start">
        <div className="steel-rail relative z-10 xl:col-span-full" aria-hidden />
        <Container className="relative z-20 -mt-2 pb-12 xl:pr-0">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-12">
            <div className="pt-7">
              {loading && !data ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-64" />
                  <Skeleton className="h-72 w-full sm:h-80" />
                </div>
              ) : (
                <WeeklyMealsChart weekly={weekly} tokens={tokens} />
              )}
            </div>
            <ImpactReceipt data={data} loading={loading} />
          </div>
        </Container>

      <div className="border-t border-ground-line bg-ground-deep/65 pt-12 pb-6 xl:col-start-2 xl:border-0 xl:bg-transparent xl:pt-5">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:items-start lg:gap-12 xl:grid-cols-1">
          {loading && !data ? (
            <Skeleton className="h-96 w-full" />
          ) : (
            <CategoryBreakdownChart categories={categories} tokens={tokens} />
          )}

          <section className="pt-1 lg:pt-4" aria-labelledby="method">
            <h2 id="method" className="display-mid text-2xl text-ground-ink">
              How these numbers are worked out
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ground-soft">
              Meals are the donor’s own estimate of how many people a listing feeds. Weight is the
              listed weight when given in kilograms, otherwise 0.4 kg per serving. Emissions avoided
              assume 2.5 kg of CO₂-equivalent for every kilogram of food that would otherwise have
              gone to landfill.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to="/browse" variant="accent" size="lg">
                Find food to collect
              </Button>
              <Button to="/register?role=donor" variant="pass-secondary" size="lg">
                Post surplus food
              </Button>
            </div>
          </section>
        </Container>
      </div>
      </div>
    </div>
  );
}
