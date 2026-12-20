/** The Qrevix "network q" mark, reversed for dark surfaces. */
export function QrevixMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <g fill="#F5F3EE">
        <circle cx="29" cy="18" r="3.2" />
        <circle cx="25.8" cy="10.2" r="3.2" />
        <circle cx="18" cy="7" r="3.2" />
        <circle cx="10.2" cy="10.2" r="3.2" />
        <circle cx="7" cy="18" r="3.2" />
        <circle cx="10.2" cy="25.8" r="3.2" />
        <circle cx="18" cy="29" r="3.2" />
      </g>
      <line x1="24" y1="24" x2="30.5" y2="30.5" stroke="#F5F3EE" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="33.5" cy="33.5" r="4" fill="#E3A82B" />
    </svg>
  );
}
