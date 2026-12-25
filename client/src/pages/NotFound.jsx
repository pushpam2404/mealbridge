import { useReducedMotion } from 'motion/react';
import { Button, Container } from '../components/ui';
import { OpenTickets } from '../components/OpenTickets';
import { useTitle } from '../hooks/useTitle';

const JAGGED_BOTTOM =
  'polygon(0% 0%, 100% 0%, 100% calc(100% - 14px), 93% calc(100% - 4px), 86% calc(100% - 18px), 78% calc(100% - 6px), 70% calc(100% - 16px), 62% calc(100% - 3px), 53% calc(100% - 20px), 44% calc(100% - 7px), 36% calc(100% - 17px), 27% calc(100% - 5px), 18% calc(100% - 19px), 9% calc(100% - 6px), 0% calc(100% - 15px))';

const SCRAP_TOP =
  'polygon(0% 14px, 9% 5px, 18% 18px, 27% 4px, 36% 16px, 44% 6px, 53% 19px, 62% 2px, 70% 15px, 78% 5px, 86% 17px, 93% 3px, 100% 13px, 100% 100%, 0% 100%)';

export default function NotFound() {
  useTitle('Page not found');
  const reduced = useReducedMotion();

  return (
    <div className="flex flex-col justify-center py-16 sm:py-24">
      <div className="relative overflow-x-clip">
        <div className="steel-rail relative z-10" aria-hidden />

        <Container className="relative z-20 -mt-2 grid items-start gap-10 xl:grid-cols-[28rem_minmax(0,1fr)]">
          <div className="flex w-full flex-col items-center">
          <div
            className={
              reduced
                ? 'ticket-shadow relative w-full max-w-md pt-1'
                : 'ticket-shadow relative w-full max-w-[calc(100%-0.5rem)] pt-1 -rotate-[1.2deg] sm:max-w-md sm:-rotate-[2.2deg]'
            }
            style={reduced ? undefined : { transformOrigin: '50% -16px' }}
          >
            <span
              className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2"
              aria-hidden
            />

            <div
              className="ticket overflow-hidden bg-ticket text-ticket-ink"
              style={{ clipPath: JAGGED_BOTTOM, borderRadius: '4px 4px 0 0' }}
            >
              <div className="flex items-center justify-between gap-2 bg-tomato px-6 py-2.5 text-xs font-semibold text-white">
                <span>Ticket torn off</span>
                <span>Missing order</span>
              </div>

              <div className="px-7 pt-7 pb-12 text-center">
                <p className="display num text-7xl leading-none text-tomato">404</p>
                <h1 className="display-mid mt-4 text-2xl text-ticket-ink">
                  This page isn’t on the menu
                </h1>
                <p className="mt-2 text-sm text-ticket-soft sm:text-base">
                  The link may be old, or the listing may have already been removed.
                </p>
              </div>
            </div>
          </div>

          <div
            aria-hidden
            className={
              reduced
                ? 'ticket-shadow mt-3 w-full max-w-md opacity-45'
                : 'ticket-shadow mt-1 w-full max-w-[calc(100%-1rem)] translate-x-1 translate-y-2 rotate-[2.2deg] opacity-45 sm:max-w-md sm:translate-x-3.5 sm:translate-y-2.5 sm:rotate-[3.4deg]'
            }
          >
            <div
              className="h-9 bg-ticket"
              style={{ clipPath: SCRAP_TOP, borderRadius: '0 0 4px 4px' }}
            />
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button to="/browse" variant="accent" size="lg">
              Browse open listings
            </Button>
            <Button to="/" variant="pass-secondary" size="lg">
              Go home
            </Button>
          </div>
          </div>
          <OpenTickets className="hidden xl:block" />
        </Container>
      </div>
    </div>
  );
}
