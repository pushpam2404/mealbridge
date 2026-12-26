import clsx from 'clsx';

const TRAYS = [0, 1, 2, 3].flatMap((col) => [0, 1, 2].map((row) => [78 + col * 108, 82 + row * 112]));

function Room({ className, door, children }) {
  return (
    <svg className={clsx('pointer-events-none', className)} viewBox="0 0 480 400" aria-hidden>
      <path d="M6 6h468v388h-468z" className="fill-roof" />
      <g className="fill-none stroke-trace" strokeWidth="3">
        {children}
      </g>
      <path d="M6 6h468v388h-468z" className="fill-none stroke-trace" strokeWidth="10" />
      <path d={door} className="stroke-lane" strokeWidth="14" />
    </svg>
  );
}

/** Where the trip starts: the hotel kitchen from above, pans on the range, prep counter below. */
export function KitchenRoom({ className }) {
  return (
    <Room className={className} door="M474 236v96">
      <path d="M30 30h420v170h-420zM30 260h270v110h-270z" className="fill-lane" />
      <circle cx="108" cy="114" r="62" />
      <circle cx="108" cy="114" r="50" className="fill-roof" />
      <path d="M46 100h-12v28h12M170 100h12v28h-12" />
      <path d="M78 104q14-14 28 0t28 0M82 126q14-14 28 0t24 0" />
      <circle cx="244" cy="112" r="50" />
      <circle cx="244" cy="112" r="40" />
      <path d="M279 147l46 42" strokeWidth="9" />
      <circle cx="378" cy="108" r="54" className="fill-roof" />
      <path d="M378 54v-14M378 162v14M352 92h10M388 84h10M368 112h10M398 116h10M382 136h10M354 124h8" />
      <path d="M52 284h112v62h-112z" className="fill-roof" />
      <path d="M66 332l66-34 16 6-62 34zM184 288c26-8 44 6 40 26s-30 28-42 12 -14-32 2-38zM250 290v56M266 290v56M258 290v-8" />
    </Room>
  );
}

/** Where it ends: rows of steel mess trays laid out on mats at the shelter. */
export function DiningRoom({ className }) {
  return (
    <Room className={className} door="M6 158v96">
      <path d="M26 30h428v104h-428zM26 142h428v104h-428zM26 254h428v104h-428z" className="fill-lane" stroke="none" />
      {TRAYS.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x - 44} ${y - 36})`}>
          <rect width="88" height="72" rx="9" className="fill-roof" />
          <rect x="7" y="7" width="22" height="24" rx="4" />
          <rect x="35" y="7" width="22" height="24" rx="4" />
          <circle cx="71" cy="19" r="11" />
          <rect x="7" y="38" width="46" height="27" rx="4" className="fill-lane" />
          <rect x="59" y="38" width="22" height="27" rx="4" />
        </g>
      ))}
    </Room>
  );
}
