"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { seedFor } from "@/lib/projects";

import { ChatDialog } from "./ChatDialog";

type Chat = {
  /** Opens the chat window over the page, wherever the visitor is on it. */
  openChat: () => void;
};

const ChatContext = createContext<Chat | null>(null);

export function useChat(): Chat {
  const chat = useContext(ChatContext);

  if (!chat) {
    throw new Error("useChat outside ChatProvider");
  }

  return chat;
}

/**
 * The chat window, as state on the page rather than a page of its own.
 *
 * Opening and closing it changes nothing in the address bar and adds nothing
 * to the history, so closing it never takes the visitor anywhere: they are
 * left where they were, on the page as they left it — the chat a window over
 * it, the way a support chat on any site is.
 *
 * What a link brings with it is read from the address once, on arrival, and
 * taken out of it at once:
 *
 *   ?claim=…   a claim link. A credential, so a reload or a shared URL should
 *              not carry it: held in memory and handed to the chat the next
 *              time it opens — once, then forgotten. Spent by then, it would
 *              only make a second opening in the same visit report the link
 *              as used, where the session its exchange left behind should
 *              simply resume. A reload before opening loses it, and the
 *              claim, never exchanged, still works from the link.
 *   ?chat      open the chat on arrival. What the old /chat address
 *              redirects to (next.config.ts), so the links already sent
 *              still open it — with their claim.
 *   ?about=…   a question for the composer, unsent; opens the chat too.
 *
 * Every other parameter survives, and Next's own history state with it, so
 * the router still knows the entry.
 */
export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [claim, setClaim] = useState<string | null>(null);
  // What the window opened with, kept for as long as it is open.
  const [handed, setHanded] = useState<{ claim?: string; about?: string }>(
    {},
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    const params = url.searchParams;

    if (!["claim", "chat", "about"].some((name) => params.has(name))) {
      return;
    }

    // Only a claim with something in it is worth handing on; an empty one —
    // a link cut short, an address bar autocompleting a bare `?claim=` — is
    // still taken out of the address bar rather than left dangling.
    const found = params.get("claim") || null;
    const seed = seedFor(params.get("about") ?? undefined);
    const now = params.has("chat") || params.has("about");

    for (const name of ["claim", "chat", "about"]) {
      params.delete(name);
    }

    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );

    if (now) {
      setHanded({ claim: found ?? undefined, about: seed });
      setOpen(true);
    } else {
      setClaim(found);
    }
  }, []);

  const openChat = () => {
    if (open) {
      return;
    }

    setHanded({ claim: claim ?? undefined });
    setClaim(null);
    setOpen(true);
  };

  return (
    <ChatContext value={{ openChat }}>
      {children}
      {open && (
        <ChatDialog
          claim={handed.claim}
          about={handed.about}
          onClose={() => setOpen(false)}
        />
      )}
    </ChatContext>
  );
}
