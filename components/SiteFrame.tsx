import Link from "next/link";

import { Logo } from "./Logo";
import { OwnerLinks } from "./OwnerLinks";
import { SiteTitle } from "./SiteTitle";

/**
 * The page's frame: a steel-blue bar across the top, the content on navy
 * under it — chat.mringdal.com's layout, so moving between the two sites
 * reads as one place. Full width, like the content under it.
 *
 * One bar for every view. The homepage and the chat window both draw it from
 * here, so it is the same height with the logo in the same place whichever is
 * showing; only the title and what sits at the far end change.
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

/**
 * Anything at the bar's height that is a tap target — the home link, the
 * chat's close button — is 44px tall and pulled back by the difference, so it
 * is easy to hit and the bar is still exactly the mark's height plus padding.
 */
const BAR_TARGET = "-my-2.5 py-2.5";

/**
 * Something to press that sits in the bar: a button, or with `href` a link.
 * What is drawn — `face` — is the mark's size, as tall as the logo, so it
 * reads as part of the same row. What can be pressed is a 44px square around
 * it, padded out invisibly and pulled back by the same amount, so it is easy
 * to hit and never makes the bar taller than the logo does — at any MARK.
 */
export function BarButton({
  face = "",
  href,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Classes for the drawn square: its colour, corners, shadow. */
  face?: string;
  /** Makes it a link instead: the same target, going somewhere. */
  href?: string;
}) {
  const pad = `calc((2.75rem - ${MARK}) / 2)`;
  const target = {
    className:
      "group box-content grid shrink-0 place-items-center focus-visible:outline-none",
    style: {
      width: MARK,
      height: MARK,
      padding: pad,
      margin: `calc(${pad} * -1)`,
    },
  };
  const drawn = (
    <span
      className={`grid size-full place-items-center group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-identity ${face}`}
    >
      {children}
    </span>
  );

  if (href) {
    return (
      <Link href={href} aria-label={props["aria-label"]} {...target}>
        {drawn}
      </Link>
    );
  }

  return (
    <button type="button" {...target} {...props}>
      {drawn}
    </button>
  );
}

/**
 * The bar's far end: links, a pill, a button. Exactly the mark's height, with
 * whatever is in it centred and free to be taller, so nothing at this end can
 * make the bar taller than the logo does either.
 */
export function BarEnd({ children }: { children: React.ReactNode }) {
  return (
    <div className="ms-auto flex items-center gap-3" style={{ height: MARK }}>
      {children}
    </div>
  );
}

export function Bar({ children }: { children: React.ReactNode }) {
  return (
    <header className="shell-top shell-sides shrink-0 border-b border-line bg-frame pb-3">
      <div className="flex items-center gap-6">{children}</div>
    </header>
  );
}

/**
 * The logo and a title beside it, the title's capitals as tall as the logo.
 * The title names the pair; the logo is decorative.
 */
export function Brand({ title }: { title: string }) {
  return (
    <>
      <Logo size={MARK} />
      {/* The space after the logo is the space between the words: 0.21em of
          the title's ink-to-ink gap from L to R, less the 0.02em the M
          stands in from its own edge, measured off the rendered pixels. In
          `em` of the title, like the word space itself, so the two stay
          equal at any MARK. */}
      <SiteTitle text={title} capHeight={MARK} className="ms-[0.1875em]" />
    </>
  );
}

export function SiteHeader() {
  return (
    <Bar>
      <Link href="/" className={`${BAR_TARGET} flex items-center no-underline`}>
        <Brand title="Michael Ringdal" />
      </Link>
      <BarEnd>
        <OwnerLinks labels="wide" />
      </BarEnd>
    </Bar>
  );
}
