import { forwardRef, useId } from 'react';
import { Link } from 'react-router';
import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-ticket text-ticket-ink ring-1 ring-inset ring-control hover:ring-ticket-ink',
  'pass-secondary': 'bg-transparent text-ground-ink ring-1 ring-inset ring-ground-line hover:ring-ground-ink hover:bg-ground-alt',
  ghost: 'text-ticket-ink hover:bg-ticket-2',
  'pass-ghost': 'text-ground-ink hover:bg-ground-alt',
  danger: 'bg-tomato text-white hover:brightness-110',
  'danger-ghost': 'text-tomato hover:bg-tomato-soft',
};

const sizes = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-4 text-[0.95rem] gap-2',
  lg: 'h-12 px-6 text-base gap-2.5',
};

export const Button = forwardRef(function Button(
  { as, to, href, variant = 'primary', size = 'md', loading = false, className, children, disabled, ...props },
  ref,
) {
  const cls = clsx(
    'inline-flex shrink-0 items-center justify-center rounded-md font-semibold whitespace-nowrap',
    'transition-[background-color,color,box-shadow,filter,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]',
    'disabled:bg-ticket-2 disabled:text-ticket-soft disabled:active:scale-100',
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </>
  );
  if (to) { return <Link ref={ref} to={to} className={cls} {...props}>{content}</Link>; }
  if (href) { return <a ref={ref} href={href} className={cls} {...props}>{content}</a>; }
  const Comp = as ?? 'button';
  return (
    <Comp ref={ref} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {content}
    </Comp>
  );
});

export function Field({ label, hint, error, required, children, className }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ticket-ink">
        {label}
        {required && <span className="text-tomato" aria-hidden> *</span>}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined, required })}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-ticket-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="text-sm font-medium text-tomato">
          {error}
        </p>
      )}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={clsx('skeleton-pass', className)} aria-hidden />;
}

// `beside` fills the rest of a wide screen with something useful.
export function EmptyState({ beside, ...props }) {
  if (!beside) { return <EmptyBox {...props} />; }
  return (
    <div className="grid items-start gap-10 xl:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
      <EmptyBox {...props} />
      {beside}
    </div>
  );
}

function EmptyBox({ icon: Icon, art, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-md border-2 border-dashed border-ground-line px-6 py-14 text-center">
      {art}
      {Icon && <Icon className="mb-4 size-10 text-ground-soft" strokeWidth={1.5} aria-hidden />}
      <h3 className="display-mid text-2xl text-ground-ink">{title}</h3>
      {children && <p className="mt-2 max-w-md text-ground-soft">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="rounded-md bg-ticket px-6 py-7 text-center text-ticket-ink shadow-ticket">
      <p className="font-semibold text-tomato">{error?.message ?? 'Something went wrong.'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Container({ className, children }) {
  return <div className={clsx('w-full px-4 sm:px-6 lg:px-10', className)}>{children}</div>;
}
