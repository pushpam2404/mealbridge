// One tear for the whole site: the claim pull and the front page scroll both pose their stubs with these.
export const BREAK = 90;
export const HUNG = -2.5;
export const LANDED = -0.6;

const GIVE = 0.3;
const FIBRES = 24;

// Before it breaks, the paper barely gives: the far end peels down, pivoting on the top right corner.
export function peel(pull, width) {
  const gap = Math.min(Math.max(pull, 0), BREAK) * GIVE;
  return { gap, y: gap * 0.15, rotate: (-Math.atan(gap / width) * 180) / Math.PI };
}

// Each fibre snaps at its own stretch, so they give way from the peeling end first.
export function fibres(pull, width) {
  const { gap, y } = peel(pull, width);
  return Array.from({ length: FIBRES }, (_, i) => {
    const x = ((i + 0.5) / FIBRES) * width;
    const stretch = y + gap * (1 - x / width);
    const strength = 5 + ((i * 7) % 17);
    return { x, lean: ((i * 5) % 9) - 4, stretch, broken: pull >= BREAK || stretch > strength };
  });
}

export function fibrePath(pull, width) {
  if (pull <= 0) { return 'M0 0'; }
  return fibres(pull, width)
    .map(({ x, lean, stretch, broken }) => {
      if (!broken) { return `M${x} 0L${x + lean} ${stretch}`; }
      const upper = `M${x} 0l${lean / 2} 5`;
      return pull >= BREAK ? upper : `${upper}M${x + lean} ${stretch}l${-lean / 2} -4`;
    })
    .join('');
}
