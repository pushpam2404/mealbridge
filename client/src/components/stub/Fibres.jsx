import { useEffect, useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';
import { fibrePath } from './tear';

// Paper threads across the perforation. Sits on the seam, outside both torn masks so neither clips it.
export function Fibres({ pull }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const d = useTransform(pull, (value) => (width ? fibrePath(value, width) : 'M0 0'));

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative z-20 h-0" aria-hidden>
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-1 w-full overflow-visible">
        <motion.path d={d} fill="none" stroke="var(--ticket)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
