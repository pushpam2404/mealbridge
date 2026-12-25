import { useEffect, useState } from 'react';

const TOKEN_NAMES = [
  '--accent',
  '--chart-on-ticket',
  '--ground-ink',
  '--ground-soft',
  '--ground-line',
  '--ground-alt',
  '--ground-deep',
  '--ticket',
  '--ticket-2',
  '--ticket-ink',
  '--ticket-soft',
  '--ticket-line',
];

const readTokens = () => {
  const css = getComputedStyle(document.documentElement);
  return Object.fromEntries(TOKEN_NAMES.map((t) => [t.slice(2), css.getPropertyValue(t).trim()]));
};

// SVG attributes can't resolve CSS variables directly, so read them and refresh on theme changes.
export function useThemeTokens() {
  const [tokens, setTokens] = useState(readTokens);
  useEffect(() => {
    const obs = new MutationObserver(() => setTokens(readTokens()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return tokens;
}
