"use client";

import Link from "next/link";
import { useState } from "react";

import { ChatMount } from "./ChatMount";
import { ChatUsage } from "./ChatUsage";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * /chat's header and the chat under it.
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
      <header className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-3">
        <h1 className="font-medium">Ask about my work</h1>
        <ChatUsage usage={usage} />
        <Link href="/" className="ms-auto">
          About Michael
        </Link>
      </header>
      <div className="min-h-0 flex-1">
        <ChatMount
          about={about}
          claim={claim}
          header="none"
          onUsage={setUsage}
        />
      </div>
    </>
  );
}
