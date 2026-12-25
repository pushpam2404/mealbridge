import { pickupCode } from '../../lib/format';
import steel from '../../assets/art/tiffin.webp';

/** A steel tiffin carrier packed for pickup, with the torn stub tied on as its label. */
export function Tiffin({ listingId, className }) {
  return (
    <svg viewBox="0 0 230 240" className={className} aria-hidden>
      <image href={steel} width="230" height="240" />
      <g transform="rotate(7.5 162 122)" textAnchor="middle" fill="var(--ticket-ink)">
        <text x="162" y="117" fontSize="10.5" fontWeight="600" opacity="0.75" fontFamily="var(--font-sans)">
          Pickup code
        </text>
        <text x="162" y="137" fontSize="15.5" fontWeight="700" fontFamily="var(--font-mono)" letterSpacing="1.5">
          {pickupCode(listingId)}
        </text>
      </g>
    </svg>
  );
}

export const tiffinReady = () => {
  const image = new Image();
  image.src = steel;
  return image.decode();
};
