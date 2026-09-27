/**
 * The mark: a pale gold dot, and against it a gold square of the same size
 * filled by a coral dot, the gold showing only at its corners.
 *
 * Built to be animated later without changing its markup:
 *
 *   data-part="circle"   the gold dot
 *   data-part="square"   the gold square
 *   data-part="dot"      the coral dot inside it
 *
 * Each part is its own element, so a transform, opacity or keyframe can be
 * aimed at one of them from CSS (`.logo [data-part="dot"]`) with the rest
 * left alone. One size, `--logo-size`, drives every part, so nothing drifts
 * out of proportion at any size or mid-animation.
 *
 * Decorative: hidden from screen readers. Whatever wraps it — a link home,
 * a heading — carries the name.
 */
export function Logo({
  size = "2rem",
  className = "",
}: {
  /** The height of each part, and so of the logo; it is twice as wide. */
  size?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`logo inline-flex shrink-0 ${className}`}
      style={{ "--logo-size": size } as React.CSSProperties}
    >
      <span
        data-part="circle"
        className="block size-(--logo-size) rounded-full bg-identity"
      />
      <span data-part="square" className="block size-(--logo-size) bg-identity">
        <span data-part="dot" className="block size-full rounded-full bg-action" />
      </span>
    </span>
  );
}
