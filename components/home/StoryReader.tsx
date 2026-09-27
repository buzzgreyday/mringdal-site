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
 *   leaving     the part fading out; its end brings the next one in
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

  // The last part takes the button with it; focus goes to the part rather
  // than falling back to the page, so a keyboard reader carries on from
  // where they pressed.
  useEffect(() => {
    if (current > 0 && current === parts.length - 1) {
      partRef.current?.focus({ preventScroll: true });
    }
  }, [current, parts.length]);

  const advance = () => {
    setCurrent((index) => index + 1);
    setPhase(reducedMotion() ? "still" : "streaming");
  };

  const next = () => {
    // No fade-out means no animationend to wait for.
    if (reducedMotion()) {
      advance();
    } else {
      setPhase("leaving");
    }
  };

  const more = current < parts.length - 1;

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
              advance();
            }
          }}
        >
          {parts[current]}
        </div>
      </div>

      {/* Kept in place after the last part, only invisible and out of
          reach, so nothing in the box moves at the end. */}
      <button
        type="button"
        onClick={next}
        disabled={!more || phase === "leaving"}
        aria-hidden={more ? undefined : true}
        inert={!more}
        className={`self-start rounded-control border border-black px-5 py-3 font-semibold text-black transition hover:bg-black hover:text-identity disabled:opacity-50 ${
          more ? "" : "invisible"
        }`}
      >
        Continue
      </button>
    </div>
  );
}
