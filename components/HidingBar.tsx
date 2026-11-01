"use client";

import { useEffect, useState } from "react";

// Scrolls smaller than this, either way, leave the bar as it is: a trackpad's
// or a finger's jitter should not flicker it.
const JITTER = 4;

// A swipe has to travel this far before it counts as one, either way.
const SWIPE = 8;

/**
 * The homepage's bar, kept at the top of the screen while the page scrolls:
 * scrolling down slides it up out of the way, scrolling up brings it back.
 * At the very top it is always there.
 *
 * Read from the way the visitor scrolls — a wheel, a trackpad, a finger — as
 * well as from the page moving. The page is little more than a screen tall,
 * so it can only move a few pixels; a scroll that has nowhere further to go
 * still says which way the visitor means, and the bar follows that. Not
 * from inside the chat window, whose scrolling is its own. The slide and its pace are
 * `.hiding-bar` in styles/layout.css; a keyboard's focus inside it brings it back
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

    const ours = (event: Event) =>
      !(event.target instanceof Element && event.target.closest("dialog"));

    const onWheel = (event: WheelEvent) => {
      if (ours(event) && Math.abs(event.deltaY) >= JITTER) {
        setHidden(event.deltaY > 0);
      }
    };

    // A finger moving up the screen scrolls down.
    let touchY: number | null = null;

    const onTouchStart = (event: TouchEvent) => {
      touchY = ours(event) ? event.touches[0]!.clientY : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (touchY === null) {
        return;
      }

      const y = event.touches[0]!.clientY;

      if (Math.abs(y - touchY) >= SWIPE) {
        setHidden(y < touchY);
        touchY = y;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div data-hidden={hidden || undefined} className="hiding-bar">
      {children}
    </div>
  );
}
