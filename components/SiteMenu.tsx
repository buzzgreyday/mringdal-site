"use client";

import { useEffect, useId, useRef, useState } from "react";

import { useChat } from "./ChatProvider";
import { BarButton } from "./SiteFrame";

/**
 * Where the site goes, one list for both ways of showing it. About is a plain
 * fragment link — it has to set `#about` the way the browser sees it, for the
 * story's `:target` (components/home/Story). Support is not a place: it opens
 * the chat window over whatever is showing (ChatProvider).
 */
const ITEMS = [
  { label: "About", href: "#about" },
  { label: "Support", chat: true },
] as const;

function MenuItem({
  item,
  onClick,
}: {
  item: (typeof ITEMS)[number];
  onClick?: () => void;
}) {
  const { openChat } = useChat();

  return "chat" in item ? (
    <button
      type="button"
      className="menu-item"
      onClick={() => {
        onClick?.();
        openChat();
      }}
    >
      {item.label}
    </button>
  ) : (
    <a href={item.href} className="menu-item" onClick={onClick}>
      {item.label}
    </a>
  );
}

/**
 * The bar's links. From 40rem up, in a row at the bar's far end. Below it, a
 * button that drops them down in a panel under the bar, the bar's width —
 * closed again by an item, the button, Escape, or a press anywhere else.
 *
 * The panel hangs from the bar's own sticky wrapper (components/HidingBar),
 * the nearest positioned box, so it slides away with the bar. On the bar's
 * navy, over the page's navy, so a faint line at its foot is what sets it
 * apart. Rendered only while open, so there is one About and one Support in
 * the bar at a time.
 */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="site-menu">
      <nav aria-label="Site" className="menu-row">
        {ITEMS.map((item) => (
          <MenuItem key={item.label} item={item} />
        ))}
      </nav>

      <div className="menu-toggle">
        <BarButton
          ref={buttonRef}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((now) => !now)}
        >
          {/* The logo's two colours: the outer lines in its gold, the middle
              in its coral. Open, a cross in the gold. */}
          <svg
            viewBox="0 0 24 24"
            className="menu-icon"
            aria-hidden="true"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" className="menu-icon-gold" />
            ) : (
              <>
                <path d="M4 6h16M4 18h16" className="menu-icon-gold" />
                <path d="M4 12h16" className="menu-icon-coral" />
              </>
            )}
          </svg>
        </BarButton>

        {open && (
          <nav
            id={panelId}
            aria-label="Site"
            className="menu-panel shell-sides"
          >
            {ITEMS.map((item) => (
              <MenuItem
                key={item.label}
                item={item}
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
