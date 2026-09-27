import Link from "next/link";

import { OwnerLinks } from "./OwnerLinks";

/**
 * The page's frame: a steel-blue bar at the top and the bottom, the content on
 * navy between them — chat.mringdal.com's layout, so moving between the two
 * sites reads as one place.
 *
 * Cream rather than muted text in the bars: muted on steel blue is below
 * any contrast worth having (design.md says as much), and these links are
 * meant to be read.
 */
export function SiteHeader() {
  return (
    <header className="shell-top shell-sides border-b border-line bg-frame pb-3">
      <div className="mx-auto flex max-w-read items-center gap-6">
        <Link
          href="/"
          className="font-display text-2xl leading-none text-identity no-underline"
        >
          Ringdal
        </Link>
        <nav aria-label="Site" className="ms-auto flex items-center gap-5 text-sm">
          <a href="/#projects" className="text-ink no-underline hover:underline">
            Projects
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="shell-bottom shell-sides border-t border-line bg-frame pt-3">
      <div className="mx-auto flex max-w-read flex-wrap items-center justify-between gap-3">
        <p className="text-sm">© {new Date().getFullYear()} Michael Ringdal</p>
        <OwnerLinks />
      </div>
    </footer>
  );
}
