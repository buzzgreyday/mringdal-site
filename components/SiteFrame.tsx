import Link from "next/link";

import { owner } from "@/lib/owner";

import { HidingBar } from "./HidingBar";
import { OwnerLinks } from "./OwnerLinks";
import { SiteMenu } from "./SiteMenu";
import { BEBAS_CAP_HEIGHT, SiteTitle } from "./SiteTitle";

/**
 * The page's frame: a bar across the top, on the page's own navy — no band of
 * another colour and no line under it, so the gold name and the links float
 * at the top of the page rather than sitting in a strip. Full width, like
 * the content under it.
 *
 * One bar for every view. The homepage and the chat window both draw it from
 * here, so it is the same height whichever is showing; only what is in it
 * changes.
 *
 * Everything in it in the pale gold of the name — the links too, never
 * muted: they are meant to be read.
 */

// The title's capitals, and the buttons beside them: one number, so they stay
// exactly as tall as each other whatever it is changed to. Defined once, as
// `--mark` in styles/tokens.css, because the page needs it too: `--bar-height` is
// built from it, and the first screen subtracts that to fit the viewport.
const MARK = "var(--mark)";

/**
 * The bar is sized in its own text, not in fixed lengths.
 *
 * Its row takes the title's font size — the one that draws capitals MARK
 * tall — and everything that has to match the title is `em` of it: the
 * buttons are `CAP` (0.72em, the capitals' height), and so is the far end. A
 * browser that enlarges text by itself — DuckDuckGo's Text Size, which
 * follows the phone's own text size — multiplies font sizes and leaves fixed
 * lengths alone. Sized in px or rem, a mark beside the title stayed 24px
 * while the title grew to 43px around it; in `em`, the two grow together and
 * stay exactly as tall as each other at any text size.
 *
 * At the default size this is the same bar to the pixel.
 */
const BAR_FONT = `calc(${MARK} / ${BEBAS_CAP_HEIGHT})`;
const CAP = `${BEBAS_CAP_HEIGHT}em`;

/**
 * Something to press that sits in the bar: a button, or with `href` a link.
 * What is drawn — `face` — is the mark's size, as tall as the title's
 * capitals, so it reads as part of the same row. What can be pressed is a
 * 44px square around it, padded out invisibly and pulled back by the same
 * amount, so it is easy to hit and never makes the bar taller than the title
 * does — at any MARK, and at any text size.
 */
export function BarButton({
  face = "",
  href,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  /** Classes for the drawn square: its colour, corners, shadow. */
  face?: string;
  /** Makes it a link instead: the same target, going somewhere. */
  href?: string;
}) {
  // Never negative: once enlarged text makes the face bigger than 44px, it is
  // its own target.
  const pad = `max(0px, calc((2.75rem - ${CAP}) / 2))`;
  const target = {
    className: "bar-button",
    style: {
      width: CAP,
      height: CAP,
      padding: pad,
      margin: `calc(${pad} * -1)`,
    },
  };
  const drawn = (
    <span
      className={`bar-button-face ${face}`}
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
 * make the bar taller than the title does either.
 */
export function BarEnd({ children }: { children: React.ReactNode }) {
  return (
    <div className="bar-end" style={{ height: CAP }}>
      {children}
    </div>
  );
}

export function Bar({ children }: { children: React.ReactNode }) {
  return (
    <header className="bar shell-top shell-sides">
      <div
        className="bar-row"
        style={{ fontSize: BAR_FONT }}
      >
        {children}
      </div>
    </header>
  );
}

/**
 * The title, its capitals as tall as the mark would be (`CAP`). The mark
 * itself is only the browser tab's (app/icon.svg); the bar carries the name.
 */
export function Brand({ title }: { title: string }) {
  // `CAP` of the bar's font is 1em: the title takes the bar's size rather
  // than setting one of its own.
  return <SiteTitle text={title} capHeight={CAP} />;
}

export function SiteHeader() {
  return (
    <HidingBar>
      <Bar>
        {/* A plain fragment link to the top, not a route: it has to clear
            `#about` the way the browser sees it, so the first screen comes
            back, and a client-side navigation would leave `:target` as it
            was. */}
        <a
          href="#"
          className="bar-home"
        >
          <Brand title="Michael Ringdal" />
        </a>
        <BarEnd>
          <SiteMenu />
        </BarEnd>
      </Bar>
    </HidingBar>
  );
}

/**
 * The foot of the page, under everything: where else the owner is, and whose
 * the site is. One line, on the page's own navy, padded no more than the
 * text needs. In the flow, after the first screen or the story, so it never
 * takes from the screen they fill.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer shell-sides">
      <OwnerLinks />
      <p>© {new Date().getFullYear()} {owner.name}</p>
    </footer>
  );
}
