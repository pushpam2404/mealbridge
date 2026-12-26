const RIPPLES = 'M60 92h70M190 130h110M96 170h50M390 84h60M430 150h90M1010 100h80M1130 160h120M1330 90h50M1390 140h100M1050 186h60M560 186h70M250 196h60';
const boat = (x, y, turn) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`} className="fill-lane stroke-trace" strokeWidth="2.5">
    <path d="M-58 0Q-30-20 14-18T62 0Q46 16 14 18T-58 0Z" />
    <path d="M-22-15V15M6-18V18M32-15V15" />
  </g>
);

/** The river at the foot of the impact band, with the bridge the pickup crosses. */
export function River() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full" viewBox="0 0 1600 224" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <path d="M0 34C260 2 460 44 800 26S1340 2 1600 30" className="fill-none stroke-lane" strokeWidth="28" />
      <path d="M0 52C260 20 460 62 800 44S1340 20 1600 48V224H0Z" className="fill-roof" />
      <g className="fill-none stroke-trace" strokeWidth="2.5" strokeLinecap="round">
        <path d="M0 52C260 20 460 62 800 44S1340 20 1600 48" />
        <path d="M0 64C260 32 460 74 800 56S1340 32 1600 60" opacity="0.5" />
        <path d={RIPPLES} />
      </g>
      {boat(330, 118, -8)}
      {boat(1180, 126, 174)}
      <g className="stroke-trace" strokeWidth="3">
        <path d="M728 70h144v24h-144zM728 150h144v24h-144z" className="fill-roof" />
        <path d="M744 26h112v202h-112z" className="fill-lane" />
        <path d="M756 44v184M844 44v184" />
      </g>
      <path d="M800 52v168" className="stroke-trace" strokeWidth="4" strokeDasharray="16 14" />
      <g className="fill-accent stroke-ground-alt" strokeWidth="3">
        <rect x="804" y="112" width="34" height="50" rx="3" />
        <rect x="806" y="88" width="30" height="24" rx="5" />
        <path d="M821 114v46M806 129h30M806 145h30" />
      </g>
    </svg>
  );
}
