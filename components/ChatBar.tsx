import { ChatUsage } from "./ChatUsage";
import { Bar, BarButton, BarEnd } from "./SiteFrame";
import type { WorkchatUsage } from "@/types/workchat";

/**
 * The chat window's bar (components/ChatDialog): the site's bar, with no
 * title to see — only the questions left, at its start, and the way out, in
 * coral, at its end, on the window's navy, with none of its own. The
 * count was beside the close button first, both crowded into one corner and
 * the other empty; at either end, level with each other, they hold the
 * window's top between them. "Support" is still its heading, for a
 * screen reader.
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
    <Bar>
      <h2 className="visually-hidden">Support</h2>
      <ChatUsage usage={usage} />
      <BarEnd>
        <BarButton
          aria-label="Close chat"
          onClick={onClose}
          face="button close-face"
        >
          <svg
            viewBox="0 0 24 24"
            className="close-icon"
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
