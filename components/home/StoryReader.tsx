"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * The story, one part at a time, each shown whole as it is turned to.
 *
 * The parts arrive rendered, their text split into words (`.w`) by
 * mdx-components.tsx; the words are what the columns below are measured by.
 *
 * The box is a fixed height. On a wide screen the part runs on like an
 * uneven book: down the left 40%, as many lines as fit, then on down the
 * right 60% — the split of Back and Next below — and a part longer than both
 * goes on over as many pages as it takes, a page being the two columns.
 * Next turns to the part's next page, and only after its last to the next
 * part; Back the same the other way. Nothing scrolls. The part is rendered
 * in both columns, and each column shows its own run of the words, the rest
 * gone (`data-gone`), so a paragraph picks up mid-sentence where the column
 * before it ran out. On a narrow screen there is one column, the whole part,
 * one page, scrolling inside the box when it is longer.
 *
 * Only attributes are written to the words, never their structure, so
 * React's own view of the tree stays true.
 */
type Way = "back" | "next";

/**
 * Shows only the words from `first` to `last`, both included, in one copy
 * of the part: everything wholly before or after them is gone. Nothing
 * shown, without them.
 */
function showRun(root: HTMLElement, first?: HTMLElement, last?: HTMLElement) {
  for (const element of root.querySelectorAll("*")) {
    const gone =
      !first ||
      !last ||
      (!element.contains(first) &&
        (element.compareDocumentPosition(first) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
          0) ||
      (!element.contains(last) &&
        (last.compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
          0);

    element.toggleAttribute("data-gone", gone);
  }
}

export function StoryReader({ parts }: { parts: React.ReactNode[] }) {
  const [current, setCurrent] = useState(0);
  // The page of the part being read, and how many pages each part read so
  // far has — one, until it has been laid out.
  const [page, setPage] = useState(0);
  const [pageCounts, setPageCounts] = useState<Record<number, number>>({});
  const scrollerRef = useRef<HTMLDivElement>(null);
  const partRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  const pagesOf = (index: number) => pageCounts[index] ?? 1;

  // The part laid out into pages, and the page being read shown, worked out
  // again whenever the box or the part changes size — a resize, the fonts
  // arriving — and whenever the page turns.
  useLayoutEffect(() => {
    const part = partRef.current;
    const copy = copyRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    const scroller = scrollerRef.current;

    if (!part || !copy || !left || !right || !scroller) {
      return;
    }

    const fit = () => {
      const words = Array.from(part.querySelectorAll<HTMLElement>(".w"));
      const copies = Array.from(copy.querySelectorAll<HTMLElement>(".w"));
      const two = getComputedStyle(right).display !== "none";

      // Everything shown, to be measured.
      for (const element of [
        ...part.querySelectorAll("[data-gone]"),
        ...copy.querySelectorAll("[data-gone]"),
      ]) {
        element.removeAttribute("data-gone");
      }

      // A heading whose longest word is wider than its column — "headings",
      // at the headline's size, in the left 40% — is set down until it fits;
      // the rest keep the headline's size. In both copies, alike.
      const headings = part.querySelectorAll<HTMLElement>("h2, h3");
      const headingCopies = copy.querySelectorAll<HTMLElement>("h2, h3");

      headings.forEach((heading, index) => {
        const pair = [heading, headingCopies[index]];

        pair.forEach((each) => each?.style.removeProperty("font-size"));

        if (heading.scrollWidth > part.clientWidth) {
          const size =
            (parseFloat(getComputedStyle(heading).fontSize) *
              part.clientWidth) /
            heading.scrollWidth;

          pair.forEach((each) =>
            each?.style.setProperty("font-size", `${Math.floor(size)}px`),
          );
        }
      });

      // Where each column starts, left and right in turn, and at the end
      // the word count: each column filled from where the one before ran
      // out, up to the last word whose line fits it whole — always at least
      // one word, so a word taller than the column cannot stall it.
      const edges = [0];

      for (let side = 0; edges.at(-1)! < words.length; side = 1 - side) {
        const at = edges.at(-1)!;

        if (!two) {
          edges.push(words.length);
          break;
        }

        const [column, own] =
          side === 0 ? [left, words] : [right, copies];

        showRun(side === 0 ? part : copy, own[at], own.at(-1));

        const bottom = column.getBoundingClientRect().bottom;
        let end = at + 1;

        while (
          end < words.length &&
          own[end]!.getBoundingClientRect().bottom <= bottom
        ) {
          end += 1;
        }

        edges.push(end);
      }

      const pages = Math.max(1, Math.ceil((edges.length - 1) / 2));
      const shown = Math.min(page, pages - 1);
      const [a = 0, b = words.length, c = words.length] = edges.slice(
        shown * 2,
        shown * 2 + 3,
      );

      showRun(part, words[a], words[b - 1]);
      showRun(copy, copies[b], copies[c - 1]);
      right.setAttribute("data-ready", "");

      setPageCounts((counts) =>
        counts[current] === pages ? counts : { ...counts, [current]: pages },
      );

      // Fewer pages than before, after a resize: the last of them.
      if (page !== shown) {
        setPage(shown);
      }
    };

    fit();
    // A part turned to starts at its top, on a narrow screen where it
    // scrolls.
    scroller.scrollTop = 0;

    const observer = new ResizeObserver(fit);

    observer.observe(scroller);
    observer.observe(part);
    document.fonts.ready.then(fit);

    return () => observer.disconnect();
  }, [current, page]);

  const atStart = (part: number, onPage: number) =>
    part === 0 && onPage === 0;
  const atEnd = (part: number, onPage: number) =>
    part === parts.length - 1 && onPage >= pagesOf(part) - 1;

  // Which button has the larger share: the way the reader last went —
  // unless there is no further to go that way from the page they are going
  // to, and then the other, the only way on. Settled from where they are
  // going, as they press, so the split slides once: worked out from the page
  // they had left, going Back to the first part slid it to Back, then back
  // to Next as the part arrived.
  const wideAt = (part: number, onPage: number, way: Way): Way =>
    atEnd(part, onPage) ? "back" : atStart(part, onPage) ? "next" : way;
  const [wide, setWide] = useState<Way>("next");

  const go = (way: Way) => {
    // The next page of this part, or the first of the next; the page
    // before, or the last of the part before.
    const to =
      way === "next"
        ? page < pagesOf(current) - 1
          ? { part: current, page: page + 1 }
          : { part: current + 1, page: 0 }
        : page > 0
          ? { part: current, page: page - 1 }
          : { part: current - 1, page: pagesOf(current - 1) - 1 };

    if (to.part < 0 || to.part >= parts.length) {
      return;
    }

    setCurrent(to.part);
    setPage(to.page);
    setWide(wideAt(to.part, to.page, way));
  };

  const first = atStart(current, page);
  const last = atEnd(current, page);
  // The ends have the last word — a part only laid out on arriving may turn
  // out to have more pages, or fewer, than was assumed.
  const wideNow = last ? "back" : first ? "next" : wide;

  return (
    <div className="story flex h-full min-h-0 flex-col gap-6">
      {/* One column, scrolling, on a narrow screen; on a wide one the left
          40% and the right 60%, the text running on from one to the other —
          the split and the gap of Back and Next below, so each column sits
          over a button. Announced as it arrives, politely. */}
      <div
        ref={scrollerRef}
        aria-live="polite"
        className="story-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-3 lg:overflow-hidden"
      >
        <div ref={leftRef} className="lg:overflow-hidden">
          {/* Keyed by part, so each is a fresh element. */}
          <div
            key={current}
            ref={partRef}
            data-part={current}
            className="story-part"
          >
            {parts[current]}
          </div>
        </div>

        {/* The same part again, from where the left column ran out. */}
        <div ref={rightRef} className="story-right hidden overflow-hidden lg:block">
          <div
            key={current}
            ref={copyRef}
            className="story-part"
          >
            {parts[current]}
          </div>
        </div>
      </div>

      {/* Back and Next, in the coral the first screen's button is, across
          the foot of the box inside its padding: a page at a time, and past
          a part's last page on to the next part. The one last pressed takes
          60%, so it stays under the hand for the next press — Next to begin
          with, Back once someone goes back — and at either end the other
          takes it, being the only way on. The split slides over
          (`.story-pages` in globals.css). Both are always there: at either
          end the way out of it is marked unavailable (`aria-disabled`)
          rather than disabled outright, so a keyboard's focus stays on it
          instead of falling back to the page. */}
      <nav
        aria-label="Story pages"
        data-wide={wideNow}
        className="story-pages shrink-0"
      >
        <StoryButton unavailable={first} onClick={() => go("back")}>
          Back
        </StoryButton>
        <StoryButton unavailable={last} onClick={() => go("next")}>
          Next
        </StoryButton>
      </nav>
    </div>
  );
}

function StoryButton({
  unavailable,
  onClick,
  children,
}: {
  unavailable: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-disabled={unavailable || undefined}
      onClick={unavailable ? undefined : onClick}
      className="action min-w-0 justify-center px-6 aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:filter-none"
    >
      {children}
    </button>
  );
}
