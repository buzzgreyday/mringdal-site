"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatBar } from "./ChatBar";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * /chat as a window over whatever page it was opened from.
 *
 * A native <dialog>: focus containment, Escape and an inert page behind it,
 * none of which has to be written or tested. The chat runs in this document
 * rather than a frame, so all of that reaches it unchanged.
 *
 * The whole screen, at every size, under the site's own bar: the bar keeps
 * its height and its logo, and says "Support" with a coral way out at its far
 * end. The chat fills the rest with no card, as on /chat and
 * chat.mringdal.com. There is no backdrop left to click, so Escape and the
 * button are the ways out — and back, which the URL takes care of.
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
    >
      <ChatBar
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
