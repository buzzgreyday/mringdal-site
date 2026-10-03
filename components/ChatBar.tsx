import { ChatUsage } from "./ChatUsage";
import { Bar, BarButton, BarEnd } from "./SiteFrame";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * The chat window's bar (components/ChatDialog): the site's bar, `plain` —
 * no steel blue, no logo, no title to see, only the questions left and the
 * way out, in coral, on the chat's own navy. "Support" is still its heading,
 * for a screen reader.
 *
 * The chat is told to leave its own header out; the allowance it would have
 * shown arrives as `workchat-usage`, and is handed in here.
 */
export function ChatBar({
  usage,
  onClose,
}: {
  usage: WorkchatUsage | null;
  onClose: () => void;
}) {
  return (
    <Bar plain>
      <h2 className="sr-only">Support</h2>
      <BarEnd>
        <ChatUsage usage={usage} />
        <BarButton
          aria-label="Close chat"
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
