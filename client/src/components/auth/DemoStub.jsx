import { useReducedMotion } from 'motion/react';
import { Building2, FlaskConical, HandHeart } from 'lucide-react';
import { Button } from '../ui';

export function DemoStub({ busy, onDemo }) {
  const reduced = useReducedMotion();

  return (
    <aside
      className={
        reduced
          ? 'ticket-shadow relative self-start pt-1'
          : 'ticket-shadow relative self-start pt-1 lg:-rotate-[1.4deg]'
      }
      style={reduced ? undefined : { transformOrigin: '50% -14px' }}
      aria-labelledby="demo-heading"
    >
      <span
        className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 hidden -translate-x-1/2 lg:block"
        aria-hidden
      />

      <div className="ticket ticket-serrated overflow-hidden text-ticket-ink">
        <div className="flex items-center justify-between gap-2 bg-soon-soft px-5 py-2.5 text-xs font-semibold text-soon">
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="size-3.5 shrink-0" aria-hidden />
            Sample data
          </span>
          <span>One-click demo</span>
        </div>

        <div className="p-6 pb-8">
          <h2 id="demo-heading" className="display-mid text-xl text-ticket-ink">
            Just looking around?
          </h2>
          <p className="mt-1.5 text-sm text-ticket-soft">
            Try MealBridge right away with a sample account. Both use the password{' '}
            <strong className="font-semibold text-ticket-ink">demo1234</strong>.
          </p>

          <div className="mt-5 grid gap-2.5">
            <Button
              variant="secondary"
              onClick={() => onDemo('donor')}
              loading={busy === 'donor'}
              disabled={Boolean(busy)}
              className="w-full justify-start"
            >
              <Building2 className="size-4.5 shrink-0 text-primary" aria-hidden />
              <span>Try as a kitchen</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => onDemo('receiver')}
              loading={busy === 'receiver'}
              disabled={Boolean(busy)}
              className="w-full justify-start"
            >
              <HandHeart className="size-4.5 shrink-0 text-primary" aria-hidden />
              <span>Try as an NGO</span>
            </Button>
          </div>

          <div className="-mx-6 my-5" aria-hidden>
            <div className="ticket-tear" />
          </div>

          <dl className="space-y-2 text-xs text-ticket-soft">
            <div>
              <dt className="font-semibold text-ticket-ink">Sample kitchen</dt>
              <dd>Spice Route Kitchen, Pune</dd>
            </div>
            <div>
              <dt className="font-semibold text-ticket-ink">Sample NGO</dt>
              <dd>Roti Bank Foundation, Pune</dd>
            </div>
          </dl>
        </div>
      </div>
    </aside>
  );
}
