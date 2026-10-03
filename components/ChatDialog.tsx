"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatBar } from "./ChatBar";
import type { WorkchatUsage } from "@/types/workchat";

// Where the chat stops filling the screen and becomes a window in its corner:
// `.chat-dialog` in globals.css, at the same width.
const WIDE = "(min-width: 64rem)";

/**
 * /chat as a window over whatever page it was opened from.
 *
 * A native <dialog>: focus containment, Escape and an inert page behind it,
 * none of which has to be written or tested. The chat runs in this document
 * rather than a frame, so all of that reaches it unchanged.
 *
 * It rises from the foot of the screen, under a bar of its own on the
 * chat's navy — no logo, no title to see, only the questions left and a
 * coral way out (ChatBar, `plain`). The chat fills the rest with no card,
 * as on /chat and chat.mringdal.com. On a phone it is the whole screen, modal. On a wide
 * screen it is a window in the bottom right corner, and the page stays in
 * use around it: opened with show(), not showModal(), so nothing is made
 * inert (`.chat-dialog` in globals.css). Escape and the button are the ways
 * out either way, and back, which the URL takes care of.
 */
export function ChatDialog({
  about,
  claim,
}: {
  about?: string;
  claim?: string;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [usage, setUsage] = useState<WorkchatUsage | null>(null);
  // The address the chat opened at: /chat, and whatever ?about= it carried.
  const openedAt = useRef<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    openedAt.current ??= window.location.href;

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
      // The back button never lands here: it unmounts the dialog by changing
      // the URL, and an unmounted dialog fires no close event, so there is no
      // second back() to take the visitor off the site.
      onClose={() => {
        // Still where it opened: back, to the page under it as it was.
        if (window.location.href === openedAt.current) {
          router.back();
          return;
        }

        // Moved on since — the corner window leaves the page in use, and
        // About is an entry of its own in the history. Back would only undo
        // that and stay on /chat, so leave for the page instead, keeping
        // where on it the visitor went. Replaced, not pushed: the chat's
        // entries are left behind, not stacked on.
        router.replace(`/${window.location.hash}`);
      }}
    >
      <ChatBar
        plain
        usage={usage}
        onClose={() => dialogRef.current?.close()}
      />
      {/* A band of its own under the bar, as on /chat: no card. The bottom
          inset keeps the composer off the home indicator. */}
      <div className="min-h-0 flex-1 pb-[env(safe-area-inset-bottom)]">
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
