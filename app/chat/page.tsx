import Link from "next/link";

import { ChatMount } from "@/components/ChatMount";

/**
 * /chat as a page of its own: reloads, shared URLs, claim links.
 *
 * The same element as the chat window, because it is the same document either way
 * now — one code path, and the viewport and keyboard behave here exactly as
 * they do on the chat's own site.
 */
export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{
    about?: string | string[];
    claim?: string | string[];
  }>;
}) {
  const { about, claim } = await searchParams;

  return (
    <main className="mx-auto flex h-dvh max-w-2xl flex-col">
      <header className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3">
        <h1 className="font-medium">Ask about my work</h1>
        <Link href="/">About Michael</Link>
      </header>
      <div className="min-h-0 flex-1">
        <ChatMount
          about={typeof about === "string" ? about : undefined}
          claim={typeof claim === "string" ? claim : undefined}
        />
      </div>
    </main>
  );
}
