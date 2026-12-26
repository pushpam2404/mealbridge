import { Store, Truck } from 'lucide-react';
import { Button, Container } from '../ui';
import { Crate } from '../depth/Crate';
import { DiningRoom, KitchenRoom } from '../backdrop/Rooms';
import { Streets } from '../backdrop/Streets';

const ROLES = [
  {
    role: 'donor',
    icon: Store,
    band: 'bg-ticket-2 text-ticket-ink',
    account: 'Kitchen account',
    heading: 'Post food',
    body: 'For restaurants, hostels, bakeries and caterers. You set the pickup time and the best-before time, and your contact details stay hidden until someone claims the food.',
    action: 'Create a kitchen account',
    variant: 'primary',
    hang: 'md:-rotate-[1.1deg]',
  },
  {
    role: 'receiver',
    icon: Truck,
    band: 'bg-code text-on-code',
    account: 'NGO account',
    heading: 'Collect food',
    body: 'For shelters, community kitchens and volunteer teams. Claiming a listing gives you its pickup code. If you can’t go, release it.',
    action: 'Create an NGO account',
    variant: 'accent',
    hang: 'md:translate-y-4 md:rotate-[1.0deg]',
  },
];

export function RolesSplit() {
  return (
    <section className="relative isolate overflow-hidden border-t border-ground-line bg-ground pt-20 pb-10 sm:pt-28" aria-labelledby="roles-heading">
      <Streets className="-z-10" />
      <Container>
        <h2 id="roles-heading" className="display text-[clamp(2.1rem,4vw,3.75rem)] leading-[1.04] text-ground-ink">
          Pick the account you need
        </h2>
      </Container>

      <div className="mt-10 w-full">
        <div className="steel-rail relative z-10" aria-hidden />
        <Container className="relative z-20 -mt-1 grid gap-10 pt-0 md:grid-cols-2 md:gap-12 lg:gap-16">
          {ROLES.map((r) => (
            <div key={r.role} className={`ticket-shadow relative pt-1 md:origin-[50%_-14px] ${r.hang}`}>
              <span className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2" aria-hidden />
              <article className="ticket ticket-serrated overflow-hidden text-ticket-ink">
                <p className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold ${r.band}`}>
                  <r.icon className="size-4" aria-hidden />
                  {r.account}
                </p>
                <div className="p-6 sm:p-8">
                  <h3 className="display text-[clamp(1.75rem,2.9vw,2.6rem)] leading-[1.08] text-ticket-ink">{r.heading}</h3>
                  <p className="mt-3 max-w-lg text-base text-ticket-soft">{r.body}</p>
                </div>
                <div className="ticket-tear" aria-hidden />
                <div className="px-6 pt-5 pb-9 sm:px-8">
                  <Button to={`/register?role=${r.role}`} variant={r.variant} size="lg">
                    {r.action}
                  </Button>
                </div>
              </article>
            </div>
          ))}
        </Container>

        {/* The trip end to end: kitchen, crate on the road, shelter */}
        <div className="relative mt-12 grid grid-cols-2 items-center gap-x-10 px-4 sm:px-6 md:mt-16 md:grid-cols-[1fr_minmax(0,1.15fr)_1fr] md:gap-x-0 lg:px-10">
          <div className="absolute inset-x-1/4 bottom-[18%] h-10 bg-lane md:inset-x-[20%] md:top-[calc(71%-1.75rem)] md:h-14" aria-hidden />
          <KitchenRoom className="relative w-full max-md:order-2" />
          <div className="relative z-10 flex justify-center max-md:order-1 max-md:col-span-2 max-md:mb-6">
            <Crate className="w-[35rem]" />
          </div>
          <DiningRoom className="relative w-full max-md:order-3" />
        </div>
      </div>
    </section>
  );
}
