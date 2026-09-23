"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChatMount } from "./ChatMount";

/**
 * /chat as a drawer over whatever page it was opened from.
 *
 * A native <dialog>: backdrop, focus containment, Escape and an inert page
 * behind it, none of which has to be written or tested. The chat runs in this
 * document rather than a frame, so all of that reaches it unchanged.
 */
export function ChatDrawer({
  about,
  claim,
}: {
  about?: string;
  claim?: string;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [remaining, setRemaining] = useState<
    number | null
  >(null);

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
      className="chat-drawer"
      aria-label="Chat about my work"
      // The back button never lands here: it unmounts the drawer by changing
      // the URL, and an unmounted dialog fires no close event, so there is no
      // second back() to take the visitor off the site.
      onClose={() => router.back()}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3">
          <h2 className="font-medium">
            Ask about my work
          </h2>
          <div className="flex items-center gap-4">
            {remaining !== null && (
              <span className="text-sm text-[var(--muted)]">
                {remaining} questions left
              </span>
            )}
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
            >
              Close
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1">
          <ChatMount
            about={about}
            claim={claim}
            onUsage={(usage) =>
              setRemaining(usage.remaining)
            }
          />
        </div>
      </div>
    </dialog>
  );
}
