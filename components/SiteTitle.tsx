/**
 * Bebas Neue's capitals are 0.72 of its font size — measured in the browser,
 * not taken from a spec sheet. Dividing by it turns "caps this tall" into the
 * font size that draws them.
 */
export const BEBAS_CAP_HEIGHT = 0.72;

/**
 * The site's name, in the bar: MICHAEL RINGDAL, in Bebas Neue at
 * weight 800, in the identity gold.
 *
 * Sized by its capitals rather than its font size: `capHeight` is how tall the
 * letters stand, so handing it the bar's button size makes the two exactly as
 * tall as each other. `.caps-box` (styles/type.css) trims the line box to the
 * capitals, with `text-box` or, where that is missing, by hand — so centring
 * them in the bar lines up tops and baselines too, not the invisible space
 * around the letters.
 *
 * One line wherever it fits, which is everywhere at the default text size.
 * Only when enlarged text makes the name wider than the bar itself does it
 * wrap, rather than run off the screen.
 *
 * Exactly as chat.mringdal.com sets its WORKCHAT title: the same Google face
 * (app/layout.tsx loads it as workchat does), asked for 800
 * (`--chat-font-title-weight` in workchat's theme.css). Bebas has one weight,
 * so the browser draws the bold itself — the same way in both places, which
 * is the point. Written in normal case: Bebas draws capitals anyway, and a
 * screen reader then says the name rather than spelling it out.
 *
 * Gold on the bar's navy is well past any contrast threshold; the capitals'
 * floor (`--mark` in styles/tokens.css) is about legibility, not contrast.
 */
export function SiteTitle({
  text = "Michael Ringdal",
  capHeight = "1.5rem",
  className = "",
}: {
  /** What it says: the site's name, or the view's — "Support" in the chat. */
  text?: string;
  capHeight?: string;
  className?: string;
}) {
  return (
    <span
      className={`caps-box min-w-0 font-display leading-none font-extrabold tracking-wide text-identity ${className}`}
      style={{ fontSize: `calc(${capHeight} / ${BEBAS_CAP_HEIGHT})` }}
    >
      {text}
    </span>
  );
}
