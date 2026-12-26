import { useId } from 'react';
import clsx from 'clsx';

// The backdrop is one pickup trip seen from above: stove, streets, bridge, plates.
// This is the streets. The tile repeats without a seam, so it covers a page of any length.
const WIDE = 'M300 0V1040M1120 0V1040M0 220H1400M0 880H1400';
const NARROW = 'M760 0V1040M0 600H1400';
const LANES = 'M300 410H760M530 600V880M1120 740H1400M0 740H300M930 220V600M130 220V600M760 1010H1120M530 0V220';

const ROOFS =
  'M344 264h150v106h-150zM556 264h160v46h-90v60h-70z' +
  'M344 444h96v116h-96zM480 444h236v52h-140v64h-96z' +
  'M344 640h146v70h-70v130h-76zM570 640h146v90h-146zM570 770h146v70h-146z' +
  'M800 264h90v130h-90zM800 434h90v126h-90zM970 264h106v70h-50v90h-56zM970 464h106v96h-106z' +
  'M800 644h110v196h-110zM950 644h126v80h-126z' +
  'M1168 270h190v120h-90v60h-100zM1168 490h80v70h-80zM1290 440h70v120h-70z' +
  'M1168 640h192v64h-192zM1168 778h84v62h-84zM1290 778h70v62h-70z' +
  'M30 264h64v130h-64zM30 434h64v126h-64zM170 264h86v80h-86zM170 384h86v176h-86z' +
  'M30 640h226v60h-226zM30 780h100v60h-100zM170 780h86v60h-86z' +
  'M344 40h146v136h-146zM570 40h146v60h-146zM800 40h110v136h-110zM950 40h126v136h-126z' +
  'M1168 40h90v136h-90zM1298 40h62v136h-62zM30 40h226v60h-226zM344 926h180v74h-180zM570 926h146v74h-146zM1168 926h192v74h-192zM30 926h100v74h-100z';

// Stair heads, parapets and washing lines
const ROOF_LINES =
  'M356 276h34v30h-34zM572 280h40M812 276h26v26h-26zM1180 282h36v28h-36zM182 396h30v26h-30zM356 456h26v26h-26z' +
  'M812 656h30v30h-30zM582 652h34v24h-34zM42 652h36v22h-36zM356 52h32v28h-32zM962 52h34v28h-34zM1180 938h34v26h-34z' +
  'M500 470h200M970 510h106M180 520h66M812 780h86M1180 672h168M356 150h122M42 86h200M356 980h156';

// Black water tanks on the roofs, trees along the lanes
const TANKS = [[470, 290], [462, 345], [866, 370], [1330, 296], [1040, 484], [230, 290], [464, 666], [1052, 670], [698, 802], [880, 70], [698, 62], [1340, 658], [232, 672], [690, 950]];
const TREES = [[660, 346], [690, 366], [1052, 392], [1044, 418], [1290, 410], [1316, 398], [612, 540], [642, 536], [676, 548], [980, 770], [1016, 792], [1052, 766], [980, 826], [600, 140], [640, 154], [684, 138], [70, 150], [112, 140], [180, 950], [226, 974]];

const dots = (points, r) => points.map(([x, y]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('');

export function Streets({ quiet = false, className }) {
  const id = useId();
  return (
    <svg className={clsx('pointer-events-none absolute inset-0 size-full', quiet && 'opacity-70', className)} aria-hidden>
      <pattern id={id} width="1400" height="1040" patternUnits="userSpaceOnUse" patternTransform="translate(-210 -110) rotate(-9)">
        <g className="fill-none stroke-lane">
          <path d={WIDE} strokeWidth="40" />
          <path d={NARROW} strokeWidth="26" />
          <path d={LANES} strokeWidth="14" />
        </g>
        <circle cx="1120" cy="220" r="62" className="fill-lane" />
        <circle cx="1120" cy="220" r="28" className="fill-roof" />
        <path d={ROOFS} className="fill-roof" />
        <path d={dots(TREES, 15)} className="fill-roof" />
        {!quiet && <path d={ROOF_LINES + dots(TANKS, 8)} className="fill-none stroke-trace" strokeWidth="2" opacity="0.55" />}
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
