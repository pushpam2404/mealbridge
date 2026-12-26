import { Streets } from '../backdrop/Streets';
import { River } from '../backdrop/River';
import { CarriedParcel } from '../depth/CarriedParcel';
import { motion, useReducedMotion } from 'motion/react';
import { fmtNumber } from '../../lib/format';
import { Button, Container } from '../ui';

const weekLabel = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

// Uneven teeth, so the edge looks torn and not cut
const TORN = Array.from({ length: 81 }, (_, i) => `${i * 1.25}% ${i % 2 ? 0 : 55 + ((i * 37) % 45)}%`).join(',');

export function ImpactBand({ stats, parcelId }) {
  const reduced = useReducedMotion();
  const weekly = stats?.weekly ?? [];
  const max = Math.max(1, ...weekly.map((w) => w.meals));

  return (
    <section className="band relative z-10 bg-ground-alt pt-28 pb-64 motion-safe:md:-mt-[100svh] md:pt-40 motion-safe:md:flex motion-safe:md:min-h-[100svh] motion-safe:md:flex-col motion-safe:md:justify-center motion-safe:md:pb-52" aria-labelledby="impact-heading">
      <div className="absolute inset-x-0 -top-4 h-4 bg-ground-alt" style={{ clipPath: `polygon(0% 100%,${TORN},100% 100%)` }} aria-hidden />
      <Streets />
      <River />
      <CarriedParcel listingId={parcelId} />
      <Container className="relative grid items-end gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h2 id="impact-heading" className="display text-[clamp(2.1rem,4.2vw,4rem)] leading-[1.04] text-ground-ink">
            {stats ? `${fmtNumber(stats.totals.meals)} meals picked up so far` : 'Meals picked up so far'}
          </h2>
          <p className="mt-5 max-w-md text-lg text-ground-soft">
            {stats
              ? `That’s ${fmtNumber(stats.totals.kg)} kg of food from ${fmtNumber(stats.totals.pickups)} pickups, including the sample ones added for this demo.`
              : 'A pickup counts once the kitchen or the NGO marks it done.'}
          </p>
          <div className="mt-8">
            <Button to="/impact" variant="pass-secondary" size="lg">
              See all the numbers
            </Button>
          </div>
        </div>

        <figure>
          {weekly.length > 0 ? (
            <>
              <div
                className="flex h-56 md:h-[40svh] items-end gap-1.5 border-b border-ground-line pb-2 sm:gap-2.5"
                role="img"
                aria-label="Bar chart of meals picked up in each of the last twelve weeks"
              >
                {weekly.map((w, i) => (
                  <div key={w.week} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="num text-[11px] font-medium text-ground-soft opacity-0 transition-opacity group-hover:opacity-100">
                      {fmtNumber(w.meals)}
                    </span>
                    <motion.div
                      className="w-full origin-bottom rounded-t-[3px] bg-accent transition-[filter] group-hover:brightness-90"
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
                <span>Meals picked up each week</span>
                <span>{weekLabel.format(new Date(weekly.at(-1).week))}</span>
              </figcaption>
            </>
          ) : (
            <div className="flex h-44 items-center justify-center border border-dashed border-ground-line text-sm text-ground-soft">
              The weekly chart shows up after the first pickup.
            </div>
          )}
        </figure>
      </Container>
    </section>
  );
}
