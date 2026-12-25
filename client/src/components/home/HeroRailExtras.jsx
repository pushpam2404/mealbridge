import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { TicketFace } from '../Ticket';

const LEFT_SLOTS = [
  { baseLeft: -810, angle: -2.2, depth: 0.9 },
  { baseLeft: -1115, angle: 1.2, depth: 0.91 },
  { baseLeft: -505, angle: 1.5, depth: 0.93 },
  { baseLeft: -215, angle: -1.4, depth: 0.89 },
];

const RIGHT_SLOTS = [
  { baseLeft: 295, angle: 1.8, depth: 0.92 },
  { baseLeft: 590, angle: -2.0, depth: 0.89 },
  { baseLeft: 885, angle: 1.3, depth: 0.93 },
];

function DraggableNeighbor({ listing, now, xOffset, angle, depth, sweepDir, progress }) {
  const dragX = useMotionValue(0);
  const swingTarget = useMotionValue(angle);
  const swing = useSpring(swingTarget, { stiffness: 190, damping: 13, mass: 0.9 });
  const lastX = useRef(null);

  // Neighbor tickets sweep off the left/right edges as the user scrolls into the story
  const exitX = useTransform(progress, [0, 0.14], [0, sweepDir * 520]);
  const exitOpacity = useTransform(progress, [0, 0.11, 0.16], [0.96, 0.65, 0]);
  const combinedX = useTransform([dragX, exitX], ([d, e]) => d + e);

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: -140, right: 140 }}
      dragElastic={0.35}
      dragMomentum
      onDrag={(_e, info) => {
        const kick = Math.max(-9, Math.min(9, info.velocity.x * 0.012));
        swingTarget.set(angle - kick);
      }}
      onDragEnd={() => swingTarget.set(angle)}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') { return; }
        const dx = lastX.current === null ? 0 : e.clientX - lastX.current;
        lastX.current = e.clientX;
        if (Math.abs(dx) > 1) {
          swingTarget.set(angle + Math.max(-5, Math.min(5, dx * 0.22)));
        }
      }}
      onPointerLeave={() => {
        lastX.current = null;
        swingTarget.set(angle);
      }}
      whileDrag={{ scale: depth + 0.04, zIndex: 30, cursor: 'grabbing' }}
      style={{
        left: `calc(50% + ${xOffset}px)`,
        x: combinedX,
        rotate: swing,
        scale: depth,
        opacity: exitOpacity,
        transformOrigin: '50% -18px',
      }}
      className="ticket-shadow absolute top-0 w-[285px] cursor-grab pt-1 select-none"
      aria-label={`Draggable food ticket: ${listing.title}`}
    >
      <span
        className="rail-clip pointer-events-none absolute -top-3.5 left-1/2 z-20 -translate-x-1/2"
        aria-hidden
      />
      <TicketFace listing={listing} now={now} linked={false} />
    </motion.div>
  );
}

/**
 * Extra real tickets hanging across the full-width hero steel rail at varied lengths by time left.
 * Visitors can drag or push them horizontally and they swing with spring physics.
 */
export function HeroRailExtras({ listings, now, progress }) {
  const extras = listings.slice(0, LEFT_SLOTS.length + RIGHT_SLOTS.length);
  if (!extras.length) { return null; }

  const leftItems = extras.slice(0, LEFT_SLOTS.length);
  const rightItems = extras.slice(LEFT_SLOTS.length);

  return (
    <div className="pointer-events-auto absolute inset-x-0 top-0 z-10 h-[430px]" aria-hidden={false}>
      {leftItems.map((item, i) => (
        <DraggableNeighbor
          key={item._id ?? `l-${i}`}
          listing={item}
          now={now}
          xOffset={LEFT_SLOTS[i].baseLeft}
          angle={LEFT_SLOTS[i].angle}
          depth={LEFT_SLOTS[i].depth}
          sweepDir={-1}
          progress={progress}
        />
      ))}
      {rightItems.map((item, i) => (
        <DraggableNeighbor
          key={item._id ?? `r-${i}`}
          listing={item}
          now={now}
          xOffset={RIGHT_SLOTS[i].baseLeft}
          angle={RIGHT_SLOTS[i].angle}
          depth={RIGHT_SLOTS[i].depth}
          sweepDir={1}
          progress={progress}
        />
      ))}
    </div>
  );
}
