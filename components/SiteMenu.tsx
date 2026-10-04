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

// In the name's pale gold: the bar's words are all the site's own.
const itemClass =
  "cursor-pointer text-start text-identity no-underline hover:underline";

function MenuItem({
  item,
  className,
  onClick,
}: {
  item: (typeof ITEMS)[number];
  className: string;
  onClick?: () => void;
}) {
  const { openChat } = useChat();

  return "chat" in item ? (
    <button
      type="button"
      className={className}
      onClick={() => {
        onClick?.();
        openChat();
      }}
    >
      {item.label}
    </button>
  ) : (
    <a href={item.href} className={className} onClick={onClick}>
      {item.label}
    </a>
  );
}

/**
 * The bar's links. From `sm` up, in a row at the bar's far end. Below it, a
 * button that drops them down in a panel under the bar, the bar's width —
 * closed again by an item, the button, Escape, or a press anywhere else.
 *
 * The panel hangs from the bar's own sticky wrapper (components/HidingBar),
 * the nearest positioned box, so it slides away with the bar. On the bar's
 * navy, over the page's navy, so a faint line at its foot is what sets it
 * apart. Rendered only
 * while open, so there is one About and one Support in the bar at a time.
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
    <div ref={rootRef} className="flex items-center">
      <nav aria-label="Site" className="hidden items-center gap-6 sm:flex">
        {ITEMS.map((item) => (
          <MenuItem key={item.label} item={item} className={`text-sm ${itemClass}`} />
        ))}
      </nav>

      <div className="sm:hidden">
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
            className="size-full"
            aria-hidden="true"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" className="stroke-identity" />
            ) : (
              <>
                <path d="M4 6h16M4 18h16" className="stroke-identity" />
                <path d="M4 12h16" className="stroke-action" />
              </>
            )}
          </svg>
        </BarButton>

        {open && (
          <nav
            id={panelId}
            aria-label="Site"
            className="shell-sides absolute inset-x-0 top-full flex flex-col border-b border-line bg-canvas py-2 text-base"
          >
            {ITEMS.map((item) => (
              <MenuItem
                key={item.label}
                item={item}
                className={`py-3 ${itemClass}`}
                onClick={() => setOpen(false)}
              />
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
