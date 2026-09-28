"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * The story, one part at a time, streamed in a word after another — the way
 * a reply streams in.
 *
 * The parts arrive rendered, their text split into words (`.w`) by
 * mdx-components.tsx. What this adds is the sequence:
 *
 *   still       shown as it is — before the page is interactive, and with
 *               reduced motion asked for
 *   waiting     the first part, hidden until the story scrolls into view
 *   streaming   the words fading in one by one
 *   leaving     the part fading out; its end brings in the one Back or Next
 *               asked for
 *
 * Streamed from one animation frame loop, not an animation per word: each
 * frame marks the words that are due (`data-on`), and a CSS transition fades
 * each one in as it is marked. A handful of attribute writes a frame, where
 * hundreds of scheduled animations made the page stutter as it scrolled. The
 * gap between paragraphs takes a few steps, as a pause between sentences
 * would. The pace is `--stream-step` and `--stream-fade` on `.story`
 * (globals.css).
 *
 * The box is a fixed height. On a wide screen the part runs on like an
 * uneven book: down the left 40%, as many lines as fit, then on down the
 * right 60% — the split of Back and Next below. The part is rendered in both
 * columns; the left one is cut after its last whole line, and the right one
 * hides everything before the word the left one stopped at (`data-gone`), so
 * a paragraph picks up mid-sentence. The left copy is the whole part for
 * screen readers; the right one is hidden from them. On a narrow screen there
 * is one column, and a part longer than the box scrolls inside it — as does
 * the right column, should a part outgrow both. Either way only when the
 * reader scrolls it: the stream never moves the text on its own.
 *
 * Only attributes are written to the words, never their structure, so
 * React's own view of the tree stays true.
 */
type Phase = "still" | "waiting" | "streaming" | "leaving";

// Steps of silence between one block — a paragraph, a heading, a list item —
// and the next.
const BLOCK_PAUSE = 3;

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** When each word is due, in steps from the start of the part. */
function schedule(words: HTMLElement[]): number[] {
  let turn = 0;
  let block: Element | null = null;

  return words.map((word) => {
    const inBlock = word.closest("p, li, h2, h3, blockquote");

    if (block && inBlock !== block) {
      turn += BLOCK_PAUSE;
    }

    block = inBlock;

    return turn++;
  });
}

