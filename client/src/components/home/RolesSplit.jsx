import { Store, Truck } from 'lucide-react';
import { Button, Container } from '../ui';
import { Crate } from '../depth/Crate';

export function RolesSplit() {
  return (
    <section className="border-t border-ground-line bg-ground py-20 sm:py-28" aria-labelledby="roles-heading">
      <Container>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="roles-heading" className="display max-w-2xl text-[clamp(2.1rem,4vw,3.75rem)] leading-[1.04] text-ground-ink">
            Donate or collect food
          </h2>
          <p className="max-w-xs text-base text-ground-soft">
            One account posts surplus food. The other claims and collects it.
          </p>
        </div>
      </Container>

      <div className="mt-10 w-full">
        <div className="steel-rail relative z-10" aria-hidden />
        <Container className="relative z-20 -mt-1 grid gap-10 pt-0 md:grid-cols-2 md:gap-12 lg:gap-16">
          {/* Donor action ticket */}
          <div className="ticket-shadow relative pt-1 md:-rotate-[1.1deg] md:origin-[50%_-14px]">
            <span className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2" aria-hidden />
            <article className="ticket ticket-serrated overflow-hidden text-ticket-ink">
              <div className="flex items-center justify-between bg-ticket-2 px-5 py-2.5 text-sm font-semibold text-ticket-ink">
                <span className="inline-flex items-center gap-2">
                  <Store className="size-4" aria-hidden />
                  Kitchen or hostel
                </span>
                <span className="text-ticket-soft">Post surplus</span>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="display text-[clamp(1.75rem,2.9vw,2.6rem)] leading-[1.08] text-ticket-ink">
                  Post leftover food
                </h3>
                <p className="mt-3 max-w-md text-base text-ticket-soft">
                  Restaurants, hostels, bakeries and caterers list what is left after service with a pickup window and
                  best-before time.
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-ticket-line pt-4 text-sm">
                  <div>
                    <dt className="text-ticket-soft">Window</dt>
                    <dd className="mt-0.5 font-semibold text-ticket-ink">Set to match your shift</dd>
                  </div>
                  <div>
                    <dt className="text-ticket-soft">Contact details</dt>
                    <dd className="mt-0.5 font-semibold text-ticket-ink">Shown only after a claim</dd>
                  </div>
                </dl>
              </div>

              <div className="ticket-tear" aria-hidden />

              <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-9 sm:px-8">
                <span className="text-sm font-medium text-ticket-soft">Donor account</span>
                <Button to="/register?role=donor" variant="primary" size="lg">
                  Start donating
                </Button>
              </div>
            </article>
          </div>

          {/* Receiver action ticket */}
          <div className="ticket-shadow relative pt-1 md:translate-y-4 md:rotate-[1.0deg] md:origin-[50%_-14px]">
            <span className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2" aria-hidden />
            <article className="ticket ticket-serrated overflow-hidden text-ticket-ink">
              <div className="flex items-center justify-between bg-code px-5 py-2.5 text-sm font-semibold text-on-code">
                <span className="inline-flex items-center gap-2">
                  <Truck className="size-4" aria-hidden />
                  NGO or volunteer
                </span>
                <span>Claim pickup</span>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="display text-[clamp(1.75rem,2.9vw,2.6rem)] leading-[1.08] text-ticket-ink">
                  Claim food closest to its deadline
                </h3>
                <p className="mt-3 max-w-md text-base text-ticket-soft">
                  Shelters, community kitchens and volunteer teams see food expiring soonest first and claim a pickup in
                  one step.
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-ticket-line pt-4 text-sm">
                  <div>
                    <dt className="text-ticket-soft">On claim</dt>
                    <dd className="mt-0.5 font-semibold text-ticket-ink">Six-character pickup code</dd>
                  </div>
                  <div>
                    <dt className="text-ticket-soft">If plans change</dt>
                    <dd className="mt-0.5 font-semibold text-ticket-ink">Release it for someone else</dd>
                  </div>
                </dl>
              </div>

              <div className="ticket-tear" aria-hidden />

              <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-9 sm:px-8">
                <span className="text-sm font-medium text-ticket-soft">Receiver account</span>
                <Button to="/register?role=receiver" variant="accent" size="lg">
                  Start receiving
                </Button>
              </div>
            </article>
          </div>

          <div className="relative z-10 flex justify-center md:col-span-2 md:-mt-8 md:-mb-10">
            <Crate className="w-[35rem]" />
          </div>
        </Container>
      </div>
    </section>
  );
}
