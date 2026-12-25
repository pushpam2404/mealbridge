import clsx from 'clsx';
import { CircleCheck, CircleDot, Clock, Hourglass, Ban } from 'lucide-react';
import { STATUS } from '../lib/constants';

const tones = {
  code: 'bg-code text-on-code',
  soon: 'bg-soon-soft text-soon',
  primary: 'bg-primary text-on-primary',
  muted: 'bg-ticket-2 text-ticket-soft',
};

const icons = { available: CircleDot, claimed: Clock, completed: CircleCheck, expired: Hourglass, cancelled: Ban };

export function StatusStamp({ status, className }) {
  const meta = STATUS[status] ?? STATUS.available;
  const Icon = icons[status] ?? CircleDot;
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        tones[meta.tone],
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden strokeWidth={2.25} />
      {meta.label}
    </span>
  );
}
