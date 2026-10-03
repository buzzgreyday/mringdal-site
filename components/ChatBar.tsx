import { ChatUsage } from "./ChatUsage";
import { Bar, BarButton, BarEnd, Brand } from "./SiteFrame";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * The chat's bar, wherever the chat is: the window over a page and /chat on
 * its own.
 *
 * The site's own bar — the same height, the logo in the same place — so
 * reaching the chat changes what the bar says rather than where anything is:
 * "Support" where the name was, the questions left, and the way out where
 * the profile links were, in coral, the thing to press. The chat is told to
 * leave its own header out; the allowance it would have shown arrives as
 * `workchat-usage`, and is handed in here.
 *
 * The way out differs: the window closes (`onClose`), the page goes home
 * (`closeHref`). And the window's bar is `plain`: no steel blue, no logo and
 * no title to see — only the questions left and the way out, on the chat's
 * own navy. "Support" is still its heading, for a screen reader.
 */
export function ChatBar({
  usage,
  heading: Heading = "h2",
  onClose,
  closeHref,
  plain = false,
}: {
  usage: WorkchatUsage | null;
  /** h1 where the chat is the page, h2 where it is a window over one. */
  heading?: "h1" | "h2";
  onClose?: () => void;
  closeHref?: string;
  plain?: boolean;
}) {
  return (
    <Bar plain={plain}>
      {plain ? (
        <Heading className="sr-only">Support</Heading>
      ) : (
        <Heading className="flex max-w-full shrink-0 items-center">
          <Brand title="Support" />
        </Heading>
      )}
      <BarEnd>
        <ChatUsage usage={usage} />
        <BarButton
          aria-label="Close chat"
          href={closeHref}
          onClick={onClose}
          face="rounded-sm bg-action text-on-action shadow-[0_1px_3px_rgb(0_0_0/0.1)] transition group-hover:brightness-105"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-[70%]"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </BarButton>
      </BarEnd>
    </Bar>
  );
}
