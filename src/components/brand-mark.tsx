/** The Fokus mark: crop corner + held moment. Bracket follows `currentColor`,
 *  the dot takes the surface's accent (copper on public, brand orange on dashboard). */
export function LenscraftMark({ className, dot = "#D3A883" }: { className?: string; dot?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 256 256" className={className}>
      <path d="M41 23 H215 V53 H71 V233 H41 Z" fill="currentColor" />
      <circle cx="142" cy="118" r="27" fill={dot} />
    </svg>
  );
}
