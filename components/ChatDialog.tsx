"use client";

import { useEffect, useRef, useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatBar } from "./ChatBar";
import type { WorkchatUsage } from "@/types/workchat";

// Where the chat stops filling the screen and becomes a window in its corner:
// `.chat-dialog` in globals.css, at the same width.
const WIDE = "(min-width: 64rem)";

/**
 * The chat window, over the page, opened and closed by ChatProvider — no
 * address of its own, so closing it leaves the visitor exactly where they
 * were.
 *
 * A native <dialog>: Escape, focus handling and, on a phone, an inert page
 * behind it, none of which has to be written or tested. The chat runs in
 * this document rather than a frame, so all of that reaches it unchanged.
 *
 * It rises from the foot of the screen, under a bar of its own on the
 * chat's navy — no logo, no title to see, only the questions left and a
 * coral way out (ChatBar). The chat fills the rest with no card, as on
 * chat.mringdal.com. On a phone it is the whole screen, modal. On a wide
 * screen it is a window in the bottom right corner, and the page stays in
 * use around it: opened with show(), not showModal(), so nothing is made
 * inert (`.chat-dialog` in globals.css). Escape and the button close it
 * either way.
 */
export function ChatDialog({
  about,
  claim,
  onClose,
}: {
  about?: string;
  claim?: string;
  /** Once it has closed: the provider takes it off the page. */
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [usage, setUsage] = useState<WorkchatUsage | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    // Guarded: Strict Mode mounts twice in development, and showModal() on an
    // already-open dialog throws.
    if (dialog && !dialog.open) {
      if (window.matchMedia(WIDE).matches) {
        dialog.show();
      } else {
        dialog.showModal();
      }
    }
  }, []);

  // On a phone, sized to what is actually visible, by hand. A browser that
  // slides its toolbar away mid-scroll — DuckDuckGo on Android, on any swipe,
  // even one inside the conversation — changes the visible area without
  // redrawing a fixed element covering it: the foot of the window went grey
  // as the toolbar left, or hung off the screen as it came back, until the
  // next touch. Writing the window's own size on every change, within the
  // frame, is what makes the browser lay it out again there and then.
  //
  // `visualViewport` where there is one — the number that is true on every
  // engine — and the window's own resize as well, which is the event some
  // WebViews fire when their toolbar moves. Not while zoomed in: the visible
  // slice of the page is not the size the window should be then, and the
  // stylesheet's edges carry it instead. The corner window on a wide screen
  // is left alone: it is not the whole screen.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || window.matchMedia(WIDE).matches) {
      return;
    }

    const viewport = window.visualViewport;
    let frame = 0;

    const release = () => {
      dialog.style.removeProperty("top");
      dialog.style.removeProperty("bottom");
      dialog.style.removeProperty("height");
    };

    const fit = () => {
      frame = 0;

      if (viewport && Math.abs(viewport.scale - 1) > 0.01) {
        release();
        return;
      }

      const height = Math.round(viewport?.height ?? window.innerHeight);
      const top = Math.round(viewport?.offsetTop ?? 0);

      dialog.style.top = `${top}px`;
      dialog.style.bottom = "auto";
      dialog.style.height = `${height}px`;
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(fit);
    };

    fit();
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      release();
    };
  }, []);

  // Escape, for the corner window: the browser closes a modal dialog on
  // Escape by itself, but not one opened with show().
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;

      if (event.key === "Escape" && dialog?.open && !dialog.matches(":modal")) {
        dialog.close();
      }
    };

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="chat-dialog"
      aria-label="Chat about my work"
      onClose={onClose}
    >
      <ChatBar
        usage={usage}
        onClose={() => dialogRef.current?.close()}
      />
      {/* A band of its own under the bar: no card. */}
      <div className="min-h-0 flex-1">
        <ChatMount
          about={about}
          claim={claim}
          header="none"
          frame="page"
          onUsage={setUsage}
        />
      </div>
    </dialog>
  );
}
