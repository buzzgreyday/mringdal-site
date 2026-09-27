"use client";

import { useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatBar } from "./ChatBar";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * /chat on its own — a reload, a shared link, a claim link — looking exactly
 * as the chat window does: the chat's bar, with the coral way out going home
 * rather than closing anything, and the chat on navy edge to edge under it
 * with no card (`frame="page"`). The bottom inset keeps the composer off the
 * home indicator.
 *
 * A client component because the bar shows the allowance, which only the
 * element knows and only reports in the browser. The page around it stays a
 * server component, reading the search params.
 */
export function ChatPageBody({
  about,
  claim,
}: {
  about?: string;
  claim?: string;
}) {
  const [usage, setUsage] = useState<WorkchatUsage | null>(null);

  return (
    <>
      <ChatBar usage={usage} heading="h1" closeHref="/" />
      <div className="flex min-h-0 flex-1 justify-center bg-canvas pb-[env(safe-area-inset-bottom)]">
        <ChatMount
          about={about}
          claim={claim}
          header="none"
          frame="page"
          onUsage={setUsage}
        />
      </div>
    </>
  );
}
