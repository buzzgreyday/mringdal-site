"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * The homepage's second row: the one coral thing on the page, filling its row
 * edge to edge. A plain link — clicked here it is a soft navigation, which
 * @modal/(.)chat turns into the chat window.
 *
 * It also carries a claim link that landed on the homepage. A link sent as
 * mringdal.com/?claim=… shows the homepage first, as any visit does; the claim
 * is taken into this button and out of the address bar at once — it is a
 * credential, and a reload or a shared URL should not carry it — and handed to
 * the chat when the button is pressed, which is where it is exchanged. Once,
 * then forgotten: spent by then, it would only make a second visit to the chat
 * in the same visit report the link as used, where the session its exchange
 * left behind should simply resume.
 *
 * Kept in memory, not storage. A reload before pressing the button loses it,
 * and the claim, never exchanged, is still good: the link works again.
 *
 * The text follows the row's width (`cqi`), like the headline above it, in
 * the same face.
 */
export function SupportButton() {
  const [claim, setClaim] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);

    if (!url.searchParams.has("claim")) {
      return;
    }

    // Only a claim with something in it is worth handing on; an empty one —
    // a link cut short, an address bar autocompleting a bare `?claim=` — is
    // still taken out of the address bar, rather than left there as a
    // dangling `?claim=`.
    const found = url.searchParams.get("claim");

    if (found) {
      setClaim(found);
    }

    // Every other parameter survives, and Next's own history state with it,
    // so the router still knows this entry.
    url.searchParams.delete("claim");
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, []);

  return (
    <div className="@container flex">
      <Link
        href={claim ? `/chat?claim=${encodeURIComponent(claim)}` : "/chat"}
        onClick={() => setClaim(null)}
        className="action w-full justify-center px-6 py-8 text-center font-display text-[clamp(2rem,7cqi,7rem)] leading-[0.95] font-extrabold"
      >
        I want to talk with a supporter
      </Link>
    </div>
  );
}
