import { motion, useReducedMotion } from 'motion/react';
import { fmtNumber } from '../../lib/format';
import { Button, Container } from '../ui';

const weekLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

export function ImpactBand({ stats }) {
  const reduced = useReducedMotion();
  const weekly = stats?.weekly ?? [];
  const max = Math.max(1, ...weekly.map((w) => w.meals));

  return (
    <section className="border-t border-ground-line bg-ground-alt py-20 sm:py-28" aria-labelledby="impact-heading">
      <Container className="grid items-end gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h2 id="impact-heading" className="display text-[clamp(2.8rem,6vw,4.6rem)] leading-[0.92] text-ground-ink">
            {stats ? `${fmtNumber(stats.totals.meals)} meals that didn’t end up in a bin` : 'Every confirmed pickup is counted'}
          </h2>
          <p className="mt-5 max-w-md text-lg text-ground-soft">
            {stats
              ? `That is ${fmtNumber(stats.totals.kg)} kg of food across ${fmtNumber(stats.totals.pickups)} confirmed pickups, and roughly ${fmtNumber(Math.round(stats.totals.co2))} kg of CO₂e kept out of landfill.`
              : 'Meals, kilograms and emissions avoided are tallied from pickups marked done by either side. Expired and cancelled listings are left out.'}
          </p>
          <p className="mt-3 max-w-md text-sm font-medium text-ground-ink/90">
            On this demo, totals include sample pickups.
          </p>
          <div className="mt-8">
            <Button to="/impact" variant="pass-secondary" size="lg">
              See the full impact report
            </Button>
          </div>
        </div>

        <figure>
          {weekly.length > 0 ? (
            <>
              <div
                className="flex h-56 items-end gap-1.5 border-b border-ground-line pb-2 sm:gap-2.5"
                role="img"
                aria-label="Meals rescued per week over the last twelve weeks"
              >
                {weekly.map((w, i) => (
                  <div key={w.week} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="num text-[11px] font-medium text-ground-soft opacity-0 transition-opacity group-hover:opacity-100">
                      {fmtNumber(w.meals)}
                    </span>
                    <motion.div
                      className="w-full origin-bottom rounded-t-[3px] bg-lime transition-[filter] group-hover:brightness-90"
                      style={{ height: `${Math.max(4, (w.meals / max) * 100)}%` }}
                      initial={reduced ? false : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ type: 'spring', bounce: 0, visualDuration: 0.45, delay: i * 0.03 }}
                      title={`${weekLabel.format(new Date(w.week))}: ${fmtNumber(w.meals)} meals`}
                    />
                  </div>
                ))}
              </div>
              <figcaption className="mt-3 flex justify-between text-sm text-ground-soft">
                <span>{weekLabel.format(new Date(weekly[0].week))}</span>
                <span>Meals rescued each week</span>
                <span>{weekLabel.format(new Date(weekly.at(-1).week))}</span>
              </figcaption>
            </>
          ) : (
            <div className="flex h-44 items-center justify-center border border-dashed border-ground-line text-sm text-ground-soft">
              Weekly pickup chart appears once confirmed pickups are recorded.
            </div>
          )}
        </figure>
      </Container>
    </section>
  );
}
