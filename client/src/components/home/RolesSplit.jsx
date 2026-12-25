import { Building2, Check, HandHeart } from 'lucide-react';
import { Button, Container } from '../ui';

const SIDES = [
  {
    icon: Building2,
    title: 'For restaurants, hostels and caterers',
    points: [
      'Post surplus in under a minute',
      'Set a pickup window that fits your shift',
      'See how many people your kitchen has fed',
    ],
    cta: 'Start donating',
    to: '/register?role=donor',
  },
  {
    icon: HandHeart,
    title: 'For NGOs, shelters and volunteers',
    points: [
      'See what is open nearby, soonest-expiring first',
      'Claim a pickup with one confirmation',
      'Get the kitchen’s phone and address once claimed',
    ],
    cta: 'Start receiving',
    to: '/register?role=receiver',
  },
];

export function RolesSplit() {
  return (
    <section className="border-t border-ground-line bg-ground py-20 sm:py-24" aria-labelledby="roles-heading">
      <Container>
        <h2 id="roles-heading" className="display max-w-2xl text-[clamp(2.4rem,5vw,3.6rem)] text-ground-ink">
          Two sides of the same pass
        </h2>

        <div className="mt-12 grid gap-12 border-t border-ground-line pt-10 md:grid-cols-2 md:gap-0 md:divide-x md:divide-ground-line">
          {SIDES.map((side, i) => (
            <div key={side.title} className={i === 0 ? 'flex flex-col md:pr-12' : 'flex flex-col md:pl-12'}>
              <side.icon className="size-7 text-lime" strokeWidth={1.75} aria-hidden />
              <h3 className="display-mid mt-5 text-3xl text-ground-ink">{side.title}</h3>
              <ul className="mt-5 flex-1 space-y-3 text-base text-ground-soft">
                {side.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <Check className="mt-0.5 size-5 shrink-0 text-lime" aria-hidden />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button to={side.to} variant={i === 0 ? 'lime' : 'pass-secondary'}>
                  {side.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
