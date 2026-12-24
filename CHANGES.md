# Changelog

All notable changes to this site are documented in this file.

_Versioning: one tag per release (`vX.Y.Z`), with the `version` in
`package.json` bumped to match. A release is what reaches production: a merge
to `main`, deployed once CI passes on it._

## [0.5.1] - 2026-12-24

### Changed

- **Code and tables in a chat reply sit on the window's navy.** The chat now
  draws them in a frame of their own, which takes its background from the
  chat's, and this site's is transparent, so the frame would have shown the
  reply's lighter surface through it. Sunk to the navy, it looks as it does
  on the chat's own page.

## [0.5.0] - 2026-11-08

### Changed

- **The conversation runs on behind the box to type in**, fading into the
  navy under it, where it used to stop at a hard line above the box. The box
  is solid.
- **The chat's round buttons are flat and one set**, with no outline: send a
  coral arrow up inside the box, the way out a sage ×, the button to the
  latest a sage arrow down, a little larger and lower, nearer the box. The ×
  and the arrows are one size and weight. A slight 3D was tried on them, and
  even that read as a bump on a small circle.
- The ring round the box drifts a little faster, and the questions have a
  faint light along their top and no outline.
- Nothing else a visitor sees: the chat's styles are simpler — one palette
  block, the close button a plain face, and no fallbacks for an older chat.

The fade, the arrow up inside the box and the button's place are the chat's
own, from 0.16.0.

## [0.4.1] - 2026-11-07

### Fixed

- The chat has no scrollbar in any browser. The DuckDuckGo browser still drew
  one: it runs on web views that a `scrollbar-width: none` from this page did
  not reach, so the chat is now told to hide its own.
- `package.json` says this version. 0.4.0 left it at 0.3.7, though its
  lockfile, this file and its tag said 0.4.0.

### Changed

- While a reply arrives, the chat holds still under the question, and a round
  button at the foot goes to the latest once the reply runs past it — flat,
  the lifted navy with a sage arrow, like the way out. That is the chat's own,
  from 0.15.0; this page styles the button.

## [0.4.0] - 2026-11-07

### Changed

- **The chat window is quieter, and says what the chat is doing.** It is
  solid navy. A question is raised on the page's lifted navy, with a hairline
  round it; a reply is plain text, with no bubble, its paragraphs a gap
  apart. The replies, the questions left and the box to type in start on one
  line down the left, and there is no scrollbar.
- **A ring round the box to type in** is a sage hairline drifting slowly
  while the chat listens, and violet and magenta, fast, while it works —
  opening its session or writing a reply — fading from one to the other.
  A glow behind the window was tried first, and then a band of light along
  its foot: mostly hidden behind the box, it did not read as a state at all.
- **The buttons are round.** Send is the one coral thing in the window, with
  its 3D press. Close is flat, the lifted navy with a sage ×: two coral
  buttons were two "press me"s in one small window.
- **The questions left are plain sage text** at the start of the window's
  bar, opposite the way out, where they were a gold pill beside it.
- **Muted text is sage**, a grey tinted green, in the footer and the chat.
  The grey was 3.95:1 on the navy; sage is 4.7:1.
- On a phone, the page under the full-screen chat is hidden, so nothing of it
  catches a tap or shows at an overscroll.

The ring and the plain replies need the chat at 0.14.0. Against an older
chat, the ring is a single sage border and the replies keep their bubbles.

## [0.3.7] - 2026-11-06

### Changed

- Nothing a visitor sees. Each project keeps only its question and the name of
  the chat's file for it: the title, summary and link were left from project
  rows the homepage no longer has, and were one more thing to keep in step
  with the chat by hand.

## [0.3.6] - 2026-11-06

### Fixed

- A page of the story turned before the fonts finished loading stays turned.
  The layout queued for when they arrived used to redraw the page the reader
  had left, under the new page's buttons.

### Changed

- Nothing else a visitor sees. Comments and the README say what the code does
  now, and the story reader's page turns read as plain choices.

## [0.3.5] - 2026-11-06

### Fixed

- The chat's close button shows the same small × in Safari as in Chrome and
  Firefox. Safari had drawn it half as large again: the icon's size was a
  share of a box the browsers measured differently, and is now a share of the
  button itself.

## [0.3.4] - 2026-11-06

### Changed

- Nothing a visitor sees. Each homepage project names the file the chat
  answers it from, and a check where both repos are open fails if that file
  goes missing, so the homepage and the chat no longer drift apart unnoticed.

