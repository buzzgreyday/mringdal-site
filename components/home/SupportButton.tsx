"use client";

import { useChat } from "@/components/ChatProvider";

/**
 * The homepage's second row: the one coral thing on the page, filling its row
 * edge to edge. Opens the chat window over the page (ChatProvider) — which
 * also hands it a claim link that landed on the homepage.
 *
 * The text follows the row's width (`cqi`), like the headline above it, in
 * the same face: the `@container` here is what `.action-hero` measures.
 */
export function SupportButton() {
  const { openChat } = useChat();

  return (
    <div className="@container flex">
      <button
        type="button"
        onClick={openChat}
        className="action action-hero"
      >
        I want to talk with support
      </button>
    </div>
  );
}
