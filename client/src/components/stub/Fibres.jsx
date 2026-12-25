import { motion, useTransform } from 'motion/react';
import { fibrePath } from './tear';

// Paper threads across the perforation. Sits on the seam, outside both torn masks so neither clips it.
export function Fibres({ pull, width }) {
  const d = useTransform(pull, (value) => fibrePath(value, width));
  return (
    <div className="relative z-20 h-0" aria-hidden>
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-1 w-full overflow-visible">
        <motion.path d={d} fill="none" stroke="var(--ticket)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
