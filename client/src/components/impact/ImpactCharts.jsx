import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fmtNumber } from '../../lib/format';

function ChartTooltip({ active, payload, label, labelFormatter, surface = 'ticket' }) {
  if (!active || !payload?.length) {
    return null;
  }
  const row = payload[0].payload;
  const onGround = surface === 'ground';
  return (
    <div
      className={
        onGround
          ? 'rounded-md bg-ticket px-3.5 py-2.5 text-sm text-ticket-ink shadow-ticket'
          : 'rounded-md bg-ticket px-3.5 py-2.5 text-sm text-ticket-ink shadow-ticket ring-1 ring-ticket-line'
      }
    >
      <p className="font-semibold">{labelFormatter ? labelFormatter(label) : label}</p>
      <p className="num text-ticket-soft">
        {fmtNumber(row.meals)} meals, {fmtNumber(row.kg)} kg
      </p>
      {row.co2 !== undefined && (
        <p className="num text-xs text-ticket-soft">{fmtNumber(Math.round(row.co2))} kg CO₂e avoided</p>
      )}
    </div>
  );
}

function DataTable({ head, rows, surface = 'ticket' }) {
  const border = surface === 'ground' ? 'border-ground-line' : 'border-ticket-line';
  const headText = surface === 'ground' ? 'text-ground-soft' : 'text-ticket-soft';
  const bodyText = surface === 'ground' ? 'text-ground-ink' : 'text-ticket-ink';

  return (
    <table className={`num w-full text-left text-sm ${bodyText}`}>
      <thead className={headText}>
        <tr>
          {head.map((h, i) => (
            <th
              key={h}
              className={`border-b ${border} py-2 font-medium ${i ? 'text-right' : ''}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) => (
              <td
                key={i}
                className={`border-b ${border} py-2 ${i ? 'text-right' : ''}`}
              >
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function WeeklyMealsChart({ weekly, tokens }) {
  const peak = Math.max(0, ...weekly.map((w) => w.meals));
  const axis = {
    stroke: tokens['ground-line'],
    tick: { fill: tokens['ground-soft'], fontSize: 13 },
    tickLine: false,
  };

  return (
    <figure className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="display-mid text-2xl text-ground-ink">Meals rescued each week</h2>
        <p className="text-sm text-ground-soft">Last twelve weeks, confirmed pickups only</p>
      </div>

      <div
        className="mt-5 h-72 w-full sm:h-80"
        role="img"
        aria-label={`Bar chart of meals rescued per week. Highest week: ${fmtNumber(peak)} meals.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekly} margin={{ top: 12, right: 8, bottom: 0, left: -12 }} barCategoryGap={6}>
            <CartesianGrid vertical={false} stroke={tokens['ground-line']} strokeDasharray="0" strokeOpacity={0.8} />
            <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={18} />
            <YAxis {...axis} axisLine={false} width={48} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: tokens['ground-alt'], opacity: 0.7 }}
              content={<ChartTooltip surface="ground" labelFormatter={(l) => `Week of ${l}`} />}
            />
            <Bar dataKey="meals" name="Meals" fill={tokens.accent} radius={[4, 4, 0, 0]} maxBarSize={42} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details className="mt-4 text-sm">
        <summary className="inline-flex min-h-10 items-center font-semibold text-accent hover:underline">
          Show as a table
        </summary>
        <div className="mt-2 overflow-x-auto rounded-md bg-ground-deep/70 px-4 py-2">
          <DataTable
            surface="ground"
            head={['Week of', 'Meals', 'kg']}
            rows={weekly.map((w) => [w.label, fmtNumber(w.meals), fmtNumber(w.kg)])}
          />
        </div>
      </details>
    </figure>
  );
}

export function CategoryBreakdownChart({ categories, tokens }) {
  const axis = {
    stroke: tokens['ticket-line'],
    tick: { fill: tokens['ticket-soft'], fontSize: 13 },
    tickLine: false,
  };
  const label = categories.map((c) => `${c.label}: ${c.meals}`).join(', ');

  return (
    <figure className="ticket overflow-hidden p-5 text-ticket-ink sm:p-7">
      <h2 className="display-mid text-2xl text-ticket-ink">What gets rescued</h2>
      <p className="mt-1 text-sm text-ticket-soft">
        All confirmed pickups so far, grouped by food category.
      </p>

      <div
        className="mt-6 h-72 w-full"
        role="img"
        aria-label={`Horizontal bar chart of meals by category. ${label}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={categories}
            layout="vertical"
            margin={{ top: 0, right: 56, bottom: 0, left: 0 }}
            barCategoryGap={10}
          >
            <XAxis type="number" dataKey="meals" hide domain={[0, 'dataMax']} />
            <YAxis type="category" dataKey="label" {...axis} axisLine={false} width={114} />
            <Tooltip cursor={{ fill: tokens['ticket-2'] }} content={<ChartTooltip surface="ticket" />} />
            <Bar
              dataKey="meals"
              name="Meals"
              fill={tokens['chart-on-ticket']}
              radius={[0, 4, 4, 0]}
              maxBarSize={32}
            >
              <LabelList
                dataKey="meals"
                position="right"
                formatter={fmtNumber}
                fill={tokens['ticket-ink']}
                fontSize={13}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <details className="mt-4 text-sm">
        <summary className="inline-flex min-h-10 items-center font-semibold text-primary hover:underline">
          Show as a table
        </summary>
        <div className="mt-2 overflow-x-auto">
          <DataTable
            surface="ticket"
            head={['Category', 'Meals', 'kg']}
            rows={categories.map((c) => [c.label, fmtNumber(c.meals), fmtNumber(c.kg)])}
          />
        </div>
      </details>
    </figure>
  );
}
