import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Tiffin, tiffinReady } from './Tiffin';
import { COLLECTED_EVENT } from '../../lib/events';

/** When a pickup is confirmed, its parcel crosses the screen once. */
export function HandoverMoment() {
  const reduced = useReducedMotion();
  const [listingId, setListingId] = useState(null);

  useEffect(() => {
    const onCollected = (event) => {
      void tiffinReady().then(() => setListingId(event.detail));
    };
    window.addEventListener(COLLECTED_EVENT, onCollected);
    return () => window.removeEventListener(COLLECTED_EVENT, onCollected);
  }, []);

  return (
    <AnimatePresence>
      {listingId && !reduced && (
        <motion.div
          key={listingId}
          className="pointer-events-none fixed bottom-2 left-0 z-40"
          initial={{ x: -240, y: 0, rotate: -8 }}
          animate={{ x: window.innerWidth, y: [0, -22, 0, -22, 0, -22, 0], rotate: [-8, 6, -6, 6, -6, 6, 0] }}
          transition={{ duration: 2.2, ease: 'linear' }}
          onAnimationComplete={() => setListingId(null)}
        >
          <Tiffin listingId={listingId} className="h-52" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
