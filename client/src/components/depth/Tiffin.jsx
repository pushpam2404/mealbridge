import { pickupCode } from '../../lib/format';

const TINS = [84, 130, 176];

/** A steel tiffin carrier packed for pickup, with the torn stub tied on as its label. */
export function Tiffin({ listingId, className }) {
  return (
    <svg viewBox="0 0 230 240" className={className} aria-hidden>
      <path d="M58 84V44Q58 16 100 16t42 28v40" fill="none" stroke="var(--steel-mid)" strokeWidth="10" />
      <rect x="72" y="8" width="56" height="16" rx="8" fill="var(--steel-bot)" />
      {TINS.map((y) => (
        <g key={y}>
          <rect x="34" y={y} width="132" height="44" rx="9" fill="var(--steel-mid)" />
          <rect x="34" y={y} width="132" height="11" rx="5" fill="var(--steel-top)" />
          <rect x="50" y={y + 14} width="13" height="24" fill="var(--steel-top)" opacity="0.7" />
          <rect x="34" y={y + 39} width="132" height="5" rx="2.5" fill="var(--steel-lip)" />
        </g>
      ))}
      <path d="M36 84V222M164 84V222" stroke="var(--steel-bot)" strokeWidth="7" />
      <path d="M140 30Q188 44 178 102" fill="none" stroke="var(--accent)" strokeWidth="3" />
      <g transform="rotate(7 178 130)">
        <path
          d="M134 106l8-7 9 7 9-7 9 7 9-7 9 7 9-7 9 7 9-7 8 7v62h-88z"
          fill="var(--ticket)"
        />
        <text x="178" y="129" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ticket-soft)" fontFamily="var(--font-sans)">
          Pickup code
        </text>
        <text x="178" y="151" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--ticket-ink)" fontFamily="var(--font-mono)" letterSpacing="1.5">
          {pickupCode(listingId)}
        </text>
      </g>
    </svg>
  );
}
