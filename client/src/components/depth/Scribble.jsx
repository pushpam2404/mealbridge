// What a kitchen jots on a ticket: the food, how many it feeds and when to come.

const FOOD = {
  cooked: 'M7 19c12 1.500 24-1 37 .6M9 20c.6 9 7 13.500 16.500 13.300S41 28.500 42.400 20M18 13c-2.500-3 2.600-4.400.3-8M26 13.500c-2.600-3.200 2.400-4.600.4-8.600M34 13c-2.300-3 2.300-4.300.2-7.600',
  bakery: 'M8 27c-3-9 6-17 18-17.300S46 17 43 27c-6 3.400-29 3.200-35 0ZM17 13.500c2.600 3 3.200 7 2.500 11M26.500 11.500c1.700 4 1.900 8 1.200 12.500M35.500 14c.6 3.500 0 7-1.200 9.500',
  produce: 'M26 14C18 8.500 9 13.500 10.600 23c1.300 8 8 13 15.400 9.600C33.500 36 40.500 30.500 41.500 23c1-9-8-14-15.500-9ZM26 14c-.4-4 1-7.500 4-9.500M28 8.500c3-3.600 7-3 9-1.800-2 3-5.500 3.700-9 1.800',
  packaged: 'M9 13.500 26 7l17.500 6.200-.6 16.300L26 36 9.500 29.300ZM9 13.500 26 20l17.500-6.800M26 20l-.2 16M17 10.300l17.300 6.400',
  dairy: 'M20 5.500h12M21 6c.4 5-4.600 6.500-4.400 12L17 35.500c6 1 12.500 1 18.300 0L35.500 18C35.600 12.500 31 11 31.300 6M17 23.500c4-2.500 7 2 11 .2 3-1.300 5-1.200 7.400-.4',
  beverages: 'M13 11.500c9 1.200 17.500 1 26-.2L36 35c-6 1.300-13.500 1.300-20 .2ZM15 20.500c7 2 15-1.700 22.500 0M27 11l3.500-8 6-1',
};

// Three hands, so neighbouring tickets don't carry the same squiggle.
const WRITING = [
  'M4 6c3-5 4 4 7 0s3-3 5 0 4 2 6-1M28 6c2-4 4 3 6-1s4-1 5 1 5 1 8-2M52 5.500c3-2 4 2 8 0',
  'M4 5c4 4 5-5 8-1s5 3 7-1c1 5 4 3 7 1M32 6c3-5 5 2 8-1s4 3 7 1M53 3.500c1 4 4 3 8 .5',
  'M4 6.500c1-6 5-5 5-1s5 1 7-2 3 4 7 2 3-3 6-1M36 6c4-5 5 1 8-1s5 2 9 0c2-1 4 0 7-.5',
];

const pen = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

const handTo = (turn, length) => `M9 9l${(Math.sin(turn * Math.PI * 2) * length).toFixed(1)} ${(-Math.cos(turn * Math.PI * 2) * length).toFixed(1)}`;

/** Hands of a small clock, pointing at the time the pickup starts. */
function hands(iso) {
  const start = new Date(iso);
  const minutes = start.getMinutes();
  return handTo(((start.getHours() % 12) + minutes / 60) / 12, 3.6) + handTo(minutes / 60, 5.6);
}

export function Scribble({ listing, hand }) {
  return (
    <div className="px-2.5 pt-2.5 text-ground-ink/55">
      <svg viewBox="0 0 64 10" className="w-full" strokeWidth="1.6" {...pen}><path d={WRITING[hand % 3]} /></svg>
      <svg viewBox="0 0 52 40" className="mx-auto mt-2 w-13" strokeWidth="2" {...pen}><path d={FOOD[listing.category] ?? FOOD.cooked} /></svg>
      <p className="mt-1.5 flex items-center justify-between font-display text-sm leading-none">
        ×{listing.estServings}
        <svg viewBox="0 0 18 18" className="size-4.5" strokeWidth="1.6" {...pen}>
          <path d="M9.500 1.200C4 .8 1 4.500 1.300 9.300S5 17 9.600 16.700 17 13 16.700 8.500 13.500 1.800 8 1.600" />
          <path d={hands(listing.pickupStart)} />
        </svg>
      </p>
    </div>
  );
}
