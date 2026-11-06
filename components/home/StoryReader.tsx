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
 * before it ran out. On a narrow screen there is one column, and a page is
 * that column: as many lines as fit, the rest a press of Next away, the way
 * it is on a wide screen when both columns are full.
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
    element.toggleAttribute(
      "data-gone",
      !first || !last || outsideRun(element, first, last),
    );
  }
}

/** Whether `element` lies wholly before `first` or wholly after `last`. */
function outsideRun(
  element: Element,
  first: HTMLElement,
  last: HTMLElement,
): boolean {
  const follows = (a: Node, b: Node) =>
    (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

  const whollyBefore = !element.contains(first) && follows(element, first);
  const whollyAfter = !element.contains(last) && follows(last, element);

  return whollyBefore || whollyAfter;
}

export function StoryReader({ parts }: { parts: React.ReactNode[] }) {
  const [current, setCurrent] = useState(0);
  // The page of the part being read, and how many pages each part read so
  // far has — one, until it has been laid out.
  const [page, setPage] = useState(0);
  const [pageCounts, setPageCounts] = useState<Record<number, number>>({});
  const columnsRef = useRef<HTMLDivElement>(null);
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
    const columns = columnsRef.current;

    if (!part || !copy || !left || !right || !columns) {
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

      // Where each column starts, left and right in turn — or the left
      // alone, on a narrow screen — and at the end the word count: each
      // column filled from where the one before ran out, up to the last word
      // whose line fits it whole — always at least one word, so a word
      // taller than the column cannot stall it.
      const perPage = two ? 2 : 1;
      const edges = [0];

      for (
        let side = 0;
        edges.at(-1)! < words.length;
        side = two ? 1 - side : 0
      ) {
        const at = edges.at(-1)!;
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

      const pages = Math.max(1, Math.ceil((edges.length - 1) / perPage));
      const shown = Math.min(page, pages - 1);
      const [a = 0, b = words.length, c = words.length] = edges.slice(
        shown * perPage,
        shown * perPage + 3,
      );

      showRun(part, words[a], words[b - 1]);
      // On a narrow screen the right column is not shown, and has no run.
      showRun(copy, two ? copies[b] : undefined, copies[c - 1]);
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

    const observer = new ResizeObserver(fit);

    observer.observe(columns);
    observer.observe(part);
    // A fit queued here belongs to this page. If the reader turns the page
    // before the fonts arrive, the queued one must not show the old page.
    let live = true;

    document.fonts.ready.then(() => {
      if (live) {
        fit();
      }
    });

    return () => {
      live = false;
      observer.disconnect();
    };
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
  const wideAt = (part: number, onPage: number, way: Way): Way => {
    if (atEnd(part, onPage)) {
      return "back";
    }

    if (atStart(part, onPage)) {
      return "next";
    }

    return way;
  };
  const [wide, setWide] = useState<Way>("next");

  // The next page of this part, or the first of the next; the page before,
  // or the last of the part before.
  const destination = (way: Way) => {
    if (way === "next") {
      return page < pagesOf(current) - 1
        ? { part: current, page: page + 1 }
        : { part: current + 1, page: 0 };
    }

    return page > 0
      ? { part: current, page: page - 1 }
      : { part: current - 1, page: pagesOf(current - 1) - 1 };
  };

  const go = (way: Way) => {
    const to = destination(way);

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
  const wideNow = wideAt(current, page, wide);

  return (
    <div className="story">
      {/* Announced as it arrives, politely. */}
      <div
        ref={columnsRef}
        aria-live="polite"
        className="story-columns"
      >
        <div ref={leftRef} className="story-left">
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
        <div ref={rightRef} className="story-right">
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
          (`.story-pages` in styles/story.css). Both are always there: at either
          end the way out of it is marked unavailable (`aria-disabled`)
          rather than disabled outright, so a keyboard's focus stays on it
          instead of falling back to the page. */}
      <nav
        aria-label="Story pages"
        data-wide={wideNow}
        className="story-pages"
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
      className="button"
    >
      {children}
    </button>
  );
}
