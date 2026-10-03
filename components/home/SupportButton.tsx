"use client";

import { useChat } from "@/components/ChatProvider";

/**
 * The homepage's second row: the one coral thing on the page, filling its row
 * edge to edge. Opens the chat window over the page (ChatProvider) — which
 * also hands it a claim link that landed on the homepage.
 *
 * The text follows the row's width (`cqi`), like the headline above it, in
 * the same face.
 */
export function SupportButton() {
  const { openChat } = useChat();

  return (
    <div className="@container flex">
      <button
        type="button"
        onClick={openChat}
        className="action w-full cursor-pointer justify-center px-6 py-8 text-center font-display text-[clamp(2rem,7cqi,7rem)] leading-[0.95] font-extrabold"
      >
        I want to talk with support
      </button>
    </div>
  );
}
