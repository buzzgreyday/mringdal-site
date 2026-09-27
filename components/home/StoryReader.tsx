"use client";

import { useEffect, useRef, useState } from "react";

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
 * The box is a fixed height; a part longer than it scrolls inside, and the
 * stream keeps its latest line in view.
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
    const scroller = scrollerRef.current;

    if (phase !== "streaming" || !part || !scroller) {
      return;
    }

    const words = Array.from(part.querySelectorAll<HTMLElement>(".w"));
    const due = schedule(words);
    const step =
      parseFloat(getComputedStyle(part).getPropertyValue("--stream-step")) ||
      60;

    // From the top, whatever an earlier run of this effect left behind.
    words.forEach((word) => word.removeAttribute("data-on"));
    part.removeAttribute("data-done");
    scroller.scrollTop = 0;

    let shown = 0;
    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const turn = (now - start) / step;
      let latest: HTMLElement | null = null;

      while (shown < words.length && due[shown]! <= turn) {
        latest = words[shown]!;
        latest.setAttribute("data-on", "");
        shown += 1;
      }

      // Keep the line being streamed in view, inside the box.
      if (latest) {
        const line = latest.getBoundingClientRect();
        const box = scroller.getBoundingClientRect();

        if (line.bottom > box.bottom) {
          scroller.scrollTop += line.bottom - box.bottom + line.height;
        }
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
  // Which way the reader last went: that button keeps the larger share.
  const [going, setGoing] = useState<"back" | "next">("next");

  const arrive = () => {
    setCurrent(target.current);
    setPhase(reducedMotion() ? "still" : "streaming");
  };

  const go = (to: number) => {
    if (to < 0 || to >= parts.length || phase === "leaving") {
      return;
    }

    target.current = to;
    setGoing(to < current ? "back" : "next");

    // No fade-out means no animationend to wait for.
    if (reducedMotion()) {
      arrive();
    } else {
      setPhase("leaving");
    }
  };

  const first = current === 0;
  const last = current === parts.length - 1;
  // The way last gone stays wide — unless there is no further to go that
  // way, and then the other button, the only way on, takes it.
  const wide = last ? "back" : first ? "next" : going;

  return (
    <div ref={rootRef} className="story flex h-full min-h-0 flex-col gap-6">
      <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto">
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
