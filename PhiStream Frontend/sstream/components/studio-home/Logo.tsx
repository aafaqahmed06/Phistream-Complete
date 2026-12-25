import { LOGO_LETTERS, LOGO_STAR, LOGO_VIEWBOX, STAR_VIEWBOX } from "@/lib/studio-home/logo";

/** The Phi logo. Letters take the text colour; the star stays gold. */
export function Logo() {
  return (
    <svg viewBox={LOGO_VIEWBOX} aria-hidden="true">
      {LOGO_LETTERS.map((d) => (
        <path key={d.slice(0, 24)} d={d} fill="currentColor" />
      ))}
      <path className="star" d={LOGO_STAR} />
    </svg>
  );
}

export function Star() {
  return (
    <svg viewBox={STAR_VIEWBOX} aria-hidden="true">
      <path className="star" d={LOGO_STAR} />
    </svg>
  );
}
