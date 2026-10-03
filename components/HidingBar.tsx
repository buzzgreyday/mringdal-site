"use client";

import { useEffect, useState } from "react";

// Scrolls smaller than this, either way, leave the bar as it is: a trackpad's
// or a finger's jitter should not flicker it.
const JITTER = 4;

/**
 * The homepage's bar, kept at the top of the screen while the page scrolls:
 * scrolling down slides it up out of the way, scrolling up brings it back.
 * At the very top it is always there. The slide and its pace are
 * `.hiding-bar` in globals.css; a keyboard's focus inside it brings it back
 * too, so a tab into the bar never lands on something out of sight.
 *
 * Only the homepage's: the chat window's bar is the window's own header, and
 * nothing scrolls under it.
 */
export function HidingBar({ children }: { children: React.ReactNode }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;

    // Read once a frame, however many scroll events arrive in it.
    const read = () => {
      frame = 0;

      const y = window.scrollY;

      // At the top — or above it, in a phone's overscroll bounce.
      if (y <= 0) {
        setHidden(false);
        last = y;
        return;
      }

      if (Math.abs(y - last) < JITTER) {
        return;
      }

      setHidden(y > last);
      last = y;
    };

    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div data-hidden={hidden || undefined} className="hiding-bar">
      {children}
    </div>
  );
}
