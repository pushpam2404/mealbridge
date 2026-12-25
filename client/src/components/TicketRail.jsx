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
  style,
}) {
  const toneText = {
    urgent: 'text-tomato-bright',
    soon: 'text-soon-bright',
    fine: 'text-accent',
    default: 'text-ground-ink',
  }[tone];

  const toneRule = {
    urgent: 'bg-tomato-bright',
    soon: 'bg-soon-bright',
    fine: 'bg-accent',
    default: 'bg-ground-line',
  }[tone];
  const rail = useRailThrow();

  return (
    <section id={id} style={style} className={clsx('w-full min-w-0 max-w-full', className)}>
      {(label || meta) && (
        <Container className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          {label && (
            <H className={clsx('display-mid flex items-center gap-2.5 text-xl sm:text-2xl', toneText)}>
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
          <div {...rail} className="rail-scroll relative z-20 -mt-5 snap-x snap-mandatory overflow-x-auto pt-5 pb-10 px-4 sm:px-6 lg:px-10 [scroll-padding-inline-start:1rem] sm:[scroll-padding-inline-start:1.5rem] lg:[scroll-padding-inline-start:2.5rem]">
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
