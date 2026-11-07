"use client";

import { useEffect, useRef, useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatBar } from "./ChatBar";
import type { WorkchatUsage } from "@/types/workchat";

// Where the chat stops filling the screen and becomes a window in its corner:
// `.chat-dialog` in styles/chat.css, at the same width.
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
 * It rises from the foot of the screen, solid navy, its message box ringed
 * in colours drifting round it — the muted sage, slowly, while the chat
 * listens, violet and magenta, fast, while it works (`.chat-dialog` and `workchat-chat` in styles/chat.css) —
 * under a bar of its
 * own: no logo, no title to see, only the questions left and a coral way
 * out (ChatBar). The chat fills the rest with no card, as on
 * chat.mringdal.com. On a phone it is the whole screen, modal. On a wide
 * screen it is a window in the bottom right corner, and the page stays in
 * use around it: opened with show(), not showModal(), so nothing is made
 * inert (`.chat-dialog` in styles/chat.css). Escape and the button close it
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

      // The window itself, not the first button in it, which a browser would
      // ring when no press came first: a chat opened by its address should not
      // arrive with its way out lit. A screen reader says the window's name,
      // and Tab still goes to that button next.
      dialog.focus();
    }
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
      tabIndex={-1}
      className="chat-dialog"
      aria-label="Chat about my work"
      onClose={onClose}
    >
      <ChatBar usage={usage} onClose={() => dialogRef.current?.close()} />
      <div className="chat-band">
        <ChatMount
          about={about}
          claim={claim}
          header="none"
          frame="page"
          scrollbar="none"
          onUsage={setUsage}
        />
      </div>
    </dialog>
  );
}