## [0.3.3] - 2026-11-01

### Changed

- The button glow is tighter, so it stays a little warmth under the button rather
  than a halo on a dark page. A press looks shallower: its inset shadow is
  smaller and lighter, and the button still moves down a pixel.

## [0.3.2] - 2026-11-01

### Changed

- Every button is one rule, in its own colour: a gradient to a slightly darker
  foot, a line of light along the top, a dark edge along the bottom, a tight
  shadow and a soft glow. The darker shades keep the colour's saturation and
  hue, so its darkest edge is never grey. Pressed, a button goes flat, moves down
  a pixel and takes a dark inset shadow. Reduced motion keeps it still.

## [0.3.1] - 2026-11-01

### Changed

- Buttons are flat colour, lit by a 1px line along the top and shaded by a 2px
  line along the bottom, in place of the gradient foot. The edges stay the same
  thickness on a button of any size, so a large one no longer looks heavier.

## [0.3.0] - 2026-11-01

### Changed

- The text is easier to read: body text is 18px, the nav and footer links are
  16px, and the chat's messages are told the same 18px.
- Every solid button is the same three faint layers: a slightly darker foot, its
  colour, and a crescent of light. Hover barely brightens and nothing moves.
- Boxes and pills have a slight, soft shadow.

## [0.2.6] - 2026-11-01

### Changed

- The buttons, the gold box, the story box and the wide-screen chat window
  round at 14px, as the design says. Their 6px and 8px were never meant.
- Back and Next show a pointer when they can be pressed, as the homepage's
  button already did.
- The site's styling is plain CSS, with no framework behind it, so the
  stylesheet a visitor downloads shrinks from 27 KB to 19 KB. Nothing else
  changes on screen for it.

### Fixed

- The chat window opens with no ring on its close button when a link opens it
  directly. The window takes the focus itself, and Tab reaches the button next.

## [0.2.5] - 2026-10-05

### Removed

- The phone chat window no longer sizes itself to the visible area by hand
  (added in 0.2.4). It was meant for DuckDuckGo on Android, whose grey band
  under the chat turned out to be the browser's own, outside the page and
  out of its reach. The window is as in 0.2.3: pinned to the screen's edges
  over a page that does not scroll.

## [0.2.4] - 2026-10-05

### Fixed

- On a phone, the chat window keeps its foot on the screen while DuckDuckGo
  (and other browsers) slide their toolbar in and out: it now sizes itself to
  the visible area as it changes, instead of waiting for the next touch to be
  redrawn.

## [0.2.3] - 2026-10-05

### Fixed

- On a phone, the chat window holds still while the browser's toolbar slides
  away. The page under the full-screen chat no longer scrolls, a scroll stops
  at the end of the conversation instead of carrying on into the page, and the
  window is held by its edges rather than a fixed height.

### Changed

- The owner's role reads "Software Developer".

## [0.2.2] - 2026-10-04

### Changed

- The chat now talks to its API at api.mringdal.com, its own host, instead of
  chat.mringdal.com/api. A chat session open at the switch signs in once more.

### Added

- The chat can offer visitors without a link a short guest trial, and keeps
  questions to 150 characters. Both arrive with workchat 0.10.0 — the chat is
  loaded from chat.mringdal.com, so nothing in this site changed for them.

## [0.2.1] - 2026-10-04

### Changed

- The bar floats on the page's navy: no steel-blue band, no line under it,
  the gold name and the links at the top of the page. The phone's toolbar
  follows in navy.
- About and Support in the bar are the name's pale gold.

### Fixed

- No blank row above the bar in DuckDuckGo on Android.

## [0.2.0] - 2026-10-03

### Added

- **A menu**: About and Support in the bar on a wide screen, and behind a
  menu button on a phone, which drops them down under the bar.
- The mark is the browser tab's icon, in place of Next's default.

### Changed

- **The chat has no address of its own.** It opens over whatever is showing
  and closes leaving the visitor exactly where they were — nothing in the
  address bar, nothing in the history. `/chat` now redirects home with the
  chat open, so claim links already sent as `mringdal.com/chat?claim=…` still
  work.
- The logo has left the bar, which now carries the name alone.
- The bar hides and comes back with the way the visitor scrolls — wheel,
  trackpad or finger — even where the page has nowhere further to move.

### Fixed

- After the menu was opened and closed by touch, the bar no longer stays in
  place for good.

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
