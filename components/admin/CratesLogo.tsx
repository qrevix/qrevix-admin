/**
 * The Qrevix logo: each letter of the name in its own little crate, in the
 * brand colours. Its size follows the font size, so set a text size on it
 * (for example className="text-[16px]"). With `single` it shows only the
 * Q crate, for tight spaces. Styles live in globals.css under ".crates-logo".
 */
export function CratesLogo({ className = '', single = false }: { className?: string; single?: boolean }) {
  const letters = single ? ['Q'] : 'QREVIX'.split('');
  return (
    <span className={`crates-logo ${className}`} role="img" aria-label="Qrevix">
      {letters.map((letter, i) => (
        <span key={i} aria-hidden="true">
          {letter}
        </span>
      ))}
    </span>
  );
}
