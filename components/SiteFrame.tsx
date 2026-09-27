import Link from "next/link";

import { Logo } from "./Logo";
import { OwnerLinks } from "./OwnerLinks";
import { SiteTitle } from "./SiteTitle";

/**
 * The page's frame: a steel-blue bar across the top, the content on navy
 * under it — chat.mringdal.com's layout, so moving between the two sites
 * reads as one place. Full width, like the grid under it.
 *
 * Cream rather than muted text in the bar: muted on steel blue is below any
 * contrast worth having (design.md says as much), and these links are meant
 * to be read.
 */
// The logo's height, and the title's capitals: one number, so the two stay
// exactly as tall as each other whatever it is changed to. 1.5rem, easing down
// on the narrowest phones (under about 370px) so the bar still fits the logo,
// the title and the two icons in one line; never below 1.125rem, where gold on
// steel blue stops counting as large text.
const MARK = "clamp(1.125rem, 6.5vw, 1.5rem)";

export function SiteHeader() {
  return (
    <header className="shell-top shell-sides border-b border-line bg-frame pb-3">
      <div className="flex items-center gap-6">
        {/* The logo and the title are separate components, one link home.
            The title names it; the logo is decorative. Padded out to a
            44px tap target and pulled back, so the bar keeps its height. */}
        <Link
          href="/"
          className="-my-2.5 flex items-center py-2.5 no-underline"
        >
          <Logo size={MARK} />
          {/* The space after the logo is the space between the words:
              0.21em of the title's ink-to-ink gap from L to R, less the
              0.02em the M stands in from its own edge, measured off the
              rendered pixels. In `em` of the title, like the word space
              itself, so the two stay equal at any MARK. */}
          <SiteTitle capHeight={MARK} className="ms-[0.1875em]" />
        </Link>
        <div className="ms-auto">
          <OwnerLinks labels="wide" />
        </div>
      </div>
    </header>
  );
}
