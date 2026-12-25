export function Logo({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="12" fill="var(--lime)" />
      <path d="M13 31h38a19 19 0 0 1-38 0Z" fill="var(--on-lime)" />
      <path
        d="M21 23c0-4 4-4 4-8M32 23c0-4 4-4 4-8M43 23c0-4 4-4 4-8"
        stroke="var(--on-lime)"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
