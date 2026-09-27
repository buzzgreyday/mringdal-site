/**
 * Bebas Neue's capitals are 0.72 of its font size — measured in the browser,
 * not taken from a spec sheet. Dividing by it turns "caps this tall" into the
 * font size that draws them.
 */
const BEBAS_CAP_HEIGHT = 0.72;

/**
 * The site's name, set beside the logo: MICHAEL RINGDAL, in Bebas Neue at
 * weight 800, in the identity gold.
 *
 * Sized by its capitals rather than its font size: `capHeight` is how tall the
 * letters stand, so handing it the logo's size makes the two exactly as tall
 * as each other. `text-box` trims the line box to the capitals, so centring
 * the pair lines up tops and baselines too, not the invisible space above and
 * below the letters. Where `text-box` is unsupported (Firefox, for now) the
 * size is still right and the letters sit a pixel or so off centre.
 *
 * Exactly as chat.mringdal.com sets its WORKCHAT title: the same Google face
 * (app/layout.tsx loads it as workchat does), asked for 800
 * (`--chat-font-title-weight` in workchat's theme.css). Bebas has one weight,
 * so the browser draws the bold itself — the same way in both places, which
 * is the point. Written in normal case: Bebas draws capitals anyway, and a
 * screen reader then says the name rather than spelling it out.
 *
 * Gold on the steel-blue bar is 3:1, enough only for large text: keep the
 * capitals at least 1rem tall.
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
      className={`font-display leading-none font-extrabold tracking-wide whitespace-nowrap text-identity [text-box:trim-both_cap_alphabetic] ${className}`}
      style={{ fontSize: `calc(${capHeight} / ${BEBAS_CAP_HEIGHT})` }}
    >
      {text}
    </span>
  );
}
