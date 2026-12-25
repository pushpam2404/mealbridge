import clsx from 'clsx';
import { Container } from './ui';
import { useRailThrow } from './rail/useRailThrow';

/**
 * Full-width brushed stainless steel kitchen pass rail.
 * The bar runs edge-to-edge across the viewport; hanging tickets align from its underside.
 */
export function TicketRail({
  label,
  meta,
  tone = 'default',
  className,
  children,
  scroll = false,
  id,
  headingLevel: H = 'h2',
}) {
  const toneText = {
    urgent: 'text-tomato-bright',
    soon: 'text-amber-bright',
    fine: 'text-lime',
    default: 'text-ground-ink',
  }[tone];

  const toneRule = {
    urgent: 'bg-tomato-bright',
    soon: 'bg-amber-bright',
    fine: 'bg-lime',
    default: 'bg-ground-line',
  }[tone];
  const rail = useRailThrow();

  return (
    <section id={id} className={clsx('w-full', className)}>
      {(label || meta) && (
        <Container className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {label && (
            <H className={clsx('display-mid flex items-center gap-2.5 text-2xl sm:text-3xl', toneText)}>
              <span className={clsx('inline-block h-3 w-1.5 rounded-[1px]', toneRule)} aria-hidden />
              {label}
            </H>
          )}
          {meta && <p className="text-sm font-medium text-ground-soft">{meta}</p>}
        </Container>
      )}

      <div className="relative w-full">
        <div className="steel-rail relative z-10" aria-hidden />

        {scroll ? (
          <div {...rail} className="rail-scroll relative z-20 -mt-5 snap-x snap-mandatory overflow-x-auto pt-5 pb-10 pl-[max(1rem,calc((100%-80rem)/2+1rem))] pr-4 sm:pl-[max(1.5rem,calc((100%-80rem)/2+1.5rem))] sm:pr-6 lg:pl-[max(2.5rem,calc((100%-80rem)/2+2.5rem))] lg:pr-10 [scroll-padding-inline-start:max(1rem,calc((100%-80rem)/2+1rem))] sm:[scroll-padding-inline-start:max(1.5rem,calc((100%-80rem)/2+1.5rem))] lg:[scroll-padding-inline-start:max(2.5rem,calc((100%-80rem)/2+2.5rem))]">
            <div className="relative flex w-max items-start gap-5 sm:gap-6">
              {children}
            </div>
          </div>
        ) : (
          <div className="relative z-20 pt-1 pb-6">{children}</div>
        )}
      </div>
    </section>
  );
}