export function StoryReader({ parts }: { parts: React.ReactNode[] }) {
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<Phase>("still");
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const partRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  // Where the left column runs out, and how large the headings can be, worked
  // out again whenever the box or the part changes size — a resize, the
  // fonts arriving.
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

      const words = Array.from(part.querySelectorAll<HTMLElement>(".w"));
      const two = getComputedStyle(right).display !== "none";
      const bottom = left.getBoundingClientRect().bottom;

      // The first word whose line does not fit whole — none, in one column.
      const split = two
        ? words.findIndex((word) => word.getBoundingClientRect().bottom > bottom)
        : -1;
      const first = words[split];
      const carried = copy.querySelectorAll<HTMLElement>(".w")[split];

      // Cut the left column above that line.
      left.style.clipPath = first
        ? `inset(0 0 ${bottom - first.getBoundingClientRect().top}px 0)`
        : "";

      // In the right column, everything wholly before that word goes — all
      // of it, when the left column holds the whole part.
      for (const element of copy.querySelectorAll("*")) {
        const gone =
          !carried ||
          (!element.contains(carried) &&
            (element.compareDocumentPosition(carried) &
              Node.DOCUMENT_POSITION_FOLLOWING) !==
              0);

        element.toggleAttribute("data-gone", gone);
      }

      right.setAttribute("data-ready", "");
    };

    fit();

    const observer = new ResizeObserver(fit);

    observer.observe(scroller);
    observer.observe(part);
    document.fonts.ready.then(fit);

    return () => observer.disconnect();
  }, [current]);

  // The first part types once the story comes into view — below the first
  // screen, it would otherwise finish before anyone scrolled to it.
  useEffect(() => {
    const root = rootRef.current;

    if (!root || reducedMotion()) {
      return;
    }

    setPhase("waiting");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase((now) => (now === "waiting" ? "streaming" : now));
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(root);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const part = partRef.current;
    const copy = copyRef.current;
    const scroller = scrollerRef.current;
    const right = rightRef.current;

    if (phase !== "streaming" || !part || !copy || !scroller || !right) {
      return;
    }

    const words = Array.from(part.querySelectorAll<HTMLElement>(".w"));
    // The same words in the right column, streamed alongside.
    const copies = Array.from(copy.querySelectorAll<HTMLElement>(".w"));
    const due = schedule(words);
    const step =
      parseFloat(getComputedStyle(part).getPropertyValue("--stream-step")) ||
      60;

    // From the top, whatever an earlier run of this effect left behind.
    [...words, ...copies].forEach((word) => word.removeAttribute("data-on"));
    part.removeAttribute("data-done");
    scroller.scrollTop = 0;
    right.scrollTop = 0;

    let shown = 0;
    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const turn = (now - start) / step;

      while (shown < words.length && due[shown]! <= turn) {
        words[shown]!.setAttribute("data-on", "");
        copies[shown]?.setAttribute("data-on", "");
        shown += 1;
      }

      if (shown < words.length) {
        frame = requestAnimationFrame(tick);
      } else {
        part.setAttribute("data-done", "");
      }
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [phase, current]);

  // The part to show once the one being read has faded out.
  const target = useRef(0);
  // Which button has the larger share: the way the reader last went —
  // unless there is no further to go that way from the part they are going
  // to, and then the other, the only way on. Settled from where they are
  // going, as they press, so the split slides once: worked out from the part
  // they had left, going Back to the first part slid it to Back, then back
  // to Next as the part arrived.
  const wideAt = (index: number, way: "back" | "next") =>
    index === parts.length - 1 ? "back" : index === 0 ? "next" : way;
  const [wide, setWide] = useState(() => wideAt(0, "next"));

  const arrive = () => {
    setCurrent(target.current);
    setPhase(reducedMotion() ? "still" : "streaming");
  };

  const go = (to: number) => {
    if (to < 0 || to >= parts.length || phase === "leaving") {
      return;
    }

    target.current = to;
    setWide(wideAt(to, to < current ? "back" : "next"));

    // No fade-out means no animationend to wait for.
    if (reducedMotion()) {
      arrive();
    } else {
      setPhase("leaving");
    }
  };

  const first = current === 0;
  const last = current === parts.length - 1;

  return (
    <div ref={rootRef} className="story flex h-full min-h-0 flex-col gap-6">
      {/* One column, scrolling, on a narrow screen; on a wide one the left
          40% and the right 60%, the text running on from one to the other —
          the split and the gap of Back and Next below, so each column sits
          over a button. */}
      <div
        ref={scrollerRef}
        className="story-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-3 lg:overflow-hidden"
      >
        <div ref={leftRef} className="lg:overflow-hidden">
          {/* Keyed by part, so each is a fresh element: its words start
              hidden, and the fade-out of the one before cannot carry over.
              Announced as it arrives, politely, for anyone not watching it
              stream. */}
          <div
            key={current}
            ref={partRef}
            aria-live="polite"
            tabIndex={-1}
            data-part={current}
            data-phase={phase}
            className="story-part outline-none"
            onAnimationEnd={(event) => {
              if (phase === "leaving" && event.target === event.currentTarget) {
                arrive();
              }
            }}
          >
            {parts[current]}
          </div>
        </div>

        {/* The same part again, from where the left column ran out. */}
        <div
          ref={rightRef}
          aria-hidden="true"
          className="story-right story-scroll hidden overflow-x-hidden overflow-y-auto lg:block"
        >
          <div
            key={current}
            ref={copyRef}
            data-phase={phase}
            className="story-part"
          >
            {parts[current]}
          </div>
        </div>
      </div>

      {/* Back and Next, in the coral the first screen's button is, across
          the foot of the box inside its padding. The one last pressed takes
          60%, so it stays under the hand for the next press — Next to begin
          with, Back once someone goes back — and at either end the other
          takes it, being the only way on. The split slides over
          (`.story-pages` in globals.css). Both are always there: at either
          end the way out of it is marked unavailable (`aria-disabled`)
          rather than disabled outright, so a keyboard's focus stays on it
          instead of falling back to the page. */}
      <nav
        aria-label="Story pages"
        data-wide={wide}
        className="story-pages shrink-0"
      >
        <StoryButton unavailable={first} onClick={() => go(current - 1)}>
          Back
        </StoryButton>
        <StoryButton unavailable={last} onClick={() => go(current + 1)}>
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
