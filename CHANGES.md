# Changelog

All notable changes to this site are documented in this file.

_Versioning: one tag per release (`vX.Y.Z`), with the `version` in
`package.json` bumped to match. A release is what reaches production: a merge
to `main`, deployed once CI passes on it._

## [0.1.1] - 2026-10-03

### Fixed

- Closing the chat after following a link on the page under it — About,
  with the chat open in its corner — now leaves for the page, where that
  link went, rather than staying on `/chat`.

## [0.1.0] - 2026-10-03

The first versioned release.

### Added

- **About**: a link in the bar swaps the first screen for the story — about
  me, from `content/story/` — and the name in the bar brings the first
  screen back. The story is set like the headline and reads like an uneven
  book: on a wide screen it runs from a left column to a right, and when the
  box is full, on a phone or a desktop, Back and Next turn the page.
- **Footer**: GitHub, LinkedIn and the copyright, on one line in the page's
  navy. They have left the bar.
- **The bar hides on scroll**: it slides up out of the way scrolling down and
  comes back scrolling up.

### Changed

- **The chat window rises from below**. On a phone it fills the screen; on a
  desktop it is a window in the bottom right corner, and the page stays in
  use around it. Its bar is bare: no steel blue, no logo, no title — only the
  questions left and the way out.
- The first screen's button says "I want to talk with support".
- Less rounded corners throughout.
