/**
 * A pale gold box, filling whatever it is put in. Empty for now, so hidden
 * from screen readers; give it content and take `aria-hidden` off.
 *
 * Rounded like the button below it, so the page's solid shapes share one
 * corner.
 */
export function GoldBox() {
  return <div aria-hidden="true" className="h-full w-full rounded-control bg-identity" />;
}
