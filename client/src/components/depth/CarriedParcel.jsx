import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { Tiffin } from './Tiffin';

/**
 * The claimed food leaving the kitchen: as the next section slides up, the parcel is carried
 * along its torn edge to the middle. It can be picked up and set swinging.
 */
export function CarriedParcel({ listingId }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 25%'] });
  const carried = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const x = useTransform(carried, [0, 1], ['-55vw', '0vw']);
  // Two steps' worth of bob while it travels
  const y = useTransform(carried, [0, 0.25, 0.5, 0.75, 1], [0, -18, 0, -18, 0]);
  const rotate = useTransform(carried, [0, 0.25, 0.5, 0.75, 1], [-9, 4, -6, 4, 0]);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 top-0 z-20 flex h-24 justify-center md:h-36 motion-safe:md:-top-36 motion-safe:md:h-60">
      <motion.div style={reduced ? undefined : { x, y, rotate }}>
        <motion.div
          className="cursor-grab active:cursor-grabbing md:pointer-events-auto"
          drag={!reduced}
          dragSnapToOrigin
          dragElastic={0.5}
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          whileDrag={{ rotate: 8 }}
        >
          <Tiffin listingId={listingId} className="h-24 md:h-36 motion-safe:md:h-60" />
        </motion.div>
      </motion.div>
    </div>
  );
}
