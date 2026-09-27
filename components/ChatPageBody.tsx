"use client";

import Link from "next/link";
import { useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatUsage } from "./ChatUsage";
import { OwnerLinks } from "./OwnerLinks";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * /chat, laid out as chat.mringdal.com is: the title and the allowance on the
 * steel-blue bar, the chat on navy edge to edge with no card around it
 * (`frame="page"`), and a slim footer with the way home and the profiles.
 *
 * A client component because the header shows the allowance, which only the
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
      <header className="shell-top shell-sides flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-frame pb-3">
        <h1 className="font-display text-[clamp(1.5rem,6vw,2.5rem)] leading-tight text-identity">
          Ask about my work
        </h1>
        <span className="ms-auto shrink-0">
          <ChatUsage usage={usage} />
        </span>
      </header>
      <div className="flex min-h-0 flex-1 justify-center bg-canvas">
        <ChatMount
          about={about}
          claim={claim}
          header="none"
          frame="page"
          onUsage={setUsage}
        />
      </div>
      {/* `chat-page-footer` steps aside while someone types on a phone —
          see globals.css. */}
      <footer className="chat-page-footer shell-bottom shell-sides flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-line bg-frame pt-2">
        <Link href="/" className="text-sm text-ink no-underline hover:underline">
          Michael Ringdal
        </Link>
        <OwnerLinks />
      </footer>
    </>
  );
}
