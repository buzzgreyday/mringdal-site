"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChatMount } from "./ChatMount";
import type { WorkchatUsage } from "@/types/workchat";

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
  const [usage, setUsage] = useState<WorkchatUsage | null>(null);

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
      {/* The dialog's own header, so the chat is told to leave its out. The
          allowance it would have shown arrives as `workchat-usage`. */}
      <div className="chat-dialog-bar">
        <h2 className="chat-dialog-title">Ask about my work</h2>
        {usage && (
          <span className="chat-dialog-usage">
            {usage.remaining} / {usage.max} questions left
          </span>
        )}
        <button
          type="button"
          aria-label="Close chat"
          className="chat-dialog-close"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
      </div>
      <ChatMount
        about={about}
        claim={claim}
        header="none"
        onUsage={setUsage}
      />
    </dialog>
  );
}
