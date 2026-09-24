"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { ChatMount } from "./ChatMount";

/**
 * /chat as a window over whatever page it was opened from.
 *
 * A native <dialog>: backdrop, focus containment, Escape and an inert page
 * behind it, none of which has to be written or tested. The chat runs in this
 * document rather than a frame, so all of that reaches it unchanged.
 *
 * The dialog itself is transparent and sized to the chat's card, so the card
 * is the window. The chat brings its own header — name, links, the questions
 * left — and the only thing this adds is a way out.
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

  useEffect(() => {
    const dialog = dialogRef.current;

    // Guarded: Strict Mode mounts twice in development, and showModal() on an
    // already-open dialog throws.
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="chat-dialog"
      aria-label="Chat about my work"
      // The back button never lands here: it unmounts the dialog by changing
      // the URL, and an unmounted dialog fires no close event, so there is no
      // second back() to take the visitor off the site.
      onClose={() => router.back()}
      // The dialog's box is the card, so a click whose target is the dialog
      // itself landed on the backdrop. Clicks inside the chat are retargeted
      // to <workchat-chat> at the shadow boundary and never match.
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          dialogRef.current?.close();
        }
      }}
    >
      <ChatMount about={about} claim={claim} />
      <button
        type="button"
        aria-label="Close chat"
        className="chat-dialog-close"
        onClick={() => dialogRef.current?.close()}
      >
        ×
      </button>
    </dialog>
  );
}
